from app.services.environmental.downstream_models import evaluate_downstream_pipeline
from app.services.environmental.report_generator import generate_scientific_report


def test_downstream_models_use_quadrat_calibration_when_available():
    # 15 kg in 1 m2 = 150 t/ha
    quadrats = [{"fresh_biomass_kg": 15.0, "quadrat_area_m2": 1.0}]
    res = evaluate_downstream_pipeline(
        effective_area_ha=10.0,
        basis_mode="confirmed_only",
        field_quadrats=quadrats,
    )
    assert res["biomass_density_t_ha"] == 150.0
    assert res["biomass_source_tag"] == "field_quadrat_calibrated"
    assert res["fresh_biomass_t"] == 1500.0
    assert res["bioenergy_json"]["raw_biogas_yield_m3"] > 0
    assert res["circularity_json"]["vermicompost_output_t"] > 0
    assert res["lca_json"]["net_ghg_reduction_tco2e"] > 0
    assert res["economics_json"]["total_revenue_inr"] > 0


def test_report_generator_outputs_markdown_and_html():
    rep = generate_scientific_report(
        title="Test Sangam Report",
        region={"id": 1, "name": "Sangam", "reach_label": "Reach 1", "area_ha": 1200.0},
        detection_run={
            "id": 1,
            "provider_used": "earth_search_stac",
            "algorithm_version": "v1.2.0",
            "aoi_area_ha": 1200.0,
            "water_area_ha": 400.0,
            "vegetation_area_ha": 200.0,
            "candidate_hyacinth_area_ha": 12.5,
            "patch_count": 4,
            "mean_ndvi": 0.45,
            "mean_ndwi": 0.12,
            "mean_mndwi": 0.18,
            "mean_fai": 0.06,
            "data_quality_label": "unvalidated_heuristic_candidate",
            "provenance_json": {"scene_id": "S2A_TEST", "acquisition_date": "2026-03-01", "cloud_cover": 4.2},
        },
        change_analysis=None,
        downstream_eval=None,
        ground_truth_records=[],
        sections=["satellite_metadata", "detection_spatial", "ground_truth"],
    )
    assert "Test Sangam Report" in rep["report_markdown"]
    assert "S2A_TEST" in rep["report_markdown"]
    assert "<html" in rep["report_html"].lower()

