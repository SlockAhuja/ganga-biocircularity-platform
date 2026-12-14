import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, UserPlus, ShieldCheck, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DEMO_EMAIL, DEMO_PASSWORD, IS_DEMO_MODE } from '../../services/demoMode';

export const LoginPage: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('Prayagraj Riverine Research Lab');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login' || IS_DEMO_MODE) {
        await login(email, password);
      } else {
        await register({ email, full_name: fullName, password, organization });
      }
      navigate('/app');
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please check your credentials and API connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnterDemo = async () => {
    setError(null);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setSubmitting(true);
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD);
      navigate('/app');
    } catch (err: any) {
      setError(err?.message || 'Unable to enter demonstration workspace.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-[#DFE8E2] p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#2E7D5B] text-white flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-[#17211B]">
                {mode === 'login' || IS_DEMO_MODE ? 'Sign In to BioRiver' : 'Create Researcher Account'}
              </h1>
              {IS_DEMO_MODE && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                  Demo Mode
                </span>
              )}
            </div>
            <p className="text-xs text-[#68756D]">Protected Scientific & GIS Workspace</p>
          </div>
        </div>

        {IS_DEMO_MODE && (
          <div className="mb-5 bg-[#EAF5EE] border border-[#59A978]/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#17211B] flex items-center">
                <Sparkles size={14} className="mr-1.5 text-[#2E7D5B]" /> BioRiver Demonstration Access
              </span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white text-[#2E7D5B] border border-[#59A978]/40">
                Read-Only Viewer
              </span>
            </div>
            <p className="text-[11px] text-[#324239] leading-relaxed">
              Explore the BioRiver Ganga Biocircularity Intelligence Platform using a demonstration account. This environment uses simulated demonstration data and does not access live backend services.
            </p>
            <div className="bg-white/90 rounded-lg border border-[#DFE8E2] p-2.5 text-[11px] space-y-1 font-mono text-[#17211B]">
              <div><span className="text-gray-500 font-sans font-semibold">Email:</span> {DEMO_EMAIL}</div>
              <div><span className="text-gray-500 font-sans font-semibold">Password:</span> {DEMO_PASSWORD}</div>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleEnterDemo}
              className="w-full bg-[#17211B] hover:bg-[#2E7D5B] disabled:opacity-60 text-white py-2.5 rounded-lg font-bold text-xs flex items-center justify-center transition-colors shadow-sm"
            >
              Enter Demo Workspace
              <ArrowRight size={14} className="ml-1.5" />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start space-x-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!IS_DEMO_MODE && mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2E7D5B]"
                  placeholder="Dr. Aarav Sharma"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Organization</label>
                <input
                  required
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2E7D5B]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-3 text-gray-400" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={IS_DEMO_MODE ? DEMO_EMAIL : 'researcher@bioriver.io'}
                className="w-full border border-[#DFE8E2] rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#2E7D5B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-3 text-gray-400" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full border border-[#DFE8E2] rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#2E7D5B]"
              />
            </div>
          </div>

          <button
            disabled={submitting}
            type="submit"
            className="w-full bg-[#2E7D5B] hover:bg-[#236348] disabled:opacity-60 text-white py-2.5 rounded-lg font-bold text-sm transition-colors"
          >
            {submitting
              ? 'Authenticating...'
              : IS_DEMO_MODE
              ? 'Sign In with Demo Credentials'
              : mode === 'login'
              ? 'Sign In'
              : 'Register & Enter Workspace'}
          </button>
        </form>

        {!IS_DEMO_MODE && (
          <>
            <div className="mt-5 pt-4 border-t border-gray-100 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setError(null);
                }}
                className="text-xs font-bold text-[#2E7D5B] hover:underline inline-flex items-center"
              >
                <UserPlus size={14} className="mr-1.5" />
                {mode === 'login' ? 'Need a researcher account? Register here' : 'Already have an account? Sign in'}
              </button>
            </div>

            <div className="mt-5 bg-[#F6FAF7] border border-[#DFE8E2] rounded-xl p-3 text-[11px] text-gray-600">
              <div className="font-bold text-[#17211B] uppercase tracking-wider mb-1">Role-Based Scientific Access</div>
              <p>
                Sign in with your assigned BioRiver account (Admin, Researcher, Field Operator, or Viewer), or register a new researcher account above.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
