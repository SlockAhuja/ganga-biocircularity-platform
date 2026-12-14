import React, { useEffect, useState } from 'react';
import { Map as MapIcon, Download, Info } from 'lucide-react';
import { api } from '../../services/api';
import type { CandidatePatch, GroundTruthRecord } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import ScientificGISMap from '../../components/map/ScientificGISMap';

export const GISWorkspace: React.FC = () => {
  const { selectedRegion, selectedRegionId, regions, refreshRegions, setSelectedRegionId, selectedRun } =
    useWorkspace();
  const [stations, setStations] = useState<any[]>([]);
  const [gtRecords, setGtRecords] = useState<GroundTruthRecord[]>([]);
  const [selectedPatch, setSelectedPatch] = useState<CandidatePatch | null>(null);
  const [overlayKey, setOverlayKey] = useState<'candidate_mask' | 'true_color' | 'false_color' | 'ndvi' | 'ndwi' | 'none'>('candidate_mask');

  useEffect(() => {
    api.downstream.waterQuality().then((res) => setStations(res.stations || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedRegionId) {
      api.groundTruth.list(selectedRegionId).then(setGtRecords).catch(() => {});
    }
  }, [selectedRegionId]);

  const handleCreateAOI = async (coordsLatLng: [number, number][]) => {
    const ring = coordsLatLng.map(([lat, lon]) => [lon, lat]);
    ring.push(ring[0]);
    const created = await api.regions.create({
      name: `GIS Reach AOI ${regions.length + 1}`,
      reach_label: 'GIS Workspace Polygon',
      description: 'Digitized directly inside GIS Workspace.',
      geometry: { type: 'Polygon', coordinates: [ring] },
    });
    await refreshRegions();
    setSelectedRegionId(created.id);
  };

  const handleExportGeoJSON = async () => {
    if (!selectedRun) return;
    const gj = await api.detections.getGeoJSON(selectedRun.id);
    const blob = new Blob([JSON.stringify(gj, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bioriver_gis_run_${selectedRun.id}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#17211B] flex items-center">
            <MapIcon size={22} className="mr-2 text-[#2E7D5B]" />
            GIS Scientific Workspace
          </h2>
          <p className="text-xs text-[#68756D]">
            Interactive multi-layer river corridor viewer with AOI drawing, distance measurement, CPCB/CWC stations, field observations, and GeoJSON export.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <select
            value={overlayKey}
            onChange={(e) => setOverlayKey(e.target.value as any)}
            className="border border-[#DFE8E2] rounded-lg px-3 py-2 bg-white font-semibold"
          >
            <option value="candidate_mask">Overlay: Candidate Mask</option>
            <option value="true_color">Overlay: Sentinel-2 True Color</option>
            <option value="false_color">Overlay: Sentinel-2 False Color</option>
            <option value="ndvi">Overlay: NDVI</option>
            <option value="ndwi">Overlay: MNDWI Water</option>
            <option value="none">Overlay: None</option>
          </select>
          {selectedRun && (
            <button
              onClick={handleExportGeoJSON}
              className="bg-[#2E7D5B] hover:bg-[#236348] text-white px-3.5 py-2 rounded-lg font-bold inline-flex items-center"
            >
              <Download size={14} className="mr-1.5" /> GeoJSON
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-9">
          <ScientificGISMap
            region={selectedRegion}
            patches={selectedRun?.patches || []}
            stations={stations}
            groundTruthRecords={gtRecords}
            overlayPaths={selectedRun?.overlay_paths_json || null}
            activeOverlayKey={overlayKey}
            onSelectPatch={setSelectedPatch}
            onCreateAOI={handleCreateAOI}
            onExportGeoJSON={selectedRun ? handleExportGeoJSON : undefined}
            heightClass="h-[640px]"
          />
        </div>

        <div className="lg:col-span-3 bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-4 text-xs">
          <div className="font-bold text-sm text-[#17211B] flex items-center border-b pb-2">
            <Info size={16} className="mr-2 text-[#2E7D5B]" /> Feature Inspector
          </div>

          {selectedRegion && (
            <div className="bg-[#F6FAF7] rounded-lg p-3 border border-[#DFE8E2] space-y-1">
              <div className="font-bold text-[#17211B]">{selectedRegion.name}</div>
              <div className="text-[#68756D]">{selectedRegion.reach_label}</div>
              <div>AOI Area: <strong>{selectedRegion.area_ha} ha</strong></div>
            </div>
          )}

          {selectedPatch ? (
            <div className="space-y-2 border-t pt-3">
              <div className="font-bold text-sm text-[#17211B]">Patch {selectedPatch.patch_code}</div>
              <div>Area: <strong>{selectedPatch.area_ha} ha</strong></div>
              <div>Perimeter: <strong>{selectedPatch.perimeter_m} m</strong></div>
              <div>Centroid: {selectedPatch.centroid_lat}, {selectedPatch.centroid_lon}</div>
              <div>Mean NDVI: <strong>{selectedPatch.mean_ndvi}</strong></div>
              <div>Mean NDWI: <strong>{selectedPatch.mean_ndwi}</strong></div>
              <div>Mean MNDWI: <strong>{selectedPatch.mean_mndwi}</strong></div>
              <div>Mean FAI: <strong>{selectedPatch.mean_fai}</strong></div>
              <div>Confidence: <strong>{(selectedPatch.confidence_score * 100).toFixed(1)}%</strong></div>
              <div>Status: <strong>{selectedPatch.validation_status}</strong></div>
            </div>
          ) : (
            <p className="text-[#68756D]">
              Click any candidate polygon, CPCB/CWC station, or field observation on the map to inspect attributes.
            </p>
          )}

          {selectedRun && selectedRun.patches.length > 0 && (
            <div className="border-t pt-3 space-y-1.5">
              <div className="font-bold text-[10px] uppercase text-gray-500">
                Candidate Patches ({selectedRun.patches.length})
              </div>
              <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto">
                {selectedRun.patches.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPatch(p)}
                    className={`px-2 py-1 rounded border text-[10px] font-bold ${
                      selectedPatch?.id === p.id
                        ? 'bg-[#2E7D5B] text-white border-[#2E7D5B]'
                        : 'bg-[#F6FAF7] border-[#DFE8E2] text-[#17211B] hover:border-[#2E7D5B]'
                    }`}
                  >
                    {p.patch_code} ({p.area_ha} ha)
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GISWorkspace;
