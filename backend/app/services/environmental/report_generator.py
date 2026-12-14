from datetime import datetime, timezone
from html import escape
from typing import Any, Dict, List, Optional


def generate_scientific_report(
    title: str,
    region: Dict[str, Any],
    detection_run: Optional[Dict[str, Any]],
    change_analysis: Optional[Dict[str, Any]],
    downstream_eval: Optional[Dict[str, Any]],
    ground_truth_records: List[Dict[str, Any]],
    sections: List[str],
) -> Dict[str, Any]:
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    md_lines: List[str] = [
        f"# {title}",
        "",
        f"**Generated:** {now_iso}  ",
        f"**Region / AOI:** {region.get('name')} ({region.get('reach_label')}) — {region.get('area_ha')} ha  ",
        "**Platform:** BioRiver Ganga Biocircularity Intelligence Platform",
        "",
        "---",
        "",
    ]

    if "satellite_metadata" in sections and detection_run:
        prov = detection_run.get("provenance_json", {})
        md_lines.extend(
            [
                "## 1. Satellite Acquisition & Provenance",
                f"- **Provider:** `{detection_run.get('provider_used')}`",
                f"- **Scene ID:** `{prov.get('scene_id', 'N/A')}`",
                f"- **Acquisition Date:** {prov.get('acquisition_date', 'N/A')}",
                f"- **Cloud Cover:** {prov.get('cloud_cover', 'N/A')}%",
                f"- **Algorithm Version:** `{detection_run.get('algorithm_version')}`",
                f"- **Data Quality Classification:** `{detection_run.get('data_quality_label')}`",
                "",
            ]
        )

    if "detection_spatial" in sections and detection_run:
        md_lines.extend(
            [
                "## 2. Spectral Detection & Spatial Extent",
                f"- **AOI Area:** {detection_run.get('aoi_area_ha')} ha",
                f"- **Detected Water Extent:** {detection_run.get('water_area_ha')} ha",
                f"- **Total Vegetation Inside AOI:** {detection_run.get('vegetation_area_ha')} ha",
                f"- **Candidate Hyacinth Extent:** **{detection_run.get('candidate_hyacinth_area_ha')} ha** across **{detection_run.get('patch_count')} candidate patches**",
                f"- **Mean Spectral Indices:** NDVI={detection_run.get('mean_ndvi')}, NDWI={detection_run.get('mean_ndwi')}, MNDWI={detection_run.get('mean_mndwi')}, FAI={detection_run.get('mean_fai')}",
                "",
                "> **Scientific Notice:** Spectral candidate polygons represent heuristic optical detections and require field ground-truth confirmation before regulatory reporting.",
                "",
            ]
        )

    if "ground_truth" in sections:
        confirmed = sum(1 for r in ground_truth_records if r.get("verification_decision") == "confirmed_hyacinth")
        rejected = sum(1 for r in ground_truth_records if r.get("verification_decision") == "rejected_false_positive")
        uncertain = sum(1 for r in ground_truth_records if r.get("verification_decision") == "uncertain")
        md_lines.extend(
            [
                "## 3. Field Ground-Truth & Validation Summary",
                f"- **Total Field Observations in Region:** {len(ground_truth_records)}",
                f"- **Confirmed Hyacinth:** {confirmed}",
                f"- **Rejected False Positives:** {rejected}",
                f"- **Uncertain:** {uncertain}",
                "",
            ]
        )

    if "change_monitoring" in sections and change_analysis:
        md_lines.extend(
            [
                "## 4. Multi-Temporal Change Monitoring",
                f"- **Baseline Date:** {change_analysis.get('baseline_date')} ({change_analysis.get('baseline_area_ha')} ha)",
                f"- **Target Date:** {change_analysis.get('target_date')} ({change_analysis.get('target_area_ha')} ha)",
                f"- **Net Area Difference:** {change_analysis.get('area_diff_ha')} ha ({change_analysis.get('percent_change')}%)",
                f"- **Patch Dynamics:** New={change_analysis.get('new_patches_count')} ({change_analysis.get('new_area_ha')} ha), Persistent={change_analysis.get('persistent_patches_count')} ({change_analysis.get('persistent_area_ha')} ha), Disappeared={change_analysis.get('disappeared_patches_count')} ({change_analysis.get('disappeared_area_ha')} ha)",
                "",
            ]
        )

    if "biomass_bioenergy" in sections and downstream_eval:
        bio = downstream_eval.get("bioenergy_json", {})
        circ = downstream_eval.get("circularity_json", {})
        md_lines.extend(
            [
                "## 5. Biomass, Bioenergy & Circularity Assessment",
                f"- **Spatial Basis:** `{downstream_eval.get('basis_mode')}` ({downstream_eval.get('effective_area_ha')} ha)",
                f"- **Density Basis:** {downstream_eval.get('biomass_density_t_ha')} t/ha (`{downstream_eval.get('biomass_source_tag')}`)",
                f"- **Standing Fresh Biomass:** {downstream_eval.get('fresh_biomass_t')} t (Dry Solids: {downstream_eval.get('dry_solids_t')} t, Volatile Solids: {downstream_eval.get('volatile_solids_t')} t)",
                f"- **Methane / Biogas Potential:** {bio.get('methane_yield_m3')} m³ CH₄ ({bio.get('raw_biogas_yield_m3')} m³ raw biogas) → **{bio.get('upgraded_bio_cng_kg')} kg Bio-CNG**",
                f"- **Vermicompost Output:** {circ.get('vermicompost_output_t')} t (Total NPK recovered: {circ.get('nutrient_recovery_kg', {}).get('total_npk')} kg)",
                "",
            ]
        )

    if "environment_economics" in sections and downstream_eval:
        lca = downstream_eval.get("lca_json", {})
        econ = downstream_eval.get("economics_json", {})
        unc = downstream_eval.get("uncertainty_json", {})
        md_lines.extend(
            [
                "## 6. Environmental LCA, Economics & Uncertainty",
                f"- **Net GHG Reduction:** {lca.get('net_ghg_reduction_tco2e')} t CO₂e",
                f"- **Estimated Operating Cost:** ₹{econ.get('total_opex_inr', 0):,.0f}",
                f"- **Estimated Gross Revenue:** ₹{econ.get('total_revenue_inr', 0):,.0f}",
                f"- **Net Operating Balance:** ₹{econ.get('net_operating_balance_inr', 0):,.0f} (BCR: {econ.get('benefit_cost_ratio')})",
                f"- **Uncertainty Range (Recoverable Fresh Biomass):** {unc.get('recoverable_fresh_biomass_range_t')} t — *{unc.get('validation_caveat')}*",
                "",
            ]
        )

    report_markdown = "\n".join(md_lines)
    # Build clean standalone printable HTML
    body_paragraphs = []
    for line in md_lines:
        if line.startswith("# "):
            body_paragraphs.append(f"<h1>{escape(line[2:])}</h1>")
        elif line.startswith("## "):
            body_paragraphs.append(f"<h2>{escape(line[3:])}</h2>")
        elif line.startswith("> "):
            body_paragraphs.append(f"<blockquote>{escape(line[2:])}</blockquote>")
        elif line.startswith("- "):
            body_paragraphs.append(f"<li>{escape(line[2:])}</li>")
        elif line.strip() == "---":
            body_paragraphs.append("<hr/>")
        elif line.strip():
            body_paragraphs.append(f"<p>{escape(line)}</p>")

    report_html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>{escape(title)}</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; max-width: 900px; margin: 40px auto; padding: 0 24px; color: #17211B; line-height: 1.6; }}
    h1 {{ color: #17211B; border-bottom: 3px solid #2E7D5B; padding-bottom: 8px; }}
    h2 {{ color: #2E7D5B; margin-top: 28px; }}
    blockquote {{ background: #FFF7ED; border-left: 4px solid #E4A044; padding: 12px 16px; margin: 16px 0; }}
    li {{ margin: 4px 0; }}
  </style>
</head>
<body>
  {"".join(body_paragraphs)}
</body>
</html>"""

    return {
        "report_markdown": report_markdown,
        "report_html": report_html,
        "provenance_json": {
            "generated_at": now_iso,
            "region_id": region.get("id"),
            "detection_run_id": detection_run.get("id") if detection_run else None,
            "change_analysis_id": change_analysis.get("id") if change_analysis else None,
            "downstream_eval_id": downstream_eval.get("id") if downstream_eval else None,
            "ground_truth_count": len(ground_truth_records),
        },
    }

