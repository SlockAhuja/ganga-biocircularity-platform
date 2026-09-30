import { environmentalImpact } from '../data/mockData';
import { Wind, Trash2, Sprout, Droplets, Info } from 'lucide-react';

export default function EnvironmentalImpact() {
  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-main-text">Environmental Impact</h1>
        <p className="text-secondary-text mt-1">Quantifiable ecological benefits of the biocircularity intervention.</p>
      </div>

      <div className="bg-light-blue border border-blue/20 rounded-lg p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-blue">Demo Calculations</h3>
          <p className="text-sm text-blue/80 mt-1">Impact metrics are simulated based on standard LCA (Life Cycle Assessment) conversion factors.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card card-hover bg-gradient-to-br from-white to-teal-50 border-teal-100">
          <Wind className="w-8 h-8 text-teal-600 mb-4" />
          <p className="text-sm text-secondary-text font-medium">GHG Reduction</p>
          <p className="text-3xl font-bold text-main-text mt-1">{environmentalImpact.ghgReduction}</p>
        </div>
        
        <div className="card card-hover bg-gradient-to-br from-white to-orange-50 border-orange-100">
          <Trash2 className="w-8 h-8 text-orange-500 mb-4" />
          <p className="text-sm text-secondary-text font-medium">Waste Diversion</p>
          <p className="text-3xl font-bold text-main-text mt-1">{environmentalImpact.wasteDiversion}</p>
        </div>

        <div className="card card-hover bg-gradient-to-br from-white to-emerald-50 border-emerald-100">
          <Sprout className="w-8 h-8 text-emerald-600 mb-4" />
          <p className="text-sm text-secondary-text font-medium">Nutrient Recovery</p>
          <p className="text-3xl font-bold text-main-text mt-1">{environmentalImpact.nutrientRecovery}</p>
        </div>

        <div className="card card-hover bg-gradient-to-br from-white to-blue-50 border-blue-100">
          <Droplets className="w-8 h-8 text-blue mb-4" />
          <p className="text-sm text-secondary-text font-medium">Water Quality</p>
          <p className="text-3xl font-bold text-main-text mt-1">{environmentalImpact.waterQuality}</p>
        </div>
      </div>
      
      <div className="card h-64 flex flex-col items-center justify-center">
        <p className="text-secondary-text font-medium">Environmental Impact Lifecycle (Simulated)</p>
        <p className="text-sm text-secondary-text/60 mt-2">Chart placeholder</p>
      </div>
    </div>
  );
}
