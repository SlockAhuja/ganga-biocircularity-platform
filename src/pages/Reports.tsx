import React from 'react';
import { FileText } from 'lucide-react';

export const Reports: React.FC = () => {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Generate Report</h2>
        <p className="text-[#68756D] mt-1">Export comprehensive analysis and environmental impact assessments.</p>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-[#DFE8E2]">
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Location</label>
              <select className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 focus:ring-[#2E7D5B] focus:border-[#2E7D5B] outline-none">
                <option>Prayagraj Region</option>
                <option>Varanasi Region</option>
                <option>Kanpur Region</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Period</label>
              <div className="flex items-center space-x-2">
                <select className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 focus:ring-[#2E7D5B] focus:border-[#2E7D5B] outline-none">
                  <option>Apr 2025</option>
                </select>
                <span className="text-gray-400 font-bold">→</span>
                <select className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 focus:ring-[#2E7D5B] focus:border-[#2E7D5B] outline-none">
                  <option>May 2026</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <label className="block text-sm font-bold text-gray-700 mb-3">Include Sections</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:bg-green-50 transition-colors">
                <input type="checkbox" className="w-4 h-4 text-[#2E7D5B] rounded focus:ring-[#2E7D5B] accent-[#2E7D5B]" defaultChecked />
                <span className="ml-3 text-sm font-medium text-gray-700">Map & Spatial Data</span>
              </label>
              <label className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:bg-green-50 transition-colors">
                <input type="checkbox" className="w-4 h-4 text-[#2E7D5B] rounded focus:ring-[#2E7D5B] accent-[#2E7D5B]" defaultChecked />
                <span className="ml-3 text-sm font-medium text-gray-700">Biomass Assessment</span>
              </label>
              <label className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:bg-green-50 transition-colors">
                <input type="checkbox" className="w-4 h-4 text-[#2E7D5B] rounded focus:ring-[#2E7D5B] accent-[#2E7D5B]" defaultChecked />
                <span className="ml-3 text-sm font-medium text-gray-700">Bioenergy & Circularity</span>
              </label>
              <label className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:bg-green-50 transition-colors">
                <input type="checkbox" className="w-4 h-4 text-[#2E7D5B] rounded focus:ring-[#2E7D5B] accent-[#2E7D5B]" defaultChecked />
                <span className="ml-3 text-sm font-medium text-gray-700">Environmental Impact</span>
              </label>
              <label className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:bg-green-50 transition-colors">
                <input type="checkbox" className="w-4 h-4 text-[#2E7D5B] rounded focus:ring-[#2E7D5B] accent-[#2E7D5B]" defaultChecked />
                <span className="ml-3 text-sm font-medium text-gray-700">Economic Value</span>
              </label>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-gray-100 flex justify-end">
            <button className="bg-[#2E7D5B] text-white px-8 py-3 rounded-lg font-bold text-sm hover:bg-[#236348] transition-colors flex items-center justify-center shadow-md">
              <FileText size={18} className="mr-2" />
              Generate Report
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Reports;
