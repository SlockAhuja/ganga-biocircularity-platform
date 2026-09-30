import React from 'react';
import { contaminantData } from '../data/mockData';
import { ShieldAlert, Globe, TreePine, Droplets } from 'lucide-react';

export const EnvironmentalImpact: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Environmental Impact</h2>
        <p className="text-[#68756D] mt-1">Contaminant monitoring and overall ecosystem benefits.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
          <h3 className="text-lg font-bold text-[#17211B] flex items-center mb-4">
            <ShieldAlert className="mr-2 text-red-500" size={20} />
            Contaminant Monitoring (Heavy Metals)
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parameter</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Concentration (mg/kg TS)</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uptake Factor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Safety Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contaminantData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{item.parameter}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-gray-500">{item.concentration.toFixed(2)}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-gray-500">{item.factor.toFixed(2)}</td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        item.status === 'Low' ? 'bg-green-100 text-green-800' :
                        item.status === 'Acceptable' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-100 flex justify-between items-center">
            <span className="font-bold text-gray-700">Overall Assessment:</span>
            <span className="text-green-700 font-bold uppercase tracking-wider">Demo Assessment</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
          <h3 className="text-lg font-bold text-[#17211B] flex items-center mb-6">
            <Globe className="mr-2 text-blue-500" size={20} />
            Environmental Benefits
          </h3>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-700">GHG Reduction (CO₂ eq.)</span>
                <span className="font-bold text-[#2E7D5B]">186.3 Tonnes</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-[#2E7D5B] h-3 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-700">Waste Diversion</span>
                <span className="font-bold text-[#2E7D5B]">125.4 Tonnes</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-[#59A978] h-3 rounded-full" style={{ width: '70%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-700">Nutrient Recovery (NPK)</span>
                <span className="font-bold text-[#2E7D5B]">215.6 kg</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-[#4B8DB8] h-3 rounded-full" style={{ width: '60%' }}></div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-gray-100">
               <div className="text-center">
                 <div className="bg-blue-50 text-blue-500 mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-2">
                   <Droplets size={24} />
                 </div>
                 <p className="text-xs text-gray-500 uppercase font-medium">Water Body</p>
                 <p className="font-bold text-gray-900">Significant Impr.</p>
               </div>
               <div className="text-center">
                 <div className="bg-green-50 text-green-500 mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-2">
                   <TreePine size={24} />
                 </div>
                 <p className="text-xs text-gray-500 uppercase font-medium">Biodiversity</p>
                 <p className="font-bold text-gray-900">High Recovery</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnvironmentalImpact;
