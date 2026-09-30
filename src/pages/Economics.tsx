import { economicsData } from '../data/mockData';
import { IndianRupee, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export default function Economics() {
  const costData = [
    { name: 'Collection & Transport', value: economicsData.costs.collection },
    { name: 'Processing Cost', value: economicsData.costs.processing },
  ];

  const revenueData = [
    { name: 'Energy Revenue', value: economicsData.revenue.energy },
    { name: 'Fertilizer Revenue', value: economicsData.revenue.fertilizer },
    { name: 'Other Product Revenue', value: economicsData.revenue.other },
  ];

  const COLORS_COST = ['#D96B6B', '#F97316'];
  const COLORS_REVENUE = ['#4B8DB8', '#2E7D5B', '#5BAE7A'];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-main-text">Circular Economy Value</h1>
        <p className="text-secondary-text mt-1">Economic feasibility and value generation from recovered resources.</p>
      </div>

      <div className="bg-light-blue border border-blue/20 rounded-lg p-4 flex items-start gap-3 mb-6">
        <Info className="w-5 h-5 text-blue shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-blue">Demo Calculation</h3>
          <p className="text-sm text-blue/80 mt-1">All economic values (in Lakhs ₹) are simulated estimates. Accurate techno-economic analysis (TEA) requires real-world deployment data.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card bg-danger/5 border-danger/20 flex items-center justify-between">
          <div>
            <p className="text-sm text-secondary-text font-medium flex items-center gap-1">
              <TrendingDown className="w-4 h-4 text-danger" /> Total Costs
            </p>
            <p className="text-2xl font-bold text-main-text mt-1">₹{(economicsData.costs.collection + economicsData.costs.processing).toFixed(2)} L</p>
          </div>
          <IndianRupee className="w-10 h-10 text-danger opacity-20" />
        </div>

        <div className="card bg-primary/5 border-primary/20 flex items-center justify-between">
          <div>
            <p className="text-sm text-secondary-text font-medium flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-primary" /> Total Revenue
            </p>
            <p className="text-2xl font-bold text-main-text mt-1">₹{(economicsData.revenue.energy + economicsData.revenue.fertilizer + economicsData.revenue.other).toFixed(2)} L</p>
          </div>
          <IndianRupee className="w-10 h-10 text-primary opacity-20" />
        </div>

        <div className="card bg-emerald-50 border-emerald-200 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-sm text-emerald-800 font-bold flex items-center gap-1">
              Net Benefit
            </p>
            <p className="text-3xl font-black text-emerald-600 mt-1">₹{economicsData.netBenefit.toFixed(2)} L</p>
          </div>
          <div className="p-3 bg-emerald-100 rounded-full">
            <IndianRupee className="w-6 h-6 text-emerald-600" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card h-80">
          <h3 className="font-semibold text-main-text mb-4 text-center">Cost Breakdown (₹ Lakhs)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={costData}
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {costData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_COST[index % COLORS_COST.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₹${value} L`} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card h-80">
          <h3 className="font-semibold text-main-text mb-4 text-center">Revenue Breakdown (₹ Lakhs)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={revenueData}
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {revenueData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_REVENUE[index % COLORS_REVENUE.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₹${value} L`} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
