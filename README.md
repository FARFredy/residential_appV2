# Patio — Design System

**Patio** is a residential-community management platform (think *propiedad horizontal* /
HOA administration): one place for residents and administrators to handle cuotas
(dues), residents, parking, common-area bookings, assemblies, PQR (requests/complaints),
front-desk access, announcements and documents. The product voice and surface are in
**Spanish (es-CO / LatAm)**.

This repository is a **design system**: brand foundations (color, type, spacing,
elevation, motion), real visual assets (logo marks), preview specimens, and high-fidelity
**UI kits** (React/JSX recreations) for the product's core surfaces.

> **Brand note:** *Patio* (courtyard) is the name used throughout this system. It is an
> **original brand** created for this project — warm, communal, architectural — not a clone
> of any third party. See *Sources* below for what informed the direction.

---

## Sources & context

This system was built from the following materials provided by the user:

- **https://www.conjuntoapp.co/** — a real Colombian SaaS for administering residential
  complexes (cuotas, residentes, parqueaderos, asambleas, PQR, portería, comunicados,
  documentos; pricing by number of units; Ley 675 compliance). This established the
  **product domain and feature set**. Its brand theme color is a deep teal-green
  (`#0F5C4E`), which informed Patio's pine-green primary. *Patio does not copy ConjuntoApp's
  UI, copy, or branding — only the problem space and a kindred green were used as a
  starting point.*
- **https://anthonella.pro/** — provided as a reference. The page is JS-rendered and
  returned **no readable content** when fetched, so its visuals could not be inspected.
  ⚠️ **If this site's look-and-feel matters, please share a screenshot** and I'll fold it in.

No codebase, Figma, or slide decks were attached. Fonts and the icon set are **substitutions**
(documented below) — swap in licensed/official assets when available.

---

## Products / surfaces

The reference product spans several audiences. This system covers them across two apps:

1. **App móvil — 3 perfiles en un mismo login** (`ui_kits/mobile/`):
   - **Residente** — estado de cuenta y cuotas, pagos, reservas de zonas comunes (salón, BBQ,
     piscina, gimnasio, teatrino, cancha, sauna, coworking), **asambleas** (convocatoria,
     quórum por coeficiente, votación), **portería** (pases con QR, paquetería), PQR,
     comunicados, perfil.
   - **Portería (vigilante)** — turno, KPIs del día, **escanear pase QR**, registrar
     ingreso/paquete, **minuta/bitácora** con sello de tiempo.
   - **Administrador** — dashboard, cartera/morosos con recordatorios, PQR, residentes,
     publicar comunicados, resumen de asamblea.
2. **Panel de administración (web)** (`ui_kits/admin/`) — dashboard, residentes,
   financiero/cartera, PQR, **portería** (movimientos en tiempo real), **asambleas**
   (quórum + votaciones, Ley 675), **consejo de administración** (miembros, tareas, actas).

**Apariencia:** ambas apps permiten al usuario elegir entre **4 paletas** (Pino · Océano ·
Vino · Bronce) y **modo claro/oscuro**, con persistencia. Ver *Visual foundations › Color*.

---

## Content fundamentals — how Patio writes

**Language:** Spanish (LatAm / Colombia). Clear, plain, reassuring. The product replaces
chaos (WhatsApp groups, Excel, paper) with calm and transparency — the copy should *feel*
that way.

- **Tone:** Direct, human, confident. Never corporate-stiff, never cutesy. We're a trusted
  neighbor, not a bank and not a startup mascot.
- **Person:** Address the user as **tú** (informal-but-respectful), the standard for modern
  LatAm consumer apps. Refer to the product as *Patio* or "nosotros" sparingly.
- **Casing:** **Sentence case** everywhere — titles, buttons, labels. Never Title Case, never
  ALL-CAPS except the micro/eyebrow label style (tracked, 11px) used for section kickers.
- **Numbers & money:** Colombian peso formatting — `$ 450.000` (thousands with `.`),
  always with the `$` and a space. Use tabular figures (mono) so columns align.
- **Dates:** `15 mar`, `15 mar 2026`, or relative (`hace 2 días`, `vence en 3 días`).
- **Buttons:** Verb-first, short. *Pagar cuota · Solicitar demo · Reservar · Registrar visita
  · Ver detalle.* Avoid "Click aquí" / "Enviar" when a specific verb exists.
- **Status words:** Consistent vocabulary — **Al día / Pagado** (green), **Pendiente / Por
  vencer** (amber), **Vencido / Moroso** (red), **Abierto / En proceso / Resuelto** (PQR).
- **Empty states:** Encouraging, never blaming. *"Todo en orden — no tienes cuotas
  pendientes."* / *"Aún no hay comunicados. Cuando la administración publique algo, lo verás
  aquí."*
- **Emoji:** Used **sparingly** and only in marketing/announcement contexts (the reference
  marketing site uses 🇨🇴 / category emoji). **Not** used inside the product UI — there we
  rely on the icon set. Flags/national pride emoji are acceptable in marketing copy only.

**Example microcopy**
- Hero: *"Administra tu comunidad sin caos, sin Excel, sin grupos de WhatsApp."*
- Empty cartera: *"Sin pendientes. Tu unidad está al día. 🎉"* (marketing-adjacent screens only)
- Confirmation: *"Listo. Tu pago de la cuota de marzo quedó registrado."*

---

## Visual foundations

**Overall vibe:** *patio mediterráneo / casa de comunidad* — warm, calm, architectural,
trustworthy. Deep evergreen + terracotta on warm paper. Premium but unpretentious. Lots of
air. The opposite of a noisy admin dashboard.

### Color
- **Theming:** ships **4 palettes** — *Pino* (verde, default), *Océano* (azul), *Vino*
  (burgundy), *Bronce* — and **light + dark** modes. Set `data-palette="…"` /
  `data-theme="dark"` on `<html>`. Brand soft-tints use `color-mix()` so they auto-adapt to
  palette + surface; status colors stay fixed (semantic). `--green`/`--clay` are aliases of
  `--primary`/`--accent`, so every component re-skins for free.
- **Neutrals are warm "paper,"** not cold grey. App background `--paper #FAF8F3`; cards are
  pure white `--surface`; inputs/fills step down through `--surface-2/3`. Text is a warm
  near-black `--ink #1A1B18`, never pure `#000`.
- **Primary is deep pine green `--green #0F6B57`** — used for primary actions, active nav,
  brand. Hover/press deepens to `--green-strong`. Tints (`--green-soft/softer`) back badges,
  selected rows, chart fills.
- **Accent is terracotta `--clay #D9633C`** — the courtyard-tile warmth. Used for a single
  highlight per view (a featured CTA, a notification dot, an accent illustration), never as
  a second primary. Restraint is the rule: green leads, clay punctuates.
- **Dark surfaces** (`--card-ink #0C2620`) are a near-black green, used for the hero
  "balance/estado" card and occasional feature panels — gives depth without going cold.
- **Status colors** map to product vocabulary: green = al día/pagado, red `--expense` =
  vencido/moroso, amber `--warning` = por vencer, blue `--info` = informativo. Each has a
  soft tint for backgrounds.

### Typography
- **Plus Jakarta Sans** for everything display→caption (geometric-humanist, modern, friendly
  yet precise). Weights 400–800; headings use 700/800 with negative tracking.
- **JetBrains Mono** for numerics — amounts, dues, IDs, dates in tables — set with tabular
  figures so money columns align. (Plus Jakarta also has `tabular-nums` for inline balances.)
- Sentence case, generous line-height on body (1.5), tight on display (1.05). The
  `.t-*` classes in `colors_and_type.css` are the canonical roles.

### Spacing & layout
- **4px base grid.** Tokens `--sp-1…16`. Screen gutters: 20–24px on mobile, 24–32px on web.
- Generous vertical rhythm; sections breathe. Content max-width on web ~1200px; admin tables
  full-width within a 240px-sidebar shell.
- Lay out groups with **flex/grid + `gap`**, never margin-stacked inline siblings.

### Cards, borders & elevation
- **Cards:** white, radius `--r-xl (24px)` for primary cards / `--r-lg (20px)` for list rows
  and tiles, **1px `--hairline` border OR a soft shadow — rarely both.** Default to a hairline
  border on paper; reserve shadow (`--shadow-md`) for floating/elevated things (sheets,
  menus, the hero card).
- **Shadows are soft, warm, low-contrast** (rgba of ink, large blur, small/no spread). Three
  steps: `--shadow-sm/md/lg`, plus `--shadow-card-ink` for the dark hero.
- **Radii:** pills (`--r-pill`) for chips, tags, segmented controls and the primary mobile
  CTA; 14–16px for standard buttons; 24px for cards; 32px for bottom sheets.
- **Inputs:** `--surface-2` fill, 1px hairline, radius `--r-md`; focus = `--green` border +
  `--ring` (4px green-soft halo). No heavy inner shadows.

### Backgrounds & texture
- Predominantly **flat warm paper** — no busy gradients. Allowed: a very subtle vertical
  paper-tint, the dark hero card may carry a faint radial green glow. **Avoid** bluish-purple
  gradients and noisy mesh.
- Imagery (community photos, avatars) is **warm-toned**, natural light, real people/places —
  rounded corners (`--r-lg`), never hard rectangles edge-to-edge except full-bleed heroes.

### Motion
- **Calm and quick.** `--dur-base 220ms` with `--ease-out` for most enter/leave; `--dur-fast`
  for hovers/taps. Sheets slide up with `--ease-soft`. **No bounce, no spring overshoot, no
  parallax.** Fades + small (4–8px) translate are the house style.

### Hover / press states
- **Hover (web):** primary buttons darken green→`--green-strong`; ghost/secondary get a
  `--surface-2` fill; rows get `--green-softer` tint. Subtle, never a color jump.
- **Press (mobile & web):** slight scale-down (`scale(0.98)`) + deepen color. Hit targets
  ≥ 44px. Active nav item = green icon + label + green-soft pill behind icon.
- **Focus:** always visible — `--ring` halo for keyboard users.

### Transparency & blur
- Used purposefully: the mobile **bottom nav** and sticky headers use a translucent
  paper background with `backdrop-filter: blur(12px)` so content scrolls under. Modal
  scrims are `rgba(12,38,32,0.4)`. Otherwise surfaces are opaque.

---

## Iconography

See **`assets/`** for brand marks. For UI icons the system uses **Lucide**
(https://lucide.dev) — a clean, consistent **outline** set, ~1.75–2px stroke, rounded
joins/caps. It pairs naturally with Plus Jakarta Sans' geometry.

- **Style:** outline (stroke), not filled. Active/selected states may use the same icon at
  the green tint rather than swapping to a filled variant.
- **Size:** 20px inline, 24px in nav/toolbars, 18px in dense tables. Stroke scales with size.
- **Delivery:** loaded from the Lucide CDN (`lucide@latest`) in the UI kits — no icon font is
  bundled. Each kit calls `lucide.createIcons()` after render.
- **Common glyphs:** `home, wallet, receipt, calendar-check, car, megaphone, message-square-
  warning (PQR), shield-check (portería/accesos), users, file-text, bell, settings,
  chevron-right, plus, check-circle-2, clock, alert-triangle`.
- **Emoji as icons:** not used inside the product UI. Unicode symbols are not used as icons.
  Marketing surfaces may use category/flag emoji sparingly (see Content fundamentals).

> ⚠️ **Substitution flag:** Lucide is a chosen standard for this from-scratch system, not an
> extracted asset. If you adopt a different icon set, keep stroke outline + rounded caps to
> preserve the feel.

---

## Index — what's in this system

| Path | What |
|------|------|
| `README.md` | This file — context, content & visual foundations, iconography, index. |
| `colors_and_type.css` | **Canonical tokens.** CSS vars for color, type scale, spacing, radii, shadow, motion + `.t-*` type-role classes. Import this everywhere. |
| `SKILL.md` | Agent-Skill manifest so this folder works as a Claude Skill. |
| `assets/` | Brand marks (`patio-mark.svg` and lockups). |
| `preview/` | Specimen cards for the Design System tab (color, type, spacing, components). |
| `ui_kits/mobile/` | **App de residentes** — `index.html` (interactive prototype) + JSX components + README. |
| `ui_kits/admin/` | **Panel de administración** — `index.html` (interactive prototype) + JSX components + README. |

### Font substitution
Patio specifies **Plus Jakarta Sans** (display/body) and **JetBrains Mono** (numerics),
loaded from Google Fonts. These are the *intended* faces, chosen for this from-scratch brand.
If you have licensed brand fonts, drop them in `fonts/` and update `colors_and_type.css`.
