from pathlib import Path
import numpy as np
import rasterio

from app.services.detection.spectral_engine import run_spectral_detection
from app.services.satellite.base import BandBundle
from tests.conftest import role_headers


def test_multi_target_detection_open_water_and_shoreline(tmp_path: Path):
    rows, cols = 48, 48
    transform = rasterio.transform.from_origin(580000.0, 2815000.0, 10.0, 10.0)
    blue = np.full((rows, cols), 0.10, dtype=np.float32)
    green = np.full((rows, cols), 0.12, dtype=np.float32)
    red = np.full((rows, cols), 0.16, dtype=np.float32)
    nir = np.full((rows, cols), 0.17, dtype=np.float32)
    swir1 = np.full((rows, cols), 0.25, dtype=np.float32)
    scl = np.full((rows, cols), 4, dtype=np.uint8)
    valid = np.ones((rows, cols), dtype=bool)

    blue[12:36, 10:38] = 0.06
    green[12:36, 10:38] = 0.09
    red[12:36, 10:38] = 0.05
    nir[12:36, 10:38] = 0.02
    swir1[12:36, 10:38] = 0.01

    bundle = BandBundle(
        blue=blue, green=green, red=red, nir=nir, swir1=swir1, scl=scl,
        valid_mask=valid, transform=transform, crs_epsg=32644,
        bounds_wgs84=[81.85, 25.41, 81.89, 25.44], pixel_area_m2=100.0,
        provenance={"provider": "unit_test"},
    )

    water_res = run_spectral_detection(bundle, {}, tmp_path, "ow", target_class="open_water")
    assert water_res["patch_count"] == 1
    assert water_res["patches"][0]["classification_label"] == "Open Water Extent"

    shore_res = run_spectral_detection(bundle, {}, tmp_path, "sh", target_class="shoreline_sediment")
    assert shore_res["patch_count"] >= 1
    assert shore_res["patches"][0]["classification_label"] == "Exposed Riverbank & Sandbar"


def test_harvesting_water_samples_and_region_edit(client):
    hdr = role_headers(client, "researcher")

    # Create & update custom AOI
    r = client.post(
        "/api/regions",
        headers=hdr,
        json={
            "name": "Edit Test AOI",
            "reach_label": "Test",
            "geometry": {"type": "Polygon", "coordinates": [[[81.86, 25.41], [81.87, 25.41], [81.87, 25.42], [81.86, 25.42], [81.86, 25.41]]]},
        },
    )
    assert r.status_code == 201
    rid = r.json()["id"]
    upd = client.put(f"/api/regions/{rid}", headers=hdr, json={"name": "Renamed Test AOI"})
    assert upd.status_code == 200
    assert upd.json()["name"] == "Renamed Test AOI"

    # Harvesting Plan CRUD
    hp = client.post(
        "/api/harvesting/plans",
        headers=hdr,
        json={
            "region_id": rid,
            "plan_name": "Sangam Harvester Plan A",
            "target_patch_ids": [],
            "estimated_area_ha": 2.5,
            "estimated_recoverable_t": 225.0,
            "safety_status": "cleared",
        },
    )
    assert hp.status_code == 201
    pid = hp.json()["id"]
    hp_upd = client.patch(f"/api/harvesting/plans/{pid}", headers=hdr, json={"actual_harvested_t": 210.0, "status": "completed"})
    assert hp_upd.status_code == 200
    assert hp_upd.json()["actual_harvested_t"] == 210.0

    # Observed Water Quality Sample CRUD
    wq = client.post(
        "/api/downstream/water-quality/samples",
        headers=hdr,
        json={
            "region_id": rid,
            "station_name": "Sangam Lab Point",
            "latitude": 25.426,
            "longitude": 81.883,
            "sampled_at": "2026-12-11T09:00:00Z",
            "ph": 7.5,
            "dissolved_oxygen_mg_l": 6.0,
            "bod_mg_l": 3.2,
        },
    )
    assert wq.status_code == 201
    assert wq.json()["data_classification"] == "OBSERVED"
    assert client.get(f"/api/downstream/water-quality/samples?region_id={rid}", headers=hdr).status_code == 200

