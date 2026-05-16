"""
Propiedad Horizontal SaaS – Backend (FastAPI + MongoDB)
=======================================================

Servicio único de API REST que soporta tres roles diferenciados:

  • admin     → gestión integral del conjunto (residentes, cartera, anuncios,
                consejo administrativo, reservaciones globales, vehículos, PQRS).
  • portero   → operación diaria de portería (bitácora de visitantes,
                paquetería, directorio).
  • residente → portal personal (pagos, reservas, vehículos, pre-autorización
                de visitantes, PQRS).

Convenciones:
  • Todas las rutas viven bajo el prefijo ``/api`` (requerido por el ingress).
  • Autenticación vía JWT (HS256, 7 días) enviada como ``Authorization: Bearer``.
  • Las contraseñas se almacenan con bcrypt (gensalt() ≈ 12 rounds).
  • Los documentos de MongoDB se serializan excluyendo ``_id`` y con ``id``
    UUID propio para evitar problemas con BSON ObjectId.
  • Las fechas se almacenan como ISO 8601 string (UTC) generadas con
    ``datetime.now(timezone.utc)``.
"""
from dotenv import load_dotenv
from pathlib import Path

# Cargar .env ANTES de cualquier otro import que dependa de variables de entorno
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import logging
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

# ---------------- Setup ----------------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Propiedad Horizontal SaaS")
api = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

JWT_ALGO = "HS256"
JWT_SECRET = os.environ['JWT_SECRET']

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


# ---------------- Helpers ----------------
def hash_password(p: str) -> str:
    """Genera un hash bcrypt seguro de la contraseña en texto plano."""
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    """Compara una contraseña en texto plano contra su hash bcrypt almacenado.
    Devuelve False ante cualquier excepción (hash corrupto/incompatible).
    """
    try:
        return bcrypt.checkpw(p.encode(), h.encode())
    except Exception:
        return False


def create_token(user_id: str, role: str) -> str:
    """Crea un JWT de sesión con expiración a 7 días.
    El claim ``role`` se incluye por conveniencia pero la fuente de verdad
    es siempre el documento de usuario en MongoDB (validado en cada request).
    """
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def now_iso() -> str:
    """Timestamp UTC en formato ISO 8601 — usado para todas las fechas."""
    return datetime.now(timezone.utc).isoformat()


async def get_current_user(creds: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Dependencia FastAPI que extrae el usuario actual desde el JWT.

    - Lee ``Authorization: Bearer <token>`` automáticamente vía HTTPBearer.
    - Verifica firma + expiración del JWT.
    - Recarga el documento desde MongoDB para asegurar que el usuario sigue
      existiendo y obtener el rol vigente (no se confía en el rol del token).
    - Excluye ``_id`` y ``password_hash`` antes de devolverlo.
    """
    if not creds:
        raise HTTPException(401, "No autenticado")
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALGO])
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(401, "Usuario no encontrado")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Token inválido")


def require_roles(*roles):
    """Factory de dependencia para autorización por rol.

    Uso típico::

        @api.get("/admin-only")
        async def x(user = Depends(require_roles("admin"))): ...
    """
    async def check(user: dict = Depends(get_current_user)):
        if user["role"] not in roles:
            raise HTTPException(403, "Acceso denegado")
        return user
    return check


# ---------------- Models ----------------
Role = Literal["admin", "portero", "residente"]


class UserPublic(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: Role
    apartment_id: Optional[str] = None
    created_at: str


class LoginInput(BaseModel):
    email: EmailStr
    password: str


class RegisterUserInput(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: Role = "residente"
    apartment_id: Optional[str] = None


class Apartment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    number: str
    tower: str
    owner_name: str
    monthly_fee: float = 250000
    status: Literal["ocupado", "vacante"] = "ocupado"
    created_at: str = Field(default_factory=now_iso)


class ApartmentInput(BaseModel):
    number: str
    tower: str
    owner_name: str
    monthly_fee: float = 250000
    status: Literal["ocupado", "vacante"] = "ocupado"


class Payment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    apartment_id: str
    amount: float
    concept: str = "Administración"
    period: str  # "2026-02"
    status: Literal["pagado", "pendiente", "vencido"] = "pendiente"
    paid_at: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)


class PaymentInput(BaseModel):
    apartment_id: str
    amount: float
    concept: str = "Administración"
    period: str
    status: Literal["pagado", "pendiente", "vencido"] = "pendiente"


class Announcement(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    body: str
    priority: Literal["info", "importante", "urgente"] = "info"
    created_by: str
    created_at: str = Field(default_factory=now_iso)


class AnnouncementInput(BaseModel):
    title: str
    body: str
    priority: Literal["info", "importante", "urgente"] = "info"


class Visitor(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    full_name: str
    document_id: str
    apartment_id: str
    purpose: str = "Visita"
    check_in: str = Field(default_factory=now_iso)
    check_out: Optional[str] = None
    logged_by: str


class VisitorInput(BaseModel):
    full_name: str
    document_id: str
    apartment_id: str
    purpose: str = "Visita"


class Package(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    apartment_id: str
    description: str
    courier: str = "Otro"
    status: Literal["recibido", "entregado"] = "recibido"
    received_at: str = Field(default_factory=now_iso)
    delivered_at: Optional[str] = None
    logged_by: str


class PackageInput(BaseModel):
    apartment_id: str
    description: str
    courier: str = "Otro"


class Reservation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    apartment_id: Optional[str] = None
    area: str  # salon_social, bbq, gimnasio, piscina, teatrino, coworking, cargador_ev
    date: str  # YYYY-MM-DD
    time_slot: str  # "10:00-12:00"
    status: Literal["confirmada", "cancelada"] = "confirmada"
    created_at: str = Field(default_factory=now_iso)


class ReservationInput(BaseModel):
    area: str
    date: str
    time_slot: str


# ---------- Vehículos ----------
VehicleType = Literal["automovil", "moto", "bici_electrica", "scooter", "bici_tradicional"]


class Vehicle(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    apartment_id: str
    type: VehicleType
    plate: str = ""
    brand: str = ""
    color: str = ""
    owner_name: str = ""
    parking_spot: str = ""
    created_at: str = Field(default_factory=now_iso)


class VehicleInput(BaseModel):
    apartment_id: str
    type: VehicleType
    plate: str = ""
    brand: str = ""
    color: str = ""
    owner_name: str = ""
    parking_spot: str = ""


# ---------- PQRS / Tickets ----------
class Ticket(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    apartment_id: Optional[str] = None
    category: Literal["mantenimiento", "queja", "sugerencia", "peticion"] = "mantenimiento"
    title: str
    description: str
    status: Literal["abierto", "en_proceso", "resuelto"] = "abierto"
    response: str = ""
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class TicketInput(BaseModel):
    category: Literal["mantenimiento", "queja", "sugerencia", "peticion"] = "mantenimiento"
    title: str
    description: str


class TicketUpdate(BaseModel):
    status: Optional[Literal["abierto", "en_proceso", "resuelto"]] = None
    response: Optional[str] = None


# ---------- Pre-autorización visitantes ----------
class VisitorAuth(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    resident_id: str
    apartment_id: Optional[str] = None
    visitor_name: str
    document_id: str = ""
    expected_date: str  # YYYY-MM-DD
    notes: str = ""
    used: bool = False
    created_at: str = Field(default_factory=now_iso)


class VisitorAuthInput(BaseModel):
    visitor_name: str
    document_id: str = ""
    expected_date: str
    notes: str = ""


# ---------- Consejo Administrativo ----------
class CouncilMeeting(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    date: str  # YYYY-MM-DD
    attendees: List[str] = []
    agenda: str = ""
    minutes: str = ""
    decisions: str = ""
    created_by: str
    created_at: str = Field(default_factory=now_iso)


class CouncilMeetingInput(BaseModel):
    title: str
    date: str
    attendees: List[str] = []
    agenda: str = ""
    minutes: str = ""
    decisions: str = ""


# ---------------- Auth Endpoints ----------------
@api.post("/auth/login")
async def login(data: LoginInput):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(401, "Credenciales inválidas")
    token = create_token(user["id"], user["role"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "role": user["role"],
            "apartment_id": user.get("apartment_id"),
        },
    }


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


@api.post("/auth/register", response_model=UserPublic)
async def register_user(data: RegisterUserInput, admin: dict = Depends(require_roles("admin"))):
    existing = await db.users.find_one({"email": data.email.lower()})
    if existing:
        raise HTTPException(400, "Email ya registrado")
    user_doc = {
        "id": str(uuid.uuid4()),
        "email": data.email.lower(),
        "password_hash": hash_password(data.password),
        "name": data.name,
        "role": data.role,
        "apartment_id": data.apartment_id,
        "created_at": now_iso(),
    }
    await db.users.insert_one(user_doc)
    user_doc.pop("password_hash")
    user_doc.pop("_id", None)
    return user_doc


# ---------------- Users (Admin) ----------------
@api.get("/users")
async def list_users(admin: dict = Depends(require_roles("admin"))):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return users


@api.delete("/users/{user_id}")
async def delete_user(user_id: str, admin: dict = Depends(require_roles("admin"))):
    if user_id == admin["id"]:
        raise HTTPException(400, "No puedes eliminar tu propio usuario")
    res = await db.users.delete_one({"id": user_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Usuario no encontrado")
    return {"ok": True}


# ---------------- Apartments ----------------
@api.get("/apartments")
async def list_apartments(user: dict = Depends(get_current_user)):
    apts = await db.apartments.find({}, {"_id": 0}).sort("number", 1).to_list(1000)
    return apts


@api.post("/apartments", response_model=Apartment)
async def create_apartment(data: ApartmentInput, admin: dict = Depends(require_roles("admin"))):
    apt = Apartment(**data.model_dump())
    await db.apartments.insert_one(apt.model_dump())
    return apt


@api.delete("/apartments/{apt_id}")
async def delete_apartment(apt_id: str, admin: dict = Depends(require_roles("admin"))):
    res = await db.apartments.delete_one({"id": apt_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Apartamento no encontrado")
    return {"ok": True}


# ---------------- Payments (Cartera) ----------------
@api.get("/payments")
async def list_payments(user: dict = Depends(get_current_user)):
    query = {}
    if user["role"] == "residente":
        query["apartment_id"] = user.get("apartment_id")
    payments = await db.payments.find(query, {"_id": 0}).sort("period", -1).to_list(1000)
    return payments


@api.post("/payments", response_model=Payment)
async def create_payment(data: PaymentInput, admin: dict = Depends(require_roles("admin"))):
    p = Payment(**data.model_dump())
    if p.status == "pagado":
        p.paid_at = now_iso()
    await db.payments.insert_one(p.model_dump())
    return p


@api.patch("/payments/{payment_id}/mark-paid")
async def mark_paid(payment_id: str, admin: dict = Depends(require_roles("admin"))):
    res = await db.payments.update_one(
        {"id": payment_id},
        {"$set": {"status": "pagado", "paid_at": now_iso()}},
    )
    if res.matched_count == 0:
        raise HTTPException(404, "Pago no encontrado")
    return {"ok": True}


# ---------------- Announcements ----------------
@api.get("/announcements")
async def list_announcements(user: dict = Depends(get_current_user)):
    anns = await db.announcements.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return anns


@api.post("/announcements", response_model=Announcement)
async def create_announcement(data: AnnouncementInput, admin: dict = Depends(require_roles("admin"))):
    a = Announcement(created_by=admin["name"], **data.model_dump())
    await db.announcements.insert_one(a.model_dump())
    return a


@api.delete("/announcements/{ann_id}")
async def delete_announcement(ann_id: str, admin: dict = Depends(require_roles("admin"))):
    await db.announcements.delete_one({"id": ann_id})
    return {"ok": True}


# ---------------- Visitors (Bitácora) ----------------
@api.get("/visitors")
async def list_visitors(user: dict = Depends(require_roles("admin", "portero"))):
    vs = await db.visitors.find({}, {"_id": 0}).sort("check_in", -1).to_list(500)
    return vs


@api.post("/visitors", response_model=Visitor)
async def create_visitor(data: VisitorInput, user: dict = Depends(require_roles("admin", "portero"))):
    v = Visitor(logged_by=user["name"], **data.model_dump())
    await db.visitors.insert_one(v.model_dump())
    return v


@api.patch("/visitors/{visitor_id}/checkout")
async def checkout_visitor(visitor_id: str, user: dict = Depends(require_roles("admin", "portero"))):
    res = await db.visitors.update_one(
        {"id": visitor_id},
        {"$set": {"check_out": now_iso()}},
    )
    if res.matched_count == 0:
        raise HTTPException(404, "Visitante no encontrado")
    return {"ok": True}


# ---------------- Packages (Paquetería) ----------------
@api.get("/packages")
async def list_packages(user: dict = Depends(get_current_user)):
    query = {}
    if user["role"] == "residente":
        query["apartment_id"] = user.get("apartment_id")
    packs = await db.packages.find(query, {"_id": 0}).sort("received_at", -1).to_list(500)
    return packs


@api.post("/packages", response_model=Package)
async def create_package(data: PackageInput, user: dict = Depends(require_roles("admin", "portero"))):
    p = Package(logged_by=user["name"], **data.model_dump())
    await db.packages.insert_one(p.model_dump())
    return p


@api.patch("/packages/{pkg_id}/deliver")
async def deliver_package(pkg_id: str, user: dict = Depends(require_roles("admin", "portero"))):
    res = await db.packages.update_one(
        {"id": pkg_id},
        {"$set": {"status": "entregado", "delivered_at": now_iso()}},
    )
    if res.matched_count == 0:
        raise HTTPException(404, "Paquete no encontrado")
    return {"ok": True}


# ---------------- Reservations ----------------
@api.get("/reservations")
async def list_reservations(user: dict = Depends(get_current_user)):
    query = {}
    if user["role"] == "residente":
        query["user_id"] = user["id"]
    rs = await db.reservations.find(query, {"_id": 0}).sort("date", -1).to_list(500)
    return rs


@api.get("/reservations/admin")
async def list_all_reservations_full(admin: dict = Depends(require_roles("admin"))):
    rs = await db.reservations.find({}, {"_id": 0}).sort("date", -1).to_list(2000)
    return rs


@api.get("/reservations/all")
async def list_all_reservations(user: dict = Depends(get_current_user)):
    """Lightweight view to check availability — returns area+date+time_slot only."""
    rs = await db.reservations.find(
        {"status": "confirmada"},
        {"_id": 0, "area": 1, "date": 1, "time_slot": 1},
    ).to_list(1000)
    return rs


@api.post("/reservations", response_model=Reservation)
async def create_reservation(data: ReservationInput, user: dict = Depends(require_roles("residente", "admin"))):
    # Conflict check
    conflict = await db.reservations.find_one({
        "area": data.area,
        "date": data.date,
        "time_slot": data.time_slot,
        "status": "confirmada",
    })
    if conflict:
        raise HTTPException(400, "Ese horario ya está reservado")
    r = Reservation(
        user_id=user["id"],
        apartment_id=user.get("apartment_id"),
        **data.model_dump(),
    )
    await db.reservations.insert_one(r.model_dump())
    return r


@api.patch("/reservations/{r_id}/cancel")
async def cancel_reservation(r_id: str, user: dict = Depends(get_current_user)):
    r = await db.reservations.find_one({"id": r_id}, {"_id": 0})
    if not r:
        raise HTTPException(404, "Reserva no encontrada")
    if user["role"] == "residente" and r["user_id"] != user["id"]:
        raise HTTPException(403, "No puedes cancelar reservas de otros")
    await db.reservations.update_one({"id": r_id}, {"$set": {"status": "cancelada"}})
    return {"ok": True}


# ---------------- Vehículos ----------------
@api.get("/vehicles")
async def list_vehicles(user: dict = Depends(get_current_user)):
    query = {}
    if user["role"] == "residente":
        query["apartment_id"] = user.get("apartment_id")
    vs = await db.vehicles.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return vs


@api.post("/vehicles", response_model=Vehicle)
async def create_vehicle(data: VehicleInput, user: dict = Depends(require_roles("admin", "residente"))):
    """Registra un vehículo. El portero no puede; el residente sólo para su apartamento."""
    if user["role"] == "residente" and data.apartment_id != user.get("apartment_id"):
        raise HTTPException(403, "Solo puedes registrar vehículos de tu apartamento")
    v = Vehicle(**data.model_dump())
    await db.vehicles.insert_one(v.model_dump())
    return v


@api.delete("/vehicles/{v_id}")
async def delete_vehicle(v_id: str, user: dict = Depends(get_current_user)):
    veh = await db.vehicles.find_one({"id": v_id}, {"_id": 0})
    if not veh:
        raise HTTPException(404, "Vehículo no encontrado")
    if user["role"] == "residente" and veh["apartment_id"] != user.get("apartment_id"):
        raise HTTPException(403, "No autorizado")
    await db.vehicles.delete_one({"id": v_id})
    return {"ok": True}


# ---------------- PQRS / Tickets ----------------
@api.get("/tickets")
async def list_tickets(user: dict = Depends(get_current_user)):
    query = {}
    if user["role"] == "residente":
        query["user_id"] = user["id"]
    ts = await db.tickets.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    return ts


@api.post("/tickets", response_model=Ticket)
async def create_ticket(data: TicketInput, user: dict = Depends(require_roles("residente", "admin"))):
    t = Ticket(
        user_id=user["id"],
        apartment_id=user.get("apartment_id"),
        **data.model_dump(),
    )
    await db.tickets.insert_one(t.model_dump())
    return t


@api.patch("/tickets/{t_id}")
async def update_ticket(t_id: str, data: TicketUpdate, admin: dict = Depends(require_roles("admin"))):
    upd = {k: v for k, v in data.model_dump().items() if v is not None}
    if not upd:
        raise HTTPException(400, "Nada que actualizar")
    upd["updated_at"] = now_iso()
    res = await db.tickets.update_one({"id": t_id}, {"$set": upd})
    if res.matched_count == 0:
        raise HTTPException(404, "Ticket no encontrado")
    return {"ok": True}


# ---------------- Pre-autorización de visitantes ----------------
@api.get("/visitor-auths")
async def list_visitor_auths(user: dict = Depends(get_current_user)):
    query = {}
    if user["role"] == "residente":
        query["resident_id"] = user["id"]
    rows = await db.visitor_auths.find(query, {"_id": 0}).sort("expected_date", -1).to_list(500)
    return rows


@api.post("/visitor-auths", response_model=VisitorAuth)
async def create_visitor_auth(data: VisitorAuthInput, user: dict = Depends(require_roles("residente", "admin"))):
    a = VisitorAuth(
        resident_id=user["id"],
        apartment_id=user.get("apartment_id"),
        **data.model_dump(),
    )
    await db.visitor_auths.insert_one(a.model_dump())
    return a


@api.patch("/visitor-auths/{a_id}/use")
async def use_visitor_auth(a_id: str, user: dict = Depends(require_roles("admin", "portero"))):
    res = await db.visitor_auths.update_one({"id": a_id}, {"$set": {"used": True}})
    if res.matched_count == 0:
        raise HTTPException(404, "Autorización no encontrada")
    return {"ok": True}


@api.delete("/visitor-auths/{a_id}")
async def delete_visitor_auth(a_id: str, user: dict = Depends(get_current_user)):
    row = await db.visitor_auths.find_one({"id": a_id}, {"_id": 0})
    if not row:
        raise HTTPException(404, "No encontrado")
    if user["role"] == "residente" and row["resident_id"] != user["id"]:
        raise HTTPException(403, "No autorizado")
    await db.visitor_auths.delete_one({"id": a_id})
    return {"ok": True}


# ---------------- Consejo Administrativo ----------------
@api.get("/council")
async def list_council(user: dict = Depends(get_current_user)):
    rows = await db.council_meetings.find({}, {"_id": 0}).sort("date", -1).to_list(500)
    return rows


@api.post("/council", response_model=CouncilMeeting)
async def create_council(data: CouncilMeetingInput, admin: dict = Depends(require_roles("admin"))):
    m = CouncilMeeting(created_by=admin["name"], **data.model_dump())
    await db.council_meetings.insert_one(m.model_dump())
    return m


@api.delete("/council/{m_id}")
async def delete_council(m_id: str, admin: dict = Depends(require_roles("admin"))):
    await db.council_meetings.delete_one({"id": m_id})
    return {"ok": True}


# ---------------- Dashboard Stats ----------------
@api.get("/dashboard/stats")
async def dashboard_stats(admin: dict = Depends(require_roles("admin"))):
    total_apts = await db.apartments.count_documents({})
    occupied = await db.apartments.count_documents({"status": "ocupado"})
    pending_pay = await db.payments.count_documents({"status": {"$in": ["pendiente", "vencido"]}})
    paid_pay = await db.payments.count_documents({"status": "pagado"})
    total_residents = await db.users.count_documents({"role": "residente"})
    open_visitors = await db.visitors.count_documents({"check_out": None})
    pending_packages = await db.packages.count_documents({"status": "recibido"})

    # Cartera total pendiente
    pending_cursor = db.payments.find({"status": {"$in": ["pendiente", "vencido"]}}, {"_id": 0, "amount": 1})
    total_pending_amount = 0.0
    async for p in pending_cursor:
        total_pending_amount += float(p.get("amount", 0))

    return {
        "total_apartments": total_apts,
        "occupied": occupied,
        "vacant": total_apts - occupied,
        "occupancy_rate": round((occupied / total_apts * 100) if total_apts else 0, 1),
        "total_residents": total_residents,
        "pending_payments": pending_pay,
        "paid_payments": paid_pay,
        "total_pending_amount": total_pending_amount,
        "open_visitors": open_visitors,
        "pending_packages": pending_packages,
    }


@api.get("/")
async def root():
    return {"ok": True, "service": "Propiedad Horizontal API"}


# ---------------- Seeding ----------------
# Sembrado de datos. Cada sub-función es idempotente: verifica si el dato ya
# existe antes de insertar para que sea seguro ejecutarse en cada arranque.

async def _seed_admin() -> None:
    """Crea el usuario admin desde ADMIN_EMAIL/ADMIN_PASSWORD del .env si no existe."""
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@conjunto.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    if await db.users.find_one({"email": admin_email}):
        return
    await db.users.insert_one({
        "id": str(uuid.uuid4()),
        "email": admin_email,
        "password_hash": hash_password(admin_password),
        "name": "Administrador General",
        "role": "admin",
        "apartment_id": None,
        "created_at": now_iso(),
    })


async def _seed_apartments() -> None:
    """Inserta 12 apartamentos (2 torres × 3 pisos × 2 unidades) si la colección está vacía."""
    if await db.apartments.count_documents({}) > 0:
        return
    apts = []
    for tower in ["A", "B"]:
        for floor in range(1, 4):
            for unit in [1, 2]:
                apt = Apartment(
                    number=f"{tower}{floor}0{unit}",
                    tower=f"Torre {tower}",
                    owner_name=f"Familia {tower}{floor}{unit}",
                    monthly_fee=250000 + (floor * 10000),
                )
                apts.append(apt.model_dump())
    await db.apartments.insert_many(apts)


async def _seed_demo_users() -> None:
    """Crea cuentas demo de portero y residente para facilitar las pruebas."""
    sample_apt = await db.apartments.find_one({}, {"_id": 0})
    if not await db.users.find_one({"email": "portero@conjunto.com"}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": "portero@conjunto.com",
            "password_hash": hash_password("portero123"),
            "name": "Carlos Portero",
            "role": "portero",
            "apartment_id": None,
            "created_at": now_iso(),
        })
    if not await db.users.find_one({"email": "residente@conjunto.com"}) and sample_apt:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": "residente@conjunto.com",
            "password_hash": hash_password("residente123"),
            "name": "María Residente",
            "role": "residente",
            "apartment_id": sample_apt["id"],
            "created_at": now_iso(),
        })


async def _seed_sample_payments() -> None:
    """Inserta una pareja de pagos por apto (uno pagado, uno pendiente) si no hay pagos."""
    if await db.payments.count_documents({}) > 0:
        return
    all_apts = await db.apartments.find({}, {"_id": 0}).to_list(1000)
    for apt in all_apts[:6]:
        for period, status in [("2026-01", "pagado"), ("2026-02", "pendiente")]:
            p = Payment(
                apartment_id=apt["id"],
                amount=apt["monthly_fee"],
                period=period,
                status=status,
            )
            if status == "pagado":
                p.paid_at = now_iso()
            await db.payments.insert_one(p.model_dump())


async def _seed_welcome_announcement() -> None:
    """Crea un anuncio de bienvenida si no existe ninguno."""
    if await db.announcements.count_documents({}) > 0:
        return
    a = Announcement(
        title="Bienvenidos al portal",
        body="Estamos estrenando nuestra plataforma. Cualquier novedad, escríbanos.",
        priority="info",
        created_by="Administrador General",
    )
    await db.announcements.insert_one(a.model_dump())


async def seed() -> None:
    """Orquesta el sembrado completo. Cada paso es idempotente."""
    await _seed_admin()
    await _seed_apartments()
    await _seed_demo_users()
    await _seed_sample_payments()
    await _seed_welcome_announcement()


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.apartments.create_index("number")
    await db.payments.create_index("apartment_id")
    await db.reservations.create_index([("area", 1), ("date", 1), ("time_slot", 1)])
    await db.vehicles.create_index("apartment_id")
    await db.tickets.create_index("user_id")
    await db.visitor_auths.create_index("resident_id")
    await db.council_meetings.create_index("date")
    await seed()
    logger.info("Seed listo")


@app.on_event("shutdown")
async def on_shutdown():
    client.close()


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
