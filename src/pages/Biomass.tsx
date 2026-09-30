import { biomassAssessment } from '../data/mockData';
import { Leaf, Scale, Droplet, Flame, AlertCircle } from 'lucide-react';

export default function Biomass() {
  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-main-text">Biomass Assessment</h1>
        <p className="text-secondary-text mt-1">Quantification and characterization of harvested water hyacinth.</p>
      </div>

      <div className="bg-light-green border border-primary/20 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-primary">Prototype Assessment</h3>
          <p className="text-sm text-primary/80 mt-1">Values shown are calculated using empirical models based on literature. Site-specific calibration will be implemented in Phase 2.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card card-hover col-span-1 md:col-span-3 flex items-center justify-between p-8 bg-gradient-to-r from-primary/10 to-transparent border-primary/20">
          <div>
            <p className="text-secondary-text font-medium mb-2">Total Fresh Biomass Monitored</p>
            <h2 className="text-4xl font-bold text-primary">{biomassAssessment.freshBiomass}</h2>
          </div>
          <Leaf className="w-16 h-16 text-primary opacity-20" />
        </div>

        <div className="card flex items-start gap-4">
          <div className="p-3 bg-blue/10 rounded-lg">
            <Droplet className="w-6 h-6 text-blue" />
          </div>
          <div>
            <p className="text-sm text-secondary-text font-medium">Moisture Content</p>
            <p className="text-2xl font-bold text-main-text mt-1">{biomassAssessment.moisture}</p>
          </div>
        </div>

        <div className="card flex items-start gap-4">
          <div className="p-3 bg-warning/10 rounded-lg">
            <Scale className="w-6 h-6 text-warning" />
          </div>
          <div>
            <p className="text-sm text-secondary-text font-medium">Total Solids (TS)</p>
            <p className="text-2xl font-bold text-main-text mt-1">{biomassAssessment.totalSolids}</p>
          </div>
        </div>

        <div className="card flex items-start gap-4">
          <div className="p-3 bg-danger/10 rounded-lg">
            <Flame className="w-6 h-6 text-danger" />
          </div>
          <div>
            <p className="text-sm text-secondary-text font-medium">Volatile Solids (VS)</p>
            <p className="text-2xl font-bold text-main-text mt-1">{biomassAssessment.volatileSolids}</p>
            <p className="text-xs text-secondary-text mt-1">C/N Ratio: {biomassAssessment.cnRatio}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
