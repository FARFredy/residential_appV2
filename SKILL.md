---
name: patio-design
description: Use this skill to generate well-branded interfaces and assets for Patio — a residential-community management platform (cuotas, residentes, reservas, PQR, portería, asambleas) — for production or throwaway prototypes/mocks. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping in Spanish (es-CO).
user-invocable: true
---

Read the `README.md` file within this skill, and explore the other available files.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and
create static HTML files for the user to view. If working on production code, you can copy
assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build
or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_
production code, depending on the need.

## Quick map
- `colors_and_type.css` — **canonical tokens** (color, type scale, spacing, radii, shadow,
  motion + `.t-*` type roles). Import this in everything.
- `README.md` — brand context, content fundamentals (Spanish, sentence case, tú, CO money),
  visual foundations, iconography (Lucide outline).
- `assets/` — brand marks (`patio-mark.svg`).
- `preview/` — specimen cards (color, type, spacing, components).
- `ui_kits/mobile/` — app móvil con **3 perfiles** (Residente, Portería, Admin) en un mismo
  login: cuotas/pagos, reservas (8 zonas), asambleas (quórum/votación), portería con QR y
  paquetería, PQR, comunicados. Tema (4 paletas + oscuro) en Perfil. Primitivos en
  `mobile-primitives.jsx`.
- `ui_kits/admin/` — panel web: dashboard, residentes, financiero/cartera, PQR, portería,
  asambleas (Ley 675) y consejo de administración. Switch de tema en el topbar.

## House rules (short)
- Deep pine green `#0F6B57` leads; terracotta `#D9633C` punctuates (one highlight per view).
- Warm "paper" neutrals, never cold grey; text is warm near-black, never pure black.
- Plus Jakarta Sans (display/body) + JetBrains Mono (numbers, tabular).
- Cards: white, radius 20–24px, 1px hairline **or** soft shadow — rarely both.
- Icons: Lucide, outline, ~2px stroke. No emoji inside product UI.
- Copy: Spanish (es-CO), sentence case, address the user as **tú**, money as `$ 450.000`.
- Motion: calm fades + small translates; never gate visibility on opacity animations.
