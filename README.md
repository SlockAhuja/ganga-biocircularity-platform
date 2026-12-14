# BioRiver — Ganga Biocircularity Intelligence Platform

**Official Production Domain:** https://bioriver.io  
**Production API Endpoint:** https://api.bioriver.io  
**Source Repository:** https://github.com/SlockAhuja/ganga-biocircularity-platform

BioRiver is a satellite-driven river intelligence, automated *Eichhornia crassipes* (water hyacinth) detection, GIS analysis, field validation, and circular resource-recovery platform built for the **Ganga River Basin (Prayagraj, UP)**.

---

## Platform Architecture

- **Public Website (`https://bioriver.io/`):** Home, About, Problem, Platform, Technology, Ganga Project, Bioeconomy, Impact, Partners, Contact, and Sign In (`/login`).
- **Authenticated Scientific Workspace (`https://bioriver.io/app`):**
  1. Dashboard (Operational Satellite GIS & Biocircularity Command Center)
  2. River & Mapping (`GISWorkspace`)
  3. Satellite Explorer (`Sentinel-2 L2A` discovery & true/false-color visualization)
  4. Detection Studio (`NDVI`, `NDWI`, `MNDWI`, `FAI`, water/vegetation masks, GeoJSON export)
  5. Spectral Analysis
  6. Change Monitoring (two-date new, persistent, expanded, reduced, disappeared patches)
  7. Ground Truth & Validation (quadrat GPS observations, lab characterization, accuracy metrics)
  8. Biomass Estimation (quadrat-calibrated & modeled fresh/dry/VS biomass)
  9. Harvesting Management
  10. Bioenergy & Biogas (BMP, methane yield, Bio-CNG)
  11. Fertilizer & Vermicompost
  12. Value-Added Products
  13. Water Quality
  14. Environmental Impact (LCA & GHG avoidance)
  15. Economics
  16. Reports (HTML / CSV / GeoJSON scientific reports)
  17. Administration (RBAC management)
  18. Settings & API Integrations (`/app/settings` + register view at `/app/integrations`)

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Leaflet / React-Leaflet, Recharts, Lucide React
- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2.0, GeoAlchemy2, Alembic, Rasterio, GeoPandas, Shapely, PyProj, HTTPX, Google Earth Engine Python API
- **Database:** PostgreSQL 16 + PostGIS 3.4 (production), SQLite (local development)
- **Satellite & Environmental Integrations:** Element84 Earth Search STAC (Sentinel-2 L2A COGs), optional Google Earth Engine (`COPERNICUS/S2_SR_HARMONIZED`), Esri / OpenStreetMap / OpenTopoMap / optional MapTiler basemaps, Open-Meteo, NASA POWER, CPCB/NWMP & India-WRIS CSV ingestion (`/api/integrations/*`)

For complete integration, authentication, and credential onboarding details, see:
- [`docs/API_INTEGRATION_REGISTER.md`](docs/API_INTEGRATION_REGISTER.md)
- [`docs/API_CREDENTIAL_SETUP_GUIDE.md`](docs/API_CREDENTIAL_SETUP_GUIDE.md)
- [`docs/DEPLOYMENT_AND_DNS_GUIDE.md`](docs/DEPLOYMENT_AND_DNS_GUIDE.md)

---

## Scientific Methodology & Provenance

- **Spectral Pipeline (`backend/app/services/detection/spectral_engine.py`):**
  - Sentinel-2 SCL cloud/shadow masking (`[0, 1, 3, 8, 9, 10]` excluded)
  - Water masking (`NDWI`, `MNDWI`) + riparian water buffer
  - Floating aquatic vegetation candidate classification (`NDVI`, Hu Floating Algae Index `FAI`)
  - UTM metric polygonization (`Area (ha)`, `Perimeter (m)`) and GeoJSON export
  - **Validation Rule:** Optical detections default to `unvalidated_candidate` until confirmed or rejected via Researcher Review or Field Ground Truth.
- **Provenance Labels:** Every indicator distinguishes `OBSERVED`, `ESTIMATED`, `MODELED`, `REFERENCE`, or `DEMO` inputs/outputs.

---

## Local Development Setup

1. **Environment Configuration:**
   Copy `.env.example` to `.env` and configure `SECRET_KEY` (and optional provider keys). For local development, set:
   ```env
   APP_ENV=development
   DATABASE_URL=sqlite:///./storage/bioriver_local.db
   VITE_BASE_PATH=/ganga-biocircularity-platform/
   VITE_API_BASE_URL=http://localhost:8000/api
   ```
   Never commit `.env`, `.key`, `.pem`, or service-account JSON files.

2. **Backend (FastAPI on port `8000`):**
   ```bash
   cd backend
   python -m venv .venv
   # Activate venv, then:
   pip install -r requirements.txt
   alembic upgrade head
   uvicorn app.main:app --reload --port 8000
   ```

3. **Frontend (Vite on port `5173`):**
   ```bash
   npm install
   npm run dev
   ```

4. **User Accounts & Seeding:**
   - Researchers can self-register at `/login`, or administrators can pre-seed initial role accounts in fresh databases by setting `BIORIVER_SEED_ADMIN_PASSWORD`, `BIORIVER_SEED_RESEARCHER_PASSWORD`, `BIORIVER_SEED_FIELD_PASSWORD`, and `BIORIVER_SEED_VIEWER_PASSWORD` in `.env` during first startup.
   - No default credentials are published in source control or `README.md`.

---

## Automated Tests

```bash
cd backend
.\.venv\Scripts\python.exe -m pytest tests -v
```

```bash
npm run build
npm run lint
```

---

## Build Modes

BioRiver keeps local full-stack development, official `bioriver.io` production, and static GitHub Pages demonstration strictly separated:

1. **Local Development (Real FastAPI + SQLite):** `npm run dev` (`VITE_DEMO_MODE` disabled)
2. **Official Production (`https://bioriver.io`):**
   ```bash
   VITE_BASE_PATH=/ VITE_API_BASE_URL=https://api.bioriver.io/api npm run build
   ```
3. **GitHub Pages Static Demo (`VITE_DEMO_MODE=true`):**
   ```bash
   VITE_DEMO_MODE=true VITE_BASE_PATH=/ganga-biocircularity-platform/ npm run build
   ```

See [`docs/DEPLOYMENT_AND_DNS_GUIDE.md`](docs/DEPLOYMENT_AND_DNS_GUIDE.md) for DNS (`bioriver.io`, `www.bioriver.io`, `api.bioriver.io`), SSL termination, Nginx SPA routing, and Docker Compose (`PostGIS` + `FastAPI` + `Nginx`) instructions.
