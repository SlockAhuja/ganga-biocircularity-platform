from app.services.detection.change_engine import compute_change_analysis


def test_change_engine_identifies_new_persistent_and_disappeared():
    patch_persistent_a = {
        "patch_code": "HC-001",
        "area_ha": 1.2,
        "geometry": {
            "type": "Polygon",
            "coordinates": [[[81.870, 25.420], [81.872, 25.420], [81.872, 25.422], [81.870, 25.422], [81.870, 25.420]]],
        },
    }
    patch_disappeared = {
        "patch_code": "HC-002",
        "area_ha": 0.8,
        "geometry": {
            "type": "Polygon",
            "coordinates": [[[81.880, 25.420], [81.881, 25.420], [81.881, 25.421], [81.880, 25.421], [81.880, 25.420]]],
        },
    }
    patch_new = {
        "patch_code": "HC-003",
        "area_ha": 1.5,
        "geometry": {
            "type": "Polygon",
            "coordinates": [[[81.890, 25.430], [81.892, 25.430], [81.892, 25.432], [81.890, 25.432], [81.890, 25.430]]],
        },
    }

    res = compute_change_analysis(
        baseline_patches=[patch_persistent_a, patch_disappeared],
        target_patches=[patch_persistent_a, patch_new],
        baseline_meta={"acquisition_date": "2026-01-15", "algorithm_version": "v1"},
        target_meta={"acquisition_date": "2026-02-15", "algorithm_version": "v1"},
    )

    assert res["baseline_area_ha"] == 2.0
    assert res["target_area_ha"] == 2.7
    assert res["area_diff_ha"] == 0.7
    assert res["percent_change"] == 35.0
    assert res["new_patches_count"] == 1
    assert res["disappeared_patches_count"] == 1
    assert res["persistent_patches_count"] == 1
    assert len(res["diff_geojson"]["features"]) == 3

