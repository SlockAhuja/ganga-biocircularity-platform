import { bioenergyPotential } from '../data/mockData';
import { Zap, Battery, Flame, Car, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Bioenergy() {
  const chartData = [
    { name: 'Zone 01', potential: 1200 },
    { name: 'Zone 07', potential: 3400 },
    { name: 'Zone 12', potential: 5800 },
    { name: 'Zone 15', potential: 2100 },
  ];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-main-text">Bioenergy Potential</h1>
        <p className="text-secondary-text mt-1">Estimated energy generation from anaerobic digestion of harvested biomass.</p>
      </div>

      <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-warning">Simulation Mode</h3>
          <p className="text-sm text-warning/80 mt-1">Bioenergy yields are theoretical estimates based on biochemical methane potential (BMP) standard values. Not verified with field digesters.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-5 h-5 text-danger" />
            <p className="text-sm text-secondary-text font-medium">Biogas Potential</p>
          </div>
          <p className="text-xl font-bold text-main-text">{bioenergyPotential.biogasPotential}</p>
        </div>
        
        <div className="card">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-blue" />
            <p className="text-sm text-secondary-text font-medium">Methane Yield</p>
          </div>
          <p className="text-xl font-bold text-main-text">{bioenergyPotential.methaneYield}</p>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-2">
            <Battery className="w-5 h-5 text-primary" />
            <p className="text-sm text-secondary-text font-medium">Energy Potential</p>
          </div>
          <p className="text-xl font-bold text-main-text">{bioenergyPotential.energyPotential}</p>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-2">
            <Car className="w-5 h-5 text-emerald-600" />
            <p className="text-sm text-secondary-text font-medium">Bio-CNG Potential</p>
          </div>
          <p className="text-xl font-bold text-main-text">{bioenergyPotential.bioCngPotential}</p>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-main-text mb-6">Estimated Energy Potential by Zone (kWh/day)</h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-secondary-text)' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-secondary-text)' }} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                cursor={{ fill: 'var(--color-light-green)', opacity: 0.4 }}
              />
              <Bar dataKey="potential" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
