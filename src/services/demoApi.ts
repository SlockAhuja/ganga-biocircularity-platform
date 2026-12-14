import type {
  AnalysisJob,
  CandidatePatch,
  ChangeAnalysis,
  DetectionRun,
  DownstreamEvaluation,
  GroundTruthRecord,
  RegionAOI,
  ReportRecord,
  SatelliteScene,
  UserProfile,
} from './api';
import { getDemoSession } from './demoMode';

function svgOverlayDataUri(title: string, bg: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="320" viewBox="0 0 512 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#0f2922" stop-opacity="0.78"/>
      </linearGradient>
    </defs>
    <rect width="512" height="320" fill="url(#g)"/>
    <path d="M20 210 Q150 110 265 170 T490 120" stroke="#4B8DB8" stroke-width="34" fill="none" opacity="0.65"/>
    <ellipse cx="185" cy="145" rx="46" ry="20" fill="${accent}" opacity="0.85"/>
    <ellipse cx="305" cy="175" rx="58" ry="24" fill="${accent}" opacity="0.82"/>
    <rect x="14" y="14" width="236" height="28" rx="6" fill="#0E1E29" fill-opacity="0.82"/>
    <text x="24" y="33" font-family="sans-serif" font-size="12" font-weight="bold" fill="#9AE6B4">${title} (DEMO)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEMO_REGIONS: RegionAOI[] = [
  {
    id: 1,
    name: 'Sangam Confluence & Arail Ghat',
    slug: 'prayagraj-sangam-confluence',
    reach_label: 'Prayagraj Reach 01 — Ganga-Yamuna Confluence (DEMO)',
    description: 'Demonstration boundary at Triveni Sangam extending toward Arail and Jhusi riverbanks.',
    geometry: {
      type: 'Polygon',
      coordinates: [[[81.862, 25.414], [81.908, 25.414], [81.908, 25.442], [81.862, 25.442], [81.862, 25.414]]],
    },
    area_ha: 1434.5,
    center_lat: 25.428,
    center_lon: 81.885,
    is_default: true,
    created_at: '2025-05-01T00:00:00Z',
  },
  {
    id: 2,
    name: 'Daraganj to Phaphamau Corridor',
    slug: 'prayagraj-daraganj-phaphamau',
    reach_label: 'Prayagraj Reach 02 — Upstream Mainstem (DEMO)',
    description: 'Demonstration mainstem reach from Phaphamau bridge through Daraganj ghats.',
    geometry: {
      type: 'Polygon',
      coordinates: [[[81.85, 25.442], [81.892, 25.442], [81.892, 25.488], [81.85, 25.488], [81.85, 25.442]]],
    },
    area_ha: 2152.0,
    center_lat: 25.465,
    center_lon: 81.871,
    is_default: true,
    created_at: '2025-05-01T00:00:00Z',
  },
  {
    id: 3,
    name: 'Naini & Yamuna Tributary Reach',
    slug: 'prayagraj-naini-yamuna',
    reach_label: 'Prayagraj Reach 03 — Naini / Yamuna Inflow (DEMO)',
    description: 'Demonstration inflow corridor near Naini bridge feeding Triveni Sangam.',
    geometry: {
      type: 'Polygon',
      coordinates: [[[81.825, 25.398], [81.872, 25.398], [81.872, 25.425], [81.825, 25.425], [81.825, 25.398]]],
    },
    area_ha: 1412.8,
    center_lat: 25.4115,
    center_lon: 81.8485,
    is_default: true,
    created_at: '2025-05-01T00:00:00Z',
  },
  {
    id: 4,
    name: 'Jhunsi to Chhatnag Downstream Reach',
    slug: 'prayagraj-jhunsi-chhatnag',
    reach_label: 'Prayagraj Reach 04 — Downstream Floodplain (DEMO)',
    description: 'Demonstration downstream channel past Jhunsi and Chhatnag braided sandbars.',
    geometry: {
      type: 'Polygon',
      coordinates: [[[81.895, 25.395], [81.948, 25.395], [81.948, 25.438], [81.895, 25.438], [81.895, 25.395]]],
    },
    area_ha: 2539.4,
    center_lat: 25.4165,
    center_lon: 81.9215,
    is_default: true,
    created_at: '2025-05-01T00:00:00Z',
  },
];

const DEMO_SCENES: SatelliteScene[] = [
  {
    id: 101,
    scene_id: 'S2C_44RNP_20250512_0_L2A_DEMO',
    provider: 'earth_search_stac (DEMO)',
    collection: 'sentinel-2-l2a',
    acquisition_date: '2025-05-12T05:10:19Z',
    cloud_cover: 4.2,
    bbox: [81.82, 25.39, 81.95, 25.49],
    geometry: DEMO_REGIONS[0].geometry,
    assets_json: { note: 'Static demonstration metadata fixture (no remote STAC fetch)' },
    properties_json: { platform: 'sentinel-2c', processing_baseline: '05.11', mode: 'DEMO' },
    status: 'demo_fixture',
  },
  {
    id: 102,
    scene_id: 'S2B_44RNP_20250328_0_L2A_DEMO',
    provider: 'earth_search_stac (DEMO)',
    collection: 'sentinel-2-l2a',
    acquisition_date: '2025-03-28T05:06:51Z',
    cloud_cover: 2.1,
    bbox: [81.82, 25.39, 81.95, 25.49],
    geometry: DEMO_REGIONS[0].geometry,
    assets_json: { note: 'Static demonstration baseline metadata fixture' },
    properties_json: { platform: 'sentinel-2b', processing_baseline: '05.11', mode: 'DEMO' },
    status: 'demo_fixture',
  },
];

const DEMO_OVERLAYS = {
  bounds_wgs84: [81.862, 25.414, 81.908, 25.442],
  true_color: svgOverlayDataUri('True Color B4/B3/B2', '#1f3b2c', '#59A978'),
  false_color: svgOverlayDataUri('False Color B8/B4/B3', '#2e1e2b', '#e05a6d'),
  vegetation_composite: svgOverlayDataUri('Vegetation Composite', '#1d3626', '#72c97e'),
  ndvi: svgOverlayDataUri('NDVI Spectral Layer', '#2a221c', '#38a169'),
  ndwi: svgOverlayDataUri('NDWI Water Index', '#132f42', '#4B8DB8'),
  mndwi: svgOverlayDataUri('MNDWI Water Mask Index', '#10293d', '#3182ce'),
  fai: svgOverlayDataUri('Floating Algae Index (FAI)', '#262319', '#dd6b20'),
  water_mask: svgOverlayDataUri('Open Water Extent', '#102d42', '#3b82f6'),
  candidate_mask: svgOverlayDataUri('Candidate Floating Mat', '#172921', '#E4A044'),
};

const DEMO_PATCHES_TARGET: CandidatePatch[] = [
  {
    id: 1001,
    detection_run_id: 101,
    patch_code: 'DEMO-SANGAM-01',
    geometry: {
      type: 'Polygon',
      coordinates: [[[81.8832, 25.4264], [81.8854, 25.4264], [81.8858, 25.4281], [81.8835, 25.4281], [81.8832, 25.4264]]],
    },
    area_ha: 0.482,
    perimeter_m: 810,
    centroid_lat: 25.4272,
    centroid_lon: 81.8845,
    mean_ndvi: 0.46,
    mean_ndwi: -0.18,
    mean_mndwi: -0.24,
    mean_fai: 0.068,
    confidence_score: 0.84,
    density_class: 'High',
    target_class: 'water_hyacinth',
    classification_label: 'Potential Water Hyacinth (DEMO — Unvalidated Candidate)',
    validation_status: 'unvalidated_candidate',
    reviewer_notes: 'Simulated demonstration candidate polygon near Arail backwater.',
    reviewed_at: null,
  },
  {
    id: 1002,
    detection_run_id: 101,
    patch_code: 'DEMO-ARAIL-02',
    geometry: {
      type: 'Polygon',
      coordinates: [[[81.8782, 25.4232], [81.8806, 25.4232], [81.8809, 25.4249], [81.8784, 25.4250], [81.8782, 25.4232]]],
    },
    area_ha: 0.514,
    perimeter_m: 842,
    centroid_lat: 25.4241,
    centroid_lon: 81.8795,
    mean_ndvi: 0.52,
    mean_ndwi: -0.21,
    mean_mndwi: -0.27,
    mean_fai: 0.081,
    confidence_score: 0.89,
    density_class: 'Very High',
    target_class: 'water_hyacinth',
    classification_label: 'Field-Validated Hyacinth Sample (DEMO Fixture)',
    validation_status: 'confirmed_hyacinth',
    reviewer_notes: 'Simulated demonstration quadrat association (DEMO).',
    reviewed_at: '2025-05-13T10:00:00Z',
  },
  {
    id: 1003,
    detection_run_id: 101,
    patch_code: 'DEMO-JHUNSI-03',
    geometry: {
      type: 'Polygon',
      coordinates: [[[81.8920, 25.4295], [81.8942, 25.4295], [81.8945, 25.4310], [81.8922, 25.4311], [81.8920, 25.4295]]],
    },
    area_ha: 0.379,
    perimeter_m: 705,
    centroid_lat: 25.4303,
    centroid_lon: 81.8932,
    mean_ndvi: 0.39,
    mean_ndwi: -0.14,
    mean_mndwi: -0.19,
    mean_fai: 0.052,
    confidence_score: 0.76,
    density_class: 'Moderate',
    target_class: 'water_hyacinth',
    classification_label: 'Candidate Floating Vegetation (DEMO — Unvalidated)',
    validation_status: 'unvalidated_candidate',
    reviewer_notes: 'Simulated candidate polygon near Jhunsi bank.',
    reviewed_at: null,
  },
];

const DEMO_PATCHES_BASELINE: CandidatePatch[] = [
  {
    ...DEMO_PATCHES_TARGET[1],
    id: 901,
    detection_run_id: 102,
    patch_code: 'DEMO-BASE-01',
    area_ha: 0.42,
    validation_status: 'unvalidated_candidate',
    classification_label: 'Baseline Candidate Floating Mat (DEMO)',
    reviewed_at: null,
  },
  {
    ...DEMO_PATCHES_TARGET[0],
    id: 902,
    detection_run_id: 102,
    patch_code: 'DEMO-BASE-02',
    area_ha: 0.31,
  },
];

const DEMO_RUNS: DetectionRun[] = [
  {
    id: 101,
    region_id: 1,
    scene_id: 101,
    provider_used: 'demo_static_fixture',
    target_class: 'water_hyacinth',
    algorithm_version: 'bioriver-spectral-v1.2.0-demo',
    parameters_json: { ndvi_min: 0.22, fai_min: 0.02, water_buffer_m: 30, mode: 'DEMO' },
    aoi_area_ha: 1434.5,
    water_area_ha: 143.54,
    vegetation_area_ha: 18.2,
    candidate_hyacinth_area_ha: 1.375,
    patch_count: 3,
    mean_ndvi: 0.46,
    mean_ndwi: -0.18,
    mean_mndwi: -0.23,
    mean_fai: 0.067,
    overlay_paths_json: DEMO_OVERLAYS,
    data_quality_label: 'DEMO — SIMULATED CANDIDATE FIXTURE',
    provenance_json: {
      acquisition_date: '2025-05-12T05:10:19Z',
      scene_identifier: 'S2C_44RNP_20250512_0_L2A_DEMO',
      classification: 'DEMO / SIMULATED',
    },
    validation_summary_json: {
      confirmed_count: 1,
      rejected_count: 0,
      unvalidated_count: 2,
      confirmed_area_ha: 0.514,
      unvalidated_area_ha: 0.861,
    },
    created_at: '2025-05-12T08:00:00Z',
    patches: DEMO_PATCHES_TARGET,
  },
  {
    id: 102,
    region_id: 1,
    scene_id: 102,
    provider_used: 'demo_static_fixture',
    target_class: 'water_hyacinth',
    algorithm_version: 'bioriver-spectral-v1.2.0-demo',
    parameters_json: { ndvi_min: 0.22, fai_min: 0.02, water_buffer_m: 30, mode: 'DEMO' },
    aoi_area_ha: 1434.5,
    water_area_ha: 139.2,
    vegetation_area_ha: 14.1,
    candidate_hyacinth_area_ha: 0.73,
    patch_count: 2,
    mean_ndvi: 0.41,
    mean_ndwi: -0.19,
    mean_mndwi: -0.25,
    mean_fai: 0.055,
    overlay_paths_json: DEMO_OVERLAYS,
    data_quality_label: 'DEMO — SIMULATED BASELINE FIXTURE',
    provenance_json: {
      acquisition_date: '2025-03-28T05:06:51Z',
      scene_identifier: 'S2B_44RNP_20250328_0_L2A_DEMO',
      classification: 'DEMO / SIMULATED',
    },
    validation_summary_json: {
      confirmed_count: 0,
      rejected_count: 0,
      unvalidated_count: 2,
      confirmed_area_ha: 0,
      unvalidated_area_ha: 0.73,
    },
    created_at: '2025-03-28T08:00:00Z',
    patches: DEMO_PATCHES_BASELINE,
  },
];

const DEMO_CHANGES: ChangeAnalysis[] = [
  {
    id: 201,
    region_id: 1,
    baseline_run_id: 102,
    target_run_id: 101,
    baseline_date: '2025-03-28',
    target_date: '2025-05-12',
    baseline_area_ha: 0.73,
    target_area_ha: 1.375,
    area_diff_ha: 0.645,
    percent_change: 88.36,
    new_patches_count: 1,
    disappeared_patches_count: 0,
    persistent_patches_count: 2,
    expanded_patches_count: 2,
    reduced_patches_count: 0,
    comparison_period: 'two_date',
    new_area_ha: 0.379,
    disappeared_area_ha: 0.0,
    persistent_area_ha: 0.73,
    diff_geojson: {
      type: 'FeatureCollection',
      features: DEMO_PATCHES_TARGET.map((p, idx) => ({
        type: 'Feature',
        geometry: p.geometry,
        properties: {
          patch_code: p.patch_code,
          change_status: idx === 2 ? 'new' : 'persistent',
          area_ha: p.area_ha,
          provenance: 'DEMO — SIMULATED',
        },
      })),
    },
    created_at: '2025-05-12T09:00:00Z',
  },
];

const DEMO_GROUND_TRUTH: GroundTruthRecord[] = [
  {
    id: 301,
    region_id: 1,
    candidate_patch_id: 1002,
    operator_id: 9001,
    latitude: 25.4241,
    longitude: 81.8795,
    observed_at: '2025-05-13T07:30:00Z',
    plant_species: 'Eichhornia crassipes',
    coverage_percent: 82.0,
    quadrat_area_m2: 1.0,
    fresh_biomass_kg: 12.8,
    moisture_percent: 92.0,
    ts_percent: 8.0,
    vs_percent_of_ts: 72.3,
    verification_decision: 'confirmed_hyacinth',
    notes: 'Sample demonstration quadrat fixture (DEMO).',
    photo_path: null,
    created_at: '2025-05-13T08:00:00Z',
  },
];

const DEMO_EVALS: DownstreamEvaluation[] = [
  {
    id: 401,
    detection_run_id: 101,
    region_id: 1,
    basis_mode: 'all_candidates',
    effective_area_ha: 1.375,
    biomass_density_t_ha: 128.0,
    biomass_source_tag: 'demo_simulated_fixture',
    fresh_biomass_t: 176.0,
    dry_solids_t: 14.08,
    volatile_solids_t: 10.18,
    harvesting_json: {
      recoverable_fresh_biomass_t: 132.0,
      removal_efficiency_percent: 75.0,
      harvesters_count: 2,
      estimated_days: 7.5,
      estimated_labor_days: 120,
      daily_labor_crew: 16,
      estimated_diesel_l: 207.2,
    },
    bioenergy_json: {
      bmp_lab_ml_ch4_g_vs: 312.0,
      bmp_source_mode: 'literature_reference',
      methane_content_percent: 61.2,
      methane_yield_m3: 1951.0,
      raw_biogas_yield_m3: 3187.9,
      upgraded_bio_cng_kg: 1344.2,
      thermal_energy_kwh: 19450.0,
      electrical_energy_kwh: 6807.5,
      data_classification: 'DEMO / MODELED',
    },
    circularity_json: {
      dewatered_cake_t: 44.0,
      digestate_solids_t: 5.79,
      vermicompost_output_t: 4.52,
      vermiwash_output_l: 15840.0,
      organic_carbon_t: 1.62,
      nutrient_recovery_kg: { N: 81.4, P: 40.7, K: 67.8, total_npk: 189.9 },
      fertilizer_safety_caveat: 'Demo fixture only: real batches require heavy-metal AAS/ICP-MS clearance.',
      value_added_products: {
        vermiwash_l: 15840.0,
        humic_acid_kg: 336.6,
        fulvic_acid_kg: 147.3,
        carbon_nanodots_kg: 26.3,
        soil_conditioner_t: 1.58,
      },
    },
    lca_json: {
      avoided_decay_tco2e: 3.1,
      fossil_fuel_displacement_tco2e: 2.95,
      harvest_diesel_emissions_tco2e: 0.55,
      net_ghg_reduction_tco2e: 5.5,
    },
    economics_json: {
      collection_transport_cost_inr: 46200,
      processing_opex_inr: 56000,
      total_opex_inr: 102200,
      bio_cng_revenue_inr: 104800,
      vermicompost_revenue_inr: 54240,
      value_added_revenue_inr: 264100,
      total_revenue_inr: 423140,
      net_operating_balance_inr: 320940,
      benefit_cost_ratio: 4.14,
    },
    uncertainty_json: {
      recoverable_fresh_biomass_range_t: [105.6, 158.4],
      validation_caveat: 'DEMO FIXTURE: simulated quantities derived from unvalidated candidate polygons.',
    },
    created_at: '2025-05-12T10:00:00Z',
  },
];

const DEMO_HARVEST_PLANS = [
  {
    id: 501,
    region_id: 1,
    detection_run_id: 101,
    plan_name: 'Arail & Sangam Backwater Demo Harvest',
    estimated_area_ha: 0.996,
    estimated_recoverable_t: 95.6,
    actual_harvested_t: null,
    safety_status: 'pending_field_check',
    status: 'demo_planned',
  },
];

const DEMO_WATER_REFERENCE = {
  stations: [
    {
      station_code: 'NWMP-1046',
      name: 'Ganga at Phaphamau Bridge (CPCB Ref.)',
      source: 'CPCB NWMP Reference Baseline',
      latitude: 25.4892,
      longitude: 81.8644,
      parameters: { pH: 7.7, DO_mg_l: 6.4, BOD_mg_l: 3.2, COD_mg_l: 16.4, TSS_mg_l: 28.5 },
    },
    {
      station_code: 'NWMP-1049',
      name: 'Triveni Sangam Confluence (CPCB Ref.)',
      source: 'CPCB NWMP Reference Baseline',
      latitude: 25.4246,
      longitude: 81.8886,
      parameters: { pH: 7.6, DO_mg_l: 6.1, BOD_mg_l: 3.6, COD_mg_l: 18.6, TSS_mg_l: 32.4 },
    },
    {
      station_code: 'NWMP-1050',
      name: 'Ganga D/S Chhatnag (CPCB Ref.)',
      source: 'CPCB NWMP Reference Baseline',
      latitude: 25.4122,
      longitude: 81.9234,
      parameters: { pH: 7.5, DO_mg_l: 5.7, BOD_mg_l: 4.1, COD_mg_l: 21.0, TSS_mg_l: 36.2 },
    },
  ],
  heavy_metals: [
    { element: 'Cr', concentration_mg_kg_ts: 1.25, guideline_limit_mg_kg: 50, uptake_factor: 0.73, status: 'Low (Ref)' },
    { element: 'Pb', concentration_mg_kg_ts: 2.18, guideline_limit_mg_kg: 100, uptake_factor: 0.65, status: 'Low (Ref)' },
    { element: 'Cd', concentration_mg_kg_ts: 0.35, guideline_limit_mg_kg: 5, uptake_factor: 0.62, status: 'Low (Ref)' },
    { element: 'Ni', concentration_mg_kg_ts: 1.82, guideline_limit_mg_kg: 50, uptake_factor: 0.7, status: 'Low (Ref)' },
    { element: 'Hg', concentration_mg_kg_ts: 0.08, guideline_limit_mg_kg: 0.15, uptake_factor: 0.55, status: 'Low (Ref)' },
    { element: 'As', concentration_mg_kg_ts: 0.42, guideline_limit_mg_kg: 10, uptake_factor: 0.6, status: 'Low (Ref)' },
    { element: 'Zn', concentration_mg_kg_ts: 12.6, guideline_limit_mg_kg: 1000, uptake_factor: 0.58, status: 'Acceptable (Ref)' },
    { element: 'Cu', concentration_mg_kg_ts: 5.14, guideline_limit_mg_kg: 300, uptake_factor: 0.61, status: 'Acceptable (Ref)' },
  ],
  heavy_metals_reference_mg_kg_ts: [
    { metal: 'Cr', mean_mg_kg: 1.25, limit_fco_mg_kg: 50, uptake_factor: 0.73, status: 'Low (Ref)' },
    { metal: 'Pb', mean_mg_kg: 2.18, limit_fco_mg_kg: 100, uptake_factor: 0.65, status: 'Low (Ref)' },
    { metal: 'Cd', mean_mg_kg: 0.35, limit_fco_mg_kg: 5, uptake_factor: 0.62, status: 'Low (Ref)' },
    { metal: 'Ni', mean_mg_kg: 1.82, limit_fco_mg_kg: 50, uptake_factor: 0.7, status: 'Low (Ref)' },
    { metal: 'Hg', mean_mg_kg: 0.08, limit_fco_mg_kg: 0.15, uptake_factor: 0.55, status: 'Low (Ref)' },
    { metal: 'As', mean_mg_kg: 0.42, limit_fco_mg_kg: 10, uptake_factor: 0.6, status: 'Low (Ref)' },
    { metal: 'Zn', mean_mg_kg: 12.6, limit_fco_mg_kg: 1000, uptake_factor: 0.58, status: 'Acceptable (Ref)' },
    { metal: 'Cu', mean_mg_kg: 5.14, limit_fco_mg_kg: 300, uptake_factor: 0.61, status: 'Acceptable (Ref)' },
  ],
  limitations: 'CPCB/NWMP baselines are REFERENCE datasets; real batch safety requires laboratory AAS/ICP-MS measurements.',
};

const DEMO_REPORTS: ReportRecord[] = [
  {
    id: 601,
    title: 'Prayagraj Sangam BioRiver Demonstration Report',
    region_id: 1,
    detection_run_id: 101,
    change_analysis_id: 201,
    downstream_eval_id: 401,
    sections_json: ['satellite_metadata', 'detection_spatial', 'ground_truth', 'change_monitoring', 'biomass_bioenergy'],
    report_markdown: [
      '# BioRiver Demonstration Scientific Report',
      '',
      '**Data Classification:** DEMO / SIMULATED FIXTURE (Static GitHub Pages Preview)',
      '**Region:** Sangam Confluence & Arail Ghat (Prayagraj Reach 01)',
      '**Scene Fixture:** `S2C_44RNP_20250512_0_L2A_DEMO` (2025-05-12)',
      '**Candidate Hyacinth Extent:** 1.375 ha across 3 demonstration polygons (1 simulated quadrat confirmed, 2 unvalidated candidates)',
      '**Modeled Fresh Biomass:** 176.0 t | **Recoverable:** 132.0 t | **Raw Biogas:** 3187.9 m3 | **Vermicompost:** 4.52 t',
      '',
      '> Disclaimer: All outputs in Demo Mode are simulated demonstration fixtures and must not be cited as live satellite detections.',
    ].join('\n'),
    report_html:
      '<html><body><h1>BioRiver Demonstration Scientific Report</h1><p><strong>Classification:</strong> DEMO / SIMULATED FIXTURE</p><p>Sangam Confluence & Arail Ghat candidate area: 1.375 ha (3 patches).</p></body></html>',
    provenance_json: { mode: 'DEMO', classification: 'SIMULATED' },
    created_at: '2025-05-12T10:30:00Z',
  },
];

const DEMO_INTEGRATIONS = [
  {
    provider_key: 'earth_search_stac',
    provider_name: 'Sentinel-2 L2A (Earth Search STAC)',
    category: 'Satellite Providers',
    connection_status: 'DEMO MODE',
    credential_status: 'Demo Fixtures Active (Public STAC needs no API keys when FastAPI backend runs)',
    configured: false,
    can_sync: true,
    priority: 'Critical',
    env_vars: ['STAC_API_URL', 'STAC_COLLECTION'],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'Demonstration fixtures active in static preview; live AWS Earth Search STAC queries run through the FastAPI backend.',
  },
  {
    provider_key: 'gee_s2_sr_harmonized',
    provider_name: 'Google Earth Engine (S2_SR_HARMONIZED)',
    category: 'Satellite Providers',
    connection_status: 'NOT CONFIGURED',
    credential_status: 'Not configured for this demo',
    configured: false,
    can_sync: false,
    priority: 'High',
    env_vars: ['GEE_ENABLED', 'GEE_PROJECT_ID', 'GEE_SERVICE_ACCOUNT_EMAIL', 'GEE_SERVICE_ACCOUNT_KEY_PATH'],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'Google Earth Engine is not configured in this static demonstration.',
  },
  {
    provider_key: 'copernicus_dataspace',
    provider_name: 'Copernicus Data Space Ecosystem (CDSE)',
    category: 'Satellite Providers',
    connection_status: 'OPTIONAL',
    credential_status: 'Optional (Disabled in Demo Mode)',
    configured: false,
    can_sync: false,
    priority: 'Medium',
    env_vars: ['CDSE_USERNAME', 'CDSE_PASSWORD', 'CDSE_CLIENT_ID'],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: null,
  },
  {
    provider_key: 'nasa_earthdata',
    provider_name: 'NASA Earthdata CMR',
    category: 'Satellite Providers',
    connection_status: 'OPTIONAL',
    credential_status: 'Optional (Disabled in Demo Mode)',
    configured: false,
    can_sync: false,
    priority: 'Low',
    env_vars: ['EARTHDATA_TOKEN'],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: null,
  },
  {
    provider_key: 'maptiler',
    provider_name: 'MapTiler Satellite Basemaps',
    category: 'GIS Providers',
    connection_status: 'OPTIONAL',
    credential_status: 'Optional (Esri World Imagery fallback active)',
    configured: false,
    can_sync: false,
    priority: 'Medium',
    env_vars: ['VITE_MAPTILER_API_KEY', 'MAPTILER_API_KEY'],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: null,
  },
  {
    provider_key: 'esri_world_imagery',
    provider_name: 'Esri World Imagery',
    category: 'GIS Providers',
    connection_status: 'DEMO MODE',
    credential_status: 'Public Attribution Tiles Active',
    configured: true,
    can_sync: false,
    priority: 'High',
    env_vars: [],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'Public satellite basemap tiles rendered inside Leaflet GIS.',
  },
  {
    provider_key: 'openstreetmap',
    provider_name: 'OpenStreetMap & OpenTopoMap Tiles',
    category: 'GIS Providers',
    connection_status: 'DEMO MODE',
    credential_status: 'Public Attribution Tiles Active',
    configured: true,
    can_sync: false,
    priority: 'High',
    env_vars: [],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'Public street and terrain tile layers available.',
  },
  {
    provider_key: 'open_meteo',
    provider_name: 'Open-Meteo Forecast & Hydrology Context',
    category: 'Weather Providers',
    connection_status: 'DEMO MODE',
    credential_status: 'Simulated Demo Telemetry (Public REST API when backend runs)',
    configured: false,
    can_sync: true,
    priority: 'High',
    env_vars: [],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'Showing demonstration weather telemetry (backend disabled in static GitHub Pages preview).',
  },
  {
    provider_key: 'nasa_power',
    provider_name: 'NASA POWER Agro-Climatology',
    category: 'Weather Providers',
    connection_status: 'DEMO MODE',
    credential_status: 'Disabled in Demo Mode (Public REST API when backend runs)',
    configured: false,
    can_sync: true,
    priority: 'Medium',
    env_vars: [],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: null,
  },
  {
    provider_key: 'cpcb_nwmp_india_wris',
    provider_name: 'CPCB NWMP / India-WRIS / CWC',
    category: 'Water Quality Providers',
    connection_status: 'REFERENCE DATA ONLY',
    credential_status: 'Reference Station Catalog Displayed',
    configured: false,
    can_sync: false,
    priority: 'High',
    env_vars: [],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'CPCB NWMP reference station baselines included; CSV upload disabled in Demo Mode.',
  },
  {
    provider_key: 'smtp_email',
    provider_name: 'Institutional SMTP Server',
    category: 'Email Providers',
    connection_status: 'NOT CONFIGURED',
    credential_status: 'Not configured in this demo',
    configured: false,
    can_sync: false,
    priority: 'Medium',
    env_vars: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM_EMAIL'],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'Email delivery is disabled in Demo Mode.',
  },
  {
    provider_key: 'resend',
    provider_name: 'Resend Transactional Email',
    category: 'Email Providers',
    connection_status: 'OPTIONAL',
    credential_status: 'Not configured in this demo',
    configured: false,
    can_sync: false,
    priority: 'Low',
    env_vars: ['RESEND_API_KEY'],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: null,
  },
  {
    provider_key: 'database_engine',
    provider_name: 'PostgreSQL + PostGIS',
    category: 'Database',
    connection_status: 'NOT CONNECTED',
    credential_status: 'Not connected in this demo (static frontend fixtures active)',
    configured: false,
    can_sync: false,
    priority: 'Critical',
    env_vars: ['DATABASE_URL'],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'No live database server is attached to this static GitHub Pages demonstration.',
  },
  {
    provider_key: 'field_lab_importer',
    provider_name: 'Laboratory & Field CSV / GeoJSON Importer',
    category: 'External Integrations',
    connection_status: 'DEMO MODE',
    credential_status: 'Read-Only Demonstration',
    configured: false,
    can_sync: false,
    priority: 'Critical',
    env_vars: [],
    last_successful_connection: null,
    last_sync: null,
    error_message: null,
    last_message: 'File imports require the FastAPI backend.',
  },
];

function readOnlyDemoError(action: string): Promise<never> {
  return Promise.reject(
    new Error(`Demo Mode is read-only (${action} requires a connected FastAPI backend).`)
  );
}

export function getDemoPatchesGeoJson(runId: number) {
  const run = DEMO_RUNS.find((r) => r.id === runId) || DEMO_RUNS[0];
  return {
    type: 'FeatureCollection',
    features: run.patches.map((p) => ({
      type: 'Feature',
      geometry: p.geometry,
      properties: {
        id: p.id,
        patch_code: p.patch_code,
        area_ha: p.area_ha,
        perimeter_m: p.perimeter_m,
        mean_ndvi: p.mean_ndvi,
        mean_ndwi: p.mean_ndwi,
        mean_mndwi: p.mean_mndwi,
        mean_fai: p.mean_fai,
        confidence_score: p.confidence_score,
        density_class: p.density_class,
        classification_label: p.classification_label,
        validation_status: p.validation_status,
        provenance: 'DEMO / SIMULATED',
      },
    })),
  };
}

export function getDemoPatchesCsv(runId: number): string {
  const run = DEMO_RUNS.find((r) => r.id === runId) || DEMO_RUNS[0];
  const rows = [
    'patch_code,area_ha,perimeter_m,mean_ndvi,mean_ndwi,mean_mndwi,mean_fai,confidence_score,validation_status,provenance',
    ...run.patches.map(
      (p) =>
        `${p.patch_code},${p.area_ha},${p.perimeter_m},${p.mean_ndvi},${p.mean_ndwi},${p.mean_mndwi},${p.mean_fai},${p.confidence_score},${p.validation_status},DEMO_SIMULATED`
    ),
  ];
  return rows.join('\n');
}

export function getDemoReportText(reportId: number, format: 'html' | 'md'): string {
  const rep = DEMO_REPORTS.find((r) => r.id === reportId) || DEMO_REPORTS[0];
  return format === 'html' ? rep.report_html : rep.report_markdown;
}

export const demoApi = {
  health: async () => ({
    status: 'demo',
    database_backend: 'demo_static_fixtures',
    algorithm_version: 'bioriver-spectral-v1.2.0-demo',
  }),

  auth: {
    login: () => readOnlyDemoError('backend login'),
    register: () => readOnlyDemoError('account registration'),
    me: async (): Promise<UserProfile> => {
      const s = getDemoSession();
      if (!s) throw new Error('No active demo session');
      return s.user;
    },
  },

  regions: {
    list: async () => DEMO_REGIONS,
    create: () => readOnlyDemoError('AOI creation'),
    update: () => readOnlyDemoError('AOI update'),
    remove: () => readOnlyDemoError('AOI deletion'),
  },

  satellite: {
    providers: async () => ({
      providers: [
        {
          provider: 'earth_search_stac',
          display_name: 'Sentinel-2 L2A (Earth Search STAC — Demo Preview)',
          status: 'demo',
          collection: 'sentinel-2-l2a',
          configured: false,
          reason: 'Static GitHub Pages demo fixtures active (live STAC runs when FastAPI backend is connected).',
        },
        {
          provider: 'gee_s2_sr_harmonized',
          display_name: 'Google Earth Engine (S2_SR_HARMONIZED)',
          status: 'unconfigured',
          collection: 'COPERNICUS/S2_SR_HARMONIZED',
          configured: false,
          reason: 'Not configured for this demo.',
        },
      ],
    }),
    searchScenes: async () => DEMO_SCENES,
    listScenes: async () => DEMO_SCENES,
    clipPreview: async (sceneId: number) => ({
      true_color_url: DEMO_OVERLAYS.true_color,
      false_color_url: DEMO_OVERLAYS.false_color,
      scene_id: (DEMO_SCENES.find((s) => s.id === sceneId) || DEMO_SCENES[0]).scene_id,
    }),
  },

  detections: {
    run: () => readOnlyDemoError('satellite raster processing'),
    getJob: async (jobId: number): Promise<AnalysisJob> => ({
      id: jobId,
      job_type: 'demo_preview',
      status: 'completed',
      progress: 100,
      stage_message: 'Static demonstration detection fixture loaded',
      error_message: null,
      region_id: 1,
      scene_id: 101,
      result_id: 101,
      created_at: '2025-05-12T08:00:00Z',
      started_at: '2025-05-12T08:00:00Z',
      completed_at: '2025-05-12T08:00:05Z',
    }),
    listJobs: async (): Promise<AnalysisJob[]> => [
      {
        id: 701,
        job_type: 'water_hyacinth_detection',
        status: 'completed',
        progress: 100,
        stage_message: 'DEMO fixture loaded (Sangam Reach 01)',
        error_message: null,
        region_id: 1,
        scene_id: 101,
        result_id: 101,
        created_at: '2025-05-12T08:00:00Z',
        started_at: '2025-05-12T08:00:00Z',
        completed_at: '2025-05-12T08:00:05Z',
      },
    ],
    listRuns: async () => DEMO_RUNS,
    getRun: async (runId: number) => DEMO_RUNS.find((r) => r.id === runId) || DEMO_RUNS[0],
    getGeoJSON: async (runId: number) => getDemoPatchesGeoJson(runId),
    csvUrl: (runId: number) => `#demo-csv-${runId}`,
    reviewPatch: () => readOnlyDemoError('patch validation review'),
  },

  changes: {
    compare: () => readOnlyDemoError('multi-date raster diff execution'),
    list: async () => DEMO_CHANGES,
  },

  harvesting: {
    listPlans: async () => DEMO_HARVEST_PLANS,
    createPlan: () => readOnlyDemoError('harvesting plan persistence'),
    updatePlan: () => readOnlyDemoError('harvesting quantity logging'),
  },

  groundTruth: {
    list: async () => DEMO_GROUND_TRUTH,
    create: () => readOnlyDemoError('ground-truth observation creation'),
    uploadMultipart: () => readOnlyDemoError('field photo upload'),
    accuracy: async () => ({
      total_observations: 1,
      confirmed_hyacinth: 1,
      rejected_false_positive: 0,
      uncertain: 0,
      precision: 1.0,
      recall: 1.0,
      f1_score: 1.0,
      note: 'DEMO FIXTURE: computed solely from 1 simulated demonstration quadrat record.',
    }),
  },

  downstream: {
    evaluate: () => readOnlyDemoError('downstream model recalculation'),
    list: async () => DEMO_EVALS,
    waterQuality: async () => DEMO_WATER_REFERENCE,
    listWaterSamples: async () => [],
    createWaterSample: () => readOnlyDemoError('water sample submission'),
    weather: async () => ({
      status: 'operational',
      classification: 'DEMO / SIMULATED',
      current: {
        temperature_2m: 29.4,
        relative_humidity_2m: 58,
        precipitation: 0.0,
        wind_speed_10m: 8.6,
      },
    }),
  },

  reports: {
    generate: () => readOnlyDemoError('report generation'),
    list: async () => DEMO_REPORTS,
    downloadUrl: (reportId: number, format: 'html' | 'md') => `#demo-report-${reportId}-${format}`,
  },

  dashboard: {
    summary: async (regionId?: number) => {
      const region = DEMO_REGIONS.find((r) => r.id === regionId) || DEMO_REGIONS[0];
      const ev = DEMO_EVALS[0];
      return {
        region,
        latest_scene: DEMO_SCENES[0],
        latest_detection: DEMO_RUNS[0],
        latest_downstream_eval: {
          ...ev,
          recoverable_biomass_t: ev.harvesting_json.recoverable_fresh_biomass_t,
          harvesting: {
            removal_efficiency_percent: 75,
            labor_workers_per_day: 16,
            diesel_liters_total: 207.2,
          },
          biogas_yield_m3: ev.bioenergy_json.raw_biogas_yield_m3,
          methane_content_pct: ev.bioenergy_json.methane_content_percent,
          bio_cng_kg: ev.bioenergy_json.upgraded_bio_cng_kg,
          vermicompost_t: ev.circularity_json.vermicompost_output_t,
          vermiwash_l: ev.circularity_json.vermiwash_output_l,
          nutrient_recovery_kg: ev.circularity_json.nutrient_recovery_kg,
          ghg_reduction_tco2e: ev.lca_json.net_ghg_reduction_tco2e,
          circularity_index_pct: 78.2,
          bioenergy: ev.bioenergy_json,
          lca: ev.lca_json,
          economics: ev.economics_json,
          value_added_products: ev.circularity_json.value_added_products,
        },
        latest_change: DEMO_CHANGES[0],
        harvesting_summary: { plans_count: 1, actual_harvested_t: null },
        ground_truth_status: { total: 1, confirmed: 1, rejected: 0, total_records: 1, confirmed_count: 1, rejected_count: 0 },
        area_change: { area_diff_ha: 0.645, percent_change: 88.36 },
        water_quality_reference: DEMO_WATER_REFERENCE,
      };
    },
  },

  admin: {
    listUsers: async () => [],
    updateUser: () => readOnlyDemoError('user role update'),
    providers: async () => ({
      providers: [
        {
          provider: 'earth_search_stac',
          display_name: 'Sentinel-2 L2A (Earth Search STAC)',
          status: 'demo_mode',
          collection: 'sentinel-2-l2a',
          reason: 'Static GitHub Pages demonstration fixtures active.',
        },
        {
          provider: 'gee_s2_sr_harmonized',
          display_name: 'Google Earth Engine (S2_SR_HARMONIZED)',
          status: 'unconfigured',
          collection: 'COPERNICUS/S2_SR_HARMONIZED',
          reason: 'Not configured for this demo.',
        },
      ],
    }),
  },

  integrations: {
    status: async () => ({ integrations: DEMO_INTEGRATIONS }),
    logs: async () => [
      {
        id: 1,
        provider_key: 'demo_mode_sandbox',
        category: 'System',
        action: 'preview',
        status: 'DEMO MODE',
        records_fetched: 0,
        records_saved: 0,
        duplicates_skipped: 0,
        message: 'Static demonstration mode active — backend API services are disabled.',
        synced_at: '2025-05-12T08:00:00Z',
      },
    ],
    test: () => readOnlyDemoError('live connection testing'),
    sync: () => readOnlyDemoError('provider synchronization'),
    importWaterQualityCsv: () => readOnlyDemoError('water-quality CSV import'),
    importGroundTruthCsv: () => readOnlyDemoError('ground-truth CSV import'),
  },
};
