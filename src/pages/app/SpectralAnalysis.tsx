import React from 'react';
import { Activity, BookOpen } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useWorkspace } from '../../context/WorkspaceContext';
import { resolveStorageUrl } from '../../services/api';

const SPECTRAL_REFERENCE = [
  {
    index: 'NDVI',
    formula: '(B08 - B04) / (B08 + B04)',
    bands: 'B8 (NIR, 833nm), B4 (Red, 665nm)',
    range: '-1.0 to +1.0',
    interpretation: 'Chlorophyll & canopy density (> 0.20 indicates active vegetation; > 0.55 dense mat).',
  },
  {
    index: 'NDWI (McFeeters)',
    formula: '(B03 - B08) / (B03 + B08)',
    bands: 'B3 (Green, 560nm), B8 (NIR, 833nm)',
    range: '-1.0 to +1.0',
    interpretation: 'Open water delineation (> 0.0 separates surface water from dry land and dense canopies).',
  },
  {
    index: 'MNDWI (Xu)',
    formula: '(B03 - B11) / (B03 + B11)',
    bands: 'B3 (Green, 560nm), B11 (SWIR1, 1614nm)',
    range: '-1.0 to +1.0',
    interpretation: 'Suppresses urban/sandbar noise near ghats to isolate river water boundaries.',
  },
  {
    index: 'FAI (Hu)',
    formula: 'B08 - [B04 + (B11 - B04) * ((832.8 - 664.6) / (1613.7 - 664.6))]',
    bands: 'B4 (Red), B8 (NIR), B11 (SWIR1)',
    range: '-0.2 to +0.6',
    interpretation: 'Sensitive to floating aquatic vegetation mats on water surfaces; positive values highlight floating mats.',
  },
];

export const SpectralAnalysis: React.FC = () => {
  const { selectedRun } = useWorkspace();

  const patchChartData =
    selectedRun?.patches.slice(0, 15).map((p) => ({
      patch: p.patch_code,
      ndvi: p.mean_ndvi ?? 0,
      fai: p.mean_fai ?? 0,
      mndwi: p.mean_mndwi ?? 0,
    })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#17211B]">Spectral Analysis</h2>
        <p className="text-sm text-[#68756D]">
          Sentinel-2 L2A reflectance indices (NDVI, NDWI, MNDWI, Hu FAI), SCL cloud masking, and composite visualizations.
        </p>
      </div>

      {/* Scientific Reference Table */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5">
        <h3 className="font-bold text-sm text-[#17211B] mb-3 flex items-center">
          <BookOpen size={16} className="mr-2 text-[#2E7D5B]" /> Spectral Index Reference & Physical Basis
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-[#F6FAF7] font-bold text-gray-600">
              <tr>
                <th className="px-3 py-2 text-left">Index</th>
                <th className="px-3 py-2 text-left">Formula</th>
                <th className="px-3 py-2 text-left">Source Bands</th>
                <th className="px-3 py-2 text-left">Valid Range</th>
                <th className="px-3 py-2 text-left">Scientific Interpretation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {SPECTRAL_REFERENCE.map((r) => (
                <tr key={r.index}>
                  <td className="px-3 py-2 font-bold text-[#17211B]">{r.index}</td>
                  <td className="px-3 py-2 font-mono text-[11px]">{r.formula}</td>
                  <td className="px-3 py-2">{r.bands}</td>
                  <td className="px-3 py-2">{r.range}</td>
                  <td className="px-3 py-2 text-[#68756D]">{r.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {!selectedRun ? (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-8 text-center text-sm text-gray-500">
          Execute a detection run in Detection Studio to inspect live Sentinel-2 composites and per-patch spectral signatures.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Mean NDVI', val: selectedRun.mean_ndvi, desc: '(B08 - B04) / (B08 + B04)' },
              { label: 'Mean NDWI', val: selectedRun.mean_ndwi, desc: '(B03 - B08) / (B03 + B08)' },
              { label: 'Mean MNDWI', val: selectedRun.mean_mndwi, desc: '(B03 - B11) / (B03 + B11)' },
              { label: 'Mean FAI', val: selectedRun.mean_fai, desc: 'Floating Algae Index (B04, B08, B11)' },
            ].map((m) => (
              <div key={m.label} className="premium-card">
                <div className="text-xs font-bold uppercase text-gray-500">{m.label}</div>
                <div className="text-2xl font-extrabold text-[#17211B] mt-1">{m.val ?? '—'}</div>
                <div className="text-[11px] font-mono text-[#68756D] mt-1">{m.desc}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { key: 'true_color', title: 'True Color (B04/B03/B02)' },
              { key: 'false_color', title: 'False Color (B08/B04/B03)' },
              { key: 'vegetation_composite', title: 'Vegetation Comp. (B11/B08/B04)' },
              { key: 'ndvi', title: 'NDVI Vegetation Index' },
              { key: 'ndwi', title: 'MNDWI Water Index' },
              { key: 'fai', title: 'FAI Floating Veg. Index' },
              { key: 'water_mask', title: 'Binary Water Mask' },
              { key: 'candidate_mask', title: 'Candidate Floating Mask' },
            ].map((img) => {
              const url = resolveStorageUrl(selectedRun.overlay_paths_json?.[img.key]);
              return (
                <div key={img.key} className="bg-white rounded-xl border border-[#DFE8E2] p-3 space-y-2">
                  <div className="text-xs font-bold text-[#17211B]">{img.title}</div>
                  {url ? (
                    <img src={url} alt={img.title} className="w-full h-40 object-contain bg-gray-950 rounded-lg" />
                  ) : (
                    <div className="h-40 flex items-center justify-center bg-gray-50 text-xs text-gray-400">
                      Not generated
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-xl border border-[#DFE8E2] p-5">
            <h3 className="font-bold text-sm text-[#17211B] mb-4 flex items-center">
              <Activity size={16} className="mr-2 text-[#2E7D5B]" />
              Per-Patch Spectral Signature Profile (Run #{selectedRun.id})
            </h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={patchChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="patch" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="ndvi" name="Mean NDVI" fill="#2E7D5B" />
                  <Bar dataKey="fai" name="Mean FAI" fill="#ea580c" />
                  <Bar dataKey="mndwi" name="Mean MNDWI" fill="#4B8DB8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SpectralAnalysis;
