import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Satellite,
  Layers,
  ShieldCheck,
  Sprout,
  Flame,
  Recycle,
  MapPin,
  Database,
  CheckCircle2,
  Mail,
  Send,
  AlertTriangle,
  Cpu,
  Globe,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#17211B] via-[#1f3328] to-[#2E7D5B] text-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider text-[#EAF5EE]">
              <Satellite size={14} className="mr-2 text-[#59A978]" />
              Sentinel-2 L2A + PostGIS + Biocircularity Engine
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Satellite Intelligence for Ganga River Biocircularity
            </h1>
            <p className="text-lg text-gray-200 max-w-2xl leading-relaxed">
              BioRiver enables researchers and basin operators to retrieve Copernicus Sentinel-2 scenes, detect
              potential <em>Eichhornia crassipes</em> (water hyacinth) infestations around Prayagraj, validate
              candidates with field quadrats, and model biogas and vermicompost recovery.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/login"
                className="bg-[#59A978] hover:bg-[#4b9668] text-white px-6 py-3.5 rounded-full font-bold text-sm flex items-center shadow-lg transition-all"
              >
                Launch Research Platform
                <ArrowRight size={16} className="ml-2" />
              </Link>
              <Link
                to="/platform"
                className="bg-white/10 hover:bg-white/20 border border-white/25 text-white px-6 py-3.5 rounded-full font-bold text-sm transition-all"
              >
                Explore Scientific Architecture
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#EAF5EE]">
                End-to-End Scientific Workflow
              </h3>
              {[
                { step: '01', title: 'Select Ganga Reach / Draw AOI', desc: 'Prayagraj Sangam, Daraganj–Phaphamau, Naini, Jhunsi or custom GeoJSON.' },
                { step: '02', title: 'Retrieve Real Sentinel-2 Scenes', desc: 'Earth Search STAC COGs & Google Earth Engine S2_SR_HARMONIZED.' },
                { step: '03', title: 'Spectral Masking & Vectorization', desc: 'SCL cloud mask, NDWI/MNDWI water mask, NDVI + FAI candidate polygons.' },
                { step: '04', title: 'Field Ground Truth & Downstream LCA', desc: 'Quadrat calibration, anaerobic digestion BMP, Bio-CNG & vermicompost.' },
              ].map((item) => (
                <div key={item.step} className="flex items-start space-x-3 bg-black/20 rounded-xl p-3.5 border border-white/10">
                  <span className="text-xs font-extrabold bg-[#59A978] text-white px-2 py-1 rounded">
                    {item.step}
                  </span>
                  <div>
                    <div className="font-bold text-sm text-white">{item.title}</div>
                    <div className="text-xs text-gray-300 mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-[#17211B]">Built for Scientific Rigor & Provenance</h2>
          <p className="text-[#68756D] mt-2">
            Every candidate polygon carries acquisition metadata, algorithm version, and explicit validation status—never
            conflating optical heuristics with confirmed field observations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Satellite,
              title: 'Multi-Provider Satellite Explorer',
              desc: 'Real-time Copernicus Sentinel-2 L2A scene search via Earth Search STAC plus Google Earth Engine S2_SR_HARMONIZED adapter.',
            },
            {
              icon: Layers,
              title: 'Spectral Detection Studio',
              desc: 'Computes pixel-level NDVI, NDWI, MNDWI, and Floating Algae Index (FAI) clipped to river AOIs with UTM area calculation.',
            },
            {
              icon: ShieldCheck,
              title: 'Ground-Truth & Circularity Loop',
              desc: 'Connects GPS field quadrats to confirm/reject detections, calibrate biomass density (t/ha), and drive AD & LCA models.',
            },
          ].map((card) => (
            <div key={card.title} className="premium-card">
              <div className="w-12 h-12 rounded-xl bg-[#EAF5EE] text-[#2E7D5B] flex items-center justify-center mb-4">
                <card.icon size={24} />
              </div>
              <h3 className="text-lg font-bold text-[#17211B] mb-2">{card.title}</h3>
              <p className="text-sm text-[#68756D] leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

interface InfoSectionPageProps {
  badge: string;
  title: string;
  subtitle: string;
  cards: { title: string; body: string; icon?: any }[];
  callout?: string;
}

const InfoSectionPage: React.FC<InfoSectionPageProps> = ({ badge, title, subtitle, cards, callout }) => (
  <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
    <div>
      <span className="inline-block px-3 py-1 rounded-full bg-[#EAF5EE] text-[#2E7D5B] text-xs font-bold uppercase tracking-wider mb-3">
        {badge}
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17211B]">{title}</h1>
      <p className="text-lg text-[#68756D] mt-3 max-w-3xl">{subtitle}</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cards.map((c, idx) => {
        const Icon = c.icon || CheckCircle2;
        return (
          <div key={idx} className="premium-card">
            <div className="w-10 h-10 rounded-lg bg-[#EAF5EE] text-[#2E7D5B] flex items-center justify-center mb-3">
              <Icon size={20} />
            </div>
            <h3 className="font-bold text-[#17211B] text-lg mb-2">{c.title}</h3>
            <p className="text-sm text-[#68756D] leading-relaxed">{c.body}</p>
          </div>
        );
      })}
    </div>

    {callout && (
      <div className="bg-white border border-[#DFE8E2] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm font-medium text-[#17211B]">{callout}</p>
        <Link
          to="/login"
          className="bg-[#2E7D5B] hover:bg-[#236348] text-white px-5 py-2.5 rounded-lg text-sm font-bold inline-flex items-center shrink-0"
        >
          Sign In to Workspace <ArrowRight size={15} className="ml-2" />
        </Link>
      </div>
    )}
  </div>
);

export const AboutPage: React.FC = () => (
  <InfoSectionPage
    badge="About BioRiver"
    title="Connecting Earth Observation to Circular River Restoration"
    subtitle="BioRiver integrates remote sensing, PostGIS spatial analytics, field ecology, and bioprocess engineering into a single verifiable workspace for the Ganga River basin."
    cards={[
      { title: 'Mission', body: 'Replace ad-hoc manual surveys with repeatable satellite monitoring and auditable biomass-to-resource planning.', icon: Globe },
      { title: 'Open Provenance', body: 'Every output tracks scene ID, cloud mask coverage, algorithm version, and distinguishes heuristic candidates from validated ground truth.', icon: ShieldCheck },
      { title: 'Role-Based Collaboration', body: 'Supports Researchers, Field Operators, Administrators, and Stakeholder Viewers with protected APIs.', icon: Database },
    ]}
    callout="Ready to inspect live Sentinel-2 scenes over Prayagraj?"
  />
);

export const ProblemPage: React.FC = () => (
  <InfoSectionPage
    badge="The Challenge"
    title="Invasive Water Hyacinth Along Urban Ganga Reaches"
    subtitle="Eichhornia crassipes proliferates rapidly in nutrient-rich backwaters and ghats, depleting dissolved oxygen, obstructing navigation, and creating methane emissions when left to decay."
    cards={[
      { title: 'Rapid Doubling Time', body: 'Dense mats can double in biomass within 10–14 days under warm pre-monsoon temperatures and nutrient loading.', icon: AlertTriangle },
      { title: 'Hypoxia & Water Quality Stress', body: 'Thick surface cover blocks sunlight and gas exchange, depressing dissolved oxygen (DO) and elevating BOD downstream.', icon: Globe },
      { title: 'Disposal Bottleneck', body: 'Harvesting without a valorization pathway turns aquatic biomass into costly riverside landfill waste.', icon: Recycle },
    ]}
    callout="BioRiver quantifies infested spatial extent so harvesting and digester capacity can be sized accurately."
  />
);

export const PlatformPage: React.FC = () => (
  <InfoSectionPage
    badge="Platform Modules"
    title="16 Integrated Scientific & Operational Workspaces"
    subtitle="From raw satellite band clipping to anaerobic digestion modeling and downloadable reports."
    cards={[
      { title: 'Satellite Explorer & Detection Studio', body: 'Search Sentinel-2 L2A scenes, clip to AOIs, compute NDVI/NDWI/MNDWI/FAI, and vectorize candidate patches.', icon: Satellite },
      { title: 'GIS Workspace & Change Monitoring', body: 'Inspect polygons, monitoring stations, and multi-date New/Persistent/Disappeared spatial diffs.', icon: Layers },
      { title: 'Ground Truth & Downstream Bioeconomy', body: 'Record GPS quadrats, confirm/reject patches, and evaluate harvesting, Bio-CNG, vermicompost, LCA, and economics.', icon: Sprout },
    ]}
    callout="Sign in to access the protected scientific workspace."
  />
);

export const TechnologyPage: React.FC = () => (
  <InfoSectionPage
    badge="Technology Stack"
    title="Spectral Physics, PostGIS & FastAPI Architecture"
    subtitle="Built with Python FastAPI, PostgreSQL/PostGIS, Rasterio, Shapely, PyProj, Google Earth Engine API, and Earth Search STAC."
    cards={[
      { title: 'Optical Spectral Indices', body: 'Combines McFeeters NDWI, Xu MNDWI water masking, NDVI vegetation density, and Hu Floating Algae Index (FAI) with SCL cloud masking.', icon: Cpu },
      { title: 'Metric UTM Vectorization', body: 'Polygons are extracted on projected UTM grids for accurate hectare and perimeter calculation before WGS84 GeoJSON storage.', icon: Layers },
      { title: 'Dual Satellite Providers', body: 'Works out-of-the-box with public AWS Earth Search Sentinel-2 L2A COGs and supports authenticated Google Earth Engine S2_SR_HARMONIZED.', icon: Satellite },
    ]}
    callout="Explore live spectral bands inside Detection Studio."
  />
);

export const GangaProjectPage: React.FC = () => (
  <InfoSectionPage
    badge="Study Area"
    title="Prayagraj Ganga & Yamuna Confluence Reaches"
    subtitle="Pre-configured study corridors covering Sangam Confluence & Arail Ghat, Daraganj–Phaphamau, Naini–Yamuna inflow, and Jhunsi–Chhatnag."
    cards={[
      { title: 'Sangam Confluence & Arail', body: 'High-priority convergence zone where slower currents and ghats require frequent pre- and post-monsoon monitoring.', icon: MapPin },
      { title: 'CPCB NWMP & CWC Context', body: 'Integrates reference water-quality station locations (NWMP-1046, 1049, 1050 and Chhatnag) with clear provenance labels.', icon: Database },
      { title: 'Custom AOI Drawing', body: 'Researchers can draw or upload any custom GeoJSON polygon along the Ganga mainstem or tributaries.', icon: Layers },
    ]}
    callout="Select a Prayagraj reach in the Satellite Explorer after signing in."
  />
);

export const BioeconomyPage: React.FC = () => (
  <InfoSectionPage
    badge="Circular Value Chain"
    title="Transforming Invasive Biomass into Clean Fuel & Soil Health"
    subtitle="Every tonne of harvested hyacinth is modeled through dewatering, anaerobic biomethanation, Bio-CNG upgrading, and vermicomposting."
    cards={[
      { title: 'Anaerobic Digestion & Bio-CNG', body: 'Models volatile solids (VS) conversion using BMP factors (~312 mL CH4/g VS) to estimate raw biogas and upgraded Bio-CNG.', icon: Flame },
      { title: 'Vermicompost & NPK Recovery', body: 'Stabilized digestate solids yield organic vermicompost rich in recoverable Nitrogen, Phosphorus, and Potassium.', icon: Sprout },
      { title: 'Uncertainty & Field Calibration', body: 'Replaces literature density defaults (120 t/ha) automatically whenever field quadrat fresh-weight samples are recorded.', icon: Recycle },
    ]}
    callout="Run a detection and link it directly to the Bioenergy & Circularity calculators."
  />
);

export const ImpactPage: React.FC = () => (
  <InfoSectionPage
    badge="Environmental & Economic Impact"
    title="Quantifying Ecosystem Restoration & Financial Viability"
    subtitle="Transparent life-cycle GHG accounting, heavy-metal safety screening, and collection-vs-revenue economics."
    cards={[
      { title: 'Avoided Methane & Displacement', body: 'Estimates avoided open-water anaerobic decay emissions plus fossil fuel displacement minus harvester diesel footprint.', icon: Globe },
      { title: 'Heavy Metal Phytoremediation Screening', body: 'Tracks Cr, Pb, Cd, Ni, Hg, As, Zn, and Cu reference thresholds before agricultural digestate reuse.', icon: ShieldCheck },
      { title: 'Operating Balance & BCR', body: 'Compares harvesting & AD OPEX against Bio-CNG and compost revenues in INR with sensitivity bounds.', icon: CheckCircle2 },
    ]}
  />
);

export const PartnersPage: React.FC = () => (
  <InfoSectionPage
    badge="Data & Integrations"
    title="Open Earth Observation & Hydrological Data Sources"
    subtitle="BioRiver enforces strict provider abstraction and provenance attribution across every external dataset."
    cards={[
      { title: 'Copernicus Sentinel-2 / Earth Search STAC & GEE', body: 'Primary 10m–20m multispectral optical surface reflectance imagery.', icon: Satellite },
      { title: 'MapTiler, Esri & OpenStreetMap', body: 'Satellite and cartographic basemaps inside the Leaflet GIS Workspace.', icon: MapPin },
      { title: 'Open-Meteo, CPCB/NWMP & India-WRIS', body: 'Live meteorological forecasts via Open-Meteo alongside CPCB NWMP / India-WRIS reference station baselines.', icon: Database },
    ]}
  />
);

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="premium-card">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 bg-[#EAF5EE] text-[#2E7D5B] rounded-lg">
            <Mail size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#17211B]">Contact BioRiver Consortium</h1>
            <p className="text-sm text-[#68756D]">Collaborate on Ganga field validation, GEE quotas, or municipal deployments.</p>
          </div>
        </div>

        {submitted ? (
          <div className="p-5 bg-[#EAF5EE] border border-[#59A978] rounded-xl text-sm text-[#17211B] font-medium">
            Thank you. Your inquiry has been recorded locally for the research team. For immediate platform access, sign in with a researcher account.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-4 mt-6"
          >
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Full Name</label>
              <input required type="text" className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2.5 text-sm" placeholder="Dr. Aarav Sharma" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Institution / Email</label>
              <input required type="email" className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2.5 text-sm" placeholder="researcher@institute.org" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Message</label>
              <textarea required rows={4} className="w-full border border-[#DFE8E2] rounded-lg px-3 py-2.5 text-sm" placeholder="Describe your study reach or data integration request..." />
            </div>
            <button type="submit" className="bg-[#2E7D5B] hover:bg-[#236348] text-white px-6 py-2.5 rounded-lg font-bold text-sm inline-flex items-center">
              <Send size={15} className="mr-2" /> Send Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

