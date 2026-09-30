import { kpiData, mapZones } from '../data/mockData';
import { 
  Leaf, Activity, Wind, Zap, IndianRupee, Satellite,
  Map as MapIcon, Target, Search, Ruler, Square, RotateCcw
} from 'lucide-react';
import { MapContainer, TileLayer, Polygon, Popup, LayersControl, ZoomControl, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useState } from 'react';
import clsx from 'clsx';
import AdvancedKPI from '../components/dashboard/AdvancedKPI';
import TimeSlider from '../components/map/TimeSlider';
import BeforeAfterMap from '../components/map/BeforeAfterMap';

export default function Dashboard() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mockMeasurement, setMockMeasurement] = useState<boolean>(false);

  const kpis = [
    { label: 'Biomass Monitored', data: kpiData.biomassMonitored, icon: Leaf, color: 'text-primary', bg: 'bg-primary/10', trendUp: true },
    { label: 'Hyacinth Coverage', data: kpiData.hyacinthCoverage, icon: Activity, color: 'text-warning', bg: 'bg-warning/10', trendUp: false },
    { label: 'Biogas Potential', data: kpiData.biogasPotential, icon: Zap, color: 'text-blue', bg: 'bg-blue/10', trendUp: true },
    { label: 'Resource Recovery', data: kpiData.resourceRecovery, icon: RotateCcw, color: 'text-secondary', bg: 'bg-secondary/10', trendUp: true },
    { label: 'GHG Reduction', data: kpiData.ghgReduction, icon: Wind, color: 'text-teal-600', bg: 'bg-teal-100', trendUp: true },
    { label: 'Economic Value', data: kpiData.economicValue, icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-100', trendUp: true },
  ];

  const getPolygonColor = (density: string) => {
    switch (density) {
      case 'Low': return '#5BAE7A';
      case 'Moderate': return '#E5A23C';
      case 'High': return '#F97316';
      case 'Very High': return '#D96B6B';
      default: return '#5BAE7A';
    }
  };

  const generatePolygon = (lat: number, lng: number, size: number): [number, number][] => {
    return [
      [lat - size, lng - size],
      [lat + size, lng - size],
      [lat + size, lng + size],
      [lat - size, lng + size],
    ];
  };

  const activeZone = mapZones.find(z => z.id === selectedZone);

  const toggleDraw = () => {
    setIsDrawing(!isDrawing);
    if (!isDrawing) {
      setTimeout(() => {
        setMockMeasurement(true);
        setIsDrawing(false);
      }, 1500);
    }
  };

  return (
    <div className="space-y-6 fade-in pb-10">
      <div>
        <h1 className="text-2xl font-bold text-main-text">Ganga River Resource Intelligence</h1>
        <p className="text-secondary-text mt-1">Satellite-inspired environmental monitoring and circular bioeconomy intelligence for the Ganga River.</p>
      </div>

      {/* Advanced KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi, idx) => (
          <AdvancedKPI 
            key={idx}
            label={kpi.label}
            value={kpi.data.value}
            unit={kpi.data.unit}
            trend={kpi.data.trend}
            sparkline={kpi.data.sparkline}
            status={kpi.data.status}
            icon={kpi.icon}
            color={kpi.color}
            bg={kpi.bg}
            trendUp={kpi.trendUp}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Map */}
        <div className="xl:col-span-2 space-y-4">
          <div className="card p-0 overflow-hidden flex flex-col h-[650px] relative border-border shadow-sm">
            
            {/* Map Header */}
            <div className="px-4 py-3 border-b border-border bg-white flex items-center justify-between z-20">
              <div className="flex items-center gap-2">
                <MapIcon className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-main-text">Ganga River Spatial Intelligence</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-light-green text-primary px-2.5 py-1 rounded-full font-bold uppercase tracking-wide border border-primary/20">DEMO DATA</span>
              </div>
            </div>
            
            {/* Map Area */}
            <div className="flex-1 relative bg-blue-50">
              <MapContainer 
                center={[25.4358, 81.8463]} 
                zoom={14} 
                zoomControl={false}
                style={{ height: '100%', width: '100%', cursor: isDrawing ? 'crosshair' : 'grab' }}
              >
                <ZoomControl position="topright" />
                
                <LayersControl position="topright">
                  <LayersControl.BaseLayer name="Satellite">
                    <TileLayer
                      attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
                      url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    />
                  </LayersControl.BaseLayer>
                  <LayersControl.BaseLayer checked name="Terrain">
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    />
                  </LayersControl.BaseLayer>
                </LayersControl>

                {mapZones.map((zone) => (
                  <Polygon 
                    key={zone.id}
                    positions={generatePolygon(zone.coordinates[0], zone.coordinates[1], 0.005)}
                    pathOptions={{ 
                      color: getPolygonColor(zone.density), 
                      fillColor: getPolygonColor(zone.density),
                      fillOpacity: selectedZone === zone.id ? 0.7 : 0.4,
                      weight: selectedZone === zone.id ? 3 : 1
                    }}
                    eventHandlers={{ click: () => setSelectedZone(zone.id) }}
                  >
                    <Popup>
                      <div className="font-sans">
                        <p className="font-bold mb-1">{zone.name}</p>
                        <p className="text-sm">Density: {zone.density}</p>
                        <p className="text-sm">Coverage: {zone.coveragePercent}%</p>
                      </div>
                    </Popup>
                  </Polygon>
                ))}

                {/* Sampling Locations */}
                <CircleMarker center={[25.4358, 81.8463]} radius={6} pathOptions={{ color: 'white', fillColor: '#3b82f6', fillOpacity: 1, weight: 2 }}>
                  <Popup>
                    <div className="p-1">
                      <p className="font-bold border-b pb-1 mb-1 text-sm">Monitoring Station PRY-07</p>
                      <p className="text-xs text-gray-600">Water Quality: <span className="font-medium text-emerald-600">Good</span></p>
                      <p className="text-xs text-gray-600 mt-1">Hyacinth Coverage: 64.2%</p>
                      <p className="text-xs text-gray-600 mt-1">Last Obs: 24 May 2026</p>
                    </div>
                  </Popup>
                </CircleMarker>
                
              </MapContainer>

              {/* Advanced Controls Toolbar */}
              <div className="absolute left-4 top-4 z-[400] flex flex-col gap-2">
                <div className="glass-panel rounded-lg shadow-sm flex flex-col overflow-hidden">
                  <button className="p-2 hover:bg-black/5 text-main-text transition-colors border-b border-border" title="Locate"><Search className="w-4 h-4" /></button>
                  <button className="p-2 hover:bg-black/5 text-main-text transition-colors border-b border-border" title="Measure Distance"><Ruler className="w-4 h-4" /></button>
                  <button 
                    onClick={toggleDraw}
                    className={clsx("p-2 transition-colors", isDrawing ? "bg-primary text-white" : "hover:bg-black/5 text-main-text")}
                    title="Draw Polygon"
                  ><Square className="w-4 h-4" /></button>
                </div>
              </div>
              
              {/* Floating Map Legend */}
              <div className="absolute bottom-24 left-4 z-[400] glass-panel rounded-lg p-3 shadow-sm text-sm border border-white/40">
                <p className="font-semibold text-main-text mb-2 text-[10px] uppercase tracking-wider">Hyacinth Density</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-secondary shadow-sm"></div><span className="text-xs font-medium">Low</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-warning shadow-sm"></div><span className="text-xs font-medium">Moderate</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-[#F97316] shadow-sm"></div><span className="text-xs font-medium">High</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-danger shadow-sm"></div><span className="text-xs font-medium">Very High</span></div>
                </div>
              </div>

              {/* Mock Measurement Popup */}
              {mockMeasurement && (
                <div className="absolute top-4 right-14 z-[400] w-64 bg-white border border-border shadow-lg rounded-xl p-4 animate-in slide-in-from-right-4 fade-in">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-sm">SELECTED REGION</h3>
                    <button onClick={() => setMockMeasurement(false)} className="text-gray-400 hover:text-gray-700">&times;</button>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between border-b pb-1"><span className="text-gray-500">Area</span><span className="font-medium">18.42 ha</span></div>
                    <div className="flex justify-between border-b pb-1"><span className="text-gray-500">Perimeter</span><span className="font-medium">2.71 km</span></div>
                    <div className="flex justify-between border-b pb-1"><span className="text-gray-500">Hyacinth Area</span><span className="font-medium">11.83 ha</span></div>
                    <div className="flex justify-between pb-1"><span className="text-gray-500">Coverage</span><span className="font-medium text-warning">64.2%</span></div>
                  </div>
                </div>
              )}

              {/* Time Machine */}
              <TimeSlider />
            </div>
          </div>
        </div>

        {/* Side Panels */}
        <div className="space-y-6">
          
          {/* Scientific Analysis Panel */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-main-text flex items-center gap-2 text-sm uppercase tracking-wider">
              <Satellite className="w-4 h-4 text-blue" />
              Remote Sensing Analysis
            </h2>
            
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <span className="text-xs text-secondary-text">Platform</span>
                <span className="text-xs font-semibold bg-gray-100 px-2 py-0.5 rounded">Sentinel-2</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <span className="text-xs text-secondary-text">Observation</span>
                <span className="text-xs font-medium text-main-text">24 May 2026</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <span className="text-xs text-secondary-text">Resolution</span>
                <span className="text-xs font-medium text-main-text">10 m</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <span className="text-xs text-secondary-text">Cloud Cover</span>
                <span className="text-xs font-medium text-emerald-600">4.2%</span>
              </div>
              
              <div className="pt-2 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-gray-700">Water Mask</span>
                  <span className="text-emerald-500 font-bold text-xs">✓</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-gray-700">Vegetation Detection</span>
                  <span className="text-emerald-500 font-bold text-xs">✓</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-gray-700">Hyacinth Detection</span>
                  <span className="text-emerald-500 font-bold text-xs">✓</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-gray-700">Density Classification</span>
                  <span className="text-emerald-500 font-bold text-xs">✓</span>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-secondary-text">Detection Confidence</span>
                  <span className="font-bold text-main-text">93.4%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div className="bg-primary h-1.5 rounded-full" style={{ width: '93.4%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Selected Zone Analysis */}
          <div className="card space-y-4 bg-gradient-to-b from-white to-light-green/20">
            <h2 className="font-semibold text-main-text flex items-center gap-2 text-sm uppercase tracking-wider">
              <Target className="w-4 h-4 text-primary" />
              Zone Details
            </h2>
            
            {activeZone ? (
              <div className="space-y-4 animate-in fade-in">
                <div className="p-3 bg-white border border-primary/20 rounded-lg shadow-sm">
                  <p className="font-bold text-main-text text-sm">{activeZone.name}</p>
                  <p className="text-[10px] text-secondary-text font-mono mt-0.5">{activeZone.coordinates.join(', ')}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 bg-white rounded-lg border border-border shadow-sm">
                    <p className="text-[10px] text-secondary-text mb-0.5 uppercase">Area</p>
                    <p className="font-semibold text-main-text text-sm">{activeZone.area} ha</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-border shadow-sm">
                    <p className="text-[10px] text-secondary-text mb-0.5 uppercase">Coverage</p>
                    <p className="font-semibold text-main-text text-sm">{activeZone.coverageHa} ha</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-border shadow-sm">
                    <p className="text-[10px] text-secondary-text mb-0.5 uppercase">Est. Biomass</p>
                    <p className="font-semibold text-primary text-sm">{activeZone.estimatedBiomass} t</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-border shadow-sm">
                    <p className="text-[10px] text-secondary-text mb-0.5 uppercase">Confidence</p>
                    <p className="font-semibold text-main-text text-sm">{activeZone.confidence}%</p>
                  </div>
                </div>
                
                <button className="w-full py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-colors shadow-sm">
                  Run Detailed Assessment
                </button>
              </div>
            ) : (
              <div className="h-40 flex flex-col items-center justify-center text-center p-4 border border-dashed border-border rounded-lg bg-white/50">
                <MapIcon className="w-6 h-6 text-secondary-text mb-2 opacity-40" />
                <p className="text-xs text-secondary-text">Select a monitoring zone on the map to view precise spatial details.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <BeforeAfterMap />

    </div>
  );
}
