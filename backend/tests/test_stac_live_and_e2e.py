from tests.conftest import role_headers


def test_live_stac_discovery_and_end_to_end_api_workflow(client):
    """
    Tests the real public Earth Search STAC API against the Prayagraj Sangam AOI
    and verifies the authenticated researcher workflow from scene discovery ->
    detection -> validation -> change comparison -> downstream evaluation -> report.
    """
    hdr = role_headers(client, "researcher")

    # 1. Provider status check (STAC operational, GEE unconfigured without keys)
    prov = client.get("/api/satellite/providers", headers=hdr)
    assert prov.status_code == 200
    providers = {p["provider"]: p for p in prov.json()["providers"]}
    assert providers["earth_search_stac"]["configured"] is True
    assert providers["gee_s2_sr_harmonized"]["status"] in ("unconfigured", "missing_credentials")

    # 2. Fetch seeded Prayagraj regions
    regions = client.get("/api/regions", headers=hdr)
    assert regions.status_code == 200
    sangam = regions.json()[0]

    # 3. Search real Sentinel-2 L2A scenes over Sangam via Earth Search STAC
    search_resp = client.post(
        "/api/satellite/scenes/search",
        headers=hdr,
        json={
            "region_id": sangam["id"],
            "start_date": "2025-01-01",
            "end_date": "2025-04-30",
            "max_cloud_cover": 20.0,
            "provider": "earth_search_stac",
            "limit": 4,
        },
    )
    assert search_resp.status_code == 200, search_resp.text
    scenes = search_resp.json()
    assert len(scenes) >= 2, "Expected at least 2 real Sentinel-2 L2A scenes over Prayagraj."
    assert scenes[0]["provider"] == "earth_search_stac"
    assert "red" in scenes[0]["assets_json"] or "B04" in scenes[0]["assets_json"]

    # 4. Run real Sentinel-2 spectral detection synchronously on 2 scenes (for change comparison)
    # Create a smaller sub-AOI around Sangam backwater so COG clipping is fast in automated test
    sub_aoi_resp = client.post(
        "/api/regions",
        headers=hdr,
        json={
            "name": "Sangam Test Sub-Reach",
            "reach_label": "Automated E2E Reach",
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[81.872, 25.420], [81.892, 25.420], [81.892, 25.435], [81.872, 25.435], [81.872, 25.420]]],
            },
        },
    )
    assert sub_aoi_resp.status_code == 201
    sub_region_id = sub_aoi_resp.json()["id"]

    run_ids = []
    for scene in scenes[:2]:
        job_resp = client.post(
            "/api/detections/run?sync=true",
            headers=hdr,
            json={
                "region_id": sub_region_id,
                "scene_id": scene["id"],
                "parameters": {
                    "min_ndvi": 0.18,
                    "min_fai": 0.005,
                    "min_patch_area_ha": 0.05,
                },
            },
        )
        assert job_resp.status_code == 202, job_resp.text
        job = job_resp.json()
        assert job["status"] == "completed", job.get("error_message")
        assert job["result_id"] is not None
        run_ids.append(job["result_id"])

    # 5. Inspect detection run & GeoJSON export
    run_detail = client.get(f"/api/detections/{run_ids[0]}", headers=hdr)
    assert run_detail.status_code == 200
    run_data = run_detail.json()
    assert run_data["aoi_area_ha"] > 0
    assert run_data["data_quality_label"] == "unvalidated_heuristic_candidate"

    geojson_resp = client.get(f"/api/detections/{run_ids[0]}/geojson", headers=hdr)
    assert geojson_resp.status_code == 200
    assert geojson_resp.json()["type"] == "FeatureCollection"

    # 6. Compare two dates
    cmp_resp = client.post(
        "/api/changes/compare",
        headers=hdr,
        json={
            "region_id": sub_region_id,
            "baseline_run_id": run_ids[1],
            "target_run_id": run_ids[0],
        },
    )
    assert cmp_resp.status_code == 201, cmp_resp.text
    change_id = cmp_resp.json()["id"]

    # 7. Record ground-truth observation
    patch_id = run_data["patches"][0]["id"] if run_data["patches"] else None
    gt_resp = client.post(
        "/api/ground-truth",
        headers=hdr,
        json={
            "region_id": sub_region_id,
            "candidate_patch_id": patch_id,
            "latitude": 25.4265,
            "longitude": 81.8810,
            "observed_at": "2025-04-15T09:30:00Z",
            "plant_species": "Eichhornia crassipes",
            "coverage_percent": 82.0,
            "quadrat_area_m2": 1.0,
            "fresh_biomass_kg": 13.5,
            "moisture_percent": 91.5,
            "ts_percent": 8.5,
            "vs_percent_of_ts": 73.0,
            "verification_decision": "confirmed_hyacinth",
            "notes": "Verified dense mat along Sangam bank.",
        },
    )
    assert gt_resp.status_code == 201, gt_resp.text

    # 8. Evaluate downstream biomass, bioenergy, circularity & economics
    eval_resp = client.post(
        "/api/downstream/evaluate",
        headers=hdr,
        json={
            "detection_run_id": run_ids[0],
            "basis_mode": "all_candidates",
        },
    )
    assert eval_resp.status_code == 201, eval_resp.text
    eval_data = eval_resp.json()
    assert eval_data["biomass_source_tag"] == "field_quadrat_calibrated"

    # 9. Generate scientific report & download HTML
    rep_resp = client.post(
        "/api/reports/generate",
        headers=hdr,
        json={
            "region_id": sub_region_id,
            "detection_run_id": run_ids[0],
            "change_analysis_id": change_id,
            "downstream_eval_id": eval_data["id"],
        },
    )
    assert rep_resp.status_code == 201, rep_resp.text
    rep_id = rep_resp.json()["id"]
    dl_resp = client.get(f"/api/reports/{rep_id}/download?format=html", headers=hdr)
    assert dl_resp.status_code == 200
    assert "BioRiver" in dl_resp.text

    # 10. Verify dashboard summary reflects real runs
    dash = client.get(f"/api/dashboard/summary?region_id={sub_region_id}", headers=hdr)
    assert dash.status_code == 200
    assert dash.json()["latest_detection"]["id"] in run_ids

