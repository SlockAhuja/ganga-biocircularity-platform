import React, { useState } from 'react';
import { 
  Tractor, 
  Droplets, 
  TestTube, 
  Flame, 
  Recycle, 
  Sprout, 
  ArrowRight,
  Package
} from 'lucide-react';

const steps = [
  { 
    id: 'collect', 
    icon: Tractor, 
    title: 'COLLECT', 
    desc: 'Harvesting',
    color: 'bg-green-100 text-green-700 border-green-200',
    details: 'Mechanical and manual collection of water hyacinth from the river surface using specialized harvesters. Monitored via GPS for coverage efficiency.'
  },
  { 
    id: 'dewater', 
    icon: Droplets, 
    title: 'DEWATER', 
    desc: 'Processing',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    details: 'Reducing the 90%+ moisture content of fresh hyacinth through mechanical pressing and sun-drying to prepare for digestion.'
  },
  { 
    id: 'characterize', 
    icon: TestTube, 
    title: 'CHARACTERIZE', 
    desc: 'Analysis',
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    details: 'Laboratory testing of C/N ratio, Volatile Solids, and heavy metal accumulation to ensure safety and optimize biogas yield.'
  },
  { 
    id: 'digest', 
    icon: Flame, 
    title: 'DIGEST', 
    desc: 'Anaerobic',
    color: 'bg-orange-100 text-orange-700 border-orange-200',
    details: 'Biomethanation process breaking down organic matter in absence of oxygen to produce biogas and nutrient-rich digestate.'
  },
  { 
    id: 'recover', 
    icon: Recycle, 
    title: 'RECOVER', 
    desc: 'Nutrients',
    color: 'bg-[#EAF5EE] text-[#2E7D5B] border-[#59A978]',
    details: 'Vermicomposting of digestate using Eisenia fetida earthworms to stabilize nutrients and produce high-value organic fertilizer.'
  },
  { 
    id: 'reuse', 
    icon: Sprout, 
    title: 'REUSE', 
    desc: 'Application',
    color: 'bg-[#2E7D5B] text-white border-[#17211B]',
    details: 'Distribution of bio-CNG, organic fertilizer, and value-added products back into the regional economy, completing the cycle.'
  }
];

export const Circularity: React.FC = () => {
  const [activeStep, setActiveStep] = useState(steps[4]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">Circular Bioeconomy Process</h2>
        <p className="text-[#68756D] mt-1">Complete transformation pathway from invasive species to value-added resources.</p>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-[#DFE8E2]">
        
        {/* Visual Pipeline */}
        <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-y-6 mb-12">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isActive = activeStep.id === step.id;
            return (
              <React.Fragment key={step.id}>
                <div 
                  className={`flex flex-col items-center cursor-pointer transition-transform hover:scale-105 ${isActive ? 'scale-110' : 'opacity-70 hover:opacity-100'}`}
                  onClick={() => setActiveStep(step)}
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center border-2 shadow-sm mb-3 ${step.color} ${isActive ? 'ring-4 ring-gray-100' : ''}`}>
                    <Icon size={28} />
                  </div>
                  <span className={`text-sm font-bold tracking-wider ${isActive ? 'text-[#17211B]' : 'text-gray-500'}`}>{step.title}</span>
                  <span className="text-xs font-medium text-gray-400 mt-1">{step.desc}</span>
                </div>
                {idx < steps.length - 1 && (
                  <div className="hidden md:flex text-gray-300 mx-2">
                    <ArrowRight size={24} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Detail Panel */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 flex items-start space-x-6">
           <div className={`w-20 h-20 rounded-full flex-shrink-0 flex items-center justify-center border-2 shadow-sm ${activeStep.color}`}>
              <activeStep.icon size={36} />
           </div>
           <div>
              <h3 className="text-xl font-bold text-[#17211B] mb-2">{activeStep.title} — {activeStep.desc}</h3>
              <p className="text-gray-600 leading-relaxed text-sm">{activeStep.details}</p>
              
              <div className="mt-4 inline-flex items-center space-x-2 bg-white px-3 py-1.5 rounded border border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></span>
                <span>Demo View</span>
              </div>
           </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
        <h3 className="text-lg font-bold text-[#17211B] flex items-center mb-6">
          <Package className="mr-2 text-[#E4A044]" size={20} />
          Value-Added Products
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {['Vermiwash', 'Humic Acid', 'Fulvic Acid', 'Carbon Nanodots', 'Soil Conditioner'].map((product, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                 <Package size={20} className="text-gray-500" />
              </div>
              <span className="font-bold text-sm text-gray-800">{product}</span>
              <span className="text-xs text-green-600 mt-1 font-medium">Ready</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Circularity;
