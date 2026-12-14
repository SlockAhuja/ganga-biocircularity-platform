from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple
import httpx
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.features import geometry_mask
from rasterio.warp import calculate_default_transform, reproject, transform_bounds
from rasterio.windows import from_bounds
from shapely.geometry import shape, mapping
from shapely.ops import transform as shapely_transform
import pyproj

from app.core.config import get_settings
from app.services.satellite.base import BandBundle, SatelliteProvider


def _resolve_asset_url(assets: Dict[str, Any], candidates: List[str]) -> Optional[str]:
    for key in candidates:
        if key in assets and isinstance(assets[key], dict) and assets[key].get("href"):
            return assets[key]["href"]
    return None


class EarthSearchSTACProvider(SatelliteProvider):
    """
    Real public Sentinel-2 L2A Cloud-Optimized GeoTIFF (COG) provider
    backed by Element84 Earth Search STAC v1.
    """

    provider_name = "earth_search_stac"

    def __init__(self):
        self.settings = get_settings()
        self.api_url = self.settings.STAC_API_URL.rstrip("/")
        self.collection = self.settings.STAC_COLLECTION

    def get_status(self) -> Dict[str, Any]:
        try:
            with httpx.Client(timeout=6.0) as client:
                resp = client.get(f"{self.api_url}/collections/{self.collection}")
                ok = resp.status_code == 200
                return {
                    "provider": self.provider_name,
                    "display_name": "Sentinel-2 L2A (Earth Search STAC)",
                    "configured": True,
                    "authenticated": True,
                    "requires_credentials": False,
                    "status": "operational" if ok else "degraded",
                    "endpoint": self.api_url,
                    "collection": self.collection,
                    "http_status": resp.status_code,
                    "reason": "Public Copernicus Sentinel-2 L2A COG catalog reachable." if ok else f"HTTP {resp.status_code}",
                }
        except Exception as exc:
            return {
                "provider": self.provider_name,
                "display_name": "Sentinel-2 L2A (Earth Search STAC)",
                "configured": True,
                "authenticated": False,
                "requires_credentials": False,
                "status": "unreachable",
                "endpoint": self.api_url,
                "collection": self.collection,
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
        dt_start = start_date if "T" in start_date else f"{start_date}T00:00:00Z"
        dt_end = end_date if "T" in end_date else f"{end_date}T23:59:59Z"

        payload = {
            "collections": [self.collection],
            "intersects": geometry,
            "datetime": f"{dt_start}/{dt_end}",
            "query": {
                "eo:cloud_cover": {"lte": float(max_cloud_cover)},
            },
            "limit": int(limit),
            "sortby": [{"field": "properties.datetime", "direction": "desc"}],
        }

        with httpx.Client(timeout=25.0) as client:
            resp = client.post(f"{self.api_url}/search", json=payload)
            resp.raise_for_status()
            data = resp.json()

        features = data.get("features", [])
        results: List[Dict[str, Any]] = []
        for feat in features:
            props = feat.get("properties", {})
            assets = feat.get("assets", {})

            compact_assets = {}
            for k in (
                "blue", "green", "red", "rededge1", "rededge2", "rededge3",
                "nir", "nir08", "nir09", "swir16", "swir22", "scl", "visual", "thumbnail",
                "B02", "B03", "B04", "B05", "B06", "B07", "B08", "B8A", "B11", "B12", "SCL",
            ):
                if k in assets:
                    compact_assets[k] = {
                        "href": assets[k].get("href"),
                        "type": assets[k].get("type"),
                        "title": assets[k].get("title"),
                    }

            results.append(
                {
                    "scene_id": feat.get("id"),
                    "provider": self.provider_name,
                    "collection": feat.get("collection", self.collection),
                    "acquisition_date": props.get("datetime"),
                    "cloud_cover": props.get("eo:cloud_cover"),
                    "bbox": feat.get("bbox"),
                    "geometry": feat.get("geometry"),
                    "assets_json": compact_assets,
                    "properties_json": {
                        "platform": props.get("platform"),
                        "constellation": props.get("constellation"),
                        "mgrs_tile": props.get("grid:code") or props.get("s2:mgrs_tile"),
                        "proj_epsg": props.get("proj:epsg") or props.get("proj:code"),
                        "processing_baseline": props.get("s2:processing_baseline"),
                        "sun_elevation": props.get("view:sun_elevation"),
                        "sun_azimuth": props.get("view:sun_azimuth"),
                        "water_percentage": props.get("s2:water_percentage"),
                        "vegetation_percentage": props.get("s2:vegetation_percentage"),
                        "earthsearch_id": feat.get("id"),
                    },
                    "status": "available",
                }
            )
        return results

    def _read_cog_band_to_target(
        self,
        url: str,
        aoi_bounds_src_crs: Tuple[float, float, float, float],
        dst_crs: rasterio.crs.CRS,
        dst_transform: rasterio.Affine,
        dst_shape: Tuple[int, int],
        is_categorical: bool = False,
    ) -> np.ndarray:
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", AWS_NO_SIGN_REQUEST="YES"):
            with rasterio.open(url) as src:
                # Transform destination bounds if src CRS differs
                src_bounds = aoi_bounds_src_crs
                if src.crs != dst_crs:
                    src_bounds = transform_bounds(dst_crs, src.crs, *aoi_bounds_src_crs, densify_pts=21)

                # Clamp window inside raster bounds
                win = from_bounds(*src_bounds, transform=src.transform)
                win = win.round_offsets().round_lengths()
                full_win = rasterio.windows.Window(0, 0, src.width, src.height)
                clipped_win = win.intersection(full_win)

                src_arr = src.read(1, window=clipped_win)
                src_win_transform = src.window_transform(clipped_win)

                dst_dtype = np.uint8 if is_categorical else np.float32
                dst_arr = np.zeros(dst_shape, dtype=dst_dtype)
                resampling = Resampling.nearest if is_categorical else Resampling.bilinear

                reproject(
                    source=src_arr,
                    destination=dst_arr,
                    src_transform=src_win_transform,
                    src_crs=src.crs,
                    dst_transform=dst_transform,
                    dst_crs=dst_crs,
                    resampling=resampling,
                )
                return dst_arr

    def fetch_clipped_bands(
        self,
        scene: Dict[str, Any],
        aoi_geometry: Dict[str, Any],
        max_dim: int = 512,
    ) -> BandBundle:
        assets = scene.get("assets_json", {})
        blue_url = _resolve_asset_url(assets, ["blue", "B02"])
        green_url = _resolve_asset_url(assets, ["green", "B03"])
        red_url = _resolve_asset_url(assets, ["red", "B04"])
        nir_url = _resolve_asset_url(assets, ["nir", "B08", "nir08"])
        swir1_url = _resolve_asset_url(assets, ["swir16", "B11"])
        scl_url = _resolve_asset_url(assets, ["scl", "SCL"])

        if not all([blue_url, green_url, red_url, nir_url, swir1_url]):
            raise ValueError(f"Scene {scene.get('scene_id')} is missing required Sentinel-2 spectral band assets.")

        aoi_shape = shape(aoi_geometry)
        minx, miny, maxx, maxy = aoi_shape.bounds

        # Determine native CRS from blue band header
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", AWS_NO_SIGN_REQUEST="YES"):
            with rasterio.open(blue_url) as ref_src:
                dst_crs = ref_src.crs
                epsg = dst_crs.to_epsg() or 32644

        # Project AOI into raster UTM CRS
        transformer = pyproj.Transformer.from_crs("EPSG:4326", f"EPSG:{epsg}", always_xy=True)
        aoi_proj = shapely_transform(transformer.transform, aoi_shape)
        pminx, pminy, pmaxx, pmaxy = aoi_proj.bounds

        # Compute target grid at ~10m resolution (capped at max_dim pixels per side)
        width_m = max(pmaxx - pminx, 10.0)
        height_m = max(pmaxy - pminy, 10.0)
        res = max(10.0, width_m / max_dim, height_m / max_dim)
        cols = max(16, int(np.ceil(width_m / res)))
        rows = max(16, int(np.ceil(height_m / res)))
        dst_transform = rasterio.transform.from_bounds(pminx, pminy, pmaxx, pmaxy, cols, rows)
        dst_shape = (rows, cols)
        dst_bounds = (pminx, pminy, pmaxx, pmaxy)

        blue_raw = self._read_cog_band_to_target(blue_url, dst_bounds, dst_crs, dst_transform, dst_shape)
        green_raw = self._read_cog_band_to_target(green_url, dst_bounds, dst_crs, dst_transform, dst_shape)
        red_raw = self._read_cog_band_to_target(red_url, dst_bounds, dst_crs, dst_transform, dst_shape)
        nir_raw = self._read_cog_band_to_target(nir_url, dst_bounds, dst_crs, dst_transform, dst_shape)
        swir1_raw = self._read_cog_band_to_target(swir1_url, dst_bounds, dst_crs, dst_transform, dst_shape)

        if scl_url:
            scl = self._read_cog_band_to_target(scl_url, dst_bounds, dst_crs, dst_transform, dst_shape, is_categorical=True)
        else:
            scl = np.full(dst_shape, 4, dtype=np.uint8)

        # Sentinel-2 L2A PB >= 04.00 uses +1000 DN offset; Earth Search COGs reflect raw Sentinel-2 L2A DNs
        props = scene.get("properties_json", {})
        baseline_str = str(props.get("processing_baseline") or "05.00")
        try:
            pb_val = float(baseline_str)
        except ValueError:
            pb_val = 5.0

        def _scale_s2(arr: np.ndarray) -> np.ndarray:
            arr_f = arr.astype(np.float32)
            nodata = arr_f <= 0
            if pb_val >= 4.0 and np.nanmedian(arr_f[~nodata]) > 1000 if np.any(~nodata) else False:
                arr_f = (arr_f - 1000.0) / 10000.0
            else:
                arr_f = arr_f / 10000.0
            arr_f[nodata] = np.nan
            return np.clip(arr_f, 0.0, 1.0)

        blue = _scale_s2(blue_raw)
        green = _scale_s2(green_raw)
        red = _scale_s2(red_raw)
        nir = _scale_s2(nir_raw)
        swir1 = _scale_s2(swir1_raw)

        # Inside AOI polygon mask (True inside AOI)
        inside_aoi = geometry_mask([mapping(aoi_proj)], out_shape=dst_shape, transform=dst_transform, invert=True)
        valid_mask = inside_aoi & np.isfinite(blue) & np.isfinite(green) & np.isfinite(red) & np.isfinite(nir) & np.isfinite(swir1)

        pixel_area_m2 = float(abs(dst_transform.a * dst_transform.e))

        return BandBundle(
            blue=blue,
            green=green,
            red=red,
            nir=nir,
            swir1=swir1,
            scl=scl,
            valid_mask=valid_mask,
            transform=dst_transform,
            crs_epsg=int(epsg),
            bounds_wgs84=[minx, miny, maxx, maxy],
            pixel_area_m2=pixel_area_m2,
            provenance={
                "provider": self.provider_name,
                "scene_id": scene.get("scene_id"),
                "acquisition_date": str(scene.get("acquisition_date")),
                "cloud_cover": scene.get("cloud_cover"),
                "processing_baseline": baseline_str,
                "resolution_m": round(res, 2),
                "crs": f"EPSG:{epsg}",
                "source_type": "real_satellite_observation",
            },
        )

