import React from 'react';
import { kpiData } from '../data/mockData';
import KPICard from '../components/dashboard/KPICard';
import HyacinthMap from '../components/map/HyacinthMap';
import { ArrowRight, Droplets, Leaf, Flame, Recycle, Sprout } from 'lucide-react';

const CircularityPathway = () => {
  const steps = [
    { icon: Droplets, label: 'Ganga River', sub: 'Invasive Hyacinth' },
    { icon: Leaf, label: 'Harvesting', sub: 'Collection & Transport' },
    { icon: Recycle, label: 'Processing', sub: 'Dewatering' },
    { icon: Flame, label: 'Anaerobic Digestion', sub: 'Biogas / Bio-CNG', highlight: true },
    { icon: Sprout, label: 'Vermicomposting', sub: 'Organic Fertilizer', highlight: true },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-[#DFE8E2] overflow-x-auto">
      <h3 className="text-lg font-bold text-[#17211B] mb-6 flex items-center">
        <Recycle className="mr-2 text-[#2E7D5B]" size={20} />
        Circular Bioeconomy Pathway
      </h3>
      <div className="flex items-center justify-between min-w-[700px]">
        {steps.map((step, index) => (
          <React.Fragment key={index}>
            <div className="flex flex-col items-center text-center w-32">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 shadow-md ${
                step.highlight ? 'bg-[#2E7D5B] text-white' : 'bg-[#EAF5EE] text-[#2E7D5B]'
              }`}>
                <step.icon size={32} />
              </div>
              <span className="font-bold text-sm text-[#17211B]">{step.label}</span>
              <span className="text-xs text-gray-500 mt-1">{step.sub}</span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 flex justify-center text-[#59A978]">
                <ArrowRight size={24} className="animate-pulse" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#17211B]">Ganga River Resource Intelligence</h2>
          <p className="text-[#68756D] mt-1 max-w-3xl">
            Monitor invasive water hyacinth, quantify biomass resources and explore their transformation into renewable energy, organic fertilizer and value-added products.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {kpiData.map((kpi, idx) => (
          <KPICard key={idx} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Section */}
        <div className="lg:col-span-2 h-[500px] flex flex-col bg-white rounded-xl shadow-sm border border-[#DFE8E2] p-1">
          <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-lg">
            <h3 className="font-bold text-[#17211B]">GIS & Remote Sensing Map</h3>
            <div className="flex space-x-2">
              <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-700 rounded border border-blue-200">
                Prayagraj Region
              </span>
            </div>
          </div>
          <div className="flex-1 relative">
            <HyacinthMap />
          </div>
        </div>

        {/* Status Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-[#DFE8E2]">
            <h3 className="text-lg font-bold text-[#17211B] mb-4 border-b pb-2">Ganga River Status</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Sampling Locations</span>
                <span className="font-bold">12</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Hyacinth Covered Area</span>
                <span className="font-bold text-[#2E7D5B]">214 ha</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Season</span>
                <span className="font-bold">Monsoon (Aug-Sep)</span>
              </div>
            </div>
            
            <h4 className="text-sm font-bold text-[#17211B] mt-5 mb-3">Water Quality (Avg)</h4>
            <div className="overflow-hidden rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Parameter</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200 text-sm">
                  <tr>
                    <td className="px-3 py-2 font-medium">pH</td>
                    <td className="px-3 py-2">7.6</td>
                    <td className="px-3 py-2 text-gray-500">—</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">DO</td>
                    <td className="px-3 py-2 text-red-500 font-bold">5.1</td>
                    <td className="px-3 py-2 text-gray-500">mg/L</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">BOD</td>
                    <td className="px-3 py-2">3.8</td>
                    <td className="px-3 py-2 text-gray-500">mg/L</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">COD</td>
                    <td className="px-3 py-2">18.6</td>
                    <td className="px-3 py-2 text-gray-500">mg/L</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">TSS</td>
                    <td className="px-3 py-2 text-red-500 font-bold">32.4</td>
                    <td className="px-3 py-2 text-gray-500">mg/L</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-5 shadow-sm border border-[#DFE8E2]">
            <h3 className="text-lg font-bold text-[#17211B] mb-4 border-b pb-2">Biomass Resource</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                <span className="text-gray-600">Fresh Biomass</span>
                <span className="font-bold text-[#2E7D5B]">8,450 kg/day</span>
              </div>
              <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                <span className="text-gray-600">Moisture Content</span>
                <span className="font-bold">92.1%</span>
              </div>
              <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                <span className="text-gray-600">Volatile Solids (VS)</span>
                <span className="font-bold">72.3% TS</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">C/N Ratio</span>
                <span className="font-bold">24.6</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pathway Section */}
      <CircularityPathway />
    </div>
  );
};

export default Dashboard;
