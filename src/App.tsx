import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import RiverMonitoring from './pages/RiverMonitoring';
import Biomass from './pages/Biomass';
import Harvesting from './pages/Harvesting';
import Bioenergy from './pages/Bioenergy';
import Circularity from './pages/Circularity';
import EnvironmentalImpact from './pages/EnvironmentalImpact';
import Economics from './pages/Economics';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  return (
    <Router basename="/ganga-biocircularity-platform">
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="monitoring" element={<RiverMonitoring />} />
          <Route path="biomass" element={<Biomass />} />
          <Route path="harvesting" element={<Harvesting />} />
          <Route path="bioenergy" element={<Bioenergy />} />
          <Route path="circularity" element={<Circularity />} />
          <Route path="environment" element={<EnvironmentalImpact />} />
          <Route path="economics" element={<Economics />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
