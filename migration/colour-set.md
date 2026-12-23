# The colour set — built from the primitives, named after the product

This replaces the colour section of `archive/first-proposal.md`, which folded the greys the
wrong way. Values come only from `primitives.json`; names and structure follow the
real product (`product-tokens.json`). Nothing here is invented — the four places
where the palette has no answer are listed at the end as questions, not filled in.

**Headline: 68 colours become 24 tokens drawn from 21 primitives.**

---

## How each colour was placed

**Role first, distance second.** Nearest-ΔE is a sanity check, not the rule.
Several colours go to their role's token even when a different primitive is
numerically closer, because what a colour *does* outranks what it measures:

- `#0a0a0a` (7 uses, the builder toolbar's icons and labels) measures closest to
  `slate-950`, but it is heading text sitting beside `#0a2333` everywhere else, so
  it becomes **navy-950**.
- `#525252` (the bell in the top bar) measures 15.2 away from `slate-600`, but
  every other icon in that bar is `#45556c`, so it becomes **slate-600**.
- `#2563eb` and `#3b82f6` (info icons) measure closest to `blue-500`, but the
  info text already in use is `#1447e6` — itself `blue-700` and the product's
  `--color-info-text` — so they become **blue-700**.

## What this costs, up front

| | Colours | Uses |
|---|---|---|
| Nothing visibly changes | 30 | **1,062** |
| Visibly changes | 38 | 918 |
| | **68** | **1,980** |

**54% of all colour use does not move at all.** Of the rest, the bulk is one
change repeated: the greys turning cooler.

---

## The token set

### Text

| Token | Primitive | Value | Replaces | Uses |
|---|---|---|---|---|
| `--color-text-heading` | navy-950 | `#0a2333` | `#0a2333`, `#0a0a0a` | 605 |
| `--color-text-body` | slate-700 | `#314158` | `#374151` | 5 |
| `--color-text-secondary` | slate-600 | `#45556c` | `#45556c`, `#525252` | 86 |
| `--color-text-muted` | slate-500 | `#62748e` | `#6a7282`, `#62748e`, `#586e7d` | **435** |
| `--color-text-light` | slate-400 | `#90a1b9` | `#9ca3af` | 93 |

Note that in this prototype body text and headings are the *same* colour —
`#0a2333` on table cells as well as titles. The product splits them
(`--color-text-body` is `#314158` there). Keeping the prototype's behaviour;
`slate-700` survives only as the neutral badge's text.

### Surfaces

| Token | Primitive | Value | Replaces | Uses |
|---|---|---|---|---|
| `--color-bg-white` | — | `#ffffff` | `#ffffff` | — |
| `--color-bg-page` | slate-50 | `#f8fafc` | `#f9fafb`, `#f8fafc`, `#fefeff` | 121 |
| `--color-bg-subtle` | slate-100 | `#f1f5f9` | `#f3f4f6`, `#f1f5f9` | 46 |

Both folds are invisible — `#f9fafb` to `#f8fafc` is ΔE 0.6, `#f3f4f6` to
`#f1f5f9` is 1.5. The page background and every hover surface shift by an amount
no one can see side by side.

### Lines

| Token | Primitive | Value | Replaces | Uses |
|---|---|---|---|---|
| `--border-color` | slate-200 | `#e2e8f0` | `#e5e7eb`, `#e2e8f0` | **260** |
| `--border-color-dark` | slate-300 | `#cad5e2` | `#cad5e2`, `#d1d5dc`, `#d1d5db` | 29 |

`--border-color-dark` is already exactly what CLAUDE.md calls the hover border,
and exactly the product's `--input-border-color`. The three values folding into it
were all doing the same job.

### Primary

| Token | Primitive | Value | Replaces | Uses |
|---|---|---|---|---|
| `--color-primary` | navy-950 | `#0a2333` | `#0a2333` | 598 |
| `--color-primary-hover` | navy-900 | `#0b293b` | `#152c3c` | 21 |

### Status, as trios

| Role | bg | border | text |
|---|---|---|---|
| **Success** | green-100 `#dcfce7` | green-200 `#b9f8cf` | green-800 `#016630` |
| **Warning** | amber-100 `#fef3c6` | amber-200 `#fee685` | amber-800 `#973c00` |
| **Error** | red-100 `#ffe2e2` | red-200 `#ffc9c9` | **open — see Q3** |
| **Info** | blue-50 `#eff6ff` | blue-200 `#bedbff` | blue-700 `#1447e6` |

Info barely moves: its bg, border and text are already exactly `blue-50`,
`blue-200` and `blue-700`. Only the three stray blues (`#1e40af`, `#2563eb`,
`#3b82f6`, 11 uses) come into line.

### The badges in CLAUDE.md

| Badge | bg | text |
|---|---|---|
| CONFIRMED | green-100 `#dcfce7` | green-800 `#016630` |
| ENTITLEMENT | green-100 `#dcfce7` | navy-950 `#0a2333` |
| DISCOUNT | teal-100 `#cbfbf1` | teal-900 `#0b4f4a` |
| PENDING | amber-100 `#fef3c6` | amber-800 `#973c00` |
| CANCELLED | red-100 `#ffe2e2` | **open — see Q3** |
| AVAILABLE | slate-100 `#f1f5f9` | slate-700 `#314158` |

ENTITLEMENT's background is `#d1fae5` today and becomes `#dcfce7`, the same as
CONFIRMED's. They were always near-identical; now they are identical, and the two
badges are told apart by their text alone (`#016630` against `#0a2333`). Say so if
that is too close.

### Commercial

| Token | Primitive | Value | Replaces |
|---|---|---|---|
| `--color-pro-bg` | violet-100 | `#ede9fe` | `#ede9fe` (exact) |
| `--color-pro-text` | violet-800 | `#5d0ec0` | `#5b21b6` |

PRO is the one place violet appears, as CLAUDE.md requires. The background is
already exact; only the text moves, and it moves to something more saturated.
See Q4.

---

## What each token is actually for

Measured from how the prototype uses them today, not from what the docs claim.

### `--color-text-muted` vs `--color-text-light`

| | muted `slate-500` | light `slate-400` |
|---|---|---|
| Uses | **402** | 96 |
| What it carries | content you are meant to read | content you are meant to skip |
| Examples found | "Status", "Used", "Total Price", "Cost Summary", "Get notified before approaching your limit" | "(optional)", "(you)", "Free tenant · a system dashboard" |
| Also | — | the only placeholder colour in the prototype |
| Contrast on white | 4.76 — passes AA | **2.63 — fails AA** |

So the difference is real: **muted is secondary content, light is incidental**.
Column labels, descriptions and supporting sentences are muted. Parentheticals,
placeholders and disabled states are light.

This is exactly why the contrast gap matters. `light` is fine on "(optional)" and
on a placeholder — those are decoration, and a placeholder is replaced the moment
you type. It is not fine wherever it carries meaning. CLAUDE.md currently also
gives it the caption and meta role, which is now 12px text, and that is the part
that needs moving to `muted`.

### `--color-bg-page` vs `--color-bg-subtle`

| | page `slate-50` | subtle `slate-100` |
|---|---|---|
| Plain background | 132 | 22 |
| Hover background | 46 | 3 |
| What it is | the page itself, **and** the hover on table rows, menu rows and clickable cards | the nav rail's selected item, the selected segment in a toggle |

One step apart, two jobs. `page` is the lightest surface that is not white:
the canvas everything sits on, and the faintest possible "you are over this row".
`subtle` is one step darker and means *selected*, not *hovered* — it is CLAUDE.md's
"nav active surface".

**Worth noting:** the page background and the row hover being the same value is
odd on paper — a hovered row in a white table ends up the colour of the page. The
product does the same (`--table-row-hover-bg` is also `gray-50`), so this is
inherited rather than invented. Suggest a separate `--color-bg-hover` alias
pointing at the same primitive, so the two can part company later without a
hunt through the code.

### `--border-color` vs `--border-color-dark`

| | default `slate-200` | dark `slate-300` |
|---|---|---|
| Uses | **216** | 19 |
| What it is | the resting border: every card, table row, divider, field and button | the **hover** border on a control |

`--border-color-dark` is not "a heavier border for emphasis". It is one specific
thing: `fieldStyles.ts:25` is `hover:border-[#cad5e2]`, the state every bordered
control enters under the cursor. It is also the nav divider.

**One divergence from the product worth knowing.** The product's
`--input-border-color` is `gray-300` — our `--border-color-dark`. So in the
product a field sits at rest with the border the prototype only shows on hover.
Their fields read a shade more defined than ours. Not changing it, but it is the
kind of difference that will show up side by side.

## Where it shows on screen

Only the 38 colours that visibly move, by screen, heaviest first.

| Screen | Uses moving | What it mostly is |
|---|---|---|
| **Dev Docs** | 302 | the greys. **Prototype-only, not product** |
| **Benefits Usage** | 161 | the greys, plus the navy hover |
| **All screens — shared controls** | 84 | borders, greys, the PRO text |
| **Benefit Activation** | 76 | greys, the success and error texts |
| **Settings** | 38 | borders and greys |
| **Settings · Developers** | 33 | greys, success, the amber family |
| **Dashboard builder** | 22 | the toolbar's near-black, slate-300 |
| **Paywall + trial banner** | 21 | greys, the PRO text |
| **Orders** | 21 | greys and borders only |
| **Top bar (everywhere)** | 17 | greys, the bell, two ambers |
| **Analytics widgets** | 17 | spread thin across 12 colours |
| **Nav rail** | 0 | **nothing moves** |

Two things worth holding on to: **the rail does not change at all**, and **Orders
changes only in its greys and borders** — no status colour on the busiest screen
moves. The heaviest-hit screen by far is Dev Docs, which is documentation inside
the prototype and never ships.

### The one change you will actually notice

`#6a7282` → `#62748e`, 337 uses, plus `#9ca3af` → `#90a1b9`, 93 uses. Every piece
of secondary and meta text in the product gets slightly cooler and bluer. It is
not a big move per instance (ΔE 6.6 and 7.4) but it is everywhere at once, so the
whole interface reads a shade less warm. This is the point of the exercise — it is
what makes the greys one family instead of two — but it is the thing to look at
first in the before/after shots.

### And the one regression

**PENDING** goes from lemon to amber: `#fef9c3` → `#fef3c6` and `#854d0e` →
`#973c00`. Recorded in D8 with its full cost. Visible on Orders, Benefit
Activation and dashboard widgets.

---

## Four questions the palette cannot answer

**Q1 — The brand accent: yes, an Emerald scale solves it.** You asked whether we
can add a palette that uses this colour. We can, and the evidence is strong — but
there are two Emeralds and they pull in opposite directions.

The prototype's whole mint family is **Tailwind v3 Emerald**, exactly:

| Prototype colour | Role | On Emerald v3 | On Emerald v4 |
|---|---|---|---|
| `#34d399` | **brand accent** | `em-400` — **exact** | `em-400`, ΔE 6.3 |
| `#d1fae5` | ENTITLEMENT badge | `em-100` — **exact** | `em-100`, ΔE 0.3 |
| `#a7f3d0` | chart `tealLight` | `em-200` — **exact** | `em-200`, ΔE 1.7 |
| `#6ee7b7` | chart `mint` | `em-300` — **exact** | `em-300`, ΔE 4.7 |
| `#065f46` | chart `tealDark` | `em-800` — **exact** | `em-800`, ΔE 1.6 |

And the product's success trio is **Tailwind v4 Emerald**, exactly:

| Product token | Value | On v4 | On v3 |
|---|---|---|---|
| `--color-success-bg` | `#ecfdf5` | `em-50` — **exact** | `em-50` — exact |
| `--color-success-border` | `#a4f4cf` | `em-200` — **exact** | ΔE 1.7 |
| `--color-success-text` | `#007a55` | `em-700` — **exact** | ΔE 2.7 |

**Recommendation: Emerald v4.** Three reasons. All eight existing scales are
Tailwind v4, so v3 would be the single odd one out. v4 gives the Success trio a
proper home, which nothing else in the palette does. And the cost is small — of
the five prototype colours, three land invisibly (ΔE 0.3, 1.6, 1.7) and only the
brand accent (6.3) and the chart mint (4.7) actually move.

**What picking v4 means in practice:** the brand accent becomes `#00d492` instead
of `#34d399` — slightly greener, slightly more saturated. It would show on the
online dot in the rail, the widget drop-zone border and the toast success icon.
If `#34d399` must survive exactly as drawn, that is the argument for v3, and it is
a legitimate one — it is just paid for in consistency.

Either way **ENTITLEMENT stops colliding with CONFIRMED**: it moves back to
`emerald-100` and CONFIRMED stays `green-100`, which is what the two were before
the fold flattened them together.

**Q2 — The chart palette. DEFERRED by Yana — not the priority now.** Original note: `CHART_COLORS` is nine colours of its own:
`#34d399`, `#a7f3d0`, `#6ee7b7`, `#065f46`, `#104e64`, plus navy, slate and two
greys. Five of the nine have no primitive. A chart series set could be built from
Teal + Navy + Green, but series colours need to stay distinguishable from each
other, which is a design judgement rather than a nearest-match. Keep the existing
set as a named exception, or build a new one together?

**Q3 — The error text. You said: take the product's red if it is among the
primitives. It is not.** I checked all eleven against the shipped build — only
`red-50 #fef2f2` appears in the product at all. Its real reds (`#c70036`,
`#dc2626`, `#b91c1c`) are none of them in the palette, so there is still a choice
to make between `red-600 #e7000b`, `red-700 #c10007` and `red-800 #9f0712`.
Original note: The
prototype uses `#dc2626` (40 uses: destructive buttons, Delete rows, error text)
*and* `#d4183d` (12 uses: the Unsaved-changes dialog's button and icon, the error
toast, negative trends). Neither is in the palette. So this is two decisions: pick
one red, then pick its primitive. The candidates are `red-700 #c10007`,
`red-800 #9f0712` and `red-600 #e7000b`.

**Q4 — The PRO violet. The product's purple is used nowhere**, so there is
nothing to match. `--color-purple-accent: #8200db` is declared twice in `:root`
and no rule or script references it — it sits with three other dead accent
tokens. That leaves `violet-800 #5d0ec0` as the proposal, unopposed.
Original note: `#5b21b6` → `violet-800 #5d0ec0`
is my proposal, and you said this is free to change. But the product also ships
`--color-purple-accent: #8200db`, which appears once in the prototype's `data.ts`.
Should PRO use the product's purple accent instead — nearest primitive
`violet-700 #7008e7`?

**The pressed state — settled.** `navy-800 #0d3c55`, per D9. The palette does not
grow below 950, and the primary button therefore *lightens* on press instead of
darkening. Unusual but deliberate, and it reads fine against a navy that is
already nearly black.

**Still open from before:** `--color-text-light` is `#90a1b9` at **2.63:1** on
white. CLAUDE.md gives that role caption and meta text, which is now 12px. AA
wants 4.5. It was 2.54 before, so the primitive is marginally better and still
fails. If caption text is meant to be read, it wants `slate-500` (4.76) and
`slate-400` stays for placeholders and disabled states only.

---

## Addendum, 9 Dec 2026 — icons

Asked: what colour are the icons now? Counted across the app, excluding docs pages
and the Figma `imports/` folder.

### Neutral icons run on five greys for one job

| Colour | Uses | Becomes |
|---|---|---|
| `#45556c` | 28 | **slate-600** — CLAUDE.md's "inactive icon" |
| `#0a2333` | 25 | **navy-950** — active, or on a dark surface |
| `#6a7282` | 19 | slate-500 |
| `#62748e` | 17 | slate-500 |
| `#9ca3af` | 11 | see below |
| `#525252` | 1 | **slate-600** — the bell, per D9 |

### Semantic icons carry meaning and keep it

`#dc2626` ×6 and `#d4183d` ×2 (error) → **red-700**; `#166534` ×4 (success) →
**green-800**; `#d97706` ×3 (warning) → **amber-600**; `#1447e6` ×2 (info) stays;
`#5b21b6` ×2 (PRO) → **violet-800**; `#0a0a0a` ×4 (builder toolbar) → navy-950.

### Proposed rule: neutral icons get two levels, not five

- **slate-600** — the icon in an icon-button, and any neutral icon standing on its
  own. This is D9's rule extended: one colour for the whole class.
- **slate-500** — an icon sitting beside muted text, so the pair reads as one unit.

`slate-400` stops being an icon colour except in illustrations.

### What the eleven `#9ca3af` icons actually are

| | Count | What | Where it lands |
|---|---|---|---|
| Chevrons — expand, collapse, drill in | 6 | `EntitlementsPage:109`, `EntitlementDetailPage:77,136,922`, `OrderManagementPage:285` | **the real question** |
| Icon-buttons | 3 | Copy and Download in `ApiKeysTable:30,60`, HelpCircle in `UploadUserListModal:63` | **slate-600** — already settled by D9 |
| Empty-state illustration | 1 | the Webhook glyph, `WebhooksSection:17` | stays light — decorative |

So nine of the eleven are already answered. **Only the chevrons are open**, and the
question is narrow: a chevron is the only sign that a row expands or drills in, so
it is arguably a control indicator and wants 3:1 — which `slate-400` (2.40 worst
case) does not give and `slate-500` (4.35) does. Recommendation: **slate-500**,
pairing them with the muted text they sit beside.
