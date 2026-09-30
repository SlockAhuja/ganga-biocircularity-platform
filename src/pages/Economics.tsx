import React from 'react';
import { economicsData } from '../data/mockData';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { IndianRupee, TrendingUp, TrendingDown } from 'lucide-react';

const COLORS = ['#D96B6B', '#E4A044', '#2E7D5B', '#59A978', '#4B8DB8'];

export const Economics: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Economic Performance</h2>
        <p className="text-[#68756D] mt-1">Cost-benefit analysis of the circular bioeconomy process.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
           <h3 className="text-lg font-bold text-[#17211B] mb-6">Financial Overview (Annualized)</h3>
           <div className="flex flex-col md:flex-row">
             <div className="w-full md:w-1/2 h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={economicsData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="cost"
                    >
                      {economicsData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value} Lakh`} />
                  </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="w-full md:w-1/2 md:pl-8 flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-gray-500 uppercase border-b pb-1">Costs</h4>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center"><TrendingDown size={14} className="text-red-500 mr-2"/> Collection & Transport</span>
                    <span className="font-bold">₹ 3.25 Lakh</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center"><TrendingDown size={14} className="text-red-500 mr-2"/> Processing Cost</span>
                    <span className="font-bold">₹ 4.10 Lakh</span>
                  </div>
                </div>
                
                <div className="space-y-2 mt-4">
                  <h4 className="text-sm font-bold text-gray-500 uppercase border-b pb-1">Revenues</h4>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center"><TrendingUp size={14} className="text-green-500 mr-2"/> Energy (Biogas)</span>
                    <span className="font-bold text-green-700">₹ 3.80 Lakh</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center"><TrendingUp size={14} className="text-green-500 mr-2"/> Fertilizer</span>
                    <span className="font-bold text-green-700">₹ 4.20 Lakh</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center"><TrendingUp size={14} className="text-green-500 mr-2"/> Other Products</span>
                    <span className="font-bold text-green-700">₹ 1.50 Lakh</span>
                  </div>
                </div>
             </div>
           </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2] flex flex-col items-center justify-center text-center">
           <div className="bg-green-50 text-[#2E7D5B] p-4 rounded-full mb-4">
             <IndianRupee size={40} />
           </div>
           <h3 className="text-gray-500 font-medium text-lg mb-1">Net Benefit</h3>
           <p className="text-4xl font-bold text-[#17211B] mb-2">₹ 5.35 <span className="text-xl text-gray-500">Lakh</span></p>
           <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mt-4">Demo Estimate</span>
        </div>
      </div>
    </div>
  );
};

export default Economics;
