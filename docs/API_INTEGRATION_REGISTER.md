# BioRiver — Complete API Integration Register

This register catalogs every external satellite, GIS, weather, water-quality, field/laboratory import, database, and email/notification integration for the **BioRiver — Ganga Biocircularity Intelligence Platform**.

> **Credential Policy:** BioRiver never hardcodes secrets, commits `.env` files, or exposes private keys to the browser. All credentials are stored server-side via environment variables (see `.env.example` and `docs/API_CREDENTIAL_SETUP_GUIDE.md`).

---

## 1. Satellite & Earth Observation APIs

| Provider | Purpose | Official URL | Documentation | Authentication | Environment Variable | Registration Required | Cost | Current Status | Test Method | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **Element84 Earth Search (Sentinel-2 L2A STAC)** | Primary Sentinel-2 Level-2A scene discovery & Cloud-Optimized GeoTIFF (COG) band clipping (`B02`, `B03`, `B04`, `B08`, `B11`, `SCL`) | https://www.element84.com/earth-search/ | https://earth-search.aws.element84.com/v1 | Public unauthenticated STAC v1 & S3 public requester-free COGs | `STAC_API_URL`, `STAC_COLLECTION` | **No** (no credentials required for existing STAC workflow) | Free public AWS Open Data | **Connected** | `POST /api/integrations/earth_search_stac/test` & `POST /api/satellite/scenes/search` | **Critical** |
| **Google Earth Engine (`COPERNICUS/S2_SR_HARMONIZED`)** | Cloud-side Sentinel-2 Harmonized Surface Reflectance filtering, server-side masking & tile serving | https://earthengine.google.com/ | https://developers.google.com/earth-engine/apidocs | Google Cloud Service Account JSON or user OAuth | `GEE_ENABLED`, `GEE_PROJECT_ID`, `GEE_SERVICE_ACCOUNT_EMAIL`, `GEE_SERVICE_ACCOUNT_KEY_PATH` | Yes (Google Cloud + Earth Engine registration) | Free for non-commercial research; commercial tiered | **Not connected** (waiting for credentials) | `POST /api/integrations/gee_s2_sr_harmonized/test` (`ee.Number(1).getInfo()`) | **High** |
| **Copernicus Data Space Ecosystem (CDSE)** | Official ESA Sentinel-2 archive fallback & additional L1C/L2A/Sentinel-1 SAR products | https://dataspace.copernicus.eu/ | https://documentation.dataspace.copernicus.eu/APIs/STAC.html | OAuth2 Password/Client Credentials via Keycloak (`cdse-public`) | `CDSE_USERNAME`, `CDSE_PASSWORD`, `CDSE_CLIENT_ID` | Yes | Free public tier with monthly download/processing quotas | **Optional** (not configured) | OAuth token POST to CDSE identity endpoint + STAC `/v1/` query | **Medium** |
| **NASA Earthdata (CMR / AppEEARS)** | Auxiliary optical/thermal & hydrological datasets (Landsat/HLS/MODIS/SMAP) | https://www.earthdata.nasa.gov/ | https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html | Earthdata Login Bearer Token | `EARTHDATA_TOKEN` | Yes | Free | **Optional** (not configured) | CMR collection query with Bearer header | **Low** |
| **Sentinel Hub (Process / Catalog API)** | High-throughput statistical API & custom evalscript rendering if required beyond STAC/GEE | https://www.sentinel-hub.com/ | https://docs.sentinel-hub.com/api/latest/ | OAuth2 Client ID & Secret | `SENTINELHUB_CLIENT_ID`, `SENTINELHUB_CLIENT_SECRET` | Yes | Paid / limited 30-day trial | **Optional** (not required while Earth Search STAC is active) | OAuth token check | **Low** |

---

## 2. GIS & Mapping APIs

| Provider | Purpose | Official URL | Documentation | Authentication | Environment Variable | Registration Required | Cost | Current Status | Test Method | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **MapTiler Satellite & Vector Basemaps** | High-resolution commercial satellite & hybrid basemaps inside Leaflet GIS Workspace | https://www.maptiler.com/ | https://docs.maptiler.com/cloud/api/maps/ | API Key (query parameter) | `VITE_MAPTILER_API_KEY` (frontend) / `MAPTILER_API_KEY` (server status check) | Yes | Free tier (non-commercial, up to 100k tile requests/mo); paid plans above | **Optional** (not configured; falls back to Esri) | HTTP GET to MapTiler tile JSON / status endpoint | **Medium** |
| **Esri World Imagery** | Default satellite imagery basemap for Prayagraj & Ganga reaches | https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9 | https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer | Public attribution (`Tiles © Esri`) | None | No | Free for low-volume / non-commercial web map display per Esri TOU | **Connected** (Fallback & active default) | `POST /api/integrations/esri_world_imagery/test` | **High** |
| **OpenStreetMap Standard Tiles** | Street, bridge, ghat & urban context basemap | https://www.openstreetmap.org/ | https://operations.osmfoundation.org/policies/tiles/ | Public attribution (`© OpenStreetMap contributors`) | None | No | Free subject to OSM Tile Usage Policy (no bulk scraping) | **Connected** | `POST /api/integrations/openstreetmap/test` | **High** |
| **OpenTopoMap** | Terrain & elevation contour basemap for floodplain slope context | https://opentopomap.org/ | https://wiki.openstreetmap.org/wiki/OpenTopoMap | Public attribution (`© OpenTopoMap`) | None | No | Free subject to fair-use tile limits | **Connected** | Tile endpoint HTTP check | **Low** |

---

## 3. Weather & Climate APIs

| Provider | Purpose | Official URL | Documentation | Authentication | Environment Variable | Registration Required | Cost | Current Status | Test Method | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **Open-Meteo** | Live air temperature, relative humidity, precipitation, wind speed & shortwave solar radiation for Prayagraj growth/drying context | https://open-meteo.com/ | https://open-meteo.com/en/docs | Public unauthenticated REST JSON API | None | No | Free for non-commercial use (<10,000 calls/day) | **Connected** | `POST /api/integrations/open_meteo/test` & `GET /api/downstream/weather` | **High** |
| **NASA POWER** | Authoritative historical & agro-climatological solar irradiance (`ALLSKY_SFC_SW_DWN`), temperature (`T2M`), precipitation & humidity time series | https://power.larc.nasa.gov/ | https://power.larc.nasa.gov/docs/services/api/ | Public unauthenticated REST API | None | No | Free public NASA service | **Connected** | `POST /api/integrations/nasa_power/test` & `sync` | **Medium** |

---

## 4. Water Quality & River Monitoring APIs (Official Indian Datasets)

| Provider | Purpose | Official URL | Documentation | Authentication | Environment Variable | Registration Required | Cost | Current Status | Test Method | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **CPCB NWMP (National Water Quality Monitoring Programme)** | Reference Ganga physicochemical & bacteriological station data near Prayagraj (`NWMP-1046`, `1049`, `1050`) | https://cpcb.nic.in/nwmp-data/ | https://cpcb.nic.in/nwmp-data/ | No public unauthenticated live REST API; publishes annual downloadable Excel/PDF tables | None (import via CSV/Excel) | No for annual downloads; authorization required for internal portals | Free public reports | **Reference Data Only** (live REST API unavailable) | Inspect station catalog via `GET /api/downstream/water-quality` or import downloaded CSV | **High** |
| **India-WRIS / National Water Data Portal (NWIC / CWC)** | Surface water quality (manual chemical/biological parameters) & gauge metadata for Uttar Pradesh / Prayagraj | https://indiawris.gov.in/ & https://nwdp.nwic.gov.in/ | https://nwdp.nwic.gov.in/ | WebGIS / CKAN portal downloads (CSV, JSON, Excel, XML); restricted real-time CWC telemetry | None (import exported CSV/JSON) | Portal registration for bulk/custom queries | Free | **Reference Data Only** (import exported CSV into BioRiver) | Import NWIC/India-WRIS CSV via `POST /api/integrations/import/water-quality-csv` | **High** |

---

## 5. Laboratory & Field Data Imports (Zero External Keys Required)

| Provider | Purpose | Official URL | Documentation | Authentication | Environment Variable | Registration Required | Cost | Current Status | Test Method | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **BioRiver Lab & Field Importer (CSV / GeoJSON)** | Import field quadrats, GPS points, lab water quality (`pH`, `DO`, `BOD`, `COD`, `TSS`, heavy metals), biomass TS/VS, and BMP data | Local BioRiver Endpoint | `POST /api/integrations/import/*` | BioRiver JWT (`admin`, `researcher`, `field_operator`) | None | No (internal platform endpoint) | Free | **Connected** | Upload CSV via Settings Importer or `POST /api/integrations/import/water-quality-csv` | **Critical** |

---

## 6. Email & Notification Services

| Provider | Purpose | Official URL | Documentation | Authentication | Environment Variable | Registration Required | Cost | Current Status | Test Method | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **SMTP Server (Generic / Institutional)** | Registration verification, password reset & job alerts | Institutional SMTP | Standard RFC 5321 SMTP/STARTTLS | Username & Password | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL` | Yes | Depends on mail provider | **Not connected** | Send test verification message via configured SMTP | **Medium** |
| **Resend** | Transactional email API alternative to raw SMTP | https://resend.com/ | https://resend.com/docs/api-reference/introduction | Bearer API Key | `RESEND_API_KEY`, `EMAIL_FROM` | Yes | Free tier (3,000 emails/mo) | **Optional** (not configured) | API test send once key provided | **Low** |
| **SendGrid / Amazon SES** | High-volume transactional email delivery | https://sendgrid.com/ / https://aws.amazon.com/ses/ | https://docs.sendgrid.com/api-reference/ | API Key / AWS IAM | `SENDGRID_API_KEY` | Yes | Free/low-cost usage tiers | **Optional** (not configured) | API test send once key provided | **Low** |

---

## 7. Database Infrastructure

| Provider | Purpose | Official URL | Documentation | Authentication | Environment Variable | Registration Required | Cost | Current Status | Test Method | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **PostgreSQL + PostGIS** | Production spatial database for AOIs, candidate polygons, change diffs, ground truth & sync logs | https://postgis.net/ | https://postgis.net/documentation/ | DB user/password in `DATABASE_URL` | `DATABASE_URL` | Self-hosted / Docker (`docker-compose.yml`) | Open source | **Configured (SQLite active locally while Docker daemon is off)** | `GET /api/health` & `alembic upgrade head` | **Critical** |

