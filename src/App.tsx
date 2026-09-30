import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import RiverMonitoring from './pages/RiverMonitoring';
import Biomass from './pages/Biomass';
import Bioenergy from './pages/Bioenergy';
import CircularEconomy from './pages/CircularEconomy';
import EnvironmentalImpact from './pages/EnvironmentalImpact';
import Economics from './pages/Economics';
import Reports from './pages/Reports';

function App() {
  return (
    <BrowserRouter basename="/ganga-biocircularity-platform">
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="river-monitoring" element={<RiverMonitoring />} />
          <Route path="biomass" element={<Biomass />} />
          <Route path="bioenergy" element={<Bioenergy />} />
          <Route path="circular-economy" element={<CircularEconomy />} />
          <Route path="environmental-impact" element={<EnvironmentalImpact />} />
          <Route path="economics" element={<Economics />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
