import json
from typing import Any, Generator
from sqlalchemy import create_engine, event, text, Text
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from sqlalchemy.types import TypeDecorator
from geoalchemy2 import Geometry
from geoalchemy2.shape import to_shape, from_shape
from shapely.geometry import shape, mapping

from app.core.config import get_settings

settings = get_settings()

# Ensure local SQLite storage folder exists if using sqlite
if settings.DATABASE_URL.startswith("sqlite"):
    settings.storage_path

connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
)

if settings.DATABASE_URL.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class SpatialGeoJSON(TypeDecorator):
    """
    Stores geometries as PostGIS `GEOMETRY(GEOMETRY, 4326)` on PostgreSQL
    and as GeoJSON text on SQLite so migrations and tests remain portable.
    Python-side values are always GeoJSON dicts (or None).
    """

    impl = Text
    cache_ok = True

    def __init__(self, geometry_type: str = "GEOMETRY", srid: int = 4326):
        super().__init__()
        self.geometry_type = geometry_type
        self.srid = srid

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(Geometry(self.geometry_type, srid=self.srid))
        return dialect.type_descriptor(Text())

    def process_bind_param(self, value: Any, dialect):
        if value is None:
            return None
        if dialect.name == "postgresql":
            geom = shape(value) if isinstance(value, dict) else shape(json.loads(value))
            return from_shape(geom, srid=self.srid)
        if isinstance(value, dict):
            return json.dumps(value)
        return str(value)

    def process_result_value(self, value: Any, dialect):
        if value is None:
            return None
        if dialect.name == "postgresql":
            return mapping(to_shape(value))
        if isinstance(value, str):
            return json.loads(value)
        return value


def init_postgis_if_postgres() -> None:
    if settings.is_postgres:
        with engine.begin() as conn:
            conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis;"))


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

