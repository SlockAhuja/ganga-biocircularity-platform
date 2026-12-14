from pathlib import Path
from typing import Any, Dict, List
import os

from app.core.config import get_settings
from app.services.satellite.base import BandBundle, SatelliteProvider


class GoogleEarthEngineProvider(SatelliteProvider):
    """
    Google Earth Engine provider for COPERNICUS/S2_SR_HARMONIZED.
    Requires explicit configuration (GEE_ENABLED=true and valid credentials).
    Never simulates or claims authenticated GEE access without live verification.
    """

    provider_name = "gee_s2_sr_harmonized"
    collection_id = "COPERNICUS/S2_SR_HARMONIZED"

    def __init__(self):
        self.settings = get_settings()
        self._initialized = False

    def _has_credentials_present(self) -> bool:
        if not self.settings.GEE_ENABLED:
            return False
        key_path = self.settings.GEE_SERVICE_ACCOUNT_KEY_PATH
        if key_path and Path(key_path).exists():
            return True
        default_cred = Path.home() / ".config" / "earthengine" / "credentials"
        return default_cred.exists()

    def _initialize_ee(self):
        import ee

        if self._initialized:
            return ee

        if not self.settings.GEE_ENABLED:
            raise RuntimeError(
                "Google Earth Engine is disabled (GEE_ENABLED=false). Configure GEE_ENABLED=true, GEE_PROJECT_ID, and service account credentials in .env."
            )

        key_path = self.settings.GEE_SERVICE_ACCOUNT_KEY_PATH
        sa_email = self.settings.GEE_SERVICE_ACCOUNT_EMAIL
        project_id = self.settings.GEE_PROJECT_ID or None

        if key_path:
            if not Path(key_path).exists():
                raise RuntimeError(f"GEE service account key not found at: {key_path}")
            if not sa_email:
                raise RuntimeError("GEE_SERVICE_ACCOUNT_EMAIL is required when using GEE_SERVICE_ACCOUNT_KEY_PATH.")
            creds = ee.ServiceAccountCredentials(sa_email, key_path)
            ee.Initialize(credentials=creds, project=project_id)
        else:
            ee.Initialize(project=project_id)

        self._initialized = True
        return ee

    def get_status(self) -> Dict[str, Any]:
        if not self.settings.GEE_ENABLED:
            return {
                "provider": self.provider_name,
                "display_name": "Google Earth Engine (S2_SR_HARMONIZED)",
                "configured": False,
                "authenticated": False,
                "requires_credentials": True,
                "status": "unconfigured",
                "collection": self.collection_id,
                "reason": "GEE_ENABLED is false. Set GEE_ENABLED=true, GEE_PROJECT_ID, and service account credentials to activate.",
            }

        if not self._has_credentials_present():
            return {
                "provider": self.provider_name,
                "display_name": "Google Earth Engine (S2_SR_HARMONIZED)",
                "configured": False,
                "authenticated": False,
                "requires_credentials": True,
                "status": "missing_credentials",
                "collection": self.collection_id,
                "reason": "No GEE service account key or local Earth Engine credentials found.",
            }

        try:
            ee = self._initialize_ee()
            # Perform lightweight live API check
            _ = ee.Number(1).getInfo()
            return {
                "provider": self.provider_name,
                "display_name": "Google Earth Engine (S2_SR_HARMONIZED)",
                "configured": True,
                "authenticated": True,
                "requires_credentials": True,
                "status": "operational",
                "collection": self.collection_id,
                "project_id": self.settings.GEE_PROJECT_ID,
                "reason": "Authenticated and connected to Google Earth Engine.",
            }
        except Exception as exc:
            return {
                "provider": self.provider_name,
                "display_name": "Google Earth Engine (S2_SR_HARMONIZED)",
                "configured": True,
                "authenticated": False,
                "requires_credentials": True,
                "status": "auth_error",
                "collection": self.collection_id,
                "reason": str(exc),
            }

    def search_scenes(
        self,
        geometry: Dict[str, Any],
        start_date: str,
        end_date: str,
        max_cloud_cover: float = 30.0,
        limit: int = 12,
    ) -> List[Dict[str, Any]]:
        ee = self._initialize_ee()
        ee_geom = ee.Geometry(geometry)
        col = (
            ee.ImageCollection(self.collection_id)
            .filterBounds(ee_geom)
            .filterDate(start_date, end_date)
            .filter(ee.Filter.lte("CLOUDY_PIXEL_PERCENTAGE", float(max_cloud_cover)))
            .sort("system:time_start", False)
            .limit(int(limit))
        )

        info = col.getInfo()
        features = info.get("features", [])
        scenes: List[Dict[str, Any]] = []
        for feat in features:
            props = feat.get("properties", {})
            img_id = feat.get("id")
            ts_ms = props.get("system:time_start")
            acq_iso = None
            if ts_ms:
                from datetime import datetime, timezone
                acq_iso = datetime.fromtimestamp(ts_ms / 1000.0, tz=timezone.utc).isoformat()

            img = ee.Image(img_id).clip(ee_geom)
            rgb_map = img.getMapId({"bands": ["B4", "B3", "B2"], "min": 0, "max": 3000})
            fcc_map = img.getMapId({"bands": ["B8", "B4", "B3"], "min": 0, "max": 4000})

            scenes.append(
                {
                    "scene_id": props.get("PRODUCT_ID") or img_id,
                    "provider": self.provider_name,
                    "collection": self.collection_id,
                    "acquisition_date": acq_iso,
                    "cloud_cover": props.get("CLOUDY_PIXEL_PERCENTAGE"),
                    "bbox": None,
                    "geometry": geometry,
                    "assets_json": {
                        "gee_image_id": img_id,
                        "true_color_tiles": rgb_map["tile_fetcher"].url_format,
                        "false_color_tiles": fcc_map["tile_fetcher"].url_format,
                    },
                    "properties_json": {
                        "mgrs_tile": props.get("MGRS_TILE"),
                        "spacecraft": props.get("SPACECRAFT_NAME"),
                        "solar_azimuth": props.get("MEAN_SOLAR_AZIMUTH_ANGLE"),
                        "solar_zenith": props.get("MEAN_SOLAR_ZENITH_ANGLE"),
                        "gee_image_id": img_id,
                    },
                    "status": "available",
                }
            )
        return scenes

    def fetch_clipped_bands(
        self,
        scene: Dict[str, Any],
        aoi_geometry: Dict[str, Any],
        max_dim: int = 512,
    ) -> BandBundle:
        import io
        import zipfile
        import httpx
        import numpy as np
        import rasterio
        from rasterio.features import geometry_mask
        from shapely.geometry import shape, mapping
        from shapely.ops import transform as shapely_transform
        import pyproj

        ee = self._initialize_ee()
        ee_geom = ee.Geometry(aoi_geometry)
        img_id = scene.get("properties_json", {}).get("gee_image_id") or scene.get("assets_json", {}).get("gee_image_id")
        if not img_id:
            raise ValueError("Missing gee_image_id on scene record.")

        img = (
            ee.Image(img_id)
            .select(["B2", "B3", "B4", "B8", "B11", "SCL"])
            .clip(ee_geom)
        )
        url = img.getDownloadURL(
            {
                "name": "s2_clip",
                "scale": 10,
                "region": aoi_geometry,
                "format": "GEO_TIFF",
            }
        )
        with httpx.Client(timeout=60.0) as client:
            resp = client.get(url)
            resp.raise_for_status()
            tif_bytes = resp.content

        with rasterio.MemoryFile(tif_bytes) as memfile:
            with memfile.open() as src:
                arr = src.read()  # (6, H, W)
                transform = src.transform
                epsg = src.crs.to_epsg() or 32644
                dst_shape = (src.height, src.width)

        aoi_shape = shape(aoi_geometry)
        minx, miny, maxx, maxy = aoi_shape.bounds
        transformer = pyproj.Transformer.from_crs("EPSG:4326", f"EPSG:{epsg}", always_xy=True)
        aoi_proj = shapely_transform(transformer.transform, aoi_shape)
        inside_aoi = geometry_mask([mapping(aoi_proj)], out_shape=dst_shape, transform=transform, invert=True)

        blue = np.clip(arr[0].astype(np.float32) / 10000.0, 0.0, 1.0)
        green = np.clip(arr[1].astype(np.float32) / 10000.0, 0.0, 1.0)
        red = np.clip(arr[2].astype(np.float32) / 10000.0, 0.0, 1.0)
        nir = np.clip(arr[3].astype(np.float32) / 10000.0, 0.0, 1.0)
        swir1 = np.clip(arr[4].astype(np.float32) / 10000.0, 0.0, 1.0)
        scl = arr[5].astype(np.uint8)
        valid_mask = inside_aoi & np.isfinite(blue) & np.isfinite(nir)

        return BandBundle(
            blue=blue,
            green=green,
            red=red,
            nir=nir,
            swir1=swir1,
            scl=scl,
            valid_mask=valid_mask,
            transform=transform,
            crs_epsg=int(epsg),
            bounds_wgs84=[minx, miny, maxx, maxy],
            pixel_area_m2=float(abs(transform.a * transform.e)),
            provenance={
                "provider": self.provider_name,
                "scene_id": scene.get("scene_id"),
                "gee_image_id": img_id,
                "acquisition_date": str(scene.get("acquisition_date")),
                "cloud_cover": scene.get("cloud_cover"),
                "crs": f"EPSG:{epsg}",
                "source_type": "real_satellite_observation",
            },
        )

