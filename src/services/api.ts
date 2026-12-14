import { IS_DEMO_MODE } from './demoMode';
import { demoApi } from './demoApi';

function resolveApiBase(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (configured) return configured.replace(/\/$/, '');
  if (import.meta.env.DEV) {
    return 'http://localhost:8000/api';
  }
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('bioriver.io')) {
    return 'https://api.bioriver.io/api';
  }
  return '/api';
}

const API_BASE = resolveApiBase();
export const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

export function resolveStorageUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  if (path.startsWith('/api/')) return `${API_ORIGIN}${path}`;
  return `${API_BASE}/storage/overlays/${path}`;
}

export function getStoredToken(): string | null {
  return localStorage.getItem('bioriver_token');
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem('bioriver_token', token);
  } else {
    localStorage.removeItem('bioriver_token');
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const resp = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    const ctype = resp.headers.get('content-type') || '';
    try {
      if (ctype.includes('application/json')) {
        const errBody = await resp.json();
        detail = errBody.detail || errBody.message || detail;
      } else if ((resp.status === 404 || resp.status === 405) && typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
        detail = 'Static GitHub Pages preview has no live backend API attached. Run the local FastAPI backend or deploy api.bioriver.io to sign in.';
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(detail);
  }

  if (resp.status === 204) {
    return undefined as T;
  }
  return resp.json() as Promise<T>;
}

export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  organization: string;
  role: 'admin' | 'researcher' | 'field_operator' | 'viewer' | string;
  is_active: boolean;
  created_at: string;
}

export interface RegionAOI {
  id: number;
  name: string;
  slug: string;
  reach_label: string;
  description: string;
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon | any;
  area_ha: number;
  center_lat: number;
  center_lon: number;
  is_default: boolean;
  created_at: string;
}

export interface SatelliteScene {
  id: number;
  scene_id: string;
  provider: string;
  collection: string;
  acquisition_date: string;
  cloud_cover: number | null;
  bbox: number[] | null;
  geometry: any;
  assets_json: Record<string, any>;
  properties_json: Record<string, any>;
  status: string;
}

export interface CandidatePatch {
  id: number;
  detection_run_id: number;
  patch_code: string;
  geometry: any;
  area_ha: number;
  perimeter_m: number;
  centroid_lat: number;
  centroid_lon: number;
  mean_ndvi: number | null;
  mean_ndwi: number | null;
  mean_mndwi: number | null;
  mean_fai: number | null;
  confidence_score: number;
  density_class: string;
  target_class?: string;
  classification_label?: string;
  validation_status: string;
  reviewer_notes: string | null;
  reviewed_at: string | null;
}

export interface DetectionRun {
  id: number;
  region_id: number;
  scene_id: number;
  provider_used: string;
  target_class?: string;
  algorithm_version: string;
  parameters_json: Record<string, any>;
  aoi_area_ha: number;
  water_area_ha: number;
  vegetation_area_ha: number;
  candidate_hyacinth_area_ha: number;
  patch_count: number;
  mean_ndvi: number | null;
  mean_ndwi: number | null;
  mean_mndwi: number | null;
  mean_fai: number | null;
  overlay_paths_json: Record<string, any>;
  data_quality_label: string;
  provenance_json: Record<string, any>;
  validation_summary_json: Record<string, any>;
  created_at: string;
  patches: CandidatePatch[];
}

export interface AnalysisJob {
  id: number;
  job_type: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  stage_message: string;
  error_message: string | null;
  region_id: number;
  scene_id: number | null;
  result_id: number | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
}

export interface ChangeAnalysis {
  id: number;
  region_id: number;
  baseline_run_id: number;
  target_run_id: number;
  baseline_date: string;
  target_date: string;
  baseline_area_ha: number;
  target_area_ha: number;
  area_diff_ha: number;
  percent_change: number | null;
  new_patches_count: number;
  disappeared_patches_count: number;
  persistent_patches_count: number;
  expanded_patches_count?: number;
  reduced_patches_count?: number;
  comparison_period?: string;
  new_area_ha: number;
  disappeared_area_ha: number;
  persistent_area_ha: number;
  diff_geojson: any;
  created_at: string;
}

export interface GroundTruthRecord {
  id: number;
  region_id: number;
  candidate_patch_id: number | null;
  operator_id: number | null;
  latitude: number;
  longitude: number;
  observed_at: string;
  plant_species: string;
  coverage_percent: number;
  quadrat_area_m2: number;
  fresh_biomass_kg: number | null;
  moisture_percent: number | null;
  ts_percent: number | null;
  vs_percent_of_ts: number | null;
  verification_decision: string;
  notes: string;
  photo_path: string | null;
  created_at: string;
}

export interface DownstreamEvaluation {
  id: number;
  detection_run_id: number;
  region_id: number;
  basis_mode: string;
  effective_area_ha: number;
  biomass_density_t_ha: number;
  biomass_source_tag: string;
  fresh_biomass_t: number;
  dry_solids_t: number;
  volatile_solids_t: number;
  harvesting_json: Record<string, any>;
  bioenergy_json: Record<string, any>;
  circularity_json: Record<string, any>;
  lca_json: Record<string, any>;
  economics_json: Record<string, any>;
  uncertainty_json: Record<string, any>;
  created_at: string;
}

export interface ReportRecord {
  id: number;
  title: string;
  region_id: number;
  detection_run_id: number | null;
  change_analysis_id: number | null;
  downstream_eval_id: number | null;
  sections_json: string[];
  report_markdown: string;
  report_html: string;
  provenance_json: Record<string, any>;
  created_at: string;
}

const realApi = {
  health: () => request<{ status: string; database_backend: string; algorithm_version: string }>('/health'),

  auth: {
    login: (email: string, password: string) =>
      request<{ access_token: string; user: UserProfile }>('/auth/login/json', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (payload: { email: string; full_name: string; password: string; organization: string }) =>
      request<{ access_token: string; user: UserProfile }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    me: () => request<UserProfile>('/auth/me'),
  },

  regions: {
    list: () => request<RegionAOI[]>('/regions'),
    create: (payload: { name: string; reach_label: string; description: string; geometry: any }) =>
      request<RegionAOI>('/regions', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: number, payload: { name?: string; reach_label?: string; description?: string; geometry?: any }) =>
      request<RegionAOI>(`/regions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id: number) => request<void>(`/regions/${id}`, { method: 'DELETE' }),
  },

  satellite: {
    providers: () => request<{ providers: any[] }>('/satellite/providers'),
    searchScenes: (payload: {
      region_id?: number;
      geometry?: any;
      start_date: string;
      end_date: string;
      max_cloud_cover: number;
      provider: string;
      limit?: number;
    }) => request<SatelliteScene[]>('/satellite/scenes/search', { method: 'POST', body: JSON.stringify(payload) }),
    listScenes: () => request<SatelliteScene[]>('/satellite/scenes'),
    clipPreview: (sceneId: number, regionId: number) =>
      request<{ true_color_url: string; false_color_url: string; scene_id: string }>(
        `/satellite/scenes/${sceneId}/clip-preview?region_id=${regionId}`,
        { method: 'POST' }
      ),
  },

  detections: {
    run: (payload: { region_id: number; scene_id: number; provider?: string; target_class?: string; parameters?: any }) =>
      request<AnalysisJob>('/detections/run', { method: 'POST', body: JSON.stringify(payload) }),
    getJob: (jobId: number) => request<AnalysisJob>(`/detections/jobs/${jobId}`),
    listJobs: () => request<AnalysisJob[]>('/detections/jobs'),
    listRuns: (regionId?: number) =>
      request<DetectionRun[]>(regionId ? `/detections?region_id=${regionId}` : '/detections'),
    getRun: (runId: number) => request<DetectionRun>(`/detections/${runId}`),
    getGeoJSON: (runId: number) => request<any>(`/detections/${runId}/geojson`),
    csvUrl: (runId: number) => `${API_BASE}/detections/${runId}/csv`,
    reviewPatch: (patchId: number, payload: { validation_status: string; reviewer_notes?: string }) =>
      request<CandidatePatch>(`/detections/patches/${patchId}/review`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
  },

  changes: {
    compare: (payload: {
      region_id: number;
      baseline_run_id: number;
      target_run_id: number;
      comparison_period?: string;
    }) => request<ChangeAnalysis>('/changes/compare', { method: 'POST', body: JSON.stringify(payload) }),
    list: (regionId?: number) =>
      request<ChangeAnalysis[]>(regionId ? `/changes?region_id=${regionId}` : '/changes'),
  },

  harvesting: {
    listPlans: (regionId?: number) =>
      request<any[]>(regionId ? `/harvesting/plans?region_id=${regionId}` : '/harvesting/plans'),
    createPlan: (payload: any) =>
      request<any>('/harvesting/plans', { method: 'POST', body: JSON.stringify(payload) }),
    updatePlan: (planId: number, payload: any) =>
      request<any>(`/harvesting/plans/${planId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  },

  groundTruth: {
    list: (regionId?: number) =>
      request<GroundTruthRecord[]>(regionId ? `/ground-truth?region_id=${regionId}` : '/ground-truth'),
    create: (payload: any) =>
      request<GroundTruthRecord>('/ground-truth', { method: 'POST', body: JSON.stringify(payload) }),
    uploadMultipart: (formData: FormData) =>
      request<GroundTruthRecord>('/ground-truth/upload', { method: 'POST', body: formData }),
    accuracy: (regionId?: number) =>
      request<any>(regionId ? `/ground-truth/accuracy?region_id=${regionId}` : '/ground-truth/accuracy'),
  },

  downstream: {
    evaluate: (payload: any) =>
      request<DownstreamEvaluation>('/downstream/evaluate', { method: 'POST', body: JSON.stringify(payload) }),
    list: (regionId?: number) =>
      request<DownstreamEvaluation[]>(
        regionId ? `/downstream/evaluations?region_id=${regionId}` : '/downstream/evaluations'
      ),
    waterQuality: () => request<any>('/downstream/water-quality'),
    listWaterSamples: (regionId?: number) =>
      request<any[]>(regionId ? `/downstream/water-quality/samples?region_id=${regionId}` : '/downstream/water-quality/samples'),
    createWaterSample: (payload: any) =>
      request<any>('/downstream/water-quality/samples', { method: 'POST', body: JSON.stringify(payload) }),
    weather: (regionId?: number) =>
      request<any>(regionId ? `/downstream/weather?region_id=${regionId}` : '/downstream/weather'),
  },

  reports: {
    generate: (payload: any) =>
      request<ReportRecord>('/reports/generate', { method: 'POST', body: JSON.stringify(payload) }),
    list: (regionId?: number) =>
      request<ReportRecord[]>(regionId ? `/reports?region_id=${regionId}` : '/reports'),
    downloadUrl: (reportId: number, format: 'html' | 'md') =>
      `${API_BASE}/reports/${reportId}/download?format=${format}`,
  },

  dashboard: {
    summary: (regionId?: number) =>
      request<any>(regionId ? `/dashboard/summary?region_id=${regionId}` : '/dashboard/summary'),
  },

  admin: {
    listUsers: () => request<UserProfile[]>('/admin/users'),
    updateUser: (id: number, payload: { role?: string; is_active?: boolean }) =>
      request<UserProfile>(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    providers: () => request<{ providers: any[] }>('/admin/providers'),
  },

  integrations: {
    status: () => request<{ integrations: any[] }>('/integrations/status'),
    logs: () => request<any[]>('/integrations/logs'),
    test: (providerKey: string) =>
      request<any>(`/integrations/${providerKey}/test`, { method: 'POST' }),
    sync: (providerKey: string, regionId?: number) =>
      request<any>(
        regionId ? `/integrations/${providerKey}/sync?region_id=${regionId}` : `/integrations/${providerKey}/sync`,
        { method: 'POST' }
      ),
    importWaterQualityCsv: (formData: FormData) =>
      request<any>('/integrations/import/water-quality-csv', { method: 'POST', body: formData }),
    importGroundTruthCsv: (formData: FormData) =>
      request<any>('/integrations/import/ground-truth-csv', { method: 'POST', body: formData }),
  },
};

export const api: typeof realApi = IS_DEMO_MODE ? (demoApi as typeof realApi) : realApi;

