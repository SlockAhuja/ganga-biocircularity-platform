import { kpiData, timeSeriesData, mapZones } from '../data/mockData';
import { 
  TrendingUp, Leaf, Activity, Wind, Zap, IndianRupee, Satellite,
  Map as MapIcon, Target
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MapContainer, TileLayer, Polygon, Popup, LayersControl, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useState } from 'react';
import clsx from 'clsx';

export default function Dashboard() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const kpis = [
    { label: 'Biomass Monitored', value: kpiData.biomassMonitored, icon: Leaf, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Hyacinth Coverage', value: kpiData.hyacinthCoverage, icon: Activity, color: 'text-warning', bg: 'bg-warning/10' },
    { label: 'Biogas Potential', value: kpiData.biogasPotential, icon: Zap, color: 'text-blue', bg: 'bg-blue/10' },
    { label: 'Resource Recovery', value: kpiData.resourceRecovery, icon: TrendingUp, color: 'text-secondary', bg: 'bg-secondary/10' },
    { label: 'GHG Reduction', value: kpiData.ghgReduction, icon: Wind, color: 'text-teal-600', bg: 'bg-teal-100' },
    { label: 'Economic Value', value: kpiData.economicValue, icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  ];

  const getPolygonColor = (density: string) => {
    switch (density) {
      case 'Low': return '#5BAE7A'; // Secondary green
      case 'Moderate': return '#E5A23C'; // Warning
      case 'High': return '#F97316'; // Orange
      case 'Very High': return '#D96B6B'; // Danger
      default: return '#5BAE7A';
    }
  };

  // Generate an approximate polygon around a center coordinate
  const generatePolygon = (lat: number, lng: number, size: number): [number, number][] => {
    return [
      [lat - size, lng - size],
      [lat + size, lng - size],
      [lat + size, lng + size],
      [lat - size, lng + size],
    ];
  };

  const activeZone = mapZones.find(z => z.id === selectedZone);

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-main-text">Ganga River Resource Intelligence</h1>
        <p className="text-secondary-text mt-1">Monitor invasive water hyacinth, quantify biomass resources, and explore their potential for circular bioeconomy applications.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="card card-hover flex flex-col items-start gap-3">
            <div className={clsx('p-2 rounded-lg', kpi.bg)}>
              <kpi.icon className={clsx('w-5 h-5', kpi.color)} />
            </div>
            <div>
              <p className="text-xs text-secondary-text font-medium">{kpi.label}</p>
              <h3 className="text-xl font-bold text-main-text mt-1">{kpi.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Map */}
        <div className="xl:col-span-2 space-y-4">
          <div className="card p-0 overflow-hidden flex flex-col h-[600px] relative border-border">
            <div className="p-4 border-b border-border bg-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapIcon className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-main-text">Ganga River Monitoring Map</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-light-green text-primary px-2 py-1 rounded font-medium">DEMO DATA</span>
              </div>
            </div>
            
            <div className="flex-1 relative bg-blue-50">
              <MapContainer 
                center={[25.4358, 81.8463]} 
                zoom={13} 
                zoomControl={false}
                style={{ height: '100%', width: '100%' }}
              >
                <ZoomControl position="bottomright" />
                <LayersControl position="topright">
                  <LayersControl.BaseLayer checked name="Map">
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    />
                  </LayersControl.BaseLayer>
                  <LayersControl.BaseLayer name="Satellite (Demo)">
                    <TileLayer
                      attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
                      url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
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
                    eventHandlers={{
                      click: () => {
                        setSelectedZone(zone.id);
                      }
                    }}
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
              </MapContainer>
              
              {/* Floating Map Legend */}
              <div className="absolute bottom-6 left-6 z-[400] glass-panel rounded-lg p-3 shadow-lg text-sm">
                <p className="font-semibold text-main-text mb-2 text-xs uppercase tracking-wide">Hyacinth Density</p>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-secondary"></div><span>Low</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-warning"></div><span>Moderate</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-[#F97316]"></div><span>High</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-danger"></div><span>Very High</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Side Panels */}
        <div className="space-y-6">
          {/* Selected Zone Analysis */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-main-text flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Zone Analysis
            </h2>
            
            {activeZone ? (
              <div className="space-y-4">
                <div className="p-3 bg-light-green/50 border border-border rounded-lg">
                  <p className="font-medium text-main-text">{activeZone.name}</p>
                  <p className="text-xs text-secondary-text">Coordinates: {activeZone.coordinates.join(', ')}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg border border-border">
                    <p className="text-xs text-secondary-text mb-1">Total Area</p>
                    <p className="font-semibold text-main-text">{activeZone.area} ha</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-border">
                    <p className="text-xs text-secondary-text mb-1">Coverage</p>
                    <p className="font-semibold text-main-text">{activeZone.coverageHa} ha ({activeZone.coveragePercent}%)</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-border">
                    <p className="text-xs text-secondary-text mb-1">Est. Biomass</p>
                    <p className="font-semibold text-primary">{activeZone.estimatedBiomass} tonnes</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-border">
                    <p className="text-xs text-secondary-text mb-1">AI Confidence</p>
                    <p className="font-semibold text-main-text">{activeZone.confidence}%</p>
                  </div>
                </div>
                
                <button className="w-full py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-colors">
                  View Detailed Analysis &rarr;
                </button>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center p-4 border border-dashed border-border rounded-lg bg-gray-50/50">
                <MapIcon className="w-8 h-8 text-secondary-text mb-2 opacity-50" />
                <p className="text-sm text-secondary-text">Select a monitoring zone on the map to view detailed analysis.</p>
              </div>
            )}
          </div>

          {/* Remote Sensing Panel */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-main-text flex items-center gap-2">
              <Satellite className="w-5 h-5 text-blue" />
              Remote Sensing Analysis
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm text-secondary-text">Satellite</span>
                <span className="text-sm font-medium text-main-text">Sentinel-2</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm text-secondary-text">Observation</span>
                <span className="text-sm font-medium text-main-text">Demo Observation</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm text-secondary-text">Resolution</span>
                <span className="text-sm font-medium text-main-text">10 m</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm text-secondary-text">Cloud Cover</span>
                <span className="text-sm font-medium text-main-text">4.2%</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-secondary-text">Status</span>
                <span className="text-xs font-semibold bg-blue/10 text-blue px-2 py-1 rounded">SIMULATED</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Time Series Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-semibold text-main-text">Hyacinth Distribution Over Time</h2>
            <p className="text-sm text-secondary-text">Simulated historical data for area and estimated biomass.</p>
          </div>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeriesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-secondary-text)' }} dy={10} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-secondary-text)' }} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-secondary-text)' }} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Area yAxisId="left" type="monotone" dataKey="area" name="Coverage Area (ha)" stroke="var(--color-primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorArea)" />
              <Area yAxisId="right" type="monotone" dataKey="biomass" name="Biomass (tonnes)" stroke="var(--color-warning)" strokeWidth={2} fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
