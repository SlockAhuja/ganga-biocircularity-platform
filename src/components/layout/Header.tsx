import React, { useState } from 'react';
import {
  Menu,
  MapPin,
  LogOut,
  User as UserIcon,
  Database,
  Satellite,
  Bell,
  RefreshCw,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useNavigate } from 'react-router-dom';
import { IS_DEMO_MODE } from '../../services/demoMode';

export const Header: React.FC<{ toggleSidebar: () => void }> = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const {
    regions,
    selectedRegionId,
    setSelectedRegionId,
    dateRange,
    setDateRange,
    providerStatuses,
    dbBackend,
    recentJobs,
    refreshRuns,
    refreshEvaluations,
    refreshSystemStatus,
  } = useWorkspace();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const stacStatus = providerStatuses.find((p) => p.provider === 'earth_search_stac')?.status || 'checking';

  const handleRefreshAll = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refreshSystemStatus(),
        selectedRegionId ? refreshRuns(selectedRegionId) : Promise.resolve(),
        selectedRegionId ? refreshEvaluations(selectedRegionId) : Promise.resolve(),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#DFE8E2]">
      <div className="flex min-h-16 py-2 items-center justify-between px-4 lg:px-6 gap-3 flex-wrap">
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <div className="hidden sm:block">
            <div className="text-sm font-extrabold text-[#17211B] flex items-center leading-none">
              <span className="bg-[#2E7D5B] text-white p-1 rounded mr-2">
                <MapPin size={14} />
              </span>
              BioRiver — Ganga Basin (Prayagraj)
            </div>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1 ml-7">
              Satellite Intelligence & Biocircularity Platform
            </div>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2 text-xs">
          {/* Region Selector */}
          {regions.length > 0 && (
            <div className="flex items-center bg-[#F6FAF7] border border-[#DFE8E2] rounded-lg px-2.5 py-1.5">
              <MapPin size={13} className="text-[#2E7D5B] mr-1.5 shrink-0" />
              <select
                aria-label="Active Ganga Region"
                value={selectedRegionId ?? ''}
                onChange={(e) => setSelectedRegionId(Number(e.target.value))}
                className="bg-transparent font-semibold text-[#17211B] outline-none max-w-[190px] truncate"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.area_ha} ha)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Date Range */}
          <div className="hidden xl:flex items-center bg-[#F6FAF7] border border-[#DFE8E2] rounded-lg px-2 py-1 space-x-1">
            <Calendar size={12} className="text-gray-500" />
            <input
              type="date"
              aria-label="Start Date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="bg-transparent text-[11px] font-semibold outline-none w-[108px]"
            />
            <span className="text-gray-400">→</span>
            <input
              type="date"
              aria-label="End Date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="bg-transparent text-[11px] font-semibold outline-none w-[108px]"
            />
          </div>

          {/* Satellite & DB Status Pills */}
          <div className="hidden md:flex items-center space-x-1.5">
            {IS_DEMO_MODE && (
              <span
                className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 border border-amber-300"
                title="Static frontend-only demonstration mode using simulated data"
              >
                DEMO MODE
              </span>
            )}
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold border ${
                stacStatus === 'operational'
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
              title="Sentinel-2 Earth Search STAC Status"
            >
              <Satellite size={11} className="mr-1" /> STAC: {stacStatus}
            </span>
            <span
              className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
              title="Database Connection Status"
            >
              <Database size={11} className="mr-1" />{' '}
              {IS_DEMO_MODE ? 'Demo Fixtures' : dbBackend === 'postgresql_postgis' ? 'PostGIS' : 'SQLite'}
            </span>
          </div>

          {/* Refresh */}
          <button
            onClick={handleRefreshAll}
            title="Refresh Workspace Data"
            className="p-2 rounded-lg border border-[#DFE8E2] text-gray-600 hover:bg-gray-50 hover:text-[#2E7D5B]"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              title="Job & Pipeline Notifications"
              className="p-2 rounded-lg border border-[#DFE8E2] text-gray-600 hover:bg-gray-50 relative"
            >
              <Bell size={14} />
              {recentJobs.length > 0 && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#2E7D5B]" />
              )}
            </button>
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-[#DFE8E2] p-3 z-50 text-xs space-y-2">
                <div className="font-bold text-[#17211B] border-b pb-1.5">Recent Pipeline Jobs</div>
                {recentJobs.length === 0 ? (
                  <p className="text-gray-500">No satellite jobs run yet.</p>
                ) : (
                  recentJobs.map((j) => (
                    <div key={j.id} className="p-2 rounded bg-[#F6FAF7] border border-gray-100">
                      <div className="font-bold flex justify-between">
                        <span>Job #{j.id}</span>
                        <span className={j.status === 'failed' ? 'text-red-600' : 'text-[#2E7D5B]'}>{j.status}</span>
                      </div>
                      <div className="text-[11px] text-gray-600 mt-0.5 truncate">{j.stage_message}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* User + Sign Out */}
          {user && (
            <div className="flex items-center space-x-2 border-l border-gray-200 pl-3">
              <div className="hidden lg:block text-right">
                <div className="text-xs font-bold text-[#17211B] leading-tight flex items-center justify-end">
                  <UserIcon size={11} className="mr-1 text-[#2E7D5B]" />
                  {user.full_name}
                </div>
                <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-[#2E7D5B] bg-[#EAF5EE] px-1.5 py-0.5 rounded-full">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
