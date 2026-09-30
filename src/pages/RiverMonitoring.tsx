import { riverQualityData } from '../data/mockData';
import { Droplets, Activity, ThermometerSun, AlertCircle } from 'lucide-react';

export default function RiverMonitoring() {
  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-main-text">River Monitoring</h1>
        <p className="text-secondary-text mt-1">Water quality metrics and environmental parameters.</p>
      </div>

      <div className="bg-light-blue border border-blue/20 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-blue">Demo Data</h3>
          <p className="text-sm text-blue/80 mt-1">The water quality data displayed below is simulated for demonstration purposes. Real-time sensor integration will be available in Phase 2.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {Object.entries(riverQualityData).map(([key, value]) => (
          <div key={key} className="card card-hover flex flex-col items-center justify-center p-6 text-center">
            <Droplets className="w-8 h-8 text-blue mb-3 opacity-80" />
            <h3 className="text-sm text-secondary-text font-medium">{key}</h3>
            <p className="text-2xl font-bold text-main-text mt-1">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card h-[400px] flex items-center justify-center flex-col">
          <Activity className="w-12 h-12 text-secondary-text opacity-20 mb-4" />
          <p className="text-secondary-text font-medium">Water Quality Trends (Simulated)</p>
          <p className="text-sm text-secondary-text/60 mt-2">Chart placeholder</p>
        </div>
        <div className="card h-[400px] flex items-center justify-center flex-col">
          <ThermometerSun className="w-12 h-12 text-secondary-text opacity-20 mb-4" />
          <p className="text-secondary-text font-medium">Temperature Variations (Simulated)</p>
          <p className="text-sm text-secondary-text/60 mt-2">Chart placeholder</p>
        </div>
      </div>
    </div>
  );
}
