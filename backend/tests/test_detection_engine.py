from pathlib import Path
import numpy as np
import rasterio

from app.services.detection.spectral_engine import run_spectral_detection
from app.services.satellite.base import BandBundle


def test_spectral_detection_separates_water_and_floating_vegetation(tmp_path: Path):
    rows, cols = 64, 64
    transform = rasterio.transform.from_origin(580000.0, 2815000.0, 10.0, 10.0)

    # Background bare bank / dry soil: low NDVI
    blue = np.full((rows, cols), 0.10, dtype=np.float32)
    green = np.full((rows, cols), 0.12, dtype=np.float32)
    red = np.full((rows, cols), 0.15, dtype=np.float32)
    nir = np.full((rows, cols), 0.16, dtype=np.float32)
    swir1 = np.full((rows, cols), 0.24, dtype=np.float32)
    scl = np.full((rows, cols), 4, dtype=np.uint8)
    valid = np.ones((rows, cols), dtype=bool)

    # River water corridor across rows 15..50, cols 5..60
    blue[15:50, 5:60] = 0.06
    green[15:50, 5:60] = 0.09
    red[15:50, 5:60] = 0.05
    nir[15:50, 5:60] = 0.02
    swir1[15:50, 5:60] = 0.01

    # Floating hyacinth mat inside water (rows 22..36, cols 20..36 -> 14x16 = 224 px = 2.24 ha)
    blue[22:36, 20:36] = 0.04
    green[22:36, 20:36] = 0.11
    red[22:36, 20:36] = 0.06
    nir[22:36, 20:36] = 0.42
    swir1[22:36, 20:36] = 0.12

    bundle = BandBundle(
        blue=blue,
        green=green,
        red=red,
        nir=nir,
        swir1=swir1,
        scl=scl,
        valid_mask=valid,
        transform=transform,
        crs_epsg=32644,
        bounds_wgs84=[81.85, 25.41, 81.89, 25.44],
        pixel_area_m2=100.0,
        provenance={"provider": "unit_test", "scene_id": "SYNTHETIC_S2"},
    )

    res = run_spectral_detection(
        bundle=bundle,
        parameters={"min_ndvi": 0.22, "min_fai": 0.02, "min_patch_area_ha": 0.05},
        overlay_dir=tmp_path,
        run_tag="test_run",
    )

    assert res["water_area_ha"] > 10.0
    assert res["patch_count"] == 1
    assert 2.1 <= res["candidate_hyacinth_area_ha"] <= 2.4
    patch = res["patches"][0]
    assert patch["validation_status"] == "unvalidated_candidate"
    assert patch["mean_ndvi"] > 0.65
    assert patch["mean_fai"] > 0.20
    assert (tmp_path / "test_run_true_color.png").exists()
    assert (tmp_path / "test_run_candidate_mask.png").exists()

