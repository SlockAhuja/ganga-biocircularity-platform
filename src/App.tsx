import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import PublicLayout from './components/public/PublicLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/layout/Layout';
import {
  HomePage,
  AboutPage,
  ProblemPage,
  PlatformPage,
  TechnologyPage,
  GangaProjectPage,
  BioeconomyPage,
  ImpactPage,
  PartnersPage,
  ContactPage,
} from './pages/public/PublicPages';
import LoginPage from './pages/public/LoginPage';
import IntelligenceDashboard from './pages/app/IntelligenceDashboard';
import SatelliteExplorer from './pages/app/SatelliteExplorer';
import DetectionStudio from './pages/app/DetectionStudio';
import SpectralAnalysis from './pages/app/SpectralAnalysis';
import ChangeMonitoring from './pages/app/ChangeMonitoring';
import GroundTruthValidation from './pages/app/GroundTruthValidation';
import GISWorkspace from './pages/app/GISWorkspace';
import {
  BiomassAssessmentPage,
  HarvestingPage,
  BioenergyPage,
  FertilizerVermicompostPage,
  ValueAddedProductsPage,
  CircularityPage,
  EnvironmentalImpactPage,
  EconomicsPage,
} from './pages/app/DownstreamModules';
import WaterQualityPage from './pages/app/WaterQualityPage';
import ReportsPage from './pages/app/ReportsPage';
import AdminPage from './pages/app/AdminPage';
import SettingsPage from './pages/app/SettingsPage';
import IntegrationsRegisterPage from './pages/app/IntegrationsRegisterPage';

const rawBase = import.meta.env.BASE_URL || '/';
const routerBasename = rawBase === '/' ? '/' : rawBase.replace(/\/$/, '');

function App() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <Router basename={routerBasename}>
          <Routes>
            {/* Public BioRiver Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/problem" element={<ProblemPage />} />
              <Route path="/platform" element={<PlatformPage />} />
              <Route path="/technology" element={<TechnologyPage />} />
              <Route path="/ganga-project" element={<GangaProjectPage />} />
              <Route path="/bioeconomy" element={<BioeconomyPage />} />
              <Route path="/impact" element={<ImpactPage />} />
              <Route path="/partners" element={<PartnersPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Route>

            {/* Protected Scientific Workspace (18 Sidebar Modules) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/app" element={<Layout />}>
                <Route index element={<IntelligenceDashboard />} />
                <Route path="gis" element={<GISWorkspace />} />
                <Route path="monitoring" element={<GISWorkspace />} />
                <Route path="satellite" element={<SatelliteExplorer />} />
                <Route path="detection" element={<DetectionStudio />} />
                <Route path="spectral" element={<SpectralAnalysis />} />
                <Route path="changes" element={<ChangeMonitoring />} />
                <Route path="validation" element={<GroundTruthValidation />} />
                <Route path="biomass" element={<BiomassAssessmentPage />} />
                <Route path="harvesting" element={<HarvestingPage />} />
                <Route path="bioenergy" element={<BioenergyPage />} />
                <Route path="fertilizer" element={<FertilizerVermicompostPage />} />
                <Route path="value-added" element={<ValueAddedProductsPage />} />
                <Route path="circularity" element={<CircularityPage />} />
                <Route path="water-quality" element={<WaterQualityPage />} />
                <Route path="environment" element={<EnvironmentalImpactPage />} />
                <Route path="economics" element={<EconomicsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="admin" element={<AdminPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="integrations" element={<IntegrationsRegisterPage />} />
              </Route>
            </Route>

            {/* Legacy path redirects */}
            <Route path="/monitoring" element={<Navigate to="/app/gis" replace />} />
            <Route path="/biomass" element={<Navigate to="/app/biomass" replace />} />
            <Route path="/harvesting" element={<Navigate to="/app/harvesting" replace />} />
            <Route path="/bioenergy" element={<Navigate to="/app/bioenergy" replace />} />
            <Route path="/circularity" element={<Navigate to="/app/fertilizer" replace />} />
            <Route path="/environment" element={<Navigate to="/app/environment" replace />} />
            <Route path="/economics" element={<Navigate to="/app/economics" replace />} />
            <Route path="/reports" element={<Navigate to="/app/reports" replace />} />
            <Route path="/settings" element={<Navigate to="/app/settings" replace />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </WorkspaceProvider>
    </AuthProvider>
  );
}

export default App;
