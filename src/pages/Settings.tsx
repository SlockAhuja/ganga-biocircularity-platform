import React from 'react';
import { Save, Database, Bell } from 'lucide-react';

export const Settings: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-[#17211B]">System Settings</h2>
        <p className="text-[#68756D] mt-1">Configure platform preferences and API integrations.</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
        <div className="flex items-center mb-6 border-b pb-4">
          <Database className="text-[#2E7D5B] mr-3" size={24} />
          <div>
            <h3 className="text-lg font-bold text-[#17211B]">Data Integrations (Phase 2)</h3>
            <p className="text-sm text-gray-500">Connect to external APIs for live satellite and sensor data.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <label className="text-sm font-medium text-gray-700">Google Earth Engine API</label>
            <div className="md:col-span-2">
              <input type="password" placeholder="Enter API Key" disabled className="w-full border border-gray-300 rounded-lg p-2 bg-gray-100 text-gray-500 cursor-not-allowed" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <label className="text-sm font-medium text-gray-700">Sentinel-2 Hub Key</label>
            <div className="md:col-span-2">
              <input type="password" placeholder="Enter API Key" disabled className="w-full border border-gray-300 rounded-lg p-2 bg-gray-100 text-gray-500 cursor-not-allowed" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <label className="text-sm font-medium text-gray-700">IoT Sensor Network Endpoint</label>
            <div className="md:col-span-2">
              <input type="text" placeholder="https://api.sensors.example.com" disabled className="w-full border border-gray-300 rounded-lg p-2 bg-gray-100 text-gray-500 cursor-not-allowed" />
            </div>
          </div>
        </div>
        <div className="mt-4 p-3 bg-orange-50 text-orange-700 text-sm rounded-lg border border-orange-100">
          <strong>Note:</strong> API configuration is disabled in the current Phase 1 Demo.
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#DFE8E2]">
        <div className="flex items-center mb-6 border-b pb-4">
          <Bell className="text-[#2E7D5B] mr-3" size={24} />
          <div>
            <h3 className="text-lg font-bold text-[#17211B]">Preferences</h3>
            <p className="text-sm text-gray-500">Display and notification settings.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Email Notifications</p>
              <p className="text-sm text-gray-500">Receive daily summary reports.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2E7D5B]"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">High Contaminant Alerts</p>
              <p className="text-sm text-gray-500">Push notifications for dangerous levels.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2E7D5B]"></div>
            </label>
          </div>
        </div>
        
        <div className="mt-8 flex justify-end">
          <button className="bg-[#2E7D5B] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#236348] transition-colors flex items-center">
            <Save size={18} className="mr-2" />
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
