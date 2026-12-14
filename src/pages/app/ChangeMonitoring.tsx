import React, { useEffect, useState } from 'react';
import { GitCompare, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import type { ChangeAnalysis } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import ScientificGISMap from '../../components/map/ScientificGISMap';

export const ChangeMonitoring: React.FC = () => {
  const { selectedRegion, selectedRegionId, runs } = useWorkspace();
  const [baselineId, setBaselineId] = useState<number | ''>('');
  const [targetId, setTargetId] = useState<number | ''>('');
  const [period, setPeriod] = useState<'two_date' | 'monthly' | 'seasonal' | 'annual'>('two_date');
  const [history, setHistory] = useState<ChangeAnalysis[]>([]);
  const [activeChange, setActiveChange] = useState<ChangeAnalysis | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (runs.length >= 2) {
      setTargetId(runs[0].id);
      const targetDate = (runs[0].provenance_json?.acquisition_date || runs[0].created_at).slice(0, 10);
      const diffDateRun = runs.find(
        (r, i) => i > 0 && (r.provenance_json?.acquisition_date || r.created_at).slice(0, 10) !== targetDate
      );
      setBaselineId((diffDateRun || runs[1]).id);
    } else if (runs.length === 1) {
      setTargetId(runs[0].id);
    }
  }, [runs]);

  const loadHistory = async () => {
    if (!selectedRegionId) return;
    const list = await api.changes.list(selectedRegionId);
    setHistory(list);
    if (list.length > 0) setActiveChange(list[0]);
  };

  useEffect(() => {
    loadHistory().catch(() => {});
  }, [selectedRegionId]);

  const handleCompare = async () => {
    if (!selectedRegionId || !baselineId || !targetId) return;
    setRunning(true);
    setError(null);
    try {
      const res = await api.changes.compare({
        region_id: selectedRegionId,
        baseline_run_id: Number(baselineId),
        target_run_id: Number(targetId),
        comparison_period: period,
      });
      setActiveChange(res);
      await loadHistory();
    } catch (err: any) {
      setError(err?.message || 'Change comparison failed.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#17211B]">Change Monitoring</h2>
        <p className="text-sm text-[#68756D]">
          Spatially compare candidate hyacinth detections across two acquisition dates to identify New, Persistent, and Disappeared patches.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center">
          <AlertCircle size={16} className="mr-2" /> {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Baseline Run (Earlier)</label>
          <select
            value={baselineId}
            onChange={(e) => setBaselineId(Number(e.target.value))}
            className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2 text-xs bg-[#F6FAF7]"
          >
            <option value="">-- Select baseline run --</option>
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                Run #{r.id} • {(r.provenance_json?.acquisition_date || r.created_at).slice(0, 10)} ({r.candidate_hyacinth_area_ha} ha)
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-center pb-2 text-gray-400">
          <ArrowRight size={20} />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Target Run (Later)</label>
          <select
            value={targetId}
            onChange={(e) => setTargetId(Number(e.target.value))}
            className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2 text-xs bg-[#F6FAF7]"
          >
            <option value="">-- Select target run --</option>
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                Run #{r.id} • {(r.provenance_json?.acquisition_date || r.created_at).slice(0, 10)} ({r.candidate_hyacinth_area_ha} ha)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Comparison Scope</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as any)}
            className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2 text-xs bg-[#F6FAF7]"
          >
            <option value="two_date">Two-Date Comparison</option>
            <option value="monthly">Monthly Observation</option>
            <option value="seasonal">Seasonal Observation</option>
            <option value="annual">Annual Observation</option>
          </select>
        </div>

        <button
          onClick={handleCompare}
          disabled={running || !baselineId || !targetId}
          className="bg-[#2E7D5B] hover:bg-[#236348] disabled:opacity-60 text-white py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center"
        >
          <GitCompare size={15} className="mr-1.5" />
          {running ? 'Computing Diff...' : 'Compare Dates'}
        </button>
      </div>

      {activeChange && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <div className="premium-card p-4">
              <div className="text-[10px] font-bold uppercase text-gray-500">Baseline Area</div>
              <div className="text-xl font-extrabold text-[#17211B] mt-1">{activeChange.baseline_area_ha} ha</div>
              <div className="text-[10px] text-gray-500 mt-1">{activeChange.baseline_date.slice(0, 10)}</div>
            </div>
            <div className="premium-card p-4">
              <div className="text-[10px] font-bold uppercase text-gray-500">Current Area</div>
              <div className="text-xl font-extrabold text-[#17211B] mt-1">{activeChange.target_area_ha} ha</div>
              <div className="text-[10px] text-gray-500 mt-1">{activeChange.target_date.slice(0, 10)}</div>
            </div>
            <div className="premium-card p-4">
              <div className="text-[10px] font-bold uppercase text-gray-500">Net Change</div>
              <div className={`text-xl font-extrabold mt-1 ${activeChange.area_diff_ha >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {activeChange.area_diff_ha >= 0 ? '+' : ''}
                {activeChange.area_diff_ha} ha
              </div>
              <div className="text-[10px] text-gray-500 mt-1">
                {activeChange.percent_change !== null ? `${activeChange.percent_change}%` : '—'}
              </div>
            </div>
            <div className="premium-card p-4">
              <div className="text-[10px] font-bold uppercase text-red-600">New Patches</div>
              <div className="text-xl font-extrabold text-red-600 mt-1">{activeChange.new_patches_count}</div>
              <div className="text-[10px] text-gray-500 mt-1">{activeChange.new_area_ha} ha</div>
            </div>
            <div className="premium-card p-4">
              <div className="text-[10px] font-bold uppercase text-green-700">Persistent</div>
              <div className="text-xl font-extrabold text-green-700 mt-1">{activeChange.persistent_patches_count}</div>
              <div className="text-[10px] text-gray-500 mt-1">{activeChange.persistent_area_ha} ha</div>
            </div>
            <div className="premium-card p-4">
              <div className="text-[10px] font-bold uppercase text-blue-600">Disappeared</div>
              <div className="text-xl font-extrabold text-blue-600 mt-1">{activeChange.disappeared_patches_count}</div>
              <div className="text-[10px] text-gray-500 mt-1">{activeChange.disappeared_area_ha} ha</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between text-xs">
              <span className="font-bold text-[#17211B]">
                Spatial Change Map (Red = New • Green = Persistent • Blue = Disappeared)
              </span>
              <span className="text-gray-500">
                Algorithms: {activeChange.diff_geojson?.properties?.baseline?.algorithm_version} →{' '}
                {activeChange.diff_geojson?.properties?.target?.algorithm_version}
              </span>
            </div>
            <ScientificGISMap
              region={selectedRegion}
              changeGeoJSON={activeChange.diff_geojson}
              heightClass="h-[460px]"
            />
          </div>
        </>
      )}

      {history.length > 0 && (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-4">
          <h3 className="font-bold text-sm text-[#17211B] mb-3">Saved Change Comparisons ({history.length})</h3>
          <div className="flex flex-wrap gap-2">
            {history.map((h) => (
              <button
                key={h.id}
                onClick={() => setActiveChange(h)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                  activeChange?.id === h.id
                    ? 'bg-[#EAF5EE] border-[#2E7D5B] text-[#2E7D5B]'
                    : 'bg-gray-50 border-gray-200 text-gray-700'
                }`}
              >
                #{h.id}: {h.baseline_date.slice(0, 10)} → {h.target_date.slice(0, 10)} ({h.area_diff_ha >= 0 ? '+' : ''}
                {h.area_diff_ha} ha)
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChangeMonitoring;
