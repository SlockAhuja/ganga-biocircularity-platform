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
  // @ts-ignore - Dynamic icon rendering
  const Icon = Icons[iconName] || Icons.HelpCircle;

  const isPositive = trend?.startsWith('+');
  const isNegative = trend?.startsWith('-');

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-[#DFE8E2] hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <div className="p-2 bg-[#EAF5EE] rounded-lg text-[#2E7D5B]">
          <Icon size={20} />
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            isPositive ? 'bg-green-100 text-green-700' : 
            isNegative ? 'bg-red-100 text-red-700' : 
            'bg-blue-100 text-blue-700'
          }`}>
            {trend}
          </span>
        )}
      </div>
      
      <div>
        <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">{title}</h3>
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-bold text-[#17211B]">{value}</span>
          <span className="text-sm font-medium text-gray-500">{unit}</span>
        </div>
        <p className="text-xs text-gray-400 mt-1">{description}</p>
      </div>
    </div>
  );
};

export default KPICard;
