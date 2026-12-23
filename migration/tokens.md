# The style set

The settled set for the DragonPass Client Portal prototype. **Generated from
[`tokens.json`](tokens.json)** — that file is the source, this one is for reading.
Decisions and their reasoning are in [`decisions.md`](../decisions.md), D6–D16.

Every value is a reference into [`primitives.json`](primitives.json). Nothing here
is a free-standing colour.

---

## Palette

Ten groups. Eight are Tailwind v4 value for value; **Emerald is Tailwind v3**, added
for the brand accent (D12). `base` holds white and black (D15).

**Base** — `white` #ffffff · `black` #000000

**Navy** — `50` #f2f8fa · `100` #e6f0f5 · `200` #cde1eb · `300` #9bc5d9 · `400` #65a6c4 · `500` #3389ad · `600` #1a6e93 · `700` #0e5475 · `800` #0d3c55 · `900` #0b293b · `950` #0a2333

**Slate** — `50` #f8fafc · `100` #f1f5f9 · `200` #e2e8f0 · `300` #cad5e2 · `400` #90a1b9 · `500` #62748e · `600` #45556c · `700` #314158 · `800` #1d293d · `900` #0f172b · `950` #020618

**Emerald** — `50` #ecfdf5 · `100` #d1fae5 · `200` #a7f3d0 · `300` #6ee7b7 · `400` #34d399 · `500` #10b981 · `600` #059669 · `700` #047857 · `800` #065f46 · `900` #064e3b · `950` #022c22

**Teal** — `50` #f0fdfa · `100` #cbfbf1 · `200` #96f7e4 · `300` #46ecd5 · `400` #00d5be · `500` #00bba7 · `600` #009689 · `700` #00786f · `800` #005f5a · `900` #0b4f4a · `950` #022f2e

**Green** — `50` #f0fdf4 · `100` #dcfce7 · `200` #b9f8cf · `300` #7bf1a8 · `400` #05df72 · `500` #00c951 · `600` #00a63e · `700` #008236 · `800` #016630 · `900` #0d542b · `950` #032e15

**Amber** — `50` #fffbeb · `100` #fef3c6 · `200` #fee685 · `300` #ffd230 · `400` #ffba00 · `500` #fd9a00 · `600` #e17100 · `700` #bb4d00 · `800` #973c00 · `900` #7b3306 · `950` #461901

**Red** — `50` #fef2f2 · `100` #ffe2e2 · `200` #ffc9c9 · `300` #ffa2a2 · `400` #ff6467 · `500` #fb2c36 · `600` #e7000b · `700` #c10007 · `800` #9f0712 · `900` #82181a · `950` #460809

**Blue** — `50` #eff6ff · `100` #dbeafe · `200` #bedbff · `300` #8ec5ff · `400` #51a2ff · `500` #2b7fff · `600` #155dfc · `700` #1447e6 · `800` #193cb8 · `900` #1c398e · `950` #162456

**Violet** — `50` #f5f3ff · `100` #ede9fe · `200` #ddd6ff · `300` #c4b4ff · `400` #a684ff · `500` #8e51ff · `600` #7f22fe · `700` #7008e7 · `800` #5d0ec0 · `900` #4d179a · `950` #2f0d68

---

## Colour tokens

### Text

| Token | Primitive | Value | What it is |
|---|---|---|---|
| `text.primary` | `navy-950` | `#0a2333` | h1, h2, h3, section headings, body text and table cells |
| `text.secondary` | `slate-700` | `#314158` | the neutral badge's text |
| `text.secondary` | `slate-600` | `#45556c` | secondary text |
| `text.tertiary` | `slate-500` | `#62748e` | supporting text, captions, meta - anything meant to be read |
| `text.disabled` | `slate-400` | `#90a1b9` | placeholders and disabled only - does not meet AA, by design |
| `text.inverse` | `base-white` | `#ffffff` | text and a glyph on a dark fill: the primary button, a tooltip, the chosen day (D189) |

### Surfaces

| Token | Primitive | Value | What it is |
|---|---|---|---|
| `surface.white` | `base-white` | `#ffffff` | cards, modals, the nav rail - 265 uses, the second most-used colour in the prototype |
| `surface.page` | `slate-50` | `#f8fafc` | the page background |
| `surface.hover` | `slate-50` | `#f8fafc` | hover on table rows, menu rows, clickable cards - same value as page for now, separate token so they can part later |
| `surface.subtle` | `slate-100` | `#f1f5f9` | the selected nav item, the selected segment in a toggle |

### Lines

| Token | Primitive | Value | What it is |
|---|---|---|---|
| `border.default` | `slate-200` | `#e2e8f0` | cards, dividers, table rows - everything static |
| `border.dark` | `slate-300` | `#cad5e2` | fields, selects, dropdown triggers, outline buttons - everything interactive |

### Primary

| Token | Primitive | Value | What it is |
|---|---|---|---|
| `primary.base` | `navy-950` | `#0a2333` |  |
| `primary.hover` | `navy-900` | `#0b293b` |  |
| `primary.active` | `navy-800` | `#0d3c55` | lighter than the resting navy - the button lightens on press, per D9 |

### Brand

| Token | Primitive | Value | What it is |
|---|---|---|---|
| `brand.accent` | `emerald-400` | `#34d399` | the online dot in the rail, the toast success icon, benefit status |

### Icons

| Token | Primitive | Value | What it is |
|---|---|---|---|
| `icon.default` | `slate-600` | `#45556c` | icon-buttons, chevrons, any neutral icon standing alone |
| `icon.muted` | `slate-500` | `#62748e` | an icon beside muted text |

### Status

| Status | Background | Border | Text | Also |
|---|---|---|---|---|
| **success** | `green-100` #dcfce7 | `green-200` #b9f8cf | `green-800` #016630 | — |
| **warning** | `amber-100` #fef3c6 | `amber-200` #fee685 | `amber-800` #973c00 | — |
| **error** | `red-50` #fef2f2 | `red-200` #ffc9c9 | `red-800` #9f0712 | action `red-700` #c10007 · badge bg `red-100` #ffe2e2 |
| **info** | `blue-50` #eff6ff | `blue-200` #bedbff | `blue-700` #1447e6 | — |

### Badges

| Badge | Background | Text |
|---|---|---|
| CONFIRMED | `green-100` #dcfce7 | `green-800` #016630 |
| ENTITLEMENT | `emerald-100` #d1fae5 | `navy-950` #0a2333 |
| DISCOUNT | `teal-100` #cbfbf1 | `teal-900` #0b4f4a |
| PENDING | `amber-100` #fef3c6 | `amber-800` #973c00 |
| CANCELLED | `red-100` #ffe2e2 | `red-800` #9f0712 |
| AVAILABLE | `slate-100` #f1f5f9 | `slate-700` #314158 |

### Commercial

| Token | Primitive | Value | What it is |
|---|---|---|---|
| `commercial.pro_bg` | `violet-100` | `#ede9fe` |  |
| `commercial.pro_text` | `violet-800` | `#5d0ec0` |  |

---

## Type

Seven steps. Cabin throughout.

| Role | Size | Weight | What it is |
|---|---|---|---|
| `badge` | **10px** | 700 | status badges, the PRO and trial marks, uppercase overlines |
| `caption` | **12px** | 400 | captions, meta, supporting text, table column headers |
| `body` | **14px** | 400 | body text, table cells, control text |
| `label` | **14px** | 500 | the label above a field - same size as body, told apart by weight |
| `section` | **16px** | 700 | section headings |
| `h3` | **20px** | 700 | modal and dialog titles |
| `h2` | **24px** | 700 | page titles |
| `h1` | **28px** | 700 | large figures |

## Controls

- **height** — `40px` — buttons, fields, selects, dropdown triggers
- **radius** — `8px` — unchanged from the prototype

A button and the field beside it are always the same height.

## Spacing

The 4px scale, unchanged. Matches the product's `--space-*` exactly.

`0` · `2px` · `4px` · `8px` · `12px` · `16px` · `20px` · `24px` · `32px` · `40px` · `48px` · `64px`

## Radii

| Token | Value | What it is |
|---|---|---|
| `sm` | **4px** | small marks |
| `md` | **6px** | nav item, borderless icon button |
| `lg` | **8px** | controls - buttons, fields, dropdowns |
| `xl` | **12px** | cards, table frame, modals |
| `full` | **9999px** | status badges, pills, avatars |

## Effects

Four shadow levels plus a scrim, all alpha over `base-black`.
Measured in the running prototype — single-layer, because `theme.css` overrides
Tailwind's two-layer defaults.

| Token | Value | Uses | What it is |
|---|---|---|---|
| `shadow_subtle` | `0 1px 2px 0 rgba(0,0,0,0.05)` | 10 | sits on the surface rather than above it: the slider handle, the chart tooltip |
| `shadow_raised` | `0 4px 6px -1px rgba(0,0,0,0.1)` | 9 | lifted a little: popovers, hover cards, the sheet |
| `shadow_overlay` | `0 10px 15px -3px rgba(0,0,0,0.1)` | 34 | floating over the page: menus, toasts, the rail, the Dev Docs launcher |
| `shadow_panel` | `0 20px 25px -5px rgba(0,0,0,0.1)` | 9 | modals, dialogs and drawers |
| `scrim` | `rgba(0,0,0,0.5)` | — | the backdrop behind a modal or drawer — bg-black/50 in the prototype, rgba(0,0,0,.5) in the product, already identical |

---

## Deferred on purpose

- **charts** — CHART_COLORS is untouched. Three of its nine are emerald-200/300/800 exactly, so the family is in the palette when this comes back.
- **dashboard builder** — Out of scope for the colour analysis, including the widget drop-zone fill.
- **badges in tables** — Yana: the ENTITLEMENT / DISCOUNT badges on Orders and the role badges on Settings - Team should be plain text. Structural, not a theme change - Stage 3 or later.
