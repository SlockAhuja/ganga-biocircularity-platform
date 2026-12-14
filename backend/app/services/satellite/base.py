from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any, Dict, List
import numpy as np


@dataclass
class BandBundle:
    """Clipped Sentinel-2 surface reflectance bands aligned on a common UTM grid."""
    blue: np.ndarray     # B02 (reflectance 0..1)
    green: np.ndarray    # B03 (reflectance 0..1)
    red: np.ndarray      # B04 (reflectance 0..1)
    nir: np.ndarray      # B08 (reflectance 0..1)
    swir1: np.ndarray    # B11 (reflectance 0..1)
    scl: np.ndarray      # Scene Classification Layer (uint8)
    valid_mask: np.ndarray  # Boolean inside-AOI & non-nodata mask
    transform: Any       # affine.Affine in projected UTM CRS
    crs_epsg: int
    bounds_wgs84: List[float]  # [min_lon, min_lat, max_lon, max_lat]
    pixel_area_m2: float
    provenance: Dict[str, Any]


class SatelliteProvider(ABC):
    provider_name: str = "base"

    @abstractmethod
    def get_status(self) -> Dict[str, Any]:
        """Return live provider configuration & connectivity status."""

    @abstractmethod
    def search_scenes(
        self,
        geometry: Dict[str, Any],
        start_date: str,
        end_date: str,
        max_cloud_cover: float = 30.0,
        limit: int = 12,
    ) -> List[Dict[str, Any]]:
        """Discover scenes intersecting the GeoJSON geometry."""

    @abstractmethod
    def fetch_clipped_bands(
        self,
        scene: Dict[str, Any],
        aoi_geometry: Dict[str, Any],
        max_dim: int = 512,
    ) -> BandBundle:
        """Retrieve clipped Sentinel-2 bands aligned on a common projected grid."""

