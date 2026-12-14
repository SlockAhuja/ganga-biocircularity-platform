import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Satellite,
  Search,
  Cloud,
  Calendar,
  Eye,
  ScanSearch,
  AlertCircle,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { api, resolveStorageUrl } from '../../services/api';
import type { SatelliteScene } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import ScientificGISMap from '../../components/map/ScientificGISMap';

export const SatelliteExplorer: React.FC = () => {
  const {
    regions,
    selectedRegion,
    selectedRegionId,
    setSelectedRegionId,
    refreshRegions,
    selectedScene,
    setSelectedScene,
  } = useWorkspace();
  const navigate = useNavigate();

  const [providers, setProviders] = useState<any[]>([]);
  const [provider, setProvider] = useState('earth_search_stac');
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState('2025-05-31');
  const [maxCloud, setMaxCloud] = useState(25);
  const [scenes, setScenes] = useState<SatelliteScene[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [previewUrls, setPreviewUrls] = useState<{ true_color_url: string; false_color_url: string } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [viewBandMode, setViewBandMode] = useState<'true' | 'false' | 'compare'>('compare');
  const [newAoiName, setNewAoiName] = useState('');

  useEffect(() => {
    api.satellite.providers().then((res) => setProviders(res.providers)).catch(() => {});
    api.satellite.listScenes().then(setScenes).catch(() => {});
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRegionId) return;
    setSearching(true);
    setError(null);
    try {
      const res = await api.satellite.searchScenes({
        region_id: selectedRegionId,
        start_date: startDate,
        end_date: endDate,
        max_cloud_cover: maxCloud,
        provider,
        limit: 12,
      });
      setScenes(res);
      if (res.length > 0) setSelectedScene(res[0]);
    } catch (err: any) {
      setError(err?.message || 'Scene discovery failed.');
    } finally {
      setSearching(false);
    }
  };

  const handleClipPreview = async (scene: SatelliteScene) => {
    if (!selectedRegionId) return;
    setSelectedScene(scene);
    setPreviewLoading(true);
    setError(null);
    try {
      const res = await api.satellite.clipPreview(scene.id, selectedRegionId);
      setPreviewUrls({
        true_color_url: resolveStorageUrl(res.true_color_url) || '',
        false_color_url: resolveStorageUrl(res.false_color_url) || '',
      });
    } catch (err: any) {
      setError(err?.message || 'Failed to generate clipped Sentinel-2 preview.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleCreateAOI = async (coordsLatLng: [number, number][]) => {
    const ring = coordsLatLng.map(([lat, lon]) => [lon, lat]);
    ring.push(ring[0]);
    const name = newAoiName.trim() || `Custom Prayagraj Reach ${regions.length + 1}`;
    const created = await api.regions.create({
      name,
      reach_label: 'Researcher Drawn AOI',
      description: 'Custom AOI drawn in Satellite Explorer.',
      geometry: { type: 'Polygon', coordinates: [ring] },
    });
    setNewAoiName('');
    await refreshRegions();
    setSelectedRegionId(created.id);
  };

  const handleUploadGeoJSONAOI = async (geom: any) => {
    const name = newAoiName.trim() || `Uploaded GeoJSON AOI ${regions.length + 1}`;
    const created = await api.regions.create({
      name,
      reach_label: 'Uploaded GeoJSON AOI',
      description: 'Boundary uploaded by researcher.',
      geometry: geom,
    });
    setNewAoiName('');
    await refreshRegions();
    setSelectedRegionId(created.id);
  };

  const handleDeleteCustomAOI = async () => {
    if (!selectedRegion || selectedRegion.is_default) return;
    await api.regions.remove(selectedRegion.id);
    await refreshRegions();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#17211B]">Satellite Explorer</h2>
          <p className="text-sm text-[#68756D]">
            Query real Copernicus Sentinel-2 L2A imagery over Prayagraj Ganga reaches, inspect cloud cover, and clip to AOI.
          </p>
        </div>
        {selectedScene && (
          <button
            onClick={() => navigate('/app/detection')}
            className="bg-[#2E7D5B] hover:bg-[#236348] text-white px-4 py-2.5 rounded-lg text-xs font-bold inline-flex items-center shadow-sm"
          >
            <ScanSearch size={15} className="mr-2" />
            Analyze Selected Scene in Detection Studio
          </button>
        )}
      </div>

      {/* Provider Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {providers.map((p) => (
          <div
            key={p.provider}
            onClick={() => setProvider(p.provider)}
            className={`cursor-pointer p-4 rounded-xl border transition-all ${
              provider === p.provider
                ? 'bg-[#EAF5EE] border-[#2E7D5B] shadow-sm'
                : 'bg-white border-[#DFE8E2] hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-[#17211B] flex items-center">
                <Satellite size={16} className="mr-2 text-[#2E7D5B]" />
                {p.display_name}
              </div>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  p.status === 'operational' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {p.status}
              </span>
            </div>
            <p className="text-xs text-[#68756D] mt-1">{p.reason}</p>
          </div>
        ))}
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="bg-white rounded-xl border border-[#DFE8E2] p-5 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Ganga Region / AOI</label>
          <select
            value={selectedRegionId ?? ''}
            onChange={(e) => setSelectedRegionId(Number(e.target.value))}
            className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2 text-sm bg-[#F6FAF7]"
          >
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Start Date</label>
          <div className="relative">
            <Calendar size={14} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border border-[#DFE8E2] rounded-lg pl-8 pr-2 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">End Date</label>
          <div className="relative">
            <Calendar size={14} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-[#DFE8E2] rounded-lg pl-8 pr-2 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Max Cloud Cover ({maxCloud}%)
          </label>
          <div className="flex items-center space-x-2 py-2">
            <Cloud size={15} className="text-gray-400" />
            <input
              type="range"
              min={0}
              max={90}
              value={maxCloud}
              onChange={(e) => setMaxCloud(Number(e.target.value))}
              className="w-full accent-[#2E7D5B]"
            />
          </div>
        </div>

        <button
          disabled={searching}
          type="submit"
          className="bg-[#17211B] hover:bg-[#2E7D5B] text-white py-2.5 px-4 rounded-lg text-sm font-bold flex items-center justify-center transition-colors"
        >
          <Search size={15} className="mr-2" />
          {searching ? 'Searching...' : 'Search Scenes'}
        </button>
      </form>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center">
          <AlertCircle size={16} className="mr-2 shrink-0" />
          {error}
        </div>
      )}

      {/* AOI Map & Clipped Imagery Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#17211B]">AOI Selection & Custom Polygon Drawing</h3>
            <div className="flex items-center space-x-2">
              <Plus size={14} className="text-[#2E7D5B]" />
              <input
                type="text"
                value={newAoiName}
                onChange={(e) => setNewAoiName(e.target.value)}
                placeholder="New AOI label (optional)"
                className="border border-[#DFE8E2] rounded px-2 py-1 text-xs w-44"
              />
            </div>
          </div>
          <ScientificGISMap
            region={selectedRegion}
            onCreateAOI={handleCreateAOI}
            onUploadGeoJSONAOI={handleUploadGeoJSONAOI}
            heightClass="h-[360px]"
          />
          <div className="flex items-center justify-between text-[11px] text-[#68756D]">
            <span>Use Polygon, Rectangle, or GeoJSON Upload icons on the map toolbar to save custom reaches.</span>
            {selectedRegion && !selectedRegion.is_default && (
              <button onClick={handleDeleteCustomAOI} className="text-red-600 font-bold hover:underline">
                Delete Custom AOI
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#17211B]">Clipped Scene Imagery Comparison</h3>
            <div className="flex space-x-1 text-xs">
              {[
                { k: 'compare', label: 'Side-by-Side' },
                { k: 'true', label: 'True Color' },
                { k: 'false', label: 'False Color (NIR)' },
              ].map((m) => (
                <button
                  key={m.k}
                  onClick={() => setViewBandMode(m.k as any)}
                  className={`px-2.5 py-1 rounded font-semibold ${
                    viewBandMode === m.k ? 'bg-[#2E7D5B] text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {previewLoading ? (
            <div className="h-[360px] flex flex-col items-center justify-center bg-[#F6FAF7] rounded-xl border border-[#DFE8E2]">
              <div className="w-8 h-8 border-4 border-[#2E7D5B] border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs font-semibold text-gray-600">
                Reading Sentinel-2 COGs (B02, B03, B04, B08) clipped to AOI...
              </p>
            </div>
          ) : previewUrls ? (
            <div className={`grid ${viewBandMode === 'compare' ? 'grid-cols-2' : 'grid-cols-1'} gap-3 h-[360px]`}>
              {(viewBandMode === 'compare' || viewBandMode === 'true') && (
                <div className="border border-gray-200 rounded-lg p-2 flex flex-col bg-gray-950 text-white">
                  <span className="text-[11px] font-bold mb-1">True Color (B04 / B03 / B02)</span>
                  <img src={previewUrls.true_color_url} alt="True Color Sentinel-2" className="flex-1 object-contain min-h-0" />
                </div>
              )}
              {(viewBandMode === 'compare' || viewBandMode === 'false') && (
                <div className="border border-gray-200 rounded-lg p-2 flex flex-col bg-gray-950 text-white">
                  <span className="text-[11px] font-bold mb-1">False Color Vegetation (B08 / B04 / B03)</span>
                  <img src={previewUrls.false_color_url} alt="False Color Sentinel-2" className="flex-1 object-contain min-h-0" />
                </div>
              )}
            </div>
          ) : (
            <div className="h-[360px] flex flex-col items-center justify-center bg-[#F6FAF7] rounded-xl border border-dashed border-[#DFE8E2] text-center p-6">
              <Eye size={30} className="text-gray-400 mb-2" />
              <div className="text-sm font-bold text-[#17211B]">Select a Scene & Click “Clip Preview”</div>
              <p className="text-xs text-[#68756D] mt-1 max-w-xs">
                Generates actual Sentinel-2 True-Color and NIR False-Color composites clipped to your active AOI.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Scene Results Table */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-[#17211B]">
            Available Sentinel-2 Scenes ({scenes.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-[#F6FAF7] text-gray-600 uppercase font-bold">
              <tr>
                <th className="px-4 py-3 text-left">Scene ID</th>
                <th className="px-4 py-3 text-left">Acquisition Date</th>
                <th className="px-4 py-3 text-left">Provider</th>
                <th className="px-4 py-3 text-left">Cloud %</th>
                <th className="px-4 py-3 text-left">MGRS / Platform</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {scenes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Click “Search Scenes” above to query live Sentinel-2 imagery for {selectedRegion?.name}.
                  </td>
                </tr>
              ) : (
                scenes.map((sc) => {
                  const isSel = selectedScene?.id === sc.id;
                  return (
                    <tr key={sc.id} className={isSel ? 'bg-[#EAF5EE]/60' : 'hover:bg-gray-50'}>
                      <td className="px-4 py-3 font-mono font-semibold text-[#17211B]">
                        <div className="flex items-center space-x-1.5">
                          {isSel && <CheckCircle2 size={14} className="text-[#2E7D5B] shrink-0" />}
                          <span>{sc.scene_id}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{sc.acquisition_date.slice(0, 16).replace('T', ' ')} UTC</td>
                      <td className="px-4 py-3">{sc.provider}</td>
                      <td className="px-4 py-3 font-semibold">
                        {sc.cloud_cover !== null ? `${sc.cloud_cover.toFixed(1)}%` : '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {sc.properties_json?.mgrs_tile || '—'} / {sc.properties_json?.platform || 'S2'}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleClipPreview(sc)}
                          className="px-2.5 py-1 rounded border border-[#DFE8E2] bg-white hover:bg-gray-100 font-semibold"
                        >
                          Clip Preview
                        </button>
                        <button
                          onClick={() => {
                            setSelectedScene(sc);
                            navigate('/app/detection');
                          }}
                          className="px-2.5 py-1 rounded bg-[#2E7D5B] hover:bg-[#236348] text-white font-semibold"
                        >
                          Detect →
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SatelliteExplorer;
