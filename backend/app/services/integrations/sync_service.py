from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional
import httpx
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.entities import IntegrationSyncLog, RegionAOI, SatelliteScene
from app.services.environmental.external_data import fetch_open_meteo_hydro_context
from app.services.satellite.registry import get_satellite_provider


def _latest_log_map(db: Session) -> Dict[str, IntegrationSyncLog]:
    logs = db.query(IntegrationSyncLog).order_by(IntegrationSyncLog.synced_at.desc()).all()
    out: Dict[str, IntegrationSyncLog] = {}
    for log in logs:
        if log.provider_key not in out:
            out[log.provider_key] = log
    return out


def _last_success_map(db: Session) -> Dict[str, IntegrationSyncLog]:
    logs = (
        db.query(IntegrationSyncLog)
        .filter(IntegrationSyncLog.status == "CONNECTED")
        .order_by(IntegrationSyncLog.synced_at.desc())
        .all()
    )
    out: Dict[str, IntegrationSyncLog] = {}
    for log in logs:
        if log.provider_key not in out:
            out[log.provider_key] = log
    return out


def get_all_integration_statuses(db: Session) -> List[Dict[str, Any]]:
    settings = get_settings()
    latest = _latest_log_map(db)
    last_ok = _last_success_map(db)

    maptiler_configured = bool(settings.MAPTILER_API_KEY or settings.VITE_MAPTILER_API_KEY)
    gee_configured = bool(settings.GEE_ENABLED and (settings.GEE_SERVICE_ACCOUNT_KEY_PATH or settings.GEE_PROJECT_ID))
    cdse_configured = bool(settings.CDSE_USERNAME and settings.CDSE_PASSWORD)
    earthdata_configured = bool(settings.EARTHDATA_TOKEN)
    smtp_configured = bool(settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD)
    resend_configured = bool(settings.RESEND_API_KEY)

    catalog = [
        # 1. Satellite Providers
        {
            "provider_key": "earth_search_stac",
            "provider_name": "Sentinel-2 L2A (Earth Search STAC)",
            "category": "Satellite Providers",
            "credential_status": "Public Unauthenticated",
            "configured": True,
            "default_status": "CONNECTED" if "earth_search_stac" in last_ok else "OPTIONAL",
            "can_sync": True,
            "priority": "Critical",
            "env_vars": ["STAC_API_URL", "STAC_COLLECTION"],
        },
        {
            "provider_key": "gee_s2_sr_harmonized",
            "provider_name": "Google Earth Engine (S2_SR_HARMONIZED)",
            "category": "Satellite Providers",
            "credential_status": "Configured via env" if gee_configured else "Credentials Missing",
            "configured": gee_configured,
            "default_status": "NOT CONFIGURED",
            "can_sync": gee_configured,
            "priority": "High",
            "env_vars": ["GEE_ENABLED", "GEE_PROJECT_ID", "GEE_SERVICE_ACCOUNT_EMAIL", "GEE_SERVICE_ACCOUNT_KEY_PATH"],
        },
        {
            "provider_key": "copernicus_dataspace",
            "provider_name": "Copernicus Data Space Ecosystem (CDSE)",
            "category": "Satellite Providers",
            "credential_status": "Configured via env" if cdse_configured else "Not Configured (Optional)",
            "configured": cdse_configured,
            "default_status": "OPTIONAL" if not cdse_configured else "NOT CONFIGURED",
            "can_sync": cdse_configured,
            "priority": "Medium",
            "env_vars": ["CDSE_USERNAME", "CDSE_PASSWORD", "CDSE_CLIENT_ID"],
        },
        {
            "provider_key": "nasa_earthdata",
            "provider_name": "NASA Earthdata CMR",
            "category": "Satellite Providers",
            "credential_status": "Token Configured" if earthdata_configured else "Not Configured (Optional)",
            "configured": earthdata_configured,
            "default_status": "OPTIONAL",
            "can_sync": False,
            "priority": "Low",
            "env_vars": ["EARTHDATA_TOKEN"],
        },
        # 2. GIS Providers
        {
            "provider_key": "maptiler",
            "provider_name": "MapTiler Satellite Basemaps",
            "category": "GIS Providers",
            "credential_status": "API Key Configured" if maptiler_configured else "Not Configured (Esri Fallback Active)",
            "configured": maptiler_configured,
            "default_status": "OPTIONAL" if not maptiler_configured else "NOT CONFIGURED",
            "can_sync": False,
            "priority": "Medium",
            "env_vars": ["VITE_MAPTILER_API_KEY", "MAPTILER_API_KEY"],
        },
        {
            "provider_key": "esri_world_imagery",
            "provider_name": "Esri World Imagery",
            "category": "GIS Providers",
            "credential_status": "Public Attribution",
            "configured": True,
            "default_status": "CONNECTED" if "esri_world_imagery" in last_ok else "OPTIONAL",
            "can_sync": False,
            "priority": "High",
            "env_vars": [],
        },
        {
            "provider_key": "openstreetmap",
            "provider_name": "OpenStreetMap & OpenTopoMap Tiles",
            "category": "GIS Providers",
            "credential_status": "Public Attribution",
            "configured": True,
            "default_status": "CONNECTED" if "openstreetmap" in last_ok else "OPTIONAL",
            "can_sync": False,
            "priority": "High",
            "env_vars": [],
        },
        # 3. Weather Providers
        {
            "provider_key": "open_meteo",
            "provider_name": "Open-Meteo Forecast & Hydrology Context",
            "category": "Weather Providers",
            "credential_status": "Public Unauthenticated",
            "configured": True,
            "default_status": "CONNECTED" if "open_meteo" in last_ok else "OPTIONAL",
            "can_sync": True,
            "priority": "High",
            "env_vars": [],
        },
        {
            "provider_key": "nasa_power",
            "provider_name": "NASA POWER Agro-Climatology",
            "category": "Weather Providers",
            "credential_status": "Public Unauthenticated",
            "configured": True,
            "default_status": "CONNECTED" if "nasa_power" in last_ok else "OPTIONAL",
            "can_sync": True,
            "priority": "Medium",
            "env_vars": [],
        },
        # 4. Water Quality Providers
        {
            "provider_key": "cpcb_nwmp_india_wris",
            "provider_name": "CPCB NWMP / India-WRIS / CWC",
            "category": "Water Quality Providers",
            "credential_status": "No Public Live REST API (Reference Catalog + CSV Import)",
            "configured": True,
            "default_status": "REFERENCE DATA ONLY",
            "can_sync": False,
            "priority": "High",
            "env_vars": [],
        },
        # 5. Email Providers
        {
            "provider_key": "smtp_email",
            "provider_name": "Institutional SMTP Server",
            "category": "Email Providers",
            "credential_status": "Configured via env" if smtp_configured else "Not Configured",
            "configured": smtp_configured,
            "default_status": "NOT CONFIGURED",
            "can_sync": False,
            "priority": "Medium",
            "env_vars": ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "SMTP_FROM_EMAIL"],
        },
        {
            "provider_key": "resend",
            "provider_name": "Resend Transactional Email",
            "category": "Email Providers",
            "credential_status": "Configured via env" if resend_configured else "Not Configured (Optional)",
            "configured": resend_configured,
            "default_status": "OPTIONAL",
            "can_sync": False,
            "priority": "Low",
            "env_vars": ["RESEND_API_KEY"],
        },
        # 6. Database
        {
            "provider_key": "database_engine",
            "provider_name": "PostgreSQL + PostGIS" if settings.is_postgres else "SQLite Local Development DB",
            "category": "Database",
            "credential_status": "Configured via DATABASE_URL",
            "configured": True,
            "default_status": "CONNECTED",
            "can_sync": False,
            "priority": "Critical",
            "env_vars": ["DATABASE_URL"],
        },
        # 7. External Integrations / Field & Lab Imports
        {
            "provider_key": "field_lab_importer",
            "provider_name": "Laboratory & Field CSV / GeoJSON Importer",
            "category": "External Integrations",
            "credential_status": "Internal Protected Endpoint",
            "configured": True,
            "default_status": "CONNECTED",
            "can_sync": False,
            "priority": "Critical",
            "env_vars": [],
        },
    ]

    output: List[Dict[str, Any]] = []
    for item in catalog:
        key = item["provider_key"]
        l_row = latest.get(key)
        ok_row = last_ok.get(key)
        # Never show CONNECTED unless either database/internal or successfully tested
        status = l_row.status if l_row else item["default_status"]
        if key == "cpcb_nwmp_india_wris":
            status = "REFERENCE DATA ONLY"

        output.append(
            {
                "provider_key": key,
                "provider_name": item["provider_name"],
                "category": item["category"],
                "connection_status": status,
                "credential_status": item["credential_status"],
                "configured": item["configured"],
                "can_sync": item["can_sync"],
                "priority": item["priority"],
                "env_vars": item["env_vars"],
                "last_successful_connection": ok_row.synced_at.isoformat() if ok_row else None,
                "last_sync": l_row.synced_at.isoformat() if (l_row and l_row.action == "sync") else None,
                "error_message": l_row.message if (l_row and l_row.status == "ERROR") else None,
                "last_message": l_row.message if l_row else None,
            }
        )
    return output


def _record_log(
    db: Session,
    provider_key: str,
    category: str,
    action: str,
    status: str,
    message: str,
    fetched: int = 0,
    saved: int = 0,
    skipped: int = 0,
    metadata: Optional[Dict[str, Any]] = None,
    user_id: Optional[int] = None,
) -> IntegrationSyncLog:
    row = IntegrationSyncLog(
        provider_key=provider_key,
        category=category,
        action=action,
        status=status,
        records_fetched=fetched,
        records_saved=saved,
        duplicates_skipped=skipped,
        message=message,
        metadata_json=metadata or {},
        triggered_by_id=user_id,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


def test_integration_provider(db: Session, provider_key: str, user_id: Optional[int] = None) -> IntegrationSyncLog:
    settings = get_settings()

    if provider_key == "earth_search_stac":
        st = get_satellite_provider("earth_search_stac").get_status()
        ok = st.get("status") == "operational"
        return _record_log(
            db, provider_key, "Satellite Providers", "test",
            "CONNECTED" if ok else "ERROR",
            st.get("reason", "Checked Earth Search STAC."),
            metadata=st, user_id=user_id,
        )

    if provider_key == "gee_s2_sr_harmonized":
        st = get_satellite_provider("gee_s2_sr_harmonized").get_status()
        status = "CONNECTED" if st.get("authenticated") else ("NOT CONFIGURED" if st.get("status") in ("unconfigured", "missing_credentials") else "ERROR")
        return _record_log(
            db, provider_key, "Satellite Providers", "test", status,
            st.get("reason", "GEE status checked."), metadata=st, user_id=user_id,
        )

    if provider_key == "copernicus_dataspace":
        if not (settings.CDSE_USERNAME and settings.CDSE_PASSWORD):
            return _record_log(
                db, provider_key, "Satellite Providers", "test", "NOT CONFIGURED",
                "Set CDSE_USERNAME and CDSE_PASSWORD in .env to enable CDSE OAuth testing.", user_id=user_id,
            )
        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.post(
                    "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token",
                    data={
                        "grant_type": "password",
                        "username": settings.CDSE_USERNAME,
                        "password": settings.CDSE_PASSWORD,
                        "client_id": settings.CDSE_CLIENT_ID,
                    },
                )
                ok = resp.status_code == 200 and "access_token" in resp.json()
                return _record_log(
                    db, provider_key, "Satellite Providers", "test",
                    "CONNECTED" if ok else "ERROR",
                    "CDSE OAuth token verified." if ok else f"CDSE auth failed: HTTP {resp.status_code}",
                    user_id=user_id,
                )
        except Exception as exc:
            return _record_log(db, provider_key, "Satellite Providers", "test", "ERROR", str(exc), user_id=user_id)

    if provider_key == "nasa_earthdata":
        if not settings.EARTHDATA_TOKEN:
            return _record_log(
                db, provider_key, "Satellite Providers", "test", "NOT CONFIGURED",
                "Set EARTHDATA_TOKEN in .env to connect NASA Earthdata CMR.", user_id=user_id,
            )
        try:
            with httpx.Client(timeout=8.0) as client:
                r = client.get(
                    "https://cmr.earthdata.nasa.gov/search/collections.json?page_size=1",
                    headers={"Authorization": f"Bearer {settings.EARTHDATA_TOKEN}"},
                )
                ok = r.status_code == 200
                return _record_log(
                    db, provider_key, "Satellite Providers", "test",
                    "CONNECTED" if ok else "ERROR",
                    "NASA CMR reachable with token." if ok else f"HTTP {r.status_code}", user_id=user_id,
                )
        except Exception as exc:
            return _record_log(db, provider_key, "Satellite Providers", "test", "ERROR", str(exc), user_id=user_id)

    if provider_key == "maptiler":
        key = settings.MAPTILER_API_KEY or settings.VITE_MAPTILER_API_KEY
        if not key:
            return _record_log(
                db, provider_key, "GIS Providers", "test", "NOT CONFIGURED",
                "No MapTiler key set; GIS workspace uses Esri World Imagery & OSM.", user_id=user_id,
            )
        try:
            with httpx.Client(timeout=8.0) as client:
                r = client.get(f"https://api.maptiler.com/maps/satellite/tiles.json?key={key}")
                ok = r.status_code == 200
                return _record_log(
                    db, provider_key, "GIS Providers", "test",
                    "CONNECTED" if ok else "ERROR",
                    "MapTiler Satellite tiles.json verified." if ok else f"MapTiler HTTP {r.status_code}",
                    user_id=user_id,
                )
        except Exception as exc:
            return _record_log(db, provider_key, "GIS Providers", "test", "ERROR", str(exc), user_id=user_id)

    if provider_key in ("esri_world_imagery", "openstreetmap"):
        url = (
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer?f=json"
            if provider_key == "esri_world_imagery"
            else "https://tile.openstreetmap.org/0/0/0.png"
        )
        try:
            with httpx.Client(timeout=8.0, headers={"User-Agent": "BioRiver-Platform/1.0"}) as client:
                r = client.get(url)
                ok = r.status_code == 200
                return _record_log(
                    db, provider_key, "GIS Providers", "test",
                    "CONNECTED" if ok else "ERROR",
                    f"Tile endpoint HTTP {r.status_code}", user_id=user_id,
                )
        except Exception as exc:
            return _record_log(db, provider_key, "GIS Providers", "test", "ERROR", str(exc), user_id=user_id)

    if provider_key == "open_meteo":
        res = fetch_open_meteo_hydro_context()
        ok = res.get("status") == "operational"
        return _record_log(
            db, provider_key, "Weather Providers", "test",
            "CONNECTED" if ok else "ERROR",
            "Open-Meteo forecast endpoint verified." if ok else res.get("error", "Unavailable"),
            metadata=res.get("current", {}), user_id=user_id,
        )

    if provider_key == "nasa_power":
        try:
            end_dt = datetime.now(timezone.utc) - timedelta(days=3)
            start_dt = end_dt - timedelta(days=3)
            url = (
                "https://power.larc.nasa.gov/api/temporal/daily/point"
                f"?parameters=ALLSKY_SFC_SW_DWN,T2M&community=AG&longitude=81.88&latitude=25.43"
                f"&start={start_dt.strftime('%Y%m%d')}&end={end_dt.strftime('%Y%m%d')}&format=JSON"
            )
            with httpx.Client(timeout=12.0) as client:
                r = client.get(url)
                ok = r.status_code == 200 and "properties" in r.json()
                return _record_log(
                    db, provider_key, "Weather Providers", "test",
                    "CONNECTED" if ok else "ERROR",
                    "NASA POWER daily agro-climatology API reachable." if ok else f"HTTP {r.status_code}",
                    user_id=user_id,
                )
        except Exception as exc:
            return _record_log(db, provider_key, "Weather Providers", "test", "ERROR", str(exc), user_id=user_id)

    if provider_key == "cpcb_nwmp_india_wris":
        return _record_log(
            db, provider_key, "Water Quality Providers", "test", "REFERENCE DATA ONLY",
            "No public unauthenticated live REST endpoint exists for Prayagraj CPCB/India-WRIS; import downloaded CSV files via Lab/Field Importer.",
            user_id=user_id,
        )

    if provider_key in ("smtp_email", "resend"):
        return _record_log(
            db, provider_key, "Email Providers", "test", "NOT CONFIGURED",
            "Configure credentials in .env and verify with an explicit test email recipient.",
            user_id=user_id,
        )

    if provider_key == "database_engine":
        try:
            db.execute(text("SELECT 1"))
            return _record_log(
                db, provider_key, "Database", "test", "CONNECTED",
                f"Active engine ({'PostgreSQL+PostGIS' if settings.is_postgres else 'SQLite'}) responded to SELECT 1.",
                user_id=user_id,
            )
        except Exception as exc:
            return _record_log(db, provider_key, "Database", "test", "ERROR", str(exc), user_id=user_id)

    if provider_key == "field_lab_importer":
        return _record_log(
            db, provider_key, "External Integrations", "test", "CONNECTED",
            "CSV/GeoJSON water-quality and field quadrat import endpoints ready.",
            user_id=user_id,
        )

    raise ValueError(f"Unknown provider_key: {provider_key}")


def sync_integration_provider(
    db: Session,
    provider_key: str,
    region_id: Optional[int] = None,
    user_id: Optional[int] = None,
) -> IntegrationSyncLog:
    region = (
        db.query(RegionAOI).filter(RegionAOI.id == region_id).first()
        if region_id
        else db.query(RegionAOI).order_by(RegionAOI.id.asc()).first()
    )

    if provider_key == "earth_search_stac":
        if not region:
            return _record_log(
                db, provider_key, "Satellite Providers", "sync", "ERROR",
                "No AOI region available to synchronize Sentinel-2 scenes.", user_id=user_id,
            )
        try:
            end_dt = datetime.now(timezone.utc)
            start_dt = end_dt - timedelta(days=90)
            provider = get_satellite_provider("earth_search_stac")
            items = provider.search_scenes(
                geometry=region.geometry,
                start_date=start_dt.strftime("%Y-%m-%d"),
                end_date=end_dt.strftime("%Y-%m-%d"),
                max_cloud_cover=30.0,
                limit=10,
            )
            if not items:
                return _record_log(
                    db, provider_key, "Satellite Providers", "sync", "CONNECTED",
                    "Sync succeeded; 0 new low-cloud scenes in last 90 days (existing scenes preserved).",
                    fetched=0, saved=0, skipped=0, user_id=user_id,
                )
            saved = 0
            skipped = 0
            for item in items:
                exists = db.query(SatelliteScene).filter(SatelliteScene.scene_id == item["scene_id"]).first()
                if exists:
                    skipped += 1
                    continue
                acq_str = item.get("acquisition_date")
                acq_dt = datetime.fromisoformat(acq_str.replace("Z", "+00:00")) if acq_str else datetime.now(timezone.utc)
                db.add(
                    SatelliteScene(
                        scene_id=item["scene_id"],
                        provider=item["provider"],
                        collection=item["collection"],
                        acquisition_date=acq_dt,
                        cloud_cover=item.get("cloud_cover"),
                        bbox=item.get("bbox"),
                        geometry=item.get("geometry"),
                        assets_json=item.get("assets_json", {}),
                        properties_json=item.get("properties_json", {}),
                        status=item.get("status", "available"),
                    )
                )
                saved += 1
            db.commit()
            return _record_log(
                db, provider_key, "Satellite Providers", "sync", "CONNECTED",
                f"Synchronized {region.name}: {len(items)} fetched, {saved} new saved, {skipped} duplicates skipped.",
                fetched=len(items), saved=saved, skipped=skipped, user_id=user_id,
            )
        except Exception as exc:
            return _record_log(db, provider_key, "Satellite Providers", "sync", "ERROR", str(exc), user_id=user_id)

    if provider_key == "open_meteo":
        lat, lon = (region.center_lat, region.center_lon) if region else (25.4358, 81.8463)
        res = fetch_open_meteo_hydro_context(lat=lat, lon=lon)
        if res.get("status") == "operational":
            return _record_log(
                db, provider_key, "Weather Providers", "sync", "CONNECTED",
                f"Live Open-Meteo synced for ({lat}, {lon}): {res.get('current', {}).get('temperature_2m')}°C.",
                fetched=1, saved=0, skipped=0, metadata=res.get("current", {}), user_id=user_id,
            )
        return _record_log(
            db, provider_key, "Weather Providers", "sync", "ERROR",
            res.get("error", "Open-Meteo unavailable"), user_id=user_id,
        )

    if provider_key == "nasa_power":
        lat, lon = (region.center_lat, region.center_lon) if region else (25.4358, 81.8463)
        try:
            end_dt = datetime.now(timezone.utc) - timedelta(days=3)
            start_dt = end_dt - timedelta(days=7)
            url = (
                "https://power.larc.nasa.gov/api/temporal/daily/point"
                f"?parameters=ALLSKY_SFC_SW_DWN,T2M,PRECTOTCORR&community=AG&longitude={lon}&latitude={lat}"
                f"&start={start_dt.strftime('%Y%m%d')}&end={end_dt.strftime('%Y%m%d')}&format=JSON"
            )
            with httpx.Client(timeout=12.0) as client:
                r = client.get(url)
                r.raise_for_status()
                param_data = r.json().get("properties", {}).get("parameter", {})
                days = len(param_data.get("T2M", {}))
                return _record_log(
                    db, provider_key, "Weather Providers", "sync", "CONNECTED",
                    f"NASA POWER synced {days} daily records (solar radiation, T2M, precip) for ({lat}, {lon}).",
                    fetched=days, saved=0, skipped=0, metadata={"days": days}, user_id=user_id,
                )
        except Exception as exc:
            return _record_log(db, provider_key, "Weather Providers", "sync", "ERROR", str(exc), user_id=user_id)

    return test_integration_provider(db, provider_key, user_id=user_id)

