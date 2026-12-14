from functools import lru_cache
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "BioRiver — Ganga Biocircularity Intelligence Platform"
    APP_ENV: str = "development"
    APP_DOMAIN: str = "https://bioriver.io"
    API_PUBLIC_URL: str = "https://api.bioriver.io"
    DEBUG: bool = False
    SECRET_KEY: str = "dev-insecure-change-me-in-production-bioriver-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 720
    CORS_ORIGINS: str = "https://bioriver.io,https://www.bioriver.io,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://localhost:3000"

    DATABASE_URL: str = "sqlite:///./storage/bioriver_local.db"
    STORAGE_DIR: str = "./storage"

    # Public Sentinel-2 STAC catalog (Earth Search v1)
    STAC_API_URL: str = "https://earth-search.aws.element84.com/v1"
    STAC_COLLECTION: str = "sentinel-2-l2a"

    # Google Earth Engine (configured via env; never fabricated)
    GEE_ENABLED: bool = False
    GEE_PROJECT_ID: str = ""
    GEE_SERVICE_ACCOUNT_EMAIL: str = ""
    GEE_SERVICE_ACCOUNT_KEY_PATH: str = ""

    # Optional Satellite, GIS & Email Credentials (configured via env; never exposed)
    CDSE_USERNAME: str = ""
    CDSE_PASSWORD: str = ""
    CDSE_CLIENT_ID: str = "cdse-public"
    EARTHDATA_TOKEN: str = ""
    MAPTILER_API_KEY: str = ""
    VITE_MAPTILER_API_KEY: str = ""
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = ""
    RESEND_API_KEY: str = ""
    SENDGRID_API_KEY: str = ""

    # Algorithm versioning
    DETECTION_ALGORITHM_VERSION: str = "bioriver-spectral-v1.2.0"

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def storage_path(self) -> Path:
        p = Path(self.STORAGE_DIR)
        p.mkdir(parents=True, exist_ok=True)
        (p / "rasters").mkdir(parents=True, exist_ok=True)
        (p / "overlays").mkdir(parents=True, exist_ok=True)
        (p / "uploads").mkdir(parents=True, exist_ok=True)
        (p / "reports").mkdir(parents=True, exist_ok=True)
        return p

    @property
    def is_postgres(self) -> bool:
        return self.DATABASE_URL.startswith("postgresql")


@lru_cache
def get_settings() -> Settings:
    return Settings()

