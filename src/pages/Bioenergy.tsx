import React from 'react';
import { bioenergyData } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame, Zap, Wind } from 'lucide-react';

export const Bioenergy: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Bioenergy Performance</h2>
        <p className="text-[#68756D] mt-1">Anaerobic digestion metrics and bio-CNG conversion potential.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2] flex items-center space-x-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-lg">
              <Flame size={28} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Biochemical Methane Potential (BMP)</p>
              <p className="text-2xl font-bold text-gray-900">312 <span className="text-sm font-normal text-gray-500">mL CH₄/g VS</span></p>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2] flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Wind size={28} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Methane Content</p>
              <p className="text-2xl font-bold text-gray-900">61.2 <span className="text-sm font-normal text-gray-500">%</span></p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2] flex items-center space-x-4">
            <div className="p-3 bg-yellow-50 text-yellow-600 rounded-lg">
              <Zap size={28} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Energy Potential</p>
              <p className="text-2xl font-bold text-gray-900">1,620 <span className="text-sm font-normal text-gray-500">kWh/tonne</span></p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
          <h3 className="text-lg font-bold text-[#17211B] mb-6">Energy Yield Metrics</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={bioenergyData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" stroke="#6B7280" />
                <YAxis dataKey="name" type="category" stroke="#374151" fontWeight={500} width={100} />
                <Tooltip 
                  cursor={{fill: '#F3F4F6'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" fill="#4B8DB8" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex justify-end">
            <span className="inline-block bg-orange-50 text-orange-600 text-xs font-bold px-2 py-1 rounded border border-orange-200 uppercase tracking-wider">Demo Chart</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bioenergy;
