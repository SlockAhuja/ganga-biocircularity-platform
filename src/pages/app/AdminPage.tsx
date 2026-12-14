import React, { useEffect, useState } from 'react';
import { ShieldCheck, Database, Users } from 'lucide-react';
import { api } from '../../services/api';
import type { UserProfile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [providers, setProviders] = useState<any[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);

  const loadAdmin = async () => {
    const prov = await api.admin.providers();
    setProviders(prov.providers || []);
    if (user?.role === 'admin') {
      const u = await api.admin.listUsers();
      setUsers(u);
    }
    const j = await api.detections.listJobs();
    setJobs(j);
  };

  useEffect(() => {
    loadAdmin().catch(() => {});
  }, [user]);

  const handleRoleChange = async (id: number, role: string) => {
    await api.admin.updateUser(id, { role });
    await loadAdmin();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#17211B]">Administration & Providers</h2>
        <p className="text-sm text-[#68756D]">
          Inspect satellite provider health, background job queue status, and RBAC user roles.
        </p>
      </div>

      {/* Provider Diagnostics */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3">
        <h3 className="font-bold text-sm text-[#17211B] flex items-center">
          <Database size={16} className="mr-2 text-[#2E7D5B]" /> Satellite & Data Providers
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {providers.map((p) => (
            <div key={p.provider} className="p-4 rounded-xl bg-[#F6FAF7] border border-[#DFE8E2] space-y-1">
              <div className="flex justify-between font-bold text-[#17211B]">
                <span>{p.display_name}</span>
                <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-white border">{p.status}</span>
              </div>
              <div className="text-gray-600">{p.reason}</div>
              <div className="font-mono text-[11px] text-gray-500">Collection: {p.collection}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RBAC User Management (Admin Only) */}
      {user?.role === 'admin' ? (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#17211B] flex items-center">
            <Users size={16} className="mr-2 text-[#2E7D5B]" /> User Role Management (RBAC)
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-xs">
              <thead className="bg-[#F6FAF7] font-bold text-gray-600">
                <tr>
                  <th className="px-3 py-2 text-left">Name</th>
                  <th className="px-3 py-2 text-left">Email</th>
                  <th className="px-3 py-2 text-left">Organization</th>
                  <th className="px-3 py-2 text-left">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-3 py-2 font-bold">{u.full_name}</td>
                    <td className="px-3 py-2">{u.email}</td>
                    <td className="px-3 py-2">{u.organization}</td>
                    <td className="px-3 py-2">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="border border-[#DFE8E2] rounded px-2 py-1 bg-white font-semibold"
                      >
                        <option value="admin">admin</option>
                        <option value="researcher">researcher</option>
                        <option value="field_operator">field_operator</option>
                        <option value="viewer">viewer</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-4 text-xs text-gray-600 flex items-center">
          <ShieldCheck size={16} className="mr-2 text-[#2E7D5B]" />
          Signed in as <strong>{user?.role}</strong>. User role management requires <code>admin</code> privileges.
        </div>
      )}

      {/* Background Job Logs */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3">
        <h3 className="font-bold text-sm text-[#17211B]">Recent Background Analysis Jobs ({jobs.length})</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-[#F6FAF7] font-bold text-gray-600">
              <tr>
                <th className="px-3 py-2 text-left">Job</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Stage</th>
                <th className="px-3 py-2 text-left">Result Run</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="px-3 py-2 font-mono">#{j.id}</td>
                  <td className="px-3 py-2 font-bold">{j.status} ({j.progress}%)</td>
                  <td className="px-3 py-2">{j.error_message || j.stage_message}</td>
                  <td className="px-3 py-2">{j.result_id ? `Run #${j.result_id}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
