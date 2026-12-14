import React, { useEffect, useState } from 'react';
import {
  Leaf,
  Tractor,
  Flame,
  Recycle,
  Sprout,
  FlaskConical,
  Globe,
  IndianRupee,
  Calculator,
  AlertCircle,
  ArrowRight,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';

const EvaluationHeader: React.FC<{
  title: string;
  subtitle: string;
}> = ({ title, subtitle }) => {
  const { selectedRun, latestEval, refreshEvaluations, selectedRegionId } = useWorkspace();
  const [basisMode, setBasisMode] = useState<'all_candidates' | 'confirmed_only'>('all_candidates');
  const [coverageFrac, setCoverageFrac] = useState(1.0);
  const [moisture, setMoisture] = useState(92.0);
  const [bmp, setBmp] = useState(312.0);
  const [bmpMode, setBmpMode] = useState<'literature_reference' | 'laboratory_measured'>('literature_reference');
  const [eff, setEff] = useState(75.0);
  const [harvesters, setHarvesters] = useState(2);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEvaluate = async () => {
    if (!selectedRun) {
      setError('Run a Sentinel-2 detection first in Detection Studio.');
      return;
    }
    setRunning(true);
    setError(null);
    try {
      await api.downstream.evaluate({
        detection_run_id: selectedRun.id,
        basis_mode: basisMode,
        coverage_fraction: coverageFrac,
        moisture_percent: moisture,
        bmp_ml_ch4_per_g_vs: bmp,
        bmp_source_mode: bmpMode,
        removal_efficiency_percent: eff,
        harvesters_count: harvesters,
      });
      await refreshEvaluations(selectedRegionId ?? undefined);
    } catch (err: any) {
      setError(err?.message || 'Downstream model evaluation failed.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-extrabold text-[#17211B]">{title}</h2>
        <p className="text-sm text-[#68756D]">{subtitle}</p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center">
          <AlertCircle size={15} className="mr-2" /> {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#DFE8E2] p-4 grid grid-cols-2 md:grid-cols-8 gap-3 items-end text-xs">
        <div>
          <label className="block font-bold text-gray-600 mb-1">Spatial Basis</label>
          <select
            value={basisMode}
            onChange={(e) => setBasisMode(e.target.value as any)}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2 bg-[#F6FAF7]"
          >
            <option value="all_candidates">Non-Rejected</option>
            <option value="confirmed_only">Confirmed Only</option>
          </select>
        </div>
        <div>
          <label className="block font-bold text-gray-600 mb-1">Coverage Frac.</label>
          <input
            type="number"
            step="0.05"
            min="0.1"
            max="1"
            value={coverageFrac}
            onChange={(e) => setCoverageFrac(Number(e.target.value))}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2"
          />
        </div>
        <div>
          <label className="block font-bold text-gray-600 mb-1">Moisture (%)</label>
          <input
            type="number"
            step="0.5"
            value={moisture}
            onChange={(e) => setMoisture(Number(e.target.value))}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2"
          />
        </div>
        <div>
          <label className="block font-bold text-gray-600 mb-1">BMP (mL/g VS)</label>
          <input
            type="number"
            step="5"
            value={bmp}
            onChange={(e) => setBmp(Number(e.target.value))}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2"
          />
        </div>
        <div>
          <label className="block font-bold text-gray-600 mb-1">BMP Source</label>
          <select
            value={bmpMode}
            onChange={(e) => setBmpMode(e.target.value as any)}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2 bg-[#F6FAF7]"
          >
            <option value="literature_reference">Literature Ref.</option>
            <option value="laboratory_measured">Lab Measured</option>
          </select>
        </div>
        <div>
          <label className="block font-bold text-gray-600 mb-1">Removal (%)</label>
          <input
            type="number"
            step="5"
            value={eff}
            onChange={(e) => setEff(Number(e.target.value))}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2"
          />
        </div>
        <div>
          <label className="block font-bold text-gray-600 mb-1">Harvesters</label>
          <input
            type="number"
            min={1}
            max={20}
            value={harvesters}
            onChange={(e) => setHarvesters(Number(e.target.value))}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2"
          />
        </div>
        <button
          onClick={handleEvaluate}
          disabled={running || !selectedRun}
          className="bg-[#2E7D5B] hover:bg-[#236348] disabled:opacity-50 text-white py-2 px-3 rounded-lg font-bold inline-flex items-center justify-center"
        >
          <Calculator size={14} className="mr-1.5" />
          {running ? 'Running...' : selectedRun ? `Run (Run #${selectedRun.id})` : 'No Run'}
        </button>
      </div>

      {latestEval && (
        <div className="bg-[#EAF5EE] border border-[#59A978]/40 rounded-xl px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 text-[#17211B]">
          <span>
            Evaluation <strong>#{latestEval.id}</strong> • Area: <strong>{latestEval.effective_area_ha} ha</strong> •
            Density: <strong>{latestEval.biomass_density_t_ha} t/ha</strong> •{' '}
            {latestEval.uncertainty_json?.validation_caveat}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-white font-bold uppercase text-[10px] text-[#2E7D5B]">
            {latestEval.biomass_source_tag}
          </span>
        </div>
      )}
    </div>
  );
};

export const BiomassAssessmentPage: React.FC = () => {
  const { latestEval } = useWorkspace();
  return (
    <div className="space-y-6">
      <EvaluationHeader
        title="Biomass Estimation"
        subtitle="Fresh biomass = Area × Coverage × Density, Total Solids (TS), Volatile Solids (VS), and uncertainty bounds."
      />
      {!latestEval ? (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-8 text-center text-sm text-gray-500">
          Click “Run” above on a Detection Run to calculate spatially linked biomass yields.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="premium-card">
            <Leaf size={20} className="text-[#2E7D5B] mb-2" />
            <div className="text-xs font-bold uppercase text-gray-500">Standing Fresh Biomass</div>
            <div className="text-2xl font-extrabold mt-1">{latestEval.fresh_biomass_t} t</div>
            <div className="text-[11px] text-gray-500 mt-1">Source: {latestEval.biomass_source_tag}</div>
          </div>
          <div className="premium-card">
            <div className="text-xs font-bold uppercase text-gray-500">Recoverable Fresh Biomass</div>
            <div className="text-2xl font-extrabold mt-1">
              {latestEval.harvesting_json.recoverable_fresh_biomass_t} t
            </div>
            <div className="text-[11px] text-gray-500 mt-1">
              Uncertainty: {latestEval.uncertainty_json.recoverable_fresh_biomass_range_t?.join(' – ')} t
            </div>
          </div>
          <div className="premium-card">
            <div className="text-xs font-bold uppercase text-gray-500">Dry Solids (TS)</div>
            <div className="text-2xl font-extrabold mt-1">{latestEval.dry_solids_t} t</div>
          </div>
          <div className="premium-card">
            <div className="text-xs font-bold uppercase text-gray-500">Volatile Solids (VS)</div>
            <div className="text-2xl font-extrabold mt-1">{latestEval.volatile_solids_t} t</div>
          </div>
        </div>
      )}
    </div>
  );
};

export const HarvestingPage: React.FC = () => {
  const { selectedRegionId, selectedRun, latestEval } = useWorkspace();
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPatchIds, setSelectedPatchIds] = useState<number[]>([]);
  const [planName, setPlanName] = useState('');
  const [safetyStatus, setSafetyStatus] = useState<'pending_field_check' | 'cleared' | 'restricted'>('pending_field_check');
  const [accessNotes, setAccessNotes] = useState('');
  const [actualLog, setActualLog] = useState<Record<number, string>>({});

  const loadPlans = async () => {
    if (!selectedRegionId) return;
    const list = await api.harvesting.listPlans(selectedRegionId);
    setPlans(list);
  };

  useEffect(() => {
    loadPlans().catch(() => {});
  }, [selectedRegionId]);

  const selectedPatches = (selectedRun?.patches || []).filter((p) => selectedPatchIds.includes(p.id));
  const estAreaHa = Number(selectedPatches.reduce((s, p) => s + p.area_ha, 0).toFixed(4));
  const density = latestEval?.biomass_density_t_ha || 120.0;
  const estRecT = Number((estAreaHa * density * 0.75).toFixed(2));

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRegionId || selectedPatches.length === 0) return;
    await api.harvesting.createPlan({
      region_id: selectedRegionId,
      detection_run_id: selectedRun?.id,
      plan_name: planName.trim() || `Harvesting Plan (${selectedPatches.length} patches)`,
      target_patch_ids: selectedPatchIds,
      estimated_area_ha: estAreaHa,
      estimated_recoverable_t: estRecT,
      priority_level: 'High',
      equipment_assigned: '2 Mechanical Harvesters',
      labor_assigned: 16,
      removal_efficiency_pct: 75.0,
      access_notes: accessNotes,
      safety_status: safetyStatus,
      status: 'planned',
    });
    setPlanName('');
    setSelectedPatchIds([]);
    setAccessNotes('');
    await loadPlans();
  };

  const handleRecordActual = async (planId: number) => {
    const val = Number(actualLog[planId]);
    if (!Number.isFinite(val) || val < 0) return;
    await api.harvesting.updatePlan(planId, { actual_harvested_t: val, status: 'completed' });
    await loadPlans();
  };

  return (
    <div className="space-y-6">
      <EvaluationHeader
        title="Harvesting Management"
        subtitle="Select GIS candidate patches, verify access/safety clearance, schedule fleet operations, and track actual vs. estimated tonnage."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleCreatePlan} className="lg:col-span-5 bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3 text-xs">
          <h3 className="font-bold text-sm text-[#17211B] flex items-center border-b pb-2">
            <Tractor size={16} className="mr-2 text-[#2E7D5B]" /> Create Harvesting Plan from Candidate Patches
          </h3>

          <div>
            <label className="block font-bold text-gray-600 mb-1">Plan Name</label>
            <input
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="Sangam Bank Mechanical Clearing"
              className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-600 mb-1">
              Select Target Patches ({selectedPatches.length} selected • {estAreaHa} ha • Est. {estRecT} t)
            </label>
            <div className="max-h-36 overflow-y-auto border border-[#DFE8E2] rounded-lg p-2 space-y-1 bg-[#F6FAF7]">
              {(selectedRun?.patches || []).length === 0 ? (
                <div className="text-gray-500">No candidate patches in active detection run.</div>
              ) : (
                selectedRun!.patches.map((p) => (
                  <label key={p.id} className="flex items-center justify-between cursor-pointer py-0.5">
                    <span className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedPatchIds.includes(p.id)}
                        onChange={(e) =>
                          setSelectedPatchIds((prev) =>
                            e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id)
                          )
                        }
                        className="accent-[#2E7D5B]"
                      />
                      <span className="font-bold">{p.patch_code}</span>
                      <span>({p.area_ha} ha)</span>
                    </span>
                    <span className="text-[10px] text-gray-500">{p.validation_status}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-600 mb-1">Access & Safety Clearance</label>
            <select
              value={safetyStatus}
              onChange={(e) => setSafetyStatus(e.target.value as any)}
              className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2 bg-[#F6FAF7]"
            >
              <option value="pending_field_check">Pending Field Access Check</option>
              <option value="cleared">Cleared for Harvester Access</option>
              <option value="restricted">Restricted (Current / Ecological Zone)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-gray-600 mb-1">Access / Environmental Notes</label>
            <textarea
              rows={2}
              value={accessNotes}
              onChange={(e) => setAccessNotes(e.target.value)}
              placeholder="Ghat ramp access, depth, mooring..."
              className="w-full border border-[#DFE8E2] rounded-lg p-2"
            />
          </div>

          <button
            disabled={selectedPatches.length === 0}
            type="submit"
            className="w-full bg-[#2E7D5B] hover:bg-[#236348] disabled:opacity-50 text-white py-2.5 rounded-lg font-bold flex items-center justify-center"
          >
            <Plus size={15} className="mr-1.5" /> Save Harvesting Plan
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#17211B] border-b pb-2">
            Active & Completed Harvesting Plans ({plans.length})
          </h3>
          {plans.length === 0 ? (
            <p className="text-xs text-gray-500 py-8 text-center">No harvesting plans created for this region yet.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {plans.map((pl) => (
                <div key={pl.id} className="p-3.5 rounded-xl bg-[#F6FAF7] border border-[#DFE8E2] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-[#17211B]">{pl.plan_name}</div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded bg-white border font-semibold">{pl.safety_status}</span>
                      <span className="px-2 py-0.5 rounded bg-[#EAF5EE] text-[#2E7D5B] font-bold uppercase">{pl.status}</span>
                    </div>
                  </div>
                  <div className="text-gray-600">
                    Area: <strong>{pl.estimated_area_ha} ha</strong> • Est. Recoverable: <strong>{pl.estimated_recoverable_t} t</strong> •
                    Actual Harvested: <strong>{pl.actual_harvested_t != null ? `${pl.actual_harvested_t} t` : 'Not logged'}</strong>
                  </div>
                  <div className="flex items-center space-x-2 pt-1">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="Actual t harvested"
                      value={actualLog[pl.id] || ''}
                      onChange={(e) => setActualLog((prev) => ({ ...prev, [pl.id]: e.target.value }))}
                      className="border border-[#DFE8E2] rounded px-2 py-1 w-36 bg-white"
                    />
                    <button
                      onClick={() => handleRecordActual(pl.id)}
                      className="px-3 py-1 rounded bg-[#17211B] text-white font-bold inline-flex items-center"
                    >
                      <CheckCircle2 size={12} className="mr-1" /> Log Actual
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const BioenergyPage: React.FC = () => {
  const { latestEval } = useWorkspace();
  const b = latestEval?.bioenergy_json;
  const chartData = b
    ? [
        { metric: 'CH₄ (m³)', value: b.methane_yield_m3 },
        { metric: 'Raw Biogas (m³)', value: b.raw_biogas_yield_m3 },
        { metric: 'Bio-CNG (kg)', value: b.upgraded_bio_cng_kg },
        { metric: 'Elec. (kWh)', value: b.electrical_energy_kwh },
      ]
    : [];

  return (
    <div className="space-y-6">
      <EvaluationHeader
        title="Bioenergy & Anaerobic Digestion"
        subtitle="BMP modeling, raw biogas, methane fraction, Bio-CNG upgrading, and CHP electricity estimates."
      />
      {b ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="premium-card">
              <Flame size={20} className="text-orange-600 mb-2" />
              <div className="text-xs font-bold uppercase text-gray-500">Raw Biogas Yield</div>
              <div className="text-2xl font-extrabold mt-1">{b.raw_biogas_yield_m3} m³</div>
              <div className="text-[11px] text-gray-500 mt-1">
                CH₄: {b.methane_content_percent}% • BMP: {b.bmp_lab_ml_ch4_g_vs} mL/g VS ({b.bmp_source_mode})
              </div>
            </div>
            <div className="premium-card">
              <div className="text-xs font-bold uppercase text-gray-500">Upgraded Bio-CNG</div>
              <div className="text-2xl font-extrabold mt-1">{b.upgraded_bio_cng_kg} kg</div>
            </div>
            <div className="premium-card">
              <div className="text-xs font-bold uppercase text-gray-500">Thermal Energy</div>
              <div className="text-2xl font-extrabold mt-1">{b.thermal_energy_kwh} kWh</div>
            </div>
            <div className="premium-card">
              <div className="text-xs font-bold uppercase text-gray-500">Electrical Equivalent</div>
              <div className="text-2xl font-extrabold mt-1">{b.electrical_energy_kwh} kWh</div>
              <div className="text-[11px] text-gray-500 mt-1">{b.data_classification}</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#4B8DB8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-8 text-center text-sm text-gray-500">
          Run the downstream evaluator above to model anaerobic digestion yields.
        </div>
      )}
    </div>
  );
};

export const FertilizerVermicompostPage: React.FC = () => {
  const { latestEval } = useWorkspace();
  const c = latestEval?.circularity_json;
  return (
    <div className="space-y-6">
      <EvaluationHeader
        title="Fertilizer & Vermicompost"
        subtitle="Digestate dewatering, Eisenia fetida vermicomposting, vermiwash, organic carbon, and NPK nutrient recovery."
      />
      {c ? (
        <>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
            <strong>Safety Rule:</strong> {c.fertilizer_safety_caveat}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="premium-card">
              <Sprout size={20} className="text-purple-700 mb-2" />
              <div className="text-xs font-bold uppercase text-gray-500">Digestate Solids</div>
              <div className="text-2xl font-extrabold mt-1">{c.digestate_solids_t} t</div>
            </div>
            <div className="premium-card">
              <div className="text-xs font-bold uppercase text-gray-500">Vermicompost Output</div>
              <div className="text-2xl font-extrabold mt-1">{c.vermicompost_output_t} t</div>
            </div>
            <div className="premium-card">
              <div className="text-xs font-bold uppercase text-gray-500">Vermiwash Output</div>
              <div className="text-2xl font-extrabold mt-1">{c.vermiwash_output_l} L</div>
            </div>
            <div className="premium-card">
              <div className="text-xs font-bold uppercase text-gray-500">Organic Carbon</div>
              <div className="text-2xl font-extrabold mt-1">{c.organic_carbon_t} t</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="premium-card"><div className="text-xs font-bold uppercase text-gray-500">Nitrogen (N)</div><div className="text-2xl font-extrabold mt-1">{c.nutrient_recovery_kg?.N} kg</div></div>
            <div className="premium-card"><div className="text-xs font-bold uppercase text-gray-500">Phosphorus (P)</div><div className="text-2xl font-extrabold mt-1">{c.nutrient_recovery_kg?.P} kg</div></div>
            <div className="premium-card"><div className="text-xs font-bold uppercase text-gray-500">Potassium (K)</div><div className="text-2xl font-extrabold mt-1">{c.nutrient_recovery_kg?.K} kg</div></div>
            <div className="premium-card"><div className="text-xs font-bold uppercase text-gray-500">Total NPK</div><div className="text-2xl font-extrabold text-[#2E7D5B] mt-1">{c.nutrient_recovery_kg?.total_npk} kg</div></div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-8 text-center text-sm text-gray-500">
          Run the downstream evaluator above to calculate digestate and vermicompost nutrient yields.
        </div>
      )}
    </div>
  );
};

export const ValueAddedProductsPage: React.FC = () => {
  const { latestEval } = useWorkspace();
  const v = latestEval?.circularity_json?.value_added_products;
  return (
    <div className="space-y-6">
      <EvaluationHeader
        title="Value-Added Products"
        subtitle="Modeled bioproduct extraction pathways: Humic Acid, Fulvic Acid, Vermiwash, Carbon Nanodots, and Soil Conditioner."
      />
      {v ? (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { name: 'Vermiwash', val: `${v.vermiwash_l} L`, tag: 'MODELED' },
            { name: 'Humic Acid', val: `${v.humic_acid_kg} kg`, tag: 'MODELED' },
            { name: 'Fulvic Acid', val: `${v.fulvic_acid_kg} kg`, tag: 'MODELED' },
            { name: 'Carbon Nanodots', val: `${v.carbon_nanodots_kg} kg`, tag: 'MODELED' },
            { name: 'Soil Conditioner', val: `${v.soil_conditioner_t} t`, tag: 'MODELED' },
          ].map((item) => (
            <div key={item.name} className="premium-card text-center">
              <FlaskConical size={24} className="mx-auto text-[#2E7D5B] mb-2" />
              <div className="font-bold text-sm text-[#17211B]">{item.name}</div>
              <div className="text-2xl font-extrabold text-[#2E7D5B] mt-1">{item.val}</div>
              <span className="inline-block mt-2 text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                {item.tag}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-8 text-center text-sm text-gray-500">
          Run the downstream evaluator above to compute value-added product extraction yields.
        </div>
      )}
    </div>
  );
};

export const CircularityPage: React.FC = () => {
  const { latestEval } = useWorkspace();
  const c = latestEval?.circularity_json;
  const stages = [
    { label: 'Harvest', detail: latestEval ? `${latestEval.harvesting_json.recoverable_fresh_biomass_t} t fresh` : '—' },
    { label: 'Dewater', detail: c ? `${c.dewatered_cake_t} t cake` : '—' },
    { label: 'Digest', detail: latestEval ? `${latestEval.bioenergy_json.raw_biogas_yield_m3} m³ biogas` : '—' },
    { label: 'Vermicompost', detail: c ? `${c.vermicompost_output_t} t compost` : '—' },
    { label: 'NPK Recovery', detail: c ? `${c.nutrient_recovery_kg?.total_npk} kg NPK` : '—' },
  ];

  return (
    <div className="space-y-6">
      <EvaluationHeader
        title="Circular Bioeconomy Pathways"
        subtitle="Complete transformation pathway from harvested biomass to energy, organic fertilizer, and value-added extracts."
      />
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {stages.map((st, idx) => (
            <React.Fragment key={st.label}>
              <div className="flex-1 min-w-[140px] bg-[#F6FAF7] border border-[#DFE8E2] rounded-xl p-4 text-center">
                <Recycle size={20} className="mx-auto text-[#2E7D5B] mb-1.5" />
                <div className="font-bold text-sm text-[#17211B]">{st.label}</div>
                <div className="text-xs font-extrabold text-[#2E7D5B] mt-1">{st.detail}</div>
              </div>
              {idx < stages.length - 1 && <ArrowRight size={18} className="text-gray-400 hidden md:block" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export const EnvironmentalImpactPage: React.FC = () => {
  const { latestEval } = useWorkspace();
  const lca = latestEval?.lca_json;
  return (
    <div className="space-y-6">
      <EvaluationHeader
        title="Environmental Impact & LCA"
        subtitle="Avoided open-water methane decay, fossil fuel displacement, and harvesting diesel emissions."
      />
      {lca ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="premium-card">
            <Globe size={20} className="text-[#2E7D5B] mb-2" />
            <div className="text-xs font-bold uppercase text-gray-500">Net GHG Reduction</div>
            <div className="text-2xl font-extrabold text-[#2E7D5B] mt-1">{lca.net_ghg_reduction_tco2e} t CO₂e</div>
          </div>
          <div className="premium-card">
            <div className="text-xs font-bold uppercase text-gray-500">Avoided Decay CH₄</div>
            <div className="text-2xl font-extrabold mt-1">{lca.avoided_decay_tco2e} t CO₂e</div>
          </div>
          <div className="premium-card">
            <div className="text-xs font-bold uppercase text-gray-500">Fuel Displacement</div>
            <div className="text-2xl font-extrabold mt-1">{lca.fossil_fuel_displacement_tco2e} t CO₂e</div>
          </div>
          <div className="premium-card">
            <div className="text-xs font-bold uppercase text-gray-500">Harvester Diesel Emissions</div>
            <div className="text-2xl font-extrabold text-red-600 mt-1">-{lca.harvest_diesel_emissions_tco2e} t CO₂e</div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-8 text-center text-sm text-gray-500">
          Run the downstream evaluator above to compute Life-Cycle Assessment (LCA) metrics.
        </div>
      )}
    </div>
  );
};

export const EconomicsPage: React.FC = () => {
  const { latestEval } = useWorkspace();
  const econ = latestEval?.economics_json;
  const COLORS = ['#D96B6B', '#E4A044', '#2E7D5B', '#59A978', '#4B8DB8'];
  const pieData = econ
    ? [
        { name: 'Collection & Transport', value: econ.collection_transport_cost_inr },
        { name: 'AD & Processing OPEX', value: econ.processing_opex_inr },
        { name: 'Bio-CNG Revenue', value: econ.bio_cng_revenue_inr },
        { name: 'Vermicompost Revenue', value: econ.vermicompost_revenue_inr },
        { name: 'Value-Added Extracts', value: econ.value_added_revenue_inr || 0 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <EvaluationHeader
        title="Economic Analysis"
        subtitle="Modeled operating expenditure vs. Bio-CNG, vermicompost, and extract revenues (INR)."
      />
      {econ ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-[#DFE8E2] p-5 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={105} paddingAngle={2}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => `₹${Number(val).toLocaleString('en-IN')}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="premium-card flex flex-col justify-center space-y-3">
            <IndianRupee size={28} className="text-[#2E7D5B]" />
            <div className="text-xs font-bold uppercase text-gray-500">Net Operating Balance</div>
            <div className="text-3xl font-extrabold text-[#17211B]">
              ₹{Number(econ.net_operating_balance_inr).toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-[#68756D]">
              OPEX: ₹{Number(econ.total_opex_inr).toLocaleString('en-IN')} • Revenue: ₹
              {Number(econ.total_revenue_inr).toLocaleString('en-IN')} • BCR: <strong>{econ.benefit_cost_ratio}</strong>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-8 text-center text-sm text-gray-500">
          Run the downstream evaluator above to model cost-benefit economics.
        </div>
      )}
    </div>
  );
};
