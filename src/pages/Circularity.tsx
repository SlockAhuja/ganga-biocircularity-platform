import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Sprout, TestTube, Package } from 'lucide-react';

const fertilizerData = [
  { name: 'Nitrogen (N)', value: 13.2, color: '#2E7D5B' },
  { name: 'Phosphorus (P)', value: 7.8, color: '#E4A044' },
  { name: 'Potassium (K)', value: 2.1, color: '#D96B6B' },
  { name: 'Organic Carbon', value: 13.2, color: '#4B8DB8' },
];

export const Circularity: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Fertilizer & Value-Added Products</h2>
        <p className="text-[#68756D] mt-1">Nutrient recovery and circular bioeconomy product generation.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
          <h3 className="text-lg font-bold text-[#17211B] flex items-center mb-6">
            <Sprout className="mr-2 text-[#2E7D5B]" size={20} />
            Organic Fertilizer Profile
          </h3>
          <div className="flex flex-col md:flex-row items-center">
            <div className="h-64 w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={fertilizerData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {fertilizerData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-1/2 mt-6 md:mt-0 md:pl-8 space-y-4">
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-gray-600">Total Nitrogen (N)</span>
                <span className="font-bold text-[#17211B]">13.2%</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-gray-600">Phosphorus (P₂O₅)</span>
                <span className="font-bold text-[#17211B]">7.8%</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-gray-600">Potassium (K₂O)</span>
                <span className="font-bold text-[#17211B]">2.1%</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-gray-600">pH</span>
                <span className="font-bold text-[#17211B]">7.8</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">EC (dS/m)</span>
                <span className="font-bold text-[#17211B]">2.1</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
          <h3 className="text-lg font-bold text-[#17211B] flex items-center mb-6">
            <TestTube className="mr-2 text-purple-600" size={20} />
            Vermicomposting Performance
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-sm font-medium text-gray-600">Earthworm Species</span>
              <span className="font-bold italic text-gray-900">Eisenia fetida</span>
            </div>
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-sm font-medium text-gray-600">Earthworm Biomass Growth</span>
              <span className="font-bold text-gray-900">3.6×</span>
            </div>
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-sm font-medium text-gray-600">Reproduction Rate</span>
              <span className="font-bold text-gray-900">2.5 cocoons/worm/week</span>
            </div>
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-sm font-medium text-gray-600">Conversion Efficiency</span>
              <span className="font-bold text-gray-900">64.8%</span>
            </div>
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-sm font-medium text-gray-600">Maturity (GI)</span>
              <span className="font-bold text-green-600">92%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
        <h3 className="text-lg font-bold text-[#17211B] flex items-center mb-6">
          <Package className="mr-2 text-[#E4A044]" size={20} />
          Value-Added Products Overview
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {['Vermiwash', 'Humic Acid', 'Fulvic Acid', 'Carbon Nanodots', 'Soil Conditioner'].map((product, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                 <Package size={20} className="text-gray-500" />
              </div>
              <span className="font-bold text-sm text-gray-800">{product}</span>
              <span className="text-xs text-green-600 mt-1">High Potential</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Circularity;
