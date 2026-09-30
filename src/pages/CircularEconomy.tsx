import { ArrowDown, ArrowRight, Factory, Zap, Sprout, TestTube, Leaf, Droplet, Recycle } from 'lucide-react';

export default function CircularEconomy() {
  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-main-text">Circular Bioeconomy Pathway</h1>
        <p className="text-secondary-text mt-1">Value chain from invasive weed to high-value bio-products.</p>
      </div>

      <div className="card p-8 bg-gray-50/50">
        <div className="flex flex-col items-center max-w-4xl mx-auto">
          
          <div className="flex items-center justify-center p-4 bg-blue/10 border border-blue/20 rounded-xl w-64 text-center">
            <h3 className="font-bold text-blue flex items-center gap-2 justify-center">
              <Droplet className="w-5 h-5" /> GANGA RIVER
            </h3>
          </div>
          
          <ArrowDown className="w-6 h-6 text-primary/50 my-2 animate-bounce" />
          
          <div className="flex items-center justify-center p-4 bg-primary/10 border border-primary/20 rounded-xl w-64 text-center">
            <h3 className="font-bold text-primary flex items-center gap-2 justify-center">
              <Leaf className="w-5 h-5" /> WATER HYACINTH
            </h3>
          </div>

          <ArrowDown className="w-6 h-6 text-primary/50 my-2 animate-bounce" />

          <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-center justify-center w-full my-4">
            <div className="card w-48 text-center text-sm font-medium border-primary/20 hover:border-primary/50 transition-colors">DETECTION</div>
            <ArrowRight className="w-5 h-5 text-primary/50 hidden md:block animate-pulse" />
            <ArrowDown className="w-5 h-5 text-primary/50 md:hidden animate-bounce" />
            <div className="card w-48 text-center text-sm font-medium border-primary/20 hover:border-primary/50 transition-colors">HARVESTING</div>
            <ArrowRight className="w-5 h-5 text-primary/50 hidden md:block animate-pulse" />
            <ArrowDown className="w-5 h-5 text-primary/50 md:hidden animate-bounce" />
            <div className="card w-48 text-center text-sm font-medium border-primary/20 hover:border-primary/50 transition-colors">DEWATERING</div>
          </div>

          <ArrowDown className="w-6 h-6 text-primary/50 my-2 animate-bounce" />
          
          <div className="flex items-center justify-center p-6 bg-card border-2 border-primary border-dashed rounded-xl w-full max-w-md text-center shadow-lg">
            <div className="flex flex-col items-center">
              <Factory className="w-8 h-8 text-primary mb-2" />
              <h3 className="font-bold text-main-text text-lg">ANAEROBIC DIGESTION</h3>
              <p className="text-xs text-secondary-text mt-1">Processing & Characterization</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between w-full max-w-3xl mt-8 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-xl h-px bg-border hidden md:block"></div>
            
            <div className="flex flex-col items-center w-full md:w-1/2 pt-8 md:pt-4 relative border-t md:border-t-0 border-border md:border-l border-r-0 md:-ml-px">
              <div className="absolute -top-1 md:-top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-border"></div>
              <div className="flex items-center gap-3 p-4 bg-warning/10 border border-warning/30 rounded-xl mb-4 w-64">
                <Zap className="w-6 h-6 text-warning" />
                <div className="text-left">
                  <h4 className="font-bold text-main-text">BIOGAS / BIO-CNG</h4>
                  <p className="text-xs text-secondary-text">Energy Generation</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center w-full md:w-1/2 pt-8 md:pt-4 relative border-t md:border-t-0 border-border md:border-r border-l-0 md:-mr-px">
              <div className="absolute -top-1 md:-top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-border"></div>
              
              <div className="card text-center mb-4 border-dashed font-medium text-secondary-text w-64 hover:border-gray-400 transition-colors">
                DIGESTATE
              </div>
              
              <ArrowDown className="w-5 h-5 text-primary/50 mb-4 animate-bounce" />
              
              <div className="card text-center mb-4 w-64 bg-emerald-50 border-emerald-200 hover:border-emerald-400 transition-colors">
                <div className="flex items-center justify-center gap-2 font-semibold text-emerald-700">
                  <Recycle className="w-4 h-4" /> VERMICOMPOSTING
                </div>
              </div>

              <ArrowDown className="w-5 h-5 text-primary/50 mb-4 animate-bounce" />

              <div className="flex items-center gap-3 p-4 bg-primary/10 border border-primary/30 rounded-xl mb-4 w-64">
                <Sprout className="w-6 h-6 text-primary" />
                <div className="text-left">
                  <h4 className="font-bold text-main-text">ORGANIC FERTILIZER</h4>
                  <p className="text-xs text-secondary-text">Nutrient Recovery</p>
                </div>
              </div>

              <div className="flex gap-2 justify-center flex-wrap w-full mt-2">
                <span className="text-xs font-medium px-2 py-1 bg-purple-50 text-purple-700 rounded border border-purple-200 flex items-center gap-1"><TestTube className="w-3 h-3"/> Humic Acid</span>
                <span className="text-xs font-medium px-2 py-1 bg-indigo-50 text-indigo-700 rounded border border-indigo-200 flex items-center gap-1"><TestTube className="w-3 h-3"/> Fulvic Acid</span>
                <span className="text-xs font-medium px-2 py-1 bg-blue-50 text-blue-700 rounded border border-blue-200 flex items-center gap-1"><Sprout className="w-3 h-3"/> Soil Conditioner</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
