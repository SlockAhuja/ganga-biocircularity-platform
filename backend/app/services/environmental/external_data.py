from datetime import datetime, timezone
from typing import Any, Dict, List
import httpx


def fetch_open_meteo_hydro_context(lat: float = 25.4358, lon: float = 81.8463) -> Dict[str, Any]:
    """
    Fetches live meteorological context from Open-Meteo (temperature, precipitation, wind, radiation)
    which governs water hyacinth growth kinetics and solar drying feasibility.
    """
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": lat,
        "longitude": lon,
        "current": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m",
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,shortwave_radiation_sum",
        "timezone": "Asia/Kolkata",
        "forecast_days": 5,
    }
    try:
        with httpx.Client(timeout=8.0) as client:
            resp = client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
        return {
            "provider": "Open-Meteo",
            "status": "operational",
            "data_classification": "observed_or_assimilated_api",
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "coordinates": {"lat": lat, "lon": lon},
            "current": data.get("current", {}),
            "daily": data.get("daily", {}),
        }
    except Exception as exc:
        return {
            "provider": "Open-Meteo",
            "status": "unavailable",
            "data_classification": "unavailable",
            "error": str(exc),
            "coordinates": {"lat": lat, "lon": lon},
        }


def get_reference_water_quality() -> Dict[str, Any]:
    """
    Returns CPCB / NWMP & India-WRIS reference monitoring station metadata and baseline
    literature parameters for Prayagraj Ganga reaches.
    Explicitly tagged as `reference_baseline` — never misrepresented as live telemetry.
    """
    stations: List[Dict[str, Any]] = [
        {
            "station_code": "NWMP-1046",
            "name": "Ganga at Rasoolabad / Phaphamau (Prayagraj U/S)",
            "source": "CPCB NWMP Reference Catalog",
            "latitude": 25.4852,
            "longitude": 81.8624,
            "data_classification": "reference_baseline",
            "parameters": {"pH": 7.7, "DO_mg_l": 7.2, "BOD_mg_l": 2.9, "COD_mg_l": 14.2, "TSS_mg_l": 26.0},
        },
        {
            "station_code": "NWMP-1049",
            "name": "Ganga-Yamuna Confluence at Sangam (Prayagraj)",
            "source": "CPCB NWMP Reference Catalog",
            "latitude": 25.4265,
            "longitude": 81.8832,
            "data_classification": "reference_baseline",
            "parameters": {"pH": 7.6, "DO_mg_l": 6.1, "BOD_mg_l": 3.6, "COD_mg_l": 18.6, "TSS_mg_l": 32.4},
        },
        {
            "station_code": "NWMP-1050",
            "name": "Ganga at Daraganj / Shastri Bridge (Prayagraj)",
            "source": "CPCB NWMP Reference Catalog",
            "latitude": 25.4445,
            "longitude": 81.8748,
            "data_classification": "reference_baseline",
            "parameters": {"pH": 7.5, "DO_mg_l": 5.4, "BOD_mg_l": 4.1, "COD_mg_l": 20.5, "TSS_mg_l": 35.1},
        },
        {
            "station_code": "CWC-PRY-01",
            "name": "India-WRIS / CWC Chhatnag Gauge Station",
            "source": "India-WRIS / CWC Reference Station",
            "latitude": 25.4190,
            "longitude": 81.9080,
            "data_classification": "reference_baseline",
            "parameters": {"pH": 7.5, "DO_mg_l": 5.6, "BOD_mg_l": 3.9, "COD_mg_l": 19.0, "TSS_mg_l": 31.0},
        },
    ]

    heavy_metal_reference = [
        {"element": "Cr", "concentration_mg_kg_ts": 1.25, "uptake_factor": 0.73, "guideline_limit_mg_kg": 50.0, "status": "Within Compost Threshold", "classification": "reference_literature"},
        {"element": "Pb", "concentration_mg_kg_ts": 2.18, "uptake_factor": 0.65, "guideline_limit_mg_kg": 100.0, "status": "Within Compost Threshold", "classification": "reference_literature"},
        {"element": "Cd", "concentration_mg_kg_ts": 0.35, "uptake_factor": 0.62, "guideline_limit_mg_kg": 5.0, "status": "Within Compost Threshold", "classification": "reference_literature"},
        {"element": "Ni", "concentration_mg_kg_ts": 1.82, "uptake_factor": 0.70, "guideline_limit_mg_kg": 50.0, "status": "Within Compost Threshold", "classification": "reference_literature"},
        {"element": "Hg", "concentration_mg_kg_ts": 0.08, "uptake_factor": 0.55, "status": "Within Compost Threshold", "guideline_limit_mg_kg": 0.15, "classification": "reference_literature"},
        {"element": "As", "concentration_mg_kg_ts": 0.42, "uptake_factor": 0.60, "guideline_limit_mg_kg": 10.0, "status": "Within Compost Threshold", "classification": "reference_literature"},
        {"element": "Zn", "concentration_mg_kg_ts": 12.6, "uptake_factor": 0.58, "guideline_limit_mg_kg": 1000.0, "status": "Within Compost Threshold", "classification": "reference_literature"},
        {"element": "Cu", "concentration_mg_kg_ts": 5.14, "uptake_factor": 0.61, "guideline_limit_mg_kg": 300.0, "status": "Within Compost Threshold", "classification": "reference_literature"},
    ]

    return {
        "provenance": {
            "cpcb_nwmp_api": "No public unauthenticated live telemetry endpoint available; using CPCB NWMP & India-WRIS station coordinates and reference baseline ranges.",
            "data_classification": "reference_baseline",
        },
        "stations": stations,
        "heavy_metals": heavy_metal_reference,
    }

