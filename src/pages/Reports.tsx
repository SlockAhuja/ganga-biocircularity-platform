import React from 'react';
import { FileText, Download, Filter } from 'lucide-react';

export const Reports: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Generated Reports</h2>
        <p className="text-[#68756D] mt-1">Export data, analysis, and environmental impact assessments.</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <select className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50 focus:ring-[#2E7D5B] focus:border-[#2E7D5B]">
              <option>Prayagraj Region</option>
              <option>Varanasi Region</option>
              <option>Kanpur Region</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
            <select className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50 focus:ring-[#2E7D5B] focus:border-[#2E7D5B]">
              <option>Last 30 Days</option>
              <option>Last 3 Months</option>
              <option>Year to Date</option>
              <option>Custom Range</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data Category</label>
            <select className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-gray-50 focus:ring-[#2E7D5B] focus:border-[#2E7D5B]">
              <option>Comprehensive</option>
              <option>Biomass Only</option>
              <option>Bioenergy</option>
              <option>Economics</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="w-full bg-[#2E7D5B] text-white p-2 rounded-lg font-medium text-sm hover:bg-[#236348] transition-colors flex items-center justify-center">
              <Filter size={16} className="mr-2" />
              Generate Report
            </button>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { name: 'Monthly Biomass Assessment - Prayagraj', date: '24 May 2026', type: 'PDF' },
                { name: 'Economic Feasibility Q1 2026', date: '15 Apr 2026', type: 'PDF' },
                { name: 'Raw GIS Export - Sector 4', date: '10 May 2026', type: 'CSV' },
                { name: 'Water Quality Impact Analysis', date: '01 May 2026', type: 'PDF' },
              ].map((report, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center">
                    <FileText size={16} className="text-[#2E7D5B] mr-2" />
                    {report.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-bold">{report.type}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-[#4B8DB8] hover:text-[#2E7D5B] flex items-center justify-end w-full">
                      <Download size={16} className="mr-1" />
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
