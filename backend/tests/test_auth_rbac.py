from tests.conftest import role_headers


def test_unauthenticated_access_blocked(client):
    assert client.get("/api/regions").status_code == 401
    assert client.get("/api/dashboard/summary").status_code == 401
    assert client.get("/api/admin/users").status_code == 401


def test_rbac_enforcement_roles(client):
    viewer_hdr = role_headers(client, "viewer")
    operator_hdr = role_headers(client, "field_operator")
    researcher_hdr = role_headers(client, "researcher")
    admin_hdr = role_headers(client, "admin")

    # Viewer can read regions & dashboard, cannot create AOI or access admin users
    assert client.get("/api/regions", headers=viewer_hdr).status_code == 200
    assert client.get("/api/admin/users", headers=viewer_hdr).status_code == 403
    assert client.post(
        "/api/regions",
        headers=viewer_hdr,
        json={
            "name": "Unauthorized AOI",
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[81.86, 25.41], [81.88, 25.41], [81.88, 25.43], [81.86, 25.43], [81.86, 25.41]]],
            },
        },
    ).status_code == 403

    # Operator can submit ground truth, cannot manage admin users
    assert client.get("/api/admin/users", headers=operator_hdr).status_code == 403

    # Researcher can create custom AOI, cannot manage admin users
    create_resp = client.post(
        "/api/regions",
        headers=researcher_hdr,
        json={
            "name": "Test Custom Reach",
            "reach_label": "Unit Test",
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[81.86, 25.41], [81.88, 25.41], [81.88, 25.43], [81.86, 25.43], [81.86, 25.41]]],
            },
        },
    )
    assert create_resp.status_code == 201
    region_id = create_resp.json()["id"]
    assert client.delete(f"/api/regions/{region_id}", headers=researcher_hdr).status_code == 204

    # Admin can list users
    users_resp = client.get("/api/admin/users", headers=admin_hdr)
    assert users_resp.status_code == 200
    assert len(users_resp.json()) >= 4

