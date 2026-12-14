# BioRiver — Production Deployment & DNS Guide (`bioriver.io`)

This document describes the production architecture, hosting audit, and exact DNS records needed to deploy **BioRiver — Ganga Biocircularity Intelligence Platform** under **`https://bioriver.io`** and **`https://api.bioriver.io`**.

---

## 1. Repository Hosting & DNS Audit (Current State)

- **GitHub Repository:** `https://github.com/SlockAhuja/ganga-biocircularity-platform` (branch `main`).
- **Existing Frontend Hosting Artifact:** Previously configured in `package.json` (`gh-pages` branch) for `https://SlockAhuja.github.io/ganga-biocircularity-platform/`. No `.github/workflows/`, `netlify.toml`, or `vercel.json` is committed yet.
- **Production Container Stack:** [docker-compose.yml](../docker-compose.yml) defines PostgreSQL 16 + PostGIS 3.4, FastAPI backend (`port 8000`), and Vite/Nginx SPA frontend ([Dockerfile.frontend](../Dockerfile.frontend)).
- **Current Public DNS Check for `bioriver.io`:** Unconfigured (`DNS name does not exist` for `bioriver.io`, `www.bioriver.io`, and `api.bioriver.io`). Pushing code to GitHub updates source control only — it does **not** make `https://bioriver.io` live until hosting and DNS are configured.

---

## 2. Target Production URL Architecture

| Hostname | Role | Routing / Service |
|---|---|---|
| `https://bioriver.io` | Public landing site, `/login`, and `/app` operational GIS dashboard | React + Vite static SPA built with `VITE_BASE_PATH=/` and `VITE_API_BASE_URL=https://api.bioriver.io/api`, served with SPA fallback (`/* -> /index.html`) |
| `https://www.bioriver.io` | Secondary alias | 301 redirect or alias to `https://bioriver.io` |
| `https://api.bioriver.io` | Backend REST API (`/api/*`, `/docs`, `/api/storage/*`) | FastAPI + Uvicorn (`--host 0.0.0.0 --port 8000`) behind HTTPS reverse proxy, backed by PostgreSQL + PostGIS |

---

## 3. Required DNS Records

Configure these records at your domain registrar / DNS provider after provisioning your actual frontend host and backend host (replace `<...>` with the real targets issued by your chosen provider — **do not invent targets**):

| Record Type | Host / Name | Target / Value | Purpose |
|---|---|---|---|
| `A` or `ALIAS`/`ANAME` (or registrar apex forwarding) | `@` (`bioriver.io`) | `<FRONTEND_HOST_APEX_IP_OR_ALIAS_TARGET>` | Routes apex `https://bioriver.io` to frontend CDN / Nginx reverse proxy |
| `CNAME` | `www` (`www.bioriver.io`) | `<FRONTEND_HOST_CNAME_TARGET_OR_bioriver.io>` | Routes `https://www.bioriver.io` to primary frontend |
| `A` or `CNAME` | `api` (`api.bioriver.io`) | `<BACKEND_HOST_IP_OR_CNAME_TARGET>` | Routes `https://api.bioriver.io` to FastAPI backend load balancer / VM |

> **If using a single VM / container host (Nginx / Caddy + `docker-compose.yml`):** point `bioriver.io` (`A`), `www.bioriver.io` (`CNAME` -> `bioriver.io`), and `api.bioriver.io` (`A`) to the VM's public IP, then terminate TLS (Let's Encrypt / ACME) for `bioriver.io` (`proxy_pass http://127.0.0.1:3000`) and `api.bioriver.io` (`proxy_pass http://127.0.0.1:8000`).

---

## 4. Production Build & Environment Checklist

1. **Frontend Build Environment Variables:**
   ```env
   VITE_BASE_PATH=/
   VITE_API_BASE_URL=https://api.bioriver.io/api
   # Optional: VITE_MAPTILER_API_KEY=<your-maptiler-key>
   ```
   Build with `npm run build` (defaults to `/` root base and `https://api.bioriver.io/api` on `bioriver.io`, with zero `localhost` URLs in production JS).

2. **Backend Production Environment Variables (`.env`, never committed):**
   ```env
   APP_ENV=production
   APP_DOMAIN=https://bioriver.io
   API_PUBLIC_URL=https://api.bioriver.io
   SECRET_KEY=<generate-with-openssl-rand-hex-32>
   CORS_ORIGINS=https://bioriver.io,https://www.bioriver.io
   DATABASE_URL=postgresql+psycopg://<db_user>:<db_password>@<db_host>:5432/bioriver
   STORAGE_DIR=/app/storage
   STAC_API_URL=https://earth-search.aws.element84.com/v1
   STAC_COLLECTION=sentinel-2-l2a
   ```

3. **Database Migrations & Health Verification:**
   ```bash
   cd backend
   alembic upgrade head
   curl -fsS https://api.bioriver.io/api/health
   ```

