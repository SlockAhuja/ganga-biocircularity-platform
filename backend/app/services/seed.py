import os
import pyproj
from shapely.geometry import shape
from shapely.ops import transform as shapely_transform
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.entities import MonitoringStation, RegionAOI, User
from app.services.environmental.external_data import get_reference_water_quality


def compute_geojson_area_ha_and_center(geometry: dict) -> tuple[float, float, float]:
    geom = shape(geometry)
    centroid = geom.centroid
    utm_zone = int((centroid.x + 180) / 6) + 1
    epsg = 32600 + utm_zone if centroid.y >= 0 else 32700 + utm_zone
    tf = pyproj.Transformer.from_crs("EPSG:4326", f"EPSG:{epsg}", always_xy=True).transform
    proj = shapely_transform(tf, geom)
    return round(float(proj.area / 10000.0), 2), round(float(centroid.y), 6), round(float(centroid.x), 6)


DEFAULT_REGIONS = [
    {
        "name": "Sangam Confluence & Arail Ghat",
        "slug": "prayagraj-sangam-confluence",
        "reach_label": "Prayagraj Reach 01 — Ganga-Yamuna Confluence",
        "description": "Primary confluence zone at Triveni Sangam extending toward Arail and Jhusi riverbanks where slow-moving backwaters accumulate floating vegetation.",
        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.8620, 25.4140],
                [81.9080, 25.4140],
                [81.9080, 25.4420],
                [81.8620, 25.4420],
                [81.8620, 25.4140],
            ]],
        },
        "is_default": True,
    },
    {
        "name": "Daraganj to Phaphamau Corridor",
        "slug": "prayagraj-daraganj-phaphamau",
        "reach_label": "Prayagraj Reach 02 — Upstream Mainstem",
        "description": "Ganga mainstem reach from Phaphamau bridge downstream through Rasoolabad and Daraganj ghats.",
        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.8500, 25.4420],
                [81.8920, 25.4420],
                [81.8920, 25.4880],
                [81.8500, 25.4880],
                [81.8500, 25.4420],
            ]],
        },
        "is_default": True,
    },
    {
        "name": "Naini & Yamuna Tributary Reach",
        "slug": "prayagraj-naini-yamuna",
        "reach_label": "Prayagraj Reach 03 — Naini / Yamuna Inflow",
        "description": "Lower Yamuna inflow corridor near Naini bridge feeding into Triveni Sangam.",
        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.8250, 25.3980],
                [81.8720, 25.3980],
                [81.8720, 25.4250],
                [81.8250, 25.4250],
                [81.8250, 25.3980],
            ]],
        },
        "is_default": True,
    },
    {
        "name": "Jhunsi to Chhatnag Downstream Reach",
        "slug": "prayagraj-jhunsi-chhatnag",
        "reach_label": "Prayagraj Reach 04 — Downstream Floodplain",
        "description": "Downstream Ganga channel past Jhunsi and Chhatnag with braided sandbars and side-channel pools.",
        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.8950, 25.3950],
                [81.9480, 25.3950],
                [81.9480, 25.4380],
                [81.8950, 25.4380],
                [81.8950, 25.3950],
            ]],
        },
        "is_default": True,
    },
]


def seed_initial_data(db: Session) -> None:
    # 1. Seed initial role accounts ONLY when explicitly supplied via environment variables
    # (never hardcode default production passwords in source control)
    if db.query(User).count() == 0:
        role_specs = [
            (
                "admin@bioriver.org",
                "Dr. Ananya Verma (Admin)",
                "BioRiver Ganga Intelligence Consortium",
                "admin",
                os.getenv("BIORIVER_SEED_ADMIN_PASSWORD", "").strip(),
            ),
            (
                "researcher@bioriver.org",
                "Dr. Aarav Sharma",
                "Prayagraj Riverine Research Lab",
                "researcher",
                os.getenv("BIORIVER_SEED_RESEARCHER_PASSWORD", "").strip(),
            ),
            (
                "operator@bioriver.org",
                "Rohan Tiwari",
                "Ganga Field Validation Team",
                "field_operator",
                os.getenv("BIORIVER_SEED_FIELD_PASSWORD", "").strip(),
            ),
            (
                "viewer@bioriver.org",
                "Stakeholder Viewer",
                "NMCG / Municipal Observer",
                "viewer",
                os.getenv("BIORIVER_SEED_VIEWER_PASSWORD", "").strip(),
            ),
        ]
        seed_users = [
            User(
                email=email,
                full_name=full_name,
                organization=org,
                role=role,
                password_hash=hash_password(raw_pw),
                is_active=True,
            )
            for email, full_name, org, role, raw_pw in role_specs
            if raw_pw
        ]
        if seed_users:
            db.add_all(seed_users)
            db.flush()

    # 2. Seed Ganga Prayagraj regions
    if db.query(RegionAOI).count() == 0:
        for reg in DEFAULT_REGIONS:
            area_ha, clat, clon = compute_geojson_area_ha_and_center(reg["geometry"])
            db.add(
                RegionAOI(
                    name=reg["name"],
                    slug=reg["slug"],
                    reach_label=reg["reach_label"],
                    description=reg["description"],
                    geometry=reg["geometry"],
                    area_ha=area_ha,
                    center_lat=clat,
                    center_lon=clon,
                    is_default=reg["is_default"],
                )
            )

    # 3. Seed Reference Monitoring Stations
    if db.query(MonitoringStation).count() == 0:
        ref = get_reference_water_quality()
        for st in ref["stations"]:
            db.add(
                MonitoringStation(
                    station_code=st["station_code"],
                    name=st["name"],
                    source=st["source"],
                    latitude=st["latitude"],
                    longitude=st["longitude"],
                    parameters_json=st["parameters"],
                )
            )

    db.commit()

