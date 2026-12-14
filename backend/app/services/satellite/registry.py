from typing import Any, Dict, List

from app.services.satellite.base import SatelliteProvider
from app.services.satellite.stac_provider import EarthSearchSTACProvider
from app.services.satellite.gee_provider import GoogleEarthEngineProvider


def get_satellite_provider(provider_name: str) -> SatelliteProvider:
    if provider_name == "earth_search_stac":
        return EarthSearchSTACProvider()
    if provider_name == "gee_s2_sr_harmonized":
        return GoogleEarthEngineProvider()
    raise ValueError(f"Unsupported satellite provider: {provider_name}")


def list_provider_statuses() -> List[Dict[str, Any]]:
    return [
        EarthSearchSTACProvider().get_status(),
        GoogleEarthEngineProvider().get_status(),
    ]

