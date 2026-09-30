import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Droplets, 
  Leaf, 
  Zap, 
  Recycle, 
  Globe2, 
  IndianRupee, 
  FileText,
  Settings
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/river-monitoring', label: 'River Monitoring', icon: Droplets },
  { path: '/biomass', label: 'Biomass', icon: Leaf },
  { path: '/bioenergy', label: 'Bioenergy', icon: Zap },
  { path: '/circular-economy', label: 'Circular Economy', icon: Recycle },
  { path: '/environmental-impact', label: 'Environmental Impact', icon: Globe2 },
  { path: '/economics', label: 'Economics', icon: IndianRupee },
  { path: '/reports', label: 'Reports', icon: FileText },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-card border-r border-border h-screen sticky top-0 flex flex-col hidden md:flex">
      <div className="p-6 flex items-center gap-3 border-b border-border">
        <Leaf className="w-8 h-8 text-primary" />
        <div>
          <h1 className="font-bold text-main-text text-sm leading-tight">GANGA</h1>
          <h2 className="text-xs text-primary font-semibold tracking-wider">BIOCIRCULARITY</h2>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200',
              isActive 
                ? 'bg-light-green text-primary' 
                : 'text-secondary-text hover:bg-gray-50 hover:text-main-text'
            )}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <button className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-secondary-text hover:bg-gray-50 hover:text-main-text transition-colors duration-200">
          <Settings className="w-5 h-5" />
          Settings
        </button>
      </div>
    </aside>
  );
}
