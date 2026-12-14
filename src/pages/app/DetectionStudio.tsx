import React, { useEffect, useState } from 'react';
import {
  ScanSearch,
  Play,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Loader2,
} from 'lucide-react';
import { api, getStoredToken, resolveStorageUrl } from '../../services/api';
import { IS_DEMO_MODE } from '../../services/demoMode';
import { getDemoPatchesCsv } from '../../services/demoApi';
import type {
  AnalysisJob,
  CandidatePatch,
  DetectionRun,
  SatelliteScene,
} from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import ScientificGISMap from '../../components/map/ScientificGISMap';

export const DetectionStudio: React.FC = () => {
  const {
    selectedRegion,
    selectedRegionId,
    selectedScene,
    setSelectedScene,
    runs,
    selectedRun,
    setSelectedRunId,
    refreshRuns,
  } = useWorkspace();

  const [scenes, setScenes] = useState<SatelliteScene[]>([]);
  const [targetClass, setTargetClass] = useState<'water_hyacinth' | 'floating_vegetation' | 'open_water' | 'shoreline_sediment'>('water_hyacinth');
  const [params, setParams] = useState({
    ndwi_water_threshold: 0.0,
    mndwi_water_threshold: 0.0,
    min_ndvi: 0.2,
    min_fai: 0.008,
    water_buffer_m: 30,
    min_patch_area_ha: 0.05,
    use_cloud_mask: true,
  });

  const [activeJob, setActiveJob] = useState<AnalysisJob | null>(null);
  const [overlayMode, setOverlayMode] = useState<
    'candidate_mask' | 'true_color' | 'false_color' | 'vegetation_composite' | 'ndvi' | 'ndwi' | 'fai' | 'water_mask'
  >('candidate_mask');
  const [selectedPatch, setSelectedPatch] = useState<CandidatePatch | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.satellite.listScenes().then((list) => {
      setScenes(list);
      if (!selectedScene && list.length > 0) setSelectedScene(list[0]);
    }).catch(() => {});
  }, []);

  // Poll job while running
  useEffect(() => {
    if (!activeJob || activeJob.status === 'completed' || activeJob.status === 'failed') return;
    const timer = setInterval(async () => {
      try {
        const updated = await api.detections.getJob(activeJob.id);
        setActiveJob(updated);
        if (updated.status === 'completed' && updated.result_id) {
          await refreshRuns(selectedRegionId ?? undefined);
          setSelectedRunId(updated.result_id);
        } else if (updated.status === 'failed') {
          setError(updated.error_message || 'Detection job failed.');
        }
      } catch (err: any) {
        setError(err?.message || 'Job polling failed.');
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [activeJob, selectedRegionId, refreshRuns, setSelectedRunId]);

  const handleRunDetection = async () => {
    if (!selectedRegionId || !selectedScene) {
      setError('Please select a Ganga region and a Sentinel-2 scene (in Satellite Explorer) first.');
      return;
    }
    setError(null);
    try {
      const job = await api.detections.run({
        region_id: selectedRegionId,
        scene_id: selectedScene.id,
        provider: selectedScene.provider,
        target_class: targetClass,
        parameters: params,
      });
      setActiveJob(job);
    } catch (err: any) {
      setError(err?.message || 'Failed to launch detection job.');
    }
  };

  const handleReviewPatch = async (patchId: number, status: string) => {
    try {
      const updated = await api.detections.reviewPatch(patchId, {
        validation_status: status,
        reviewer_notes: reviewNotes || undefined,
      });
      setSelectedPatch(updated);
      await refreshRuns(selectedRegionId ?? undefined);
    } catch (err: any) {
      setError(err?.message || 'Failed to update patch review.');
    }
  };

  const handleExportGeoJSON = async (run: DetectionRun) => {
    const gj = await api.detections.getGeoJSON(run.id);
    const blob = new Blob([JSON.stringify(gj, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bioriver_detection_run_${run.id}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = async (run: DetectionRun) => {
    let text = '';
    if (IS_DEMO_MODE) {
      text = getDemoPatchesCsv(run.id);
    } else {
      const token = getStoredToken();
      const resp = await fetch(api.detections.csvUrl(run.id), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      text = await resp.text();
    }
    const blob = new Blob([text], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bioriver_run_${run.id}_patches.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#17211B]">Detection Studio</h2>
          <p className="text-sm text-[#68756D]">
            Water masking (NDWI/MNDWI), vegetation & floating algae indices (NDVI/FAI), multi-target polygon extraction, and researcher review.
          </p>
        </div>
        {selectedRun && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleExportGeoJSON(selectedRun)}
              className="px-3.5 py-2 rounded-lg bg-[#17211B] hover:bg-[#2E7D5B] text-white text-xs font-bold inline-flex items-center"
            >
              <Download size={14} className="mr-1.5" />
              GeoJSON ({selectedRun.patch_count})
            </button>
            <button
              onClick={() => handleExportCSV(selectedRun)}
              className="px-3.5 py-2 rounded-lg border border-[#DFE8E2] bg-white hover:bg-gray-50 text-xs font-bold inline-flex items-center"
            >
              <Download size={14} className="mr-1.5" />
              CSV Summary
            </button>
          </div>
        )}
      </div>

      {/* Scientific Caveat Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start space-x-2.5">
        <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong>Scientific Interpretation Rule:</strong> All polygons produced by optical spectral thresholds are{' '}
          <code>unvalidated_candidate</code> features. Confirm or reject candidates using Researcher Review or GPS Field Validation before reporting confirmed water hyacinth.
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>
      )}

      {/* Configuration & Execution Panel */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div className="lg:col-span-3">
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Target Sentinel-2 Scene</label>
          <select
            value={selectedScene?.id ?? ''}
            onChange={(e) => {
              const found = scenes.find((s) => s.id === Number(e.target.value)) || null;
              setSelectedScene(found);
            }}
            className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2 text-xs bg-[#F6FAF7]"
          >
            <option value="">-- Select scene from Explorer --</option>
            {scenes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.acquisition_date.slice(0, 10)} • {s.scene_id.slice(0, 24)} ({s.cloud_cover ?? '—'}%)
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Detection Target</label>
          <select
            value={targetClass}
            onChange={(e) => setTargetClass(e.target.value as any)}
            className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2 text-xs bg-[#F6FAF7] font-semibold"
          >
            <option value="water_hyacinth">Target A: Potential Water Hyacinth</option>
            <option value="floating_vegetation">Target B: Other Floating Vegetation</option>
            <option value="open_water">Target C: Open Water & River Extent</option>
            <option value="shoreline_sediment">Target D: Shoreline & Exposed Sandbar</option>
          </select>
        </div>

        <div className="lg:col-span-1">
          <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">Min NDVI</label>
          <input
            type="number"
            step="0.02"
            value={params.min_ndvi}
            onChange={(e) => setParams({ ...params, min_ndvi: Number(e.target.value) })}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2 text-xs"
          />
        </div>

        <div className="lg:col-span-1">
          <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">Min FAI</label>
          <input
            type="number"
            step="0.005"
            value={params.min_fai}
            onChange={(e) => setParams({ ...params, min_fai: Number(e.target.value) })}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2 text-xs"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">Water Buffer (m)</label>
          <input
            type="number"
            step="10"
            value={params.water_buffer_m}
            onChange={(e) => setParams({ ...params, water_buffer_m: Number(e.target.value) })}
            className="w-full border border-[#DFE8E2] rounded-lg px-2 py-2 text-xs"
          />
        </div>

        <div className="lg:col-span-2">
          <button
            onClick={handleRunDetection}
            disabled={activeJob?.status === 'running' || activeJob?.status === 'pending'}
            className="w-full bg-[#2E7D5B] hover:bg-[#236348] disabled:opacity-60 text-white py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center"
          >
            {activeJob?.status === 'running' || activeJob?.status === 'pending' ? (
              <>
                <Loader2 size={14} className="mr-1.5 animate-spin" /> Processing...
              </>
            ) : (
              <>
                <Play size={14} className="mr-1.5" /> Run Detection
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Job Progress */}
      {activeJob && (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#17211B]">
              Job #{activeJob.id} — {activeJob.stage_message}
            </span>
            <span className="uppercase text-[#2E7D5B]">
              {activeJob.status} ({activeJob.progress}%)
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                activeJob.status === 'failed' ? 'bg-red-500' : 'bg-[#2E7D5B]'
              }`}
              style={{ width: `${activeJob.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Run History Selector + Summary */}
      {runs.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="col-span-2 md:col-span-1 bg-white p-3.5 rounded-xl border border-[#DFE8E2]">
            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Detection History</label>
            <select
              value={selectedRun?.id ?? ''}
              onChange={(e) => setSelectedRunId(Number(e.target.value))}
              className="w-full text-xs font-bold text-[#17211B] bg-[#F6FAF7] border border-[#DFE8E2] rounded px-2 py-1.5"
            >
              {runs.map((r) => (
                <option key={r.id} value={r.id}>
                  Run #{r.id} ({r.candidate_hyacinth_area_ha} ha)
                </option>
              ))}
            </select>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-[#DFE8E2]">
            <div className="text-[10px] font-bold uppercase text-gray-500">Water Mask</div>
            <div className="text-lg font-extrabold text-blue-700 mt-1">{selectedRun?.water_area_ha} ha</div>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-[#DFE8E2]">
            <div className="text-[10px] font-bold uppercase text-gray-500">Total Vegetation</div>
            <div className="text-lg font-extrabold text-emerald-700 mt-1">{selectedRun?.vegetation_area_ha} ha</div>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-[#DFE8E2]">
            <div className="text-[10px] font-bold uppercase text-gray-500">Candidate Hyacinth</div>
            <div className="text-lg font-extrabold text-orange-600 mt-1">
              {selectedRun?.candidate_hyacinth_area_ha} ha
            </div>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-[#DFE8E2]">
            <div className="text-[10px] font-bold uppercase text-gray-500">Quality Status</div>
            <div className="text-xs font-bold text-[#17211B] mt-2">{selectedRun?.data_quality_label}</div>
          </div>
        </div>
      )}

      {/* Map + Overlay Switcher + Patch Review Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#17211B] flex items-center">
              <ScanSearch size={16} className="mr-2 text-[#2E7D5B]" />
              Spatial Overlay & Candidate Polygons
            </h3>
            <div className="flex flex-wrap gap-1 text-xs">
              {[
                { k: 'candidate_mask', label: 'Candidate Mask' },
                { k: 'water_mask', label: 'Water Mask' },
                { k: 'true_color', label: 'True Color' },
                { k: 'false_color', label: 'False Color' },
                { k: 'vegetation_composite', label: 'Veg Composite' },
                { k: 'ndvi', label: 'NDVI' },
                { k: 'ndwi', label: 'MNDWI' },
                { k: 'fai', label: 'FAI' },
              ].map((m) => (
                <button
                  key={m.k}
                  onClick={() => setOverlayMode(m.k as any)}
                  className={`px-2.5 py-1 rounded font-semibold ${
                    overlayMode === m.k ? 'bg-[#2E7D5B] text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <ScientificGISMap
            region={selectedRegion}
            patches={selectedRun?.patches || []}
            overlayPaths={selectedRun?.overlay_paths_json || null}
            activeOverlayKey={overlayMode}
            onSelectPatch={setSelectedPatch}
            onExportGeoJSON={selectedRun ? () => handleExportGeoJSON(selectedRun) : undefined}
            heightClass="h-[460px]"
          />
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#17211B] border-b pb-2">Researcher Patch Review</h3>
          {selectedPatch ? (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-base text-[#17211B]">{selectedPatch.patch_code}</span>
                <span className="px-2 py-0.5 rounded-full bg-gray-100 font-bold">
                  {selectedPatch.validation_status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 bg-[#F6FAF7] p-3 rounded-lg border border-[#DFE8E2]">
                <div>Area: <strong>{selectedPatch.area_ha} ha</strong></div>
                <div>Perimeter: <strong>{selectedPatch.perimeter_m} m</strong></div>
                <div>Mean NDVI: <strong>{selectedPatch.mean_ndvi}</strong></div>
                <div>Mean FAI: <strong>{selectedPatch.mean_fai}</strong></div>
                <div>Confidence: <strong>{(selectedPatch.confidence_score * 100).toFixed(1)}%</strong></div>
                <div>Density: <strong>{selectedPatch.density_class}</strong></div>
              </div>

              <div>
                <label className="block font-bold text-gray-600 mb-1">Review Notes</label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Optional inspection notes..."
                  className="w-full border border-[#DFE8E2] rounded-lg p-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  onClick={() => handleReviewPatch(selectedPatch.id, 'confirmed_hyacinth')}
                  className="py-2 px-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold flex items-center justify-center"
                >
                  <CheckCircle2 size={13} className="mr-1" /> Confirm
                </button>
                <button
                  onClick={() => handleReviewPatch(selectedPatch.id, 'rejected_false_positive')}
                  className="py-2 px-2 rounded-lg bg-slate-600 hover:bg-slate-700 text-white font-bold flex items-center justify-center"
                >
                  <XCircle size={13} className="mr-1" /> Reject
                </button>
                <button
                  onClick={() => handleReviewPatch(selectedPatch.id, 'uncertain')}
                  className="py-2 px-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold flex items-center justify-center"
                >
                  <HelpCircle size={13} className="mr-1" /> Uncertain
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#68756D]">
              Click any candidate polygon on the map or in the patch table below to inspect spectral indices and record validation status.
            </p>
          )}

          {selectedRun?.overlay_paths_json?.true_color && (
            <div className="pt-3 border-t border-gray-100">
              <div className="text-[11px] font-bold uppercase text-gray-500 mb-2">Quick Raster Preview</div>
              <img
                src={resolveStorageUrl(selectedRun.overlay_paths_json[overlayMode]) || ''}
                alt={overlayMode}
                className="w-full h-36 object-contain bg-gray-950 rounded-lg border border-gray-200"
              />
            </div>
          )}
        </div>
      </div>

      {/* Candidate Patches Table */}
      {selectedRun && (
        <div className="bg-white rounded-xl border border-[#DFE8E2] overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 font-bold text-sm text-[#17211B]">
            Candidate Polygons — Run #{selectedRun.id} ({selectedRun.patches.length})
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="min-w-full divide-y divide-gray-200 text-xs">
              <thead className="bg-[#F6FAF7] text-gray-600 uppercase font-bold sticky top-0">
                <tr>
                  <th className="px-4 py-2.5 text-left">Patch</th>
                  <th className="px-4 py-2.5 text-left">Area (ha)</th>
                  <th className="px-4 py-2.5 text-left">NDVI</th>
                  <th className="px-4 py-2.5 text-left">MNDWI</th>
                  <th className="px-4 py-2.5 text-left">FAI</th>
                  <th className="px-4 py-2.5 text-left">Confidence</th>
                  <th className="px-4 py-2.5 text-left">Validation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {selectedRun.patches.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedPatch(p)}
                    className={`cursor-pointer ${
                      selectedPatch?.id === p.id ? 'bg-[#EAF5EE]' : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="px-4 py-2.5 font-bold">{p.patch_code}</td>
                    <td className="px-4 py-2.5">{p.area_ha}</td>
                    <td className="px-4 py-2.5">{p.mean_ndvi}</td>
                    <td className="px-4 py-2.5">{p.mean_mndwi}</td>
                    <td className="px-4 py-2.5">{p.mean_fai}</td>
                    <td className="px-4 py-2.5">{(p.confidence_score * 100).toFixed(0)}% ({p.density_class})</td>
                    <td className="px-4 py-2.5 font-semibold">{p.validation_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetectionStudio;
