import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, UserPlus, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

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
      if (mode === 'login') {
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

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-[#DFE8E2] p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#2E7D5B] text-white flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#17211B]">
              {mode === 'login' ? 'Sign In to BioRiver' : 'Create Researcher Account'}
            </h1>
            <p className="text-xs text-[#68756D]">Protected Scientific & GIS Workspace</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start space-x-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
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
                placeholder="researcher@bioriver.io"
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
                className="w-full border border-[#DFE8E2] rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#2E7D5B]"
              />
            </div>
          </div>

          <button
            disabled={submitting}
            type="submit"
            className="w-full bg-[#2E7D5B] hover:bg-[#236348] disabled:opacity-60 text-white py-2.5 rounded-lg font-bold text-sm transition-colors"
          >
            {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Register & Enter Workspace'}
          </button>
        </form>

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
      </div>
    </div>
  );
};

export default LoginPage;

