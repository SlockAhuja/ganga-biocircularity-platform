import React from 'react';
import { Menu, MapPin, Calendar, Clock, Download, Bell, User } from 'lucide-react';

export const Header: React.FC<{ toggleSidebar: () => void }> = ({ toggleSidebar }) => {
  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-[#DFE8E2] transition-all">
      <div className="flex h-16 items-center justify-between px-4 lg:px-8 max-w-[1600px] mx-auto">
        <div className="flex items-center">
          <button 
            onClick={toggleSidebar}
            className="mr-4 p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 lg:hidden transition-colors"
          >
            <Menu size={24} />
          </button>
          
          <div className="hidden md:block">
            <h1 className="text-xl font-extrabold text-[#17211B] tracking-tight flex items-center">
              <span className="bg-[#2E7D5B] text-white p-1 rounded mr-2"><MapPin size={18} /></span>
              Ganga Biocircularity
            </h1>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-0.5 ml-8">Intelligence Platform</p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="hidden lg:flex items-center space-x-6 text-sm font-medium text-gray-600 border-r border-gray-200 pr-6">
            <div className="flex items-center px-3 py-1.5 bg-gray-50 rounded-full border border-gray-100 shadow-sm">
              <MapPin size={14} className="mr-2 text-[#2E7D5B]" />
              Prayagraj
            </div>
            <div className="flex items-center">
              <Calendar size={14} className="mr-2 text-gray-400" />
              24 May 2026
            </div>
            <div className="flex items-center">
              <Clock size={14} className="mr-2 text-gray-400" />
              14:30 IST
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button className="p-2 text-gray-400 hover:text-[#2E7D5B] hover:bg-green-50 rounded-full transition-all relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button className="bg-[#17211B] hover:bg-[#2E7D5B] text-white px-4 py-2 rounded-full text-sm font-bold flex items-center shadow-sm hover:shadow transition-all">
              <Download size={16} className="mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
