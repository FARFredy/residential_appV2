# Patio — UI Kit: App de residentes (móvil)

High-fidelity, interactive recreation of Patio's **resident-facing mobile app**, built on
the design system tokens (`../../colors_and_type.css`) and `app.css`. Rendered inside the
iOS 26 device frame (`ios-frame.jsx`).

> This is a **UI kit / prototype** — cosmetically faithful, with click-through flows and
> fake data. Not production code.

## Run it
Open `index.html`. The phone auto-scales to fit. Start at the login, tap **Ingresar**, then
use the bottom nav. Everything below is clickable.

## Flows covered
| Surface | What you can do |
|---|---|
| **Acceso** | Login screen → enters the app. |
| **Inicio** | Dark *estado de cuenta* hero, accesos rápidos (Reservar · Visita · PQR · Documentos), comunicado destacado, próximas reservas. |
| **Cuotas** | Summary + segmented Pendientes/Pagadas, cuota rows → **pago sheet** (método PSE/tarjeta → success). |
| **Reservas** | Zona-común tiles → **booking sheet** (día + franja → confirm). |
| **Avisos** | Comunicado list with unread dots → full **detail** view. |
| **Perfil** | Profile card + settings list (toggle, rows) + cerrar sesión. |
| **Sheets** | Registrar visita (genera pase/QR), Nuevo PQR (categoría + descripción), Documentos. |

## Files
| File | Role |
|---|---|
| `index.html` | Entry — loads React 18, Babel, Lucide, tokens, `app.css`, and the JSX below. |
| `app.css` | App-specific component styles (prefix `.pa-`), consumes design tokens. |
| `ios-frame.jsx` | Device bezel / status bar / home indicator (starter component). |
| `mobile-primitives.jsx` | `Icon` (Lucide wrapper), `Btn`, `Badge`, `Row`, `Sec`, `Sheet`, `money`, demo data `PATIO_DATA`. |
| `mobile-screens-core.jsx` | `Header`, `LoginScreen`, `HomeScreen`, `PerfilScreen`, `BottomNav`. |
| `mobile-screens-flows.jsx` | `CuotasScreen` + `PagoSheetContent`, `ReservasScreen` + `ReservaSheetContent`, `AvisosScreen`, and the visita / PQR / docs sheet contents. |
| `mobile-app.jsx` | App shell (nav + sheet state) and mount + viewport fit. |

## Conventions (reuse these)
- **Icons:** `<Icon name="receipt" size={20} />` — any Lucide name. Outline, ~2px stroke.
- **Money:** `money(450000)` → `$ 450.000` (es-CO).
- **Status:** `<Badge status="pagado" />` etc. — keys in `STATUS` (primitives).
- **Sheets:** drive via `openSheet(type, payload)` from the app shell; content components
  own their internal steps and call `onClose`.
- Each screen returns `<Header/>` + `<div className="pa-main pa-fade">…</div>`; the shell adds
  `<BottomNav/>`.

## Notes / caveats
- Animations never gate visibility (the entrance `pa-fade` only translates, never fades
  opacity) so paused/throttled render contexts still paint content.
- The QR in *Registrar visita* is a CSS placeholder, not a real code.
