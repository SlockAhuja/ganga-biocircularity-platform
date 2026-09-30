import React, { useState } from 'react';
import { kpiData, insightData } from '../data/mockData';
import KPICard from '../components/dashboard/KPICard';
import HyacinthMap from '../components/map/HyacinthMap';
import { 
  ArrowRight, 
  Droplets, 
  Leaf, 
  Flame, 
  Recycle, 
  Sprout, 
  Search, 
  Activity, 
  TrendingUp, 
  Map as MapIcon,
  ShieldCheck
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const timeSeriesData = [
  { month: 'Jan', coverage: 22, biomass: 750, density: 40 },
  { month: 'Feb', coverage: 24, biomass: 800, density: 42 },
  { month: 'Mar', coverage: 30, biomass: 950, density: 48 },
  { month: 'Apr', coverage: 35, biomass: 1100, density: 55 },
  { month: 'May', coverage: 38.6, biomass: 1245, density: 64 },
];

const CircularityPathway = () => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-[#DFE8E2] overflow-x-auto">
      <h3 className="text-lg font-bold text-[#17211B] mb-6 flex items-center">
        <Recycle className="mr-2 text-[#2E7D5B]" size={20} />
        From Biomass to Resources
      </h3>
      
      <div className="flex flex-col items-center min-w-[800px] mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 bg-green-50 text-green-700 rounded-full flex items-center justify-center border border-green-200 z-10"><Leaf size={24} /></div>
            <span className="text-xs font-bold mt-2 uppercase tracking-wide">Harvesting</span>
          </div>
          <div className="w-16 h-0.5 bg-gray-300"></div>
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center border border-blue-200 z-10"><Droplets size={24} /></div>
            <span className="text-xs font-bold mt-2 uppercase tracking-wide">Dewatering</span>
          </div>
          <div className="w-16 h-0.5 bg-gray-300"></div>
          
          <div className="relative">
            <div className="flex space-x-12">
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center border border-orange-200 shadow-md z-10"><Flame size={24} /></div>
                <span className="text-xs font-bold mt-2 uppercase tracking-wide">Biogas</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 bg-green-50 text-[#2E7D5B] rounded-full flex items-center justify-center border border-green-200 shadow-md z-10"><Recycle size={24} /></div>
                <span className="text-xs font-bold mt-2 uppercase tracking-wide">Digestate</span>
              </div>
            </div>
            {/* Connecting lines */}
            <svg className="absolute top-7 left-[-64px] w-[150px] h-10 pointer-events-none -z-10">
               <path d="M 0 0 C 40 0, 40 -20, 90 0" fill="transparent" stroke="#D1D5DB" strokeWidth="2" />
               <path d="M 0 0 C 40 0, 40 20, 140 0" fill="transparent" stroke="#D1D5DB" strokeWidth="2" />
            </svg>
          </div>

          <div className="w-8 h-0.5 bg-transparent"></div>

          <div className="flex space-x-12">
             <div className="flex flex-col items-center pt-8">
                <div className="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-full flex items-center justify-center border border-yellow-200 z-10"><Activity size={20} /></div>
                <span className="text-[10px] font-bold mt-2 uppercase tracking-wide text-gray-500">Energy</span>
             </div>
             <div className="flex flex-col items-center -mt-4">
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center border border-purple-200 z-10"><Sprout size={20} /></div>
                <span className="text-[10px] font-bold mt-2 uppercase tracking-wide text-gray-500">Vermicompost</span>
                <div className="h-4 w-px bg-gray-300 my-1"></div>
                <div className="w-12 h-12 bg-[#2E7D5B] text-white rounded-full flex items-center justify-center shadow-md z-10"><Leaf size={20} /></div>
                <span className="text-[10px] font-bold mt-2 uppercase tracking-wide text-gray-900">Fertilizer</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-gray-100">
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-xs text-gray-500 font-bold uppercase mb-1">Biogas Yield</p>
          <p className="text-xl font-bold">3.2M <span className="text-sm font-normal text-gray-500">m³</span></p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-xs text-gray-500 font-bold uppercase mb-1">Methane</p>
          <p className="text-xl font-bold">61.2 <span className="text-sm font-normal text-gray-500">%</span></p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-xs text-gray-500 font-bold uppercase mb-1">Vermicompost</p>
          <p className="text-xl font-bold">18.7 <span className="text-sm font-normal text-gray-500">t</span></p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-xs text-gray-500 font-bold uppercase mb-1">Nutrient Recovery</p>
          <p className="text-xl font-bold">215.6 <span className="text-sm font-normal text-gray-500">kg</span></p>
        </div>
      </div>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const [activeChartTab, setActiveChartTab] = useState<'coverage' | 'biomass' | 'density'>('coverage');

  return (
    <div className="space-y-8 pb-10">
      
      {/* Search Header */}
      <div className="bg-white p-2 rounded-lg shadow-sm border border-[#DFE8E2] flex items-center px-4 max-w-2xl">
        <Search size={18} className="text-gray-400 mr-2" />
        <input 
          type="text" 
          placeholder="Search location, station, analysis..." 
          className="w-full outline-none text-sm bg-transparent"
        />
      </div>

      {/* TOP SECTION: WELCOME & STATUS */}
      <div>
        <h2 className="text-3xl font-extrabold text-[#17211B] tracking-tight">Ganga River Resource Intelligence</h2>
        <p className="text-[#68756D] mt-2 max-w-3xl text-lg">
          Monitor invasive water hyacinth and explore its transformation into renewable energy, organic fertilizer and value-added products.
        </p>
        <div className="flex items-center space-x-4 mt-4 text-sm font-medium text-gray-600">
          <span className="flex items-center"><MapIcon size={14} className="mr-1 text-[#2E7D5B]"/> Prayagraj</span>
          <span className="text-gray-300">•</span>
          <span>24 May 2026</span>
          <span className="text-gray-300">•</span>
          <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs uppercase font-bold">Demo Data</span>
        </div>
      </div>

      {/* KPI SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
        {kpiData.map((kpi, idx) => (
          <KPICard key={idx} {...kpi} />
        ))}
      </div>
      <div className="flex justify-end -mt-4">
         <button className="text-sm font-medium text-[#2E7D5B] hover:text-[#17211B] flex items-center transition-colors">
            View all indicators <ArrowRight size={16} className="ml-1" />
         </button>
      </div>

      {/* MAIN MAP SECTION: 70/30 SPLIT */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-[#17211B] flex items-center">
          <MapIcon className="mr-2 text-[#2E7D5B]" size={24} />
          Ganga River Spatial Intelligence
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[600px]">
          {/* Map */}
          <div className="lg:col-span-2 h-full bg-white rounded-xl shadow-sm border border-[#DFE8E2] p-1 flex flex-col relative">
             <div className="absolute top-4 left-4 z-[400] bg-white rounded shadow-sm border border-gray-200 px-3 py-1.5 text-sm font-bold text-gray-700">
               Date: 24 May 2026
             </div>
             <HyacinthMap />
          </div>

          {/* 30% Information Panel */}
          <div className="h-full bg-white rounded-xl shadow-sm border border-[#DFE8E2] overflow-y-auto p-5 flex flex-col">
            <h4 className="font-bold text-gray-800 uppercase tracking-wider text-sm border-b pb-2 mb-4">Selected Zone</h4>
            
            <div className="bg-[#EAF5EE] border border-[#2E7D5B] rounded-lg p-4 mb-6">
              <h5 className="font-bold text-[#2E7D5B] mb-1">Monitoring Zone 07</h5>
              <p className="text-xs text-gray-600 mb-4">Prayagraj Sangam Area</p>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Hyacinth Area</span>
                  <span className="font-bold">11.83 ha</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Zone Area</span>
                  <span className="font-bold">18.42 ha</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Coverage</span>
                  <span className="font-bold text-red-600">64.2%</span>
                </div>
                <div className="flex justify-between border-t border-green-200 pt-2">
                  <span className="text-gray-600">Estimated Biomass</span>
                  <span className="font-bold">126.3 t</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Confidence</span>
                  <span className="font-bold text-[#2E7D5B]">93.4%</span>
                </div>
              </div>
            </div>
            
            <button className="w-full bg-[#2E7D5B] text-white py-2 rounded-lg font-medium text-sm flex items-center justify-center hover:bg-[#1a553b] transition-colors mb-6">
              View Detailed Analysis <ArrowRight size={16} className="ml-2" />
            </button>

            <h4 className="font-bold text-gray-800 uppercase tracking-wider text-sm border-b pb-2 mb-4 mt-auto">Map Tools</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <button className="bg-gray-50 border border-gray-200 rounded p-2 text-gray-700 hover:bg-gray-100 flex items-center justify-center">
                Measure Area
              </button>
              <button className="bg-gray-50 border border-gray-200 rounded p-2 text-gray-700 hover:bg-gray-100 flex items-center justify-center">
                Measure Dist.
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* WHAT DID WE DETECT */}
      <div className="space-y-4 pt-4">
        <h3 className="text-xl font-bold text-[#17211B] flex items-center">
          <Search className="mr-2 text-[#2E7D5B]" size={24} />
          What Did We Detect?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {insightData.map((item, idx) => (
             <div key={idx} className="bg-white p-5 rounded-xl shadow-sm border border-[#DFE8E2]">
               <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{item.title}</h4>
               <p className="text-2xl font-bold text-gray-900 mb-2">{item.value}</p>
               <p className="text-sm text-gray-600">{item.description}</p>
             </div>
          ))}
        </div>
      </div>

      {/* HOW IS IT CHANGING */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
           <h3 className="text-xl font-bold text-[#17211B] flex items-center">
             <TrendingUp className="mr-2 text-[#2E7D5B]" size={24} />
             How Is It Changing?
           </h3>
           <div className="flex bg-gray-100 p-1 rounded-lg mt-4 md:mt-0">
             <button onClick={() => setActiveChartTab('coverage')} className={`px-4 py-1.5 text-sm font-medium rounded-md ${activeChartTab === 'coverage' ? 'bg-white shadow text-[#2E7D5B]' : 'text-gray-500'}`}>Coverage</button>
             <button onClick={() => setActiveChartTab('biomass')} className={`px-4 py-1.5 text-sm font-medium rounded-md ${activeChartTab === 'biomass' ? 'bg-white shadow text-[#2E7D5B]' : 'text-gray-500'}`}>Biomass</button>
             <button onClick={() => setActiveChartTab('density')} className={`px-4 py-1.5 text-sm font-medium rounded-md ${activeChartTab === 'density' ? 'bg-white shadow text-[#2E7D5B]' : 'text-gray-500'}`}>Density</button>
           </div>
        </div>
        <div className="h-[250px] w-full">
           <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E7D5B" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2E7D5B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip />
                <Area type="monotone" dataKey={activeChartTab} stroke="#2E7D5B" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
           </ResponsiveContainer>
        </div>
      </div>

      {/* WHAT CAN WE RECOVER */}
      <CircularityPathway />

      {/* IMPACT & ECONOMICS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
            <h3 className="text-xl font-bold text-[#17211B] flex items-center mb-6">
              <ShieldCheck className="mr-2 text-blue-500" size={24} />
              Environmental Impact
            </h3>
            <div className="space-y-6">
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase mb-1">GHG Reduction</p>
                <p className="text-2xl font-bold text-[#2E7D5B]">421 <span className="text-base text-gray-500 font-normal">tCO₂e</span></p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase mb-1">Waste Diversion</p>
                <p className="text-2xl font-bold text-[#59A978]">125.4 <span className="text-base text-gray-500 font-normal">t</span></p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase mb-1">Nutrient Recovery</p>
                <p className="text-2xl font-bold text-[#4B8DB8]">215.6 <span className="text-base text-gray-500 font-normal">kg</span></p>
              </div>
            </div>
            <button className="mt-6 text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center">
              View environmental analysis <ArrowRight size={16} className="ml-1" />
            </button>
         </div>

         <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
            <h3 className="text-xl font-bold text-[#17211B] flex items-center mb-6">
              <span className="text-2xl mr-2 text-green-600 font-serif">₹</span>
              Circular Economy Value
            </h3>
            
            <div className="space-y-4 mb-8">
               <div>
                 <div className="flex justify-between text-xs font-bold text-gray-500 uppercase mb-1">
                    <span>Revenue</span> <span>₹9.5L</span>
                 </div>
                 <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                    <div className="bg-green-500 h-full" style={{width: '95%'}}></div>
                 </div>
               </div>
               <div>
                 <div className="flex justify-between text-xs font-bold text-gray-500 uppercase mb-1">
                    <span>Processing</span> <span>₹4.1L</span>
                 </div>
                 <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                    <div className="bg-red-400 h-full" style={{width: '41%'}}></div>
                 </div>
               </div>
               <div>
                 <div className="flex justify-between text-xs font-bold text-gray-500 uppercase mb-1">
                    <span>Collection</span> <span>₹3.25L</span>
                 </div>
                 <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                    <div className="bg-orange-400 h-full" style={{width: '32%'}}></div>
                 </div>
               </div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center relative">
               <span className="absolute top-2 right-2 text-[10px] font-bold text-green-700 bg-green-200 px-1.5 rounded uppercase">Demo Estimate</span>
               <p className="text-sm font-bold text-gray-600 uppercase mb-1">Estimated Net Benefit</p>
               <p className="text-3xl font-extrabold text-[#17211B]">₹ 5.35 Lakh</p>
            </div>
         </div>
      </div>

      {/* FOOTER */}
      <footer className="pt-10 pb-4 text-center border-t border-gray-200 mt-10">
        <h4 className="font-bold text-gray-700">Ganga Biocircularity Intelligence Platform</h4>
        <p className="text-sm text-gray-500 mt-1">Satellite monitoring • Biomass • Bioenergy • Circular Economy</p>
        <span className="inline-block mt-3 px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full uppercase tracking-widest">
          Prototype / Demonstration Interface
        </span>
      </footer>

    </div>
  );
};

export default Dashboard;
