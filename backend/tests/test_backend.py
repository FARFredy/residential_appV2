"""Backend tests for Propiedad Horizontal SaaS."""
import os
import uuid
import pytest
import requests

BASE = os.environ.get("REACT_APP_BACKEND_URL", "https://prop-manager-60.preview.emergentagent.com").rstrip("/")
API = f"{BASE}/api"

ADMIN = {"email": "admin@conjunto.com", "password": "admin123"}
PORTERO = {"email": "portero@conjunto.com", "password": "portero123"}
RESID = {"email": "residente@conjunto.com", "password": "residente123"}


def _login(creds):
    r = requests.post(f"{API}/auth/login", json=creds, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()


@pytest.fixture(scope="session")
def admin_token():
    return _login(ADMIN)["token"]


@pytest.fixture(scope="session")
def portero_token():
    return _login(PORTERO)["token"]


@pytest.fixture(scope="session")
def resid_data():
    return _login(RESID)


def H(t):
    return {"Authorization": f"Bearer {t}"}


# Auth
def test_login_all_roles():
    for c, role in [(ADMIN, "admin"), (PORTERO, "portero"), (RESID, "residente")]:
        d = _login(c)
        assert d["user"]["role"] == role
        assert isinstance(d["token"], str) and len(d["token"]) > 20


def test_login_invalid():
    r = requests.post(f"{API}/auth/login", json={"email": "x@x.com", "password": "bad"})
    assert r.status_code == 401


def test_auth_me(admin_token):
    r = requests.get(f"{API}/auth/me", headers=H(admin_token))
    assert r.status_code == 200
    assert r.json()["role"] == "admin"


def test_me_no_token():
    r = requests.get(f"{API}/auth/me")
    assert r.status_code == 401


# Dashboard
def test_dashboard_admin(admin_token):
    r = requests.get(f"{API}/dashboard/stats", headers=H(admin_token))
    assert r.status_code == 200
    d = r.json()
    for k in ["total_apartments", "occupied", "total_residents", "pending_payments"]:
        assert k in d
    assert d["total_apartments"] >= 12


def test_dashboard_resid_forbidden(resid_data):
    r = requests.get(f"{API}/dashboard/stats", headers=H(resid_data["token"]))
    assert r.status_code == 403


# Apartments
def test_apartments_list(admin_token):
    r = requests.get(f"{API}/apartments", headers=H(admin_token))
    assert r.status_code == 200
    assert len(r.json()) >= 12


def test_apartment_crud_admin(admin_token):
    payload = {"number": f"TEST{uuid.uuid4().hex[:4]}", "tower": "Torre T", "owner_name": "TEST_owner", "monthly_fee": 100000}
    r = requests.post(f"{API}/apartments", json=payload, headers=H(admin_token))
    assert r.status_code == 200
    apt_id = r.json()["id"]
    # verify
    r2 = requests.get(f"{API}/apartments", headers=H(admin_token))
    assert any(a["id"] == apt_id for a in r2.json())
    r3 = requests.delete(f"{API}/apartments/{apt_id}", headers=H(admin_token))
    assert r3.status_code == 200


def test_apartment_create_portero_forbidden(portero_token):
    r = requests.post(f"{API}/apartments", json={"number": "X", "tower": "T", "owner_name": "x"}, headers=H(portero_token))
    assert r.status_code == 403


# Register
def test_register_admin_only(admin_token, portero_token):
    email = f"test_{uuid.uuid4().hex[:6]}@x.com"
    r = requests.post(f"{API}/auth/register", json={"email": email, "password": "pw123", "name": "TEST_U", "role": "residente"}, headers=H(admin_token))
    assert r.status_code == 200
    r2 = requests.post(f"{API}/auth/register", json={"email": "y@x.com", "password": "pw", "name": "x"}, headers=H(portero_token))
    assert r2.status_code == 403


# Payments
def test_payments_list_admin(admin_token):
    r = requests.get(f"{API}/payments", headers=H(admin_token))
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_resident_only_sees_own_payments(resid_data):
    r = requests.get(f"{API}/payments", headers=H(resid_data["token"]))
    assert r.status_code == 200
    apt_id = resid_data["user"].get("apartment_id")
    for p in r.json():
        assert p["apartment_id"] == apt_id


def test_payment_create_and_mark_paid(admin_token):
    apts = requests.get(f"{API}/apartments", headers=H(admin_token)).json()
    apt_id = apts[0]["id"]
    r = requests.post(f"{API}/payments", json={"apartment_id": apt_id, "amount": 99000, "period": "2099-01", "concept": "TEST"}, headers=H(admin_token))
    assert r.status_code == 200
    pid = r.json()["id"]
    assert r.json()["status"] == "pendiente"
    r2 = requests.patch(f"{API}/payments/{pid}/mark-paid", headers=H(admin_token))
    assert r2.status_code == 200
    # verify
    r3 = requests.get(f"{API}/payments", headers=H(admin_token))
    p = next(x for x in r3.json() if x["id"] == pid)
    assert p["status"] == "pagado" and p["paid_at"] is not None


# Announcements
def test_announcements(admin_token, resid_data):
    r = requests.post(f"{API}/announcements", json={"title": "TEST_ann", "body": "body", "priority": "importante"}, headers=H(admin_token))
    assert r.status_code == 200
    aid = r.json()["id"]
    r2 = requests.get(f"{API}/announcements", headers=H(resid_data["token"]))
    assert r2.status_code == 200
    assert any(a["id"] == aid for a in r2.json())
    requests.delete(f"{API}/announcements/{aid}", headers=H(admin_token))


# Visitors
def test_visitors(portero_token, admin_token):
    apts = requests.get(f"{API}/apartments", headers=H(admin_token)).json()
    r = requests.post(f"{API}/visitors", json={"full_name": "TEST_V", "document_id": "123", "apartment_id": apts[0]["id"]}, headers=H(portero_token))
    assert r.status_code == 200
    vid = r.json()["id"]
    r2 = requests.patch(f"{API}/visitors/{vid}/checkout", headers=H(portero_token))
    assert r2.status_code == 200


# Packages
def test_packages(portero_token, admin_token):
    apts = requests.get(f"{API}/apartments", headers=H(admin_token)).json()
    r = requests.post(f"{API}/packages", json={"apartment_id": apts[0]["id"], "description": "TEST_pkg", "courier": "DHL"}, headers=H(portero_token))
    assert r.status_code == 200
    pid = r.json()["id"]
    r2 = requests.patch(f"{API}/packages/{pid}/deliver", headers=H(portero_token))
    assert r2.status_code == 200


# Reservations
def test_reservations_flow(resid_data):
    t = resid_data["token"]
    date = "2099-12-15"
    slot = "10:00-12:00"
    # cleanup any existing same slot - try create first
    r = requests.post(f"{API}/reservations", json={"area": "bbq", "date": date, "time_slot": slot}, headers=H(t))
    # if previous run left it, accept either 200 or 400 the first time; ensure at end we have 400 on duplicate
    if r.status_code == 400:
        # already exists, pick a different unique slot
        slot = f"08:00-10:{uuid.uuid4().hex[:2]}"
        r = requests.post(f"{API}/reservations", json={"area": "bbq", "date": date, "time_slot": slot}, headers=H(t))
    assert r.status_code == 200, r.text
    rid = r.json()["id"]
    # Duplicate -> 400
    r2 = requests.post(f"{API}/reservations", json={"area": "bbq", "date": date, "time_slot": slot}, headers=H(t))
    assert r2.status_code == 400
    # Cancel
    r3 = requests.patch(f"{API}/reservations/{rid}/cancel", headers=H(t))
    assert r3.status_code == 200
