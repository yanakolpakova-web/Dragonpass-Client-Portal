# Style inventory — what the prototype's visual language actually is

**This file is the survey: what is in the code today.** What it should collapse
to, with every value mapped and the screens it would change, is in
[`archive/first-proposal.md`](archive/first-proposal.md) — that is the one to rule on.

Measured on 9 Dec 2026 from the current working tree (branch `yana`, uncommitted
changes included), by counting occurrences across the 130 app source files —
`src/app/**/*.{ts,tsx}` excluding `src/app/components/ui/` (the unused shadcn
primitives) and `DASHBOARD_BUILDER_DOCUMENTATION.tsx`.

---

## The one thing to know first

**There is no token layer today. Every value is written into a Tailwind class.**

- `var(--…)` references in app code: **0**
- Tailwind semantic colour classes (`text-text-primary`, `bg-brand-accent`, …): **0**
- Inline `font-['Cabin',sans-serif]`: **646**
- Inline hex colours: ~1,900

`src/styles/theme.css` defines around 150 CSS variables and maps them into a
`@theme inline` block. App code uses none of them. They exist for the shadcn
primitives in `src/app/components/ui/`, and only 3 of those 44 primitives are
imported anywhere.

**What this means for the migration:** there is nothing to translate token-by-token.
The theme has to be derived from the inline values — which is exactly what this
file is for — and once it exists, every hardcoded value is replaced. The upside is
that `theme.css` can be deleted outright rather than carefully unpicked.

## Two files that look like a source of truth and are not

- **`src/styles/theme.css`** — 150 CSS variables, referenced by app code zero times
  (see above). It also carries a full `.dark` block; the prototype has no dark mode.
- **`guidelines/design-system-schema.txt`** — 702 lines of JSON named
  *"Concierge Agent Dashboard Design System"*. Its type scale is 12/14/16/18/20/24/30/36,
  which is not the prototype's scale (13/12/11/14/15/22). It is from another product
  or an earlier draft. **Question: can this file be ignored?** `guidelines/Guidelines.md`
  is the unfilled Figma Make template.

Neither was used as a source for anything below. Every value here was counted in the
component code.

---

## Font

| | |
|---|---|
| Family | `Cabin` — Google Fonts, imported in `src/styles/fonts.css` |
| Weights loaded | 400, 500, 600, 700, 400 italic |
| How it is applied | `font-['Cabin',sans-serif]` repeated inline, 646 times |
| Fallback | `sans-serif` |

→ Ant: one `token.fontFamily`. The 646 inline declarations all disappear.

## Type scale

Only arbitrary pixel sizes are used. Tailwind's named sizes (`text-sm`, `text-lg`…)
appear **zero** times, so the scale is unambiguous.

| Size | Uses | Role (from CLAUDE.md) |
|---|---|---|
| 13px | 334 | body, table cell, control text |
| 12px | 213 | supporting / label |
| 11px | 115 | caption / meta, table header |
| 14px | 93 | card heading, menu row |
| 15px | 69 | section heading |
| 22px | 35 | page title |
| 18px | 25 | empty-state heading |
| 10px | 22 | status badge |
| 16px | 18 | — not named in CLAUDE.md |
| 28px | 9 | empty-state icon, large figure |
| 32px | 1 | one-off |
| 9px | 1 | one-off |

→ Ant: `fontSize: 13`, `fontSizeSM: 12`, `fontSizeLG: 14`, headings 22 / 18 / 15 / 14 / 13.
The 10px badge size cannot be set by a `Tag` token in Ant 6 (see decisions, D1) — it goes in overrides.
**Questions:** 16px (18 uses) and the two one-offs (32px, 9px) have no named role.

## Font weights

| Weight | Uses |
|---|---|
| `font-semibold` (600) | 177 |
| `font-bold` (700) | 177 |
| `font-medium` (500) | 138 |
| `font-normal` (400) | 11 |

→ Ant: `fontWeightStrong: 700`; 600 and 500 are set per component.

## Radii

| Class | Pixels | Uses | Where |
|---|---|---|---|
| `rounded-lg` | 8 | 201 | controls: buttons, fields, dropdowns |
| `rounded-xl` | 12 | 123 | cards, table frame, modals |
| `rounded-full` | 9999 | 68 | status badges, pills, avatars |
| `rounded-md` | 6 | 40 | nav items, borderless icon buttons |
| `rounded` | 4 | 31 | small marks |

→ Ant: `borderRadius: 8`, `borderRadiusLG: 12`, `borderRadiusSM: 6`, `borderRadiusXS: 4`.
Ant's own defaults are 6 / 8 / 4 / 2, so all four need setting.

## Control heights

| Class | Pixels | Uses | Role |
|---|---|---|---|
| `h-9` | 36 | 117 | every control — buttons, fields, dropdowns, pagers |
| `h-10` | 40 | 33 | nav rail items |
| `h-8` | 32 | 28 | pills |
| `h-[52px]` | 52 | — | the account block at the bottom of the rail |

→ Ant: `controlHeight: 36` (Ant's default is 32), `controlHeightSM: 32`,
`Menu.itemHeight: 40`.

## Spacing

Tailwind's 4px scale throughout — no arbitrary pixel gaps or paddings at all.

Gaps: `gap-2` (8px) 117 · `gap-3` (12) 108 · `gap-4` (16) 74 · `gap-1.5` (6) 45 ·
`gap-1` (4) 36 · `gap-6` (24) 13 · `gap-2.5` (10) 13

Horizontal padding: `px-4` (16) 114 · `px-3` (12) 90 · `px-6` (24) 85 · `px-2` (8) 28 ·
`px-5` (20) 18 · `px-8` (32) 16

Vertical padding: `py-2` (8) 40 · `py-3` (12) 37 · `py-2.5` (10) 30 · `py-1` (4) 26 ·
`py-4` (16) 17 · `py-0.5` (2) 16 · `py-6` (24) 15

→ Ant: `Button.paddingInline: 16`, `Input.paddingInline: 12`, `Card.bodyPadding: 20`,
`Table.cellPaddingInline: 16`. Layout spacing moves to `Flex`/`Space` with explicit
values; Ant has no spacing scale token.

## Shadows

`shadow-lg` 28 · `shadow-xl` 7 · `shadow` 7 · `shadow-sm` 3 · `shadow-md` 2 · `shadow-none` 2

Cards carry **no** shadow — they are a 1px `#e5e7eb` border on white. Shadow is only
for things floating above the page: menus, modals, toasts, the Dev Docs launcher.

→ Ant: `token.boxShadow: 'none'` so containers stay flat; popup shadows stay Ant's
defaults unless they prove visibly different.

---

## Colours

### Named in CLAUDE.md — these are settled

| Hex | Uses | Role |
|---|---|---|
| `#0a2333` | 598 | primary / dark navy |
| `#6a7282` | 337 | tertiary text |
| `#e5e7eb` | 235 | border default |
| `#f9fafb` | 118 | page background |
| `#9ca3af` | 93 | disabled / placeholder text |
| `#45556c` | 85 | inactive icon |
| `#dc2626` | 40 | error / destructive |
| `#e2e8f0` | 25 | border subtle (top bars) |
| `#f3f4f6` | 23 | nav active + hover surface (gray-100) |
| `#152c3c` | 21 | primary hover |
| `#586e7d` | 17 | secondary text |
| `#cad5e2` | 8 | control hover border, nav divider |
| `#34d399` | 7 | brand accent |
| `#5b21b6` | 9 | PRO text |
| `#ede9fe` | 5 | PRO background |

Status badges, all named in CLAUDE.md: `#dcfce7`/`#166534` (confirmed),
`#d1fae5`/`#0a2333` (entitlement), `#ccfbf1`/`#134e4a` (discount),
`#fef9c3`/`#854d0e` (pending), `#fee2e2`/`#991b1b` (cancelled).

### Colours that look like one colour — **need a ruling before Stage 1**

Each group below is a set of values that are visually within a couple of percent of
each other and are used for the same kind of thing. Ant needs one token per role,
so each group has to collapse to one value — or be confirmed as deliberately
different.

**Group 1 — the mid grey for text.** The one with the most uses.

| Hex | Uses | How used | Named in CLAUDE.md? |
|---|---|---|---|
| `#6a7282` | 337 | text | yes — "tertiary text" |
| `#62748e` | 78 | text, always `text-[#62748e]` | **no** |
| `#586e7d` | 17 | text | yes — "secondary text" |

`#62748e` appears 78 times in TopBar, DashboardToolbar, WidgetLibrary,
UnsavedChangesDialog and others, and is in no part of the design system.
**Question: is `#62748e` meant to be `#586e7d`, `#6a7282`, or a third thing?**

**Group 2 — a one-letter difference in a border grey.**

| Hex | Uses | How used |
|---|---|---|
| `#d1d5dc` | 15 | always `border-` |
| `#d1d5db` | 6 | `bg-`, `text-`, `border-` |

`#d1d5db` is Tailwind's `gray-300`. `#d1d5dc` is one character off it and exists
nowhere else in the system. **Question: is `#d1d5dc` a typo for `#d1d5db`?**

**Group 3 — three near-identical light fills.**

| Hex | Uses | How used | Named? |
|---|---|---|---|
| `#f9fafb` | 118 | page background, row hover | yes |
| `#f3f4f6` | 23 | nav active / hover | yes |
| `#f1f5f9` | 17 | always `bg-` | **no** |

`#f1f5f9` (Tailwind `slate-100`) sits between the two named ones, in TopBar,
Sidebar, WidgetLibrary and DashboardCanvas. **Question: which of the two named
fills is it?**

**Group 4 — two reds.**

| Hex | Uses | Named? |
|---|---|---|
| `#dc2626` | 40 | yes — error / destructive |
| `#d4183d` | 12 | **no** |

`#d4183d` is in UnsavedChangesDialog, DashboardCanvas, Toast, ChartVisualizations.
**Question: should it be `#dc2626`?**

**Group 5 — two border greys, both named.** `#e5e7eb` (235) and `#e2e8f0` (25).
CLAUDE.md calls `#e2e8f0` "border subtle (top bars)". Deliberate, but at 25 uses it
is worth confirming it is still wanted as a second border token rather than folded
into `#e5e7eb`.

**Group 6 — the amber / warning family has no owner.** `#92400e` (18), `#fef3c7` (15),
`#d97706` (11), `#f59e0b` (7), `#854d0e` (6), `#fef9c3` (5), `#fffbeb` (4),
`#fde68a` (2), `#b45309` (1), `#78350f` (1). CLAUDE.md names only the PENDING badge
pair (`#fef9c3` / `#854d0e`). The rest is a second, parallel amber scale.
**Question: how many amber roles are there really — one badge, or badge + warning
banner + icon?**

**Group 7 — one-offs with no role.** `#0a0a0a` (7), `#374151` (5), `#1d293d` (2),
`#f8fafc` (2), `#fa4a3d` (2), `#90a1b9` (1), `#525252` (1), `#104e64` (1),
`#065f46` (1), `#8200db` (1), `#faf5ff` (1), `#fefeff` (1).
**Question: can these all become the nearest named token?** `#fa4a3d` in particular
looks like a brand red that is neither of the two reds above.

### Blues

`#1e40af` (6), `#1447e6` (6), `#eff6ff` (5), `#dbeafe` (5), `#bedbff` (3), `#93c5fd` (3),
`#2563eb` (3), `#3b82f6` (2). CLAUDE.md has no blue. Blue appears to be an info /
chart colour. **Question: is blue part of the system, or only chart series?**

---

## States, as the prototype defines them

From `src/app/components/shared/fieldStyles.ts` — the current source of truth for
every bordered control.

| State | Style |
|---|---|
| Default | `bg-white`, `1px #e5e7eb` border |
| Hover | border → `#cad5e2`. **No background change.** |
| Pressed | border → `#0a2333` + 2px ring `#0a2333` at 10% |
| Keyboard focus | the same, via `focus-visible` only |
| Dropdown open | held in the pressed look for as long as the menu is open |
| Disabled | `bg-[#f9fafb]`, `text-[#9ca3af]`, no hover |
| Filled button | no border to darken — rings *outside* itself with a white offset |

→ This is the part of the theme most likely to fight Ant. Ant derives hover, active
and focus from `colorPrimary`, which here would produce navy-tinted greys. Every one
of these must be set explicitly, and then measured in the browser rather than trusted.
