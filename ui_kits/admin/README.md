# Patio — UI Kit: Panel de administración (web)

High-fidelity, interactive recreation of Patio's **administrator web panel**, built on the
design system tokens (`../../colors_and_type.css`) and `admin.css`. Rendered inside a Chrome
browser-window frame (`browser-window.jsx`).

> UI kit / prototype — cosmetically faithful, click-through, fake data. Not production code.

## Run it
Open `index.html`. The window auto-scales to fit. Use the left sidebar to switch sections.

## Views
| Section | What it shows |
|---|---|
| **Inicio** | KPI row (unidades, recaudo, cartera vencida, PQR), recaudo bar chart, actividad reciente feed, últimos movimientos table. |
| **Residentes** | Filterable table (Todos / Al día / En mora) with residente, teléfono, coeficiente, estado. |
| **Financiero** | Recaudo / cartera / meta KPIs + cartera-vencida table with "Recordar" actions. |
| **PQR** | Three-column board (Abiertos / En proceso / Resueltos) of ticket cards. |
| **Portería · Asambleas · Comunicados** | Intentional placeholder views (sample only). |

## Files
| File | Role |
|---|---|
| `index.html` | Entry — loads React 18, Babel, Lucide, tokens, `admin.css`, JSX below. |
| `admin.css` | Admin component styles (prefix `.ad-`). |
| `browser-window.jsx` | Chrome window chrome (starter component). |
| `admin-data.jsx` | `Icon`, `Badge`, `money`, and `ADMIN` demo data. |
| `admin-shell.jsx` | `Sidebar` (deep-green) + `Topbar`. |
| `admin-views.jsx` | `Dashboard`, `Residentes`, `Financiero`, `PQR`, `Placeholder`, `PageHead`. |
| `admin-app.jsx` | View-switch shell + mount + viewport fit. |

## Conventions
- **Sidebar** is deep green (`--card-ink`); active item = solid `--green`. Content is warm
  paper with white panels (1px `--hairline`).
- **Tables:** `.ad-table` — uppercase micro headers, mono tabular numbers, hover tint.
- **KPIs:** `.ad-kpi` with toned icon chips (green/clay/amber/info).
- **Status:** `<Badge status="moroso" />` etc. (keys in `ADBADGE`).
