# PRD – Propiedad Horizontal SaaS

## Problema original
Plataforma SaaS para administración de propiedad horizontal con 3 portales (Admin, Portero, Residente). UI en español, FastAPI+MongoDB, JWT, pagos manuales, notificaciones in-app.

## Personas
- **Admin** – administrador del conjunto: gobernanza, cartera, comunicaciones, gestión integral.
- **Portero** – seguridad/conserjería: ingreso de visitantes, paquetería, directorio.
- **Residente** – propietario/inquilino: portal personal, reservas, pagos, PQRS.

## Arquitectura
- **Backend** FastAPI mono `server.py` (~860 LoC) + Motor + JWT HS256 7d + bcrypt
- **Frontend** React 19 + React-Router 7 + Zustand persistido + Phosphor Icons + Sonner + Recharts
- **Diseño** Paleta Organic & Earthy (Forest Green #2A4B3C, Terracotta #C27357, Off-white #FDFBF7) con tipografía Cabinet Grotesk + Satoshi

## Sprint 1 – MVP (2026-02-12)
- Auth JWT con roles (admin/portero/residente) + seed automático
- Admin: Dashboard KPIs+gráficos, Residentes/Apartamentos CRUD, Cartera (registrar/marcar pagado), Anuncios con prioridad
- Portero: Bitácora visitantes (check-in/out), Paquetería (registro/entrega), Directorio
- Residente: Home con saldo+anuncios, Reservas con prevención de conflictos, Mis pagos
- **Testing**: 17/17 backend ✅

## Sprint 2 – Complemento funcional (2026-02-12)
- **Vehículos** (5 tipos: automóvil, moto, bici eléctrica, scooter, bici tradicional). Vista admin y residente con placa/marca/color/parqueadero
- **PQRS / Tickets** (categorías: mantenimiento, queja, sugerencia, petición; estados abierto→en_proceso→resuelto; admin responde)
- **Pre-autorización de visitantes** (residente registra esperados; portero marca como usado al ingreso)
- **Consejo Administrativo** (admin registra reuniones con agenda/asistentes/acta/decisiones)
- **Áreas comunes expandidas** (Salón Social, BBQ, Gimnasio, Piscina, Teatrino, Coworking, Cargador VE)
- **Vista admin de todas las reservaciones** con filtro por área
- Documentación en docstrings + comentarios en backend
- Hardening: `POST /vehicles` restringido a admin+residente; índices Mongo en colecciones nuevas
- **Testing**: 18/18 backend ✅ + frontend 100% ✅

## Backlog próximos sprints
**P1**
- Encuestas / votaciones del consejo (Sí/No y opciones múltiples)
- PDF estado de cuenta del residente (jspdf o backend reportlab)
- Bottom-tab navigation móvil para residente + badge de anuncios sin leer
- Pasarela de pago (Wompi/Stripe Colombia)
- Notificaciones email/SMS (Resend/Twilio)

**P2**
- Multi-conjunto (multi-tenancy)
- Repositorio de documentos (actas históricas, reglamento, manuales)
- Chat / foro comunitario
- Refactor `server.py` en routers separados (auth, apartments, payments, etc.)
- Rate-limiting + lockout en `/auth/login`
- Migrar token a httpOnly cookies + CSRF (endurecimiento de seguridad)

## Credenciales demo
Ver `/app/memory/test_credentials.md`. Todos los seeds están en la función `seed()` de `server.py`.
