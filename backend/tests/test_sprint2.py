"""Sprint 2 backend tests: vehicles, tickets, visitor-auths, council, reservations expansion."""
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


def H(t):
    return {"Authorization": f"Bearer {t}"}


@pytest.fixture(scope="module")
def admin_token():
    return _login(ADMIN)["token"]


@pytest.fixture(scope="module")
def portero_token():
    return _login(PORTERO)["token"]


@pytest.fixture(scope="module")
def resid():
    return _login(RESID)


# ---------------- Vehicles ----------------
def test_vehicle_create_resident_own_apt(resid):
    apt_id = resid["user"]["apartment_id"]
    r = requests.post(f"{API}/vehicles", json={
        "apartment_id": apt_id, "type": "moto", "plate": "MOT-001",
        "brand": "Yamaha", "color": "rojo", "owner_name": "TEST_owner"
    }, headers=H(resid["token"]))
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["type"] == "moto" and d["plate"] == "MOT-001" and d["apartment_id"] == apt_id
    # cleanup
    requests.delete(f"{API}/vehicles/{d['id']}", headers=H(resid["token"]))


def test_vehicle_create_resident_other_apt_forbidden(resid, admin_token):
    apts = requests.get(f"{API}/apartments", headers=H(admin_token)).json()
    other = next(a for a in apts if a["id"] != resid["user"]["apartment_id"])
    r = requests.post(f"{API}/vehicles", json={
        "apartment_id": other["id"], "type": "automovil", "plate": "ABC-123"
    }, headers=H(resid["token"]))
    assert r.status_code == 403


def test_vehicle_invalid_type(resid):
    apt_id = resid["user"]["apartment_id"]
    r = requests.post(f"{API}/vehicles", json={
        "apartment_id": apt_id, "type": "patineta", "plate": "X"
    }, headers=H(resid["token"]))
    assert r.status_code == 422


def test_vehicle_all_5_types_admin(admin_token, resid):
    apt_id = resid["user"]["apartment_id"]
    created = []
    for t in ["automovil", "moto", "bici_electrica", "scooter", "bici_tradicional"]:
        r = requests.post(f"{API}/vehicles", json={
            "apartment_id": apt_id, "type": t, "plate": f"TEST-{t[:3]}"
        }, headers=H(admin_token))
        assert r.status_code == 200, f"{t}: {r.text}"
        created.append(r.json()["id"])
    # admin sees all
    rl = requests.get(f"{API}/vehicles", headers=H(admin_token))
    ids = {v["id"] for v in rl.json()}
    for cid in created:
        assert cid in ids
    # cleanup
    for cid in created:
        d = requests.delete(f"{API}/vehicles/{cid}", headers=H(admin_token))
        assert d.status_code == 200


def test_vehicle_list_resident_only_own(resid, admin_token):
    apt_id = resid["user"]["apartment_id"]
    # admin creates vehicle in another apt
    apts = requests.get(f"{API}/apartments", headers=H(admin_token)).json()
    other = next(a for a in apts if a["id"] != apt_id)
    vid = requests.post(f"{API}/vehicles", json={
        "apartment_id": other["id"], "type": "automovil", "plate": "OTH-1"
    }, headers=H(admin_token)).json()["id"]
    r = requests.get(f"{API}/vehicles", headers=H(resid["token"]))
    assert r.status_code == 200
    for v in r.json():
        assert v["apartment_id"] == apt_id
    requests.delete(f"{API}/vehicles/{vid}", headers=H(admin_token))


def test_vehicle_delete_resident_other_forbidden(resid, admin_token):
    apts = requests.get(f"{API}/apartments", headers=H(admin_token)).json()
    other = next(a for a in apts if a["id"] != resid["user"]["apartment_id"])
    vid = requests.post(f"{API}/vehicles", json={
        "apartment_id": other["id"], "type": "moto", "plate": "TEST-OTH"
    }, headers=H(admin_token)).json()["id"]
    r = requests.delete(f"{API}/vehicles/{vid}", headers=H(resid["token"]))
    assert r.status_code == 403
    requests.delete(f"{API}/vehicles/{vid}", headers=H(admin_token))


# ---------------- Tickets ----------------
def test_ticket_create_resident_and_admin_updates(resid, admin_token):
    r = requests.post(f"{API}/tickets", json={
        "category": "mantenimiento", "title": "TEST_fuga", "description": "Fuga en baño"
    }, headers=H(resid["token"]))
    assert r.status_code == 200
    tid = r.json()["id"]
    assert r.json()["status"] == "abierto"

    # resident PATCH -> 403
    r2 = requests.patch(f"{API}/tickets/{tid}", json={"status": "resuelto"}, headers=H(resid["token"]))
    assert r2.status_code == 403

    # admin patches
    r3 = requests.patch(f"{API}/tickets/{tid}", json={"status": "resuelto", "response": "Listo"}, headers=H(admin_token))
    assert r3.status_code == 200

    # admin sees all
    r4 = requests.get(f"{API}/tickets", headers=H(admin_token))
    found = next(x for x in r4.json() if x["id"] == tid)
    assert found["status"] == "resuelto" and found["response"] == "Listo"

    # resident sees only own
    r5 = requests.get(f"{API}/tickets", headers=H(resid["token"]))
    for t in r5.json():
        assert t["user_id"] == resid["user"]["id"]


def test_ticket_invalid_category(resid):
    r = requests.post(f"{API}/tickets", json={
        "category": "invalido", "title": "x", "description": "x"
    }, headers=H(resid["token"]))
    assert r.status_code == 422


def test_ticket_portero_create_forbidden(portero_token):
    r = requests.post(f"{API}/tickets", json={
        "category": "queja", "title": "x", "description": "x"
    }, headers=H(portero_token))
    assert r.status_code == 403


# ---------------- Visitor Auths ----------------
def test_visitor_auth_flow(resid, portero_token, admin_token):
    r = requests.post(f"{API}/visitor-auths", json={
        "visitor_name": "TEST_Juan", "document_id": "999", "expected_date": "2099-12-31", "notes": "amigo"
    }, headers=H(resid["token"]))
    assert r.status_code == 200, r.text
    aid = r.json()["id"]
    assert r.json()["used"] is False

    # resident sees only own
    rl = requests.get(f"{API}/visitor-auths", headers=H(resid["token"]))
    assert any(x["id"] == aid for x in rl.json())

    # portero marks as used
    ru = requests.patch(f"{API}/visitor-auths/{aid}/use", headers=H(portero_token))
    assert ru.status_code == 200

    # resident PATCH/use -> 403 (only admin/portero)
    rf = requests.patch(f"{API}/visitor-auths/{aid}/use", headers=H(resid["token"]))
    assert rf.status_code == 403

    # resident deletes own
    rd = requests.delete(f"{API}/visitor-auths/{aid}", headers=H(resid["token"]))
    assert rd.status_code == 200


def test_visitor_auth_resident_delete_other_forbidden(resid, admin_token):
    # admin creates an auth (resident_id = admin)
    r = requests.post(f"{API}/visitor-auths", json={
        "visitor_name": "TEST_other", "expected_date": "2099-01-01"
    }, headers=H(admin_token))
    aid = r.json()["id"]
    r2 = requests.delete(f"{API}/visitor-auths/{aid}", headers=H(resid["token"]))
    assert r2.status_code == 403
    requests.delete(f"{API}/visitor-auths/{aid}", headers=H(admin_token))


# ---------------- Council ----------------
def test_council_admin_create_and_read_all(admin_token, resid, portero_token):
    payload = {
        "title": "TEST_reunion",
        "date": "2099-06-15",
        "attendees": ["Juan", "Ana"],
        "agenda": "Punto 1",
        "minutes": "Acta",
        "decisions": "Decision X"
    }
    r = requests.post(f"{API}/council", json=payload, headers=H(admin_token))
    assert r.status_code == 200, r.text
    mid = r.json()["id"]

    # resident can read
    r2 = requests.get(f"{API}/council", headers=H(resid["token"]))
    assert any(x["id"] == mid for x in r2.json())
    # portero can read
    r3 = requests.get(f"{API}/council", headers=H(portero_token))
    assert r3.status_code == 200

    # resident POST forbidden
    rf = requests.post(f"{API}/council", json=payload, headers=H(resid["token"]))
    assert rf.status_code == 403

    # cleanup
    rd = requests.delete(f"{API}/council/{mid}", headers=H(admin_token))
    assert rd.status_code == 200


def test_council_resident_delete_forbidden(admin_token, resid):
    r = requests.post(f"{API}/council", json={"title": "TEST_x", "date": "2099-01-01"}, headers=H(admin_token))
    mid = r.json()["id"]
    rf = requests.delete(f"{API}/council/{mid}", headers=H(resid["token"]))
    assert rf.status_code == 403
    requests.delete(f"{API}/council/{mid}", headers=H(admin_token))


# ---------------- Reservations expansion ----------------
@pytest.mark.parametrize("area", ["piscina", "teatrino", "coworking", "cargador_ev"])
def test_reservation_new_areas(resid, area):
    slot = f"08:00-{uuid.uuid4().hex[:2]}"
    r = requests.post(f"{API}/reservations", json={
        "area": area, "date": "2099-11-11", "time_slot": slot
    }, headers=H(resid["token"]))
    assert r.status_code == 200, r.text
    rid = r.json()["id"]
    assert r.json()["area"] == area
    requests.patch(f"{API}/reservations/{rid}/cancel", headers=H(resid["token"]))


def test_reservations_admin_endpoint(admin_token, resid):
    r = requests.get(f"{API}/reservations/admin", headers=H(admin_token))
    assert r.status_code == 200
    assert isinstance(r.json(), list)
    rf = requests.get(f"{API}/reservations/admin", headers=H(resid["token"]))
    assert rf.status_code == 403
