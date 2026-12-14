from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine, init_postgis_if_postgres
from app.routers import (
    admin,
    auth,
    changes,
    dashboard,
    detections,
    downstream,
    ground_truth,
    harvesting,
    integrations,
    regions,
    reports,
    satellite,
)
from app.services.seed import seed_initial_data

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_postgis_if_postgres()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Satellite-based Ganga River water-hyacinth detection, GIS analysis, field validation, and circular resource-recovery API.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve generated overlay PNGs and uploaded field validation photos
storage_root = settings.storage_path
app.mount("/api/storage", StaticFiles(directory=str(storage_root)), name="storage")

# Register API routers under /api
for router_mod in (
    auth,
    admin,
    regions,
    satellite,
    detections,
    changes,
    ground_truth,
    downstream,
    harvesting,
    integrations,
    reports,
    dashboard,
):
    app.include_router(router_mod.router, prefix="/api")


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "bioriver-api",
        "database_backend": "postgresql_postgis" if settings.is_postgres else "sqlite_local",
        "algorithm_version": settings.DETECTION_ALGORITHM_VERSION,
    }

