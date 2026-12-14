import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Settings as SettingsIcon,
  CheckCircle2,
  RefreshCw,
  PlugZap,
  Upload,
  ShieldCheck,
  AlertCircle,
  Clock,
  BookOpen,
} from 'lucide-react';
import { api } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useAuth } from '../../context/AuthContext';
import { IS_DEMO_MODE } from '../../services/demoMode';

const STATUS_BADGE: Record<string, string> = {
  CONNECTED: 'bg-green-100 text-green-800 border-green-200',
  'NOT CONFIGURED': 'bg-amber-100 text-amber-800 border-amber-200',
  'NOT CONNECTED': 'bg-red-50 text-red-700 border-red-200',
  'DEMO MODE': 'bg-sky-100 text-sky-800 border-sky-200',
  TESTING: 'bg-blue-100 text-blue-800 border-blue-200',
  ERROR: 'bg-red-100 text-red-800 border-red-200',
  OPTIONAL: 'bg-slate-100 text-slate-700 border-slate-200',
  'REFERENCE DATA ONLY': 'bg-purple-100 text-purple-800 border-purple-200',
};

const CATEGORIES = [
  'Satellite Providers',
  'GIS Providers',
  'Weather Providers',
  'Water Quality Providers',
  'Email Providers',
  'Database',
  'External Integrations',
];

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { selectedRegionId, dateRange, setDateRange, refreshSystemStatus } = useWorkspace();

  const [integrations, setIntegrations] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [syncingKey, setSyncingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [wqFile, setWqFile] = useState<File | null>(null);
  const [gtFile, setGtFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);

  const loadConfig = useCallback(async () => {
    try {
      const [st, lg] = await Promise.all([api.integrations.status(), api.integrations.logs()]);
      setIntegrations(st.integrations || []);
      setLogs(lg || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load API integration status.');
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const showActionControls = IS_DEMO_MODE || user?.role === 'admin' || user?.role === 'researcher';

  const handleTest = async (providerKey: string) => {
    setTestingKey(providerKey);
    setError(null);
    setNotice(null);
    try {
      const res = await api.integrations.test(providerKey);
      setNotice(`${providerKey}: ${res.status} — ${res.message}`);
      await Promise.all([loadConfig(), refreshSystemStatus()]);
    } catch (err: any) {
      setError(err?.message || `Failed to test ${providerKey}`);
    } finally {
      setTestingKey(null);
    }
  };

  const handleSync = async (providerKey: string) => {
    setSyncingKey(providerKey);
    setError(null);
    setNotice(null);
    try {
      const res = await api.integrations.sync(providerKey, selectedRegionId ?? undefined);
      setNotice(`${providerKey} sync (${res.status}): ${res.message}`);
      await Promise.all([loadConfig(), refreshSystemStatus()]);
    } catch (err: any) {
      setError(err?.message || `Failed to synchronize ${providerKey}`);
    } finally {
      setSyncingKey(null);
    }
  };

  const handleCsvImport = async (kind: 'wq' | 'gt') => {
    const file = kind === 'wq' ? wqFile : gtFile;
    if (!file || !selectedRegionId) return;
    setImporting(true);
    setError(null);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('region_id', String(selectedRegionId));
      fd.append('file', file);
      const res =
        kind === 'wq'
          ? await api.integrations.importWaterQualityCsv(fd)
          : await api.integrations.importGroundTruthCsv(fd);
      setNotice(`Imported ${res.imported} records from ${res.filename} (${res.skipped} skipped).`);
      if (kind === 'wq') setWqFile(null);
      else setGtFile(null);
      await loadConfig();
    } catch (err: any) {
      setError(err?.message || 'CSV import failed.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#17211B] flex items-center">
            <SettingsIcon size={22} className="mr-2 text-[#2E7D5B]" />
            API Configuration, Synchronization & Preferences
          </h2>
          <p className="text-sm text-[#68756D]">
            Inspect server-side credential status, test external API connectivity, synchronize satellite/weather data, and import laboratory CSV files.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Link
            to="/app/integrations"
            className="px-3.5 py-2 rounded-lg border border-[#DFE8E2] bg-white hover:bg-gray-50 text-xs font-bold inline-flex items-center text-[#2E7D5B]"
          >
            <BookOpen size={13} className="mr-1.5" /> API Register Docs
          </Link>
          <button
            onClick={loadConfig}
            className="px-3.5 py-2 rounded-lg border border-[#DFE8E2] bg-white hover:bg-gray-50 text-xs font-bold inline-flex items-center"
          >
            <RefreshCw size={13} className="mr-1.5" /> Refresh Status
          </button>
        </div>
      </div>

      {IS_DEMO_MODE && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start space-x-2">
          <AlertCircle size={16} className="text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong>Demo Mode — Backend Services Disabled:</strong> Showing demonstration provider states for GitHub Pages preview. Live <em>Test Connection</em>, <em>Synchronize</em>, and CSV upload actions are disabled without a running FastAPI backend. The API Integration Register remains viewable via <strong>API Register Docs</strong>.
          </div>
        </div>
      )}

      {/* Security Banner */}
      <div className="bg-[#EAF5EE] border border-[#59A978]/40 rounded-xl p-3.5 text-xs text-[#17211B] flex items-start space-x-2">
        <ShieldCheck size={16} className="text-[#2E7D5B] shrink-0 mt-0.5" />
        <div>
          <strong>Secure Credential Policy:</strong> API keys and secrets are configured exclusively in server-side <code>.env</code> variables (see <code>docs/API_CREDENTIAL_SETUP_GUIDE.md</code>). Secrets are never stored in browser <code>localStorage</code> or returned by API endpoints.
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-xs font-semibold flex items-center">
          <CheckCircle2 size={15} className="mr-2 shrink-0" /> {notice}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center">
          <AlertCircle size={15} className="mr-2 shrink-0" /> {error}
        </div>
      )}

      {/* 7 Integration Categories */}
      <div className="space-y-5">
        {CATEGORIES.map((category) => {
          const items = integrations.filter((i) => i.category === category);
          if (items.length === 0) return null;
          return (
            <div key={category} className="bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#17211B] border-b pb-2">{category}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {items.map((item) => {
                  const isTesting = testingKey === item.provider_key;
                  const isSyncing = syncingKey === item.provider_key;
                  const badgeStatus = isTesting ? 'TESTING' : item.connection_status;
                  return (
                    <div key={item.provider_key} className="p-4 rounded-xl bg-[#F6FAF7] border border-[#DFE8E2] flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-sm text-[#17211B]">{item.provider_name}</div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${STATUS_BADGE[badgeStatus] || STATUS_BADGE.OPTIONAL}`}>
                            {badgeStatus}
                          </span>
                        </div>
                        <div className="text-[#68756D]">
                          <strong>Credentials:</strong> {item.credential_status} • <strong>Priority:</strong> {item.priority}
                        </div>
                        {item.env_vars?.length > 0 && (
                          <div className="font-mono text-[10px] text-gray-500">
                            Env: {item.env_vars.join(', ')}
                          </div>
                        )}
                        <div className="text-[11px] text-gray-600 flex flex-wrap gap-x-4 gap-y-1">
                          <span>Last OK: {item.last_successful_connection ? item.last_successful_connection.slice(0, 16).replace('T', ' ') : 'Not tested'}</span>
                          {item.last_sync && <span>Last Sync: {item.last_sync.slice(0, 16).replace('T', ' ')}</span>}
                        </div>
                        {item.error_message && (
                          <div className="text-[11px] text-red-600 font-semibold">Error: {item.error_message}</div>
                        )}
                        {item.last_message && !item.error_message && (
                          <div className="text-[11px] text-gray-600 italic">{item.last_message}</div>
                        )}
                      </div>

                      {showActionControls && (
                        <div className="flex items-center space-x-2 pt-2 border-t border-gray-200/70">
                          <button
                            disabled={IS_DEMO_MODE || isTesting || isSyncing}
                            title={IS_DEMO_MODE ? 'Backend disabled in Demo Mode' : 'Test live provider connection'}
                            onClick={() => handleTest(item.provider_key)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-[#DFE8E2] hover:border-[#2E7D5B] font-bold inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <PlugZap size={12} className="mr-1 text-[#2E7D5B]" />
                            {isTesting ? 'Testing...' : 'Test Connection'}
                          </button>
                          {item.can_sync && (
                            <button
                              disabled={IS_DEMO_MODE || isTesting || isSyncing}
                              title={IS_DEMO_MODE ? 'Backend disabled in Demo Mode' : 'Synchronize external records'}
                              onClick={() => handleSync(item.provider_key)}
                              className="px-3 py-1.5 rounded-lg bg-[#2E7D5B] hover:bg-[#236348] text-white font-bold inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <RefreshCw size={12} className={`mr-1 ${isSyncing ? 'animate-spin' : ''}`} />
                              {isSyncing ? 'Syncing...' : 'Synchronize'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lab & Field CSV Importer (Zero External Credentials Required) */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-4 text-xs">
        <h3 className="font-bold text-sm text-[#17211B] border-b pb-2 flex items-center">
          <Upload size={15} className="mr-2 text-[#2E7D5B]" />
          Laboratory & Field CSV Data Importer (No API Keys Required)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F6FAF7] border border-[#DFE8E2] space-y-2">
            <div className="font-bold text-[#17211B]">Water Quality CSV (CPCB / India-WRIS / Lab)</div>
            <p className="text-[11px] text-gray-600">
              Columns: <code>station_name, sampled_at, ph, do, bod, cod, tss, turbidity, latitude, longitude</code>
            </p>
            <input type="file" accept=".csv" onChange={(e) => setWqFile(e.target.files?.[0] || null)} className="block w-full text-[11px]" />
            <button
              disabled={IS_DEMO_MODE || !wqFile || importing}
              onClick={() => handleCsvImport('wq')}
              className="px-3 py-1.5 rounded-lg bg-[#17211B] text-white font-bold disabled:opacity-50"
            >
              {IS_DEMO_MODE ? 'Disabled in Demo Mode' : 'Import Water Quality CSV'}
            </button>
          </div>
          <div className="p-4 rounded-xl bg-[#F6FAF7] border border-[#DFE8E2] space-y-2">
            <div className="font-bold text-[#17211B]">Field Quadrat & Biomass CSV</div>
            <p className="text-[11px] text-gray-600">
              Columns: <code>latitude, longitude, observed_at, plant_species, coverage_percent, quadrat_area_m2, fresh_biomass_kg, moisture_percent, ts_percent, vs_percent_of_ts, verification_decision</code>
            </p>
            <input type="file" accept=".csv" onChange={(e) => setGtFile(e.target.files?.[0] || null)} className="block w-full text-[11px]" />
            <button
              disabled={IS_DEMO_MODE || !gtFile || importing}
              onClick={() => handleCsvImport('gt')}
              className="px-3 py-1.5 rounded-lg bg-[#17211B] text-white font-bold disabled:opacity-50"
            >
              {IS_DEMO_MODE ? 'Disabled in Demo Mode' : 'Import Ground Truth CSV'}
            </button>
          </div>
        </div>
      </div>

      {/* Search Window Preferences */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3 text-xs">
        <h3 className="font-bold text-sm text-[#17211B] border-b pb-2">Default Workspace Date Range</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-gray-600 mb-1">Start Date</label>
            <input type="date" value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block font-bold text-gray-600 mb-1">End Date</label>
            <input type="date" value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2" />
          </div>
        </div>
      </div>

      {/* Synchronization History */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3 text-xs">
        <h3 className="font-bold text-sm text-[#17211B] border-b pb-2 flex items-center">
          <Clock size={15} className="mr-2 text-[#2E7D5B]" /> Synchronization & Connection Test History ({logs.length})
        </h3>
        {logs.length === 0 ? (
          <p className="text-gray-500 py-4">No provider tests or synchronizations logged yet.</p>
        ) : (
          <div className="overflow-x-auto max-h-64">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-[#F6FAF7] font-bold text-gray-600">
                <tr>
                  <th className="px-3 py-2 text-left">Time (UTC)</th>
                  <th className="px-3 py-2 text-left">Provider</th>
                  <th className="px-3 py-2 text-left">Action</th>
                  <th className="px-3 py-2 text-left">Status</th>
                  <th className="px-3 py-2 text-left">Counts (F/S/Dup)</th>
                  <th className="px-3 py-2 text-left">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="px-3 py-2 whitespace-nowrap">{l.synced_at.slice(0, 19).replace('T', ' ')}</td>
                    <td className="px-3 py-2 font-mono">{l.provider_key}</td>
                    <td className="px-3 py-2 uppercase font-semibold">{l.action}</td>
                    <td className="px-3 py-2 font-bold">{l.status}</td>
                    <td className="px-3 py-2">{l.records_fetched} / {l.records_saved} / {l.duplicates_skipped}</td>
                    <td className="px-3 py-2 text-gray-600">{l.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
