import React, { useEffect, useState } from 'react';
import { FileText, Download, AlertCircle } from 'lucide-react';
import { api, getStoredToken } from '../../services/api';
import { IS_DEMO_MODE } from '../../services/demoMode';
import { getDemoReportText } from '../../services/demoApi';
import type { ReportRecord } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';

const SECTION_OPTIONS = [
  { id: 'satellite_metadata', label: 'Satellite Acquisition & Provenance' },
  { id: 'detection_spatial', label: 'Spectral Detection & Spatial Extent' },
  { id: 'ground_truth', label: 'Field Ground-Truth & Validation' },
  { id: 'change_monitoring', label: 'Multi-Temporal Change Monitoring' },
  { id: 'biomass_bioenergy', label: 'Biomass, Bioenergy & Circularity' },
  { id: 'environment_economics', label: 'Environmental LCA, Economics & Uncertainty' },
];

export const ReportsPage: React.FC = () => {
  const { selectedRegionId, selectedRun, latestEval } = useWorkspace();
  const [title, setTitle] = useState('');
  const [sections, setSections] = useState<string[]>(SECTION_OPTIONS.map((s) => s.id));
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [activeReport, setActiveReport] = useState<ReportRecord | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReports = async () => {
    if (!selectedRegionId) return;
    const list = await api.reports.list(selectedRegionId);
    setReports(list);
    if (list.length > 0 && !activeReport) setActiveReport(list[0]);
  };

  useEffect(() => {
    loadReports().catch(() => {});
  }, [selectedRegionId]);

  const handleGenerate = async () => {
    if (!selectedRegionId) return;
    setGenerating(true);
    setError(null);
    try {
      const rep = await api.reports.generate({
        title: title.trim() || undefined,
        region_id: selectedRegionId,
        detection_run_id: selectedRun?.id,
        downstream_eval_id: latestEval?.id,
        sections,
      });
      setActiveReport(rep);
      await loadReports();
    } catch (err: any) {
      setError(err?.message || 'Failed to generate report.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (reportId: number, format: 'html' | 'md') => {
    let text = '';
    if (IS_DEMO_MODE) {
      text = getDemoReportText(reportId, format);
    } else {
      const token = getStoredToken();
      const resp = await fetch(api.reports.downloadUrl(reportId, format), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      text = await resp.text();
    }
    const blob = new Blob([text], { type: format === 'html' ? 'text/html' : 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bioriver_report_${reportId}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#17211B]">Scientific Reports & Exports</h2>
        <p className="text-sm text-[#68756D]">
          Generate auditable reports directly from persisted satellite runs, ground-truth checks, change analyses, and downstream models.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center">
          <AlertCircle size={15} className="mr-2" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-4 text-xs">
          <h3 className="font-bold text-sm text-[#17211B] border-b pb-2">Configure Report</h3>
          <div>
            <label className="block font-bold text-gray-600 mb-1">Report Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Sangam Pre-Monsoon Assessment"
              className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-2">
            <div className="font-bold text-gray-600">Sections to Include</div>
            {SECTION_OPTIONS.map((s) => (
              <label key={s.id} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sections.includes(s.id)}
                  onChange={(e) =>
                    setSections((prev) =>
                      e.target.checked ? [...prev, s.id] : prev.filter((x) => x !== s.id)
                    )
                  }
                  className="accent-[#2E7D5B]"
                />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
          <button
            disabled={generating}
            onClick={handleGenerate}
            className="w-full bg-[#2E7D5B] hover:bg-[#236348] text-white py-2.5 rounded-lg font-bold flex items-center justify-center"
          >
            <FileText size={15} className="mr-2" />
            {generating ? 'Generating...' : 'Generate Scientific Report'}
          </button>

          {reports.length > 0 && (
            <div className="pt-3 border-t space-y-1.5">
              <div className="font-bold text-gray-500 uppercase">Saved Reports</div>
              {reports.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setActiveReport(r)}
                  className={`w-full text-left px-3 py-2 rounded-lg border ${
                    activeReport?.id === r.id ? 'bg-[#EAF5EE] border-[#2E7D5B] font-bold' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  #{r.id} — {r.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 bg-white rounded-xl border border-[#DFE8E2] p-5 space-y-4">
          {activeReport ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <h3 className="font-bold text-base text-[#17211B]">{activeReport.title}</h3>
                  <p className="text-xs text-gray-500">Generated {activeReport.created_at.slice(0, 16).replace('T', ' ')}</p>
                </div>
                <div className="flex space-x-2 text-xs">
                  <button
                    onClick={() => handleDownload(activeReport.id, 'html')}
                    className="px-3 py-1.5 rounded-lg bg-[#17211B] text-white font-bold inline-flex items-center"
                  >
                    <Download size={13} className="mr-1.5" /> HTML
                  </button>
                  <button
                    onClick={() => handleDownload(activeReport.id, 'md')}
                    className="px-3 py-1.5 rounded-lg border border-[#DFE8E2] font-bold inline-flex items-center"
                  >
                    <Download size={13} className="mr-1.5" /> Markdown
                  </button>
                </div>
              </div>
              <pre className="whitespace-pre-wrap font-mono text-xs bg-[#F6FAF7] p-4 rounded-xl border border-[#DFE8E2] max-h-[520px] overflow-y-auto">
                {activeReport.report_markdown}
              </pre>
            </>
          ) : (
            <div className="h-80 flex items-center justify-center text-sm text-gray-500">
              Click “Generate Scientific Report” to compile a provenance-backed report.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
