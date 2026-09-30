import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, ArrowDownRight, type LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface AdvancedKPIProps {
  label: string;
  value: string;
  unit: string;
  trend: string;
  sparkline: number[];
  status: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  trendUp?: boolean;
}

export default function AdvancedKPI({ 
  label, 
  value, 
  unit, 
  trend, 
  sparkline, 
  status,
  icon: Icon, 
  color, 
  bg,
  trendUp = true
}: AdvancedKPIProps) {
  
  const chartData = sparkline.map((val, i) => ({ index: i, value: val }));
  const TrendIcon = trendUp ? ArrowUpRight : ArrowDownRight;
  const trendColor = trendUp ? 'text-emerald-600' : 'text-danger';

  return (
    <div className="card card-hover flex flex-col justify-between p-5 relative overflow-hidden group">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={clsx('p-2.5 rounded-xl', bg)}>
            <Icon className={clsx('w-5 h-5', color)} />
          </div>
          <div>
            <p className="text-xs font-medium text-secondary-text uppercase tracking-wider">{label}</p>
            <div className="flex items-baseline gap-1 mt-0.5">
              <h3 className="text-2xl font-bold text-main-text">{value}</h3>
              <span className="text-sm font-medium text-secondary-text">{unit}</span>
            </div>
          </div>
        </div>
        <div className={clsx('px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 bg-gray-50 border border-border', trendColor)}>
          <TrendIcon className="w-3 h-3" />
          {trend}
        </div>
      </div>
      
      <div className="flex items-end justify-between mt-2">
        <p className="text-xs text-secondary-text max-w-[60%]">
          Status: <span className="font-semibold text-main-text">{status}</span>
        </p>
        <div className="h-10 w-24 opacity-60 group-hover:opacity-100 transition-opacity">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id={`gradient-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={trendUp ? '#059669' : '#D96B6B'} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={trendUp ? '#059669' : '#D96B6B'} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke={trendUp ? '#059669' : '#D96B6B'} 
                fill={`url(#gradient-${label})`} 
                strokeWidth={2}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
