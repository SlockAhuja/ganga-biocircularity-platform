import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Leaf, 
  Flame, 
  Recycle, 
  Globe, 
  IndianRupee, 
  FileText, 
  Settings as SettingsIcon,
  X
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/monitoring', label: 'River & Mapping', icon: MapIcon },
  { path: '/biomass', label: 'Biomass & Harvesting', icon: Leaf },
  { path: '/bioenergy', label: 'Bioenergy', icon: Flame },
  { path: '/circularity', label: 'Fertilizer & Vermicompost', icon: Recycle },
  { path: '/environment', label: 'Environmental Impact', icon: Globe },
  { path: '/economics', label: 'Economics', icon: IndianRupee },
  { path: '/reports', label: 'Reports', icon: FileText },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export const Sidebar: React.FC<{ isOpen: boolean; toggleSidebar: () => void }> = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#17211B] text-white flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 flex items-center justify-between lg:hidden border-b border-gray-700">
          <span className="font-bold text-lg">Menu</span>
          <button onClick={toggleSidebar} className="p-1 hover:bg-gray-800 rounded">
            <X size={20} />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={`flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-[#2E7D5B] text-white border-l-4 border-[#59A978]' 
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white border-l-4 border-transparent'
                }`}
              >
                <Icon size={20} className="mr-3 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center space-x-3 text-sm text-gray-400">
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
              <span className="font-bold text-xs text-white">SA</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">Slock Ahuja</p>
              <p className="truncate text-xs">Admin</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
