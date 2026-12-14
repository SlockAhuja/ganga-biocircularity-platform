import io
from tests.conftest import role_headers


def test_integrations_status_and_no_secret_exposure(client, monkeypatch):
    # Unauthenticated access must fail
    unauth = client.get("/api/integrations/status")
    assert unauth.status_code == 401

    hdr = role_headers(client, "researcher")
    resp = client.get("/api/integrations/status", headers=hdr)
    assert resp.status_code == 200, resp.text
    items = resp.json()["integrations"]
    assert len(items) >= 12

    categories = {item["category"] for item in items}
    expected_categories = {
        "Satellite Providers",
        "GIS Providers",
        "Weather Providers",
        "Water Quality Providers",
        "Email Providers",
        "Database",
        "External Integrations",
    }
    assert expected_categories.issubset(categories)

    # Secrets (actual values) must never leak in API responses (only env var names are listed under env_vars)
    from app.core.config import get_settings
    monkeypatch.setattr(get_settings(), "SMTP_PASSWORD", "SUPER_SECRET_SMTP_VALUE_999")
    monkeypatch.setattr(get_settings(), "RESEND_API_KEY", "re_secret_value_999")
    resp = client.get("/api/integrations/status", headers=hdr)
    assert resp.status_code == 200
    serialized = resp.text
    assert "SUPER_SECRET_SMTP_VALUE_999" not in serialized
    assert "re_secret_value_999" not in serialized
    assert "password_hash" not in serialized.lower()

    for item in items:
        assert "provider_key" in item
        assert "connection_status" in item
        assert "credential_status" in item
        assert set(item.keys()).isdisjoint({"secret", "password", "api_key", "token"})


def test_integrations_rbac_enforcement(client):
    viewer_hdr = role_headers(client, "viewer")
    r_test = client.post("/api/integrations/database_engine/test", headers=viewer_hdr)
    assert r_test.status_code == 403

    r_sync = client.post("/api/integrations/earth_search_stac/sync", headers=viewer_hdr)
    assert r_sync.status_code == 403

    r_imp = client.post(
        "/api/integrations/import/water-quality-csv",
        headers=viewer_hdr,
        data={"region_id": "1"},
        files={"file": ("wq.csv", b"station_name,ph\nSangam,7.5\n", "text/csv")},
    )
    assert r_imp.status_code == 403


def test_provider_connection_tests_and_logs(client, monkeypatch):
    hdr = role_headers(client, "researcher")

    # 1. Database engine
    db_res = client.post("/api/integrations/database_engine/test", headers=hdr)
    assert db_res.status_code == 200, db_res.text
    assert db_res.json()["status"] == "CONNECTED"

    # 2. GEE unconfigured
    gee_res = client.post("/api/integrations/gee_s2_sr_harmonized/test", headers=hdr)
    assert gee_res.status_code == 200, gee_res.text
    assert gee_res.json()["status"] == "NOT CONFIGURED"

    # 3. CPCB / India-WRIS reference data only
    cpcb_res = client.post("/api/integrations/cpcb_nwmp_india_wris/test", headers=hdr)
    assert cpcb_res.status_code == 200, cpcb_res.text
    assert cpcb_res.json()["status"] == "REFERENCE DATA ONLY"

    # 4. Field/lab importer
    imp_res = client.post("/api/integrations/field_lab_importer/test", headers=hdr)
    assert imp_res.status_code == 200, imp_res.text
    assert imp_res.json()["status"] == "CONNECTED"

    # 5. Unknown provider -> 404
    bad_res = client.post("/api/integrations/nonexistent_provider/test", headers=hdr)
    assert bad_res.status_code == 404

    # 6. Mocked STAC & Open-Meteo sync for deterministic offline pytest
    class _DummySTAC:
        def get_status(self):
            return {"status": "operational", "reason": "Mocked STAC OK"}

        def search_scenes(self, geometry, start_date, end_date, max_cloud_cover=30.0, limit=10):
            return [
                {
                    "scene_id": "S2B_44RNQ_20260401_0_L2A",
                    "provider": "earth_search_stac",
                    "collection": "sentinel-2-l2a",
                    "acquisition_date": "2026-04-01T05:10:00+00:00",
                    "cloud_cover": 2.4,
                    "bbox": [81.86, 25.41, 81.91, 25.44],
                    "geometry": geometry,
                    "assets_json": {"red": "https://example.com/B04.tif"},
                    "properties_json": {"platform": "sentinel-2b"},
                }
            ]

    monkeypatch.setattr(
        "app.services.integrations.sync_service.get_satellite_provider",
        lambda _name: _DummySTAC(),
    )
    monkeypatch.setattr(
        "app.services.integrations.sync_service.fetch_open_meteo_hydro_context",
        lambda *_args, **_kwargs: {
            "status": "operational",
            "current": {"temperature_2m": 30.2, "precipitation": 0.0},
        },
    )

    stac_test = client.post("/api/integrations/earth_search_stac/test", headers=hdr)
    assert stac_test.status_code == 200
    assert stac_test.json()["status"] == "CONNECTED"

    stac_sync_1 = client.post("/api/integrations/earth_search_stac/sync?region_id=1", headers=hdr)
    assert stac_sync_1.status_code == 200
    assert stac_sync_1.json()["records_saved"] == 1
    assert stac_sync_1.json()["duplicates_skipped"] == 0

    # Second sync must prevent duplicates
    stac_sync_2 = client.post("/api/integrations/earth_search_stac/sync?region_id=1", headers=hdr)
    assert stac_sync_2.status_code == 200
    assert stac_sync_2.json()["records_saved"] == 0
    assert stac_sync_2.json()["duplicates_skipped"] == 1

    om_sync = client.post("/api/integrations/open_meteo/sync?region_id=1", headers=hdr)
    assert om_sync.status_code == 200
    assert om_sync.json()["status"] == "CONNECTED"
    assert om_sync.json()["records_fetched"] == 1

    logs_res = client.get("/api/integrations/logs?limit=15", headers=hdr)
    assert logs_res.status_code == 200
    logs = logs_res.json()
    assert len(logs) >= 6
    keys = {entry["provider_key"] for entry in logs}
    assert "earth_search_stac" in keys
    assert "open_meteo" in keys
    assert "database_engine" in keys


def test_csv_water_quality_and_ground_truth_imports(client):
    op_hdr = role_headers(client, "field_operator")

    wq_csv = (
        "station_name,sampled_at,latitude,longitude,ph,do,bod,cod,tss,turbidity\n"
        "Sangam Test Point,2026-04-05T08:30:00Z,25.431,81.884,7.6,5.2,3.9,19.1,33.0,14.5\n"
    ).encode("utf-8")

    r1 = client.post(
        "/api/integrations/import/water-quality-csv",
        headers=op_hdr,
        data={"region_id": "1", "source_label": "Lab CSV Phase4"},
        files={"file": ("wq_sample.csv", io.BytesIO(wq_csv), "text/csv")},
    )
    assert r1.status_code == 200, r1.text
    assert r1.json()["imported"] == 1
    assert r1.json()["skipped"] == 0

    # Re-importing the exact same station+timestamp must skip duplicate
    r2 = client.post(
        "/api/integrations/import/water-quality-csv",
        headers=op_hdr,
        data={"region_id": "1", "source_label": "Lab CSV Phase4"},
        files={"file": ("wq_sample.csv", io.BytesIO(wq_csv), "text/csv")},
    )
    assert r2.status_code == 200
    assert r2.json()["imported"] == 0
    assert r2.json()["skipped"] == 1

    gt_csv = (
        "latitude,longitude,observed_at,plant_species,coverage_percent,quadrat_area_m2,fresh_biomass_kg,moisture_percent,ts_percent,vs_percent_of_ts,verification_decision,notes\n"
        "25.429,81.882,2026-04-05T09:00:00Z,Eichhornia crassipes,75,1.0,14.2,91.8,8.2,72.0,confirmed_hyacinth,Quadrat CSV test\n"
    ).encode("utf-8")

    r3 = client.post(
        "/api/integrations/import/ground-truth-csv",
        headers=op_hdr,
        data={"region_id": "1"},
        files={"file": ("gt_sample.csv", io.BytesIO(gt_csv), "text/csv")},
    )
    assert r3.status_code == 200, r3.text
    assert r3.json()["imported"] == 1
    assert r3.json()["skipped"] == 0

