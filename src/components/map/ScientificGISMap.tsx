import React, { useMemo, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Polygon,
  Polyline,
  CircleMarker,
  Popup,
  ImageOverlay,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Layers,
  Ruler,
  Hexagon,
  Square,
  Upload,
  Search,
  Download,
  Check,
  X,
  RotateCcw,
} from 'lucide-react';
import { resolveStorageUrl } from '../../services/api';
import type { CandidatePatch, GroundTruthRecord, RegionAOI } from '../../services/api';

interface ScientificGISMapProps {
  region: RegionAOI | null;
  patches?: CandidatePatch[];
  changeGeoJSON?: any;
  stations?: any[];
  groundTruthRecords?: GroundTruthRecord[];
  harvestingPlans?: any[];
  overlayPaths?: Record<string, any> | null;
  activeOverlayKey?:
    | 'none'
    | 'true_color'
    | 'false_color'
    | 'vegetation_composite'
    | 'ndvi'
    | 'ndwi'
    | 'fai'
    | 'water_mask'
    | 'candidate_mask';
  onSelectPatch?: (patch: CandidatePatch) => void;
  onCreateAOI?: (coordsLatLng: [number, number][]) => Promise<void>;
  onUploadGeoJSONAOI?: (geojson: any) => Promise<void>;
  onMapClickCoord?: (lat: number, lon: number) => void;
  onExportGeoJSON?: () => void;
  heightClass?: string;
}

function haversineMeters(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function geoJsonRingToLatLng(coords: number[][]): [number, number][] {
  return coords.map(([lon, lat]) => [lat, lon]);
}

const PRAYAGRAJ_BOOKMARKS: { name: string; lat: number; lon: number; zoom: number }[] = [
  { name: 'Triveni Sangam', lat: 25.4265, lon: 81.8832, zoom: 14 },
  { name: 'Naini Bridge', lat: 25.412, lon: 81.855, zoom: 14 },
  { name: 'Daraganj Ghat', lat: 25.445, lon: 81.874, zoom: 14 },
  { name: 'Jhunsi Bank', lat: 25.435, lon: 81.905, zoom: 14 },
  { name: 'Phaphamau', lat: 25.485, lon: 81.865, zoom: 14 },
];

const MapViewportSync: React.FC<{
  center: [number, number];
  regionKey?: number;
  jumpTarget: { lat: number; lon: number; zoom: number; ts: number } | null;
}> = ({ center, regionKey, jumpTarget }) => {
  const map = useMap();
  React.useEffect(() => {
    map.setView(center, map.getZoom());
  }, [regionKey]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (jumpTarget) {
      map.setView([jumpTarget.lat, jumpTarget.lon], jumpTarget.zoom);
    }
  }, [jumpTarget, map]);
  return null;
};

const MapInteractionHandler: React.FC<{
  mode: 'inspect' | 'draw_aoi' | 'draw_rect' | 'measure' | 'pick_point';
  onAddPoint: (latlng: [number, number]) => void;
}> = ({ mode, onAddPoint }) => {
  useMapEvents({
    click(e) {
      if (mode !== 'inspect') {
        onAddPoint([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
};

const PRAYAGRAJ_CENTERLINES: [number, number][][] = [
  [
    [25.492, 81.863],
    [25.471, 81.868],
    [25.449, 81.873],
    [25.432, 81.882],
    [25.424, 81.888],
    [25.418, 81.906],
    [25.405, 81.938],
  ],
  [
    [25.401, 81.832],
    [25.412, 81.853],
    [25.420, 81.871],
    [25.424, 81.888],
  ],
];

export const ScientificGISMap: React.FC<ScientificGISMapProps> = ({
  region,
  patches = [],
  changeGeoJSON,
  stations = [],
  groundTruthRecords = [],
  harvestingPlans = [],
  overlayPaths,
  activeOverlayKey = 'candidate_mask',
  onSelectPatch,
  onCreateAOI,
  onUploadGeoJSONAOI,
  onMapClickCoord,
  onExportGeoJSON,
  heightClass = 'h-[560px]',
}) => {
  const mapTilerKey = import.meta.env.VITE_MAPTILER_API_KEY as string | undefined;

  const [basemap, setBasemap] = useState<'satellite' | 'osm' | 'terrain'>('satellite');
  const [showLayersPanel, setShowLayersPanel] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [jumpTarget, setJumpTarget] = useState<{ lat: number; lon: number; zoom: number; ts: number } | null>(null);

  const [layers, setLayers] = useState({
    aoi: true,
    centerlines: true,
    overlay: true,
    candidates: true,
    changes: true,
    stations: true,
    groundTruth: true,
    harvesting: true,
  });

  const [mode, setMode] = useState<'inspect' | 'draw_aoi' | 'draw_rect' | 'measure' | 'pick_point'>('inspect');
  const [draftPoints, setDraftPoints] = useState<[number, number][]>([]);
  const [savingAoi, setSavingAoi] = useState(false);

  const center: [number, number] = region ? [region.center_lat, region.center_lon] : [25.432, 81.88];

  const aoiPositions = useMemo(() => {
    if (!region?.geometry?.coordinates?.[0]) return [];
    return geoJsonRingToLatLng(region.geometry.coordinates[0]);
  }, [region]);

  const overlayImage = useMemo(() => {
    if (!layers.overlay || !overlayPaths || activeOverlayKey === 'none') return null;
    const filename = overlayPaths[activeOverlayKey];
    const bounds = overlayPaths.bounds_wgs84;
    if (!filename || !Array.isArray(bounds) || bounds.length !== 4) return null;
    const url = resolveStorageUrl(filename);
    if (!url) return null;
    return {
      url,
      bounds: [
        [bounds[1], bounds[0]],
        [bounds[3], bounds[2]],
      ] as [[number, number], [number, number]],
    };
  }, [layers.overlay, overlayPaths, activeOverlayKey]);

  const measuredMeters = useMemo(() => {
    if (mode !== 'measure' || draftPoints.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < draftPoints.length; i++) {
      total += haversineMeters(draftPoints[i - 1], draftPoints[i]);
    }
    return total;
  }, [mode, draftPoints]);

  const rectPoints = useMemo(() => {
    if (mode !== 'draw_rect' || draftPoints.length < 2) return null;
    const [a, b] = draftPoints;
    return [
      [a[0], a[1]],
      [a[0], b[1]],
      [b[0], b[1]],
      [b[0], a[1]],
    ] as [number, number][];
  }, [mode, draftPoints]);

  const handleAddPoint = (pt: [number, number]) => {
    if (mode === 'pick_point' && onMapClickCoord) {
      onMapClickCoord(Number(pt[0].toFixed(6)), Number(pt[1].toFixed(6)));
      setMode('inspect');
      return;
    }
    if (mode === 'draw_rect' && draftPoints.length >= 2) {
      setDraftPoints([draftPoints[0], pt]);
      return;
    }
    setDraftPoints((prev) => [...prev, pt]);
  };

  const finishDrawAOI = async () => {
    if (!onCreateAOI) return;
    const pts = mode === 'draw_rect' ? rectPoints : draftPoints;
    if (!pts || pts.length < 3) return;
    setSavingAoi(true);
    try {
      await onCreateAOI(pts);
      setDraftPoints([]);
      setMode('inspect');
    } finally {
      setSavingAoi(false);
    }
  };

  const handleLocationSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    const localMatch = PRAYAGRAJ_BOOKMARKS.find((b) => b.name.toLowerCase().includes(q.toLowerCase()));
    if (localMatch) {
      setJumpTarget({ ...localMatch, ts: Date.now() });
      return;
    }
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q + ' India')}`
      );
      const data = await resp.json();
      if (Array.isArray(data) && data[0]) {
        setJumpTarget({
          lat: parseFloat(data[0].lat),
          lon: parseFloat(data[0].lon),
          zoom: 13,
          ts: Date.now(),
        });
      }
    } catch {
      // ignore network error
    }
  };

  const handleGeoJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadGeoJSONAOI) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const geom = parsed.type === 'FeatureCollection' ? parsed.features?.[0]?.geometry : parsed.type === 'Feature' ? parsed.geometry : parsed;
      if (geom) {
        await onUploadGeoJSONAOI(geom);
      }
    } catch {
      // invalid json ignored
    }
    e.target.value = '';
  };

  const patchColor = (p: CandidatePatch) => {
    if (p.validation_status === 'confirmed_hyacinth') return '#16a34a';
    if (p.validation_status === 'rejected_false_positive') return '#64748b';
    if (p.validation_status === 'uncertain') return '#eab308';
    return '#ea580c';
  };

  const changeColor = (cls: string) => {
    if (cls === 'new') return '#dc2626';
    if (cls === 'disappeared') return '#2563eb';
    if (cls === 'expanded') return '#f97316';
    if (cls === 'reduced') return '#0ea5e9';
    return '#16a34a';
  };

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#DFE8E2] bg-gray-100`}>
      {/* Top-Right GIS Toolbar */}
      <div className="absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur rounded-lg shadow-md border border-gray-200 p-1 flex flex-col space-y-1">
        <button
          type="button"
          onClick={() => setShowLayersPanel(!showLayersPanel)}
          className={`p-2 rounded text-gray-700 hover:bg-gray-100 ${showLayersPanel ? 'bg-[#EAF5EE] text-[#2E7D5B]' : ''}`}
          title="Layer Controls"
        >
          <Layers size={16} />
        </button>
        <button
          type="button"
          onClick={() => setShowSearchBar(!showSearchBar)}
          className={`p-2 rounded text-gray-700 hover:bg-gray-100 ${showSearchBar ? 'bg-[#EAF5EE] text-[#2E7D5B]' : ''}`}
          title="Search / Jump to Prayagraj Location"
        >
          <Search size={16} />
        </button>
        {onCreateAOI && (
          <>
            <button
              type="button"
              onClick={() => {
                setDraftPoints([]);
                setMode(mode === 'draw_aoi' ? 'inspect' : 'draw_aoi');
              }}
              className={`p-2 rounded text-gray-700 hover:bg-gray-100 ${mode === 'draw_aoi' ? 'bg-[#EAF5EE] text-[#2E7D5B]' : ''}`}
              title="Draw Polygon AOI"
            >
              <Hexagon size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftPoints([]);
                setMode(mode === 'draw_rect' ? 'inspect' : 'draw_rect');
              }}
              className={`p-2 rounded text-gray-700 hover:bg-gray-100 ${mode === 'draw_rect' ? 'bg-[#EAF5EE] text-[#2E7D5B]' : ''}`}
              title="Draw Rectangle AOI"
            >
              <Square size={16} />
            </button>
          </>
        )}
        {onUploadGeoJSONAOI && (
          <label className="p-2 rounded text-gray-700 hover:bg-gray-100 cursor-pointer" title="Upload GeoJSON AOI">
            <Upload size={16} />
            <input type="file" accept=".geojson,.json" onChange={handleGeoJsonFile} className="hidden" />
          </label>
        )}
        <button
          type="button"
          onClick={() => {
            setDraftPoints([]);
            setMode(mode === 'measure' ? 'inspect' : 'measure');
          }}
          className={`p-2 rounded text-gray-700 hover:bg-gray-100 ${mode === 'measure' ? 'bg-[#EAF5EE] text-[#2E7D5B]' : ''}`}
          title="Measure Reach Distance"
        >
          <Ruler size={16} />
        </button>
        {onExportGeoJSON && (
          <button
            type="button"
            onClick={onExportGeoJSON}
            className="p-2 rounded text-gray-700 hover:bg-gray-100"
            title="Export GeoJSON"
          >
            <Download size={16} />
          </button>
        )}
      </div>

      {/* Quick Location Search & Prayagraj Bookmarks */}
      {showSearchBar && (
        <div className="absolute top-3 left-14 z-[400] bg-white/95 backdrop-blur rounded-xl shadow-lg border border-gray-200 p-2.5 w-72 text-xs space-y-2">
          <form onSubmit={handleLocationSearch} className="flex space-x-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Ganga reach or place..."
              className="flex-1 border border-gray-200 rounded px-2 py-1 outline-none focus:border-[#2E7D5B]"
            />
            <button type="submit" className="bg-[#2E7D5B] text-white px-2.5 py-1 rounded font-bold">
              Go
            </button>
          </form>
          <div className="flex flex-wrap gap-1">
            {PRAYAGRAJ_BOOKMARKS.map((b) => (
              <button
                key={b.name}
                type="button"
                onClick={() => setJumpTarget({ ...b, ts: Date.now() })}
                className="px-2 py-0.5 rounded bg-[#F6FAF7] border border-[#DFE8E2] hover:border-[#2E7D5B] text-[10px] font-semibold"
              >
                {b.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mode Banner */}
      {mode !== 'inspect' && (
        <div className="absolute bottom-3 right-3 z-[400] bg-[#17211B]/95 text-white text-xs px-3 py-2 rounded-lg shadow flex items-center space-x-3">
          {mode === 'draw_aoi' && (
            <>
              <span>Click vertices ({draftPoints.length} pts)</span>
              {draftPoints.length >= 3 && (
                <button
                  type="button"
                  disabled={savingAoi}
                  onClick={finishDrawAOI}
                  className="bg-[#2E7D5B] hover:bg-[#59A978] px-2 py-1 rounded font-bold flex items-center"
                >
                  <Check size={13} className="mr-1" /> {savingAoi ? 'Saving...' : 'Save AOI'}
                </button>
              )}
            </>
          )}
          {mode === 'draw_rect' && (
            <>
              <span>Click 2 opposite corners ({draftPoints.length}/2)</span>
              {rectPoints && (
                <button
                  type="button"
                  disabled={savingAoi}
                  onClick={finishDrawAOI}
                  className="bg-[#2E7D5B] hover:bg-[#59A978] px-2 py-1 rounded font-bold flex items-center"
                >
                  <Check size={13} className="mr-1" /> {savingAoi ? 'Saving...' : 'Save Rectangle'}
                </button>
              )}
            </>
          )}
          {mode === 'measure' && (
            <span>
              Distance: <strong>{(measuredMeters / 1000).toFixed(3)} km</strong> ({Math.round(measuredMeters)} m)
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setDraftPoints([]);
              setMode('inspect');
            }}
            className="text-gray-300 hover:text-white"
            title="Cancel Tool"
          >
            <X size={14} />
          </button>
          {draftPoints.length > 0 && (
            <button
              type="button"
              onClick={() => setDraftPoints([])}
              className="text-gray-300 hover:text-white"
              title="Reset Points"
            >
              <RotateCcw size={13} />
            </button>
          )}
        </div>
      )}

      {/* Layer Controls Drawer */}
      {showLayersPanel && (
        <div className="absolute top-3 right-14 z-[400] bg-white rounded-xl shadow-lg border border-gray-200 p-3.5 w-60 text-xs space-y-3">
          <div className="font-bold text-[#17211B] uppercase tracking-wider">GIS Layer Controls</div>
          <div className="space-y-1">
            <div className="font-semibold text-gray-500 uppercase text-[10px]">Basemap</div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" checked={basemap === 'satellite'} onChange={() => setBasemap('satellite')} className="accent-[#2E7D5B]" />
              <span>{mapTilerKey ? 'Satellite (MapTiler)' : 'Satellite (Esri Imagery)'}</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" checked={basemap === 'osm'} onChange={() => setBasemap('osm')} className="accent-[#2E7D5B]" />
              <span>Street Map (OSM)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" checked={basemap === 'terrain'} onChange={() => setBasemap('terrain')} className="accent-[#2E7D5B]" />
              <span>Terrain (OpenTopoMap)</span>
            </label>
          </div>
          <div className="pt-2 border-t border-gray-100 space-y-1">
            <div className="font-semibold text-gray-500 uppercase text-[10px]">Scientific Layers</div>
            {[
              { key: 'aoi', label: 'AOI Boundary' },
              { key: 'centerlines', label: 'River Centerlines' },
              { key: 'overlay', label: 'Spectral / Mask Raster' },
              { key: 'candidates', label: 'Candidate Polygons' },
              { key: 'changes', label: 'Change Diff Polygons' },
              { key: 'stations', label: 'CPCB / CWC Stations' },
              { key: 'groundTruth', label: 'Field Ground Truth' },
              { key: 'harvesting', label: 'Harvesting Plans' },
            ].map((item) => (
              <label key={item.key} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={(layers as any)[item.key]}
                  onChange={(e) => setLayers((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                  className="accent-[#2E7D5B]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur rounded-lg shadow border border-gray-200 px-3 py-2 text-[10px] space-y-1">
        <div className="font-bold text-[#17211B] uppercase tracking-wider">Legend</div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#ea580c] inline-block" />
          <span>Potential / Unvalidated</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#16a34a] inline-block" />
          <span>Field-Validated Hyacinth</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#64748b] inline-block" />
          <span>Rejected False Positive</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2563eb] inline-block" />
          <span>Monitoring Station</span>
        </div>
      </div>

      <MapContainer center={center} zoom={13} className="w-full h-full">
        <MapViewportSync center={center} regionKey={region?.id} jumpTarget={jumpTarget} />
        <MapInteractionHandler mode={mode} onAddPoint={handleAddPoint} />

        {basemap === 'satellite' ? (
          mapTilerKey ? (
            <TileLayer
              url={`https://api.maptiler.com/maps/satellite/{z}/{x}/{y}.jpg?key=${mapTilerKey}`}
              attribution="&copy; MapTiler &copy; OpenStreetMap"
            />
          ) : (
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="Tiles &copy; Esri"
            />
          )
        ) : basemap === 'terrain' ? (
          <TileLayer
            url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenTopoMap"
          />
        ) : (
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
        )}

        {layers.centerlines &&
          PRAYAGRAJ_CENTERLINES.map((line, i) => (
            <Polyline
              key={`cl-${i}`}
              positions={line}
              pathOptions={{ color: '#38bdf8', weight: 2.5, dashArray: '6 6', opacity: 0.85 }}
            />
          ))}

        {layers.aoi && aoiPositions.length > 0 && (
          <Polygon
            positions={aoiPositions}
            pathOptions={{ color: '#2E7D5B', weight: 2.5, fillOpacity: 0.04, dashArray: '8 4' }}
          />
        )}

        {overlayImage && <ImageOverlay url={overlayImage.url} bounds={overlayImage.bounds} opacity={0.85} />}

        {layers.candidates &&
          patches.map((patch) => {
            const ring = patch.geometry?.coordinates?.[0];
            if (!ring) return null;
            const color = patchColor(patch);
            return (
              <Polygon
                key={patch.id}
                positions={geoJsonRingToLatLng(ring)}
                pathOptions={{
                  color,
                  weight: 2,
                  fillColor: color,
                  fillOpacity: 0.35,
                  className: 'candidate-patch-polygon',
                }}
                eventHandlers={{
                  click: () => onSelectPatch && onSelectPatch(patch),
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-[#17211B]">{patch.patch_code} — {patch.classification_label || 'Potential Water Hyacinth'}</div>
                    <div>Area: <strong>{patch.area_ha} ha</strong></div>
                    <div>Confidence: {(patch.confidence_score * 100).toFixed(1)}% ({patch.density_class})</div>
                    <div>NDVI: {patch.mean_ndvi} | FAI: {patch.mean_fai}</div>
                    <div>Status: <span className="font-semibold">{patch.validation_status}</span></div>
                  </div>
                </Popup>
              </Polygon>
            );
          })}

        {layers.changes &&
          changeGeoJSON?.features?.map((feat: any, idx: number) => {
            const ring = feat.geometry?.coordinates?.[0];
            if (!ring) return null;
            const cls = feat.properties?.change_class || 'persistent';
            const color = changeColor(cls);
            return (
              <Polygon
                key={`chg-${idx}`}
                positions={geoJsonRingToLatLng(ring)}
                pathOptions={{ color, weight: 2, fillColor: color, fillOpacity: 0.35 }}
              >
                <Popup>
                  <div className="text-xs">
                    <div className="font-bold uppercase">{cls} Patch</div>
                    <div>Code: {feat.properties?.patch_code}</div>
                    <div>Area: {feat.properties?.area_ha} ha</div>
                  </div>
                </Popup>
              </Polygon>
            );
          })}

        {layers.stations &&
          stations.map((st: any) => (
            <CircleMarker
              key={st.station_code || st.id}
              center={[st.latitude, st.longitude]}
              radius={6}
              pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#2563eb', fillOpacity: 0.9 }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <div className="font-bold">{st.name}</div>
                  <div className="text-gray-500">{st.station_code} — {st.source}</div>
                  {st.parameters && (
                    <div>pH: {st.parameters.pH} | DO: {st.parameters.DO_mg_l} mg/L | BOD: {st.parameters.BOD_mg_l} mg/L</div>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {layers.groundTruth &&
          groundTruthRecords.map((gt) => (
            <CircleMarker
              key={`gt-${gt.id}`}
              center={[gt.latitude, gt.longitude]}
              radius={6}
              pathOptions={{
                color: '#17211B',
                weight: 2,
                fillColor: gt.verification_decision === 'confirmed_hyacinth' ? '#22c55e' : '#ef4444',
                fillOpacity: 0.95,
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <div className="font-bold">{gt.plant_species}</div>
                  <div>Decision: <strong>{gt.verification_decision}</strong></div>
                  <div>Coverage: {gt.coverage_percent}%</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {layers.harvesting &&
          harvestingPlans.map((hp) => {
            const p = patches.find((pt) => hp.target_patch_ids_json?.includes(pt.id));
            if (!p) return null;
            return (
              <CircleMarker
                key={`hp-${hp.id}`}
                center={[p.centroid_lat, p.centroid_lon]}
                radius={7}
                pathOptions={{ color: '#fff', weight: 2, fillColor: '#9333ea', fillOpacity: 0.9 }}
              >
                <Popup>
                  <div className="text-xs">
                    <div className="font-bold">{hp.plan_name}</div>
                    <div>Status: {hp.status} • Est: {hp.estimated_recoverable_t} t</div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

        {mode === 'draw_aoi' && draftPoints.length >= 2 && (
          <Polygon positions={draftPoints} pathOptions={{ color: '#f59e0b', weight: 2.5, dashArray: '5 5', fillOpacity: 0.2 }} />
        )}
        {mode === 'draw_rect' && rectPoints && (
          <Polygon positions={rectPoints} pathOptions={{ color: '#f59e0b', weight: 2.5, dashArray: '5 5', fillOpacity: 0.2 }} />
        )}
        {mode === 'measure' && draftPoints.length >= 2 && (
          <Polyline positions={draftPoints} pathOptions={{ color: '#f59e0b', weight: 3 }} />
        )}
        {draftPoints.map((pt, i) => (
          <CircleMarker key={`dp-${i}`} center={pt} radius={4} pathOptions={{ color: '#f59e0b', fillColor: '#fff', fillOpacity: 1 }} />
        ))}
      </MapContainer>
    </div>
  );
};

export default ScientificGISMap;
