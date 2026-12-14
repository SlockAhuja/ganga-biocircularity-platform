import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ExternalLink,
  ShieldCheck,
  Search,
  Settings,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Database,
} from 'lucide-react';
import { api } from '../../services/api';
import { IS_DEMO_MODE } from '../../services/demoMode';

interface RegisterEntry {
  providerKey?: string;
  provider: string;
  category: string;
  purpose: string;
  officialUrl: string;
  docsUrl: string;
  auth: string;
  envVars: string[];
  registrationRequired: string;
  cost: string;
  defaultStatus: string;
  testMethod: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
}

const REGISTER_ENTRIES: RegisterEntry[] = [
  // 1. Satellite & Earth Observation
  {
    providerKey: 'earth_search_stac',
    provider: 'Element84 Earth Search (Sentinel-2 L2A STAC)',
    category: 'Satellite & Earth Observation',
    purpose: 'Primary Sentinel-2 Level-2A scene discovery & Cloud-Optimized GeoTIFF (COG) band clipping (B02, B03, B04, B08, B11, SCL)',
    officialUrl: 'https://www.element84.com/earth-search/',
    docsUrl: 'https://earth-search.aws.element84.com/v1',
    auth: 'Public unauthenticated STAC v1 & S3 public requester-free COGs',
    envVars: ['STAC_API_URL', 'STAC_COLLECTION'],
    registrationRequired: 'No (no credentials required for existing STAC workflow)',
    cost: 'Free public AWS Open Data',
    defaultStatus: 'CONNECTED',
    testMethod: 'POST /api/integrations/earth_search_stac/test & POST /api/satellite/scenes/search',
    priority: 'Critical',
  },
  {
    providerKey: 'gee_s2_sr_harmonized',
    provider: 'Google Earth Engine (COPERNICUS/S2_SR_HARMONIZED)',
    category: 'Satellite & Earth Observation',
    purpose: 'Cloud-side Sentinel-2 Harmonized Surface Reflectance filtering, server-side masking & tile serving',
    officialUrl: 'https://earthengine.google.com/',
    docsUrl: 'https://developers.google.com/earth-engine/apidocs',
    auth: 'Google Cloud Service Account JSON or user OAuth',
    envVars: ['GEE_ENABLED', 'GEE_PROJECT_ID', 'GEE_SERVICE_ACCOUNT_EMAIL', 'GEE_SERVICE_ACCOUNT_KEY_PATH'],
    registrationRequired: 'Yes (Google Cloud + Earth Engine registration)',
    cost: 'Free for non-commercial research; commercial tiered',
    defaultStatus: 'NOT CONFIGURED',
    testMethod: 'POST /api/integrations/gee_s2_sr_harmonized/test (ee.Number(1).getInfo())',
    priority: 'High',
  },
  {
    providerKey: 'copernicus_dataspace',
    provider: 'Copernicus Data Space Ecosystem (CDSE)',
    category: 'Satellite & Earth Observation',
    purpose: 'Official ESA Sentinel-2 archive fallback & additional L1C/L2A/Sentinel-1 SAR products',
    officialUrl: 'https://dataspace.copernicus.eu/',
    docsUrl: 'https://documentation.dataspace.copernicus.eu/APIs/STAC.html',
    auth: 'OAuth2 Password/Client Credentials via Keycloak (cdse-public)',
    envVars: ['CDSE_USERNAME', 'CDSE_PASSWORD', 'CDSE_CLIENT_ID'],
    registrationRequired: 'Yes',
    cost: 'Free public tier with monthly download/processing quotas',
    defaultStatus: 'OPTIONAL',
    testMethod: 'OAuth token POST to CDSE identity endpoint + STAC /v1/ query',
    priority: 'Medium',
  },
  {
    providerKey: 'nasa_earthdata',
    provider: 'NASA Earthdata (CMR / AppEEARS)',
    category: 'Satellite & Earth Observation',
    purpose: 'Auxiliary optical/thermal & hydrological datasets (Landsat/HLS/MODIS/SMAP)',
    officialUrl: 'https://www.earthdata.nasa.gov/',
    docsUrl: 'https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html',
    auth: 'Earthdata Login Bearer Token',
    envVars: ['EARTHDATA_TOKEN'],
    registrationRequired: 'Yes',
    cost: 'Free',
    defaultStatus: 'OPTIONAL',
    testMethod: 'CMR collection query with Bearer header',
    priority: 'Low',
  },
  {
    provider: 'Sentinel Hub (Process / Catalog API)',
    category: 'Satellite & Earth Observation',
    purpose: 'High-throughput statistical API & custom evalscript rendering if required beyond STAC/GEE',
    officialUrl: 'https://www.sentinel-hub.com/',
    docsUrl: 'https://docs.sentinel-hub.com/api/latest/',
    auth: 'OAuth2 Client ID & Secret',
    envVars: ['SENTINELHUB_CLIENT_ID', 'SENTINELHUB_CLIENT_SECRET'],
    registrationRequired: 'Yes',
    cost: 'Paid / limited 30-day trial',
    defaultStatus: 'OPTIONAL',
    testMethod: 'OAuth token check (not required while Earth Search STAC is active)',
    priority: 'Low',
  },

  // 2. GIS & Mapping
  {
    providerKey: 'maptiler',
    provider: 'MapTiler Satellite & Vector Basemaps',
    category: 'GIS & Mapping',
    purpose: 'High-resolution commercial satellite & hybrid basemaps inside Leaflet GIS Workspace',
    officialUrl: 'https://www.maptiler.com/',
    docsUrl: 'https://docs.maptiler.com/cloud/api/maps/',
    auth: 'API Key (query parameter)',
    envVars: ['VITE_MAPTILER_API_KEY', 'MAPTILER_API_KEY'],
    registrationRequired: 'Yes',
    cost: 'Free tier (non-commercial, up to 100k tile requests/mo); paid plans above',
    defaultStatus: 'OPTIONAL',
    testMethod: 'HTTP GET to MapTiler tile JSON / status endpoint (falls back to Esri)',
    priority: 'Medium',
  },
  {
    providerKey: 'esri_world_imagery',
    provider: 'Esri World Imagery',
    category: 'GIS & Mapping',
    purpose: 'Default satellite imagery basemap for Prayagraj & Ganga reaches',
    officialUrl: 'https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9',
    docsUrl: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',
    auth: 'Public attribution (Tiles © Esri)',
    envVars: [],
    registrationRequired: 'No',
    cost: 'Free for low-volume / non-commercial web map display per Esri TOU',
    defaultStatus: 'CONNECTED',
    testMethod: 'POST /api/integrations/esri_world_imagery/test',
    priority: 'High',
  },
  {
    providerKey: 'openstreetmap',
    provider: 'OpenStreetMap Standard Tiles',
    category: 'GIS & Mapping',
    purpose: 'Street, bridge, ghat & urban context basemap',
    officialUrl: 'https://www.openstreetmap.org/',
    docsUrl: 'https://operations.osmfoundation.org/policies/tiles/',
    auth: 'Public attribution (© OpenStreetMap contributors)',
    envVars: [],
    registrationRequired: 'No',
    cost: 'Free subject to OSM Tile Usage Policy (no bulk scraping)',
    defaultStatus: 'CONNECTED',
    testMethod: 'POST /api/integrations/openstreetmap/test',
    priority: 'High',
  },
  {
    provider: 'OpenTopoMap',
    category: 'GIS & Mapping',
    purpose: 'Terrain & elevation contour basemap for floodplain slope context',
    officialUrl: 'https://opentopomap.org/',
    docsUrl: 'https://wiki.openstreetmap.org/wiki/OpenTopoMap',
    auth: 'Public attribution (© OpenTopoMap)',
    envVars: [],
    registrationRequired: 'No',
    cost: 'Free subject to fair-use tile limits',
    defaultStatus: 'CONNECTED',
    testMethod: 'Tile endpoint HTTP check',
    priority: 'Low',
  },

  // 3. Weather & Climate
  {
    providerKey: 'open_meteo',
    provider: 'Open-Meteo',
    category: 'Weather & Climate',
    purpose: 'Live air temperature, relative humidity, precipitation, wind speed & shortwave solar radiation for Prayagraj growth/drying context',
    officialUrl: 'https://open-meteo.com/',
    docsUrl: 'https://open-meteo.com/en/docs',
    auth: 'Public unauthenticated REST JSON API',
    envVars: [],
    registrationRequired: 'No',
    cost: 'Free for non-commercial use (<10,000 calls/day)',
    defaultStatus: 'CONNECTED',
    testMethod: 'POST /api/integrations/open_meteo/test & GET /api/downstream/weather',
    priority: 'High',
  },
  {
    providerKey: 'nasa_power',
    provider: 'NASA POWER',
    category: 'Weather & Climate',
    purpose: 'Authoritative historical & agro-climatological solar irradiance (ALLSKY_SFC_SW_DWN), temperature (T2M), precipitation & humidity time series',
    officialUrl: 'https://power.larc.nasa.gov/',
    docsUrl: 'https://power.larc.nasa.gov/docs/services/api/',
    auth: 'Public unauthenticated REST API',
    envVars: [],
    registrationRequired: 'No',
    cost: 'Free public NASA service',
    defaultStatus: 'CONNECTED',
    testMethod: 'POST /api/integrations/nasa_power/test & sync',
    priority: 'Medium',
  },

  // 4. Water Quality & River Monitoring
  {
    providerKey: 'cpcb_nwmp_india_wris',
    provider: 'CPCB NWMP (National Water Quality Monitoring Programme)',
    category: 'Water Quality & River Monitoring',
    purpose: 'Reference Ganga physicochemical & bacteriological station data near Prayagraj (NWMP-1046, 1049, 1050)',
    officialUrl: 'https://cpcb.nic.in/nwmp-data/',
    docsUrl: 'https://cpcb.nic.in/nwmp-data/',
    auth: 'No public unauthenticated live REST API; publishes annual downloadable Excel/PDF tables',
    envVars: [],
    registrationRequired: 'No for annual downloads; authorization required for internal portals',
    cost: 'Free public reports',
    defaultStatus: 'REFERENCE DATA ONLY',
    testMethod: 'GET /api/downstream/water-quality or CSV import',
    priority: 'High',
  },
  {
    providerKey: 'cpcb_nwmp_india_wris',
    provider: 'India-WRIS / National Water Data Portal (NWIC / CWC)',
    category: 'Water Quality & River Monitoring',
    purpose: 'Surface water quality (manual chemical/biological parameters) & gauge metadata for Uttar Pradesh / Prayagraj',
    officialUrl: 'https://indiawris.gov.in/',
    docsUrl: 'https://nwdp.nwic.gov.in/',
    auth: 'WebGIS / CKAN portal downloads (CSV, JSON, Excel, XML); restricted real-time CWC telemetry',
    envVars: [],
    registrationRequired: 'Portal registration for bulk/custom queries',
    cost: 'Free',
    defaultStatus: 'REFERENCE DATA ONLY',
    testMethod: 'Import NWIC/India-WRIS CSV via POST /api/integrations/import/water-quality-csv',
    priority: 'High',
  },

  // 5. Laboratory & Field Data Imports
  {
    providerKey: 'field_lab_importer',
    provider: 'BioRiver Lab & Field Importer (CSV / GeoJSON)',
    category: 'Laboratory & Field Imports',
    purpose: 'Import field quadrats, GPS points, lab water quality (pH, DO, BOD, COD, TSS, heavy metals), biomass TS/VS, and BMP data',
    officialUrl: '',
    docsUrl: '',
    auth: 'BioRiver JWT (admin, researcher, field_operator)',
    envVars: [],
    registrationRequired: 'No (internal platform endpoint)',
    cost: 'Free',
    defaultStatus: 'CONNECTED',
    testMethod: 'Upload CSV via Settings Importer or POST /api/integrations/import/water-quality-csv',
    priority: 'Critical',
  },

  // 6. Email & Notifications
  {
    providerKey: 'smtp_email',
    provider: 'SMTP Server (Generic / Institutional)',
    category: 'Email & Notifications',
    purpose: 'Registration verification, password reset & job alerts',
    officialUrl: '',
    docsUrl: '',
    auth: 'Username & Password (RFC 5321 SMTP/STARTTLS)',
    envVars: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM_EMAIL'],
    registrationRequired: 'Yes',
    cost: 'Depends on mail provider',
    defaultStatus: 'NOT CONFIGURED',
    testMethod: 'Send test verification message via configured SMTP',
    priority: 'Medium',
  },
  {
    providerKey: 'resend',
    provider: 'Resend',
    category: 'Email & Notifications',
    purpose: 'Transactional email API alternative to raw SMTP',
    officialUrl: 'https://resend.com/',
    docsUrl: 'https://resend.com/docs/api-reference/introduction',
    auth: 'Bearer API Key',
    envVars: ['RESEND_API_KEY', 'EMAIL_FROM'],
    registrationRequired: 'Yes',
    cost: 'Free tier (3,000 emails/mo)',
    defaultStatus: 'OPTIONAL',
    testMethod: 'API test send once key provided',
    priority: 'Low',
  },
  {
    provider: 'SendGrid / Amazon SES',
    category: 'Email & Notifications',
    purpose: 'High-volume transactional email delivery',
    officialUrl: 'https://sendgrid.com/',
    docsUrl: 'https://docs.sendgrid.com/api-reference/',
    auth: 'API Key / AWS IAM',
    envVars: ['SENDGRID_API_KEY'],
    registrationRequired: 'Yes',
    cost: 'Free/low-cost usage tiers',
    defaultStatus: 'OPTIONAL',
    testMethod: 'API test send once key provided',
    priority: 'Low',
  },

  // 7. Database Infrastructure
  {
    providerKey: 'database_engine',
    provider: 'PostgreSQL + PostGIS (Docker) / SQLite Local Dev DB',
    category: 'Database Infrastructure',
    purpose: 'Spatial persistence for AOIs, candidate polygons, change diffs, ground truth & sync logs',
    officialUrl: 'https://postgis.net/',
    docsUrl: 'https://postgis.net/documentation/',
    auth: 'DB user/password in DATABASE_URL (SQLite active locally while Docker daemon is off)',
    envVars: ['DATABASE_URL'],
    registrationRequired: 'Self-hosted / Docker (docker-compose.yml)',
    cost: 'Open source',
    defaultStatus: 'CONNECTED',
    testMethod: 'GET /api/health & alembic upgrade head',
    priority: 'Critical',
  },
];

const STATUS_BADGE: Record<string, string> = {
  CONNECTED: 'bg-green-100 text-green-800 border-green-200',
  'NOT CONFIGURED': 'bg-amber-100 text-amber-800 border-amber-200',
  'NOT CONNECTED': 'bg-red-50 text-red-700 border-red-200',
  'DEMO MODE': 'bg-sky-100 text-sky-800 border-sky-200',
  ERROR: 'bg-red-100 text-red-800 border-red-200',
  OPTIONAL: 'bg-slate-100 text-slate-700 border-slate-200',
  'REFERENCE DATA ONLY': 'bg-purple-100 text-purple-800 border-purple-200',
};

const CATEGORIES = [
  'All Categories',
  'Satellite & Earth Observation',
  'GIS & Mapping',
  'Weather & Climate',
  'Water Quality & River Monitoring',
  'Laboratory & Field Imports',
  'Email & Notifications',
  'Database Infrastructure',
];

export const IntegrationsRegisterPage: React.FC = () => {
  const [liveMap, setLiveMap] = useState<Record<string, any>>({});
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.integrations
      .status()
      .then((res) => {
        const next: Record<string, any> = {};
        for (const item of res.integrations || []) {
          next[item.provider_key] = item;
        }
        setLiveMap(next);
      })
      .catch(() => {});
  }, []);

  const filtered = REGISTER_ENTRIES.filter((e) => {
    const matchesCat = categoryFilter === 'All Categories' || e.category === categoryFilter;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      e.provider.toLowerCase().includes(q) ||
      e.purpose.toLowerCase().includes(q) ||
      e.envVars.some((v) => v.toLowerCase().includes(q));
    return matchesCat && matchesQ;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#17211B] flex items-center">
            <BookOpen size={20} className="mr-2 text-[#2E7D5B]" /> API Integration Register & Credential Documentation
          </h1>
          <p className="text-xs text-[#68756D]">
            Live mirror of <code>docs/API_INTEGRATION_REGISTER.md</code> and <code>docs/API_CREDENTIAL_SETUP_GUIDE.md</code>{' '}
            {IS_DEMO_MODE ? 'in Demo Mode preview (backend disabled).' : 'with real-time backend status.'}
          </p>
        </div>
        <Link
          to="/app/settings"
          className="px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#236348] text-white text-xs font-bold inline-flex items-center"
        >
          <Settings size={14} className="mr-1.5" /> Test & Configure in Settings
        </Link>
      </div>

      {/* Security & Policy Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[#EAF5EE] border border-[#59A978]/40 rounded-xl p-4 text-xs text-[#17211B] flex items-start space-x-2.5">
          <ShieldCheck size={18} className="text-[#2E7D5B] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">Zero-Secret Frontend Exposure Policy</div>
            <p className="text-[#4B5A52]">
              No API keys, tokens, or passwords are stored in <code>localStorage</code> or returned by BioRiver endpoints. Only server-side environment variable names and boolean/connection checks appear here.
            </p>
          </div>
        </div>
        <div className="bg-white border border-[#DFE8E2] rounded-xl p-4 text-xs flex items-start space-x-2.5">
          <CheckCircle2 size={18} className="text-[#2E7D5B] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-[#17211B]">Works Immediately Without Keys</div>
            <p className="text-[#68756D]">
              Earth Search STAC (Sentinel-2 L2A), Esri/OSM basemaps, Open-Meteo, NASA POWER, SQLite, and CSV imports are already live.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                categoryFilter === cat
                  ? 'bg-[#2E7D5B] text-white'
                  : 'bg-[#F6FAF7] text-[#17211B] border border-[#DFE8E2] hover:border-[#2E7D5B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter provider or env var..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#DFE8E2] text-xs"
          />
        </div>
      </div>

      {/* Register Table */}
      <div className="bg-white rounded-xl border border-[#DFE8E2] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F6FAF7] border-b border-[#DFE8E2] text-[10px] uppercase tracking-wider text-gray-500">
              <tr>
                <th className="py-3 px-4">Provider & Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Purpose</th>
                <th className="py-3 px-4">Environment Variables</th>
                <th className="py-3 px-4">Auth / Reg / Cost</th>
                <th className="py-3 px-4">Docs & Test Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((entry, idx) => {
                const live = entry.providerKey ? liveMap[entry.providerKey] : null;
                const status = live?.connection_status || entry.defaultStatus;
                return (
                  <tr key={`${entry.provider}-${idx}`} className="hover:bg-[#F6FAF7]/60 align-top">
                    <td className="py-3.5 px-4 min-w-[200px]">
                      <div className="font-bold text-[#17211B]">{entry.provider}</div>
                      <div className="text-[10px] text-[#2E7D5B] font-semibold mt-0.5">{entry.category}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">Priority: {entry.priority}</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_BADGE[status] || STATUS_BADGE.OPTIONAL}`}>
                        {status}
                      </span>
                      {live?.last_successful_connection && (
                        <div className="text-[10px] text-gray-500 mt-1">
                          Tested: {live.last_successful_connection.slice(0, 16).replace('T', ' ')}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#4B5A52] max-w-[260px]">{entry.purpose}</td>
                    <td className="py-3.5 px-4 font-mono text-[10px] min-w-[170px]">
                      {entry.envVars.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {entry.envVars.map((v) => (
                            <span key={v} className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-700 inline-flex items-center">
                              <KeyRound size={10} className="mr-1 text-slate-400" />
                              {v}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">None required</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-[#4B5A52] max-w-[220px] space-y-1">
                      <div><strong>Auth:</strong> {entry.auth}</div>
                      <div><strong>Reg:</strong> {entry.registrationRequired}</div>
                      <div><strong>Tier:</strong> {entry.cost}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[11px] space-y-1.5 min-w-[210px]">
                      <div className="flex flex-wrap gap-2">
                        {entry.officialUrl && (
                          <a href={entry.officialUrl} target="_blank" rel="noreferrer" className="text-[#2E7D5B] hover:underline font-semibold inline-flex items-center">
                            Site <ExternalLink size={11} className="ml-0.5" />
                          </a>
                        )}
                        {entry.docsUrl && (
                          <a href={entry.docsUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline font-semibold inline-flex items-center">
                            API Docs <ExternalLink size={11} className="ml-0.5" />
                          </a>
                        )}
                      </div>
                      <div className="text-[10px] text-gray-500 font-mono break-words">{entry.testMethod}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Onboarding Priority Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-2">
          <div className="font-bold text-[#17211B] flex items-center">
            <AlertTriangle size={15} className="mr-1.5 text-amber-600" /> Priority External Credentials to Obtain First
          </div>
          <ol className="list-decimal list-inside space-y-1 text-[#4B5A52]">
            <li><strong>PostgreSQL + PostGIS (Docker):</strong> Start Docker Desktop & run <code>docker compose up -d db</code> with <code>DATABASE_URL</code> in <code>.env</code>.</li>
            <li><strong>Google Earth Engine:</strong> Service Account JSON key + <code>GEE_ENABLED=true</code> + <code>GEE_PROJECT_ID</code> for server-side <code>S2_SR_HARMONIZED</code> processing.</li>
            <li><strong>Email Provider (SMTP / Resend):</strong> Required only if turning on public signup verification emails.</li>
          </ol>
        </div>
        <div className="bg-white rounded-xl border border-[#DFE8E2] p-4 space-y-2">
          <div className="font-bold text-[#17211B] flex items-center">
            <Database size={15} className="mr-1.5 text-[#2E7D5B]" /> Reference-Only Official Water Datasets (No Live API)
          </div>
          <p className="text-[#4B5A52]">
            CPCB NWMP and India-WRIS / NWIC do not expose unauthenticated live REST telemetry for Prayagraj stations. Export CSV/Excel files from{' '}
            <a href="https://nwdp.nwic.gov.in/" target="_blank" rel="noreferrer" className="text-[#2E7D5B] font-semibold underline">
              nwdp.nwic.gov.in
            </a>{' '}
            or{' '}
            <a href="https://cpcb.nic.in/nwmp-data/" target="_blank" rel="noreferrer" className="text-[#2E7D5B] font-semibold underline">
              cpcb.nic.in/nwmp-data
            </a>{' '}
            and ingest them directly via the CSV importer in Settings.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IntegrationsRegisterPage;

