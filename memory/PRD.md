# PRD – Propiedad Horizontal SaaS

## Original Problem Statement
Build a comprehensive SaaS platform for residential property management (propiedad horizontal) with:
1. Admin Dashboard – manage residents, track cartera, send anuncios, view occupancy metrics.
2. Security/Concierge Module – bitácora, paquetería, resident lookup.
3. Resident Portal – payment history, common-area reservations, notifications.
Modern, clean UI (Tailwind), responsive, role-based access (Admin, Porter, Resident).

## User Choices (2026-02-12)
- Backend: FastAPI + MongoDB (replacing Supabase)
- Auth: JWT custom (admin + Google left for future)
- UI Language: Spanish
- Payments: manual registration only
- Notifications: in-app only

## Architecture
- Backend: FastAPI single `server.py`, MongoDB (motor), JWT (HS256, 7-day), bcrypt
- Frontend: React 19, react-router 7, Zustand store (persisted), axios, recharts, sonner, @phosphor-icons/react
- Design: Organic & Earthy palette (Forest Green #2A4B3C, Terracotta #C27357, Off-white #FDFBF7), Cabinet Grotesk + Satoshi fonts

## User Personas
- **Admin** – property manager: full CRUD, dashboard, cartera, anuncios
- **Portero** – security/concierge: bitácora, paquetería, directorio
- **Residente** – owner/tenant: home, reservas, mis pagos

## Implemented (2026-02-12)
- JWT auth + role middleware + seeded users (admin / portero / residente)
- 12 sample apartments, sample payments, welcome announcement seeded on startup
- Admin dashboard: KPI cards, occupancy bar chart, cartera donut, recent announcements
- Admin Residentes: apartments + users CRUD modals
- Admin Cartera: create payments, mark-paid, totals
- Admin Anuncios: priority-tagged announcements with delete
- Portero Bitácora: register/check-out visitors
- Portero Paquetería: log packages, mark delivered (card grid)
- Portero Directorio: searchable apartment list
- Residente Home: balance card, packages count, announcements feed
- Residente Reservas: 3 areas (salón, BBQ, gym), slot picker with conflict prevention + cancel
- Residente Pagos: filtered to own apartment
- Backend tested: 17/17 pytest

## Backlog (P1)
- Visitor pre-authorization by resident
- Email/SMS notifications (Resend / Twilio)
- Payment gateway (Wompi / Stripe Co)
- Mobile bottom-tabs for residente
- Multi-conjunto (multi-tenancy)

## Backlog (P2)
- Maintenance request tickets
- Document repository (actas, reglamento)
- Resident chat / community forum
- Vehicle / parking management
