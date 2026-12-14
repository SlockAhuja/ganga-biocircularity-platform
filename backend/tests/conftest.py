import os
import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# Ensure backend root is on sys.path
BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ["DATABASE_URL"] = "sqlite:///./storage/test_bioriver.db"
os.environ["STORAGE_DIR"] = "./storage_test"
os.environ["GEE_ENABLED"] = "false"

# Ephemeral pytest-only fixture credentials for isolated SQLite test DB
TEST_CREDENTIALS = {
    "admin": ("admin@bioriver.org", "pytest-admin-fixture-pw"),
    "researcher": ("researcher@bioriver.org", "pytest-researcher-fixture-pw"),
    "field_operator": ("operator@bioriver.org", "pytest-operator-fixture-pw"),
    "viewer": ("viewer@bioriver.org", "pytest-viewer-fixture-pw"),
}

os.environ["BIORIVER_SEED_ADMIN_PASSWORD"] = TEST_CREDENTIALS["admin"][1]
os.environ["BIORIVER_SEED_RESEARCHER_PASSWORD"] = TEST_CREDENTIALS["researcher"][1]
os.environ["BIORIVER_SEED_FIELD_PASSWORD"] = TEST_CREDENTIALS["field_operator"][1]
os.environ["BIORIVER_SEED_VIEWER_PASSWORD"] = TEST_CREDENTIALS["viewer"][1]

from app.core.database import Base, SessionLocal, engine
from app.main import app
from app.services.seed import seed_initial_data


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


def auth_headers(client: TestClient, email: str, password: str) -> dict:
    resp = client.post("/api/auth/login/json", json={"email": email, "password": password})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def role_headers(client: TestClient, role: str) -> dict:
    email, password = TEST_CREDENTIALS[role]
    return auth_headers(client, email, password)
