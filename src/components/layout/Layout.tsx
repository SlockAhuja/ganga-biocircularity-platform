import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { IS_DEMO_MODE } from '../../services/demoMode';

export const Layout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#F5F8F6] overflow-hidden">
      <Sidebar 
        isOpen={isSidebarOpen} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
      />
      
      <div className="flex-1 flex flex-col min-w-0">
        {IS_DEMO_MODE && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-[11px] text-amber-900 flex items-center justify-between">
            <span>
              <strong>DEMO MODE ACTIVE:</strong> Displaying simulated Ganga Basin demonstration fixtures for public preview. No live backend services or real user data are accessed.
            </span>
            <span className="hidden sm:inline font-mono text-[10px] uppercase font-bold text-amber-800">
              Read-Only Viewer
            </span>
          </div>
        )}
        <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
