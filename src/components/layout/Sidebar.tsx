import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Map as MapIcon,
  Satellite,
  ScanSearch,
  Activity,
  GitCompare,
  ClipboardCheck,
  Leaf,
  Tractor,
  Flame,
  Sprout,
  FlaskConical,
  Droplets,
  Globe,
  IndianRupee,
  FileText,
  Shield,
  Settings as SettingsIcon,
  X,
  Home,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  exact?: boolean;
}

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Overview',
    items: [
      { path: '/app', label: 'Dashboard', icon: LayoutDashboard, exact: true },
      { path: '/app/gis', label: 'River & Mapping', icon: MapIcon },
    ],
  },
  {
    title: 'Satellite & Detection',
    items: [
      { path: '/app/satellite', label: 'Satellite Explorer', icon: Satellite },
      { path: '/app/detection', label: 'Detection Studio', icon: ScanSearch },
      { path: '/app/spectral', label: 'Spectral Analysis', icon: Activity },
      { path: '/app/changes', label: 'Change Monitoring', icon: GitCompare },
      { path: '/app/validation', label: 'Ground Truth & Validation', icon: ClipboardCheck },
    ],
  },
  {
    title: 'Biocircularity',
    items: [
      { path: '/app/biomass', label: 'Biomass Estimation', icon: Leaf },
      { path: '/app/harvesting', label: 'Harvesting Management', icon: Tractor },
      { path: '/app/bioenergy', label: 'Bioenergy & Biogas', icon: Flame },
      { path: '/app/fertilizer', label: 'Fertilizer & Vermicompost', icon: Sprout },
      { path: '/app/value-added', label: 'Value-Added Products', icon: FlaskConical },
    ],
  },
  {
    title: 'Environment & Economics',
    items: [
      { path: '/app/water-quality', label: 'Water Quality', icon: Droplets },
      { path: '/app/environment', label: 'Environmental Impact', icon: Globe },
      { path: '/app/economics', label: 'Economics', icon: IndianRupee },
    ],
  },
  {
    title: 'System',
    items: [
      { path: '/app/reports', label: 'Reports', icon: FileText },
      { path: '/app/admin', label: 'Administration', icon: Shield },
      { path: '/app/settings', label: 'Settings', icon: SettingsIcon },
    ],
  },
];

export const Sidebar: React.FC<{ isOpen: boolean; toggleSidebar: () => void }> = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={toggleSidebar} />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 ${
          collapsed ? 'lg:w-16' : 'w-64'
        } bg-gradient-to-b from-[#0E1E29] via-[#13252A] to-[#17211B] text-white flex flex-col transition-all duration-200 ease-in-out shrink-0`}
      >
        <div className="p-3.5 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="flex items-center space-x-2 text-white hover:text-[#59A978] transition-colors overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-[#2E7D5B] flex items-center justify-center shrink-0">
              <Leaf size={18} />
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="font-extrabold text-sm leading-none">BioRiver</div>
                <div className="text-[9px] uppercase tracking-widest text-gray-400 mt-0.5">Ganga Science</div>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          <button onClick={toggleSidebar} className="p-1 hover:bg-white/10 rounded lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} className="mb-3.5">
              {!collapsed && (
                <h4 className="px-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                  {group.title}
                </h4>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? location.pathname === item.path
                    : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      title={collapsed ? item.label : undefined}
                      onClick={() => {
                        if (window.innerWidth < 1024) toggleSidebar();
                      }}
                      className={`flex items-center ${
                        collapsed ? 'justify-center px-2' : 'px-5'
                      } py-2 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[#2E7D5B] text-white border-r-4 border-[#59A978]'
                          : 'text-gray-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon size={15} className={`${collapsed ? '' : 'mr-2.5'} shrink-0`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <Link
            to="/"
            title="Public Website"
            className="flex items-center justify-center w-full py-2 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 transition-colors"
          >
            <Home size={14} className={collapsed ? '' : 'mr-2'} />
            {!collapsed && 'Public Website'}
          </Link>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
