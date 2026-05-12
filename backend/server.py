from dotenv import load_dotenv
from pathlib import Path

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
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    try:
        return bcrypt.checkpw(p.encode(), h.encode())
    except Exception:
        return False


def create_token(user_id: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


async def get_current_user(creds: HTTPAuthorizationCredentials = Depends(security)) -> dict:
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
    area: Literal["salon_social", "bbq", "gimnasio"]
    date: str  # YYYY-MM-DD
    time_slot: str  # "10:00-12:00"
    status: Literal["confirmada", "cancelada"] = "confirmada"
    created_at: str = Field(default_factory=now_iso)


class ReservationInput(BaseModel):
    area: Literal["salon_social", "bbq", "gimnasio"]
    date: str
    time_slot: str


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
async def seed():
    # Admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@conjunto.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing_admin = await db.users.find_one({"email": admin_email})
    if not existing_admin:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Administrador General",
            "role": "admin",
            "apartment_id": None,
            "created_at": now_iso(),
        })

    # Seed sample apartments if none
    apt_count = await db.apartments.count_documents({})
    if apt_count == 0:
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

    # Seed sample portero & resident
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

    # Sample payments
    if await db.payments.count_documents({}) == 0:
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

    # Sample announcement
    if await db.announcements.count_documents({}) == 0:
        a = Announcement(
            title="Bienvenidos al portal",
            body="Estamos estrenando nuestra plataforma. Cualquier novedad, escríbanos.",
            priority="info",
            created_by="Administrador General",
        )
        await db.announcements.insert_one(a.model_dump())


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.apartments.create_index("number")
    await db.payments.create_index("apartment_id")
    await db.reservations.create_index([("area", 1), ("date", 1), ("time_slot", 1)])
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
