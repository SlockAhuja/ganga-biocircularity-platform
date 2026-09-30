import { useState } from 'react';
import { FileText, Download, Filter, MapPin, Calendar, CheckCircle2 } from 'lucide-react';

export default function Reports() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setSuccess(false);
    setTimeout(() => {
      setIsGenerating(false);
      setSuccess(true);
    }, 1500);
  };

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-main-text">Reports & Export</h1>
        <p className="text-secondary-text mt-1">Generate comprehensive analysis reports for selected monitoring zones.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card space-y-6">
          <div className="flex items-center gap-2 border-b border-border pb-4">
            <Filter className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-main-text">Report Configuration (Demo)</h2>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-main-text flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-secondary-text" /> Location
                </label>
                <select className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white">
                  <option>Prayagraj - All Zones</option>
                  <option>Zone 01</option>
                  <option>Zone 07</option>
                  <option>Zone 12</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-main-text flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-secondary-text" /> Date Range
                </label>
                <select className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white">
                  <option>Last 30 Days</option>
                  <option>Last 3 Months</option>
                  <option>Year to Date</option>
                  <option>Custom Range</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-main-text flex items-center gap-2">
                <FileText className="w-4 h-4 text-secondary-text" /> Analysis Type
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                <label className="flex items-center gap-2 p-3 border border-border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary" defaultChecked />
                  <span className="text-sm text-main-text">Biomass Assessment</span>
                </label>
                <label className="flex items-center gap-2 p-3 border border-border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary" defaultChecked />
                  <span className="text-sm text-main-text">Bioenergy Potential</span>
                </label>
                <label className="flex items-center gap-2 p-3 border border-border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary" defaultChecked />
                  <span className="text-sm text-main-text">Environmental Impact</span>
                </label>
                <label className="flex items-center gap-2 p-3 border border-border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary" defaultChecked />
                  <span className="text-sm text-main-text">Economic Value</span>
                </label>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex justify-end">
            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-70"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Generate Report
                </>
              )}
            </button>
          </div>
          
          {success && (
            <div className="p-4 bg-light-green border border-secondary/30 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-secondary" />
                <div>
                  <p className="font-medium text-secondary-text">Report generated successfully</p>
                  <p className="text-xs text-secondary-text/80">Demo_Report_Prayagraj_Sep2026.pdf</p>
                </div>
              </div>
              <button className="px-3 py-1.5 bg-white border border-border hover:bg-gray-50 text-main-text rounded-md text-sm font-medium transition-colors flex items-center gap-2 shadow-sm">
                <Download className="w-4 h-4" />
                Export PDF
              </button>
            </div>
          )}
        </div>

        <div className="card space-y-4">
          <h2 className="font-semibold text-main-text">Recent Reports</h2>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 border border-border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-main-text group-hover:text-primary transition-colors">Monthly Assessment Q3</p>
                    <p className="text-xs text-secondary-text mt-0.5">Aug 01, 2026</p>
                  </div>
                  <Download className="w-4 h-4 text-secondary-text group-hover:text-primary transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
