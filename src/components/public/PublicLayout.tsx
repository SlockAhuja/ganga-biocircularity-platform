import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Leaf, Menu, X, ArrowRight, Satellite, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const publicNav = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/problem', label: 'Problem' },
  { path: '/platform', label: 'Platform' },
  { path: '/technology', label: 'Technology' },
  { path: '/ganga-project', label: 'Ganga Project' },
  { path: '/bioeconomy', label: 'Bioeconomy' },
  { path: '/impact', label: 'Impact' },
  { path: '/partners', label: 'Partners' },
  { path: '/contact', label: 'Contact' },
];

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF7] text-[#17211B]">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#DFE8E2]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#2E7D5B] text-white flex items-center justify-center shadow-sm">
              <Leaf size={20} />
            </div>
            <div>
              <div className="font-extrabold text-base tracking-tight text-[#17211B] leading-none">
                BioRiver
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#2E7D5B] mt-0.5">
                Ganga Biocircularity
              </div>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center space-x-1">
            {publicNav.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#EAF5EE] text-[#2E7D5B]'
                      : 'text-gray-600 hover:text-[#17211B] hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <Link
                to="/app"
                className="bg-[#2E7D5B] hover:bg-[#236348] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center shadow-sm transition-all"
              >
                <Satellite size={14} className="mr-1.5" />
                Open Workspace
                <ArrowRight size={14} className="ml-1.5" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="bg-[#17211B] hover:bg-[#2E7D5B] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center shadow-sm transition-all"
              >
                <ShieldCheck size={14} className="mr-1.5" />
                Sign In
              </Link>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="xl:hidden bg-white border-t border-[#DFE8E2] px-4 py-4 space-y-1">
            {publicNav.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                  location.pathname === item.path
                    ? 'bg-[#EAF5EE] text-[#2E7D5B]'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-gray-100">
              <Link
                to={user ? '/app' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center bg-[#2E7D5B] text-white py-2.5 rounded-lg font-bold text-sm"
              >
                {user ? 'Open Intelligence Workspace' : 'Sign In to Research Workspace'}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#17211B] text-gray-300 border-t border-gray-800">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 text-white font-extrabold text-lg mb-3">
              <Leaf className="text-[#59A978]" size={20} />
              <span>BioRiver — Ganga Biocircularity Intelligence Platform</span>
            </div>
            <p className="text-sm text-gray-400 max-w-md leading-relaxed">
              Scientific satellite monitoring, optical spectral detection, ground-truth validation, and circular
              resource recovery for <em>Eichhornia crassipes</em> along the Ganga River basin around Prayagraj.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/platform" className="hover:text-white">Platform Architecture</Link></li>
              <li><Link to="/technology" className="hover:text-white">Spectral Engine</Link></li>
              <li><Link to="/ganga-project" className="hover:text-white">Prayagraj Reach</Link></li>
              <li><Link to="/bioeconomy" className="hover:text-white">Circular Bioeconomy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Research Access</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-white">Researcher Sign In</Link></li>
              <li><Link to="/partners" className="hover:text-white">Data Provenance & APIs</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Team</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-500">
          BioRiver Scientific Platform — Spectral detections are heuristic candidates until field validated.
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;

