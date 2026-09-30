import React, { useState } from 'react';
import { MapContainer, TileLayer, Polygon, CircleMarker, Popup, LayersControl, FeatureGroup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { mapCenter, hyacinthPatches, monitoringStations, getDensityColor } from '../../data/mapData';
import { Maximize, Crosshair, Ruler, Hexagon, Layers } from 'lucide-react';

const { BaseLayer, Overlay } = LayersControl;

export const HyacinthMap: React.FC = () => {
  const [showLayers, setShowLayers] = useState(false);

  return (
    <div className="relative w-full h-full bg-gray-100 overflow-hidden">
      
      {/* MAP TOOLBAR - Clean & Minimal */}
      <div className="absolute top-4 right-4 z-[400] bg-white rounded-lg shadow-md border border-gray-200 p-1 flex flex-col space-y-1">
        <button 
          onClick={() => setShowLayers(!showLayers)}
          className={`p-2 rounded text-gray-700 hover:bg-gray-100 ${showLayers ? 'bg-gray-100 text-[#2E7D5B]' : ''}`} 
          title="Layers"
        >
          <Layers size={18} />
        </button>
        <button className="p-2 rounded text-gray-700 hover:bg-gray-100" title="Measure">
          <Ruler size={18} />
        </button>
        <button className="p-2 rounded text-gray-700 hover:bg-gray-100" title="Select Zone">
          <Hexagon size={18} />
        </button>
        <div className="h-px bg-gray-200 my-1 mx-2"></div>
        <button className="p-2 rounded text-gray-700 hover:bg-gray-100" title="Locate Me">
          <Crosshair size={18} />
        </button>
        <button className="p-2 rounded text-gray-700 hover:bg-gray-100" title="Fullscreen">
          <Maximize size={18} />
        </button>
      </div>

      {/* FLOATING LAYERS MENU */}
      {showLayers && (
        <div className="absolute top-4 right-16 z-[400] bg-white rounded-lg shadow-lg border border-gray-200 p-4 w-56 text-sm">
          <h4 className="font-bold text-gray-800 uppercase tracking-wider text-xs mb-3">Map Layers</h4>
          
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-gray-600 mb-2 text-xs uppercase">Base</p>
              <div className="space-y-1">
                <label className="flex items-center space-x-2">
                  <input type="radio" name="base" className="accent-[#2E7D5B]" defaultChecked />
                  <span>Satellite (Esri)</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="radio" name="base" className="accent-[#2E7D5B]" />
                  <span>Standard (OSM)</span>
                </label>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <p className="font-semibold text-gray-600 mb-2 text-xs uppercase">Analysis</p>
              <div className="space-y-1">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="accent-[#2E7D5B]" defaultChecked />
                  <span>Hyacinth Polygons</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="accent-[#2E7D5B]" defaultChecked />
                  <span>Monitoring Stations</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="accent-[#2E7D5B]" />
                  <span>Harvesting Zones</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPACT LEGEND */}
      <div className="absolute bottom-4 left-4 z-[400] bg-white rounded-lg shadow-md border border-gray-200 p-3 opacity-90 hover:opacity-100 transition-opacity">
        <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Density</h4>
        <div className="space-y-1 text-xs font-medium text-gray-700">
          <div className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-[#D96B6B] mr-2"></span> Very High</div>
          <div className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-[#E4A044] mr-2"></span> High</div>
          <div className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-[#FACC15] mr-2"></span> Moderate</div>
          <div className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-[#59A978] mr-2"></span> Low</div>
        </div>
      </div>

      <MapContainer 
        center={mapCenter} 
        zoom={13} 
        style={{ height: '100%', width: '100%', zIndex: 10 }}
        zoomControl={false} // Hidden to use custom or rely on scroll
      >
        <LayersControl position="bottomleft">
          <BaseLayer checked name="Satellite (Esri)">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="&copy; Esri"
            />
          </BaseLayer>
          <BaseLayer name="Standard (OSM)">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap"
            />
          </BaseLayer>

          <Overlay checked name="Hyacinth Polygons">
            <FeatureGroup>
              {hyacinthPatches.features.map((feature, idx) => {
                const positions = feature.geometry.coordinates[0].map(coord => [coord[1], coord[0]] as [number, number]);
                return (
                  <Polygon 
                    key={idx} 
                    positions={positions} 
                    pathOptions={{ 
                      color: getDensityColor(feature.properties.density),
                      fillColor: getDensityColor(feature.properties.density),
                      fillOpacity: 0.6,
                      weight: 2
                    }}
                  >
                    <Popup>
                      <div className="p-1">
                        <h4 className="font-bold text-[#2E7D5B] border-b pb-1 mb-2">Zone: {feature.properties.station}</h4>
                        <p className="text-sm"><strong>Density:</strong> {feature.properties.density}</p>
                        <p className="text-sm"><strong>Area:</strong> {feature.properties.area}</p>
                      </div>
                    </Popup>
                  </Polygon>
                );
              })}
            </FeatureGroup>
          </Overlay>

          <Overlay checked name="Monitoring Stations">
            <FeatureGroup>
              {monitoringStations.map(station => (
                <CircleMarker 
                  key={station.id}
                  center={[station.coordinates[0], station.coordinates[1]]} 
                  radius={6}
                  pathOptions={{ color: '#ffffff', fillColor: '#2E7D5B', fillOpacity: 1, weight: 2 }}
                >
                  <Popup>
                    <div className="font-semibold text-[#17211B] border-b pb-1 mb-1">{station.id} - {station.name}</div>
                    <div className="text-xs">Coverage: {station.coverage}%</div>
                  </Popup>
                </CircleMarker>
              ))}
            </FeatureGroup>
          </Overlay>
        </LayersControl>
      </MapContainer>
    </div>
  );
};

export default HyacinthMap;
