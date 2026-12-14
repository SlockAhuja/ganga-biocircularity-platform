import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { api, resolveStorageUrl } from '../../services/api';
import type { GroundTruthRecord } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import ScientificGISMap from '../../components/map/ScientificGISMap';

export const GroundTruthValidation: React.FC = () => {
  const { selectedRegion, selectedRegionId, selectedRun, refreshRuns } = useWorkspace();

  const [records, setRecords] = useState<GroundTruthRecord[]>([]);
  const [accuracy, setAccuracy] = useState<any>(null);

  const [form, setForm] = useState({
    candidate_patch_id: '',
    latitude: '25.4265',
    longitude: '81.8810',
    observed_at: new Date().toISOString().slice(0, 16),
    plant_species: 'Eichhornia crassipes',
    coverage_percent: '80',
    quadrat_area_m2: '1.0',
    fresh_biomass_kg: '12.5',
    moisture_percent: '92.0',
    ts_percent: '8.0',
    vs_percent_of_ts: '72.3',
    verification_decision: 'confirmed_hyacinth',
    notes: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!selectedRegionId) return;
    const [list, acc] = await Promise.all([
      api.groundTruth.list(selectedRegionId),
      api.groundTruth.accuracy(selectedRegionId),
    ]);
    setRecords(list);
    setAccuracy(acc);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, [selectedRegionId]);

  useEffect(() => {
    if (selectedRegion) {
      setForm((f) => ({
        ...f,
        latitude: String(selectedRegion.center_lat),
        longitude: String(selectedRegion.center_lon),
      }));
    }
  }, [selectedRegion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRegionId) return;
    setSubmitting(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('region_id', String(selectedRegionId));
      if (form.candidate_patch_id) fd.append('candidate_patch_id', form.candidate_patch_id);
      fd.append('latitude', form.latitude);
      fd.append('longitude', form.longitude);
      fd.append('observed_at', new Date(form.observed_at).toISOString());
      fd.append('plant_species', form.plant_species);
      fd.append('coverage_percent', form.coverage_percent);
      fd.append('quadrat_area_m2', form.quadrat_area_m2);
      if (form.fresh_biomass_kg) fd.append('fresh_biomass_kg', form.fresh_biomass_kg);
      if (form.moisture_percent) fd.append('moisture_percent', form.moisture_percent);
      if (form.ts_percent) fd.append('ts_percent', form.ts_percent);
      if (form.vs_percent_of_ts) fd.append('vs_percent_of_ts', form.vs_percent_of_ts);
      fd.append('verification_decision', form.verification_decision);
      fd.append('notes', form.notes);
      if (photoFile) fd.append('photo', photoFile);

      await api.groundTruth.uploadMultipart(fd);
      setForm((prev) => ({ ...prev, notes: '' }));
      setPhotoFile(null);
      await Promise.all([loadData(), refreshRuns(selectedRegionId)]);
    } catch (err: any) {
      setError(err?.message || 'Failed to save ground-truth observation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#17211B]">Ground Truth & Field Validation</h2>
        <p className="text-sm text-[#68756D]">
          Record GPS quadrat surveys, moisture/TS/VS lab measurements, and field photos to confirm or reject satellite candidate patches.
        </p>
      </div>

      {/* Accuracy & Confusion Matrix Metrics */}
      {accuracy && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <div className="premium-card p-3.5">
              <div className="text-[10px] font-bold uppercase text-gray-500">Observations</div>
              <div className="text-xl font-extrabold text-[#17211B] mt-1">{accuracy.total_records}</div>
            </div>
            <div className="premium-card p-3.5">
              <div className="text-[10px] font-bold uppercase text-green-700">Confirmed (TP)</div>
              <div className="text-xl font-extrabold text-green-700 mt-1">{accuracy.confirmed_hyacinth}</div>
            </div>
            <div className="premium-card p-3.5">
              <div className="text-[10px] font-bold uppercase text-red-600">Rejected (FP)</div>
              <div className="text-xl font-extrabold text-red-600 mt-1">{accuracy.rejected_false_positive}</div>
            </div>
            <div className="premium-card p-3.5">
              <div className="text-[10px] font-bold uppercase text-gray-500">Precision / Recall</div>
              <div className="text-sm font-extrabold text-[#17211B] mt-1.5">
                {accuracy.candidate_precision_percent !== null ? `${accuracy.candidate_precision_percent}%` : '—'} /{' '}
                {accuracy.recall_percent !== null ? `${accuracy.recall_percent}%` : '—'}
              </div>
            </div>
            <div className="premium-card p-3.5">
              <div className="text-[10px] font-bold uppercase text-gray-500">F1 / Overall Acc.</div>
              <div className="text-sm font-extrabold text-[#17211B] mt-1.5">
                {accuracy.f1_score_percent !== null ? `${accuracy.f1_score_percent}%` : '—'} /{' '}
                {accuracy.overall_accuracy_percent !== null ? `${accuracy.overall_accuracy_percent}%` : '—'}
              </div>
            </div>
            <div className="premium-card p-3.5">
              <div className="text-[10px] font-bold uppercase text-gray-500">Calibrated Density</div>
              <div className="text-lg font-extrabold text-[#2E7D5B] mt-1">
                {accuracy.calibrated_biomass_density_t_ha !== null
                  ? `${accuracy.calibrated_biomass_density_t_ha} t/ha`
                  : 'Lit. Default'}
              </div>
            </div>
          </div>
          <div className="text-[11px] bg-white border border-[#DFE8E2] rounded-lg px-3.5 py-2 text-[#68756D]">
            <strong>Validation Methodology:</strong> {accuracy.note} (Confusion Matrix: TP={accuracy.confusion_matrix?.true_positives_linked ?? 0}, FP={accuracy.confusion_matrix?.false_positives_rejected ?? 0}, FN={accuracy.confusion_matrix?.false_negatives_unmatched ?? 0})
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center">
          <AlertCircle size={15} className="mr-2" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Field Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3 text-xs">
          <h3 className="font-bold text-sm text-[#17211B] flex items-center border-b pb-2">
            <ClipboardCheck size={16} className="mr-2 text-[#2E7D5B]" />
            Log Field Observation & Lab Quadrat
          </h3>

          <div>
            <label className="block font-bold text-gray-600 mb-1">Link Satellite Candidate Patch (Optional)</label>
            <select
              value={form.candidate_patch_id}
              onChange={(e) => {
                const pid = e.target.value;
                const patch = selectedRun?.patches.find((p) => String(p.id) === pid);
                setForm((f) => ({
                  ...f,
                  candidate_patch_id: pid,
                  latitude: patch ? String(patch.centroid_lat) : f.latitude,
                  longitude: patch ? String(patch.centroid_lon) : f.longitude,
                }));
              }}
              className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2 bg-[#F6FAF7]"
            >
              <option value="">-- Standalone GPS Observation --</option>
              {(selectedRun?.patches || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.patch_code} ({p.area_ha} ha • {p.validation_status})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-600 mb-1">GPS Latitude</label>
              <input
                required
                type="number"
                step="0.000001"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-600 mb-1">GPS Longitude</label>
              <input
                required
                type="number"
                step="0.000001"
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-600 mb-1">Observation Date & Time</label>
              <input
                required
                type="datetime-local"
                value={form.observed_at}
                onChange={(e) => setForm({ ...form, observed_at: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-600 mb-1">Verification Decision</label>
              <select
                value={form.verification_decision}
                onChange={(e) => setForm({ ...form, verification_decision: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2 bg-[#F6FAF7] font-semibold"
              >
                <option value="confirmed_hyacinth">Confirmed Water Hyacinth</option>
                <option value="rejected_false_positive">Rejected False Positive</option>
                <option value="uncertain">Uncertain / Mixed Mat</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-gray-600 mb-1">Coverage (%)</label>
              <input
                required
                type="number"
                step="1"
                value={form.coverage_percent}
                onChange={(e) => setForm({ ...form, coverage_percent: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-600 mb-1">Quadrat (m²)</label>
              <input
                required
                type="number"
                step="0.1"
                value={form.quadrat_area_m2}
                onChange={(e) => setForm({ ...form, quadrat_area_m2: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-600 mb-1">Fresh Mass (kg)</label>
              <input
                type="number"
                step="0.1"
                value={form.fresh_biomass_kg}
                onChange={(e) => setForm({ ...form, fresh_biomass_kg: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-gray-600 mb-1">Moisture (%)</label>
              <input
                type="number"
                step="0.1"
                value={form.moisture_percent}
                onChange={(e) => setForm({ ...form, moisture_percent: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-600 mb-1">TS (%)</label>
              <input
                type="number"
                step="0.1"
                value={form.ts_percent}
                onChange={(e) => setForm({ ...form, ts_percent: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-600 mb-1">VS (% of TS)</label>
              <input
                type="number"
                step="0.1"
                value={form.vs_percent_of_ts}
                onChange={(e) => setForm({ ...form, vs_percent_of_ts: e.target.value })}
                className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-600 mb-1">Field Photo (JPG/PNG/WEBP)</label>
            <label className="flex items-center space-x-2 border border-dashed border-[#DFE8E2] rounded-lg p-2.5 cursor-pointer hover:bg-gray-50">
              <Upload size={14} className="text-[#2E7D5B]" />
              <span>{photoFile ? photoFile.name : 'Choose quadrat or riverbank photo...'}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block font-bold text-gray-600 mb-1">Field Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full border border-[#DFE8E2] rounded-lg p-2"
              placeholder="Species mix, siltation, flow velocity..."
            />
          </div>

          <button
            disabled={submitting}
            type="submit"
            className="w-full bg-[#2E7D5B] hover:bg-[#236348] text-white py-2.5 rounded-lg font-bold flex items-center justify-center"
          >
            <CheckCircle2 size={15} className="mr-1.5" />
            {submitting ? 'Saving Record...' : 'Submit Ground Truth Record'}
          </button>
        </form>

        {/* Map & Recorded Table */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-xl border border-[#DFE8E2] p-4">
            <ScientificGISMap
              region={selectedRegion}
              patches={selectedRun?.patches || []}
              groundTruthRecords={records}
              heightClass="h-[360px]"
            />
          </div>

          <div className="bg-white rounded-xl border border-[#DFE8E2] overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 font-bold text-xs uppercase text-gray-600">
              Recorded Ground Truth Observations ({records.length})
            </div>
            <div className="overflow-x-auto max-h-64">
              <table className="min-w-full divide-y divide-gray-200 text-xs">
                <thead className="bg-[#F6FAF7] font-bold text-gray-600">
                  <tr>
                    <th className="px-3 py-2 text-left">Observed</th>
                    <th className="px-3 py-2 text-left">Decision</th>
                    <th className="px-3 py-2 text-left">Coverage</th>
                    <th className="px-3 py-2 text-left">Biomass</th>
                    <th className="px-3 py-2 text-left">Photo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2">{r.observed_at.slice(0, 16).replace('T', ' ')}</td>
                      <td className="px-3 py-2 font-bold">{r.verification_decision}</td>
                      <td className="px-3 py-2">{r.coverage_percent}%</td>
                      <td className="px-3 py-2">
                        {r.fresh_biomass_kg != null ? `${r.fresh_biomass_kg} kg / ${r.quadrat_area_m2} m²` : '—'}
                      </td>
                      <td className="px-3 py-2">
                        {r.photo_path ? (
                          <a
                            href={resolveStorageUrl(r.photo_path) || '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#2E7D5B] underline font-semibold"
                          >
                            View
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroundTruthValidation;
