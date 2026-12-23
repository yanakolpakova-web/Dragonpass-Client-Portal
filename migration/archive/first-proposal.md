# The proposed style set — SUPERSEDED, kept for the record

> **⚠️ Almost all of this file is out of date, 9 Dec 2026. Do not read it as the
> current set.** It was the *first* proposal, written before the primitive
> palette arrived and before any of the density and type decisions. It survives
> only so the reasoning is traceable.
>
> | Section | Status |
> |---|---|
> | 1.1 Palette | **superseded** → `colour-set.md` + `tokens.json` |
> | **1.2 Type sizes** | **superseded** → decisions.md **D6, D7, D7a, D7b** |
> | 1.3 Spacing | still stands — nothing changes |
> | 1.4 Radii | still stands — nothing changes |
> | 1.5 Shadows | still stands — six levels fold to four |
> | 2.1–2.3 Mapping | **superseded** → `colour-set.md` |
> | 3. Screen by screen | **superseded** → `colour-set.md` |
> | 4. Questions | **all answered** → decisions.md D6–D15 |
>
> **The current set is `migration/tokens.json`.**

## How to read the mapping tables

| Column | Meaning |
|---|---|
| **in code** | the value as written in the prototype today, with how many times |
| **becomes** | the value in the proposed set |
| **changes?** | `—` identical, nothing moves · **yes** the pixels change |
| **where you would see it** | only filled in when something changes |

**One thing to keep in mind while reading:** *Dev Docs* is the biggest single user
of almost every colour, and Dev Docs is prototype-only — developer documentation
inside the prototype, not product UI. A change that only touches Dev Docs is
close to free. Changes on Orders, Benefits, Settings and Analytics are the ones
worth your attention.

---

# 1. The set

## 1.1 Palette — ⚠️ SUPERSEDED, see `colour-set.md` and `tokens.json`

### Text

| Role | Value | Contrast on white | Why |
|---|---|---|---|
| Primary | `#0a2333` | 16.1 ✓ | 598 uses, unchanged |
| Secondary | `#6a7282` | 4.84 ✓ | labels, descriptions, column headers, a cell's second line |
| Muted | `#9ca3af` | 2.54 ✗ | placeholder, disabled, meta — **see Question 1** |
| Icon (inactive) | `#45556c` | 7.58 ✓ | unchanged |
| On navy | `#ffffff` | — | |

**One secondary grey instead of three.** The code has `#6a7282` (337), `#62748e`
(81) and `#586e7d` (17) doing the same job. All three pass AA, all three are
within a hair of each other, and only the first is named in CLAUDE.md with the
role it actually performs.

### Surface

| Role | Value | Why |
|---|---|---|
| Surface / card | `#ffffff` | |
| Page background, row hover | `#f9fafb` | 118 uses |
| Selected / hovered nav, chips | `#f3f4f6` | the "nav active surface" |
| Disabled filled control | `#d1d5db` | a real role — the Invite button when nothing is typed |

**One light fill instead of three.** `#f1f5f9` (23), `#f8fafc` (2) and `#fefeff`
(1) all sit between the two named fills and have no role of their own.

### Border

| Role | Value | Why |
|---|---|---|
| Default | `#e5e7eb` | 235 uses |
| Hover / divider | `#cad5e2` | the control hover state, the nav divider |

**One border grey instead of four.** `#e2e8f0` (25, "subtle, top bars"),
`#d1d5dc` (15) and `#d1d5db`-as-a-border (1) all end up as `#e5e7eb`.
`#d1d5dc` is the clearest case: it is always `border` on an `h-9 rounded-lg`
control — exactly the controls that `fieldStyles.ts` says take `#e5e7eb`. It is
drift, not a decision.

### Brand and primary

| Role | Value |
|---|---|
| Primary | `#0a2333` |
| Primary hover | `#152c3c` |
| Brand accent | `#34d399` |
| Brand red (logo dot only) | `#fa4a3d` |

### Status

Each status is a trio: a fill, a text colour on that fill, and a solid for icons
and dots.

| Status | Fill | Text | Solid |
|---|---|---|---|
| Success | `#dcfce7` | `#166534` | `#166534` |
| Success, subtle | `#f0fdf4` | `#166534` | — |
| Warning | `#fef3c7` | `#92400e` | `#d97706` |
| Error | `#fee2e2` | `#991b1b` | `#dc2626` |
| Info | `#eff6ff` | `#1e40af` | `#2563eb` |
| Info border | `#bedbff` | | |

Plus the three badge pairs CLAUDE.md names that are not plain statuses, kept as
they are: ENTITLEMENT `#d1fae5`/`#0a2333`, DISCOUNT `#ccfbf1`/`#134e4a`,
PENDING `#fef9c3`/`#854d0e`.

**This is where the code is messiest.** Amber alone has ten values across two
parallel scales (Tailwind's `amber` and `yellow`); blue has eight and is in no
part of the design system at all.

### Commercial mark

| Role | Value |
|---|---|
| PRO fill | `#ede9fe` |
| PRO text | `#5b21b6` |

Unchanged. Violet stays reserved for the commercial mark.

### Charts — a separate set, not part of the UI palette

`CHART_COLORS` in `charts/ChartPrimitives.tsx` is a deliberate series palette and
stays as it is: navy `#0a2333`, teal `#34d399`, tealLight `#a7f3d0`, tealDark
`#065f46`, deepTeal `#104e64`, slate `#62748e`, mint `#6ee7b7`, dark `#152c3c`,
gray `#cad5e2`.

One catch: `slate` and `CHART_FONT.fill` are `#62748e`, the grey the set folds
away. Chart axis labels and legends would move to `#6a7282` with everything else
unless you want the chart palette held apart — **Question 3**.

## 1.2 Type sizes — ⚠️ SUPERSEDED, this is NOT the scale

**The settled scale is 10 / 12 / 14 / 16 / 20 / 24 / 28** — seven steps, in
decisions.md D6, D7, D7a and D7b.

The table below is the *earlier* proposal: it kept the prototype's own sizes and
only dropped three strays. It was written before the decision to put body text at
14px and captions at 12px, which retired 11px, 13px, 15px, 18px and 22px as well.
Read it as history, not as the set.

A note on its numbers, too: they were counted over a different set of folders than
the figures quoted later. Counting every `.tsx`, 13px is 483 rather than 334.
Counting only what ships — excluding Dev Docs, the deck and the usertest
harness — it is 256. Both are true; they answer different questions. The decisions
used the all-files figures, which overstate how much of this lands on screens a
customer sees, since Dev Docs is the single heaviest user.

Nine steps, down from twelve. Every step keeps a role.

| Size | Role | Uses today |
|---|---|---|
| 10px | status badge | 22 |
| 11px | caption, meta, column header | 115 |
| 12px | supporting, label | 213 |
| 13px | body, table cell, control text | 334 |
| 14px | card heading, menu row | 93 |
| 15px | section heading, modal and panel title | 69 |
| 18px | empty-state heading | 25 |
| 22px | page title | 35 |
| 28px | large figure | 9 |

Dropped: **16px** (18 uses) → 15px · **9px** (1) → 10px · **32px** (1) → 28px.

## 1.3 Spacing

The code already uses one clean 4px scale and nothing else — no arbitrary pixel
gaps anywhere. **Nothing changes.** The set just names what is there:

`2 · 4 · 6 · 8 · 10 · 12 · 16 · 20 · 24 · 32`

Most used: 8 (gap), 12 (gap, horizontal padding), 16 (horizontal padding, gap),
24 (page padding).

Ant has no spacing token, so this scale is documented and applied through
`Flex`/`Space` gaps and component padding tokens.

## 1.4 Radii

Five steps, all kept, all measured in the browser:

| Radius | Role | Uses |
|---|---|---|
| 4px | small marks | 31 |
| 6px | nav item, borderless icon button | 40 |
| 8px | controls — buttons, fields, dropdowns | 201 |
| 12px | cards, table frame, modals | 123 |
| full | status badges, pills, avatars | 68 |

**Nothing changes.**

## 1.5 Shadows

Four levels, down from six. Values measured in the browser — note `theme.css`
overrides Tailwind's defaults, so `shadow-lg` is one layer, not two.

| Level | Value | Role |
|---|---|---|
| none | — | every container: cards, the table frame, panels |
| Raised | `0 1px 3px rgba(0,0,0,.1), 0 1px 2px -1px rgba(0,0,0,.1)` | the few things lifted off the page without floating |
| Overlay | `0 10px 15px -3px rgba(0,0,0,.1)` | menus, popovers, toasts, the Dev Docs launcher |
| Panel | `0 20px 25px -5px rgba(0,0,0,.1)` | modals, drawers |

Folded in: `shadow-sm` (3 uses) and `shadow-md` (2) → Raised · `shadow-2xl` (1)
→ Panel.

---

# 2. Mapping — every value in the code

## 2.1 Values that do not move

These are already the set. 1,631 of the roughly 1,900 colour uses.

`#0a2333` (598) · `#6a7282` (337) · `#e5e7eb` (235) · `#f9fafb` (118) ·
`#9ca3af` (93) · `#45556c` (85) · `#dc2626` (40) · `#f3f4f6` (23) ·
`#166534` (22) · `#152c3c` (21) · `#92400e` (18) · `#fef3c7` (15) ·
`#dcfce7` (15) · `#fee2e2` (13) · `#d97706` (11) · `#991b1b` (10) ·
`#5b21b6` (9) · `#cad5e2` (8) · `#34d399` (7) · `#f0fdf4` (6) ·
`#854d0e` (6) · `#1e40af` (6) · `#eff6ff` (5) · `#fef9c3` (5) ·
`#ede9fe` (5) · `#d1fae5` (4) · `#bedbff` (3) · `#2563eb` (3) ·
`#ccfbf1` (2) · `#134e4a` (2) · `#fa4a3d` (2) · and the nine `CHART_COLORS`.

`#d1d5db` keeps its 4 `bg-` uses (the disabled filled control) and loses its
1 `border-` and 1 `text-` use.

## 2.2 Values that move

| In code | Becomes | Why | Where you would see it |
|---|---|---|---|
| `#62748e` ×81 | `#6a7282` | third grey for the same job | Analytics + builder ×14, **Dev Docs ×14**, builder ×11, Benefits ×9, Settings·Team ×9, top bar ×8, shared controls ×5, chart labels ×4, dialogs ×3 |
| `#586e7d` ×17 | `#6a7282` | second grey for the same job; the most visible move — it is noticeably darker | Paywall + trial banner ×6, Benefits ×5, Shared snapshot ×2, Dev Docs ×2, Export ×1, Analytics ×1 |
| `#e2e8f0` ×25 | `#e5e7eb` | two border greys, one role | Dev Docs ×8, Analytics + builder ×5, Benefits ×4, rest scattered |
| `#f1f5f9` ×23 | `#f3f4f6` | unnamed fill between two named ones | chart widgets ×7, builder ×4, Benefits ×4, shared controls ×2, rest scattered |
| `#d1d5dc` ×15 | `#e5e7eb` | control borders that drifted off the system | Settings ×5, builder ×4, **Dev Docs ×4**, dialogs ×2 |
| `#d4183d` ×12 | `#dc2626` | second red | **Dev Docs ×5**, dialogs ×2, chart widgets ×2, Analytics + builder ×1, toasts ×1, Benefits ×1 |
| `#0a0a0a` ×7 | `#0a2333` | near-black text and one icon | builder ×7 |
| `#f59e0b` ×7 | `#d97706` | second warning solid | top bar ×1, builder ×1, chart widgets ×1, shared controls ×1, Benefits ×1, Dev Docs ×1, Settings·Developers ×1 |
| `#1447e6` ×6 | `#2563eb` | second info blue | Benefit Activation ×3, builder ×2, toasts ×1 |
| `#374151` ×5 | `#0a2333` | chip label on `#f3f4f6` | Benefits ×3, shared controls ×1, Paywall ×1 |
| `#008236` ×5 | `#166534` | second success solid | data.ts ×1, builder ×1, Analytics + builder ×1, rest scattered |
| `#dbeafe` ×5 | `#bedbff` | second info border/fill | Benefit Activation ×2, Benefits ×2, shared controls ×1 |
| `#fffbeb` ×4 | `#fef3c7` | third warning fill | Benefit Activation ×1, Benefits ×1, Dev Docs ×1, Settings·Developers ×1 |
| `#b91c1c` ×3 | `#991b1b` | second error text | Settings ×2, dialogs ×1 |
| `#bbf7d0` ×3 | `#dcfce7` | second success fill | builder ×1, toasts ×1, Benefit Activation ×1 |
| `#93c5fd` ×3 | `#bedbff` | third info border | Dev Docs ×2, Settings·Developers ×1 |
| `#fde68a` ×2 | `#fef3c7` | fourth warning fill | builder ×1, Benefits ×1 |
| `#f8fafc` ×2 | `#f3f4f6` | fourth light fill | builder ×1, Benefits ×1 |
| `#1d293d` ×2 | `#0a2333` | near-primary | Analytics + builder ×1, Dev Docs ×1 |
| `#3b82f6` ×2 | `#2563eb` | fourth info blue | chart widgets ×1, Benefits ×1 |
| `#86efac` ×2 | `#bbf7d0`→`#dcfce7` | third success fill | Dev Docs ×1, Settings·Developers ×1 |
| `#16a34a` ×2 | `#166534` | third success solid | Dev Docs ×2 |
| `#8200db` ×1 | **ask** | a purple in `data.ts` — violet is reserved for PRO | data.ts |
| `#faf5ff` ×1 | **ask** | its fill | data.ts |
| `#525252` ×1 | `#6a7282` | stray grey | top bar ×1 |
| `#90a1b9` ×1 | `#9ca3af` | stray grey | builder ×1 |
| `#fefeff` ×1 | `#ffffff` | off-white | builder ×1 |
| `#22c55e` ×1 | `#166534` | stray green | builder ×1 |
| `#fef2f2` ×1 | `#fee2e2` | fifth error fill | toasts ×1 |
| `#fecaca` ×1 | `#fee2e2` | sixth error fill | toasts ×1 |
| `#78350f` ×1 | `#92400e` | stray warning text | shared controls ×1 |
| `#b45309` ×1 | `#92400e` | stray warning text | Benefits ×1 |

**68 colours in the code → 37 in the set.**

## 2.3 Type sizes that move — ⚠️ SUPERSEDED, see decisions.md D6–D7b

| In code | Becomes | Where you would see it |
|---|---|---|
| `16px` ×18 | `15px` | Benefits ×5, **Dev Docs ×3**, top bar ×2, dialogs ×2, Settings ×2, Orders ×2, Benefit Activation ×1, Getting started ×1 |
| `9px` ×1 | `10px` | builder (widget library type badge) |
| `32px` ×1 | `28px` | the big figure in the KPI trend modal |

The 16px row is the one to look at: it is mostly modal and side-panel titles
(Remove member, Delete role, Unsaved changes, Order detail, Batch detail, Product
detail). They would come down one step to match section headings.

---

# 3. What you would see, screen by screen — ⚠️ SUPERSEDED, see `colour-set.md`

Ordered by how much actually moves. "Before" screenshots for every one of these
are in `migration/baseline/before/`.

| Screen | What moves |
|---|---|
| **Dev Docs** *(prototype-only)* | by far the most changes — greys, the second red, borders. Not product UI. |
| **Analytics + dashboard builder** | the largest *real* group: `#62748e` → `#6a7282` on 25 strings of text, `#0a0a0a` → `#0a2333` in the builder, `#f1f5f9` → `#f3f4f6` fills, `#d1d5dc` control borders |
| **Benefits Usage** | `#62748e` ×9 and `#586e7d` ×5 text, `#f1f5f9` ×4 fills, `#374151` chips, five 16px titles → 15px |
| **Paywall + trial banner** | `#586e7d` ×6 — proportionally the heaviest user of the darker grey |
| **Settings · Team** | `#62748e` ×9 text |
| **Settings** *(general)* | `#d1d5dc` ×5 control borders, `#b91c1c` ×2 |
| **Top bar** *(every screen)* | `#62748e` ×8 text, `#525252` ×1, `#f59e0b` ×1, one 16px title |
| **Benefit Activation** | the info blues `#1447e6` ×3 and `#dbeafe` ×2, `#fffbeb` ×1 |
| **Chart widgets** | `#f1f5f9` ×7 fills, `#d4183d` ×2, and — if you fold it — the axis-label grey |
| **Orders** | least affected: two 16px titles in the detail panel, nothing else |
| **Nav rail** | nothing |

---

# 4. Questions — ⚠️ ALL ANSWERED in decisions.md D6–D15

**1. `#9ca3af` fails AA as text (2.54:1 against 4.5 needed).** CLAUDE.md gives it
the "Caption / meta" role at 11px, and it is used 93 times. As a placeholder and
a disabled state that is defensible; as caption text that people are meant to
read it is not. The September handoff package had already reached for `#6A7282`
here for the same reason. Options: leave it as it is and accept the prototype's
behaviour; keep it for placeholder and disabled only and move captions to
`#6a7282`; or move it wholesale. **This is the one change that affects reading,
not just looks.**

**2. `#586e7d` is the most visible fold.** It is genuinely darker than `#6a7282`,
and it is concentrated on the Paywall and trial banner (6 of its 17 uses). Keep
it as a third grey, or let it go?

**3. Should the chart palette follow the UI palette?** `CHART_COLORS.slate` and
the chart label colour are `#62748e`. Folding it moves chart axis labels and
legends along with everything else. Hold the chart palette apart, or let it
follow?

**4. `#e2e8f0` is named in CLAUDE.md as "border subtle (top bars)".** The set
folds it into `#e5e7eb`. Was the distinction deliberate, or has it drifted?

**5. The two purples in `data.ts`** (`#8200db`, `#faf5ff`) have no role. Violet is
reserved for the PRO mark, so these need either a role or a replacement. What are
they?

**6. 16px → 15px** affects modal and side-panel titles on six screens. Agreed, or
should 16px stay as its own step for titles?

**7. `guidelines/design-system-schema.txt`** — 702 lines named "Concierge Agent
Dashboard Design System", with a type scale that is not this product's. Ignore it?
