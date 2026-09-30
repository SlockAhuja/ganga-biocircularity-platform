import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { timeSeriesData } from '../../data/mockData';
import { Filter } from 'lucide-react';

export default function EnvironmentalIntelligence() {
  const [filter, setFilter] = useState('Monthly');

  // Using the same mock data for simplicity, but simulating different views
  const data = timeSeriesData;

  return (
    <div className="card space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-main-text text-lg">Environmental Intelligence Analytics</h2>
          <p className="text-sm text-secondary-text">Trend analysis across temporal dimensions.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-gray-50 border border-border p-1 rounded-lg">
          <Filter className="w-4 h-4 text-secondary-text ml-2" />
          {['Daily', 'Weekly', 'Monthly', 'Seasonal'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filter === f ? 'bg-white shadow-sm text-primary' : 'text-secondary-text hover:text-main-text'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Hyacinth Coverage vs Biomass */}
        <div className="p-4 bg-gray-50/50 rounded-xl border border-gray-100">
          <h3 className="text-sm font-semibold text-main-text mb-4 text-center">Coverage vs Biomass Trend</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCov" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E7D5B" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2E7D5B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1E9E4" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#68756D' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#68756D' }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Area type="monotone" dataKey="coverage" stroke="#2E7D5B" strokeWidth={2} fillOpacity={1} fill="url(#colorCov)" name="Coverage (%)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Resource Recovery */}
        <div className="p-4 bg-gray-50/50 rounded-xl border border-gray-100">
          <h3 className="text-sm font-semibold text-main-text mb-4 text-center">Estimated Resource Recovery</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1E9E4" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#68756D' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#68756D' }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} cursor={{ fill: 'rgba(46, 125, 91, 0.05)' }} />
                <Bar dataKey="biomass" fill="#5BAE7A" radius={[4, 4, 0, 0]} name="Recovered (tonnes)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
