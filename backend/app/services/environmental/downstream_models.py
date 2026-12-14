from typing import Any, Dict, List, Optional


# Reference literature standing wet biomass density for Eichhornia crassipes (t/ha)
DEFAULT_BIOMASS_DENSITY_T_HA = 120.0
DEFAULT_DENSITY_LOW_T_HA = 80.0
DEFAULT_DENSITY_HIGH_T_HA = 180.0


def evaluate_downstream_pipeline(
    effective_area_ha: float,
    basis_mode: str,
    field_quadrats: List[Dict[str, Any]],
    coverage_fraction: float = 1.0,
    override_density_t_ha: Optional[float] = None,
    moisture_percent: float = 92.0,
    vs_percent_of_ts: float = 72.3,
    bmp_ml_ch4_per_g_vs: float = 312.0,
    bmp_source_mode: str = "literature_reference",
    removal_efficiency_percent: float = 75.0,
    harvesters_count: int = 2,
    collection_cost_inr_per_t: float = 420.0,
    processing_cost_inr_per_t: float = 350.0,
    biocng_price_inr_per_kg: float = 72.0,
    compost_price_inr_per_t: float = 6500.0,
) -> Dict[str, Any]:
    """
    Computes connected downstream biomass, harvesting, anaerobic digestion (BMP/Bio-CNG),
    circularity (vermicompost, vermiwash, NPK & value-added products), LCA GHG avoidance,
    economics, and uncertainty bounds directly from satellite-derived spatial extent (ha).
    """
    calibrated_densities = []
    for q in field_quadrats:
        fb = q.get("fresh_biomass_kg")
        qa = q.get("quadrat_area_m2")
        if fb is not None and qa and qa > 0:
            calibrated_densities.append((float(fb) / float(qa)) * 10.0)

    if override_density_t_ha is not None:
        density_t_ha = float(override_density_t_ha)
        biomass_source_tag = "field_quadrat_calibrated" if calibrated_densities else "MODELED"
    elif calibrated_densities:
        density_t_ha = round(sum(calibrated_densities) / len(calibrated_densities), 2)
        biomass_source_tag = "field_quadrat_calibrated"
    else:
        density_t_ha = DEFAULT_BIOMASS_DENSITY_T_HA
        biomass_source_tag = "modeled_literature_reference"

    # 1. Biomass mass balance: Area * Coverage fraction * Density
    fresh_biomass_t = round(effective_area_ha * coverage_fraction * density_t_ha, 2)
    recoverable_fresh_t = round(fresh_biomass_t * (removal_efficiency_percent / 100.0), 2)
    ts_fraction = max(0.02, (100.0 - moisture_percent) / 100.0)
    dry_solids_t = round(recoverable_fresh_t * ts_fraction, 2)
    volatile_solids_t = round(dry_solids_t * (vs_percent_of_ts / 100.0), 2)

    # 2. Harvesting logistics
    harvester_capacity_t_day = 18.0
    total_daily_capacity_t = harvesters_count * harvester_capacity_t_day
    harvest_days = round(recoverable_fresh_t / max(total_daily_capacity_t, 1.0), 1)
    labor_count = harvesters_count * 8
    diesel_liters_total = round(harvest_days * harvesters_count * 28.0, 1)

    harvesting_json = {
        "data_classification": "MODELED",
        "harvesters_deployed": harvesters_count,
        "daily_capacity_t": total_daily_capacity_t,
        "estimated_harvest_days": harvest_days,
        "removal_efficiency_percent": removal_efficiency_percent,
        "recoverable_fresh_biomass_t": recoverable_fresh_t,
        "labor_workers_per_day": labor_count,
        "diesel_liters_total": diesel_liters_total,
    }

    # 3. Anaerobic Digestion & Bio-CNG
    practical_factor = 0.82
    ch4_yield_m3 = round(volatile_solids_t * bmp_ml_ch4_per_g_vs * practical_factor, 1)
    methane_fraction = 0.612
    biogas_yield_m3 = round(ch4_yield_m3 / methane_fraction, 1)
    bio_cng_kg = round(ch4_yield_m3 * 0.717 * 0.96, 1)
    energy_thermal_kwh = round(ch4_yield_m3 * 9.97, 1)
    energy_electrical_kwh = round(energy_thermal_kwh * 0.35, 1)

    bioenergy_json = {
        "data_classification": "OBSERVED" if bmp_source_mode == "laboratory_measured" else "MODELED",
        "bmp_source_mode": bmp_source_mode,
        "bmp_lab_ml_ch4_g_vs": bmp_ml_ch4_per_g_vs,
        "practical_digester_factor": practical_factor,
        "methane_content_percent": round(methane_fraction * 100.0, 1),
        "methane_yield_m3": ch4_yield_m3,
        "raw_biogas_yield_m3": biogas_yield_m3,
        "upgraded_bio_cng_kg": bio_cng_kg,
        "thermal_energy_kwh": energy_thermal_kwh,
        "electrical_energy_kwh": energy_electrical_kwh,
    }

    # 4. Circularity: Digestate -> Vermicompost + Vermiwash + NPK + Value-Added Products
    digestate_solids_t = round(dry_solids_t * 0.55, 2)
    vermicompost_t = round(digestate_solids_t * 0.78, 2)
    vermiwash_l = round(recoverable_fresh_t * 120.0, 1)  # ~120 L/t reference conversion
    organic_carbon_t = round(vermicompost_t * 0.24, 2)
    n_kg = round(vermicompost_t * 1000.0 * 0.018, 1)
    p_kg = round(vermicompost_t * 1000.0 * 0.009, 1)
    k_kg = round(vermicompost_t * 1000.0 * 0.015, 1)

    # Value-added extracts (modeled literature extraction yields on dry solids)
    humic_acid_kg = round(dry_solids_t * 1000.0 * 0.032, 1)
    fulvic_acid_kg = round(dry_solids_t * 1000.0 * 0.014, 1)
    carbon_nanodots_kg = round(dry_solids_t * 1000.0 * 0.0025, 2)
    soil_conditioner_t = round(vermicompost_t * 0.35, 2)

    circularity_json = {
        "data_classification": "MODELED",
        "dewatered_cake_t": round(recoverable_fresh_t * 0.25, 2),
        "digestate_solids_t": digestate_solids_t,
        "vermicompost_output_t": vermicompost_t,
        "vermiwash_output_l": vermiwash_l,
        "organic_carbon_t": organic_carbon_t,
        "nutrient_recovery_kg": {"N": n_kg, "P": p_kg, "K": k_kg, "total_npk": round(n_kg + p_kg + k_kg, 1)},
        "fertilizer_safety_caveat": "Fertilizer field application requires heavy-metal verification per FCO standards.",
        "value_added_products": {
            "vermiwash_l": vermiwash_l,
            "humic_acid_kg": humic_acid_kg,
            "fulvic_acid_kg": fulvic_acid_kg,
            "carbon_nanodots_kg": carbon_nanodots_kg,
            "soil_conditioner_t": soil_conditioner_t,
            "classification": "MODELED",
        },
    }

    # 5. Environmental LCA
    avoided_rot_tco2e = recoverable_fresh_t * 0.018
    fossil_displacement_tco2e = (bio_cng_kg * 2.75) / 1000.0
    harvest_diesel_tco2e = (diesel_liters_total * 2.68) / 1000.0
    net_ghg_reduction_tco2e = round(max(0.0, avoided_rot_tco2e + fossil_displacement_tco2e - harvest_diesel_tco2e), 2)
    circularity_index_pct = round(min(95.0, 52.0 + (removal_efficiency_percent * 0.35)), 1)

    lca_json = {
        "data_classification": "MODELED",
        "avoided_decay_tco2e": round(avoided_rot_tco2e, 2),
        "fossil_fuel_displacement_tco2e": round(fossil_displacement_tco2e, 2),
        "harvest_diesel_emissions_tco2e": round(harvest_diesel_tco2e, 2),
        "net_ghg_reduction_tco2e": net_ghg_reduction_tco2e,
        "biomass_diverted_from_river_t": recoverable_fresh_t,
        "circularity_index_pct": circularity_index_pct,
    }

    # 6. Economics (INR)
    collection_cost_inr = round(recoverable_fresh_t * collection_cost_inr_per_t, 0)
    processing_cost_inr = round(recoverable_fresh_t * processing_cost_inr_per_t, 0)
    total_cost_inr = collection_cost_inr + processing_cost_inr

    biocng_revenue_inr = round(bio_cng_kg * biocng_price_inr_per_kg, 0)
    compost_revenue_inr = round(vermicompost_t * compost_price_inr_per_t, 0)
    value_added_revenue_inr = round(vermiwash_l * 15.0 + humic_acid_kg * 180.0, 0)
    total_revenue_inr = biocng_revenue_inr + compost_revenue_inr + value_added_revenue_inr
    net_benefit_inr = round(total_revenue_inr - total_cost_inr, 0)

    economics_json = {
        "data_classification": "MODELED",
        "currency": "INR",
        "collection_transport_cost_inr": collection_cost_inr,
        "processing_opex_inr": processing_cost_inr,
        "total_opex_inr": total_cost_inr,
        "bio_cng_revenue_inr": biocng_revenue_inr,
        "vermicompost_revenue_inr": compost_revenue_inr,
        "value_added_revenue_inr": value_added_revenue_inr,
        "total_revenue_inr": total_revenue_inr,
        "net_operating_balance_inr": net_benefit_inr,
        "benefit_cost_ratio": round(total_revenue_inr / max(total_cost_inr, 1.0), 2),
        "assumptions": {
            "collection_cost_inr_per_t": collection_cost_inr_per_t,
            "processing_cost_inr_per_t": processing_cost_inr_per_t,
            "biocng_price_inr_per_kg": biocng_price_inr_per_kg,
            "compost_price_inr_per_t": compost_price_inr_per_t,
        },
    }

    # 7. Uncertainty Bounds
    low_area = effective_area_ha * 0.88
    high_area = effective_area_ha * 1.12
    low_fresh = round(low_area * coverage_fraction * DEFAULT_DENSITY_LOW_T_HA * (removal_efficiency_percent / 100.0), 1)
    high_fresh = round(high_area * coverage_fraction * DEFAULT_DENSITY_HIGH_T_HA * (removal_efficiency_percent / 100.0), 1)

    uncertainty_json = {
        "coverage_fraction": coverage_fraction,
        "spatial_area_uncertainty_pct": 12.0,
        "biomass_density_range_t_ha": [DEFAULT_DENSITY_LOW_T_HA, DEFAULT_DENSITY_HIGH_T_HA],
        "recoverable_fresh_biomass_range_t": [low_fresh, high_fresh],
        "validation_caveat": (
            "Calibrated with field quadrats."
            if calibrated_densities
            else "No field quadrat biomass samples linked yet; using literature density bounds (80–180 t/ha)."
        ),
    }

    return {
        "basis_mode": basis_mode,
        "effective_area_ha": round(effective_area_ha, 4),
        "biomass_density_t_ha": density_t_ha,
        "biomass_source_tag": biomass_source_tag,
        "fresh_biomass_t": fresh_biomass_t,
        "dry_solids_t": dry_solids_t,
        "volatile_solids_t": volatile_solids_t,
        "harvesting_json": harvesting_json,
        "bioenergy_json": bioenergy_json,
        "circularity_json": circularity_json,
        "lca_json": lca_json,
        "economics_json": economics_json,
        "uncertainty_json": uncertainty_json,
    }

