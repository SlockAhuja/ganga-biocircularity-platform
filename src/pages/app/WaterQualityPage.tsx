import React, { useEffect, useState } from 'react';
import { Droplets, CloudRain, ShieldAlert, Database, Plus } from 'lucide-react';
import { api } from '../../services/api';
import { IS_DEMO_MODE } from '../../services/demoMode';
import { useWorkspace } from '../../context/WorkspaceContext';

export const WaterQualityPage: React.FC = () => {
  const { selectedRegion, selectedRegionId } = useWorkspace();
  const [wq, setWq] = useState<any>(null);
  const [weather, setWeather] = useState<any>(null);
  const [samples, setSamples] = useState<any[]>([]);
  const [form, setForm] = useState({
    station_name: 'Sangam Bank Sample',
    ph: '7.5',
    dissolved_oxygen_mg_l: '5.8',
    bod_mg_l: '3.4',
    cod_mg_l: '16.5',
    tss_mg_l: '29.0',
    turbidity_ntu: '18.2',
  });

  const loadSamples = async () => {
    if (!selectedRegionId) return;
    const list = await api.downstream.listWaterSamples(selectedRegionId);
    setSamples(list);
  };

  useEffect(() => {
    api.downstream.waterQuality().then(setWq).catch(() => {});
  }, []);

  useEffect(() => {
    api.downstream.weather(selectedRegionId ?? undefined).then(setWeather).catch(() => {});
    loadSamples().catch(() => {});
  }, [selectedRegionId]);

  const handleSaveSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRegionId || !selectedRegion) return;
    await api.downstream.createWaterSample({
      region_id: selectedRegionId,
      station_name: form.station_name,
      latitude: selectedRegion.center_lat,
      longitude: selectedRegion.center_lon,
      sampled_at: new Date().toISOString(),
      ph: Number(form.ph),
      dissolved_oxygen_mg_l: Number(form.dissolved_oxygen_mg_l),
      bod_mg_l: Number(form.bod_mg_l),
      cod_mg_l: Number(form.cod_mg_l),
      tss_mg_l: Number(form.tss_mg_l),
      turbidity_ntu: Number(form.turbidity_ntu),
      lab_source: 'Field & Laboratory Measurement',
    });
    await loadSamples();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#17211B]">Water Quality & Contaminant Monitoring</h2>
        <p className="text-sm text-[#68756D]">
          Separates field/laboratory measurements (OBSERVED), CPCB NWMP / India-WRIS station baselines (REFERENCE), and live Open-Meteo meteorology.
        </p>
      </div>

      {/* Live Open-Meteo */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-[#17211B] flex items-center">
            <CloudRain size={17} className="mr-2 text-[#4B8DB8]" />
            Live Open-Meteo Meteorological Context
          </h3>
          <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-[10px] font-bold uppercase">
            {IS_DEMO_MODE ? 'DEMO / SIMULATED' : `OBSERVED / ${weather?.status || 'loading'}`}
          </span>
        </div>
        {weather?.status === 'operational' && weather.current ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="bg-[#F6FAF7] p-3 rounded-lg border border-[#DFE8E2]"><div className="text-gray-500 font-bold uppercase">Air Temperature</div><div className="text-xl font-extrabold mt-1">{weather.current.temperature_2m} °C</div></div>
            <div className="bg-[#F6FAF7] p-3 rounded-lg border border-[#DFE8E2]"><div className="text-gray-500 font-bold uppercase">Relative Humidity</div><div className="text-xl font-extrabold mt-1">{weather.current.relative_humidity_2m} %</div></div>
            <div className="bg-[#F6FAF7] p-3 rounded-lg border border-[#DFE8E2]"><div className="text-gray-500 font-bold uppercase">Precipitation</div><div className="text-xl font-extrabold mt-1">{weather.current.precipitation} mm</div></div>
            <div className="bg-[#F6FAF7] p-3 rounded-lg border border-[#DFE8E2]"><div className="text-gray-500 font-bold uppercase">Wind Speed (10m)</div><div className="text-xl font-extrabold mt-1">{weather.current.wind_speed_10m} km/h</div></div>
          </div>
        ) : (
          <p className="text-xs text-gray-500">{weather?.error || 'Fetching live Open-Meteo telemetry...'}</p>
        )}
      </div>

      {/* Log Field / Lab Water Sample (OBSERVED) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSaveSample} className="lg:col-span-5 bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-bold text-sm text-[#17211B]">Record Lab / Field Water Sample</h3>
            <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-bold">OBSERVED</span>
          </div>
          <div>
            <label className="block font-bold text-gray-600 mb-1">Sampling Location</label>
            <input required type="text" value={form.station_name} onChange={(e) => setForm({ ...form, station_name: e.target.value })} className="w-full border border-[#DFE8E2] rounded-lg px-2.5 py-2" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="block font-bold text-gray-600 mb-1">pH</label><input type="number" step="0.1" value={form.ph} onChange={(e) => setForm({ ...form, ph: e.target.value })} className="w-full border rounded px-2 py-1.5" /></div>
            <div><label className="block font-bold text-gray-600 mb-1">DO (mg/L)</label><input type="number" step="0.1" value={form.dissolved_oxygen_mg_l} onChange={(e) => setForm({ ...form, dissolved_oxygen_mg_l: e.target.value })} className="w-full border rounded px-2 py-1.5" /></div>
            <div><label className="block font-bold text-gray-600 mb-1">BOD (mg/L)</label><input type="number" step="0.1" value={form.bod_mg_l} onChange={(e) => setForm({ ...form, bod_mg_l: e.target.value })} className="w-full border rounded px-2 py-1.5" /></div>
            <div><label className="block font-bold text-gray-600 mb-1">COD (mg/L)</label><input type="number" step="0.1" value={form.cod_mg_l} onChange={(e) => setForm({ ...form, cod_mg_l: e.target.value })} className="w-full border rounded px-2 py-1.5" /></div>
            <div><label className="block font-bold text-gray-600 mb-1">TSS (mg/L)</label><input type="number" step="0.1" value={form.tss_mg_l} onChange={(e) => setForm({ ...form, tss_mg_l: e.target.value })} className="w-full border rounded px-2 py-1.5" /></div>
            <div><label className="block font-bold text-gray-600 mb-1">Turb. (NTU)</label><input type="number" step="0.1" value={form.turbidity_ntu} onChange={(e) => setForm({ ...form, turbidity_ntu: e.target.value })} className="w-full border rounded px-2 py-1.5" /></div>
          </div>
          <button type="submit" className="w-full bg-[#2E7D5B] hover:bg-[#236348] text-white py-2 rounded-lg font-bold flex items-center justify-center">
            <Plus size={14} className="mr-1.5" /> Save Observed Sample
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-xl border border-[#DFE8E2] p-5">
          <h3 className="font-bold text-sm text-[#17211B] mb-3">Recorded Laboratory / Field Samples ({samples.length})</h3>
          {samples.length === 0 ? (
            <p className="text-xs text-gray-500 py-8 text-center">No observed water samples recorded in this region yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-xs">
                <thead className="bg-[#F6FAF7] font-bold text-gray-600">
                  <tr>
                    <th className="px-3 py-2 text-left">Station</th>
                    <th className="px-3 py-2 text-left">Date</th>
                    <th className="px-3 py-2 text-left">pH</th>
                    <th className="px-3 py-2 text-left">DO</th>
                    <th className="px-3 py-2 text-left">BOD</th>
                    <th className="px-3 py-2 text-left">TSS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {samples.map((s) => (
                    <tr key={s.id}>
                      <td className="px-3 py-2 font-bold">{s.station_name}</td>
                      <td className="px-3 py-2">{s.sampled_at.slice(0, 10)}</td>
                      <td className="px-3 py-2">{s.ph}</td>
                      <td className="px-3 py-2">{s.dissolved_oxygen_mg_l}</td>
                      <td className="px-3 py-2">{s.bod_mg_l}</td>
                      <td className="px-3 py-2">{s.tss_mg_l}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* CPCB / India-WRIS Reference Stations */}
      {wq && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#DFE8E2] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-[#17211B] flex items-center">
                <Droplets size={17} className="mr-2 text-[#2E7D5B]" />
                CPCB NWMP / India-WRIS Stations
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                REFERENCE
              </span>
            </div>
            <p className="text-[11px] text-[#68756D] mb-3">{wq.provenance?.cpcb_nwmp_api}</p>
            <div className="space-y-2.5 text-xs">
              {wq.stations?.map((s: any) => (
                <div key={s.station_code} className="p-3 rounded-lg bg-[#F6FAF7] border border-[#DFE8E2]">
                  <div className="font-bold text-[#17211B]">{s.name}</div>
                  <div className="text-gray-500 flex items-center mt-0.5">
                    <Database size={11} className="mr-1" /> {s.station_code} • {s.source}
                  </div>
                  <div className="mt-2 font-mono text-[11px]">
                    pH: {s.parameters?.pH} | DO: {s.parameters?.DO_mg_l} mg/L | BOD: {s.parameters?.BOD_mg_l} mg/L | TSS: {s.parameters?.TSS_mg_l} mg/L
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DFE8E2] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-[#17211B] flex items-center">
                <ShieldAlert size={17} className="mr-2 text-red-500" />
                Heavy Metal Uptake Screening
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                REFERENCE
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-xs">
                <thead className="bg-[#F6FAF7] font-bold text-gray-600">
                  <tr>
                    <th className="px-3 py-2 text-left">Element</th>
                    <th className="px-3 py-2 text-left">Conc. (mg/kg TS)</th>
                    <th className="px-3 py-2 text-left">Limit</th>
                    <th className="px-3 py-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {wq.heavy_metals?.map((m: any) => (
                    <tr key={m.element}>
                      <td className="px-3 py-2 font-bold">{m.element}</td>
                      <td className="px-3 py-2">{m.concentration_mg_kg_ts}</td>
                      <td className="px-3 py-2">{m.guideline_limit_mg_kg}</td>
                      <td className="px-3 py-2 text-green-700 font-semibold">{m.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WaterQualityPage;
