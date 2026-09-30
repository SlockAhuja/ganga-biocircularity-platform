import React from 'react';
import { Tractor, Users, Fuel, Activity } from 'lucide-react';

export const Harvesting: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Harvesting Operations</h2>
        <p className="text-[#68756D] mt-1">Manage and track water hyacinth collection logistics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-[#EAF5EE] text-[#2E7D5B] rounded-lg"><Tractor size={24} /></div>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Active Equipment</h3>
          <p className="text-2xl font-bold text-[#17211B] mt-1">2 <span className="text-sm text-gray-500 font-medium">Harvesters</span></p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Users size={24} /></div>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Daily Labor Force</h3>
          <p className="text-2xl font-bold text-[#17211B] mt-1">15-20 <span className="text-sm text-gray-500 font-medium">Workers</span></p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Fuel size={24} /></div>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Energy Use</h3>
          <p className="text-2xl font-bold text-[#17211B] mt-1">6.2 <span className="text-sm text-gray-500 font-medium">L Diesel/day</span></p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Activity size={24} /></div>
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Removal Efficiency</h3>
          <p className="text-2xl font-bold text-[#17211B] mt-1">73.8%</p>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2] h-[400px] flex items-center justify-center">
         <div className="text-center">
            <Tractor size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-600">Harvesting Zones & Routes</h3>
            <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">This module will display active harvesting sectors, daily operational logs, and live tracker maps of collection vessels.</p>
         </div>
      </div>
    </div>
  );
};

export default Harvesting;
