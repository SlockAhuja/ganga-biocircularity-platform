import React from 'react';
import { Menu, MapPin, Calendar, Clock } from 'lucide-react';

export const Header: React.FC<{ toggleSidebar: () => void }> = ({ toggleSidebar }) => {
  return (
    <header className="bg-white border-b border-[#DFE8E2] sticky top-0 z-30 shadow-sm">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6">
        <div className="flex items-center">
          <button 
            onClick={toggleSidebar}
            className="lg:hidden p-2 mr-3 text-gray-500 hover:bg-gray-100 rounded-md"
          >
            <Menu size={20} />
          </button>
          
          <div className="flex items-center space-x-3 border-l-4 border-[#2E7D5B] pl-3">
            <div>
              <h1 className="text-xl font-extrabold text-[#2E7D5B] tracking-tight leading-none uppercase">
                Ganga Biocircularity
              </h1>
              <p className="text-xs text-[#59A978] font-medium mt-0.5">
                Intelligence Platform
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="hidden md:flex items-center space-x-1.5 text-sm font-medium text-gray-700 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
            <MapPin size={16} className="text-[#2E7D5B]" />
            <span>Prayagraj, UP</span>
          </div>
          
          <div className="hidden sm:flex flex-col items-end">
            <div className="flex items-center space-x-1.5 text-sm font-medium text-gray-800">
              <Calendar size={14} className="text-gray-500" />
              <span>24 May 2026</span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs text-gray-500 mt-0.5">
              <Clock size={12} />
              <span>10:30 AM</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
            </span>
            <span className="text-xs font-bold text-orange-600 tracking-wide uppercase bg-orange-50 px-2 py-1 rounded-md border border-orange-200">
              Demo Mode
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
