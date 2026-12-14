import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import type {
  DetectionRun,
  DownstreamEvaluation,
  RegionAOI,
  SatelliteScene,
} from '../services/api';
import { useAuth } from './AuthContext';

interface WorkspaceContextValue {
  regions: RegionAOI[];
  selectedRegionId: number | null;
  selectedRegion: RegionAOI | null;
  setSelectedRegionId: (id: number) => void;
  refreshRegions: () => Promise<void>;

  dateRange: { start: string; end: string };
  setDateRange: (range: { start: string; end: string }) => void;

  selectedScene: SatelliteScene | null;
  setSelectedScene: (scene: SatelliteScene | null) => void;

  runs: DetectionRun[];
  selectedRun: DetectionRun | null;
  setSelectedRunId: (id: number | null) => void;
  refreshRuns: (regionId?: number) => Promise<void>;

  evaluations: DownstreamEvaluation[];
  latestEval: DownstreamEvaluation | null;
  refreshEvaluations: (regionId?: number) => Promise<void>;

  providerStatuses: any[];
  dbBackend: string;
  recentJobs: any[];
  refreshSystemStatus: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [regions, setRegions] = useState<RegionAOI[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState({ start: '2025-01-01', end: '2025-05-31' });
  const [selectedScene, setSelectedScene] = useState<SatelliteScene | null>(null);
  const [runs, setRuns] = useState<DetectionRun[]>([]);
  const [selectedRunId, setSelectedRunId] = useState<number | null>(null);
  const [evaluations, setEvaluations] = useState<DownstreamEvaluation[]>([]);
  const [providerStatuses, setProviderStatuses] = useState<any[]>([]);
  const [dbBackend, setDbBackend] = useState<string>('checking');
  const [recentJobs, setRecentJobs] = useState<any[]>([]);

  const refreshRegions = useCallback(async () => {
    if (!user) return;
    const list = await api.regions.list();
    setRegions(list);
    setSelectedRegionId((prev) => (prev && list.some((r) => r.id === prev) ? prev : list[0]?.id ?? null));
  }, [user]);

  const refreshRuns = useCallback(
    async (regionId?: number) => {
      if (!user) return;
      const rid = regionId ?? selectedRegionId ?? undefined;
      const list = await api.detections.listRuns(rid);
      setRuns(list);
      setSelectedRunId((prev) => (prev && list.some((r) => r.id === prev) ? prev : list[0]?.id ?? null));
    },
    [user, selectedRegionId]
  );

  const refreshEvaluations = useCallback(
    async (regionId?: number) => {
      if (!user) return;
      const rid = regionId ?? selectedRegionId ?? undefined;
      const list = await api.downstream.list(rid);
      setEvaluations(list);
    },
    [user, selectedRegionId]
  );

  const refreshSystemStatus = useCallback(async () => {
    if (!user) return;
    try {
      const [h, prov, jobs] = await Promise.all([
        api.health(),
        api.satellite.providers(),
        api.detections.listJobs(),
      ]);
      setDbBackend(h.database_backend);
      setProviderStatuses(prov.providers || []);
      setRecentJobs(jobs.slice(0, 6));
    } catch {
      setDbBackend('unreachable');
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshRegions().catch(() => {});
      refreshSystemStatus().catch(() => {});
    } else {
      setRegions([]);
      setRuns([]);
      setEvaluations([]);
      setProviderStatuses([]);
      setRecentJobs([]);
    }
  }, [user, refreshRegions, refreshSystemStatus]);

  useEffect(() => {
    if (user && selectedRegionId) {
      refreshRuns(selectedRegionId).catch(() => {});
      refreshEvaluations(selectedRegionId).catch(() => {});
    }
  }, [user, selectedRegionId, refreshRuns, refreshEvaluations]);

  const selectedRegion = regions.find((r) => r.id === selectedRegionId) || null;
  const selectedRun = runs.find((r) => r.id === selectedRunId) || runs[0] || null;
  const latestEval = evaluations[0] || null;

  return (
    <WorkspaceContext.Provider
      value={{
        regions,
        selectedRegionId,
        selectedRegion,
        setSelectedRegionId,
        refreshRegions,
        dateRange,
        setDateRange,
        selectedScene,
        setSelectedScene,
        runs,
        selectedRun,
        setSelectedRunId,
        refreshRuns,
        evaluations,
        latestEval,
        refreshEvaluations,
        providerStatuses,
        dbBackend,
        recentJobs,
        refreshSystemStatus,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
