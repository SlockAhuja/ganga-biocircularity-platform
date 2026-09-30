import React from 'react';
import HyacinthMap from '../components/map/HyacinthMap';
import { Layers, Activity, Calendar, Download } from 'lucide-react';

export const RiverMonitoring: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#17211B]">River & Map Monitoring</h2>
          <p className="text-[#68756D] mt-1">Satellite-based tracking of water hyacinth distribution along the Ganga river.</p>
        </div>
        
        <div className="mt-4 md:mt-0 flex space-x-3">
          <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 flex items-center shadow-sm text-sm">
            <Calendar size={16} className="text-gray-500 mr-2" />
            <select className="bg-transparent border-none outline-none font-medium text-gray-700">
              <option>24 May 2026</option>
              <option>15 May 2026</option>
              <option>01 May 2026</option>
            </select>
          </div>
          <button className="bg-[#2E7D5B] text-white px-4 py-2 rounded-lg flex items-center shadow-sm text-sm hover:bg-[#236348] transition-colors">
            <Download size={16} className="mr-2" />
            Export Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 h-[600px] flex flex-col bg-white rounded-xl shadow-sm border border-[#DFE8E2] p-1">
          <div className="flex-1 relative">
            <HyacinthMap />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-[#DFE8E2]">
            <h3 className="text-lg font-bold text-[#17211B] flex items-center border-b pb-3 mb-4">
              <Layers size={18} className="mr-2 text-[#2E7D5B]" />
              Layer Controls
            </h3>
            
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Base Map</h4>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input type="radio" name="base" className="text-[#2E7D5B] focus:ring-[#2E7D5B]" defaultChecked />
                    <span>Satellite Imagery (Esri)</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="radio" name="base" className="text-[#2E7D5B] focus:ring-[#2E7D5B]" />
                    <span>Street Map (OSM)</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <h4 className="font-semibold text-gray-700 mb-2">Analysis Layers</h4>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded text-[#2E7D5B] focus:ring-[#2E7D5B]" defaultChecked />
                    <span>Water Hyacinth Patches</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded text-[#2E7D5B] focus:ring-[#2E7D5B]" defaultChecked />
                    <span>Monitoring Stations</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded text-[#2E7D5B] focus:ring-[#2E7D5B]" />
                    <span>Harvesting Zones</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-[#DFE8E2]">
            <h3 className="text-lg font-bold text-[#17211B] flex items-center border-b pb-3 mb-4">
              <Activity size={18} className="mr-2 text-[#2E7D5B]" />
              Time-Series Analysis
            </h3>
            
            <div className="text-sm text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <div className="flex justify-center mb-2">
                <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Demo Mode</span>
              </div>
              Select a date range to view historical hyacinth coverage trends.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiverMonitoring;
