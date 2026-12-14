# BioRiver — API Credential Setup Guide

This guide explains how to manually obtain, configure, and verify external credentials for BioRiver without exposing secrets in source code or client bundles.

> **Security Rules:**
> - Never commit `.env` or service-account JSON key files to Git (`.gitignore` already excludes `.env*` and `*service-account*.json`).
> - Never store API secrets in `localStorage` or return secret values in API responses.
> - Copy `.env.example` to `.env` in the repository root before adding credentials.

---

## 1. Mandatory vs. Optional Credentials

### Works Immediately Without Any External API Keys
- **Sentinel-2 L2A Discovery & Band Clipping:** Uses `earth_search_stac` (`https://earth-search.aws.element84.com/v1`, collection `sentinel-2-l2a`).
- **GIS Basemaps:** Uses Esri World Imagery, OpenStreetMap, and OpenTopoMap.
- **Weather & Agro-Climatology:** Uses **Open-Meteo** and **NASA POWER**.
- **Field & Laboratory Imports:** Uses CSV / GeoJSON upload endpoints.
- **Local Development Database:** Uses SQLite (`DATABASE_URL=sqlite:///./storage/bioriver_local.db`).

### Optional / Production Credentials (Manual Onboarding)
1. **PostgreSQL + PostGIS** (`DATABASE_URL`) — Recommended for production deployment.
2. **Google Earth Engine** (`GEE_ENABLED`, `GEE_PROJECT_ID`, `GEE_SERVICE_ACCOUNT_EMAIL`, `GEE_SERVICE_ACCOUNT_KEY_PATH`) — Optional server-side Sentinel-2 Harmonized provider.
3. **MapTiler** (`VITE_MAPTILER_API_KEY` / `MAPTILER_API_KEY`) — Optional commercial satellite basemap tiles.
4. **Copernicus Data Space Ecosystem (CDSE)** (`CDSE_USERNAME`, `CDSE_PASSWORD`) — Optional ESA archive fallback.
5. **Email / Notifications** (`SMTP_*` or `RESEND_API_KEY` or `SENDGRID_API_KEY`) — Required only if enabling email verification & password resets.

---

## 2. Step-by-Step Provider Onboarding

### A. Google Earth Engine (`COPERNICUS/S2_SR_HARMONIZED`)
1. Create or select a Google Cloud Project with the **Earth Engine API** enabled (`https://console.cloud.google.com/`).
2. Register the project for Earth Engine (`https://code.earthengine.google.com/register`).
3. In Google Cloud IAM & Admin → Service Accounts, create a service account with Earth Engine Resource Viewer/Writer permissions and download the JSON key file.
4. Save the JSON key outside Git (e.g., `backend/secrets/gee-service-account.json`, or a secure host path).
5. Update `.env`:
   ```env
   GEE_ENABLED=true
   GEE_PROJECT_ID=your-gcp-project-id
   GEE_SERVICE_ACCOUNT_EMAIL=your-sa@your-gcp-project-id.iam.gserviceaccount.com
   GEE_SERVICE_ACCOUNT_KEY_PATH=./secrets/gee-service-account.json
   ```
6. Restart the backend and click **Test Connection** on `Google Earth Engine` in **Settings** (`POST /api/integrations/gee_s2_sr_harmonized/test`).

### B. MapTiler Satellite Basemaps
1. Sign up at https://www.maptiler.com/cloud/ and create an API key (restrict HTTP referrer to your domain in production).
2. Set in `.env`:
   ```env
   VITE_MAPTILER_API_KEY=your-maptiler-key
   MAPTILER_API_KEY=your-maptiler-key
   ```
3. Rebuild/restart Vite so `ScientificGISMap` switches from Esri fallback to MapTiler Satellite tiles, and verify in **Settings**.

### C. Copernicus Data Space Ecosystem (CDSE)
1. Register a free account at https://dataspace.copernicus.eu/.
2. Set in `.env`:
   ```env
   CDSE_USERNAME=your-cdse-email
   CDSE_PASSWORD=your-cdse-password
   CDSE_CLIENT_ID=cdse-public
   ```
3. Click **Test Connection** in **Settings** to validate OAuth token issuance against `https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token`.

### D. PostgreSQL + PostGIS (Docker)
1. Start Docker Desktop.
2. Run:
   ```bash
   docker compose up -d db
   ```
3. Set in `.env` (or `backend/.env`):
   ```env
   DATABASE_URL=postgresql+psycopg://bioriver:bioriver_dev_password@localhost:5432/bioriver
   ```
4. Apply Alembic migrations:
   ```bash
   cd backend
   .venv\Scripts\alembic.exe upgrade head
   ```
5. Verify in **Settings** (`Database Engine` should report `CONNECTED` and `postgresql_postgis`).

### E. CPCB NWMP & India-WRIS Water Quality Data (No Live Public API)
Neither CPCB NWMP nor India-WRIS provides a public unauthenticated live REST endpoint for Prayagraj station time series. To ingest official data:
1. Download station datasets (CSV/Excel) for **Uttar Pradesh / Prayagraj** from:
   - https://nwdp.nwic.gov.in/ (National Water Data Portal)
   - https://indiawris.gov.in/ (Surface Water Quality module)
   - https://cpcb.nic.in/nwmp-data/ (Annual NWMP reports)
2. Upload the normalized CSV via **Settings → Lab & Field Data Importer** (`POST /api/integrations/import/water-quality-csv`).

### F. Email Verification & Alerts (SMTP / Resend / SendGrid)
Configure one of:
- **SMTP:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`
- **Resend:** `RESEND_API_KEY`, `EMAIL_FROM`
- **SendGrid:** `SENDGRID_API_KEY`, `EMAIL_FROM`
Test delivery via **Settings** before enabling registration verification workflows.

