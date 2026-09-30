import React from 'react';
import * as Icons from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  unit: string;
  trend?: string;
  description: string;
  iconName: string;
}

export const KPICard: React.FC<KPICardProps> = ({ title, value, unit, trend, description, iconName }) => {
  // @ts-ignore - dynamic icon loading
  const Icon = Icons[iconName] || Icons.HelpCircle;
  
  const isPositive = trend?.startsWith('+') || trend === 'High';
  const isNegative = trend?.startsWith('-') || trend === 'Low';
  
  return (
    <div className="premium-card relative overflow-hidden group h-full flex flex-col justify-between">
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-gray-50 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out z-0"></div>
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2.5 bg-[#EAF5EE] text-[#2E7D5B] rounded-xl shadow-sm border border-green-100 group-hover:bg-[#2E7D5B] group-hover:text-white transition-colors duration-300">
            <Icon size={22} />
          </div>
          {trend && (
            <span className={`text-xs font-bold px-2 py-1 rounded-full shadow-sm ${
              isPositive ? 'bg-green-100 text-green-700 border border-green-200' : 
              isNegative ? 'bg-red-100 text-red-700 border border-red-200' : 
              'bg-gray-100 text-gray-700 border border-gray-200'
            }`}>
              {trend}
            </span>
          )}
        </div>
        
        <div>
          <h3 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</h3>
          <div className="flex items-baseline space-x-1">
            <h2 className="text-3xl font-extrabold text-[#17211B] tracking-tight">{value}</h2>
            <span className="text-sm font-semibold text-gray-500">{unit}</span>
          </div>
        </div>
      </div>
      
      <div className="relative z-10 mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-400 font-medium">{description}</p>
      </div>
    </div>
  );
};

export default KPICard;
