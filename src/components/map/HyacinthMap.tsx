import React from 'react';
import { MapContainer, TileLayer, Polygon, CircleMarker, Popup, LayersControl, FeatureGroup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { mapCenter, hyacinthPatches, monitoringStations, getDensityColor } from '../../data/mapData';
import { Maximize, Crosshair, Ruler, Hexagon } from 'lucide-react';

const { BaseLayer, Overlay } = LayersControl;

export const HyacinthMap: React.FC = () => {

  return (
    <div className="relative w-full h-full bg-gray-100 rounded-xl overflow-hidden border border-[#DFE8E2]">
      {/* Map Tools Overlay */}
      <div className="absolute top-4 right-4 z-[400] flex flex-col space-y-2">
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-1 flex flex-col">
          <button className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Locate Me"><Crosshair size={18} /></button>
          <div className="h-px bg-gray-200 my-1"></div>
          <button className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Measure Distance"><Ruler size={18} /></button>
          <button className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Select Zone"><Hexagon size={18} /></button>
          <div className="h-px bg-gray-200 my-1"></div>
          <button className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Fullscreen"><Maximize size={18} /></button>
        </div>
      </div>

      {/* Custom Legend Overlay */}
      <div className="absolute bottom-6 right-4 z-[400] bg-white rounded-lg shadow-md border border-gray-200 p-4 w-48">
        <h4 className="text-xs font-bold text-gray-700 mb-3 uppercase tracking-wider">Hyacinth Density</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-[#D96B6B] mr-2"></span> Very High</div>
          <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-[#E4A044] mr-2"></span> High</div>
          <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-[#FACC15] mr-2"></span> Moderate</div>
          <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-[#59A978] mr-2"></span> Low</div>
        </div>
      </div>

      {/* Map Info Overlay */}
      <div className="absolute top-4 left-4 z-[400] bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden w-64">
        <div className="bg-[#2E7D5B] text-white px-4 py-2 text-sm font-semibold flex items-center justify-between">
          <span>GIS & Remote Sensing</span>
          <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded uppercase tracking-wider">Demo Data</span>
        </div>
        <div className="p-3 text-xs space-y-2">
          <div className="flex justify-between border-b border-gray-100 pb-1">
            <span className="text-gray-500">Observation Date</span>
            <span className="font-medium">24 May 2026</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-1">
            <span className="text-gray-500">Satellite</span>
            <span className="font-medium">Sentinel-2</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-1">
            <span className="text-gray-500">Spatial Res.</span>
            <span className="font-medium">10 m</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-1">
            <span className="text-gray-500">Cloud Cover</span>
            <span className="font-medium">4.2%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Mapping Accuracy</span>
            <span className="font-medium text-green-600">92.4%</span>
          </div>
        </div>
      </div>

      <MapContainer 
        center={mapCenter} 
        zoom={13} 
        style={{ height: '100%', width: '100%', zIndex: 10 }}
        zoomControl={true}
      >
        <LayersControl position="bottomleft">
          <BaseLayer checked name="Satellite (Esri)">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
            />
          </BaseLayer>
          <BaseLayer name="Street (OSM)">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
          </BaseLayer>

          <Overlay checked name="Water Hyacinth Patches">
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
                        <h4 className="font-bold text-[#2E7D5B] border-b pb-1 mb-2">Patch Details</h4>
                        <p className="text-sm"><strong>Density:</strong> {feature.properties.density}</p>
                        <p className="text-sm"><strong>Area:</strong> {feature.properties.area}</p>
                        <p className="text-sm"><strong>Location:</strong> {feature.properties.station}</p>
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
                  radius={8}
                  pathOptions={{ color: '#ffffff', fillColor: '#2E7D5B', fillOpacity: 1, weight: 2 }}
                >
                  <Popup>
                    <div className="w-48">
                      <div className="bg-[#2E7D5B] text-white -mx-5 -mt-4 px-3 py-2 mb-2 rounded-t font-semibold">
                        {station.id} - {station.name}
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Coverage:</span>
                          <span className="font-medium">{station.coverage}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Status:</span>
                          <span className={`font-medium ${station.status === 'High' || station.status === 'Very High' ? 'text-red-500' : 'text-green-500'}`}>
                            {station.status}
                          </span>
                        </div>
                        <div className="flex justify-between border-t mt-2 pt-2">
                          <span className="text-gray-500">Water Quality:</span>
                          <span className="font-medium">Good</span>
                        </div>
                      </div>
                    </div>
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
