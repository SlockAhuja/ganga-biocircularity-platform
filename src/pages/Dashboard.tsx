import React, { useState, useEffect } from 'react';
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
    <div className="premium-card overflow-x-auto animate-slide-up" style={{animationDelay: '0.2s'}}>
      <h3 className="text-lg font-bold text-[#17211B] mb-6 flex items-center">
        <Recycle className="mr-2 text-[#2E7D5B]" size={20} />
        From Biomass to Resources
      </h3>
      
      <div className="flex flex-col items-center min-w-[800px] mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex flex-col items-center group cursor-default">
            <div className="w-14 h-14 bg-green-50 text-green-700 rounded-full flex items-center justify-center border border-green-200 z-10 group-hover:scale-110 group-hover:bg-green-100 transition-all duration-300 shadow-sm"><Leaf size={24} /></div>
            <span className="text-xs font-bold mt-2 uppercase tracking-wide group-hover:text-green-700 transition-colors">Harvesting</span>
          </div>
          <div className="w-16 h-0.5 bg-gradient-to-r from-green-300 to-blue-300"></div>
          <div className="flex flex-col items-center group cursor-default">
            <div className="w-14 h-14 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center border border-blue-200 z-10 group-hover:scale-110 group-hover:bg-blue-100 transition-all duration-300 shadow-sm"><Droplets size={24} /></div>
            <span className="text-xs font-bold mt-2 uppercase tracking-wide group-hover:text-blue-700 transition-colors">Dewatering</span>
          </div>
          <div className="w-16 h-0.5 bg-gradient-to-r from-blue-300 to-orange-300"></div>
          
          <div className="relative">
            <div className="flex space-x-12">
              <div className="flex flex-col items-center group cursor-default">
                <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center border border-orange-200 shadow-sm z-10 group-hover:scale-110 group-hover:bg-orange-100 transition-all duration-300"><Flame size={24} /></div>
                <span className="text-xs font-bold mt-2 uppercase tracking-wide group-hover:text-orange-600 transition-colors">Biogas</span>
              </div>
              <div className="flex flex-col items-center group cursor-default">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border border-emerald-200 shadow-sm z-10 group-hover:scale-110 group-hover:bg-emerald-100 transition-all duration-300"><Recycle size={24} /></div>
                <span className="text-xs font-bold mt-2 uppercase tracking-wide group-hover:text-emerald-600 transition-colors">Digestate</span>
              </div>
            </div>
            {/* Connecting lines */}
            <svg className="absolute top-7 left-[-64px] w-[150px] h-10 pointer-events-none -z-10">
               <path d="M 0 0 C 40 0, 40 -20, 90 0" fill="transparent" stroke="#E5E7EB" strokeWidth="2" />
               <path d="M 0 0 C 40 0, 40 20, 140 0" fill="transparent" stroke="#E5E7EB" strokeWidth="2" />
            </svg>
          </div>

          <div className="w-8 h-0.5 bg-transparent"></div>

          <div className="flex space-x-12">
             <div className="flex flex-col items-center pt-8 group cursor-default">
                <div className="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-full flex items-center justify-center border border-yellow-200 z-10 group-hover:scale-110 transition-all shadow-sm"><Activity size={20} /></div>
                <span className="text-[10px] font-bold mt-2 uppercase tracking-wide text-gray-500 group-hover:text-yellow-600 transition-colors">Energy</span>
             </div>
             <div className="flex flex-col items-center -mt-4 group cursor-default">
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center border border-purple-200 z-10 group-hover:scale-110 transition-all shadow-sm"><Sprout size={20} /></div>
                <span className="text-[10px] font-bold mt-2 uppercase tracking-wide text-gray-500 group-hover:text-purple-600 transition-colors">Vermicompost</span>
                <div className="h-4 w-px bg-gray-300 my-1"></div>
                <div className="w-12 h-12 bg-gradient-to-br from-[#2E7D5B] to-[#1e583e] text-white rounded-full flex items-center justify-center shadow-lg z-10 group-hover:scale-110 transition-all"><Leaf size={20} /></div>
                <span className="text-[10px] font-bold mt-2 uppercase tracking-wide text-gray-900">Fertilizer</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-gray-100">
        {[
          { label: 'Biogas Yield', value: '3.2M', unit: 'm³', color: 'text-orange-600' },
          { label: 'Methane', value: '61.2', unit: '%', color: 'text-blue-600' },
          { label: 'Vermicompost', value: '18.7', unit: 't', color: 'text-purple-600' },
          { label: 'Nutrient Recovery', value: '215.6', unit: 'kg', color: 'text-green-600' }
        ].map((stat, i) => (
          <div key={i} className="bg-gray-50/50 hover:bg-gray-50 p-4 rounded-lg transition-colors border border-transparent hover:border-gray-200">
            <p className="text-xs text-gray-500 font-bold uppercase mb-1">{stat.label}</p>
            <p className={`text-xl font-bold ${stat.color}`}>{stat.value} <span className="text-sm font-normal text-gray-500">{stat.unit}</span></p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const [activeChartTab, setActiveChartTab] = useState<'coverage' | 'biomass' | 'density'>('coverage');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-10 pb-10 max-w-[1600px] mx-auto">
      
      {/* Search Header */}
      <div className="bg-white/80 backdrop-blur-md p-2 rounded-xl shadow-sm border border-[#DFE8E2]/60 flex items-center px-4 max-w-2xl focus-within:ring-2 focus-within:ring-[#2E7D5B]/50 transition-all animate-fade-in">
        <Search size={18} className="text-gray-400 mr-2" />
        <input 
          type="text" 
          placeholder="Search location, station, analysis..." 
          className="w-full outline-none text-sm bg-transparent placeholder-gray-400 text-gray-700"
        />
      </div>

      {/* TOP SECTION: WELCOME & STATUS */}
      <div className="animate-slide-up relative">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#2E7D5B]/10 rounded-full blur-3xl pointer-events-none"></div>
        <h2 className="text-4xl font-extrabold text-[#17211B] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#17211B] to-[#2E7D5B]">
          Ganga River Resource Intelligence
        </h2>
        <p className="text-[#68756D] mt-3 max-w-3xl text-lg leading-relaxed">
          Monitor invasive water hyacinth and explore its transformation into renewable energy, organic fertilizer and value-added products.
        </p>
        <div className="flex flex-wrap items-center gap-3 mt-5 text-sm font-medium text-gray-600">
          <span className="flex items-center bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-100">
            <MapIcon size={14} className="mr-1.5 text-[#2E7D5B]"/> Prayagraj
          </span>
          <span className="flex items-center bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-100">
            24 May 2026
          </span>
          <span className="bg-gradient-to-r from-orange-100 to-amber-100 text-orange-800 px-3 py-1.5 rounded-full text-xs uppercase font-bold border border-orange-200 shadow-sm flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-1.5 animate-pulse"></span>
            Demo Data
          </span>
        </div>
      </div>

      {/* KPI SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10 animate-slide-up" style={{animationDelay: '0.1s'}}>
        {kpiData.map((kpi, idx) => (
          <div key={idx} className="transform hover:-translate-y-1 transition-transform duration-300">
            <KPICard {...kpi} />
          </div>
        ))}
      </div>
      <div className="flex justify-end -mt-6">
         <button className="text-sm font-semibold text-[#2E7D5B] hover:text-[#1a553b] flex items-center transition-colors group">
            View all indicators 
            <ArrowRight size={16} className="ml-1 transform group-hover:translate-x-1 transition-transform" />
         </button>
      </div>

      {/* MAIN MAP SECTION: 70/30 SPLIT */}
      <div className="space-y-4 animate-slide-up" style={{animationDelay: '0.2s'}}>
        <h3 className="text-2xl font-bold text-[#17211B] flex items-center">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg mr-3 shadow-sm"><MapIcon size={20} /></div>
          Ganga River Spatial Intelligence
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 h-[650px]">
          {/* Map */}
          <div className="lg:col-span-2 h-full bg-white rounded-2xl shadow-sm border border-[#DFE8E2] p-1.5 flex flex-col relative overflow-hidden group">
             <div className="absolute top-5 left-5 z-[400] glass rounded-lg px-4 py-2 text-sm font-bold text-gray-800 shadow-lg">
               Date: 24 May 2026
             </div>
             <div className="h-full w-full rounded-xl overflow-hidden relative z-0">
                <HyacinthMap />
             </div>
          </div>

          {/* 30% Information Panel */}
          <div className="h-full bg-white rounded-2xl shadow-sm border border-[#DFE8E2] overflow-y-auto p-6 flex flex-col relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#2E7D5B] to-[#59A978]"></div>
            
            <h4 className="font-bold text-gray-800 uppercase tracking-wider text-xs mb-5 flex items-center">
              <span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
              Selected Zone
            </h4>
            
            <div className="bg-gradient-to-br from-[#EAF5EE] to-white border border-[#2E7D5B]/30 rounded-xl p-5 mb-6 shadow-sm hover:shadow-md transition-shadow">
              <h5 className="font-extrabold text-[#2E7D5B] text-lg mb-1">Monitoring Zone 07</h5>
              <p className="text-xs text-gray-500 font-medium mb-5 uppercase tracking-wide">Prayagraj Sangam Area</p>
              
              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Hyacinth Area</span>
                  <span className="font-bold text-gray-900 bg-white px-2 py-1 rounded shadow-sm">11.83 ha</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Total Zone Area</span>
                  <span className="font-bold text-gray-900 bg-white px-2 py-1 rounded shadow-sm">18.42 ha</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Coverage</span>
                  <span className="font-bold text-red-600 bg-red-50 px-2 py-1 rounded border border-red-100">64.2%</span>
                </div>
                <div className="flex justify-between items-center border-t border-[#2E7D5B]/10 pt-3 mt-1">
                  <span className="text-gray-600 font-medium">Est. Biomass</span>
                  <span className="font-bold text-gray-900 bg-green-50 px-2 py-1 rounded border border-green-100">126.3 t</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Confidence</span>
                  <span className="font-bold text-[#2E7D5B]">93.4%</span>
                </div>
              </div>
            </div>
            
            <button className="w-full bg-[#2E7D5B] text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center hover:bg-[#1a553b] hover:shadow-lg hover:-translate-y-0.5 transition-all mb-8 group">
              Detailed Analysis 
              <ArrowRight size={16} className="ml-2 transform group-hover:translate-x-1 transition-transform" />
            </button>

            <h4 className="font-bold text-gray-800 uppercase tracking-wider text-xs mb-4 mt-auto">Quick Map Tools</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <button className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-700 hover:bg-white hover:border-[#2E7D5B] hover:text-[#2E7D5B] hover:shadow-sm transition-all flex flex-col items-center justify-center font-medium">
                <span className="mb-1 text-gray-400">⬡</span>
                Measure Area
              </button>
              <button className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-gray-700 hover:bg-white hover:border-[#2E7D5B] hover:text-[#2E7D5B] hover:shadow-sm transition-all flex flex-col items-center justify-center font-medium">
                <span className="mb-1 text-gray-400">📏</span>
                Measure Dist.
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* WHAT DID WE DETECT */}
      <div className="space-y-5 pt-6 animate-slide-up" style={{animationDelay: '0.3s'}}>
        <h3 className="text-2xl font-bold text-[#17211B] flex items-center">
          <div className="p-2 bg-orange-50 text-orange-600 rounded-lg mr-3 shadow-sm"><Search size={20} /></div>
          What Did We Detect?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {insightData.map((item, idx) => (
             <div key={idx} className="premium-card relative overflow-hidden group">
               <div className={`absolute top-0 right-0 w-24 h-24 bg-${item.color}-500/5 rounded-bl-full -z-10 group-hover:scale-150 transition-transform duration-500`}></div>
               <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center">
                 <span className={`w-2 h-2 rounded-full bg-${item.color}-500 mr-2`}></span>
                 {item.title}
               </h4>
               <p className={`text-3xl font-extrabold text-gray-900 mb-3`}>{item.value}</p>
               <p className="text-sm text-gray-600 leading-relaxed font-medium">{item.description}</p>
             </div>
          ))}
        </div>
      </div>

      {/* HOW IS IT CHANGING */}
      <div className="premium-card animate-slide-up" style={{animationDelay: '0.4s'}}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
           <h3 className="text-2xl font-bold text-[#17211B] flex items-center">
             <div className="p-2 bg-purple-50 text-purple-600 rounded-lg mr-3 shadow-sm"><TrendingUp size={20} /></div>
             How Is It Changing?
           </h3>
           <div className="flex bg-gray-100/80 p-1 rounded-xl mt-4 md:mt-0 shadow-inner">
             <button onClick={() => setActiveChartTab('coverage')} className={`px-5 py-2 text-sm font-bold rounded-lg transition-all ${activeChartTab === 'coverage' ? 'bg-white shadow-sm text-[#2E7D5B]' : 'text-gray-500 hover:text-gray-700'}`}>Coverage</button>
             <button onClick={() => setActiveChartTab('biomass')} className={`px-5 py-2 text-sm font-bold rounded-lg transition-all ${activeChartTab === 'biomass' ? 'bg-white shadow-sm text-[#2E7D5B]' : 'text-gray-500 hover:text-gray-700'}`}>Biomass</button>
             <button onClick={() => setActiveChartTab('density')} className={`px-5 py-2 text-sm font-bold rounded-lg transition-all ${activeChartTab === 'density' ? 'bg-white shadow-sm text-[#2E7D5B]' : 'text-gray-500 hover:text-gray-700'}`}>Density</button>
           </div>
        </div>
        <div className="h-[300px] w-full">
           <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E7D5B" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#2E7D5B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
                <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#2E7D5B', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey={activeChartTab} stroke="#2E7D5B" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
           </ResponsiveContainer>
        </div>
      </div>

      {/* WHAT CAN WE RECOVER */}
      <CircularityPathway />

      {/* IMPACT & ECONOMICS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up" style={{animationDelay: '0.5s'}}>
         <div className="premium-card flex flex-col">
            <h3 className="text-2xl font-bold text-[#17211B] flex items-center mb-8">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg mr-3 shadow-sm"><ShieldCheck size={20} /></div>
              Environmental Impact
            </h3>
            <div className="space-y-8 flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">GHG Reduction</p>
                  <p className="text-3xl font-extrabold text-[#2E7D5B]">421 <span className="text-base text-gray-500 font-medium">tCO₂e</span></p>
                </div>
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600"><TrendingUp size={20}/></div>
              </div>
              <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Waste Diversion</p>
                  <p className="text-3xl font-extrabold text-[#59A978]">125.4 <span className="text-base text-gray-500 font-medium">t</span></p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-600"><Recycle size={20}/></div>
              </div>
              <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Nutrient Recovery</p>
                  <p className="text-3xl font-extrabold text-[#4B8DB8]">215.6 <span className="text-base text-gray-500 font-medium">kg</span></p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600"><Sprout size={20}/></div>
              </div>
            </div>
            <button className="mt-8 text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center group bg-blue-50 w-full justify-center py-3 rounded-xl transition-colors">
              View environmental analysis <ArrowRight size={16} className="ml-2 transform group-hover:translate-x-1 transition-transform" />
            </button>
         </div>

         <div className="premium-card flex flex-col">
            <h3 className="text-2xl font-bold text-[#17211B] flex items-center mb-8">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg mr-3 shadow-sm font-serif text-xl leading-none flex items-center justify-center w-9 h-9">₹</div>
              Circular Economy Value
            </h3>
            
            <div className="space-y-6 mb-8 flex-1">
               <div>
                 <div className="flex justify-between text-xs font-bold text-gray-600 uppercase mb-2">
                    <span>Revenue</span> <span className="text-green-600">₹9.5L</span>
                 </div>
                 <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                    <div className="bg-gradient-to-r from-green-400 to-green-500 h-full rounded-full" style={{width: '95%'}}></div>
                 </div>
               </div>
               <div>
                 <div className="flex justify-between text-xs font-bold text-gray-600 uppercase mb-2">
                    <span>Processing</span> <span className="text-red-500">₹4.1L</span>
                 </div>
                 <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                    <div className="bg-gradient-to-r from-red-400 to-red-500 h-full rounded-full" style={{width: '41%'}}></div>
                 </div>
               </div>
               <div>
                 <div className="flex justify-between text-xs font-bold text-gray-600 uppercase mb-2">
                    <span>Collection</span> <span className="text-orange-500">₹3.25L</span>
                 </div>
                 <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                    <div className="bg-gradient-to-r from-orange-400 to-orange-500 h-full rounded-full" style={{width: '32%'}}></div>
                 </div>
               </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-200/60 text-center relative shadow-sm mt-auto">
               <span className="absolute top-3 right-3 text-[10px] font-bold text-green-700 bg-green-200/50 px-2 py-1 rounded-full uppercase tracking-widest shadow-sm">Demo Estimate</span>
               <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 mt-2">Estimated Net Benefit</p>
               <p className="text-4xl font-extrabold text-[#17211B] tracking-tight">₹ 5.35 <span className="text-2xl text-gray-600 font-bold">Lakh</span></p>
            </div>
         </div>
      </div>

      {/* FOOTER */}
      <footer className="pt-12 pb-6 text-center border-t border-gray-200 mt-16 animate-fade-in">
        <div className="inline-flex items-center justify-center mb-4 text-[#2E7D5B]">
          <Leaf size={24} className="mr-2" />
          <h4 className="font-bold text-xl tracking-tight">Ganga Biocircularity</h4>
        </div>
        <p className="text-sm text-gray-500 font-medium">Satellite monitoring • Biomass • Bioenergy • Circular Economy</p>
        <div className="mt-6">
          <span className="inline-block px-4 py-1.5 bg-gray-100/80 text-gray-600 text-[10px] font-bold rounded-full uppercase tracking-widest border border-gray-200 shadow-sm">
            Prototype / Demonstration Interface
          </span>
        </div>
      </footer>

    </div>
  );
};

export default Dashboard;
