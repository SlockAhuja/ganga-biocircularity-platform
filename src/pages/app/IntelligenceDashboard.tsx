import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Satellite,
  Layers,
  Leaf,
  Tractor,
  Flame,
  Recycle,
  Sprout,
  Globe,
  IndianRupee,
  Droplets,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  FlaskConical,
  Wind,
  GitCompare,
  ScanSearch,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { api } from '../../services/api';
import { IS_DEMO_MODE } from '../../services/demoMode';
import type { CandidatePatch, SatelliteScene } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import ScientificGISMap from '../../components/map/ScientificGISMap';

const ProvBadge: React.FC<{ tag: string }> = ({ tag }) => {
  const displayTag = IS_DEMO_MODE && tag !== 'REFERENCE' ? 'DEMO' : tag;
  const styles: Record<string, string> = {
    OBSERVED: 'bg-green-100 text-green-800 border-green-200',
    ESTIMATED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    MODELED: 'bg-blue-100 text-blue-800 border-blue-200',
    REFERENCE: 'bg-amber-100 text-amber-800 border-amber-200',
    DEMO: 'bg-sky-100 text-sky-800 border-sky-200',
  };
  return (
    <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${styles[displayTag] || styles.DEMO}`}>
      {displayTag}
    </span>
  );
};

export const IntelligenceDashboard: React.FC = () => {
  const {
    regions,
    selectedRegion,
    selectedRegionId,
    setSelectedRegionId,
    refreshRegions,
    runs,
    selectedRun,
    setSelectedRunId,
    setSelectedScene,
  } = useWorkspace();

  const [summary, setSummary] = useState<any>(null);
  const [weather, setWeather] = useState<any>(null);
  const [scenes, setScenes] = useState<SatelliteScene[]>([]);
  const [wqSamples, setWqSamples] = useState<any[]>([]);
  const [gtRecords, setGtRecords] = useState<any[]>([]);
  const [harvPlans, setHarvPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatch, setSelectedPatch] = useState<CandidatePatch | null>(null);
  const [overlayMode, setOverlayMode] = useState<
    'candidate_mask' | 'water_mask' | 'true_color' | 'false_color' | 'vegetation_composite' | 'ndvi' | 'ndwi' | 'fai'
  >('candidate_mask');

  const loadSummary = useCallback(async () => {
    setLoading(true);
    try {
      const rid = selectedRegionId ?? undefined;
      const [s, w, sc, wqs, gts, hps] = await Promise.all([
        api.dashboard.summary(rid),
        api.downstream.weather(rid).catch(() => null),
        api.satellite.listScenes().catch(() => []),
        api.downstream.listWaterSamples(rid).catch(() => []),
        api.groundTruth.list(rid).catch(() => []),
        api.harvesting.listPlans(rid).catch(() => []),
      ]);
      setSummary(s);
      setWeather(w);
      setScenes(sc);
      setWqSamples(wqs);
      setGtRecords(gts);
      setHarvPlans(hps);
    } finally {
      setLoading(false);
    }
  }, [selectedRegionId]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleCreateAOI = async (coordsLatLng: [number, number][]) => {
    const ring = coordsLatLng.map(([lat, lon]) => [lon, lat]);
    ring.push(ring[0]);
    const created = await api.regions.create({
      name: `Dashboard Reach AOI ${regions.length + 1}`,
      reach_label: 'Operational Dashboard AOI',
      description: 'Digitized directly from Intelligence Dashboard map.',
      geometry: { type: 'Polygon', coordinates: [ring] },
    });
    await refreshRegions();
    setSelectedRegionId(created.id);
  };

  const handleUploadGeoJSONAOI = async (geom: any) => {
    const created = await api.regions.create({
      name: `Uploaded Reach AOI ${regions.length + 1}`,
      reach_label: 'Uploaded GeoJSON Boundary',
      description: 'Uploaded from Intelligence Dashboard.',
      geometry: geom,
    });
    await refreshRegions();
    setSelectedRegionId(created.id);
  };

  const latestDet = summary?.latest_detection;
  const latestScene = summary?.latest_scene;
  const latestEval = summary?.latest_downstream_eval;
  const harvSum = summary?.harvesting_summary;
  const gtStatus = summary?.ground_truth_status;
  const wqRef = summary?.water_quality_reference;
  const activeRun = selectedRun || runs[0] || null;
  const sceneDateLabel = latestScene ? latestScene.acquisition_date.slice(0, 10) : 'No scene';

  const kpis = [
    {
      label: 'Candidate Area',
      value: activeRun ? `${activeRun.candidate_hyacinth_area_ha}` : '—',
      unit: 'ha',
      tag: activeRun ? 'ESTIMATED' : 'DEMO',
      period: sceneDateLabel,
      ref: activeRun ? `${activeRun.patch_count} patches • ${activeRun.algorithm_version}` : 'Run Detection Studio',
      icon: Layers,
      color: 'text-orange-600',
    },
    {
      label: 'Est. Fresh Biomass',
      value: latestEval ? `${latestEval.fresh_biomass_t}` : '—',
      unit: 't',
      tag: latestEval?.biomass_source_tag === 'field_quadrat_calibrated' ? 'ESTIMATED' : latestEval ? 'MODELED' : 'DEMO',
      period: sceneDateLabel,
      ref: latestEval ? `${latestEval.biomass_density_t_ha} t/ha (${latestEval.biomass_source_tag})` : 'Awaiting model run',
      icon: Leaf,
      color: 'text-[#2E7D5B]',
    },
    {
      label: 'Biomass Harvested',
      value: harvSum?.actual_harvested_t ? `${harvSum.actual_harvested_t}` : latestEval ? `${latestEval.recoverable_biomass_t}` : '—',
      unit: 't',
      tag: harvSum?.actual_harvested_t ? 'OBSERVED' : latestEval ? 'MODELED' : 'DEMO',
      period: harvSum?.plans_count ? `${harvSum.plans_count} plan(s)` : sceneDateLabel,
      ref: harvSum?.actual_harvested_t ? 'Logged field removal' : '75% removal eff.',
      icon: Tractor,
      color: 'text-emerald-700',
    },
    {
      label: 'Biogas Potential',
      value: latestEval?.biogas_yield_m3 ? `${latestEval.biogas_yield_m3}` : '—',
      unit: 'm³',
      tag: latestEval ? 'MODELED' : 'DEMO',
      period: sceneDateLabel,
      ref: latestEval?.bioenergy ? `BMP ${latestEval.bioenergy.bmp_lab_ml_ch4_g_vs} mL/g VS` : 'AD BMP model',
      icon: Flame,
      color: 'text-amber-600',
    },
    {
      label: 'Methane Yield',
      value: latestEval?.methane_content_pct ? `${latestEval.methane_content_pct}` : '61.2',
      unit: '% CH₄',
      tag: latestEval ? 'MODELED' : 'REFERENCE',
      period: 'AD Digester',
      ref: latestEval?.bioenergy ? `${latestEval.bioenergy.methane_yield_m3} m³ CH₄` : 'Literature baseline',
      icon: Wind,
      color: 'text-blue-600',
    },
    {
      label: 'Est. Vermicompost',
      value: latestEval?.vermicompost_t ? `${latestEval.vermicompost_t}` : '—',
      unit: 't',
      tag: latestEval ? 'MODELED' : 'DEMO',
      period: 'Post-AD',
      ref: 'Eisenia fetida (78% TS)',
      icon: Sprout,
      color: 'text-purple-700',
    },
    {
      label: 'Nutrient Recovery',
      value: latestEval?.nutrient_recovery_kg ? `${latestEval.nutrient_recovery_kg.total_npk}` : '—',
      unit: 'kg NPK',
      tag: latestEval ? 'MODELED' : 'DEMO',
      period: 'Compost Output',
      ref: latestEval?.nutrient_recovery_kg ? `N:${latestEval.nutrient_recovery_kg.N} P:${latestEval.nutrient_recovery_kg.P}` : 'Mass balance',
      icon: Recycle,
      color: 'text-green-700',
    },
    {
      label: 'GHG Reduction',
      value: latestEval?.ghg_reduction_tco2e ? `${latestEval.ghg_reduction_tco2e}` : '—',
      unit: 't CO₂e',
      tag: latestEval ? 'MODELED' : 'DEMO',
      period: 'LCA Net',
      ref: 'Avoided CH₄ + Bio-CNG',
      icon: Globe,
      color: 'text-teal-700',
    },
    {
      label: 'Economic Value',
      value: latestEval?.economics ? `₹${Math.round(latestEval.economics.total_revenue_inr / 1000)}k` : '—',
      unit: 'Rev.',
      tag: latestEval ? 'MODELED' : 'DEMO',
      period: 'Campaign',
      ref: latestEval?.economics ? `Net ₹${Math.round(latestEval.economics.net_operating_balance_inr / 1000)}k` : 'Bio-CNG + Compost',
      icon: IndianRupee,
      color: 'text-[#17211B]',
    },
    {
      label: 'Circularity Index',
      value: latestEval?.circularity_index_pct ? `${latestEval.circularity_index_pct}` : '—',
      unit: '%',
      tag: latestEval ? 'MODELED' : 'DEMO',
      period: 'Recovery',
      ref: 'Biomass valorization ratio',
      icon: Recycle,
      color: 'text-[#2E7D5B]',
    },
  ];

  // Prefer OBSERVED lab water samples if logged, else CPCB/NWMP REFERENCE
  const latestObservedSample = wqSamples[0] || null;
  const stations = wqRef?.stations || [];
  const sangamRef = stations[1]?.parameters || stations[0]?.parameters || {};
  const wqParams = [
    { param: 'pH', val: latestObservedSample?.ph ?? sangamRef.pH ?? '—', unit: '—' },
    { param: 'DO', val: latestObservedSample?.dissolved_oxygen_mg_l ?? sangamRef.DO_mg_l ?? '—', unit: 'mg/L' },
    { param: 'BOD', val: latestObservedSample?.bod_mg_l ?? sangamRef.BOD_mg_l ?? '—', unit: 'mg/L' },
    { param: 'COD', val: latestObservedSample?.cod_mg_l ?? sangamRef.COD_mg_l ?? '—', unit: 'mg/L' },
    { param: 'TSS', val: latestObservedSample?.tss_mg_l ?? sangamRef.TSS_mg_l ?? '—', unit: 'mg/L' },
  ];

  const stationChartData = stations.map((s: any) => ({
    name: s.station_code,
    do: s.parameters?.DO_mg_l || 0,
    bod: s.parameters?.BOD_mg_l || 0,
  }));

  const bioenergyBars = latestEval?.bioenergy
    ? [
        { name: 'CH₄ (m³)', v: latestEval.bioenergy.methane_yield_m3 },
        { name: 'Biogas (m³)', v: latestEval.bioenergy.raw_biogas_yield_m3 },
        { name: 'Bio-CNG (kg)', v: latestEval.bioenergy.upgraded_bio_cng_kg },
        { name: 'Elec (kWh/10)', v: Math.round(latestEval.bioenergy.electrical_energy_kwh / 10) },
      ]
    : [];

  const fertilizerPie = latestEval?.nutrient_recovery_kg
    ? [
        { name: 'Nitrogen (N)', value: latestEval.nutrient_recovery_kg.N, color: '#2E7D5B' },
        { name: 'Phosphorus (P)', value: latestEval.nutrient_recovery_kg.P, color: '#4B8DB8' },
        { name: 'Potassium (K)', value: latestEval.nutrient_recovery_kg.K, color: '#E4A044' },
      ]
    : [];

  const envBars = latestEval?.lca
    ? [
        { name: 'Avoided CH₄', v: latestEval.lca.avoided_decay_tco2e },
        { name: 'Fuel Displ.', v: latestEval.lca.fossil_fuel_displacement_tco2e },
        { name: 'Net GHG', v: latestEval.lca.net_ghg_reduction_tco2e },
      ]
    : [];

  const econPie = latestEval?.economics
    ? [
        { name: 'OPEX', value: latestEval.economics.total_opex_inr, color: '#D96B6B' },
        { name: 'Bio-CNG', value: latestEval.economics.bio_cng_revenue_inr, color: '#2E7D5B' },
        { name: 'Compost', value: latestEval.economics.vermicompost_revenue_inr, color: '#59A978' },
        { name: 'Extracts', value: latestEval.economics.value_added_revenue_inr || 0, color: '#4B8DB8' },
      ]
    : [];

  return (
    <div className="space-y-3.5">
      {/* Compact Operational Scientific Header Strip (Reference Image 2 Banner Style) */}
      <div className="bg-gradient-to-r from-[#0E1E29] via-[#17352B] to-[#2E7D5B] text-white rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#9AE6B4]">
            Ganga Basin • Prayagraj, Uttar Pradesh • {selectedRegion?.name || 'All Reaches'} ({selectedRegion?.area_ha ?? '—'} ha)
          </div>
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight leading-snug">
            BIORIVER — SATELLITE INTELLIGENCE & BIOCIRCULARITY COMMAND CENTER
          </h2>
          <div className="text-[11px] text-gray-200 mt-0.5">
            {latestScene
              ? `Active Sentinel-2 Scene: ${latestScene.scene_id} (${sceneDateLabel}, Cloud ${latestScene.cloud_cover?.toFixed(1)}%)`
              : 'No Sentinel-2 scene retrieved yet — search scenes in Satellite Explorer.'}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={loadSummary}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 font-bold inline-flex items-center"
          >
            <RefreshCw size={13} className={`mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <Link
            to="/app/satellite"
            className="px-3 py-1.5 rounded-lg bg-white text-[#17211B] hover:bg-[#EAF5EE] font-bold inline-flex items-center"
          >
            <Satellite size={13} className="mr-1.5 text-[#2E7D5B]" /> Satellite Explorer
          </Link>
          <Link
            to="/app/detection"
            className="px-3 py-1.5 rounded-lg bg-[#59A978] hover:bg-[#499366] text-white font-bold inline-flex items-center"
          >
            <ScanSearch size={13} className="mr-1.5" /> Detection Studio <ArrowRight size={13} className="ml-1" />
          </Link>
        </div>
      </div>

      {/* 10 Compact KPI Cards with Value, Unit, Provenance, Period & Source */}
      <div className="grid grid-cols-2 sm:grid-cols-5 xl:grid-cols-10 gap-2">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white rounded-xl border border-[#DFE8E2] p-2.5 flex flex-col justify-between shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <Icon size={14} className={k.color} />
                <ProvBadge tag={k.tag} />
              </div>
              <div>
                <div className="text-[9px] font-bold text-gray-500 uppercase leading-tight">{k.label}</div>
                <div className="text-base font-extrabold text-[#17211B] mt-0.5 leading-none">
                  {k.value} <span className="text-[10px] font-semibold text-gray-500">{k.unit}</span>
                </div>
              </div>
              <div className="mt-1.5 pt-1 border-t border-gray-100 text-[9px] text-gray-500 leading-tight truncate" title={`${k.period} • ${k.ref}`}>
                {k.period} • {k.ref}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main 3-Column Bento: Panel A (River Status) | CENTRAL GIS MAP | Panels B, C, D */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
        {/* A. Ganga River Status */}
        <div className="xl:col-span-3 bg-white rounded-xl border border-[#DFE8E2] p-3.5 flex flex-col justify-between space-y-2.5">
          <div>
            <div className="flex items-center justify-between border-b pb-2 mb-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#17211B] flex items-center">
                <Droplets size={14} className="mr-1.5 text-[#4B8DB8]" /> A. Ganga River Status
              </h3>
              <ProvBadge tag={latestObservedSample ? 'OBSERVED' : 'REFERENCE'} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] mb-2.5">
              <div className="bg-[#F6FAF7] p-2 rounded border border-[#DFE8E2]">
                <div className="text-gray-500">Stations / Reaches</div>
                <div className="font-extrabold text-[#17211B]">{stations.length} / {regions.length}</div>
              </div>
              <div className="bg-[#F6FAF7] p-2 rounded border border-[#DFE8E2]">
                <div className="text-gray-500">Weather (Open-Meteo)</div>
                <div className="font-extrabold text-[#17211B]">
                  {weather?.current?.temperature_2m != null ? `${weather.current.temperature_2m}°C` : '—'}
                </div>
              </div>
            </div>

            <table className="w-full text-[11px]">
              <thead>
                <tr className="text-gray-400 border-b">
                  <th className="text-left py-1">Param</th>
                  <th className="text-right py-1">{latestObservedSample ? 'Observed' : 'Ref. Baseline'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {wqParams.map((row) => (
                  <tr key={row.param}>
                    <td className="py-1 font-semibold">{row.param}</td>
                    <td className="text-right font-mono">{row.val} {row.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase text-gray-500 mb-1">Station DO / BOD Profile (Ref.)</div>
            <div className="h-28">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stationChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 9 }} />
                  <RechartsTooltip />
                  <Line type="monotone" dataKey="do" name="DO (mg/L)" stroke="#2E7D5B" strokeWidth={2} />
                  <Line type="monotone" dataKey="bod" name="BOD (mg/L)" stroke="#4B8DB8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* CENTRAL PROMINENT COMPONENT: Interactive Satellite GIS Map */}
        <div className="xl:col-span-6 bg-white rounded-xl border border-[#DFE8E2] p-3.5 flex flex-col space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#17211B] flex items-center">
                <Satellite size={15} className="mr-1.5 text-[#2E7D5B]" /> Satellite GIS & Water Hyacinth Detection Map
              </h3>
              <ProvBadge tag={activeRun ? 'ESTIMATED' : 'DEMO'} />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              {runs.length > 0 && (
                <select
                  aria-label="Select Detection Run"
                  value={activeRun?.id ?? ''}
                  onChange={(e) => setSelectedRunId(Number(e.target.value))}
                  className="border border-[#DFE8E2] rounded px-2 py-1 bg-[#F6FAF7] font-bold text-[#17211B]"
                >
                  {runs.map((r) => (
                    <option key={r.id} value={r.id}>
                      Run #{r.id} ({(r.provenance_json?.acquisition_date || r.created_at).slice(0, 10)})
                    </option>
                  ))}
                </select>
              )}
              {scenes.length > 0 && (
                <select
                  aria-label="Quick Select Scene"
                  defaultValue=""
                  onChange={(e) => {
                    const sc = scenes.find((s) => s.id === Number(e.target.value)) || null;
                    setSelectedScene(sc);
                  }}
                  className="border border-[#DFE8E2] rounded px-2 py-1 bg-white font-semibold max-w-[140px] truncate"
                >
                  <option value="">Scenes ({scenes.length})</option>
                  {scenes.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.acquisition_date.slice(0, 10)} ({s.cloud_cover?.toFixed(0)}%)
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { k: 'candidate_mask', label: 'Candidate Hyacinth' },
                  { k: 'water_mask', label: 'Open Water' },
                  { k: 'true_color', label: 'True Color' },
                  { k: 'false_color', label: 'False Color' },
                  { k: 'vegetation_composite', label: 'Veg Comp.' },
                  { k: 'ndvi', label: 'NDVI' },
                  { k: 'ndwi', label: 'MNDWI' },
                  { k: 'fai', label: 'FAI' },
                ] as const
              ).map((m) => (
                <button
                  key={m.k}
                  onClick={() => setOverlayMode(m.k)}
                  className={`px-2 py-1 rounded font-bold ${
                    overlayMode === m.k ? 'bg-[#2E7D5B] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <Link to="/app/changes" className="text-[#2E7D5B] font-bold hover:underline inline-flex items-center">
              <GitCompare size={11} className="mr-1" /> Compare Dates
            </Link>
          </div>

          <ScientificGISMap
            region={selectedRegion}
            patches={activeRun?.patches || []}
            stations={stations}
            groundTruthRecords={gtRecords}
            harvestingPlans={harvPlans}
            overlayPaths={activeRun?.overlay_paths_json || null}
            activeOverlayKey={overlayMode}
            onSelectPatch={setSelectedPatch}
            onCreateAOI={handleCreateAOI}
            onUploadGeoJSONAOI={handleUploadGeoJSONAOI}
            heightClass="h-[440px]"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-[#F6FAF7] p-2 rounded-lg border border-[#DFE8E2]">
              <div className="text-[9px] text-gray-500 uppercase font-bold">Candidate Extent</div>
              <div className="font-extrabold text-[#17211B]">{activeRun ? `${activeRun.candidate_hyacinth_area_ha} ha` : 'No Run'}</div>
            </div>
            <div className="bg-[#F6FAF7] p-2 rounded-lg border border-[#DFE8E2]">
              <div className="text-[9px] text-gray-500 uppercase font-bold">Patches / Open Water</div>
              <div className="font-extrabold text-[#17211B]">{activeRun ? `${activeRun.patch_count} / ${activeRun.water_area_ha} ha` : '0 / —'}</div>
            </div>
            <div className="bg-[#F6FAF7] p-2 rounded-lg border border-[#DFE8E2]">
              <div className="text-[9px] text-gray-500 uppercase font-bold">Date Change</div>
              <div className="font-extrabold text-[#17211B]">{summary?.latest_change ? `${summary.latest_change.area_diff_ha} ha` : '—'}</div>
            </div>
            <div className="bg-[#F6FAF7] p-2 rounded-lg border border-[#DFE8E2]">
              <div className="text-[9px] text-gray-500 uppercase font-bold">Validation</div>
              <div className="font-extrabold text-[#2E7D5B] truncate">{gtStatus ? `${gtStatus.confirmed} Confirmed` : 'Unvalidated'}</div>
            </div>
          </div>

          {selectedPatch && (
            <div className="p-2 rounded-lg bg-[#EAF5EE] border border-[#59A978] text-[11px] flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>{selectedPatch.patch_code}</strong> ({selectedPatch.classification_label || 'Potential Water Hyacinth'}) •{' '}
                <strong>{selectedPatch.area_ha} ha</strong> • NDVI {selectedPatch.mean_ndvi} • FAI {selectedPatch.mean_fai} •{' '}
                <strong>{selectedPatch.validation_status}</strong>
              </span>
              <Link to="/app/detection" className="text-[#2E7D5B] font-bold underline">Inspect / Validate →</Link>
            </div>
          )}
        </div>

        {/* Right Column: B. Biomass Resource + C. Harvesting & Removal + D. Contaminant Monitoring */}
        <div className="xl:col-span-3 space-y-3">
          <div className="bg-white rounded-xl border border-[#DFE8E2] p-3.5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-extrabold uppercase text-[#17211B]">B. Biomass Resource</h3>
              <ProvBadge tag={latestEval ? 'MODELED' : 'REFERENCE'} />
            </div>
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between"><span>Fresh Biomass</span><strong>{latestEval ? `${latestEval.fresh_biomass_t} t` : '—'}</strong></div>
              <div className="flex justify-between"><span>Moisture Content</span><strong>92.0 %</strong></div>
              <div className="flex justify-between"><span>Total Solids (TS)</span><strong>{latestEval ? `${latestEval.dry_solids_t} t` : '—'}</strong></div>
              <div className="flex justify-between"><span>Volatile Solids (VS)</span><strong>{latestEval ? `${latestEval.volatile_solids_t} t` : '—'}</strong></div>
              <div className="flex justify-between"><span>Standing Density</span><strong>{latestEval ? `${latestEval.biomass_density_t_ha} t/ha` : '120 t/ha (Ref)'}</strong></div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DFE8E2] p-3.5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-extrabold uppercase text-[#17211B]">C. Harvesting & Removal</h3>
              <ProvBadge tag={harvSum?.actual_harvested_t ? 'OBSERVED' : 'MODELED'} />
            </div>
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between"><span>Candidate Locations</span><strong>{latestDet?.patch_count ?? 0} patches</strong></div>
              <div className="flex justify-between"><span>Harvesting Plans</span><strong>{harvSum?.plans_count ?? 0}</strong></div>
              <div className="flex justify-between"><span>Removal Efficiency</span><strong>{latestEval?.harvesting?.removal_efficiency_percent ?? 75}%</strong></div>
              <div className="flex justify-between"><span>Labour / Diesel</span><strong>{latestEval?.harvesting ? `${latestEval.harvesting.labor_workers_per_day}/day • ${latestEval.harvesting.diesel_liters_total} L` : '—'}</strong></div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DFE8E2] p-3.5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-extrabold uppercase text-[#17211B] flex items-center">
                <ShieldAlert size={13} className="mr-1 text-red-500" /> D. Contaminant Monitoring
              </h3>
              <ProvBadge tag="REFERENCE" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="text-gray-400 border-b">
                    <th className="text-left py-0.5">Metal</th>
                    <th className="text-right py-0.5">mg/kg</th>
                    <th className="text-right py-0.5">Limit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(wqRef?.heavy_metals || []).map((m: any) => (
                    <tr key={m.element}>
                      <td className="py-0.5 font-bold">{m.element}</td>
                      <td className="text-right">{m.concentration_mg_kg_ts}</td>
                      <td className="text-right text-gray-500">{m.guideline_limit_mg_kg}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-2 text-[9px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">
              Safety: Reference literature screening only; lab AAS/ICP-MS required per batch before agricultural application.
            </div>
          </div>
        </div>
      </div>

      {/* E. Circular Bioeconomy Pathway Diagram */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#17211B] flex items-center">
            <Recycle size={15} className="mr-1.5 text-[#2E7D5B]" /> E. Circular Bioeconomy Pathway
          </h3>
          <ProvBadge tag={latestEval ? 'MODELED' : 'REFERENCE'} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#F6FAF7] border border-[#DFE8E2] space-y-1">
            <div className="text-[10px] font-bold uppercase text-[#2E7D5B]">1. Primary Biomethanation Pathway</div>
            <div className="flex flex-wrap items-center gap-1 font-semibold text-[#17211B] text-[11px]">
              <span>Ganga River</span> → <span>Detection ({activeRun ? `${activeRun.candidate_hyacinth_area_ha} ha` : '—'})</span> →{' '}
              <span>Harvesting</span> → <span>Dewatering</span> → <span>Characterization</span> → <span>Anaerobic Digestion</span> →{' '}
              <span className="text-orange-700 font-extrabold">
                {latestEval ? `${latestEval.biogas_yield_m3} m³ Biogas / ${latestEval.bio_cng_kg} kg Bio-CNG` : 'Biogas / Bio-CNG'}
              </span>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#F6FAF7] border border-[#DFE8E2] space-y-1">
            <div className="text-[10px] font-bold uppercase text-purple-700">2. Digestate & Nutrient Recovery Pathway</div>
            <div className="flex flex-wrap items-center gap-1 font-semibold text-[#17211B] text-[11px]">
              <span>Digestate ({latestEval?.circularity_json?.digestate_solids_t ?? '—'} t)</span> → <span>Vermicomposting</span> →{' '}
              <span className="text-purple-700 font-extrabold">
                {latestEval ? `${latestEval.vermicompost_t} t Vermicompost / ${latestEval.vermiwash_l} L Vermiwash` : 'Vermicompost / Vermiwash'}
              </span>{' '}
              → <span>Organic Fertilizer</span>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#F6FAF7] border border-[#DFE8E2] space-y-1">
            <div className="text-[10px] font-bold uppercase text-blue-700">3. Bioproduct Extraction Pathway</div>
            <div className="flex flex-wrap items-center gap-1 font-semibold text-[#17211B] text-[11px]">
              <span>Biomass Processing</span> →{' '}
              <span className="text-blue-700 font-extrabold">
                {latestEval?.value_added_products
                  ? `Humic (${latestEval.value_added_products.humic_acid_kg} kg), Fulvic (${latestEval.value_added_products.fulvic_acid_kg} kg), Carbon Nanodots`
                  : 'Humic Acid, Fulvic Acid, Carbon Nanodots, Soil Conditioner'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* F. Bottom 6 Analytics Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-extrabold uppercase text-[#17211B]">6. Bioenergy</span>
            <ProvBadge tag={latestEval ? 'MODELED' : 'DEMO'} />
          </div>
          {bioenergyBars.length > 0 ? (
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bioenergyBars} layout="vertical" margin={{ left: 10, right: 8 }}>
                  <XAxis type="number" tick={{ fontSize: 8 }} />
                  <YAxis dataKey="name" type="category" width={64} tick={{ fontSize: 8 }} />
                  <Bar dataKey="v" fill="#4B8DB8" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-[10px] text-gray-500 py-8 text-center">Run downstream evaluation</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#DFE8E2] p-3 text-[10px]">
          <div className="flex items-center justify-between mb-1">
            <span className="font-extrabold uppercase text-[#17211B]">7. Organic Fertilizer</span>
            <ProvBadge tag={latestEval ? 'MODELED' : 'REFERENCE'} />
          </div>
          {fertilizerPie.length > 0 ? (
            <div className="flex items-center space-x-2">
              <div className="w-20 h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={fertilizerPie} dataKey="value" innerRadius={14} outerRadius={30}>
                      {fertilizerPie.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 flex-1">
                <div>N: <strong>{latestEval.nutrient_recovery_kg.N} kg</strong></div>
                <div>P: <strong>{latestEval.nutrient_recovery_kg.P} kg</strong></div>
                <div>K: <strong>{latestEval.nutrient_recovery_kg.K} kg</strong></div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 py-8 text-center">Run downstream evaluation</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#DFE8E2] p-3 text-[10px] space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-extrabold uppercase text-[#17211B]">8. Vermicomposting</span>
            <ProvBadge tag={latestEval ? 'MODELED' : 'REFERENCE'} />
          </div>
          <div className="flex justify-between pt-1"><span>Species</span><em>Eisenia fetida</em></div>
          <div className="flex justify-between"><span>Vermicompost</span><strong>{latestEval ? `${latestEval.vermicompost_t} t` : '—'}</strong></div>
          <div className="flex justify-between"><span>Vermiwash</span><strong>{latestEval ? `${latestEval.vermiwash_l} L` : '—'}</strong></div>
          <div className="flex justify-between"><span>Conversion</span><strong>78% TS (Ref)</strong></div>
        </div>

        <div className="bg-white rounded-xl border border-[#DFE8E2] p-3 text-[10px] space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-extrabold uppercase text-[#17211B] flex items-center">
              <FlaskConical size={11} className="mr-1 text-purple-600" /> 9. Value-Added
            </span>
            <ProvBadge tag={latestEval ? 'MODELED' : 'DEMO'} />
          </div>
          <div className="flex justify-between pt-1"><span>Humic Acid</span><strong>{latestEval?.value_added_products?.humic_acid_kg ?? '—'} kg</strong></div>
          <div className="flex justify-between"><span>Fulvic Acid</span><strong>{latestEval?.value_added_products?.fulvic_acid_kg ?? '—'} kg</strong></div>
          <div className="flex justify-between"><span>Carbon Nanodots</span><strong>{latestEval?.value_added_products?.carbon_nanodots_kg ?? '—'} kg</strong></div>
          <div className="flex justify-between"><span>Soil Cond.</span><strong>{latestEval?.value_added_products?.soil_conditioner_t ?? '—'} t</strong></div>
        </div>

        <div className="bg-white rounded-xl border border-[#DFE8E2] p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-extrabold uppercase text-[#17211B]">10. Env. Impact</span>
            <ProvBadge tag={latestEval ? 'MODELED' : 'DEMO'} />
          </div>
          {envBars.length > 0 ? (
            <div className="h-28">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={envBars} layout="vertical" margin={{ left: 10, right: 8 }}>
                  <XAxis type="number" tick={{ fontSize: 8 }} />
                  <YAxis dataKey="name" type="category" width={58} tick={{ fontSize: 8 }} />
                  <Bar dataKey="v" fill="#2E7D5B" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-[10px] text-gray-500 py-8 text-center">Run downstream evaluation</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#DFE8E2] p-3 text-[10px]">
          <div className="flex items-center justify-between mb-1">
            <span className="font-extrabold uppercase text-[#17211B]">11. Economics</span>
            <ProvBadge tag={latestEval ? 'MODELED' : 'DEMO'} />
          </div>
          {econPie.length > 0 ? (
            <div className="flex items-center space-x-2">
              <div className="w-20 h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={econPie} dataKey="value" innerRadius={14} outerRadius={30}>
                      {econPie.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 flex-1">
                <div>Net: <strong className="text-[#2E7D5B]">₹{Number(latestEval.economics.net_operating_balance_inr).toLocaleString('en-IN')}</strong></div>
                <div>BCR: <strong>{latestEval.economics.benefit_cost_ratio}</strong></div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 py-8 text-center">Run downstream evaluation</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntelligenceDashboard;
