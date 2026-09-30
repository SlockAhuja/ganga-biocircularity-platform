import React from 'react';
import { Leaf, Droplets, ArrowUpRight, Scale } from 'lucide-react';

export const Biomass: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Biomass & Harvesting</h2>
        <p className="text-[#68756D] mt-1">Monitor water hyacinth collection, characteristics, and daily biomass yields.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-[#EAF5EE] text-[#2E7D5B] rounded-lg"><Scale size={24} /></div>
            <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-1 rounded-full">+12%</span>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Daily Harvest</h3>
          <p className="text-2xl font-bold text-[#17211B] mt-1">8,450 <span className="text-sm text-gray-500 font-medium">kg/day</span></p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Droplets size={24} /></div>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Moisture Content</h3>
          <p className="text-2xl font-bold text-[#17211B] mt-1">92.1 <span className="text-sm text-gray-500 font-medium">%</span></p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Leaf size={24} /></div>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Volatile Solids (VS)</h3>
          <p className="text-2xl font-bold text-[#17211B] mt-1">72.3 <span className="text-sm text-gray-500 font-medium">% TS</span></p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><ArrowUpRight size={24} /></div>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">C/N Ratio</h3>
          <p className="text-2xl font-bold text-[#17211B] mt-1">24.6</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
          <h3 className="text-lg font-bold text-[#17211B] mb-4">Harvesting Operations</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-700">Removal Efficiency</span>
                <span className="font-bold text-[#2E7D5B]">73.8%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-[#2E7D5B] h-2.5 rounded-full" style={{ width: '73.8%' }}></div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 font-medium uppercase mb-1">Frequency</p>
                <p className="font-bold text-gray-900">Daily</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 font-medium uppercase mb-1">Labour Required</p>
                <p className="font-bold text-gray-900">15–20 / day</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 font-medium uppercase mb-1">Energy Use (Diesel)</p>
                <p className="font-bold text-gray-900">6.2 L / day</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 font-medium uppercase mb-1">Equipment</p>
                <p className="font-bold text-gray-900">2 Harvesters</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2] flex flex-col items-center justify-center">
           <div className="text-center p-8">
             <div className="bg-orange-50 text-orange-600 p-4 rounded-full inline-flex mb-4">
                <Leaf size={48} />
             </div>
             <h3 className="text-xl font-bold text-gray-800 mb-2">Biomass Yield Chart</h3>
             <p className="text-gray-500 mb-4 text-sm max-w-sm mx-auto">This section will visualize daily harvesting trends over time using Recharts when connected to the backend API.</p>
             <span className="inline-block bg-orange-100 text-orange-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Demo Placeholder</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Biomass;
