# Decisions

What was decided, by whom, and why. Newest last. A decision here is binding on
later work; to change one, add a new entry that supersedes it rather than editing
the old one.

---

## D1 — The prototype targets Ant Design 6, the product is on Ant Design 5

**Decided by:** Yana (in the migration brief)
**Date:** 9 Dec 2026
**Status:** agreed, developers need to be told

The prototype is ported to the latest Ant Design 6. Checked against npm on
9 Dec 2026: `antd@latest` is **6.7.3**; the `latest-5` line is **5.29.3**. The
product was reported to be on 5.29.2 in September.

**Why it matters to the developers:** the two majors are not interchangeable.
Token names, some component APIs and the default look differ, so values and
overrides written here against 6.x may need translating for a 5.x codebase. The
theme object is the part most likely to need it — three `Tag` tokens from the
September handoff package already fail type-checking, which is itself a sign of
version drift.

**What this does not decide:** whether the product upgrades to 6. That is the
developers' call.

---

## D2 — The theme is rebuilt from the current prototype, not copied from the September package

**Decided by:** Yana (in the migration brief), confirmed by survey
**Date:** 9 Dec 2026
**Status:** agreed

`DragonPass-Client-Portal-handoff/docs/first-to-be/antd-theme.ts` is a good
starting shape, but it was measured on 24 Sep 2026 and the design has moved since.
Differences already found by reading the current code and CLAUDE.md:

| Thing | September package | Prototype now |
|---|---|---|
| Nav selected item | `itemSelectedBg: #0A2333`, white text | `bg-gray-100` (#f3f4f6), `#0a2333` text, semibold |
| Nav item height | `itemHeight: 52` | 40px (`h-10`); 52px is the account block only |
| Outline button hover | `defaultHoverBg: #F9FAFB` | no background change — border darkens to `#cad5e2` |
| Field hover border | `hoverBorderColor: #9CA3AF` | `#cad5e2` |

So: every value in the theme is re-derived from the current code and then verified
by measuring the rendered result in the browser. The package is used as a checklist
of *which* tokens to set, not as a source of values.

---

## D3 — Baseline screenshots are captured by a script, not by hand

**Decided by:** Claude, as part of Stage 0
**Date:** 9 Dec 2026
**Status:** proposed, Yana to confirm

Every stage of this migration is judged by before/after comparison at 1440×900.
Capturing those by hand is slow and not reproducible, and the in-app browser pane
cannot produce a true 1440-pixel-wide image.

`migration/shots.mjs` drives the Chrome already installed on the machine over the
DevTools protocol. It adds **no dependency** — Node 26 has a built-in WebSocket
client. It prints a text probe of each screen before saving, so a screenshot can
be proven to show what it claims.

**Why it matters:** the same script re-runs after each ported screen, which makes
"before and after" a one-command job instead of a manual pass.

**Open:** 7 MB of PNGs now sit in `migration/baseline/`. Yana to decide whether
they are committed to the branch or kept out of git.

*Settled 9 Dec 2026: committed. They are the reference for every later
comparison, and the harness regenerates them if they are ever dropped.*

---

## D4 — The theme is built from an approved style set, not from the code

**Decided by:** Yana (revised brief, 9 Dec 2026)
**Date:** 9 Dec 2026
**Status:** agreed. **Supersedes the "source of values" half of D2**; D2's point
that the September package is out of date still stands.

D2 said the theme is re-derived from the current prototype code. That is no longer
the end of it. The prototype's values are first collapsed into one ordered set —
palette, type sizes, spacing, radii, shadows — which Yana rules on. The theme is
then built from the **approved set**, and Stage 1's "what we expected → what we
got → match" table compares against the set, not against the code.

The proposal is `migration/archive/first-proposal.md`: 68 colours → 37, twelve type sizes →
nine, six shadow levels → four, spacing and radii unchanged.

**What follows from it:** the ported screens will differ from the prototype in
places, by design. Those differences are expected, not defects. Each one is
recorded here and marked separately in the before/after comparisons so it is never
read as a migration bug.

**Still open:** the seven questions at the end of `archive/first-proposal.md`. Stage 1 waits on
them. Question 1 is the one that is not only about looks — `#9ca3af` measures
2.54:1 on white where AA wants 4.5, and CLAUDE.md gives it the caption role.

---

## D5 — Colours come from the supplied primitives; token names come from the product

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026
**Status:** agreed in principle, ten questions open

- Every colour token is built from the primitive palette in `primitives.json`
  (Navy, Slate, Teal, Green, Yellow, Red, Blue, Violet — eleven steps each).
  **A colour that is needed and is not in the palette is raised as a question.
  Nothing outside the palette is invented.**
- Token names and structure follow the real product
  (`client-portal-uat.dragonpass.com`), captured in `product-tokens.json`: three
  layers — primitives, semantic roles, component tokens.
- The product's hex values are not automatically binding. The product has plenty
  done wrong, and everything is agreed rather than copied.

**Two things this turned up, both measured:**

1. **It reverses the fold direction in D4's style set.** The prototype runs two
   grey systems — Tailwind v3 *gray* and v4 *slate*. The primitives are slate, and
   so is the product's `--color-gray-*` scale. `archive/first-proposal.md` had proposed keeping
   gray and folding slate away. It is the other way round, across roughly 800 uses.
2. **The product's own token file does not drive the product.** `--btn-height: 40px`
   renders at 36, `--input-height: 40px` renders at 44, `--card-radius: 14px`
   renders at 8. Ant's theme drives it, not these custom properties. So the names
   are worth taking and the values are not a description of how the product looks.

Details, the ΔE check on all 68 colours, and the questions:
`migration/primitives-and-product.md`.

---

## D6 — Density: 14px body, 12px caption, controls no shorter than 40px

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026
**Status:** agreed, with two follow-on questions below

This answers Q1 in `primitives-and-product.md`, the one everything else waited on.

- Body text **14px** (the prototype has 13px).
- Caption **12px** (the prototype has 11px).
- Buttons, inputs and other clickable controls **no shorter than 40px**. Yana noted
  this rule may be revisited later.
- **A button and a field beside it are always the same height.** This one is firm.

This matches the product, which runs 14px body and 12px caption and declares 40px
controls — though measured, the product itself is not consistent: its buttons
render at 36px and its inputs at 44px. The prototype will be more consistent than
the thing it is modelled on.

### What it moves, counted

| | Now | Becomes | Uses |
|---|---|---|---|
| Body text | `text-[13px]` | `text-[14px]` | **483** (merging into 196 already at 14px) |
| Caption | `text-[11px]` | `text-[12px]` | **142** (merging into 338 already at 12px) |
| Controls | `h-9` (36px) | `h-10` (40px) | **89**, across **49 files** |

Nothing on any screen keeps its current height. This is the largest single visual
change in the migration, and it is intended — it is the tidy-up exception in the
brief, not a defect.

**One thing it simplifies:** CLAUDE.md currently carves out the nav rail as "the
one place that does not take the 36px control height", because its items are 40px.
At 40px controls, that exception disappears and the rail matches everything else.

**CLAUDE.md will need rewriting** where it states the 36px rule — the Buttons
section ("Every button is 36px tall (`h-9`)"), the Inputs examples, the Icons
section's note about the rail, and the Segmented Toggles section (`h-9 rounded-lg`).
That happens when the code changes in Stage 2/3, not before, so the file keeps
describing what is actually there.

### Two things this raises

**a. 11px and 12px were two different roles.** CLAUDE.md gives `text-[12px]`
to "supporting / label" and `text-[11px]` to "caption / meta". Folding 11 into 12
leaves those two roles the same size, separated only by colour (`#6a7282` against
`#9ca3af`). Either that is accepted, or meta needs somewhere else to go.

**b. The section heading is now 1px from the body.** At 15px against 13px there
were two steps between them; at 15px against 14px there is one, which will not
read as a heading. Moving it to 16px — the product's `--font-size-h4` — restores
the gap. The same question reaches the 22px page title, where the product uses 24px.

### Still open, by Yana's own note

- **The error red** is to be settled later. `#dc2626` stands until then.
- **The PRO violet** is design-stage only and not in development, so it can be
  changed freely. It still needs a value from the palette.

---

## D7 — The type scale

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026
**Status:** superseded in part by D7a below, which settles the open mappings.

Building on D6 (14px body, 12px caption):

- **caption / meta → 12px.** The 11px role joins the 12px one.
- **label → 14px at weight 500.** This is the answer to the role collision D6
  raised: label and body are now the same *size* and differ by *weight*, not by
  size or colour. The old 12px label moves up, not down.
- **section heading → 16px** (was 15px), restoring the step above a 14px body.
- **h2 → 24px**, **h1 → 28px.**

### The resulting scale

Seven steps, down from twelve.

| Role | Prototype now | Becomes | Uses |
|---|---|---|---|
| Badge / overline | 10px | **10px** | 24 |
| Caption / meta | 11px | **12px** | 142 → joins 338 |
| Body | 13px | **14px** | 483 → joins 196 |
| Label | 12px | **14px / 500** | part of the 338 |
| Section heading | 15px | **16px** | 69 |
| Modal / dialog title | 18px | **20px** *(to confirm)* | 28 |
| h3 | 20px | **20px** | 8 |
| Page title | 22px | **24px** *(to confirm)* | 36 |
| h1 / big statistic | 28px | **28px** | 10 |

Gone: 11px, 13px, 15px, 18px, 22px. What remains is 10 / 12 / 14 / 16 / 20 / 24 / 28,
which is the product's own scale with 28px added and 32px unused.

### The one mapping to confirm

The prototype's 22px is the **page title** — "Export Management", "Plan", "Team
Management", the heading on every Settings tab, 36 uses. The 18px is **modal and
dialog titles**, 28 uses, a distinct role.

With h1 at 28 and h2 at 24, the page title could be either. Recommendation:
**page title = h2 = 24px**, because 28px is already carrying the large statistics
in `UploadUserListModal` and `ChartVisualizations`, and because the product's own
page headings render at 24px. That leaves **modal titles at 20px**, folding the
existing 20px role in with them.

---

## D8 — Amber replaces Yellow in the palette

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026
**Status:** agreed

The supplied palette originally carried a Yellow scale while the entire warning
family — in the prototype *and* in the shipped product — is amber. Yana replaced
Yellow with Amber: `#fffbeb` … `#461901`, Tailwind v4's amber, value for value.

**It fits far better.** Measured by ΔE against the warning colours in use:

| Colour | Uses | On Yellow | On Amber |
|---|---|---|---|
| `#fffbeb` | 4 | 2.1 | **0.0 — exact** |
| `#fef3c7` | 15 | 6.0 | **0.5 — invisible** |
| `#f59e0b` | 7 | 12.8 | **5.6** |
| `#d97706` | 11 | 12.8 | **6.5** |
| `#92400e` | 18 | 11.2 | **6.4** |
| `#b45309` | 1 | 12.6 | **6.3** |
| `#78350f` | 1 | 8.1 | **4.5** |

Roughly half the distance across the family, and two land exactly.

### What it costs, named plainly

Two colours in the prototype are genuinely yellow, not amber, and they get worse:

| Colour | Uses | On Yellow | On Amber |
|---|---|---|---|
| `#fef9c3` | 5 | 0.5 | **5.1** |
| `#854d0e` | 6 | 5.4 | **13.1** |

Together they are the **PENDING badge** (`Badge.tsx:12`), the **LOW badge**
(`Badge.tsx:13`), the **warn tone** on dashboard widgets
(`DashboardCanvas.tsx:344`), the **partial-failed pill** in Benefit Activation
(`StatusPill.tsx:7`), and the warning line in the upload modal
(`UploadUserListModal.tsx:222`).

So PENDING will read distinctly warmer — more orange, less lemon. That is a
visible change on Orders, on the activation screens and on dashboard widgets, and
it is expected rather than a defect. It is the price of having one warm family
instead of two, and it is the right trade: 57 uses improve, 11 shift.

---

## D7a — The type scale, settled

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026
**Status:** agreed, except the badge row, **superseded by D7b below**: badges stay
at 10px. Everything else here stands.

| Role | Prototype now | Becomes |
|---|---|---|
| Badge | 10px | **12px** |
| Caption / meta | 11px | **12px** |
| Body | 13px | **14px** |
| Label | *(two styles, see below)* | **14px / weight 500** |
| Section heading | 15px | **16px** |
| h3 — modal and dialog titles | 18px, 20px | **20px** |
| h2 — page title | 22px | **24px** |
| h1 — large statistics | 28px | **28px** |

~~**Six steps: 12 / 14 / 16 / 20 / 24 / 28.** The 10px step is gone entirely.~~
Superseded by D7b: the 10px step stays, giving seven steps.

### Label: this is a choice between two styles already in the prototype, not a new one

Looking at how fields are actually labelled, the prototype is already of two minds:

| | Style | Places | Where |
|---|---|---|---|
| **A** | `text-[12px] text-[#6a7282]` — small, grey | **12** | DateRangeFilter, DateRangeSelector, ExportFlow, EntitlementDetailPage, ShareDashboardModal, UploadUserListModal |
| **B** | `text-[13px] text-[#0a2333] font-medium` — body size, dark, weight 500 | **18** | TopUpModal, AddBenefitModal, EntitlementManageSheet, ApiKeysFlow |

Style B is body size at weight 500 — **exactly the rule being adopted**, once body
moves from 13px to 14px. So this decision is not an invention: it picks the style
the prototype already uses in more places, and in the newer screens, and retires
the other. Twelve places change; eighteen were already right.

It also matches the product, whose `<label>` renders at 14px weight 500.

### Badge at 12px: what it drags with it

The 10px step covers three different things, not one:

1. **Status badges and pills** — `Badge.tsx`, `StatusPill.tsx`, `ApiKeysTable`,
   `BatchDetailDrawer`, `SettingsRolesTab`, `ProductCard`, `EntitlementManageSheet`,
   `DashboardCanvas`, `TopBar`. The `rounded-full px-2 py-0.5` family.
2. **The PRO and trial marks** — `PaidMark.tsx`, `TrialBadge.tsx`, `PlanBlock.tsx`.
   These are **`h-[18px]` fixed-height chips**.
3. **Uppercase overlines** — `WidgetLibrary`, `FlowViewer`, `OrderDetailPanel`,
   `DocsLayout`, `DeckExport`. Section labels, not badges.

Dropping the 10px step moves all three. Groups 1 and 3 simply grow — badges go from
roughly 16px tall to roughly 20px, which is worth a look on dense table rows.

**Group 2 needs a real change, not a swap.** `PaidMark` and `TrialBadge` are
`h-[18px] px-[7px]` with `leading-none`. 12px text does not fit in an 18px chip
with any breathing room; that height has to grow to about 22px. Flagged here so it
is not discovered as a clipped badge during Stage 3.

**This diverges from the product**, whose `--badge-font-size` is 10px with 1px
letter-spacing. A deliberate departure, since the product's 10px badges are hard
to read.

### Everything now at 12px

Caption, meta, supporting text, table headers (uppercase), badges and overlines all
share one size, separated by weight, case and colour rather than by size. That is
a lot of roles on one step — worth watching in Stage 3, but legitimate: the
distinction they need is emphasis, not scale.

---

## D7b — Badges stay at 10px

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026
**Status:** agreed, and open to revisiting. **Supersedes the badge row of D7a.**

Badge labels keep their 10px. The 10px step stays in the scale.

### The scale, final for now

**Seven steps: 10 / 12 / 14 / 16 / 20 / 24 / 28.**

| Role | Prototype now | Becomes |
|---|---|---|
| Badge | 10px | **10px — unchanged** |
| Caption / meta | 11px | 12px |
| Body | 13px | 14px |
| Label | 12px or 13px | 14px / weight 500 |
| Section heading | 15px | 16px |
| h3 — modal and dialog titles | 18px, 20px | 20px |
| h2 — page title | 22px | 24px |
| h1 — large statistics | 28px | 28px |

Gone: 11px, 13px, 15px, 18px, 22px. Five sizes retired, seven kept.

### Two things this takes off the table

- **`PaidMark` and `TrialBadge` need no change.** They are `h-[18px]` chips with
  `leading-none`; D7a would have forced that height up to about 22px to fit 12px
  text. At 10px they fit as they are, and the PRO mark keeps its exact proportions.
- **No divergence from the product on this point.** `--badge-font-size` there is
  also 10px, so badges now agree rather than deliberately differing.

The uppercase overlines that also sit at 10px — `WidgetLibrary`, `FlowViewer`,
`OrderDetailPanel`, `DocsLayout` — stay where they are too. Nothing asked them to
move, and the brief's default is to port rather than improve.

---

## D9 — Six rulings on colour roles

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026

1. **Every heading is `navy-950`** — h1, h2, h3, section headings, all of them.
   This absorbs `#0a0a0a` in the builder toolbar without needing the
   role-beats-distance argument: it is a heading, so it is navy-950.
2. **Every icon inside an icon-button is one colour.** That colour is
   `--color-text-secondary`, `slate-600 #45556c` — already the most common
   (40 uses) and what CLAUDE.md calls the inactive icon colour.
   **The notifications bell becomes an ordinary icon-button** with a bell in it,
   rather than the one-off it is today at `#525252`.
   Icons that carry a *status* keep their status colour; this rule is about the
   button, not about every icon.
3. **Info icons take `#1447e6`** — `blue-700`, same as info text. `#2563eb` and
   `#3b82f6` (5 uses) come into line.
4. **The grey shift goes ahead** — `#6a7282` → `#62748e` and `#9ca3af` →
   `#90a1b9`, to be reviewed once it can be seen on screen.
5. **Pressed primary is `navy-800` `#0d3c55`.** The palette does not grow below
   950. Noted and accepted that this is *lighter* than the resting navy, so the
   button lightens on press rather than darkening.
6. **Charts are deferred.** Not the priority now.

### Answers to three questions asked alongside

**Where the ENTITLEMENT background `#d1fae5` appears:** the badge itself
(`Badge.tsx:10`), used on **Orders** — `OrderManagementPage.tsx:52` picks
`entitlement` or `discount` per row — and on **Settings · Team** for role badges.
Separately, the same value is the widget drop-zone fill on the dashboard canvas.

**Where the product's `--color-purple-accent: #8200db` is used: nowhere.** It is
declared twice in `:root` and no rule references it; it is not in the JavaScript
either. It sits with three other declared-but-unused accents (`--color-teal-accent`,
`--color-orange-accent`, `--color-green-success`). So there is nothing for the PRO
mark to be consistent *with*, and the question of adopting it falls away.

**Whether a product red is in the palette: no.** Checked all eleven red
primitives against the build. Only `red-50 #fef2f2` appears in the product. The
product's actual reds — `--color-error-text #c70036`, `--color-red-600 #dc2626`,
`--color-red-700 #b91c1c` — are none of them in the palette. So the rule "take the
product's red if it is among the primitives" has no match, and the error red still
needs choosing from `red-600 #e7000b`, `red-700 #c10007` or `red-800 #9f0712`.

---

## D10 — Contrast rules, and success moves to Green

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026

### 1. Text that must be read goes to `muted`

Everything carrying meaning moves to `--color-text-muted` (`slate-500`, 4.76 on
white). `--color-text-light` (`slate-400`, 2.63) is kept **only** for things that
are not required to pass AA: placeholders, disabled text and the like.

Counted across the 95 uses of `#9ca3af`:

| | Count | Goes to |
|---|---|---|
| Text carrying meaning | **74** | `muted` |
| Placeholders | 2 | stays `light` |
| Disabled | 4 | stays `light` |
| Icons | 15 | decide separately — an icon's contrast need depends on whether it carries the meaning alone |

### 2. `--color-bg-hover` becomes its own token

The page background and the hover surface are different roles and get different
tokens, even though both point at `slate-50` today. Separating them now means
they can part company later without hunting through the code.

### 3. Interactive borders must reach 3:1 — against every surface, not just white

Measured against white, `bg-page` and `bg-subtle`, worst case:

| Primitive | Value | White | bg-page | bg-subtle | Worst |
|---|---|---|---|---|---|
| slate-200 | `#e2e8f0` | 1.23 | 1.18 | 1.13 | 1.13 ✗ |
| slate-300 | `#cad5e2` | 1.49 | 1.42 | 1.36 | 1.36 ✗ |
| slate-400 | `#90a1b9` | 2.63 | 2.51 | 2.40 | 2.40 ✗ |
| **slate-500** | `#62748e` | 4.76 | 4.55 | 4.35 | **4.35 ✓** |

**There is nothing between 2.40 and 4.35.** So an interactive border has to be
`slate-500`, which is also the secondary-text colour. Fields will go from hairlines
at 1.2 to clearly drawn outlines. **This is the biggest visual change in the whole
migration** — bigger than the grey shift.

**But it is tightly scoped.** Of the 216 `#e5e7eb` borders in the code:

| | Count | Affected? |
|---|---|---|
| Cards | 83 | no — not interactive |
| Dividers and table rows | 75 | no |
| Other static | 50 | no |
| Hand-rolled on something clickable | 6 | **yes** |
| Input elements | 2 | **yes** |

The real controls go through `fieldStyles.ts` — `FIELD_BASE` (43 uses) and
`CONTROL_BASE` (57) — so **one file plus eight strays** carries the change. The
208 static borders keep `slate-200`.

### 4. Badges in tables become plain text

The ENTITLEMENT / DISCOUNT badges on Orders and the role badges on Settings · Team
should be ordinary text, not badges. **This is a structural change, not a style
one**, so it does not belong in the theme work — logged for Stage 3 or later, and
it makes the ENTITLEMENT-versus-CONFIRMED collision moot on Orders.

### 5. The dashboard builder is out of scope for this analysis

Its colours — including the drop-zone fill — are set aside for now.

### 6. Success is built from Green, not Emerald

| Role | Primitive | Value | Was |
|---|---|---|---|
| `--color-success-bg` | green-100 | `#dcfce7` | `#dcfce7` — **exact, ΔE 0.0** |
| `--color-success-border` | green-200 | `#b9f8cf` | `#bbf7d0`, ΔE 1.5 |
| `--color-success-text` | green-800 | `#016630` | `#166534`, ΔE 4.2 |

**This is nearly a no-op.** `green-800` on `green-100` measures **6.49** — exactly
today's `#166534` on `#dcfce7`. The background does not move at all. Success
changes less than any other status.

(`green-700 #008236` was the alternative — it is the product's
`--color-green-success` and already used five times — but on `green-100` it gives
only 4.50 against `green-800`'s 6.49, so the darker step holds the current look.)

**One consequence worth naming:** this removes the main argument for Emerald v4.
I recommended v4 partly because it gave Success an exact home. With Success on
Green, Emerald's only remaining job is the brand accent and the charts — and
charts are deferred. So the choice now rests on the brand accent alone, which is
the case where **v3 is exact** (`#34d399` *is* v3's `emerald-400`).

---

## D11 — Borders: slate-300 interactive, slate-200 decorative

**Decided by:** Yana, 9 Dec 2026
**Date:** 9 Dec 2026. **Replaces point 3 of D10.**

| | Primitive | Value | Where |
|---|---|---|---|
| `--border-color` | slate-200 | `#e2e8f0` | cards, dividers, table rows — everything static |
| `--border-color-dark` | slate-300 | `#cad5e2` | fields, selects, dropdown triggers, outline buttons — everything interactive |

**This makes the prototype match the product exactly**, whose
`--input-border-color` is `gray-300` — the same value. The divergence noted in
`colour-set.md`, where our fields sat at `#e5e7eb` and theirs at `#cad5e2`,
closes in the product's favour.

**On the 3:1 rule:** `slate-300` measures 1.36 at worst, so a resting border does
not meet WCAG 1.4.11 on its own. Recorded plainly rather than glossed. Two things
soften it: the control is still identifiable by its fill and its label, and on
hover and focus the border goes to `#0a2333`, which is 16:1. It is the resting
state that is quiet. If this needs revisiting it is one value in one file.

---

## D12 — Emerald v3, for the brand accent

**Recommended and proceeding unless countermanded.**
**Date:** 9 Dec 2026

With Success on Green (D10) and charts deferred, Emerald's only remaining job is
the brand accent. That is precisely the case where **v3 is exact**: `#34d399`
*is* v3's `emerald-400`.

The argument for v4 was consistency with the other eight scales plus an exact home
for Success. Success went to Green, so only the consistency argument is left — and
it is outweighed by this: the brand colour should stay the brand colour. A
migration that quietly restates the brand accent as something 6.3 away would be
hard to defend, and it is the one colour where "port, don't improve" has most
force.

**Emerald v3**, eleven steps:

`#ecfdf5` `#d1fae5` `#a7f3d0` `#6ee7b7` `#34d399` `#10b981` `#059669` `#047857`
`#065f46` `#064e3b` `#022c22`

It absorbs five prototype colours exactly, at ΔE 0.0: the brand accent
(`emerald-400`), the ENTITLEMENT badge background (`emerald-100`) and three of the
chart colours (`emerald-200`, `300`, `800`). So when charts come back, the family
is already there.

**The cost, named:** it is the one scale in the palette that is not Tailwind v4.
Anyone reading the palette later will find eight scales from one generation and
one from another. Worth a line in the palette's own documentation.

---

## D13 — The destructive red is `red-700 #c10007`

**Decided by:** Yana, 9 Dec 2026

Both `#dc2626` (40 uses) and `#d4183d` (15) fold into it. It is the closest
primitive to the red in use (ΔE 9.5) and the one with contrast headroom — 6.42
with white text, against the 4.83 that `#dc2626` scrapes by with today.

The red family is now one scale end to end:

| Role | Primitive | Value |
|---|---|---|
| Error surface background | red-50 | `#fef2f2` |
| Error badge background | red-100 | `#ffe2e2` |
| Error surface border | red-200 | `#ffc9c9` |
| **Destructive action** | **red-700** | **`#c10007`** |
| Error badge text | red-800 | `#9f0712` |

Destructive buttons will read deeper and less orange.

---

## D14 — Icons: two levels, and chevrons count as interactive

**Decided by:** Yana, 9 Dec 2026. **Closes the colour set.**

Neutral icons drop from five greys to two:

| Token | Primitive | Value | For |
|---|---|---|---|
| `--color-icon-default` | slate-600 | `#45556c` | the icon in an icon-button, and any neutral icon standing on its own |
| `--color-icon-muted` | slate-500 | `#62748e` | an icon beside muted text, so the pair reads as one unit |

`slate-400` stops being an icon colour except in illustrations.

**Chevrons go to `--color-icon-default`**, not to muted: they are interactive, the
same as an icon-button's icon. So expand, collapse and drill-in arrows take
`slate-600` — 6.92 on white, comfortably past 3:1, which matters because a chevron
is often the only sign that a row opens.

The one icon staying on `slate-400` is the Webhook glyph in the empty state
(`WebhooksSection:17`), which is an illustration.

Semantic icons keep their meaning: error → red-700, success → green-800,
warning → amber-600, info → blue-700, PRO → violet-800.

---

## D15 — White and black join the primitives

**Decided by:** Yana, 9 Dec 2026.

White is added to `primitives.json` as `base.white`. All 45 tokens now resolve to
a primitive with no exceptions — `--color-bg-white` was the last one carrying a
"no primitive" marker.

### Why it was missed

White is used **265 times**: 190 `bg-white`, 54 `text-white`, 15 `border-white`,
6 written out as hex. It never appeared in the 68-colour inventory because that
counted hex literals, and Tailwind spells this one as a keyword. So the real
headline is not 68 colours but 69, and white is the second most-used after
`#0a2333`.

Worth remembering as a method note: **counting hex literals misses every colour
with a keyword.** White was the only one in this codebase, but the same blind spot
would hide `black`, `transparent` and `current`.

### Black is load-bearing and absent

31 uses, all as `rgba(0, 0, 0, α)`:

- the nav rail, widget library and sidebar right borders — `rgba(0,0,0,0.04)`
- every shadow level — `rgba(0,0,0,0.05)` and `rgba(0,0,0,0.1)`
- the product's modal backdrop — `rgba(0,0,0,.5)`

So the four shadow levels and the modal backdrop currently have **no primitive
behind them** — they are free-standing values, exactly what the palette rule is
meant to prevent.

**Added: `base.black #000000`.** Shadows and scrims now reference it at alpha
rather than writing black out each time. The alternative considered and rejected
was tinting shadows with `navy-950` — warmer, more "ours", but a visible change
and a departure from the product. A shadow should be neutral, or it tints
everything beneath it.

`tokens.json` gains an `effect` section of five entries, all alpha over
`base.black`: the hairline at 0.04, three shadow levels at 0.1, and the scrim at
0.5. **Checked in the code: the prototype's modal and drawer backdrop is
`bg-black/50`**, which is the product's `rgba(0,0,0,.5)` exactly — so the two
already agree, and nothing moves.

**The token set is now 50 entries: 45 colour, 5 effect, every one resolving to a
primitive.**

---

## D16 — Four shadow levels

**Decided by:** Yana, 9 Dec 2026. **This completes the style set.**

| Level | Value | Uses | What it is |
|---|---|---|---|
| Subtle | `0 1px 2px 0` · 5% | 10 | sits on the surface: slider handle, chart tooltip |
| Raised | `0 4px 6px -1px` · 10% | 9 | lifted a little: popovers, hover cards, the sheet |
| Overlay | `0 10px 15px -3px` · 10% | 34 | floating: menus, toasts, the rail, the Dev Docs launcher |
| Panel | `0 20px 25px -5px` · 10% | 9 | modals, dialogs, drawers |

Six classes become four levels. Values measured in the running prototype, not read
from `theme.css`, because `theme.css` overrides Tailwind's defaults — these are
single-layer where Tailwind draws two.

**One of the two folds was already a fact.** `shadow-xs` and `shadow-sm` compute
to the identical value, `0 1px 2px 0 rgba(0,0,0,.05)`. Six classes, five real
levels, before anyone decided anything.

**The only real fold is `shadow-2xl` → Panel.** One use, and an outlier: 25%
black where everything else is 10%. That is the sole place on screen where this
decision shows.

**Rejected:** the product's three levels. Its `sm` matches ours exactly, but its
`md` and `lg` are two-layer and softer, and Panel disappears — modals would drop
from 20px to 10px and take the same shadow as a menu, losing the difference
between "floating" and "covering the page". Nine places, visibly changed.

Whether to move to softer two-layer shadows generally is a separate question, not
taken here.

---

## D17 — Where Ant's styles sit in the cascade

**Decided by:** me, 9 Dec 2026, as an implementation detail of stage 1. **Flagged
for Yana** because it governs how stages 2–4 feel to work in.

Ant 6 and Tailwind are both in the tree until stage 5, so something has to say
which wins. `StyleProvider layer` puts Ant's styles in a CSS layer, but **it does
not set where that layer sits** — Ant declares it at runtime, which lands it last
and therefore above everything Tailwind has.

`styles/index.css` pins the order instead:

```css
@layer properties, theme, base, components, antd, utilities;
```

**antd goes after `base`** — otherwise Tailwind's preflight strips the background
and radius off every Ant component. I found this by measuring, not by reasoning:
with antd below `base`, a themed primary button rendered transparent with square
corners.

**antd goes before `utilities`** — so a Tailwind class on a component that has
already been ported still wins. That is what makes stages 2–4 incremental: a
component can become `<Button>` and keep its Tailwind classes, look unchanged,
and shed them one at a time.

Both halves are measured in `theme-check.html`, and both are in the file's
comment so the next person does not undo it.

**When Tailwind comes out in stage 5, this line goes with it.**

---

## D18 — A fourth Vite entry for checking the theme

**Decided by:** me, 9 Dec 2026.

`theme-check.html` → `src/theme-check/` renders every Ant component the theme
touches beside the Tailwind one it will replace. It is not reachable from the
app and is opened directly.

It exists because stage 1 changes nothing on screen — the theme is wired but
nothing uses it yet — so without a harness there is no way to show that it
works, and "it builds" does not count as done. It will also be the thing to
compare against when the Storybook arrives.

---

## D19 — How "nothing changed" was verified in stage 1

**Decided by:** me, 9 Dec 2026, after the screenshot route failed.

The plan was before/after PNGs of all 25 screens. **That did not work, and the
way it failed is worth recording:** `shots.mjs` reads its screen list from a
`SHOTS` environment variable that was passed inline when the baseline was shot
and never saved anywhere. Re-running it without that variable takes **zero**
screenshots, prints `CONSOLE_ERRORS []` and **exits 0** — so it looks like it
worked. I compared the result against the baseline and got "25 of 25 identical",
which was the baseline being compared with a copy of itself. A note is now in
the harness, and the list needs writing down as `shots.json` before the next
before/after pass.

**What was done instead is stronger for this particular change.** Stage 1 adds
no Ant component to any screen, so the only way it could alter the app is
through the `@layer` line in `styles/index.css`. That is testable directly:

1. Collect every **distinct** computed-style signature on the running app —
   twelve properties across fifteen tag types. Distinct signatures, not
   per-element, so a table rendering a different number of rows cannot affect
   the result.
2. `git checkout HEAD~1 -- src/ vite.config.ts`, reload, collect again.
3. Restore and compare.

**Result: 134 distinct signatures, 0 added, 0 removed.** The Ant layer is
present and the app's styling is identical with it and without it.

This is better evidence than a screenshot diff, which compares compressed pixels
and cannot say *why* two images match. It is also narrower: it covers the one
view the app opens on, not all 25. Stage 2 needs the screenshot harness working
properly, since from there the changes are real and visual.

---

## D20 — Four corrections to Ant's defaults

**Decided by:** Yana, 9 Dec 2026, looking at `theme-check.html`.

| | Ant's default | Now | How |
|---|---|---|---|
| Status badge | 6px radius | **fully round**, 9999px | `Tag.borderRadiusSM` |
| Card | rule between title and body | **no rule** | `Card.colorBorderSecondary: transparent` |
| Focus ring | `rgba(2,10,14,0.58)` — near-opaque navy | **`rgba(10,35,51,0.1)`** | `controlOutline` |
| Select chevron | still | **turns over when open** | CSS, no token exists |

The badge and the card are the prototype's own habits: `rounded-full` is what the
badge pattern in CLAUDE.md already says, and the prototype's cards put the title
in the same block as what it names, with no rule across the middle.

The focus ring is the one worth spelling out. Ant derives it from `colorPrimary`
and, because ours is near-black navy, lands on a ring at **58% opacity** — a hard
dark band around the field. The prototype has always rung at a tenth of that:
`ring-2 ring-[#0a2333]/10` in `fieldStyles.ts`, on every control in the product.
`controlOutline` now carries that value, and `Input`/`Select` take `#0a2333` as
the focus border, so Ant matches `CONTROL_BASE` exactly. Measured: border
`rgb(10,35,51)`, ring `rgba(10,35,51,0.1) 0 0 0 2px`.

The chevron is the only one of the four that no token can reach, so it is the
first entry in `styles/antd-overrides.css`. Two notes for whoever reads that
file: the arrow is **`.ant-select-suffix`** in Ant 6, not the `.ant-select-arrow`
most writing about this still names; and its class is doubled to outweigh Ant's
own `transition` on the same element, which would otherwise drop `transform` and
leave the turn instant.

**This is the first time we have changed Ant's behaviour rather than its look.**
The brief says to keep Ant's behaviour until ruled on — this is that ruling, for
this one thing.

---

## D21 — The theme is generated by a script, and where the overrides live

**Decided by:** me, 9 Dec 2026.

`migration/gen-theme.py` builds `antdTheme.ts` from `tokens.json`. It was an
inline command before, which made the file's "GENERATED" header a claim nobody
could check and would have lost D20 on the next regeneration.

**`antd-overrides.css` lives in `src/styles/` and is imported by `index.css`, not
by a `.tsx`.** This is not tidiness. CSS imported from a module is injected when
that module evaluates, which can be **before** `index.css` is parsed. When the
file was imported from `AntProvider.tsx`, its own `@layer antd` block became the
first mention of the layer — and since layer order is fixed by first
declaration, that put `antd` at the bottom, under Tailwind's preflight.

The symptom was quiet and strange: **every Ant control lost its border.** Not the
colour — the width, 0px, on the input and the default button alike. I spent a
while measuring the border *colour*, which was correct the whole time and
irrelevant. The lesson is in the file's comment so nobody repeats it.

---

## D22 — One ring colour, and the card keeps its border

**Decided by:** Yana, 9 Dec 2026. Both correct mistakes of mine from D20.

### One focus ring for everything

Ant keeps **four** ring colours, and D20 only changed one of them:

| | Ant's value | Now |
|---|---|---|
| `controlOutline` — ordinary controls | `rgba(2,10,14,0.58)` | `rgba(10,35,51,0.1)` |
| `colorErrorOutline` — a field in error | `rgba(238,38,38,0.06)` | `rgba(10,35,51,0.1)` |
| `colorWarningOutline` — a field in warning | `rgba(251,203,7,0.23)` | `rgba(10,35,51,0.1)` |
| `colorPrimaryBorder` — the outline on buttons and links | `#3d5159` | `#0a2333` |

The last one is the one I would not have found by reading the theme: buttons and
links do not use a ring at all, they use `outline`, and its colour is a token
Ant derives rather than one anybody sets. It landed on a washed-out slate-navy
that matches nothing in the set.

**The ring says "this has focus". It is not a status.** A red ring on a field
that is already red says the same thing twice and makes focus look like part of
the error. The status is carried by the border and the message.

### The card keeps its border

D20 cleared `Card.colorBorderSecondary` to drop the rule between title and body.
**Ant draws the card's own outline from that same token,** so the card lost its
border as well — it stopped reading as a card at all.

The rule now goes in CSS, where the two can be told apart, and the token is back
to the default so the border returns.

### Inner against outer

The card's spacing now runs **16px from the edge, 4px between the title and the
number**. Ant's own head height and body padding put roughly equal space in both
places, which is what made the title look detached from what it names. Measured:
outer 16, inner 4, and the card within 4px of the prototype's height.

The padding is in CSS rather than tokens because Ant splits it across
`headerHeight`, `headerPadding` and `paddingLG`, and no combination of the three
gives a 4px gap.

**Both card rules have their class doubled**, like the chevron in D20: Ant's own
rules match at equal weight and are written later in the same layer.

---

## D23 — Ant's tint generator cannot be trusted with our colours

**Decided by:** Yana spotted it (the selected row in a dropdown came out mid-grey),
9 Dec 2026. The rule it implies is mine to state.

### What is actually going on

Ant takes a seed colour and **runs a generator** over it to produce the lighter
and darker steps it needs. The generator assumes a seed like Ant's own
`#1677ff` — mid-lightness, well saturated. Every one of ours is the **dark end
of a scale**: `colorPrimary` is navy-950, and each status seed is an 800.

Feed a near-black navy to a generator that expects mid-blue and it returns grey.
That is where `#6c7173` came from — the background of the chosen row in every
dropdown, list and menu in the product.

This was never one bug. The same generator had already produced:

| | Ant's derived value | What it is for |
|---|---|---|
| `#6c7173` | the chosen row, and `colorPrimaryBg` | should be the faintest tint |
| `#639975` | a success background on hover | muddy green-grey |
| `#c9a881` | a warning background on hover | muddy tan |
| `#d1938e` | an error background on hover | muddy pink-grey |
| `#3d5159` | the outline on buttons and links (D22) | washed-out slate |

**The rule: no colour in this product comes from Ant's generator.** We have
eleven scales. Every step Ant needs is set explicitly from them.

### What was added

`tokens.json` gains **18 entries**, all steps along scales already approved:

- `surface.selected` slate-100 and `surface.selected_hover` slate-200 — the
  chosen row. This matches what the product already does for a selection: the
  nav active surface, navy text, semibold. Measured on the fixed dropdown:
  background `#f1f5f9`, text `#0a2333`, weight 600.
- For each of the four statuses, a `bg_hover`, `border_hover`, `action_hover`
  and `action_active` — **the next step along that status's own scale**, the way
  D9 took navy-900 and navy-800 for primary hover and pressed.

The hover step is taken from each status's real base, not a fixed number:
success and warning sit on 100, error and info on 50, so their hovers land on
200 and 100 respectively.

**These 18 are not new colours** — every one is a primitive from the approved
palette, and none is invented. But they are new *tokens*, so if any of the
pairings is wrong, say so and I will change it.

**What this predicts:** more of these will surface as components come into use
in stage 2 and 3. Any Ant surface that looks grey-green, grey-pink or tan is
this generator, not a decision.

---

## D24 — The modal title is a heading, and so is every heading

**Decided by:** Yana noticed the modal title was too small, 9 Dec 2026.

Two separate things were wrong, and the second is the larger one.

**The size.** Ant gives a modal title `fontSize` — **14px, the body size**, the
same as the sentence underneath it. So the title was not a title. The set calls a
modal title h3 (D7a), so `Modal.titleFontSize` is 20.

**The weight.** Chasing that turned up something wider: **Ant renders every
heading at 600**, h1 to h4, not only in modals. Our scale says 700.

That is one token — `fontWeightStrong` — not a rule per component. I had written
a CSS override for the modal title before finding it; the override is gone,
since a token does the job properly and everywhere.

Measured after:

| | Now | The scale says |
|---|---|---|
| h1 | 28px / 700 | 28 / 700 |
| h2 | 24px / 700 | 24 / 700 |
| h3 | 20px / 700 | 20 / 700 |
| h4 | 16px / 700 | 16 / 700 |
| Card title | 16px / 700 | 16 / 700 |
| Button | 14px / 500 | label, 14 / 500 |

**I also checked every other component for the same mistake.** Collected every
`--ant-*-font-size` across the rendered page: 21 of them, and all 21 sit on the
scale. The modal title was the only one given the wrong *role* — not the only
value off the scale, which is a different and easier problem to spot.

**The pattern, three for three now:** Ant's defaults are built around its own
starting point, and each place ours differs shows up as something small and
specific — a grey row (D23), a near-opaque ring (D22), a title at body size.
Finding them by reading the theme does not work. They surface by looking at the
thing on screen, which is what the check harness is for.

---

## D25 — The sentence under a modal title is supporting text

**Decided by:** Yana, 9 Dec 2026.

Ant gives the modal body `colorText`, which in our theme is navy-950 — the same
as the title directly above it. So the explanatory sentence carried the same
weight of colour as the heading and read like a second one.

It now takes `text.secondary` (slate-600 `#45556c`). Measured: sentence
`rgb(69,85,108)`, title still `rgb(10,35,51)`.

**This is a default, not a rule.** A modal body can hold a form, a table, a list
of values — things that should be navy. Those all set their own colour, the way
every modal in the prototype already does (`PaywallModal` has six `#0a2333` to
five supporting; `EditRoleModal` has seven). What is left to the default is the
loose sentence, which is the case this serves. Checked: an element inside the
body that sets its own colour is unaffected.

### Secondary, not muted — confirmed

**The prototype uses `#62748e` here, which is `text.muted`**, one step lighter.
It is consistent about it: `UnsavedChangesDialog`, `DeleteRoleDialog` and
`RemoveMemberDialog` all use it. I raised the discrepancy and Yana chose
`text.secondary` anyway, 9 Dec 2026.

So this is a deliberate departure from the prototype, not a port — **the first
one in the colour work that moves a value rather than renaming it.** It belongs
in the before/after comparisons as an expected change, with the rest of the
stage 0 tidying.

The darker value also sits more comfortably against the white modal: `#45556c`
is 7.0:1 on white, `#62748e` is 4.8:1. Both pass AA; one has room to spare.

---

## D26 — The colour sweep, and what is left for stages 2–3

**Decided by:** me, 9 Dec 2026, answering Yana's question — whether to keep
chasing these details now or wait for stages 2 and 3.

### The sweep

Every `--ant-*` colour variable on the rendered page, checked against
`primitives.json`. **461 Ant variables, 315 of them colours.** Of those, 156
belong to Ant's own thirteen base palettes, which only appear if someone writes
`<Tag color="blue">` — nobody's to answer for.

That left **159 ours, and 17 still coming from Ant's generator:**

- the hover and pressed text colours for primary, success, warning, error, info
- `colorLinkHover` `#28414d` and `colorLinkActive` `#02080d`
- `colorPrimaryBorderHover` `#28414d`
- `colorBorderDisabled` `#d9d9d9` — a stray grey from Ant's own scale
- `colorErrorBgActive` `#c46966` and `colorErrorBgFilledHover` `#d19a97`

**All 17 show only on hover or press.** That is why none had been noticed: the
check harness renders resting states.

All are now set from the palette, each being a step the set already holds.
**Swept again after: 0 off-palette.**

### The answer to the question

**Colour is enumerable, so it is closed now.** Every colour Ant can show is a
variable that can be listed and compared against the palette, mechanically, in
one pass. Discovering those 17 one at a time across stages 2 and 3 would cost a
surprise and a round trip each, for a problem a script settles in one go.

**Roles and behaviour are not enumerable, so they wait.** Nothing could have
told me the modal title was given the body size (D24) or that the card's rule
and its border share a token (D22) — those are about what a value is *for*, and
they only show when a real component sits in a real place next to its real
neighbours.

So: three of the five things Yana caught were colour, and that class is now
finished. The other two were roles, and more of those are coming. Stage 2
reviews should look at **what a thing is doing**, not at whether a value is
right — the values are now checkable by script, and that script should run
whenever the theme changes.

---

## D27 — Stage 1 verified against the screen, and the baseline rebuilt

**Decided by:** me, 10 Dec 2026, as the first step of stage 2.

Stage 1 was verified by computed style, which is strong for a change that puts
no Ant component on any screen but covers only the view the app opens on. With
the harness working again, it can be verified properly.

### The old baseline could not be compared against

It was shot with a step list passed inline and never saved, so there was no way
to know what the steps had been, and several of them had clearly missed — a shot
named `17-topbar-scope-menu` with no menu open is a picture of the page behind
it. It has been replaced: a fresh baseline shot from the **pre-Ant commit**
(`7fe89a5`, the branch point) in a temporary worktree on its own dev server,
using the list that is now written down. Before and after therefore differ only
in the code, not in how they were reached. The old set is gone from the tree and
stays in git history.

### Animations made the harness lie

A modal or menu fades in. A shot taken mid-fade differs from one taken after it
across every pixel the overlay covers — 126,240 pixels on one screen — and the
screen it struck **moved between runs**. Raising the settle fixed one shot and
the flake simply reappeared on another.

Animations are now off for the whole harness, injected before anything is
clicked. That removes the class.

### The result

Comparing the pre-Ant baseline with the current code, screen by screen, by
decoded pixel:

- **22 of 25 pixel-identical**
- 3 differ by 109–286 pixels out of 5.2 million

And the control that makes those three meaningless: **the same code shot twice
differs on 5 of 25 screens**, by up to 11,477 pixels. The harness's own noise
floor is larger than the before/after difference.

**So stage 1 changed nothing visible on any of the 25 screens.** That is now
measured rather than assumed.

### A by-product worth keeping

The pre-Ant code shows the same `DialogOverlay` forwardRef warning in the
console. Yana asked about that warning earlier; it is a Radix primitive's
complaint and predates all of this work. It will go when the dialogs are ported.

---

## D28 — The first component: Button

**Decided by:** me, 10 Dec 2026, within the approved set.

`src/app/components/shared/Button.tsx` now renders Ant's `Button` underneath.
Its own API is unchanged, so all fourteen files that use it switched at once
without being touched. Variants map as: `primary` → `type="primary"`, `ghost` →
`default`, the two pills → the same with `shape="round"`, `text` → `link`.

What stayed in the component is the shape of each variant and the gap between an
icon and its label, which Ant does not add for plain children. Surface, border,
hover, press and focus all come from the theme.

### Three role mismatches, found by measuring

Ant's outline button and ours disagreed in ways the theme could not have
predicted:

| | Ant gave | Set says | Why |
|---|---|---|---|
| label at rest | `#0a2333` | `#45556c` | Ant uses `colorText`; CLAUDE.md puts an outline button's label on the secondary colour |
| label on hover | darkens to `#0b293b` | does not move | the prototype moves only the border |
| border on hover | `#0b293b` | `#0a2333` | D11 puts an interactive border at navy-950 |

All three are now set as `Button` component tokens. Measured after: label
`rgb(69,85,108)` at rest and on hover, border `#cad5e2` at rest and `#0a2333` on
hover and press.

**One I nearly got wrong.** The outline button rests on `#cad5e2`, which is the
prototype's *hover* colour, and I was a step away from "fixing" it — until D11
turned out to say exactly that: interactive controls rest on slate-300, matching
the real product, and the prototype's `#e5e7eb` was the divergence. Checking the
decision first is the difference between honouring it and quietly undoing it.

### What it changed on screen

Shot and compared, 25 screens: **15 identical, 8 changed, 2 noise.** The eight
are exactly the pages that use this button. They changed because the button is
now 40px rather than 36px, which lifts the row it sits in and shifts everything
below — on Orders that is a million differing subpixels for one four-pixel step.
That height is the settled decision recorded above, the largest single visual
change in the migration and an intended one.

Console: one warning, the Radix `DialogOverlay` one that predates the migration.

### Open, and small

**The pills keep 32px.** The style set holds one control height, 40px, and no
second one for a pill, so that 32 is the prototype's number rather than the
set's. Either the set gains a pill height or the pills become 40 like everything
else. Flagging rather than choosing, since inventing a token is the one thing I
was told not to do.

---

## D29 — A badge is not a control

**Decided by:** Yana, 10 Dec 2026, on the pill height left open in D28.

I flagged that `Button`'s two pill variants kept 32px while the set holds one
control height of 40px, and asked which way to go. Yana's answer: **badges are
not controls, they are not clickable.**

That is right, and it closes the question better than either option I offered.

### Two different things, and I had conflated them

- **`Badge`** (`shared/Badge.tsx`, 12 files) is a `<span>` — `rounded-full`,
  10px, thirteen status variants. Nothing clicks it. The control height has
  never governed it and still does not. It is untouched by everything so far:
  no Ant `Tag` is rendered anywhere in the app yet.
- **`Button`'s `pill-active` / `pill-inactive`** are clickable by nature, so
  they *are* controls. But they turn out to be **used nowhere** — declared in
  `Button.tsx` and referenced by no file. Git shows they were used once and the
  usages went.

So what I flagged was dead code, and the pill height was never a live question.
Both variants are removed. Shot and compared after: 21 of 25 identical, 4
differing by 49–276 pixels, all well under the harness's own noise floor.

### The principle, for when badges are ported

**A badge takes its size from its type, not from the control scale.** When
`Badge` becomes Ant's `Tag` in a later stage, `controlHeight` must not be
applied to it — it is a label on a record, sized by the 10px badge step in the
type scale. Ant's `Tag` does not take `controlHeight` by default, so this is a
thing to not break rather than a thing to set.

### A harness note

The dev server went down mid-run. The harness exited 2 and reported `MISS` on
every step instead of saving 25 pictures of a connection error as evidence — the
failure D27 was built to catch, caught on its first real occasion.

---

## D30 — The port is half-done, and the comparison page said otherwise

**Found by:** Yana, 10 Dec 2026, looking at the comparison page.

She said the filter buttons on Orders and Benefit Activation looked unchanged at
36px, and so did the topbar dropdowns and the search fields, while the ordinary
buttons had clearly moved. Measured on Orders, she is right, and for two
separate reasons.

### One: most of those controls are not ported

Only `Button` has moved. Measured at 36px and still hand-rolled on
`CONTROL_BASE` / `FIELD_BASE`:

| | |
|---|---|
| topbar | All projects, Web portal, EN, Production/Test |
| Orders filters | Status, Booking date, Service date, Product type, Benefit type |
| fields | both search inputs |

So the row the ported button sits in is still 36px around it. The consistent
height only arrives when the fields and dropdowns go over.

### Two: four ported buttons are held back by their own `h-9`

`Clear all` renders as `.ant-btn` and measures 36, because its caller passes
`className="h-9 px-3 text-[12px]"`. Tailwind utilities sit after `antd` in the
layer order (D21), deliberately, so a caller's `h-9` beats the theme's 40.

Four callers do this, all on a Clear all in a filter row:
`OrderManagementPage.tsx:198`, `BenefitActivationPage.tsx:180`,
`EntitlementDetailPage.tsx:844`, `BatchDetailDrawer.tsx:209`.

They are not wrong yet — they match the 36px filters beside them today. They
become wrong the moment the filters go to 40, and they come off then, not now.
Taking them off first would put a 40px Clear all next to 36px filters.

### What I got wrong

The comparison page said "the buttons are now 40px" without saying which, or
that most of the controls around them had not moved. It invited a judgement
about a height change that only part of the screen has made. The note now says
plainly that this is an intermediate state and what is still 36px.

**The page is for finding this kind of thing, so it has to be honest about what
it is showing.** A note that oversells the state wastes the one pair of eyes
that can catch the real problems.

---

## D31 — Fields, selects and filters

**Decided by:** me, 10 Dec 2026, within the approved set, after Yana asked for
the heights to line up.

Four shared components now render Ant underneath:

| | Becomes | Files |
|---|---|---|
| `SearchInput` | Ant `Input` with `prefix` and `allowClear` | 10 |
| `Select` | Ant `Select` | 6 |
| `FilterSelect` | Ant `Dropdown` + our ported outline `Button` as trigger | 2 |
| `DateRangeFilter` | its **trigger** only, the same outline button | 2 |

`FilterSelect` keeps a hugging trigger rather than becoming a plain Ant
`Select`, because a filter is named on its trigger (`Status`, then
`Status: Failed`) and sized to its label, which Ant's Select does not do. Taking
the menu from Ant and the trigger from our own button gives both.

`DateRangeFilter` has **only its trigger ported**. Its panel is still two date
fields rather than Ant's calendar: swapping it for `RangePicker` changes how a
range is picked, which is a decision to take rather than slip in with a height
fix.

### Hardcoded sizes removed

Eleven callers set their own height, from when the components had none:

- seven `Select` usages carrying `h-9` / `h-10` / `h-11` with radius, padding
  and text size — one of them `h-11`, so a single screen's field was 44px
- four `Clear all` buttons carrying `h-9`, the ones D30 said would come off
  when the filters moved. They moved, so they came off.

The brief says custom components take values only from theme tokens. These were
exactly that fighting the theme, so removing them is the port, not a tidy-up.

### Verified

Orders' filter row, measured end to end: search, all five filters, Clear all and
Export, **all 40px**. Was 36 for everything but two buttons before.

25 screens shot and compared with the pre-Ant baseline: 15 changed, 10 within
noise. Console: the one pre-existing Radix warning.

### Still 36px, and visible

- the topbar — All projects, Web portal, EN, Production/Test, hand-rolled in
  `TopBar.tsx`
- form fields — 28 raw `<input>` on `FIELD_BASE` across 10 files, which is why
  Settings · General and the modals still mix heights

That is the next piece, and it is the bulk of what is left.

### Two Ant behaviours now on screen

Flagged rather than changed, per the brief's "keep Ant's until ruled":

1. **The dropdown menu rows are roomier** than the prototype's.
2. **The search field's clear ✕ is Ant's**, not the one we drew.

---

## D32 — The topbar and the form fields

**Decided by:** me, 11 Dec 2026, within the approved set, on Yana's "перенось
топбар і поля у формах".

### Form fields

26 raw `<input>` across 12 files became Ant `Input`. Eleven of them carried
their own height — `h-7`, `h-8`, `h-9`, `h-10`, `h-11` — from when the element
had none. Mapping used:

| Was | Becomes | Why |
|---|---|---|
| h-9, h-10, h-11 | default, 40px | these were the standard field, written before the standard was a token |
| h-7, h-8 | `size="small"`, 32px | deliberately smaller than the standard; Ant's own smaller step |

**Date fields stay native.** Twelve of the 26 are `type="date"`. They keep the
browser's own picker rather than becoming Ant `DatePicker`, for the same reason
`DateRangeFilter`'s panel did in D31: a calendar is a different way of picking a
date, and that is a decision to take rather than a side effect of a height fix.

Two fields had a `%` suffix drawn as an absolutely positioned `span` over the
input, held clear by a `pr-8`. They now use Ant's `suffix`, which reserves the
room itself.

### The topbar

- the three scope pickers (projects, channel, language) now use the ported
  outline `Button` as their trigger, as `FilterSelect` does; their own panels
  are untouched
- the search field uses Ant's `prefix` for the magnifier instead of an absolute
  icon over a relative wrapper
- Production / Test keeps its own markup — its amber Test state is not something
  Ant's `Segmented` can express per item — but takes its height from the theme

### `--control-height`

Ant turns only colours into CSS variables, not sizes, so a container that is not
an Ant component has no way to read the control height from the theme. The
generator now also writes `src/styles/theme-vars.css` from the same tokens.json:

    :root { --control-height: 40px; --control-height-sm: 32px; --control-radius: 8px; }

The environment toggle uses `h-[var(--control-height)]`. No component carries a
raw height any more.

### Left at 36px, on purpose

The notification bell, and borderless icon buttons generally. They have no
border, so their height is invisible until hover — it is a hit-target question,
not an alignment one. Changing it is Yana's call, not a port.

### Verified

- topbar, measured: all five controls 40px; the bell still 36
- Settings · General: every field 40px
- the date-range panel on Orders: both fields 40px
- `npm run build` passes, which covers the entitlement screens that are routed
  but hidden from the rail and so cannot be shot
- console: the one pre-existing Radix warning
- 25 screens shot and compared: **all 25 differ**, where 10 were unchanged last
  pass. The topbar is on every screen, so moving it moves everything.

### A finding that is not about this work

Shots 18 and 20 targeted `button[aria-label='More actions']` — the dashboard's
`⋮` menu. That menu no longer exists: it became four icon buttons in **Yana's
own UEP-5378 work of 10 Dec**, which is in the working tree, uncommitted, and
not part of the migration. The selector had been matching nothing and the two
shots were silently landing on plain Analytics; because the pre-Ant baseline was
taken the same way, they compared as identical and said so.

Both shots now click the real controls. Their before/after pairs therefore carry
her redesign as well as the Ant port, and the comparison page says so on those
two cards.

**Nothing of hers is committed here.** D31 swept in
`tasks/UEP-5378-pm-feedback-actions.md` through a `git add -A`; this commit
names its paths.

---

## D33 — The control height is 36, not 40

**Decided by:** Yana, 11 Dec 2026, reversing D6.

D6 set 40 from the real product at client-portal-uat. Yana has looked at it in
the prototype and chosen 36, which is what the prototype always had. The
notification bell goes with it — it was already 36, so it now matches the
standard instead of sitting under it.

One value changed, in tokens.json:

    control.height: 40px → 36px

Everything follows from there: `controlHeight` in the theme, `--control-height`
for our own containers, and every ported control. Nothing else was touched, and
no component needed editing — which is the point of having put the height in one
place in D32.

`controlHeightSM` stays 32. The prototype's smaller fields were 28 and 32; Ant
has one slot below the standard, and 32 keeps the compact date fields exactly as
they were. The two quantity inputs on the entitlement detail page were 28 and
are now 32 — a screen that is routed but hidden from the rail.

### What this did to the comparison

Most screens dropped from roughly a million differing pixels to about 90,000:
the earlier figure was almost all layout shift from 36 → 40, not a change in how
anything looks. What remains is Ant itself — borders, focus, inner padding.

Two screens still differ a lot, both honestly:

- **Settings · General**, 1.67M. Its fields were `h-11`, 44px, the one place in
  the prototype that broke its own rule. At 36 they shrink by 8px each and
  everything below moves up. This is a real visual change, not an alignment fix.
- **Team invite modal**, 514k. Its fields were 40.

### Verified

Measured after the change: topbar 36 across, Orders filter row 36 across
including the bell, Settings · General fields 36, the dashboard actions row 36 —
that last one being Yana's own icon buttons, which were `w-9 h-9` all along.
Console clean.

---

## D34 — Badge, Card and Toasts

**Decided by:** me, 11 Dec 2026, within the approved set.

### Badge → Ant `Tag`

The shape comes from the `Tag` section of the theme — 10px type, the pill
radius, the line height — which was already set in D7b/D29 for exactly this.
D29's point holds: a badge is not a control, and Ant sizes a `Tag` from
`fontSizeSM` and `lineHeightSM`, never from `controlHeight`.

**The thirteen colour pairs stay as the prototype has them**, in a map in the
component rather than read from tokens.json. Two reasons:

- seven of the thirteen — active, low, unlimited, inactive, requested,
  exhausted, payg — have no entry in tokens.json at all, and inventing one is
  the thing Yana asked never to do
- six do have an entry, and **five of those six disagree** with the prototype:
  the token file took them from the real product's scale (`confirmed` text
  `#016630`), the prototype never did (`#166534`). Only `entitlement` matches.
  Reading from the file would change five badge colours nobody asked to change

The whole set is on the theme-check page under "Бейджі — усі тринадцять",
which imports the map from `Badge.tsx` rather than copying it, so it cannot
drift from what renders. The counts there are computed, not written down — they
are what corrected "six" to "five".

That mismatch is worth settling later, as a colour decision, not as a side
effect of a component port.

**A regression I reported that was not one.** I flagged Ant's `Tag` as having
7px of side padding against the prototype's 8, and said it was not a token.
Both halves were wrong, and Yana caught it by asking which part was not a token.

`tagPaddingHorizontal` **is** a `Tag` component token, and it is 8. Ant then
writes `padding-inline: tagPaddingHorizontal - lineWidth` = 7, and pairs it with
a 1px border that is transparent on a filled tag. The border draws nothing but
still occupies its pixel, so the distance from the tag's edge to its text is 8 —
measured, both sides. Ant subtracts the border up front so a tag with one and a
tag without are the same width.

I had compared Ant's `padding` against the prototype's `padding` and ignored the
border between them. Nothing to fix; raising the token to 9 would have made it 9.

### Card → Ant `Card`

Three usages, all item cards standing for one record — a channel, a product
module, the API docs block — which is the case CLAUDE.md says carries its title
inside. Both paddings now come from the theme: `bodyPadding: 20` for the default
and `bodyPaddingSM: 16` for `padding="sm"`, both on the 4px scale.

Two things this surfaced:

1. **The body-padding override was wrong for a head-less card.** D22's
   `4px 16px 16px` assumes a title above. It had been matching nothing, since no
   Ant `Card` was in use anywhere, so the fault only appeared now. It is scoped
   to `.ant-card-head + .ant-card-body`.
2. **`className` has to go to the body, not the card.** In the plain `div` this
   replaced, the outer box and the content box were one element, and the only
   caller that passes a className passes a layout for the contents. On an Ant
   `Card` that className sits outside `.ant-card-body` and lays out nothing — the
   API docs card stacked instead of sitting in a row. Caught by measuring, after
   the pixel count on that screen came out at 1.6M.

The border moves from `#e5e7eb` to `#e2e8f0`, Ant's `colorBorderSecondary` —
which is the static-border value D11 settled.

### Toasts → Ant `notification`

`sonner` is now unused outside `ui/`.

`notification` rather than `message`, because `message` cannot sit at the
bottom, and bottom centre is a deliberate choice: the nav rail holds the bottom
left and the Dev Docs launcher the bottom right. `placement: 'bottom'` keeps it.

Ant's static `notification.success(...)` is outside React and cannot read
ConfigProvider, so it would render unthemed. The supported answer is
`useNotification`, whose api is inside the tree — but a hook needs a component,
and these toasts are raised from event handlers in four files that are not. So
the mounted component hands its api out through the module, and the exported
`toast` keeps the signature the callers already use. **No call site changed.**

**What does change is how a toast looks.** Ant draws a title, a description
under it and a close button, where sonner drew one line with an icon. Flagged
rather than fought — the brief says keep Ant's behaviour until ruled.

### Verified

- badge on Orders: 10px, pill, `#dcfce7` on `#166534`, weight 600
- card on Channels: 12px radius, 1px `#e2e8f0`, 20px body; Product Modules 16px
- the API docs card after the fix: two children, `space-between`, side by side
- a real toast raised from Benefit Activation: bottom centre, text correct
- `npm run build` passes; console has the one pre-existing Radix warning

The Export Management toast fires only in test mode (`if (!inTest) return`),
which is why it looked broken at first. It was not.

---

## D35 — Badges mean a state, and there are five

**Decided by Yana, 11 Dec. Her words, verbatim:**

> бейджі Active і Confirmed обидва є success badges, отже мають убти одного
> кольору (зі шкали green). тут також можуть бути бейджі Completed, Live /
> entitlement не має бути бейджем, як і discount, я вже казала, що хочу, щоб це
> були просто тексти в таблиці orders, а не бейжді / Pending, Low, Requested -
> всі відносяться до warning типу бейджу, тобто мають бути одного кольору (ші
> шкали amber) / Unlimited бейдж має брати значення зі шкали Blue / Inactive,
> Available - має брати значення зі шкали slate, сюди ж відноситься Default /
> Canceled, Exhausted -відносяться до error типу бейджів, тобто мають бути
> одного кольору і брати кольори зі шкали red / PRO бейдж бере кольори зі
> шкали Violet

Thirteen named variants named the same state more than once, in colours that
did not match: Confirmed was `#166534` and Active was `#166534` by luck rather
than by rule, while Pending, Low and Requested were three names for warning.
`BadgeVariant` is now `BadgeTone` with five members — success, warning, info,
neutral, error — and the thirteen names are gone from the type.

`StatusPill` (Benefit Activation) carried its own copy of the same four hexes.
It is now a thin wrapper over `Badge` and holds no colour.

### The one judgement this left open

Yana named the scales, not the steps. Every tone is **`<scale>-100` behind
`<scale>-800`**, one rule with no exceptions, read off `primitives.json`:

| tone | scale | bg | text | was |
|---|---|---|---|---|
| success | green | `#dcfce7` | `#016630` | `#166534` |
| warning | amber | `#fef3c6` | `#973c00` | `#854d0e` |
| info | blue | `#dbeafe` | `#193cb8` | `#1e40af` |
| neutral | slate | `#f1f5f9` | `#1d293d` | `#6a7282` |
| error | red | `#ffe2e2` | `#9f0712` | `#991b1b` |

The rule bites hardest on neutral: slate-800 is much darker than the `#6a7282`
the grey badges wore, so slate-700 was put beside it on `theme-check.html` for
comparison. **Yana ruled on 11 Dec: keep -800.** No code changed — it was
already the proposal — and the comparison is off the page, since a settled
question shown as open invites it to be reopened.

### Two things her instruction did not cover — both since ruled

**Yana, 11 Dec: leave both as they are.**

- **PAYG** — not in the list. Put in warning, which keeps the amber it already
  wore, so nothing was invented.
- **Roles** (Admin, Manager, Viewer, Custom) and the role type in Edit role —
  these are classifications, not states. Under a system where colour means
  state they all read neutral, so **the colour difference between roles is
  gone**. It was there before, and she accepts losing it.

Nothing in the badge set is open now.

### Entitlement and Discount

Out of the Orders table as badges, in as plain text in the BENEFIT cell. The
values are still the data's own `ENTITLEMENT` / `DISCOUNT`, so the cell reads in
capitals where its neighbours are title case. Left as the data has it rather
than changing case silently.

### The check page under-reported itself

Its coverage list was written from memory, so Unlimited was missing from the
info row and a label that does not exist ("In progress") was in it. Yana caught
it. The list is now read off the running app — every badge on Orders, Benefits
Usage, Benefit Activation, Team, Channels, Modules, Developers and Export
Management, grouped by the colour it actually came out as. Nothing landed
outside the five tones. `benefitStatus()` still returns the old variant names,
which looks like a missed rename but is not: that value feeds `STATUS_RANK` for
sorting, never a badge.

Noted while sweeping, not changed: the same state is written two ways in the
data — `ACTIVE` on Team against `Active` on Benefits, and likewise Live and
Success. Labels, not colours.

### Verified

- Orders: 8 badges on the page, all statuses; BENEFIT is text, no overlap at 1440
- Settings · Team: Admin, Manager, Viewer all `rgb(241, 245, 249)`; Active
  green, Invited amber
- Settings · Channels: Live green
- Benefit Activation: Processing blue, Success green, Partial Failed amber,
  Failed red — through `Badge`, not its own palette
- 25 of 25 screens shot, harness exit 0, no page landed wrong
- `npm run build` passes; console has the one pre-existing Radix warning

Ant also wanted `title` rather than the deprecated `message` on notifications;
fixed while here.

### Caught in passing

A first pass renamed the variants with a regex over whole files and turned
domain values into tone names — `product.clientStatus === 'available'` became
`=== 'neutral'`. Reverted and redone by hand, per file. Two files were missed on
the second pass (`BenefitsFlow`, `EntitlementCard`), and because an unknown
`tone` makes `TONES[undefined]` fail to destructure, **Benefits Usage and Dev
Docs rendered blank** — caught by the screenshot harness, which showed two white
pages and 5.9M differing pixels rather than the few thousand a colour change
makes. Fixed before the shoot that counts.

---

## D36 — Badge labels are upper case

**Yana, 11 Dec:** "лейбли бейждів мають бути всі великими літерами."

Done in `Badge.tsx`, not at the call sites: `textTransform: 'uppercase'` beside
the tone's two colours. The data keeps whatever casing it has, and the same
state can no longer read `ACTIVE` on Team and `Active` on Benefits — both come
out 48px wide now, measured.

This also settles the casing split noted in D35, without touching a label.

### Verified

- Benefits: ACTIVE, UNLIMITED, PAY AS YOU GO, INACTIVE - all `uppercase`
- Team: ADMIN, ACTIVE, MANAGER, VIEWER, INVITED
- Developers: COMING SOON
- no badge wraps or overflows its row; Benefits cards measured at 1440
- 25 of 25 screens, harness exit 0, `npm run build` passes

Two modal screens came back 124,348 and 114,863 pixels different and were **not
my change**: shooting the same code again reproduced it, and a third run matched
the pre-change baseline exactly (0 and 0). Neither modal holds a `Badge` - the
PRO mark there is `PaidMark`. A transient focus ring, caught rather than
reported as a result.

---

## D37 — The rest of the shared components, and a correction

**Yana, 11 Dec: "Так, перенось."**

Fifteen components were named as unported. Sorting them first was the useful
part, because most had nothing to port.

### Ported, because Ant has the component

| was | now |
|---|---|
| `SegmentedToggle` | Ant `Segmented`, themed in a new `Segmented` section of the generator |
| `TestModeBanner` | Ant `Alert` with `banner` |
| `TestModeBadge`, `TrialBadge` | Ant `Tag`, amber-100 / amber-800 |
| `PaidMark` | Ant `Tag`, violet-100 / violet-800 |
| Analytics tab strip | its own buttons — see below |

The amber pairs were `#FEF3C7` / `#92400E`, which are not in the approved
scale. They are now the same amber-100 / amber-800 the warning badges carry, so
the strip, the TEST badge and the trial badge read as one state. The banner's
rule is amber-500, the nearest approved step to the `#F59E0B` it had.

**PRO finally takes the violet scale**, which Yana asked for on 11 Dec and D35
did not do: the background was already violet-100 exactly, the text was
`#5b21b6`, which is in no scale we have, and is now violet-800 `#5d0ec0`.

### Not ported, because there is nothing to port

`GrainToggle` (a wrapper over SegmentedToggle), `UpgradeCta` (already on our
Ant Button), `EmptyState`, `ComingSoon`, `IconBox`, `SectionHeading`,
`PageHeader`, `PageShell`, `PanelSection`. These are layout and typography
divs. Ant has no component that is these things, and forcing `Empty` or `Card`
onto them would change the look to no end.

`Skeleton` is the same case — the page skeletons mirror each page's real
layout, which a generic Ant `Skeleton` would replace with something worse. Its
`Bone` took no `style`, so the widths `TableSkeleton` passed were silently
dropped and every bar came out the same; that is why a second, identical
`Bone2` existed below it. One component now, and the widths arrive.

### The Analytics tab strip

shadcn `Tabs` was used here only to hold a value and mark one trigger active —
there is no `TabsContent`. Ant's `Tabs` draws its own nav, ink bar and overflow
menu, and cannot carry the divider between the system five and the custom ones
or the `+` pinned outside the scrolling strip, all of which CLAUDE.md pins
down. So the strip is its own buttons. `aria-selected` was the first attempt
and the active styles never appeared: **Tailwind generated no `aria-selected:`
rules at all** (0 in the document), so the state is a conditional class
instead, which also survives Tailwind's removal.

### The correction

I have said more than once, including to Yana, that **one** shadcn import was
left in the app. That was wrong, and the grep behind it was wrong: it looked
for `components/ui/`, and almost every such import is relative — `../ui/dialog`.
What is actually left:

- `ui/dialog` — **14 files**
- `ui/utils` (the `cn` helper) — 9 files
- `ui/sheet` — 1 file
- `ui/tabs` — 1 file, in the Dev Docs flows

Dialog is the real one: it is what still pulls Radix in, and it is the source
of the "Function components cannot be given refs" warning that has been in the
console all along and that I kept calling pre-existing without reading it.

### Verified

- Daily/Weekly/Monthly: 36px tall, 8px radius, white, 1px `#e5e7eb`; selected
  segment `#f1f5f9` on `#0a2333`
- test mode: banner amber-100 with an amber-500 rule, TEST badge amber-100 /
  amber-800, PRO corner mark violet-100 / violet-800
- Analytics tabs: selected is 2px `#0a2333`, semibold, navy; switching works
- 25 of 25 screens, harness exit 0, `npm run build` passes

The test-mode screen moved by ~985,000 pixels: Ant's banner Alert is 2px taller
than the div it replaced, and everything below shifts. A height difference, not
a broken screen.

**The banner's rule is a box-shadow, not a border.** Every border property on a
banner Alert computes to 0 here — inline, and from the overrides file — with no
rule matching it anywhere in the cascade, while `outline` on the same element
applies. Not diagnosed; a 1px line was not worth unpicking Ant's internals for.

---

## D38 — The ported components have somewhere to be looked at

Yana asked where to see them. They were only visible by hunting through the
app, and two of them — the test-mode strip and the TEST badge — need the
environment context, so they could not be seen at all outside test mode.

`src/theme-check/SharedCheck.tsx` renders every one of them live, imported from
where the app imports them, so the page cannot drift from what ships. The
test-mode pair is wrapped in its own `EnvironmentProvider` with
`defaultEnvironment="test"` and `skipStorage`, which shows them without putting
the whole page in test mode.

The Analytics tab strip is the one thing not on the page: it lives inside
`App.tsx` and does not come out on its own. The row says where to look instead.

Building the page immediately turned up a real deprecation the app had been
carrying: Ant wants `title` on `Alert`, not `message` — the same rename as on
notifications. Fixed.

---

## D39 — Three things Yana caught on the shared-components page

All three were mine, and the page she asked for is what made them visible.

### The crown rode low

Ant's `Tag` is not a flex box, so a bare `<svg>` inside it sits on the text's
baseline rather than centred against it. `align-[-1px]` was me nudging the
symptom. The content is its own `inline-flex items-center` row now; the crown's
centre and the tag's are within 1px, measured.

### The segmented toggle was wrong in three ways

- **The labels were 16px.** A segment is a `<label>`, which comes out at the
  browser's own size instead of inheriting the control's, so the theme's
  `fontSize` never reached it. The rule is in `antd-overrides.css` and takes
  `var(--control-font-size)`, a new variable the generator writes from
  `type.body`, so the number is still in one place. Now 14, the same as the
  date range beside it.
- **The whole container responded to hover, press and focus.** It had
  `CONTROL_BASE`, which carries all three. A segmented control's container is
  not itself a control: only a segment responds, and Ant handles that. It is a
  plain 1px rule now.
- **The segments overflowed the box.** Ant sizes the track from `controlHeight`
  assuming it draws no border; ours adds 1px a side, so 36 became 38 and the
  items pushed past the edge. The Segmented section now takes
  `control.height - 2`, with the reason written next to it. Measured at 36,
  with the selected segment 4px inside on every side.

### The table skeleton had no columns

A flex row of randomly sized bars. It looked fine only while `Bone` silently
dropped the widths passed to it, because every bar then came out the same;
D37 fixed `Bone`, the widths started arriving, and the raggedness it had all
along became visible. **My fix is what exposed it, and I shipped the result
without looking at it.**

It is a grid of `cols` equal tracks now, so every row has the same number of
cells and the columns line up; the bar varies inside its own cell, from a fixed
sequence rather than `Math.random()`, so two renders no longer differ. Measured:
every row 5 cells, first column starting at the same x in all of them.

### Verified

- 25 of 25 screens, harness exit 0, `npm run build` passes
- Analytics: the toggle is the same height and text size as the date range
- console: only the Radix dialog warning D37 names

---

## D40 — No shadow on the selected segment

**Yana, 14 Dec: "segmented button зроби без тіні."**

Ant lifts the selected segment with `boxShadowTertiary`
(`0 1px 2px rgba(0,0,0,0.05)`). The prototype marks a selection by surface
alone, which is what the nav rail does too, so a selection reads the same in
both places. `boxShadowTertiary: 'none'` in the Segmented section — the same
token the Card section already turns off.

### Verified

- selected segment: `box-shadow: none`, `#f1f5f9`, control still 36px
- 25 of 25 screens, harness exit 0, `npm run build` passes

---

## D41 — A segment's count is a number, not a badge

**Yana, 14 Dec: "де сегменти з каунтером, не роби каунтер бейджем, бо він не
влізає в кнопку, може просто писати числом?"**

A segment is 28px tall inside a 36px control. A pill with its own padding and
background leaves nothing around it, so the count was pressing against the
segment's edges. It is plain text after the label now, `#62748e` and
`tabular-nums` so two- and three-digit counts do not shift the segment's width.

The prop is `count`, not `badge` — the old name said the wrong thing about what
it renders, and nothing in the app passes it today, so renaming it cost
nothing. CLAUDE.md carried the old rule (`white on the selected one, #e5e7eb on
the rest`) and now carries this one.

Nothing in the app uses a count at present: the only toggle that did was the
Orders Today / Upcoming pair, taken off the page earlier for not filtering
anything. The 25 screens are pixel-identical, as expected.

### The radius, while it was asked about

Measured live: container **8px**, every segment **6px**, with 1px of border and
3px of padding between them — so a segment sits 4px inside the container.

8px is `control.radius`, shared with buttons, fields and dropdown triggers. The
6px is derived in the generator as `control.radius - 2`, not written out
separately. Strictly concentric would be `8 - 4 = 4`. **Yana, 14 Dec: leave it
at 6.**

---

## D42 — Every dialog is an Ant Modal

**Yana, 14 Dec: "перенось діалоги на Ant Modal."**

Sixteen dialogs in all: the fourteen built on shadcn's `Dialog`, plus
`UnsavedChangesDialog` and `DeleteConfirmDialog`, which were hand-rolled
`fixed inset-0` overlays rather than shadcn. They are dialogs, so they moved
with the rest; the hand-rolled one also lost its own close X, since Ant draws
one and two would have sat side by side.

They share `shared/Modal.tsx`, which takes `open`, `onClose`, `width` and
`label`. Ant brings the overlay, the portal, the close button, focus handling
and Escape. The body is the call site's own markup, unchanged from what
`DialogContent` used to wrap, so each dialog still lays out its own header and
buttons - they differ on purpose, since a destructive confirm should not look
like a form's Save.

`footer` and `title` are `null`: no dialog here uses Ant's built-in pair.
`label` carries the accessible name, because these headers hold an icon, a
title and a description, which Ant's `title` cannot express.

### Two things Ant got wrong for us, and where each was fixed

- **Padding, in the theme.** Ant pads the dialog's own box as well as the body.
  Every dialog here already pads itself, so Ant's 20/24 landed underneath and
  read as a 48px inset. `contentPadding: 0`. The `styles` prop's `content` key
  does not reach it: Ant 6 renamed that node from `.ant-modal-content` to
  `.ant-modal-container`.
- **The close button, in antd-overrides.css.** It sits 16px from the corner, as
  the prototype had it. Ant has no token: it derives the offset from the
  heading-5 line box, its own padding and `controlHeight`, and our 36px control
  height pulls the result to 9.

### One real bug the mechanical pass introduced, and one file it stripped

`ProductionAccessSection` was the only dialog opened by a bare setter
(`onOpenChange={setShowRequestModal}`) rather than the `o => !o && close()`
every other file uses. The rewrite fell through to a fallback and produced
`onClose={() => () => setShowRequestModal(false)}` - a double arrow, so the
modal would never have closed. It was also the only dialog with no padding or
type of its own, relying on shadcn's `DialogContent` and `DialogFooter`
defaults, so it came out unstyled. Both fixed by hand; it now carries the same
header and button row as its siblings, which makes its title 16px rather than
shadcn's 18.

### About the ring in the screenshots

The four modal screens show a focus ring around the close button that **a user
never sees**. Ant focuses the close button on open and styles it with
`:focus-visible`, correctly. The harness clicks through `element.click()`,
which leaves Chrome with no pointer interaction on record, so it treats that
focus as keyboard focus. Checked with a real mouse click in the browser:
`matches(':focus-visible')` is `false` and the computed outline is `none`.

### Verified

- modal container padding 0, width 460 as asked, close button 16/16
- the dialog's own header 76px from the container's left edge: 24 of padding,
  a 40px icon, a 12px gap - unchanged from the prototype
- RemoveMember, InviteMember, ExportFlow's paywall and ProductionAccess opened
  and read in the browser; the other twelve through the 25-screen run
- 25 of 25 screens, harness exit 0, console clean, `npm run build` passes

### Still on shadcn

`ui/sheet` in one file (`EntitlementManageSheet`), `ui/tabs` in Dev Docs, and
`ui/utils`'s `cn` helper in nine. Radix is no longer pulled in by any dialog.

---

## D43 — the last of shadcn

**Decided:** Claude, 14 Dec, on Yana's "доробляй решту shadcn — sheet, tabs і
`cn`". Nothing in `src/app/components/ui/` is imported any more, and the folder
is gone with it.

### The panels

Two files were on `ui/sheet`, not one: `BatchDetailDrawer` (920px, Benefit
Activation) and `EntitlementManageSheet` (420px). Both now go through
`shared/Drawer.tsx`, the drawer's answer to `shared/Modal.tsx`.

The header goes to Ant rather than into the body, which is the one place the
two wrappers differ. A Modal draws its close button wherever it likes, so the
dialogs keep their header in `children`; a Drawer draws none outside its own
header, so a header left in the body would have meant hand-rolling the X back.
Ant 6 takes `closable={{ placement: 'end' }}`, which puts it on the right where
the sheets had it.

`size`, not `width`: in Ant 6 the Drawer's `width` is deprecated and warns in
the console, because the same prop is the height of a top or bottom drawer.

### Where the two values went

The header's 20px and the body's 0 are in `antd-overrides.css`, not the theme.
Ant has no Drawer token for either: the header reads the global `padding` and
`paddingLG` and the body `paddingLG`, so moving them in the theme would change
every other component for the sake of two panels.

### What changed, on purpose

| | the sheet | now | why |
|---|---|---|---|
| close button | 16×16, 16 from the top corner | 24×24, 32 from the top, 20 from the right | it lives in Ant's header now, so the header's own padding places it and it is centred against two lines of text |
| panel edge | 1px `#e5e7eb` plus `shadow-lg` | Ant's drawer shadow, no border | elevation is Ant's own, and `boxShadowDrawerRight` is a token if it ever needs changing |
| header rule | `#e5e7eb` | `#e2e8f0` | the theme's `colorSplit`, the same one the card's divider reads |
| manage panel's title | shadcn's default 16px semibold | the same, written out | and its line under it takes `#6a7282`, the design system's tertiary text, where shadcn had `--muted-foreground` |

The 6px between a drawer's title and the line under it is shadcn's `gap-1.5`,
and it is kept: both headers wrap their two rows in a `flex-col gap-1.5`, so
the header is 89px tall exactly as before rather than 83.

### The tab strip in Dev Docs

`ApiKeysFlow` drew a Settings tab strip with `ui/tabs` — fixed to one value,
no `TabsContent`, every shadcn class overridden back out. It is a picture of a
page, so it is now made of what that page is made of: the same buttons and the
same classes `App.tsx` uses for the Analytics strip, for the reason recorded
there (Ant's Tabs draws its own nav and ink bar). `aria-selected` says what
`data-[state=active]` used to.

Worth knowing: the real Settings page has no tab strip at all any more — its
sections are sub-items in the rail. The frame is a picture of a screen that
has moved on. That is a question for the Dev Docs, not for this migration.

### `cn`

It moved from `ui/utils.ts` to `shared/cn.ts`, unchanged, and the eleven files
that import it follow. It is not shadcn: `clsx` and `tailwind-merge` are two
small libraries of their own, and the merge is what lets a usage override a
component's own utility — `<Button className="h-9 py-0">` wins only because of
it. It belongs to Tailwind, so it goes when Tailwind does.

### Dependencies

35 packages left `package.json`: 29 `@radix-ui/*` and `class-variance-authority`,
`cmdk`, `embla-carousel-react`, `input-otp`, `next-themes`, `react-day-picker`,
`react-resizable-panels`, `sonner`, `vaul`. `component-map.md` had already
marked them "delete with the primitives". `npm ls @radix-ui/react-dialog` now
returns empty: nothing in the tree depends on Radix.

Not touched, and not this task's to touch: `@mui/*`, `@emotion/*`, `react-router`,
`react-dnd`, `motion`, `date-fns`, `react-slick`, `react-popper`, `@popperjs/core`,
`react-responsive-masonry`, `react-hook-form` are all unimported too, but they
came in with the Figma export rather than with shadcn. Separately, `react` and
`react-dom` are not declared at all and arrive transitively — pre-existing, and
worth fixing before anyone installs from scratch.

### Verified

- `BatchDetailDrawer` opened in the browser: panel 920×900 flush right at 520,
  header 89 with 20px padding, body padding 0, close 24×24 at 32/20, Escape
  closes it, no new console errors
- `EntitlementManageSheet` was dead code — nothing in the app rendered it, only
  a Dev Docs sentence named it. Mounted on the theme-check page long enough to
  measure (420 wide, header 92, body padding 0, every section intact), then the
  mount was removed. **Deleted on Yana's word, 14 Dec — see D45.**
- the Dev Docs strip measured: 13px, Developers at 600 and `#0a2333` over a 2px
  navy underline, the rest 500 and `#6a7282`, strip rule `#e5e7eb`
- 25 of 25 screens, harness exit 0, `CONSOLE_ERRORS []`, `npm run build` passes
- against the previous Ant baseline, three screens moved: 18, 20 and 25, all
  three the same paywall reached three ways, all three the UEP-5378 copy
  committed earlier today — **not this step**. Nothing else moved above the
  noise floor. Neither drawer nor the API-keys frame is among the 25, so that
  run says nothing broke elsewhere; the drawers were checked by hand instead

---

## D44 — one close button

**Decided:** Yana, 14 Dec — "хрестик в модалці і в панелі має бути однаковий".

D43 had left them different, and the entry said so: the dialog's X was a 36px
control pinned 16 from the corner, the drawer's a 24px glyph standing in the
header's flow, centred against two lines of text at 32 from the top. That was
Ant's own layout, carried over rather than decided. Yana's call makes it one
button, and the dialog's is the one that wins — it is the one the prototype
drew and the one four screens of the baseline already show.

The two now share a rule, which is the point: a single selector sets the
corner, the size and the radius for both, so neither can drift from the other
without the other moving too.

```
.ant-modal .ant-modal-close.ant-modal-close,
.ant-drawer .ant-drawer-close.ant-drawer-close { … }
```

No raw numbers in it. The size reads `--control-height` and the radius
`--control-radius-sm`, both generated from `tokens.json` — and they are the
right two, because Ant builds the dialog's close from exactly those tokens
(`modalCloseBtnSize: token.controlHeight`, `borderRadius: borderRadiusSM`).
`--control-radius-sm` is new in `gen-theme.py`, from `radius.md`.

Three things are the drawer's alone, because Ant builds it differently:

- it leaves the header's flow (`position: absolute`), or it could not reach a
  corner at all
- out of the flow it no longer makes room for itself, so the header reserves
  the width on its end: `padding: 20px 60px 20px 20px` — 16 of corner, a 36px
  button, 8 of gap. Without it a long file name runs under the X
- the dialog's hover and active backgrounds, which Ant gives the dialog's
  close and not the drawer's. They read `--ant-color-bg-text-hover` and
  `--ant-color-bg-text-active`, Ant's own

**A bug this turned up.** The header's padding was set in two rules — D43's
`padding: 20px` written later in the file than D44's `padding-inline-end` — and
the shorthand reset it, so the title ran under the X. The two are now one rule.
It is the same trap the file's own header warns about with doubled classes:
inside one layer, equal weight means the later rule wins.

### Verified

- dialog and drawer measured in the browser, the same four values on both:
  36×36, 16 from the top, 16 from the right, radius 6, icon 16px, `#62748e`
- drawer header 89 tall with `20px 60px 20px 20px`, 8px between the title and
  the X
- 25 of 25 screens, harness exit 0, `CONSOLE_ERRORS []`, build passes
- **nothing moved above the noise floor** against the previous baseline: the
  shared rule gives the dialog the values it already had


---

## D45 — the dead Manage panel is deleted

**Decided:** Yana, 14 Dec, on the question D43 left open.

`EntitlementManageSheet.tsx` is gone. It drew a 420px panel for one benefit —
cap, the 80% and 90% alerts, recipients, recent activity — and nothing in the
app opened it. Everything it offered has lived on `EntitlementDetailPage` for
a while, where the alerts were reworked earlier the same day.

It was ported to Ant in D43 rather than dropped there, which was the right
order: porting it cost one file and kept the "no shadcn left" claim true and
checkable, while deleting it was Yana's call to make and not a side effect of
a migration step.

The Dev Docs paragraph that used it as evidence — *this has existed before,
and one of the two should go* — is corrected rather than removed: it now says
which of the two went. The argument it supports is unchanged.

### Verified

- no reference left anywhere in `src/` except that one sentence of prose
- 25 of 25 screens, harness exit 0, `CONSOLE_ERRORS []`, build passes, and
  nothing moved above the noise floor — as expected for a file no screen
  could reach

---

## D46 — Storybook

**Decided:** Yana, 14 Dec — "тепер давай Storybook". Stage 4 of the plan.

Storybook **11.0.5** with `@storybook/react-vite`, `npm run storybook` on port
6006. It reads the project's own `vite.config.ts`, so Tailwind, the plugins and
the aliases are whatever the app uses and nothing about the build is restated
in `.storybook/main.ts`.

Installed by hand rather than with `storybook init`, which scaffolds example
stories and edits the vite config — this way nothing landed that was not asked
for.

### The decorator is the point

Every story is wrapped in `AntProvider` — the app's own provider, imported from
`src/app/theme/`, not a copy — and `preview.tsx` imports `styles/index.css`
exactly as `main.tsx` does. So a story is not a likeness of a component; it is
the component, under the same theme, with nothing to keep in step by hand. If a
token moves, the stories move with it.

`index.css` must stay the first thing in the preview that mentions the `antd`
layer, for the reason that file's own header gives. Verified rather than
assumed: a ghost button measured in Storybook and in the running app gives the
same four values — 36 tall, 8 radius, `#cad5e2` border, Cabin 14.

### What is in it

Fourteen components, grouped the way the product reads rather than
alphabetically: **Controls** (Button, Select, FilterSelect, SearchInput,
SegmentedToggle), **Surfaces** (Card, EmptyState), **Status** (Badge, test
mode), **Commercial** (PaidMark, TrialBadge), **Overlays** (Modal, Drawer),
**Loading** (TableSkeleton).

Stories are kept thin on purpose — `<Button variant="primary">`, not a page
built out of utilities. Tailwind is still in the components and comes out in
stage 5; a story that only names a component and its props survives that,
a story that lays out a scene does not.

The `Badge` *Every tone* story is the one exception worth having: the whole
status vocabulary in one view, each tone against the states it is for. That is
the thing a design system is asked for and a running app cannot show.

**In Storybook 11 the story order lives in `main.ts` as `storySorts`**, not in
preview's `options.storySort`. Every example still writes the second one, where
it is read by nothing and fails silently — it was written that way here first,
and the sidebar simply ignored it.

### A side effect worth knowing

The JSDoc on a component's props becomes its documentation: `Drawer`'s note
about `size` versus the deprecated `width` is rendered in the Controls table
without being written twice.

### TypeScript enters the project

`typescript` is a devDependency for the first time, because
`@storybook/react-vite` requires it as a peer, with `@types/react` and
`@types/react-dom`. Pinned to 5.9 rather than the current 7.0: nothing here
needs 7, and react-docgen is the part that would feel a rewrite first.

**This does not type-check anything.** `npm run build` is still `vite build`,
which transpiles and does not check types. The project still has no
`tsconfig.json`. If type-checking is wanted that is its own decision, and it
would surface whatever has been accumulating unchecked.

### Verified

- Storybook starts clean, all 14 components in the sidebar in the intended
  order, console empty
- Button measured in Storybook against the same button in the app: identical
- Drawer opened from its story: panel 920, close 36×36 at 16/16, header
  `20px 60px 20px 20px` — the D44 rule reaches Storybook
- Modal opened from its story: container 460, padding 0, close 36×36 at 16/16.
  Measure it less than a second after the click and the numbers come out ~15%
  small: that is Ant's zoom-in still running, not a layout fault
- `npm run build-storybook` completes; the output is 8.4MB and is gitignored
- the app itself is untouched: `npm run build` passes and two harness runs are
  clean, one of them flagging a single screen just over the 2000px noise floor
  and the other flagging none — which is the noise floor behaving as D27
  described it

### Not done, and deliberately

- **Nothing is published.** `build-storybook` was run to prove it works; where
  it gets hosted is Yana's call
- **`theme-check.html` stays, alongside Storybook** (Yana, 14 Dec). The two do
  not do the same job, and the split is not where it looks:

  `ThemeCheck.tsx` imports **bare Ant components** — `Button`, `Input`,
  `Select`, `Modal`, `Tag`, `Alert`, `Card` straight from `antd`. It shows what
  the theme does to Ant *before* any wrapper of ours touches it, which is the
  one question Storybook cannot answer: every story there is a wrapper. That
  half earns its keep.

  `SharedCheck.tsx` and `BadgeCheck.tsx` import our own shared components, and
  those Storybook now covers properly, with states and controls. That half is
  genuinely duplicated.

  Both pages read the same `AntProvider` and the same `index.css`, so neither
  can quietly disagree with the product. What they *can* do is disagree with
  each other — a component added to `shared/` appears in neither until someone
  adds it. If they ever drift, Storybook is the one to trust: it is wired to
  the components, while `SharedCheck` is a page someone has to remember to
  extend.
- no a11y addon, no visual-regression service, no stories for the page-level
  components — those are compositions, not components, and the harness already
  covers them

---

## D47 — A documentation page per component

**Decided:** Yana, 14 Dec — "до кожного компоненту сторібуку я хочу також
додати сторінки з документацією", pointing at Atom DS as the shape to follow.

Fourteen MDX pages, one per component, beside its stories:
`Button.mdx` next to `Button.stories.tsx`.

### Where the content comes from

Not from reading the components and describing what they do. Almost every page
is assembled from **`CLAUDE.md` and `decisions.md`** — the rules and the
reasoning that already exist and that nobody outside this repo can see. The
component's own comments supply the rest; several were written as explanations
already and move across nearly whole.

So the pages say *why*, which is the only part a developer cannot get by
reading the source.

### One shape, repeated

1. the component, one sentence
2. a live example — `<Canvas>`, so it cannot go stale
3. **when it is the right control**, and when it is not: `Select` vs
   `FilterSelect`, a segmented toggle vs a filter, a badge vs plain text
4. the rules, as Do / Don't
5. `<Controls />` — the props, generated
6. **Decisions behind this** — the D-numbers, so a reader can go find the
   argument

Point 3 is the one that earns its keep. Most of these components have a
near-neighbour they get confused with, and that confusion is what the pages
are for.

### Tables needed a plugin

MDX ships without tables — plain Markdown has none, and GFM is the extension
that adds them. Every page here leans on at least one, and without
`remark-gfm` wired into `mdxPluginOptions` the pipes render as pipes. Added as
a devDependency.

### Marked as undecided, not papered over

`EmptyState.mdx` carries an **open question** rather than a rule: the component
has one shape and the product uses it both for "nothing here yet" and for
"nothing matches these filters", which want different words and different
actions. Offering *Upload user list* to someone with 4,000 uploads and a filter
typo is the failure a second variant would prevent. Whether that is worth
building is Yana's call, and the page says so in those terms.

### In English

Like `CLAUDE.md`, `decisions.md` and every comment in the repo. The readers are
the DragonPass developers.

### Verified

- all 14 pages compile: `npm run build-storybook` completes and the built
  `index.json` lists 14 `--docs` entries
- tables render as tables (4 of them on the Button page)
- `<Controls />` resolves even a generic component's props — `SegmentedToggle`
  lists `options*`, `value*`, `onChange`, `ariaLabel*`
- the `No Preview` heading present in the DOM of every docs page is Storybook's
  own hidden error scaffold, 0×0 and not displayed — not a failure

### Not done

- **Atom DS was not consulted.** The share link needs a claude.ai sign-in,
  which is Yana's to give. The structure above comes from this repo's own
  material instead

---

## D48 — Button states, and `ghost` becomes `outlined`

**Decided:** Yana, 14 Dec. **Replaces D28.**

### The values

| | Rest | Hover | Press |
|---|---|---|---|
| **Primary** | `#0a2333` fill | **`#0e5475`** fill | `#0d3c55` fill |
| **Outlined** | `#cad5e2` border, `#45556c` label | **`#045477`** border *and* label | **`#063e56`** border *and* label |
| **Text** | `#0a2333` label, no surface | **`#045477`** label | **`#063e56`** label |

Three things changed, and each is a real change of rule rather than a new
number in the same slot:

1. **The outlined button's label moves now.** D28 held it still at the
   secondary colour and moved only the border. Label and border now take the
   same colour in both states, so the control reads as one thing.
2. **The text button has states at all.** It had a resting colour and nothing
   else. It now shares the outlined button's two state colours, which makes the
   two one family — the only difference left is that one has a border to
   colour.
3. **The text button has no surface in any state.** Not at rest, not on hover,
   not on press. Our text button is Ant's `link` type, whose
   `linkHoverBg` is `transparent`; Ant's *other* text-ish type carries
   `textHoverBg: #f1f5f9`, which is why this is worth stating rather than
   assuming.

`#0d3c55` on press is unchanged, so D9 still holds: the primary button is
lighter on press than at rest. The ramp now runs darkest at rest, lightest on
hover, mid on press.

### Two of the three colours are not on the navy scale

This is the part to look at twice.

| Given | Nearest primitive | Off by |
|---|---|---|
| `#0e5475` | **navy-700 `#0e5475`** | nothing — it *is* navy-700 |
| `#045477` | navy-700 `#0e5475` | red channel only, 14 → 4 |
| `#063e56` | navy-800 `#0d3c55` | red 13 → 6, green 60 → 62, blue 85 → 86 |

Neither `#045477` nor `#063e56` appears in `primitives.json`, in
`product-tokens.json`, or in the UAT inventory. They are the first entries in
`tokens.json` that name no primitive — every other value there resolves to one,
which is the whole point of that file.

They are recorded as `["literal", "#045477", …]` with the near-miss named in
the note, so the exception is loud rather than silent. **Whether they should be
these values or navy-700 / navy-800 is Yana's to confirm** — the pattern (one
exact hit, two near-misses in the same two slots) looks like values taken from
a scale slightly different from ours.

### The rename

`ghost` → `outlined`, because that is what it is: a bordered button, not a
transparent one. Ant's own name for the variant is `outlined` too, so the
wrapper and the library now agree.

32 call sites in 20 files, plus the stories, the docs page and `CLAUDE.md`.
The local variable named `ghost` in `DashboardCanvas.tsx` — a drag placeholder,
nothing to do with buttons — was left alone.

### Verified in the browser, not assumed

Hovered each of the three buttons and measured:

- primary fill on hover `rgb(14, 84, 117)` = `#0e5475`
- outlined on hover: border **and** label `rgb(4, 84, 119)` = `#045477`
- text on hover: label `#045477`, background `rgba(0, 0, 0, 0)`

Press states read off the live custom properties, in both Storybook and the
running app: `--ant-button-default-active-color` and
`--ant-button-default-active-border-color` are `#063e56`,
`--ant-color-link-active` is `#063e56`, `--ant-button-link-hover-bg` is
`transparent`.

### Still open, and now wider

`CONTROL_BASE` in `fieldStyles.ts` hovers to `#cad5e2`. An Ant outlined button
now hovers to `#045477`. The gap flagged earlier between the hand-rolled
controls and the themed ones did not close with this change — it grew.

---

## D49 — Focus and disabled, for all three buttons

**Decided:** Yana, 14 Dec — "для всіх кнопок розроби і покажи focus та
disabled". Shown as `Controls → Button → Every State`: three variants against
five states in one grid.

### Focus: unchanged, and that is the decision

2px solid `#0a2333`, outside the button, on `focus-visible` only. The same ring
on all three variants, and the same ring every field and dropdown in the
product gets — D20.

**Focus deliberately did not follow hover and press into `#045477`.** D48 moved
those two for buttons; the ring appears on controls that have no hover colour
of their own, so a button-only ring colour would cost the one thing that makes
focus recognisable across a screen. Verified by tabbing through all three
variants: every one reports `rgb(10, 35, 51) solid 2px`.

Worth knowing: the 10%-opacity `controlOutline` in the theme is for **fields**.
Ant gives buttons a solid outline from `colorPrimaryBorder` instead. Two
mechanisms, one intention — nothing is broken, but a search for "the focus
ring" finds two answers.

### The one change: the text button's ring gets room

A text button carries no horizontal padding (`px-0`, so it sits flush in a
filter row). At a 1px offset the ring came out hugging the word. It is now 3px
on that variant alone; colour and width are untouched, so it still reads as the
same ring.

One rule in `antd-overrides.css`. The selector is doubled and repeats
`:not(:disabled)` on purpose: Ant's own rule is
`:where(…).ant-btn:not(:disabled):focus-visible`, which scores **(0,3,0)** —
`:where()` contributes nothing but the two pseudo-classes do. A single class
plus `:focus-visible` ties that and then loses on source order, which is
exactly what happened on the first two attempts: the override sat in the
cascade looking correct and changed nothing.

### Disabled: already on the right primitives

| | Fill | Border | Label |
|---|---|---|---|
| Primary | `#f1f5f9` slate-100 | `#e2e8f0` slate-200 | `#90a1b9` slate-400 |
| Outlined | `#f1f5f9` slate-100 | `#e2e8f0` slate-200 | `#90a1b9` slate-400 |
| Text | none | none | `#90a1b9` slate-400 |

Measured, not assumed. Nothing needed changing: `colorTextDisabled` is already
`text.light` (slate-400, whose token note says "placeholders and disabled only
— does not meet AA, by design"), `colorBorderDisabled` is already
`border.default` (slate-200, the *static* border — a disabled control is not
interactive), and Ant's disabled fill lands on slate-100, which is
`surface.subtle` and the value this set would have picked anyway.

**Primary and outlined are identical when disabled**, and that is left as it
is: a disabled control need not advertise the variant it would have been, and
one disabled appearance is easier to learn than two. Flagged rather than
changed, since it is a judgement and not a bug.

### Still open

`#045477` and `#063e56` are still recorded as literals. Yana's rule, given with
this task: every hex resolves to a primitive, and one that is missing gets
added the way she says — so these two are waiting on that, not on a guess.

---

## D50 — The two state colours come off the scale

**Decided:** Yana, 14 Dec — "їх не треба вносити в шкалу, треба щоб кольори
були вже зі шкали; якщо цих кольорів немає, запропонуй підходящі", and the
pair below confirmed the same day: "так, беремо".
**Replaces the literals in D48.**

She also checked the navy scale itself against the source on 14 Dec. All
eleven steps match `primitives.json` exactly — so navy-700 and navy-800 here
are the same two values she was reading.

| | D48 had | D50 has | Away by |
|---|---|---|---|
| hover | `#045477`, literal | **navy-700 `#0e5475`** | ΔE2000 **0.55** |
| press | `#063e56`, literal | **navy-800 `#0d3c55`** | ΔE2000 **1.57** |

### Why these two and not others

Both were chosen by measuring, not by eye. Against every step of every scale in
`primitives.json`, navy-700 and navy-800 are the nearest by a wide margin — the
runners-up sit 8–9 away, which is a whole step of the scale (navy-700 → navy-800
is 8.02, navy-800 → navy-900 is 6.39).

So there was no judgement call about *which* primitive. The only question was
whether the distance is small enough to accept, and it is: a ΔE2000 of 0.55 is
below the threshold at which a difference is visible at all, and 1.57 is a fifth
of one step on this scale — visible only against a swatch of the original, never
on a screen.

### What falls out of it

The hover and press colours are now the **same two values the primary button
already used**. One hover colour and one press colour cover all three variants:
the primary wears them as a fill, the outlined and text buttons as border and
label.

That is a better rule than the one it replaces. A button at rest says which
variant it is; a button under the cursor says it is under the cursor, in the
same colour everywhere.

They are still their own token pair, `interactive.hover` / `interactive.press`,
rather than a reach into `primary.*` — so the two can part later if they need
to. `surface.hover` and `surface.page` are kept apart for the same reason and
currently hold the same value.

### Verified

- `tokens.json` contains **zero** `"literal"` entries; every value names a
  primitive again
- all six custom properties read navy-700 / navy-800 in the browser:
  `--ant-color-primary-hover`, `--ant-color-primary-active`,
  `--ant-button-default-hover-color`, `--ant-button-default-active-color`,
  `--ant-color-link-hover`, `--ant-color-link-active`
- the outlined button hovered live: border **and** label `rgb(14, 84, 117)` =
  `#0e5475`

---

## D51 — The state sheet is a specimen, not a demo

**Decided:** Yana, 14 Dec, looking at the grid from D49: "в цій частині
документа ми не показуємо інтерактивність, а тільки стани статично, тобто якщо
я наведу на праймарі кнопку в спокійному стані, то вона тут не має змінитись",
and "стан Rest має називатись Default".

### Two faults, one of them mine and invisible

**The Hover and Press cells were not showing hover and press.** They looked
exactly like Default, which is how Yana spotted it — from the picture, not from
the code.

The cells re-pointed `--ant-color-primary` at `--ant-color-primary-hover` on a
wrapper around each button, on the assumption that the variable would cascade
in. It does not: Ant 6 **re-declares its component variables on the element
itself** — `.css-var-r0.ant-btn { --ant-color-error: …; … }` — so anything set
on a parent is shadowed by the button's own declaration. The override was
inert, and inert in the quietest possible way: the grid rendered, every cell
looked like a real button, and three of the five columns were lying.

Now each cell sets the properties that state actually moves — `background`, or
`borderColor` and `color` — inline on the button, where nothing can shadow it.
The *values* are still `var(--ant-button-default-hover-color)` and the rest, so
a cell still cannot drift from the live button. What is written out by hand is
only the mapping of state to property, one line each.

**And the sheet was live.** Hovering the Default cell changed it, which defeats
the sheet: you could never see Default and Hover at the same time, which is the
only reason to draw a grid. Every button now takes `pointer-events: none` and
`tabIndex={-1}`.

### Rest → Default

The first column, and the first row of the states table in `Button.mdx`.

### Verified

Measured all fifteen cells. Each column now differs from the one before it:

| | Default | Hover | Press |
|---|---|---|---|
| Primary fill | `rgb(10,35,51)` | `rgb(14,84,117)` | `rgb(13,60,85)` |
| Outlined border + label | `rgb(202,213,226)` / `rgb(69,85,108)` | `rgb(14,84,117)` | `rgb(13,60,85)` |
| Text label | `rgb(10,35,51)` | `rgb(14,84,117)` | `rgb(13,60,85)` |

— which is navy-950, navy-700, navy-800, as D50 set them. Every button reports
`pointer-events: none` and `tabIndex: -1`.

### The lesson worth keeping

A documentation page that renders without error is not a page that is correct.
This one was wrong for two turns and looked right the whole time. Anything in
Storybook that claims to show a state should be measured cell by cell, the same
way a screen is.

---

## D52 — A disabled outlined button has no fill (superseded by D176)

**Decided:** Yana, 14 Dec — "outlined disabled button також не має мати фону
взагалі". **Amends the disabled table in D49.**

| | Fill | Border | Label |
|---|---|---|---|
| Primary | `#f1f5f9` slate-100 | `#e2e8f0` slate-200 | `#90a1b9` slate-400 |
| Outlined | **none** | `#e2e8f0` slate-200 | `#90a1b9` slate-400 |
| Text | none | none | `#90a1b9` slate-400 |

Ant pours `colorBgContainerDisabled` into every disabled container. That is
right for the primary — it is a filled button, so disabled is simply a quieter
fill — and wrong for the outlined one, where a grey fill turned it into a
filled button at the exact moment it should be least assertive.

The border and the label still mute, so it reads as disabled without changing
shape. **Disabled mutes a button; it does not reshape it.**

### Scoped to the variant, not the token

One rule in `antd-overrides.css` on `.ant-btn-variant-outlined:disabled`, with
the class doubled as the file's convention requires. The global
`colorBgContainerDisabled` is untouched, so it still serves the primary button
and every disabled field in the product — those are containers and should keep
their fill.

### Transparent, not white

`background: transparent`, so whatever is behind shows through. On a white card
that is identical to the resting outlined button; on the page background
(`#f8fafc`) a disabled outlined button will read very slightly grey. That is
the literal reading of "no background at all", and it is one word to change if
white was meant instead.

### Verified

All three disabled buttons measured in the state sheet:

| Variant | Background | Border | Label |
|---|---|---|---|
| `variant-solid` | `rgb(241, 245, 249)` | `rgb(226, 232, 240)` | `rgb(144, 161, 185)` |
| `variant-outlined` | **`rgba(0, 0, 0, 0)`** | `rgb(226, 232, 240)` | `rgb(144, 161, 185)` |
| `variant-link` | `rgba(0, 0, 0, 0)` | `rgba(0, 0, 0, 0)` | `rgb(144, 161, 185)` |

---

## D53 — Icons on buttons, and the icon-only form

**Decided:** Yana, 14 Dec — icons on either side as booleans; the icon's colour
follows the label's; the button hugs its contents and never wraps to two lines;
and an icon-only button as its own form.

### The API

| Prop | Type | What it does |
|---|---|---|
| `icon` | Lucide component | which glyph — `Download`, not `<Download />` |
| `iconLeft` | boolean | draw it before the label |
| `iconRight` | boolean | draw it after the label |
| `iconOnly` | boolean | no label: a 36×36 square |

Booleans for placement, as asked, which also means both sides can be on at
once and either can be toggled in Storybook's Controls panel without touching
the icon.

Size is the component's business: 14px beside a label, 16px when the icon is
the whole button — the two sizes CLAUDE.md already names.

### Why the icon is a component, not an element

`icon={Download}`, not `icon={<Download />}`.

An element arrives fully formed, and in this codebase that has meant arriving
with `className="text-[#6a7282]"` on it. Then the label moves on hover and the
icon sits still. Passing the component lets the button render it with **no
colour at all**, and Lucide's default is `currentColor` — so the glyph *is* the
label colour, in every state, without the button ever naming those colours.

Measured across all 30 buttons in the state sheet: the icon's computed colour
equals the label's computed colour in every single one, including hover
`rgb(14,84,117)`, press `rgb(13,60,85)` and disabled `rgb(144,161,185)`.

### Never two lines

`w-auto` so the button is as wide as its contents, `whitespace-nowrap` so a
long label widens the button instead of wrapping inside it, `shrink-0` on the
icons so they are never squeezed out of shape.

Verified with a deliberately long label: 352px wide, **36px tall** — one line.

If a label is too long for its space, the label is wrong. The button will not
hide that, which is the point.

### Icon-only is a boolean, not a fourth variant

Yana asked for it "окремим варіантом". It is implemented as `iconOnly`
combining with the existing three, and the state sheet shows it as its own
three rows, so it reads as a separate form in the documentation.

The reason is the product: it already has **two** kinds of icon button —
bordered squares (the dashboard's Share, Export, Edit, Delete) and borderless
ones (the rail, the top bar, the exports table). `outlined iconOnly` and
`text iconOnly` are both real and both needed. A single `variant="icon"` could
only ever have been one of them.

If a fourth variant with one fixed look is wanted instead, it is a small
change — but it would leave the borderless icon buttons without a home.

### Left alone, and worth knowing

- the 16 buttons that already pass an icon as a child still work unchanged;
  children render as before. Migrating them to `icon` / `iconLeft` is a
  separate pass and is not done here
- the borderless icon buttons in the rail and top bar are still hand-rolled
  `<button>` elements with `hover:bg-gray-100`. `text iconOnly` has no hover
  surface at all (D48), so it is not yet a drop-in for them — that grey hover
  is its own question

### Verified

- icon colour equals label colour on all 30 buttons of the sheet, in all five
  states
- `white-space: nowrap` on every one; the long-label button is 36px tall
- icon-only buttons measure exactly 36×36
- the state sheet now carries six rows: three variants, each with and without
  a label

---

## D54 — No primary icon-only button

**Decided:** Yana, 14 Dec — "icon-only має бути тільки як outlined або text, без
праймарі варіанту". **Narrows D53.**

| | With a label | Icon only |
|---|---|---|
| Primary | yes | **no** |
| Outlined | yes | yes |
| Text | yes | yes |

A filled navy square is how a screen says *this is the action*. An icon alone
cannot carry that weight — it asks the user to already know what the glyph
means, which is the opposite of what a primary action does. The one action a
screen is for says so in words.

### The rule is in the type

`ButtonProps` became a union: when `iconOnly` is true, `variant` narrows to
`'outlined' | 'text'`, and `icon` and `aria-label` become required at the same
time. So the rule cannot be broken by writing it down wrong — it fails to
compile.

Verified with `tsc --noEmit`: of six call sites written to test it, exactly the
two intended ones failed — `variant="primary"` with `iconOnly`, and `iconOnly`
with no `aria-label`. The four valid combinations compiled clean.

This is the first rule in the system that the type system enforces rather than
documentation. Worth noting that `npm run build` does **not** type-check (there
is still no `tsconfig.json`), so the constraint bites in the editor and in
Storybook's prop table, not in CI. Making it bite in CI is part of stage 5's
check script.

### The state sheet

Five rows now: primary, outlined, text, `outlined · icon`, `text · icon`.
Verified in the browser — the row labels read exactly those two, and the only
icon-only variants present are `variant-outlined` and `variant-link`.

---

## D55 — Outlined and text share one label colour

**Decided:** Yana, 15 Dec — "колір лейблу та іконок в дефолт стейті для outline
та text має бути однаковим, краще обрати колір як уже є в text варіанті".

`Button.defaultColor` moves from `#45556c` (slate-600) to **`#0a2333`**
(navy-950) — the value `colorLink` already had, so the two unfilled buttons now
read the same at rest.

They used to differ, and side by side in a dialog footer that made two
unfilled buttons look like two levels of importance when they are one. The
border already says which is a control and which is not; the label does not
need to say it again.

The icons follow for free — they are `currentColor` (D53).

### This changes the product, not only the sheet

Every outlined button in the app had a slate-600 label and now has a navy one.
That is the point of the change, but it means the screenshot harness reports
real differences on the screens that carry outlined buttons. They are expected
and are not regressions.

### Three icons that were ignoring their label

The rule is "the label **and the icons**", and three outlined buttons in the
top bar were painting their leading icon `#6a7282` through a class on the
icon — the exact case D53 warned about. The class is gone from all three
(Layers, the channel icon, Globe), so they inherit like every other icon.

Measured live afterwards: all three top-bar buttons report label and leading
icon both `rgb(10, 35, 51)`.

**The chevrons are left alone.** Every dropdown trigger has one, and it is
deliberately quieter than the label — but at two different values: `#62748e`
in the top bar, `#90a1b9` in `FilterSelect` and `DateRangeFilter`, at two
different sizes. That is its own inconsistency and its own decision; changing
it in one place would only split the pattern further.

### Verified

Outlined default label measured `rgb(10, 35, 51)`, identical to the text
button's default label in the same sheet.

---

## D56 — Loading

**Decided:** Yana, 15 Dec — "треба додати стейт loading".

`loading` is a boolean on the button and a sixth column in the state sheet.
It is Ant's own loading, themed rather than rebuilt.

**The button keeps its label and its width.** It does not collapse to a
spinner: everything beside it would move, and the user would lose the thing
they just clicked.

A left icon **steps aside** for the spinner rather than sitting next to it —
two glyphs on the left is one too many, and the spinner is saying the more
important thing. `showLeft` is false while `loading` is true.

It stops responding while it spins, and **Ant fades it to 65% opacity** — the
`disabled` attribute is not set, but `opacity: 0.65` is. Measured on all seven
rows.

Kept as Ant has it, per the standing rule that Ant's behaviour stands until
Yana rules on it. **Open, and worth her ruling on:** a faded button is also
what disabled looks like, and *busy* is not *unavailable*. Keeping the full
colour while it spins would separate the two; it is one rule in
`antd-overrides.css`.

### Verified

All seven rows of the sheet render a spinner in the Loading column, and each
keeps its own resting colours — the primary still navy, the destructive still
red-700.

---

## D57 — Destructive, filled and as text

**Decided:** Yana, 15 Dec — "варіант деструктивної кнопки (з червоною заливкою
та кнопку-текст) і всі стейти для них".

Two new variants, the same two shapes as `primary` and `text`:

| Variant | Where it goes | What it looks like |
|---|---|---|
| `destructive` | a dialog's Delete, and nothing smaller | red fill, white label |
| `destructiveText` | a destructive line in a menu, a Remove beside a row | red label, no surface |

**There is no outlined destructive.** A red border around a neutral label says
less than a red label does, and three ways to say *this deletes something* is
two too many.

### No new colours

Every value was already in `tokens.json`, linked to the red scale, from D13:

| | Token | Primitive |
|---|---|---|
| Default | `status.error.action` | red-700 `#c10007` |
| Hover | `status.error.action_hover` | red-600 `#e7000b` |
| Press | `status.error.action_active` | red-900 `#82181a` |

Red lightens on hover and darkens on press — the same shape of movement the
navy buttons make, read off the error scale instead of the navy one. In the
component it is just Ant's `danger`, so the red arrives through the theme and
nothing in `Button.tsx` names a colour.

**Disabled is not red**, it is the same slate every other button uses. A button
that cannot be pressed is not dangerous, and a greyed-out red would be a
warning about nothing.

### Verified

All 42 cells of the sheet measured.

| | Default | Hover | Press | Disabled |
|---|---|---|---|---|
| `destructive` fill | `rgb(193,0,7)` | `rgb(231,0,11)` | `rgb(130,24,26)` | `rgb(241,245,249)` |
| `destructiveText` label | `rgb(193,0,7)` | `rgb(231,0,11)` | `rgb(130,24,26)` | `rgb(144,161,185)` |

### Two things left alone

- **The hand-rolled red dialogs.** `DeleteRoleDialog` and `RemoveMemberDialog`
  still use `bg-[#dc2626]` with `hover:bg-[#b91c1c]` — neither is on the red
  scale, and `#dc2626` is not in `primitives.json` at all. They now have a
  variant to move to. Not migrated here, since that changes those dialogs'
  colour and is its own step
- **The red icon-only Delete** on the dashboard's action row. D54 limits
  icon-only to outlined and text, so a destructive icon button has no home in
  the type yet. Worth deciding rather than quietly widening the rule

---

## D58 — Docs, then a Playground, then the stories worth a page

**Decided:** Yana, 15 Dec, from the Atom DS Storybook as the reference — "first
we have docs and the playground… there's no icon left / icon right / icon both
pages though icons are booleans in the button there".

Every component now reads the same way in the sidebar:

```
Component
  Docs          what it is, when it is the right control, the rules
  Playground    every prop as a control
  …             the stories that are a kind, not a prop value
```

### A boolean does not deserve a page

A page per prop value is a worse Playground: it shows one combination and lets
you change nothing. The Playground shows any of them.

So the pages that only differed by one prop are gone from the nav — 15 of them,
including Button's Icon Left, Icon Right, Icon Only and Long Label. What stays
is what a reader would look for by name: a **kind** (`primary`, `destructive`,
`warning`), an **example** (a filter row, a confirmation dialog), or a sheet
that shows everything at once (Every state, Every tone, Every stage).

### Hidden, not deleted

The dropped stories carry `tags: ['!dev']`. That takes them out of the sidebar
and leaves them in the documentation pages, which still point `<Canvas>` at
them. Deleting them would have cost the docs their examples.

**The tag has to be written out on each story.** Storybook indexes stories by
reading the file rather than running it, so `...SHARED_CONST` is invisible to
the indexer and the stories quietly stay in the sidebar — which is exactly what
happened on the first attempt, and only the built `index.json` showed it.

### Docs first

`main.ts` globs `../src/**/*.mdx` before `../src/**/*.stories.tsx`. The
documentation page was coming last, under the stories, which is the wrong way
round for a page that says what the thing is. **A change to `main.ts` needs the
dev server restarted** — HMR does not pick it up.

### Controlled components hold their own value

`FilterSelect`, `SearchInput`, `Select` and `SegmentedToggle` take `value` and
`onChange`, so their Playground keeps the value in state and follows the
control with an effect. Without the effect the `value` control does nothing
after the first render, which looks like a broken control rather than a
deliberate one.

### Test mode has no Playground

Neither the strip nor the badge takes a prop. An empty controls panel would say
less than the note in the file does.

### Verified

Read from the running Storybook's own `index.json`, every component:

| | Sidebar |
|---|---|
| Button | Docs · Playground · Primary · Outlined · Text · Destructive · Destructive Text · Loading · Disabled · All Variants · Every State |
| FilterSelect | Docs · Playground · In A Row |
| SearchInput | Docs · Playground · Empty |
| SegmentedToggle | Docs · Playground · Grain · With Counts · Placeholder |
| Select | Docs · Playground · Default |
| Card | Docs · Playground · Default |
| EmptyState | Docs · Playground · Default · With Action |
| Badge | Docs · Playground · Success · Warning · Info · Neutral · Error · Every Tone |
| Test mode | Docs · Banner · Badge |
| PaidMark | Docs · Playground · Pro · Add On · Corner Mark · Gated Control |
| TrialBadge | Docs · Playground · Every Stage |
| Drawer | Docs · Playground · Wide · Narrow |
| Modal | Docs · Playground · Confirmation · Plain |
| TableSkeleton | Docs · Playground · Default |

The Button docs page still renders 16 previews and both controls tables with
its four hidden stories. `npm run build-storybook` completes clean.

### One thing the reference has that this does not

Atom DS groups by what a thing is for — `Components/Actions/Button`,
`Components/Data entry/Checkbox`, `Foundations/Colours`. This Storybook groups
by Controls / Surfaces / Status / Commercial / Overlays / Loading, which was
set in D46 before there was a reference to compare against. Worth deciding
separately; it is a rename of 14 `title` strings, not a restructure.

---

## D59 — The icon button is its own component, and any Lucide icon can be picked

**Decided:** Yana, 15 Dec — "icon button має бути окремим компонентом, а не
варіантом button… не можна в кнопці вимкнути лейбл, але можна виключити всі
іконки… мають бути фіксовані розміри кнопки… не буде booleans, буде тільки
можливість обрати іконку з бібліотеки". **Replaces the `iconOnly` half of
D53.**

### Why it could not stay a Button variant

A `Button` is a label with optional icons beside it: its width comes from what
it holds, and its horizontal padding belongs to the variant — `px-4` filled,
`px-3` outlined.

An icon button is the other way round. **The size is fixed first** — 36×36 —
and the glyph is centred in it; the padding is what is left over, not a
decision. Carrying that inside `Button` meant a boolean that switched off the
label *and* quietly replaced the padding rule. Two components wearing one name.

So `iconOnly` is gone, and `children` is now **required** on `Button`. A
button with nothing to say is an `IconButton`.

### What IconButton has

| Prop | What it is |
|---|---|
| `icon` | which glyph, as the Lucide component |
| `variant` | `outlined` (bordered square) or `text` (borderless) |
| `aria-label` | required by the type — there is no text to name it by |
| `loading` | a state, not a setting |

No booleans in the configuring sense: there is nothing to switch on or off,
only which glyph it carries. `loading` and `disabled` stay because every
control has states — an icon button that cannot say it is busy would be the
only one in the system.

D54 still holds: **outlined and text only**, no primary and no destructive.

### The borderless one takes a surface

`text` maps to Ant's `text` type rather than `link`, and the theme points its
hover at `surface.subtle` — slate-100 `#f1f5f9`, the slate the nav's selected
item and the segmented toggle already use. Four new Button tokens, all from
existing primitives:

| Token | Value | Why |
|---|---|---|
| `textTextColor` | navy-950 `#0a2333` | the same rest colour the outlined and text labels share (D55) |
| `textTextHoverColor` | navy-700 `#0e5475` | moves with the family |
| `textTextActiveColor` | navy-800 `#0d3c55` | and on press |
| `textHoverBg` | slate-100 `#f1f5f9` | the nav's own surface |

**This is the one place the button family differs, and the reason is ink.**
16px of glyph on its own is too little for a colour change to register, where
a word has enough. The glyph still moves with it, so the borderless icon
button is not saying something different — it is saying it twice.

Nothing else in the product uses Ant's `text` type, so these four tokens reach
only this component.

### Any icon in the library

`migration`-free: `src/app/components/shared/lucideCatalog.tsx` builds a
name → component map from `import * as Lucide`, and exports it as an argType.
**3536 names**, each glyph listed once — Lucide exports every icon twice
(`Trash2` and `Trash2Icon`), and the `*Icon` half is dropped.

It is wired into `Button`, `IconButton` and `EmptyState` — every component
with an icon slot. `EmptyState` takes an element rather than a component, so
it gets `iconNodeArgType(20)`, the same list already wrapped at the right size.

The control is a native select, so typing the first letters jumps down the
list. Nothing in the product imports the catalogue: the app names the handful
of icons it uses one import at a time, so the bundle still carries only those.

### The build is not a check — proved, expensively

Midway through this change `Button.tsx` ended up with **`type Variant`
declared twice**. `npm run build` passed. `npm run build-storybook` passed.
The Vite **dev server returned 500 on every page** and the whole app rendered
nothing.

`vite build` strips types with esbuild, which does not care about a duplicate
declaration; the dev server runs the same file through Babel, which does. So
two green builds sat on top of an app that would not start, and the only thing
that caught it was the screenshot harness reporting ten screens as "landed
wrong".

Type-checking the three touched files with `tsc --noEmit` afterwards found two
more real errors that both builds had also waved through:

- our props extended `ButtonHTMLAttributes`, whose `color` is a plain string,
  while Ant's `color` is its own union of colour names. Spreading ours into
  Ant's button never type-checked. It is now `Omit<…, 'type' | 'color'>`
- `const ANT = {…} as const` made a union of object literals that cannot be
  spread into Ant's props without losing the narrowing. Both maps are now
  typed as one shape, `Record<Variant, Pick<AntButtonProps, 'type' | 'danger'>>`

**This is the strongest argument yet for the stage-5 check script**, and it
should run `tsc`, not just build. Until it does: after touching a component,
run the harness — a green build says nothing about whether the app starts.

### Verified

- `npm run build`, `npm run build-storybook`, and `tsc --noEmit` on the three
  touched files: all clean
- the harness: 25 of 25 screens, no console errors, every screen landing where
  it should
- the Button sheet is five rows again, with no icon-only rows
- the IconButton sheet: all 12 cells measured **36×36 with 0 padding**, icon
  colour equal to button colour in every one, `text` taking `rgb(241,245,249)`
  on hover and press
- the icon picker lists **3536** glyphs on Button, IconButton and EmptyState
- `iconOnly` appears nowhere in `src/`

---

## D60 — The icon button has destructive variants too

**Decided:** Yana, 15 Dec — "icon button має мати і деструктивні варіанти теж".
**Extends D59; narrows D54.**

### Four variants, not six

Two shapes, each in two tones:

| Variant | Ant | Rest |
|---|---|---|
| `outlined` | `default` | navy-950 border and glyph |
| `text` | `text` | no border, no surface, navy-950 glyph |
| `destructiveOutlined` | `default` + `danger` | red-700 border and glyph |
| `destructiveText` | `text` + `danger` | no border, red-700 glyph |

They are named after the shape they take rather than after Button's variants,
because Button's `destructive` is the **filled** one and there is no filled
icon button. `destructiveText` means the same thing in both components;
`destructiveOutlined` is a name Button deliberately does not have (D57), and
the difference is the point: a Button's red label can carry the warning on its
own, so a red border would be saying it twice. **An icon button has no label**,
so the border is one of only two things it can say anything with.

### Still no filled one

D54 ruled out a primary icon button; the same reasoning rules out a filled
destructive one, and more strongly. A 36px square filled solid red, with a
glyph and no word, stops reading as a control and starts reading as a sign —
a warning the page is giving you rather than a button you can press. The
destructive pair puts the red in the glyph and the border, where it says
*this control deletes* instead of *something is wrong*.

A filled destructive action is still available: it is `Button`
`variant="destructive"`, which has a word on it.

### Each shape hovers in its own tint

`text` hovers to slate-100, the nav's own surface (D59). `destructiveText`
hovers to **red-50**. A destructive control lighting up slate would be the one
place in the system where the surface and the glyph disagree about what the
control does.

### No new tokens, no overrides

Everything came from the error scale that D13 already linked, through Ant's
`danger`:

| Measured | Value | Primitive |
|---|---|---|
| rest, border and glyph | `#c10007` | red-700 |
| hover, border and glyph | `#e7000b` | red-600 |
| press | `#82181a` | red-900 |
| `destructiveText` hover surface | `#fef2f2` | red-50 |

The focus ring stays the one navy ring: `--ant-color-error-outline` resolves
to `rgba(10, 35, 51, 0.1)`, the same as every other control, so a destructive
button does not get a red ring of its own.

### The border is red, and that is the ruling

**Yana, 15 Dec — "Лишити червоний".** Asked whether the bordered destructive
should keep the neutral border the product used (`CONTROL_BASE` +
`text-[#dc2626]`, only the glyph red) or take Ant's red one, shown the
dashboard's own action row both ways, she kept the red border.

So in a row of bordered squares the Delete *is* the loud one at rest. That
does not break CLAUDE.md's "one family of controls" — the family is the shape,
36×36 bordered square, which Delete still is. What the colour says is not
"I am a different kind of control" but "I am the one you cannot undo", and
saying that only on hover would be saying it too late.

`DashboardActions` moved to the variant with it: its Delete is now an
`IconButton variant="destructiveOutlined"`, and `#dc2626` — not on the red
scale at all — is gone from that row. **Share and Export stay hand-rolled**:
each carries a `PaidCornerMark` *inside* the button, and `IconButton` takes no
children by design, so the two gated controls cannot move until the mark has
somewhere else to live.

### Still carrying #dc2626, deliberately left

`SettingsRolesTab` has a 32×32 borderless Trash2 at 14px that appears on row
hover. It is `destructiveText` in spirit, but moving it would change its size
to 36, its glyph to 16 and its hover tint from gray-100 to red-50 — three
visible changes on a page nobody asked about. It wants its own decision, with
the row in front of us. The dialogs (`DeleteRoleDialog`, `RemoveMemberDialog`)
are filled buttons and belong to `Button variant="destructive"`, flagged under
D57.

### Verified

- live hover measured with a real cursor on both new variants
- all 24 cells of the four-row sheet measured

---

## D61 — The bordered destructive icon button keeps the neutral border

**Decided:** Yana, 15 Dec — "все таки зробимо нейтральний бордер для
деструктивної кнопки-іконки". **Reverses the ruling recorded in D60**, after
seeing the variant in the dashboard's own action row.

### What changed

| | D60, as shipped first | D61, now |
|---|---|---|
| border, rest | red-700 | **slate-300 `#cad5e2`** — every square's |
| border, hover | red-600 | **navy-700** — every square's |
| border, press | red-900 | **navy-800** — every square's |
| glyph | red-700 → red-600 → red-900 | unchanged |

`destructiveText` is untouched: it has no border to argue about.

### Why the second answer is the right one

Four bordered squares sit in one row — Share, Export, Edit, Delete. With a red
border the Delete stopped being *the same control with a different job* and
became a different kind of object, loud at rest, before anyone had reached for
it. CLAUDE.md asks that row to read as one family of controls, and the border
is what the family is made of.

So the division is now clean: **the border is the shape the row shares, the
glyph is what this one does.** One of them is about belonging and the other is
about meaning, and they should not both be carrying the meaning.

This is also the reading the product already had, by hand, before there was a
variant — `CONTROL_BASE` plus a red glyph. The difference is that the red is
now red-700 off the scale rather than `#dc2626`, which was never on it.

### How it is built

Not with Ant's `danger`, which turns the border red as part of the same
switch. `destructiveOutlined` is Ant's plain `default`, so every border state
arrives from the outlined tokens untouched, and one rule in
`antd-overrides.css` re-points `color` at the error scale — the glyph follows
as `currentColor`:

```css
.ant-btn-variant-outlined.ant-btn-variant-outlined.icon-destructive:not(:disabled)
```

Doubled class because Ant's own hover rule is (0,3,0); `:not(:disabled)` so
the disabled grey still wins, which it does — a disabled destructive is
slate-400, not red.

### Verified

- live hover with a real cursor: border `rgb(14, 84, 117)` navy-700, glyph
  `rgb(231, 0, 11)` red-600
- all 24 cells of the sheet re-measured
- the dashboard's own row re-measured in the running prototype

---

## D62 — One grey per role: #e5e7eb is gone

**Decided:** Yana, 15 Dec — "зроби всі сірі бордери однаковими", after seeing
the dashboard's action row where the new Delete sat at `#cad5e2` and its three
neighbours at `#e5e7eb`. **Finishes D11**, which decided the two border greys
on 9 Dec but was never carried through the code.

### What was actually on screen

| Control | Rest | Hover |
|---|---|---|
| Ant outlined button (IconButton) | `#cad5e2` | navy-700 |
| Ant Input / Select | `#cad5e2` | `#cad5e2` — **no hover at all** |
| `CONTROL_BASE`, 22 files of hand-rolled controls | `#e5e7eb` | `#cad5e2` |
| cards, rows, headers, dividers | `#e5e7eb` | — |

Three greys, and one of them — `#e5e7eb` — **is not in `primitives.json` at
all.** It is `gray-200`, from a different family than the slate the product
uses, which is why nothing could be linked to it. 251 occurrences across 58
files.

Worse, the same value was doing two jobs: it was the resting border of a text
field *and* the edge of the card the field sat in. D11 split those two roles a
week ago; the code never followed.

### What it is now

| Role | Value | Primitive |
|---|---|---|
| static — cards, table rows, page headers, dividers | `#e2e8f0` | slate-200 |
| interactive — fields, selects, triggers, outline buttons | `#cad5e2` | slate-300 |
| under the cursor | `#0e5475` | navy-700 |
| pressed / keyboard focus | `#0a2333` | navy-950 |
| disabled | `#e2e8f0` | slate-200 |

`#e5e7eb` appears **nowhere in `src/`** any more — 0 occurrences.

### The three changes that made it true

1. **`CONTROL_BASE` rests at `#cad5e2`.** It was the one place still holding
   the pre-D11 value, and it is what 22 files of hand-rolled fields, triggers
   and pagers read. Its hover had to move with it: `#cad5e2` became the rest
   value, so hover is now navy-700 — exactly the move the Ant outlined button
   already made in D48, where the label and border travel together.
2. **Ant's `Input` and `Select` hover navy-700 too.** They were set to
   `#cad5e2`, which by then was also their resting border, so hovering a text
   field changed nothing at all. Nobody had reported it because the two values
   were identical; it only became visible once the rest value was correct.

   This one was a behaviour change nobody asked for — it fell out of moving
   the resting value — so it was put to Yana rather than assumed.
   **Confirmed, 15 Dec: "Так, лишаємо".** Every bordered control in the
   product now darkens to navy-700 under the cursor, field and button alike,
   which is what D48 already said about the outlined button and what the
   `CONTROL_BASE` comment has always promised: *a button never hovers
   differently from the field beside it.*
3. **Every static `#e5e7eb` border became `#e2e8f0`** — one pass across 58
   files. Perceptually this is nothing (contrast ratio 1.004 between the two);
   it is about every grey being a value the scale can name.

### Five fills were swept up too, deliberately

`#e5e7eb` was also five **surfaces**, not borders: the skeleton's fill, the
Getting Started progress track, the step connector in Add benefit, a disabled
button's fill, and an inactive step dot. They went to `#e2e8f0` as well, since
the point was that the off-scale grey should not exist. If any of those wants
a different surface token, it is a one-line change — but leaving a value the
primitives cannot name was not an option.

### Verified

- `grep -ro '#e5e7eb' src` → **0**
- the dashboard's action row re-measured in the running prototype: all four
  squares at the same border

---

## D63 — A trigger's chevron has no colour of its own

**Found by:** Yana, 15 Dec — "filterselect має інші кольори на станах".

### Two faults, both measured

**1. The chevron never moved.** Every dropdown trigger hard-coded its glyph,
and not even to one value — `FilterSelect` and `DateRangeFilter` used
`#90a1b9` (slate-400), `DateRangeSelector` and the three `TopBar` triggers
used `#62748e` (slate-500). Measured on `FilterSelect` across rest, hover, set
and unset: the chevron read `rgb(144, 161, 185)` in **all four**, while the
label went navy-950 → navy-700 beside it.

This had been noted in D55 and left alone — the two greys were recorded as
"deliberately different". They were not; they were two different oversights,
and leaving them cost a second pass.

**2. A set filter stopped moving at all.** `selected && 'text-[#0a2333]'`
pinned the label. Tailwind's utility and Ant's hover rule are the same weight,
so the class won: with a filter set, hovering moved the **border** to navy-700
and left the label at navy-950. Unset, the same control hovered correctly.
Nothing was wrong with the colour chosen — it is the resting colour anyway —
only with it being stated at all.

### The rule, which already existed

CLAUDE.md has said since D53 that an icon on a button is passed as the Lucide
component and drawn in `currentColor`, so it follows the label through every
state. The chevron is an icon on a button. All six triggers now pass no colour,
and being *set* is said with `font-medium` alone.

| `FilterSelect`, set | before | after |
|---|---|---|
| rest, label / chevron | navy-950 / slate-400 | navy-950 / **navy-950** |
| hover, label / chevron | navy-950 / slate-400 | **navy-700 / navy-700** |
| open, label / chevron | navy-950 / slate-400 | navy-700 / **navy-700** |

The border is unchanged: `#cad5e2`, navy-700 on hover, navy-950 with the menu
open (`CONTROL_OPEN`, which was measured and does work).

### Verified

- every `ant-btn` carrying a glyph on Orders and in the top bar: **label and
  glyph equal in all nine**
- the one deliberate exception is the PRO crown at `#5d0ec0`, which is a
  commercial mark and must not follow anything
- the chevron still rotates and still animates: `rotate: 180deg`, and
  Tailwind v4's `transition-transform` covers `rotate`

---

## D64 — State sheets for the other three controls, and what they caught

**Asked for:** Yana, 15 Dec, after D63 — the chevron drift had gone unnoticed
because only `Button` and `IconButton` had a sheet. `Select`, `SearchInput`
and `SegmentedToggle` now have one too.

A sheet is not a demo: nothing in it responds to the cursor, each cell pins
the properties that state moves, and the values are read from the same custom
properties the live control uses — so a sheet cannot drift from the theme
without the theme changing first.

### Two faults the sheets caught immediately

**1. The segmented toggle wore the static border.** It had been `#e5e7eb`;
the D62 sweep sent every `#e5e7eb` border to the static slate-200, and this
one is a **control** — it sits in the dashboard row beside the date trigger
and the icon buttons, all at `#cad5e2`. Measured side by side: trigger
`rgb(202, 213, 226)`, segmented `rgb(226, 232, 240)`. Now `#cad5e2`.

The container still does not light up on hover, press or focus — only a
segment responds. It takes the interactive border because of what it *is*,
not because of what it does.

**2. Pressing a segment used a raw `rgba(0, 0, 0, 0.15)`.** Ant's own
default, never themed, and the only translucent black left anywhere in the
control set. `itemActiveBg` is now `surface.selected_hover` — slate-200
`#e2e8f0`, one step darker than the selected segment's own slate-100, so a
press reads as "about to become the selected one" rather than as a shadow.

### Two things found and deliberately left

**The search field's glyph is `#62748e`.** Static in all eight cells, which
is at least consistent, and slate-500 is on the scale — but `icon.default` is
slate-600 `#45556c`, and the top bar's own search draws its glyph navy-950.
Three search fields, three greys. A field's prefix is decoration rather than a
glyph that must follow a label, so this is a question about which token owns
it, not a bug. **For Yana.**

**`#f9fafb` is not a primitive either.** 144 occurrences — the page
background, and `CONTROL_BASE`'s disabled fill. It is `gray-50`, from the same
off-scale family `#e5e7eb` came from, while `tokens.json` already says the
page is slate-50 `#f8fafc`. It also means disabled controls disagree: Ant
disables to slate-100 `#f1f5f9` (plainly grey), hand-rolled ones to `#f9fafb`
(all but white). Visible in the Select sheet's Disabled column against any
`CONTROL_BASE` control. **The same sweep D62 did for borders, waiting to
happen for fills. For Yana.**

### Verified

- Select, 10 cells: `#cad5e2` → navy-700 → navy-950 + ring, disabled
  slate-100 on slate-200 border
- SearchInput, 8 cells: the same three border states, glyph static throughout
- SegmentedToggle, 3 cells: border `#cad5e2` in all three, press now slate-200

---

## D65 — A segment's label moves the way a button's does

**Decided:** Yana, 15 Dec — "в сегментед кнопці думаю колір лейблу в різних
станах має бути таким, як в аутлайн кнопці", then **"B — тільки рух"** when
shown the two readings side by side.

### The two readings

"Like the outlined button" could mean the whole set of colours or only the
movement, and they look different enough to be worth one picture rather than
one guess:

- **A** — every label takes the button's colours: rest navy-950, hover
  navy-700, press navy-800. An unselected segment then sits as dark as the
  selected one, with only the slate-100 surface and `font-semibold` telling
  them apart.
- **B** — only the movement is borrowed. An unselected segment keeps its
  muted rest, and hover and press take the button's navy-700 and navy-800.

**B.** The distinction between chosen and not stays where it was; what gets
fixed is the direction.

### What was wrong with the direction

A segment moved **against** every other control in the product. Unselected sat
at slate-500 and went *darker* on hover, to navy-950 — the resting colour of a
button's label. Pressing it moved the label not at all, because Ant hands
`:hover` and `:active` the same `itemHoverColor` and has no token for the
second.

So the one control where the label got heavier under the cursor was the one
sitting in the dashboard row next to four that get lighter.

| | before | after |
|---|---|---|
| unselected, rest | slate-500 `#62748e` | unchanged |
| unselected, hover | navy-950 `#0a2333` | **navy-700 `#0e5475`** |
| unselected, press | navy-950 (same as hover) | **navy-800 `#0d3c55`** |
| selected | navy-950, `font-semibold` | unchanged |

### The press needed a rule of its own

`itemHoverColor` is the only label token Ant offers, and its own rule hands it
to `:hover, :active` together. The press is separated in
`antd-overrides.css`, at (0,6,0) to beat Ant's (0,5,0):

```css
.ant-segmented .ant-segmented-item.ant-segmented-item:not(…selected):not(…disabled):active
```

It reads `--ant-color-primary-active`, so it is navy-800 because the theme
says so, not because this file does.

### Verified

- live hover with a real cursor on the dashboard's grain toggle: `Weekly`
  reads `rgb(14, 84, 117)` — navy-700
- live rest: selected `rgb(10, 35, 51)`, the other two `rgb(98, 116, 142)`
- the press is **not** caught live — a held mouse button cannot be measured
  from here. The rule is present in the page and outweighs Ant's; the sheet's
  press cell is pinned to the same custom property

---

## D66 — #f9fafb is gone too, and a disabled control is slate-100

**Decided:** Yana, 15 Dec — "так, прибери #f9fafb", after D64 reported it.
**The fill half of D62.**

`#f9fafb` is `gray-50`: like `#e5e7eb` it is not in `primitives.json` at all,
from the gray family rather than the slate the product uses. 144 occurrences,
and `tokens.json` had already said since D11 that the page is slate-50
`#f8fafc`.

### Three roles, three answers

| Use | Count | Now | Primitive |
|---|---|---|---|
| page background | 93 | `#f8fafc` | slate-50 — `surface.page` |
| hover on rows, menu rows, clickable cards | 43 | `#f8fafc` | slate-50 — `surface.hover` |
| a switched-off control's fill | 2 | **`#f1f5f9`** | slate-100 — `surface.disabled` |
| the chart cursor band | 1 | `#f8fafc` | slate-50 |
| three dead vars in `theme.css` | 3 | `#f8fafc` | nothing reads them |

### The disabled fill moved a step, on purpose

This is the part that is not a straight swap. Ant disables a control to
slate-100 `#f1f5f9` — plainly grey. `CONTROL_BASE` disabled to `#f9fafb`,
which is all but white. So an Ant Select and a hand-rolled trigger beside it
greyed out to visibly different degrees, which the new Select sheet made
obvious the moment it existed.

They now agree on slate-100, Ant's value, because a disabled control that is
almost white reads as a normal control that has simply lost its text.

`surface.disabled` was added to `tokens.json` for it. **No new colour**: it is
slate-100, already in the primitives and already what Ant was using. The token
is a name for a value that was being used anonymously. `colorBgContainerDisabled`
is now stated in the generator rather than left to Ant's derivation, so the
two can be read side by side and seen to match.

### Verified

- `grep -ro '#f9fafb' src` → **0**; the production bundle holds neither
  `f9fafb` nor `e5e7eb`
- live: page background `rgb(248, 250, 252)`, a row's hover class
  `hover:bg-[#f8fafc]`, an Ant disabled control `rgb(241, 245, 249)`
- the harness: 25 of 25, no console errors

The dev server keeps serving the old utility classes until it is restarted —
they match nothing in the markup, and the production build is clean.

---

## D67 — Input is a component, not twelve imports

**Decided:** Yana, 15 Dec — "не бачу інпута в компонентах".

She was right, and the reason is simple: there was no Input. Eleven files
imported Ant's directly and wrote `onChange={e => set(e.target.value)}` on
each of twenty-five usages. The field was consistent only because nobody had
yet made it otherwise. `Modal`, `Drawer`, `Button` and `Select` all have a
wrapper; the most common control in the product did not.

### What the wrapper carries

Nothing about the look. The border, its hover, the focus ring and the disabled
fill all come from the Input section of the theme — which is why a field and
the outline button beside it move together.

What it does carry is the shape: `onChange(value)` rather than the event, the
same as `Select` and `SearchInput`; `type` narrowed to the five the product
actually uses; and `error`, so nobody writes a red border by hand again.

| prop | why it exists |
|---|---|
| `value`, `onChange(value)` | the house shape, not Ant's event |
| `type` | `text`, `email`, `tel`, `number`, `date` — each changes a phone's keyboard; anything more specialised is its own component |
| `min` / `max` | numbers for `number`, `YYYY-MM-DD` for `date` — how a pair of date fields keeps From before To |
| `error` | the red comes from the theme; the message stays the form's job |
| `prefix` / `suffix` | a glyph before, a unit after |
| `maxLength`, `size`, `disabled`, `onKeyDown` | what the real usages needed |

No `label` — a label is the form's layout. No `readOnly` — a value that cannot
be edited is not a field, and `FIELD_READONLY` on a `div` says so with nothing
to click or tab into.

### What the migration turned up

**A hand-rolled error field.** The alert-recipient field on the entitlement
detail page was a raw `<input>` with its own border logic: `#dc2626` when
wrong, `#e2e8f0` when not — an off-scale red and the *static* border on a
field you type in. It is now `<Input error={…} />` and takes both from the
theme.

**A crash the build never saw.** `tsc` on the touched files reported
`headerTags` typed with the shadcn Badge's `variant` while the render reads
`tone`. Two of the three branches built `{variant: …}` objects, so an
**inactive** or **pay-as-you-go** category reached `TONES[undefined]` and threw
on destructuring. Both `npm run build` and `build-storybook` passed on it. D59
said the build is not a check; this is the second thing it waved through.

**`--ant-color-error` does not resolve outside an Ant element.** Ant 6
declares component variables on the element itself, so a `<p>` beside a field
reading `var(--ant-color-error)` gets nothing. The message under a field takes
`status.error.text` — red-800 `#9f0712`, the same red the field's own border
takes — written as the value.

### Verified

- the sheet, 12 cells: 36px each; `#cad5e2` → navy-700 → navy-950 + ring;
  disabled `#f1f5f9` on `#e2e8f0`; the error row red-800 → red-300 → red-800
- live, the top bar search: typing round-trips through the wrapper, focus
  border navy-950 with the ring
- live, the recipient field: 36px, border `#cad5e2` (it was the static
  `#e2e8f0`), hint linked by `aria-describedby`; on a bad address the border
  reads `rgb(159, 7, 18)` and the message takes the alert role
- `tsc --noEmit` on every migrated file: **clean** after four real errors
- the harness: 25 of 25, no console errors

### Open for Yana

**An errored field goes *lighter* under the cursor** — red-800 to red-300
(`#ffa2a2`), which is nearly pink, while every other control darkens. Both
values are on the scale and came from the approved style set, so this is the
mapping, not a stray colour: `status.error.border_hover` is "one step down from
the border", which fits a *background* border but not a field that is wearing
the error as its own outline.

**`#dc2626` is the third off-scale grey-equivalent**, and CLAUDE.md already
forbids it. 32 occurrences remain — 13 of them in one docs flow. It is red-600
on the old Tailwind palette; ours is `#e7000b`. The same sweep D62 and D66 did
would need a decision per role: a message is `status.error.text` red-800, a
destructive control's glyph is `action` red-700.

---

## D68 — a field is a label, a control and a line underneath

**Decided:** Yana, 15 Dec — the field needs a label (vertical and horizontal),
a helper line in three flavours with glyphs, a password field, a textarea, an
OTP field, and the left icon as a boolean.

D67 made the control. This makes the **field**: `Field` holds the label and
the helper line, and `Input`, `Textarea` and `OtpInput` all wear it, so a
field looks the same whatever is in the middle of it.

### The label

`vertical` stacks it over the control — the dialog shape. `horizontal` puts it
in a fixed 160px column on the left, which is how a settings page reads as a
list of named values rather than a form to fill in. It is `text-[12px]
text-[#6a7282]`, the scale's own "supporting / label" row.

The helper belongs to the **control**, not the label, so in the horizontal
layout it sits under the field. The label is a real `<label>` pointing at a
`useId` id, so clicking it puts the caret in the field.

### The helper line

| status | glyph | colour | touches the field? |
|---|---|---|---|
| `neutral` | `Info` | `#6a7282` | no |
| `success` | `CircleCheck` | green-800 `#016630` | no |
| `error` | `CircleAlert` | red-800 `#9f0712` | yes — red border, `role="alert"` |

The glyph is `currentColor`, so it is the colour of the words beside it. The
hint's is **grey, not blue**: a hint is not a status, and blue there would
read as one.

**Only error touches the field.** Ant has no success status for an input, and
that turns out to be right: a green outline on a field that is simply correct
is noise, and a finished form would end up covered in green boxes. Error
changes the border because the form cannot go on. This is the one judgement
call here rather than a reading of the brief — flagged below.

### The three fields

- **`Input`** gains `label`, `layout`, `helper`, `status` (replacing the
  boolean `error`), and `type="password"`, which renders Ant's `Input.Password`
  and its eye. A password field takes no `suffix`: the eye is already there.
- **`Textarea`** — four rows that stay four. A box that grows as it is typed
  in moves everything below it.
- **`OtpInput`** — six boxes, 24×36 each on the same border and radius, 8px
  apart. `onComplete` fires on the last character so the form can check the
  code without a button. No eye: a code is read off another screen and typed
  once.

### Two things the build could not have told me

**Ant's character count lands on the helper.** `showCount` positions the count
absolutely at `bottom: -22px`, which is exactly where the helper line is. The
count is drawn in the flow instead, at the right-hand end of the helper row.
Caught by looking at the story, not by any check.

**The Add button beside a field moved.** The alert-recipients row was `flex
items-center`; once the field carried its own helper, centring pushed Add down
past the field. It is `items-start` now, and the two tops read 605 and 605.

### The icon is a boolean

In the Playground the `prefix` control is a **boolean** named `icon`, not a
picker: the question about a field is whether it has a glyph at all. The prop
is still a `ReactNode`, so a form passes the glyph that fits.

### Two forms moved onto it

`InviteMemberModal` and the alert-recipients field both drew their own message
beside the field. Both now pass `helper` and `status`, which is also how the
message and the field stay linked for a screen reader.

### Verified

- live, the recipients field: hint grey `rgb(106, 114, 130)`; on a bad address
  the border and the message both read `rgb(159, 7, 18)`, the line takes
  `role="alert"`, the glyph is 14px, and Add stays level with the field
- the OTP boxes: 36px tall, 24px wide, radius 8px, border `#cad5e2`, 8px apart
- labels: 12px `rgb(106, 114, 130)`
- `tsc --noEmit` over all nine touched files: clean
- the harness: 25 of 25, no console errors

### Open for Yana

1. **Should `success` tint the field's border too?** Right now it colours only
   the line. Error changes two things, success one.
2. **The OTP boxes are 24 wide and 36 tall** — Ant's default proportion. Square
   36×36 would match the height exactly and read less like a slot.
3. **Form labels are 12px `#6a7282` here**, from the typography scale. Two
   modals still use a 14px navy label, which is not on the scale at all. Which
   wins?

---

## D69 — #dc2626 is gone, and three text greys are still off the scale

**Decided:** Yana, 15 Dec — "так" to the `#dc2626` sweep; "для горизонтальних
лейблів в інпуті розмір лейбла має бути як body text по розміру, не дрібний";
"success має підсвічувати лише рядок, не бордер"; and, of everything D68
reported, "все взято з примітивів?" / "чому колір не з примітивів?".

### The answer to her question is no, and that is the finding

Of the values D68 introduced, four of five are primitives:

| value | |
|---|---|
| `#9f0712` | red-800 ✓ |
| `#016630` | green-800 ✓ |
| `#cad5e2` | slate-300 ✓ |
| 36px / 8px radius | from the theme ✓ |
| **`#6a7282`** | **not in `primitives.json`** |

`#6a7282` is `gray-500`. It is in CLAUDE.md's own token table as "tertiary
text", so I took it from there rather than from the scale — and the table is
where the problem lives. Checking the rest of the table turned up two more:

| role | value | what it is | uses |
|---|---|---|---|
| tertiary text — labels, supporting lines | `#6a7282` | gray-500 | **473** |
| disabled / placeholder text | `#9ca3af` | gray-400 | 137 |
| secondary text | `#586e7d` | off every scale | 19 |

Every **border and background** is slate after D62 and D66. Every **text grey**
is still from the gray family. That is 629 uses, and it is why the question
had to be asked about a colour I had just written.

Nothing changed here: the rule is to propose from the scale, not to pick.
`migration/grey-text-proposal.html` shows each one beside its candidate on a
real label, placeholder and supporting line, with ΔE2000 and the contrast on
white.

| now | proposed | ΔE | contrast now → proposed |
|---|---|---|---|
| `#6a7282` | slate-500 `#62748e` | 4.38 | 4.84 → 4.76 |
| `#9ca3af` | slate-400 `#90a1b9` | 5.09 | 2.54 → 2.63 |
| `#586e7d` | slate-600 `#45556c` | 10.25 | 5.33 → 7.58 |

The third is not the nearest. Slate-500 is closer at ΔE 6.60, but it is
already what tertiary would take, and secondary is the **darker** of the two —
putting both on slate-500 would collapse two levels into one. Slate-600 keeps
the hierarchy and gains contrast.

### #dc2626, swept by role

36 occurrences, and they split cleanly in two:

| role | now | count |
|---|---|---|
| a destructive **control**, or its glyph — Remove from team, Delete role, Revoke, Remove benefit, the docs' danger icon button | red-700 `#c10007` (`status.error.action`) | 8 |
| anything that **says something went wrong** — a failure reason, a failed-row count, a bad-file line, an alert glyph, a required asterisk, the docs' emphasis and its guide line | red-800 `#9f0712` (`status.error.text`) | 24 |
| three dead vars in `theme.css` | red-800, and `--red-600` to the real red-600 `#e7000b` | 4 |

The rule is now in CLAUDE.md in those terms, replacing the single "Error /
destructive `#dc2626`" row, which was itself the reason the colour kept coming
back.

### The horizontal label is body size

12px over the field, **13px beside it**. Standing on its own in a 160px column
the label is the row's name rather than a note above a control, and at 12px it
read as a caption for the field next to it. The vertical one stays 12px: there
it belongs to the field directly underneath.

### Success stays off the border

Confirmed as built in D68: `success` colours the helper line only. The open
question from D68 is closed.

### Verified

- `#dc2626`: **0** in `src`, 0 in the built bundle; the one left in CLAUDE.md
  is the rule that forbids it
- the labels: vertical `12px rgb(106, 114, 130)`, horizontal
  `13px rgb(106, 114, 130)` in a 160px column
- `npm run build`, `build-storybook`, the harness 25 of 25, no console errors

### D69 addendum — where the three greys actually are

Yana, 15 Dec: "мені треба не тільки кольори назвати, а й показати, в чому саме
вони використовуються". `migration/grey-usage.html` is the inventory: every
use classified by what it is, and three real screens with each element marked.

**#6a7282, 472 uses** — 238 are 12px labels and supporting lines, 70 are 11px
captions, meta and table headers, 66 are 13px body, 50 are 14px (the top bar's
"Requests today"), 23 are a tab that is not open, 21 are icons.

**#9ca3af, 137 uses** — 50 are 11px captions (the email under a team member's
name), 20 mark something expired or switched off, 16 are icons, 16 are 10px
table headers. It is **not** the placeholder colour, despite the name in the
token table: Ant draws placeholders from `colorTextPlaceholder`, slate-400.

**#586e7d, 19 uses** — the paywall and trial copy, the shared-snapshot page,
the export flow, two lines on the entitlement detail page, plus the user-test
intro and the deck, which are not the product.

### The theme has already answered this

```
colorTextSecondary   #45556c   slate-600
colorTextTertiary    #62748e   slate-500
colorTextPlaceholder #90a1b9   slate-400
```

Those are exactly the three values proposed above. Every Ant component already
draws these roles in slate; the hand-rolled classes draw the same roles in
gray. So it is not a new choice — it is the theme's own answer applied to the
half of the product that never got it.

**Measured on one untouched screen** (Team Management): "Team members",
"Active users in your team" and "Admins" paint `rgb(98, 116, 142)` — slate-500,
from the theme. The column headers two lines below paint `rgb(106, 114, 130)` —
gray-500, hand-rolled. Six elements against twenty-four, on one screen.

---

## D70 — every colour in the product takes its token's value

**Who:** Yana, 15 Dec. **Why:** she asked why the question of a colour came up
at all, when the tokens exist and components are meant to be wired to them.

### What the audit found

The wiring does not exist. `ConfigProvider` carries the theme **into Ant's own
components and no further**. Everything hand-rolled in Tailwind — the larger
half of the product — carries a hex transcribed from the style set once and
never checked against it since. `theme-vars.css`, generated from the same
tokens, exports sizes only (`--control-height`, `--control-radius`): there is
no colour variable, so a component could not read a token even if it wanted to.

```
colour uses in live product code        1324
        of those, reading a token          0
        matching a token's value          42
        matching no token at all          52
```

Counted over `src` without `src/imports/` — four files of raw Figma export that
nothing imports — and without the docs, the deck, the user test and the stories.

### What was done

Each of the 52 was classified by the role it plays on screen, and the value of
the token that owns that role was written in its place. The full list, with
swatches and ΔE, is `migration/token-audit.html`.

Text and icons: `#6a7282`→`#62748e` (183), `#9ca3af`→`#90a1b9` (65),
`#586e7d`→`#45556c` (12), `#374151`→`#314158` (4), `#0a0a0a`→`#0a2333` (7),
`#525252`→`#45556c` (1, the bell in the top bar).

Lines and surfaces: `#d1d5dc`→`#cad5e2` (11), `#fefeff`→`#ffffff` (1), and
`#f3f4f6` split three ways by what it was doing — a static divider to
`#e2e8f0`, a row hover to `#f8fafc`, a pill or avatar fill to `#f1f5f9`.

Status, where the component had drifted from its own scale: greens to
`#016630` and `#b9f8cf`, ambers to `#973c00`, `#fef3c6`, `#e17100`, `#fee685`,
reds to `#9f0712`, `#ffe2e2`, `#ffc9c9` and — for the filled Discard button
alone — `#c10007` with `#e7000b` under the cursor, blues to `#1447e6`,
`#155dfc`, `#8ec5ff`. `#5b21b6`→`#5d0ec0` for the crown in the paywall, and the
Custom-role badge to `badge.discount`'s own `#cbfbf1` / `#0b4f4a`.

`#d4183d` was read per use: as a fill it is the destructive control
(`status.error.action`), as a glyph it is a thing that went wrong
(`status.error.text`). The off track of a hand-rolled toggle went to
`border.dark` — the one place where the role was not obvious, since nothing in
the product uses Ant's Switch to match.

### What was deliberately left

**Two where the token and the component disagree on substance, not by drift.**
The primary button's hover is `#152c3c` in 17 places and in CLAUDE.md, while
`primary.hover` says navy-700 `#0e5475` — which is what the theme already hands
Ant's buttons, so ours and Ant's lighten differently today, ΔE 20.6. And
`Badge.tsx` writes `#1d293d` for the neutral badge's text where `text.body`
says slate-700 `#314158`.

**Five roles with no token at all**, so there was nothing to take: green-50
`#f0fdf4` and amber-50 `#fffbeb` (the lightest status fills), `#f59e0b` (the
unsaved dot, the test-mode border), `#fa4a3d` (the logo), and the decorative
palettes — chart series and the two dashboard-template accents in `data.ts`.

**A fourth grey the hex audit could not see.** `bg-gray-100` is written as a
Tailwind name, not a hex, in 24 places: the nav's active and hover surface, and
the hover of every borderless icon button. CLAUDE.md names both as gray-100
`#f3f4f6`. `surface.selected` says slate-100 `#f1f5f9` and `surface.hover` says
slate-50 `#f8fafc`, so the nav duplicates one token's role at a near-identical
value and the icon buttons duplicate another's a step darker. Untouched: it was
found after the list Yana approved, and it moves the rail.

### Verified

`npm run build` passed; `tsc --noEmit` over all 95 touched files shows the same
12 errors as before the sweep, all pre-existing and none about colour;
`npm run build-storybook` completed; `shots.mjs` took 25 of 25 with
`CONSOLE_ERRORS []`. Live: Analytics and Team Management both count **0**
elements in gray-500, gray-400 or `#586e7d`, where Team Management had six
theme-drawn slate elements against twenty-four hand-rolled gray ones before.

### D70 addendum — the primary button's hover is navy-700

**Who:** Yana, 15 Dec, on the open question above.

`hover:bg-[#152c3c]` is gone from the product: 16 places in 15 files now read
`#0e5475`, which is what `primary.hover` says and what the theme already hands
Ant's own buttons. Fourteen are hand-rolled filled buttons; two are navy text
links (`ApiDocsCard`, `ProductCard`) whose hover is the same
`interactive.hover` token. CLAUDE.md's Primary line was updated with them.

`CHART_COLORS.dark` keeps `#152c3c`: it is a series colour in the chart
palette, not a hover, and that palette has no tokens either way.

**Measured live**, on Settings → Developers, which carries both kinds of button
at once. Under the cursor, Ant's "Request Production Access" and our
hand-rolled "Dev Docs" both paint `rgb(14, 84, 117)`; the Ant one at rest
paints `rgb(10, 35, 51)`. Before this they lightened to different colours,
ΔE 20.6 apart.

`npm run build` and `npm run build-storybook` passed; `shots.mjs` took 25 of 25
with `CONSOLE_ERRORS []`.

**Still carrying old values, outside the product:** `src/usertest/IntroScreen.tsx`
and `src/deck/` hold the last `hover:bg-[#152c3c]` — which is why the built CSS
still generates that class — plus three `#586e7d`, one `#6a7282` and six
`#9ca3af`. They ship in the same bundle but are not the product, so they were
left alone.

---

## D71 — the neutral badge, and the rail's own grey

**Who:** Yana, 15 Dec, on the two open items from D70.

### The neutral badge's text

`Badge.tsx` wrote `#1d293d` — slate-800, a primitive, but one no token holds.
It is now `#314158`, which is what `text.body` and `badge.available.text` both
say. The comment above `TONES` claimed every pair was `-100` behind `-800`;
that was already the thing holding the wrong value in place, so it now says
what is true — `-800` for the four states, slate-700 for neutral. `Badge.mdx`
and the badge row in `theme-check` carried the old hex as a caption and were
corrected with it.

`fill="#1D293D"` stays on the widget resize handle in `DashboardCanvas` and
`DashboardFlow`: a half-opacity triangle is not a badge, and no token names it.

### bg-gray-100

Twenty-four places, written as a Tailwind name rather than a hex, which is why
the hex audit never saw them. Split by what they were doing:

- the rail's **active** item → `bg-[#f1f5f9]`, `surface.selected`
- every **hover** — rail items, the account block, and the borderless icon
  buttons in the top bar, the canvas pager, the settings rows, the export flow,
  the trial banner, the order panel → `hover:bg-[#f8fafc]`, `surface.hover`
- the placeholder fill in `ImageWithFallback` → `bg-[#f1f5f9]`

The deciding fact: the theme has given Ant's Segmented `itemSelectedBg: '#f1f5f9'`
all along, with the comment "the nav's active surface". So the rail's selection
and the segmented toggle's — which CLAUDE.md says must read alike — were a step
apart on two different scales. They are now the same value from the same token.

CLAUDE.md's two rows were rewritten, and the note that nav active and nav hover
"happen to share the same value" is gone: they are two tokens with two values
now, which is what it always claimed to want.

### Verified

`npm run build` and `npm run build-storybook` passed; `shots.mjs` took 25 of 25
with `CONSOLE_ERRORS []`; `tsc` over the touched files shows the same
pre-existing errors as before, none of them in those files and none about
colour. Live on Analytics: the active rail item paints `rgb(241, 245, 249)`,
"Orders" under the cursor paints `rgb(248, 250, 252)`, and the selected
segment of the grain toggle paints `rgb(241, 245, 249)` — the rail and the
toggle agree for the first time. No element on the page paints `rgb(29, 41, 61)`.

### Checked, not changed — the status table is already on the scale

Yana asked why the status colours were not from the primitives. They are: all
fourteen values resolve exactly to the primitive named beside them —
green-100/200/800, amber-100/200/800, red-50/200/800 plus red-700 and red-100,
blue-50/200/700 — in the palette she supplied on 9 Dec. They look unfamiliar
because that palette is the current Tailwind scale, where green-800 is
`#016630` and amber-800 is `#973c00`; the values they replaced (`#166534`,
`#92400e`) were the previous generation's, carried in from the Figma export.

### Where the unsaved dot is

`Sidebar.tsx:76` — an 8px amber dot after a dashboard's name in the dashboard
sidebar, shown while `d.isDirty`, titled "Unsaved changes".

**It is on no screen a user can reach.** `<Sidebar />` renders only when the
view is `analytics` and `state.sidebarView === 'navigation'`. `analytics` is
`hidden: true` in `IconNav`, so the only ways in are `analytics:new` and
`analytics:edit:<id>` from the Analytics tab strip — and both dispatch
`ENTER_EDIT_MODE`, which sets `sidebarView` to `'widget-library'`. Nothing in
the UI dispatches `TOGGLE_WIDGET_LIBRARY` or `CLOSE_WIDGET_LIBRARY`, and
`EXIT_EDIT_MODE` navigates away from the view as it restores `'navigation'`.
Walked it in the browser to confirm: the builder shows the widget library with
no control that would put the dashboard list back. The dot is live only in the
docs flow, which renders `<Sidebar />` directly.

Its `#f59e0b` is not amber-500: that step is `#fd9a00` in the palette. The same
`#f59e0b` is the left border of the test-mode strip in `TopBar`, the border of
the production card, a threshold in `benefitStatus.ts` and a chart series — a
strong amber accent with no token, still open.

---

## D72 — emerald leaves the scale; the brand accent is teal

**Who:** Yana, 15 Dec. She put up the palette and asked which primitives were
being named.

### What the comparison showed

`migration/primitives.json` matched her images **exactly** on the eight families
they carry — navy, slate, teal, green, amber, red, blue, violet, eleven steps
each, 88 values, zero differences — plus `base` (white and black), which she
added on 9 Dec. But the file held a ninth family, **emerald**, that was never on
her palette: it came in with the Figma export, and five of its steps were in
use, one of them as `brand.accent`.

### What was done

Each value moved to **the same step number in teal**, which in all five cases
was also the nearest step:

| | was | now | where |
|---|---|---|---|
| `brand.accent` | emerald-400 `#34d399` | teal-400 `#00d5be` | the online dot on the rail's avatar, a chart accent, the `benefitStatus` threshold |
| `badge.entitlement.bg` | emerald-100 `#d1fae5` | teal-100 `#cbfbf1` | the ENTITLEMENT badge, the canvas drop target |
| `CHART_COLORS.tealLight` | emerald-200 `#a7f3d0` | teal-200 `#96f7e4` | charts |
| `CHART_COLORS.mint` | emerald-300 `#6ee7b7` | teal-300 `#46ecd5` | charts |
| `CHART_COLORS.tealDark` | emerald-800 `#065f46` | teal-800 `#005f5a` | charts |

The brand accent moves ΔE 19.1 — a different colour, not a shade — so this was
hers to decide and nothing was touched until she did. `emerald` is gone from
`primitives.json`, with a `_emerald` note saying why, so nothing can link to it
again. CLAUDE.md's Brand accent and ENTITLEMENT rows were updated.

`CHART_COLORS` already called these four teal; now the names are true.

### Two things found while doing it

**The generator has been crashing silently on its last step.** `gen-theme.py`
writes `antdTheme.ts`, then tries to write every colour token into
`theme-vars.css` — and dies on `NameError: name 'T' is not defined`, the dict
being `t`. Because the crash comes after the first file is written, every run
looked successful and `theme-vars.css` kept only the five size variables. That
is why D70 could report that no colour variable existed for a component to
read: the generator meant to emit them and never got there. Fixed, and the file
now carries all 66 colour tokens — `--brand-accent`, `--text-muted`,
`--surface-selected` and the rest. `index.css` already imports it, so they are
live; nothing reads them yet, which is still the open piece of work.

**A theme token Ant ignores.** `Modal.contentPadding: 0` is not in Ant 6's
token type — `tsc` rejects it, so the modal padding it claims to switch off is
not actually switched off by this line. Left as found; it is not about colour.

### Verified

All 66 tokens resolve to a primitive, zero mismatches, and the scale is now
exactly her eight families plus `base`. `npm run build` and
`npm run build-storybook` passed; `shots.mjs` took 25 of 25 with
`CONSOLE_ERRORS []`. Live: the online dot paints `rgb(0, 213, 190)`, no element
on the page paints `rgb(52, 211, 153)`, and `getComputedStyle(:root)` returns
`#00d5be` for `--brand-accent`.

---

## D73 — four names for roles that had none

**Who:** Yana, 15 Dec: "придумай і додай токени під них", and the usage ring's
threshold "має бути зі шкали amber, warning група токенів".

Three values were already on her palette but had no token, so the product drew
them as bare hexes with nothing to link to. A fourth role — the amber of the
usage ring — was being drawn in `#f59e0b`, which is on no scale at all.

| token | primitive | role |
|---|---|---|
| `status.success.panel` | green-50 `#f0fdf4` | the lightest green fill: the success toast, the approved production card, the strip after an import, the CHART badge |
| `status.warning.panel` | amber-50 `#fffbeb` | the lightest amber fill: the pending production card, the warning strip in the import modal, the note on the entitlement page |
| `status.warning.accent` | amber-500 `#fd9a00` | solid amber on a graphic rather than in text — the usage ring once a benefit passes 75% |
| `icon.strong` | slate-800 `#1d293d` | darker than a glyph: a drawn mark, the widget's resize handle |

Three of the four change nothing on screen — the values were already right,
they just had no name. The fourth is a real change: `usageRingColor` returned
`#f59e0b` and now returns `#fd9a00`, ΔE 5.6, the nearest step of amber and the
only one of the four candidates under ΔE 14.

**Measured live** on Benefits Usage: the rings on the cards draw `#fd9a00`
(Airport Lounge at 88%), `#00d5be` while active, `#e2e8f0` once exhausted.

**A naming inconsistency this exposes, left for Yana.** `status.error` already
distinguishes the panel fill from the badge fill — `bg` is red-50 and
`badge_bg` is red-100 — while `status.success.bg` and `status.warning.bg` are
the -100 badge fills. So after D73 the lightest fill is called `panel` in two
families and `bg` in the third. Aligning them means renaming `status.error.bg`
to `status.error.panel`.

**Out of scope by her instruction:** the test-mode strip's left border
("не йде в розробку"), the logo's red, and everything in the charts.

### What she asked about, and what each one is

- **The production card's border** — Settings → Developers → Production Access,
  the `pending` state. "Production access requested", an amber-50 card with an
  `#f59e0b` border. Reached by clicking Request Production Access and
  submitting; walked it in the browser to confirm.
- **The unsaved dot** — `Sidebar.tsx:76`, and on no reachable screen: see the
  D71 addendum.
- **The chart series** — `ChartVisualizations.tsx:414`, the colour of an SLA
  column: teal above 95, `#f59e0b` above 85, red below. Charts untouched.
- **The Growth Tracking template** — `data.ts:162`, `color` and `bgColor` on
  `DASHBOARD_TEMPLATES`. **Dead data**: nothing renders either field, and
  nothing in the UI dispatches `APPLY_TEMPLATE`.
- **`docs/flows/ApiKeysFlow`** — a Dev Docs page that replays the API-keys
  screens inside a `DocFrame`. Its eight type errors are one mistake repeated:
  it hands `ApiKeysTable` an `onReveal`, `onRotate` and `onRevoke` that the
  table does not accept, so those buttons do nothing in the doc.
- **`EntitlementCard:165`** — the benefit card on Benefits Usage (Airport
  Lounge, Airport Fast Track). Its `badges` prop is typed with `BadgeTone`,
  which the file never imports.
- **`ExportFlow:72`** — the CSV / XLSX toggle in the export dialog, behind the
  PRO paywall. `setFormat` is narrower than the toggle's `onChange`; it works,
  the risk is only theoretical.

### Verified

70 tokens, all resolving to a primitive, zero mismatches. `npm run build` and
`npm run build-storybook` passed; `shots.mjs` took 25 of 25 with
`CONSOLE_ERRORS []`.

---

## D74 — the ring is green, the pending card's border is neutral, the deck and the user test come along

**Who:** Yana, 15 Dec.

### The usage ring's active step is green, not the brand teal

`usageRingColor` returned `brand.accent` while a benefit was active, which
after D72 made it teal — the brand's colour, used to say "healthy". Green says
that; teal says DragonPass. A new token mirrors the one D73 added for amber:

| token | primitive | role |
|---|---|---|
| `status.success.accent` | green-500 `#00c951` | solid green on a graphic rather than in text — the usage ring while a benefit is active |

So the ring now reads entirely out of the status families: green-500 active,
amber-500 past 75%, `border.default` once exhausted. **Measured live** on
Benefits Usage: `#00c951` (Flights at 30%), `#fd9a00` (Airport Lounge at 88%),
`#e2e8f0` (Airport Fast Track, exhausted).

### The pending production card wears the border every card wears

Settings → Developers → Production Access in its `pending` state had
`border-[#F59E0B]`, the only off-scale value left in the product outside the
charts. It is `border.default` `#e2e8f0` now, which is what the
`not_requested` card beside it already wore. The Dev Docs replica of the same
card went with it.

**Left for Yana:** the `approved` card still wears a green border
(`status.success.border`), so the three states now read neutral, neutral,
green.

### The deck and the user test

Swept with the same rules the product got: `#9ca3af`→`#90a1b9` (6),
`#586e7d`→`#45556c` (3), `#6a7282`→`#62748e` (1), `hover:bg-[#152c3c]`→
`#0e5475` (1), and the slide background `bg-[#f3f4f6]`→`#f8fafc` (2), which is
`surface.page` — a slide is a page, not a pill.

### Two dead things that still ship their colours

The class `hover:bg-[#152c3c]` is gone, but the built CSS still carries
`.text-[#6a7282]`, `.bg-[#f3f4f6]` and two dozen more. Two sources, both dead:

- **`src/imports/`** — nine files of raw Figma export, imported by nothing.
  Tailwind still scans them, so 25 off-token classes reach the bundle.
- **`src/styles/theme.css`** — 268 CSS variables from the shadcn era, of which
  **none** is read anywhere. They carry `--text-tertiary: #6a7282`,
  `--gray-100: #f3f4f6`, `--text-disabled: #9ca3af` and the rest of the values
  this migration has been removing.

Deleting both would take the last of the old values out of the shipped CSS.
Neither was in scope; flagged.

### Answered, not changed

**The export dialog's File type toggle already is a `SegmentedToggle`** — Ant's
Segmented inside our bordered white container, `.csv` / `.xls`, the selected
segment on slate-100, the same surface the rail's active item uses. Confirmed in
the browser behind the PRO trial. The only thing wrong with that line is the
type of `onChange`.

**The benefit card** is the one on Benefits Usage — Flights, Airport Lounge,
eSIM — and its `badges` prop is what carries ACTIVE, UNLIMITED, PAY AS YOU GO
and INACTIVE. That prop's type is the `BadgeTone` the file never imports.

### Verified

71 tokens, all resolving to a primitive. `npm run build` and
`npm run build-storybook` passed; `shots.mjs` took 25 of 25 with
`CONSOLE_ERRORS []`. The PRO trial started to reach the export dialog did not
persist a reload.

---

## D75 — the shadcn stylesheet goes, and two type errors turn out to be real

**Who:** Yana, 15 Dec: "видаляй src/imports і мертві змінні в theme.css",
"має бути з компоненту бейджу взято", and "то що робити?" about the toggle.

### `BadgeTone` comes from the Badge component

`EntitlementCard` typed its `badges` prop with `BadgeTone` and never imported
it. One line fixes it — and the moment the type became real, it caught
something: **`ActiveEntitlementsTab` passes `onManage` to a card that has no
such prop.** The prop went with the Manage panel in D45; the caller kept
sending it, silently dropped. The file is rendered by nothing, so this is a
third dead thing, not a live bug. Flagged for Yana, not deleted.

### The export toggle's type argument is written out

`ExportFlow` was not using the wrong component — the File type control already
is `SegmentedToggle`, Ant's Segmented in our bordered container, `.csv` /
`.xls`, the selected segment on slate-100. The error was inference:
`SegmentedToggle<T extends string>` infers `T` from `onChange` as well as from
`options`, and a `setState` accepts an updater function, not just a value, so
`T` widened to `string`. `<SegmentedToggle<ExportFormat>>` pins it.

### Four named Tailwind colour classes, all off the scale

`text-green-600` (×2), `text-amber-600` and `hover:bg-blue-100` were the last
colours in the product that were not written as a value. Named classes resolve
either to Tailwind's own palette or to the shadcn variables in `theme.css`, and
both are off our scale — Tailwind's `green-600` is `#16a34a`, the one in
`theme.css` was `#16a34a` too, ours is `#00a63e`. They became
`status.success.text` `#016630` for the two ticks, `status.warning.text`
`#973c00` for the amber twin of a red `#9f0712` reading, and `#dbeafe` for the
blue hover. A rule went into CLAUDE.md.

### `src/imports/` is deleted

Nine files of raw Figma export, imported by nothing, scanned by Tailwind, 25
off-token classes in the bundle.

### `theme.css` loses 237 lines

120 colour variables in `:root`, the whole `.dark` block, and the 98 colour
mappings in `@theme inline` that no class used. **Measured: not one of the 120
was read outside this file.** What stays is what `@layer base` and
`@utility no-scrollbar` actually need — `--background`, `--foreground`,
`--border`, the font weights, the radius, the shadows and the durations. 416
lines → 136.

**Verified as a no-op**, which is the only way to make a cut like this safely:
25 screenshots before the cut, 25 after, compared pixel by pixel. Three screens
differed — by 24, 68 and 212 pixels out of 5,184,000. Two runs of the harness
with *no* code change at all differ by 301 and 4,296 pixels on other screens,
so the cut sits well under the harness's own noise. Nothing moved.

### The dev harness's stale state name

`SharedCheck` passed `PaidControl state="not_entitled"`, a name that became
`'free'`. Fixed.

### Verified

11 type errors, down from 12, and two of the four problems are gone: what is
left is `ApiKeysFlow` (×8, out of scope), `ChartVisualizations:246` (charts),
`antdTheme.ts` `contentPadding` (not an Ant 6 token) and the newly surfaced
`ActiveEntitlementsTab`. `npm run build` and `npm run build-storybook` passed;
`shots.mjs` took 25 of 25 with `CONSOLE_ERRORS []`.

### Three dead things now on the list

- `Sidebar.tsx:76` — the unsaved-changes dot, on no reachable screen (D73)
- `data.ts:162` — `DASHBOARD_TEMPLATES.color` / `.bgColor`, rendered by nothing (D73)
- `entitlements/tabs/ActiveEntitlementsTab.tsx` — rendered by nothing (D75)
- and a fourth, in the product rather than the code: `ProductionAccessSection`'s
  `approved` state, which nothing sets

---

## D76 — a card is a card; the state is in the icon

**Who:** Yana, 15 Dec: "не треба робити кольоровою всю картку, тільки іконку
з її фоном", and "видаляй все мертве".

### Production Access

All three states now wear the same card — `surface.page` `#f8fafc` with
`border.default` — and the state lives in the 40px icon box alone:

| state | icon box | glyph |
|---|---|---|
| `not_requested` | `surface.selected` | `icon.default` |
| `pending` | `status.warning.bg` `#fef3c6` | `status.warning.action` `#e17100` |
| `approved` | `status.success.bg` `#dcfce7` | `status.success.text` `#016630` |

The title and body are the page's own `#0a2333` / `#62748e` in all three, and
Pending Review became a real disabled `Button` instead of a hand-rolled amber
rectangle at 50% opacity. **Measured live:** card `rgb(248,250,252)`, border
`rgb(226,232,240)`, glyph `rgb(225,113,0)`.

The Dev Docs replica of the same card carried its own set of off-scale values —
`#FEF3C7`, `#D97706`, `#92400E`, `#86efac`, `#16a34a`, `#166534` — none of them
on the palette. Ten replacements brought it in line with the real component.

### The dot is not dead, and D73 was wrong about it

Walking the app was not enough: `<Sidebar />` also renders inside **Dev Docs →
Dashboard Builder**, whose very first frame is "Sidebar — System + Saved" and
whose caption says "with unsaved indicator dots". The dot's branch is live;
it simply needs a dashboard with `isDirty`, which the mock data does not have.
So it stays, and it takes a token: `#f59e0b` → `status.warning.accent`
`#fd9a00`, the same amber-500 the usage ring wears, since both are a mark drawn
rather than written.

### What really was dead, and is now gone

- **`DASHBOARD_TEMPLATES.color` / `.bgColor`** — two fields, read by nothing.
  Removed from the records and from the `DashboardTemplate` interface. This
  takes `#8200db` and `#faf5ff` out of the codebase.
- **`entitlements/tabs/ActiveEntitlementsTab.tsx`** — rendered by nothing.
- **`entitlements/tabs/EntitlementsPerformanceTab.tsx`** — its only sibling,
  also rendered by nothing. The `tabs/` folder is gone with them.

**Kept on purpose:** the `approved` state. Nothing sets it today, but it is a
designed state that Yana has just ruled on, not dead code.

### Verified

`npm run build` and `npm run build-storybook` passed; `shots.mjs` took 25 of 25
with `CONSOLE_ERRORS []`. Type errors: 10, down from 12 this morning — the
`ActiveEntitlementsTab` one left with the file.

### Found while measuring, not fixed

**`src/app/components/docs/` never got the D70 sweep.** It holds 219 uses of
`#6a7282` and 64 of `#9ca3af` — the old tertiary and disabled greys — plus
about 70 more off-scale values across the flow files. Dev Docs is reachable
from every screen, so this is live UI drawn in last week's palette. Across the
whole of `src` there are 33 distinct off-scale values in 356 uses, and the docs
folder is roughly 330 of them. The rest: the charts (out of scope), the logo's
red (Yana: no token), and five Ant defaults still sitting in `antdTheme.ts`
(`#3d5159`, `#1677ff`, `#6c7173`, `#639975`, `#c9a881`).

---

## D77 — the docs folder finally gets the D70 sweep

**Who:** Yana, 15 Dec: "так, пройди свіпом по docs".

`src/app/components/docs/` was never swept in D70 — it was not counted as
"product code", though Dev Docs is one click from every screen. **320
replacements in 6 files.**

### The mechanical part — 268 replacements

| was | is | uses |
|---|---|---|
| `#6a7282` | `#62748e` slate-500, `text.muted` | 204 |
| `#9ca3af` | `#90a1b9` slate-400, `text.disabled` | 64 |

### The part that had to be read — 52 replacements

19 distinct values, each taken by role rather than by nearest step:

- `#f3f4f6` ×8, every one a plain inert fill (a code chip, an icon box, the
  viewport behind a frame), never a hover → `#f1f5f9`
- `#d4183d` ×5 read per use, as in D70: a fill is the destructive control
  `#c10007`, a glyph is the message `#9f0712`
- `#d97706` ×4 split by what it draws: a glyph or an arrow takes amber-600
  `#e17100`, an 11px line of warning text amber-800 `#973c00`
- `#b45309` went to `#973c00`, **not** to its nearest step amber-700 (ΔE 6.3
  against 10.9). It is the glyph beside a `#92400e` line of text, and the house
  rule is that a glyph follows the label it sits with
- the rest one to one: `#d1d5dc`/`#d1d5db`→`#cad5e2`, `#fee2e2`→`#ffe2e2`,
  `#fef3c7`/`#fef9c3`→`#fef3c6`, `#fde68a`→`#fee685`, `#166534`→`#016630`,
  `#92400e`/`#854d0e`→`#973c00`, `#991b1b`→`#9f0712`, `#586e7d`→`#45556c`,
  `#93c5fd`→`#8ec5ff`, `#2563eb`→`#155dfc`, `#1e40af`→`#193cb8`,
  `#5b21b6`→`#5d0ec0`

### Two things found on the way

- **The Storybook stories carried the same old grey** — 15 uses of `#6a7282`
  and one `#fee2e2`, in 13 story files. Swept with the same values.
- **`EntitlementCard`'s Unlimited loop** drew `#3b82f6`, Tailwind's blue-500,
  on a `#dbeafe` track. It is a mark drawn rather than written, exactly like
  the usage ring, so it takes our blue-500 `#2b7fff` and now reads as the same
  family: a -100 track under a -500 stroke.

### Verified

**Measured live** in Dev Docs: the old greys appear on **0** elements, the new
ones on 40 and 45; no old value survives anywhere in the DOM. The screenshot
run says the same and says it narrowly — of 25 screens only **13-dev-docs**
moved, by 73,908 pixels (1.4%), while the other five that differ at all sit at
68–401 pixels, inside the harness's own run-to-run noise of 301–4,296.

`npm run build` and `npm run build-storybook` passed; 25 of 25 shots with
`CONSOLE_ERRORS []`; 10 type errors, unchanged.

### Where the palette stands

**356 off-scale uses at the start of the day, 16 now.** Of those 16, five are
inside comments in `antdTheme.ts` that explain *why* an Ant-derived value was
overridden, two more are comments naming a value this migration removed, and
one is in `DASHBOARD_BUILDER_DOCUMENTATION.tsx`, a file of prose. What is left
drawing anything at all: the five chart values (out of scope), the logo's two
reds (Yana: no token), and the test-mode strip's left border in `TopBar.tsx`
(Yana: "не йде в розробку").

---

## D78 — the environment switcher's divider is a divider

**Who:** Yana, 15 Dec: "Так, дороби". The last off-scale value in the product
outside the charts and the logo.

The Production / Test switcher in the top bar drew its divider in `#F59E0B`
when Test was selected, and in `border.default` `#e2e8f0` when it was not — the
same 1px line, two different colours depending on state. It is
`border.default` in both now.

The state is not lost: the selected Test segment still carries
`status.warning.bg` `#fef3c6` behind `status.warning.action_hover` `#e17100`,
which is where a two-segment control says what it is. D76 settled the same
question on the production card — the surface and the divider are the shape,
the state lives in one place.

**Measured live:** fill `rgb(254,243,198)`, text `rgb(225,113,0)`, divider
`rgb(226,232,240)`. Of 25 screens only `21-test-mode` moved for a reason, by
136 pixels — a 1px line and its antialiasing; the other six that differ sit at
46–118, inside the noise.

### The palette is finished

Seven off-scale values remain anywhere in `src` that actually draw something:

| value | where | why it stays |
|---|---|---|
| `#FA4A3D` ×2 | `brand/DragonpassLogo.tsx` | Yana: "не треба тут токен" |
| `#3b82f6`, `#f59e0b`, `#d4183d`, `#104e64`, `#152c3c` | the two chart files | Yana: "графіки поки не чіпаємо" |

Everything else that greps as a hex is inside a comment explaining a decision.
From 1,324 colour uses with 52 distinct off-scale values on 13 December to
this.

### Verified

`npm run build` and `npm run build-storybook` passed; 25 of 25 shots with
`CONSOLE_ERRORS []`; 10 type errors, unchanged — `ApiKeysFlow` ×8,
`ChartVisualizations:246`, and `antdTheme.ts` `contentPadding`.

---

## D79 — Select wears the same chevron as FilterSelect

**Who:** Yana, 16 Dec: "в select компоненті має бути такий же шеврон, як в
filterSelect".

Two differences, not one.

**The glyph.** `Select` was letting Ant draw its own arrow — `anticon-down`, a
filled Ant Design icon on a `64 64 896 896` viewBox, sized in `em`. Every other
trigger in the product wears Lucide's `ChevronDown` at 12px on a `0 0 24 24`
viewBox with a 2px stroke. `Select` now passes that same icon as `suffixIcon`.

**The colour.** Ant draws the arrow in `colorTextQuaternary`, so Select's
chevron sat at a fixed slate-400 while FilterSelect's travelled with its label.
D63 says a trigger's chevron carries no colour of its own, so
`antd-overrides.css` now gives it `color: inherit`.

That rule needs its class doubled, for the reason the rotation rule above it
already documents: Ant's own rule has the same specificity and is injected
later in the `antd` layer, so equal weight loses on source order. Written once,
it computed to slate-400 anyway and looked like the override had no effect.

The rotation was already handled — D20 put `.ant-select-open .ant-select-suffix
{ transform: rotate(180deg) }` in that file, and it applies to the new glyph
unchanged.

**Measured, in Storybook and in the app.** Every State: the chevron is
`lucide-chevron-down`, 12×12, `rgb(10,35,51)` in all eight live states and
`rgb(144,161,185)` in the two disabled ones — it inherits, so disabled greys it
along with the rest of the control. Open: `matrix(-1,0,0,-1,0,0)`, which is the
180° turn. Live on Settings → General, the Default Time Zone select draws the
same.

### The one difference left — settled

**Yana, 16 Dec: "Лишити як є."** The chevrons are the same glyph; their hover
behaviour follows the control each one sits on.

FilterSelect's chevron moves through `#0a2333` → `#0e5475` → `#0d3c55` on
hover and press, because its trigger is a `Button` and an outlined button's
label moves. Select's stays `#0a2333`, because a field's text does not move
under the cursor — only its border does. The difference belongs to the
controls, not to the chevron, so it stays.

### Verified

`npm run build` and `npm run build-storybook` passed; `tsc` clean on the
touched file; 25 of 25 shots with `CONSOLE_ERRORS []`.

---

## D80 — one card surface, four jobs

> **The four variants are gone — see D81.** They named the content's job, which is not the card's to know. What stands from this entry is the inventory, the typography finding and the Cabin bug.

**Who:** Yana, 16 Dec, after the inventory: "Так, чотири."

`Card` modelled only padding, in two steps, and was used in 3 places out of 29.
The other 26 were a hand-written `div` carrying `bg-white rounded-xl border
border-[#e2e8f0]` — the one thing that never varies — and the component could
not say any of the three things that actually do vary.

It now takes a `variant` naming the job:

| variant | padding | adds |
|---|---|---|
| `panel` | md 20 | a block on a page; the default |
| `record` | md 20 | one record, title inside |
| `table` | none | `overflow-hidden`, so the first row's fill follows the corner |
| `widget` | sm 16 | `h-full`, to fill the canvas cell |

`padding` stays as an override — `none` / `sm` / `md` / `lg` on the 4px scale —
because the product genuinely uses three values for a panel. Each variant's
default is what that job most often uses today, so an override is now visible
in one grep instead of being buried in a class string.

`onClick` is the third axis: it makes the card respond, with the exact states
the benefit card and the dashboard widget already carried by hand — hover
border at 30% navy, the hover grey, and the focus ring. A clickable card is a
`div` with `role="button"`, never a `<button>`: a widget holds its own remove
and export buttons, and a button cannot contain one. That is the pattern
`DashboardCanvas` already used.

### A card is a surface, not a text context

Moving a hand-rolled card onto Ant's Card changes what the content inherits.
Ant's Card declares `14px / 22px`; a plain `div` inherits the page's `16px /
24px`. Both are inherited as lengths, so they reach the `text-[13px]` in a
table cell as well — **measured: the same Orders table is 86px shorter in one
than in the other, over nine rows.**

So `antd-overrides.css` now has the card inherit both. It takes neither side,
and the content goes on saying its own size, as it already does everywhere.
Without this, unifying the cards would have retightened every list in the
product.

### A bug this turned up

The app's root font is `ui-sans-serif`, not Cabin — so anything without an
explicit `font-['Cabin',sans-serif]` draws in the system font. Inside the
Orders table alone that was **14 text nodes**, the status badges among them.
Ant's Card does set the family from the theme, so the six tables that moved
across now draw their badges in Cabin. 13 of the 14 are fixed as a side effect;
the cause is still at the root, and is Yana's call.

### Where it stands

Six table containers are across: Orders, Role Management, Export Management,
Benefit Activation and the two tables on the entitlement detail page. With the
three that were already on `Card`, that is 9 of 29.

**Measured.** Role Management is pixel-identical (8 pixels of antialiasing out
of 5,184,000). Orders, Export Management and Benefit Activation differ only
where a badge changed typeface. Two runs of the harness with no code change at
all differ by 0 pixels on these screens, so the comparison is exact rather than
noisy. `npm run build` and `npm run build-storybook` passed; 10 type errors,
unchanged.

### Left to move, and the question they raise

25 hand-rolled cards remain. Seven are `Skeleton`'s own placeholder shapes,
which draw rather than contain and are better left alone. The other 18 are
records, panels and stat tiles — and moving them means settling the padding:

- **three table containers do not clip** (`SettingsTeamTab:181`,
  `ApiKeysTable:75`, `SettingsExportsTab:139`), and one of them works around it
  with `rounded-t-xl` on its header row
- **panels use three paddings** — 24px on Getting started, General settings and
  the plan block; 16px on the four stat tiles and the team stat; 20px elsewhere
- **records use three** — 24px on the benefit card, 20px on product, channel
  and the summary banner, 16px on a module

---

## D81 — the card is the shape, the content is a layer inside it

**Who:** Yana, 16 Dec, correcting D80 with the Monthly Activity Summary widget
in front of her: "картка скоріше оприділяє форму / поверхню… Вміст картки не
має регулюватись в компоненті картки, це накладається як окремим шаром."

D80 gave `Card` four variants — `panel`, `record`, `table`, `widget` — and each
set a padding. Every one of those names describes **what is inside the card**,
which is the thing the card has no business knowing.

**A table is not a card.** The widget in her screenshot is a card holding four
things: a title with its description, the export action in the corner, the
table, and a pagination bar. Call that arrangement a "table card" and the
component ends up owning a layout that a chart card, a KPI card and a settings
panel each need differently.

So `Card` now says four things and no more:

| | |
|---|---|
| the surface | white |
| the border | 1px, `border.default` |
| the corner | 12px, and the card **clips**, so whatever sits against the edge follows the curve |
| the states | only when it can be clicked |

`onClick` is the only prop that changes the card itself. It gives the surface
and the border their states — hover, press, and the focus ring for the
keyboard — and answers Enter and Space. **Press is new**: the border goes to
full `#0a2333`, matching what a bordered control already does under a finger.
`className` is for how the card sits in its parent (`h-full` in a canvas
cell), never for its contents.

`padding` is gone. The three call sites that passed one now wrap their contents
in a `div` that carries it — which is what every other card in the product has
always done, and what the dashboard widget does today with its own `p-4`.

The clipping stays on the card, not in the content: it is the corner being
honoured, not a decision about what is inside. The one thing it rules out is a
menu escaping the card by absolute position — `SettingsTeamTab:85` has one, and
when that card moves across, the menu wants a portal rather than a looser card.

### Measured

Role Management is pixel-identical (8 pixels of antialiasing out of
5,184,000). Orders, Export Management and Benefit Activation differ only where
a badge changed typeface, by the Cabin bug D80 records. Channels, Product
Modules and Developers moved because the card stopped imposing Ant's 14/22 —
checked on screen, all three read correctly. Two harness runs with no code
change differ by 0 pixels on these screens, so none of this is noise.

`npm run build` and `npm run build-storybook` passed, console clean on all 25
screens, 10 type errors, unchanged and none of them Card's.

---

## D82 — the typeface is said once, at the root

**Who:** Yana, 16 Dec, choosing this over finishing the card migration:
"Спершу шрифт."

The bug D81 turned up: nothing set a font family on the document. Tailwind's
preflight puts `ui-sans-serif, system-ui` on the root, so **every element that
did not carry `font-['Cabin',sans-serif]` itself drew in the system font** —
and that is why the class is written **645 times across 85 files**.

The typeface was already loaded properly (`src/styles/fonts.css` pulls Cabin
from Google Fonts) and Ant's own components already took it from the theme.
Only the gap between them was unpainted.

`gen-theme.py` now declares the family once, as `FONT_SANS`, and emits it
twice: into the Ant theme as it always did, and into `theme-vars.css` as
`--font-sans`. `theme.css` sets it on `html` in `@layer base`, beside the
`font-size` that was already there. The two cannot drift, because they are the
same constant.

### Measured

Before: 1 text node per page outside the typeface on each of the four main
views — a chart axis tick, `$0k`. After: **0 of 257 on Analytics, 0 of 119 on
Benefits, 0 of 117 on Orders, 0 of 127 on Settings**, and the root computes to
`Cabin, sans-serif`.

Nine screens moved, and only four by more than 305 pixels out of 5,184,000:
Team Management (15,642), the invite modal (10,097), the dashboard builder
(6,199) and Dev Docs (5,592). Those are the places where something had been
drawing in the system font — field labels, button text, the modal's helpers.
The other five moved by 50–305 pixels, which is the same text re-hinted.

`npm run build` and `npm run build-storybook` passed, console clean on all 25
screens, 10 type errors, unchanged.

### What this does not do

The 645 class strings are now redundant, not wrong — they say what the root
already says. Removing them is a sweep of its own, and worth doing only
together, so that nothing is left half-explicit. Not done here.

---

## D83 — the 645 are gone

**Who:** Yana, 16 Dec, straight after D82: "Прибрати 645 класів."

`font-['Cabin',sans-serif]` is out of the codebase: **645 occurrences in 85
`.tsx` files**, plus 2 more in `fieldStyles.ts` that the first pass missed
because it only walked `.tsx` — they sat in `CONTROL_BASE` and
`FIELD_READONLY`, which every bordered control in the product shares. One
`<span>` whose `className` held nothing else lost the attribute entirely.

The sweep took the token together with the one space that separated it from
the next class, so no class string was left with a double space or a stray
edge. The only mention left in the codebase is the comment in `theme.css` that
explains why the root rule exists.

### Measured

**Nothing moved.** Fourteen of the 25 screens differ from the run before the
sweep by 46–305 pixels out of 5,184,000 — and a run with no code change at all
reproduces those same numbers almost exactly (305, 216, 206, 140 on the same
four screens). Dev Docs differs by 4,248, against a noise floor measured at
4,296 for that screen earlier in the migration. One screen moved 68 pixels
where noise gave 0, which is a chart redrawing.

Live after the sweep: the root computes to `Cabin, sans-serif`, **0 of 262
text nodes** on Settings draw in anything else, and a text field — the case
worth checking, because a browser does not let form elements inherit a family
on their own — computes to `Cabin, sans-serif` at 14px. Tailwind's preflight
gives them `font: inherit`, so the root reaches them.

`npm run build` and `npm run build-storybook` passed, console clean on all 25
screens, 10 type errors, unchanged. Storybook takes the same
`src/styles/index.css`, so its preview inherits the root rule as the app does.

### A note on the measurement

The first comparison of this sweep showed 30–52% of pixels changed on every
screen. The dev server had died partway through; the harness had photographed
a dead page. Restarted, and the numbers above are from a live one. Worth
recording because the harness reports `SHOTS_TAKEN 25 of 25` either way — only
the per-screen assertion in that run caught it.

---

## D84 — a bordered table is a table, and a drawer is a drawer

**Who:** Yana, 16 Dec, marking up the card map: of the two table containers,
"це не картки, це просто таблиці"; of the order panel, "синє — то модалка";
and of everything else, "решту можна вважати картками".

D81 already said a table is not a card, but only about the *shape* of the
component. This settles the inventory with it.

**A surface that holds nothing but a table is a table.** Its border and its
radius belong to the table, not to a card underneath it. A card can hold a
table — the dashboard widget does, with a title, an export action, the table
and a pagination bar — but then the card is holding a composition, and the
table is one thing in it.

So the ruling removes more than the two she marked. **Six containers had
already been moved onto `Card`** earlier today, and every one of them holds a
header row and rows and nothing else — no title, no actions, no footer:

- `OrderManagementPage.tsx:232`
- `SettingsRolesTab.tsx:63`
- `SettingsExportsTab.tsx:163`
- `BenefitActivationPage.tsx:194`
- `EntitlementDetailPage.tsx:785` and `:889`

All six are back to the bordered `div` they were. **Measured: nothing moved** —
fourteen screens differ by 24–216 pixels out of 5,184,000, and Dev Docs by
4,248 against its own 4,296 noise floor. Which is the point: the card was
adding nothing to them.

`OrderDetailPanel.tsx:52` is the drawer's own surface, not a card inside it.
Left alone.

### What is a card, then

Thirteen, plus the dashboard widgets Yana has deferred:

| | |
|---|---|
| records, 3 | `EntitlementCard.tsx:101` (a `<button>`, not a `div`), `EntitlementsSummaryBanner.tsx:71`, `ProductDetailView.tsx:100` |
| panels, 5 | `GettingStartedCard.tsx:47`, `SettingsGeneralTab.tsx:92`, `PlanBlock.tsx:78`, `EntitlementDetailPage.tsx:591`, `:735` |
| tiles, 5 | `EntitlementDetailPage.tsx:544`, `:552`, `:560`, `:568`, `SettingsTeamTab.tsx:22` |

Three are already across: Channels, Product Modules, API documentation.

Not cards, and not going near `Card`: the table containers above plus
`SettingsTeamTab.tsx:181` and `ApiKeysTable.tsx:75`; the drawer; the seven
frames in Dev Docs that *draw* cards; the seven shapes in `Skeleton`.

**`ProductCard.tsx` is imported by nobody** — dead since the entitlements tabs
went in D76. Not counted above.

### The map

`migration/cards-map.mjs` photographs nine screens and reads every hand-rolled
card's rectangle out of the live DOM in the same pass;
`migration/cards-map/index.html` draws them over the screenshots, labelled with
file and line. That is what Yana ruled on, and it is re-runnable.

---

## D85 — every card is on the component

**Who:** Yana, 16 Dec: "Так, перенось."

The thirteen D84 named are across, and with the three that were already there,
**every card in the product now comes from `Card`**:

| | |
|---|---|
| records | `EntitlementCard`, `EntitlementsSummaryBanner`, `ProductDetailView` |
| panels | `GettingStartedCard`, `SettingsGeneralTab`, `PlanBlock`, the two on the entitlement detail page |
| tiles | the four on the entitlement detail page, `SettingsTeamTab`'s stat |
| already there | Channels, Product Modules, API documentation |

Each one is `<Card>` with a `div` inside carrying the padding and the content's
own layout. Anything that positioned the *card* in its parent — `mb-6` on
Getting started, `mb-4` on the banner, `group` where a child reads
`group-hover` — went to the card's `className`, which is what that prop is for.

### The two clickable ones were `<button>`

`EntitlementCard` and `EntitlementsSummaryBanner` were real buttons. They are
now `Card onClick`, which is a `div` with `role="button"` — the pattern the
dashboard widget already used, and the one that lets a card hold buttons of
its own. Each got an `aria-label`, since the element no longer carries a label
of its own: the benefit's product name, and "All entitlements".

### A card passes a height through

Two panels on the entitlement detail page are flex columns that fill their row
(`lg:flex-1 lg:min-h-0`). Ant puts a body between the card and its contents,
and that body would have stopped at the content's own height, leaving the
chart short of the card's bottom. `antd-overrides.css` now has

    .ant-card.flex > .ant-card-body { flex: 1 1 auto; min-height: 0;
                                      display: flex; flex-direction: column; }

keyed on the card having been asked to be a flex container, so a card nobody
sized is untouched. **Measured live:** both panels' bodies are 396px and 318px
inside cards of 398 and 320 — the 2px is the border.

### Measured

Thirteen screens differ from before the move by 3–388 pixels out of 5,184,000,
and Dev Docs by 4,223 against its 4,296 noise floor — all of it noise. The
entitlement detail page is not one of the 25, so its four tiles and two panels
were checked in the browser instead: six Ant cards on the page, the tiles in
their row, both panels filling their height, and clicking a benefit card still
opens it.

### What the build does not catch

Two of the moves left `<Card>` in a file with no import, and **`npm run build`
passed anyway** — esbuild strips types without resolving names, so the failure
only appeared as `Card is not defined` in the browser. Two screenshots came
back 32% and 84% different, which is what caught it. `tsc` is the check that
would have, and D59 already says so.

### Still hand-rolled, on purpose

Eight table containers and the order drawer, per D84. Plus `ProductCard.tsx`,
which nothing imports.

---

## D86 — the card the inventory missed, and the one nothing used

**Who:** Yana, 16 Dec: "так, видали, і покажи мені візуально все, що ти
зробила картками."

**`ProductCard.tsx` is deleted.** Nothing imported it — dead since the
entitlements tabs went in D76.

Drawing the map of what is now a `Card` turned up a card the inventory had
missed: **`PlaceholderCard`** in `EntitlementCard.tsx`, the benefit card for a
category the tenant does not carry. It is a second `return` in the same file,
so a scan that takes the first match per component never saw it — and on
Benefits Usage it is four of the ten cards on screen. It is now `<Card>` too,
with `onClick` passed straight through, so it takes the interactive states only
when it is given something to do, and `opacity-60` on the card's `className`
where the product is muted.

That is the lesson worth keeping: **the inventory was built by reading class
strings, and it under-counted.** The map is built from the live DOM, which
cannot miss a branch that renders.

### What the map shows

`migration/cards-map/index.html` — thirteen screens, every surface outlined and
labelled, green for `Card`, blue for a clickable one, grey for what stays out:
**36 cards, 7 of them clickable**, and 15 surfaces that are not cards (eight
table containers, the dashboard widgets Yana deferred).

### Measured

Nine screens differ from before this by 24–388 pixels out of 5,184,000, and
Dev Docs by 4,347 against its 4,296 floor. Noise. `npm run build` and
`npm run build-storybook` passed, console clean on all 25 screens, 10 type
errors, unchanged.

---

## D87 — Foundations: the theme, documented from the theme

**17 December. Yana:** "я хочу додати групу Foundations, де будуть сторінки типу
Colours, Typography, Icons, Spacing, Radius, Shadows and Effects, тобто по суті
все, що у нас є в темі."

Storybook held the components and nothing underneath them. Six pages now sit
above them in a `Foundations` group: Colours, Typography, Icons, Spacing,
Radius, Shadows and effects.

### They read the token file, they do not repeat it

Every swatch, every size and every shadow on these pages comes out of
`migration/tokens.json` and `migration/primitives.json` at render time —
the same two files `gen-theme.py` builds `antdTheme.ts` and `theme-vars.css`
from.

That is the point of the whole exercise. A documentation page that restates its
values is a fourth copy of the scale, and the fourth copy is the one that goes
stale without anyone noticing. Here a token added, renamed or re-pointed shows
up on the page by itself, and a page that disagrees with the product is not
possible: both are reading the same line of the same file.

`src/app/components/foundations/tokens.ts` does the reading — `flatten` turns
a flat group (`text`, `surface`) and a nested one (`status`, `badge`) into the
same list of `{ path, primitive, hex, use }`, so a swatch row always shows the
chain: the name a component asks for, the step on the scale it resolves to, the
value, and what it is for. `Blocks.tsx` draws them.

### The prose is written, the values are not

The reasoning on each page is the reasoning from this file and CLAUDE.md, in
full sentences: why there are exactly two border greys, why the grain of the
badge scale makes violet the commercial mark, why `full` is never a control.
What is hand-written is the argument; what is generated is every number.

### The sort lives in `main.ts`, not in `preview`

Foundations goes first, and inside it the pages run Colours → Typography →
Icons → Spacing → Radius → Shadows and effects, not alphabetically: Colours
comes before anything that uses a colour.

In Storybook 11 the sidebar order is `storySorts` in `.storybook/main.ts` — the
file already carried one, putting Controls before Surfaces before Status, and
Foundations was added to it. `parameters.options.storySort` in `preview.tsx`,
where every older example puts it, is read by nothing and fails silently; it
was set there first, the sidebar ignored it, and it has now been taken out so
there is only one place the order is said.

### A shadow sample needs a background

The first draft drew each shadow on a white card on the docs page's own white,
which is the one condition under which a 1px rim and a 2px drop are invisible.
Each sample now sits on `surface.page`, the background it has in the product.

### Measured

All six pages render, read from the live token files, with the sidebar in the
order above. `npm run build-storybook` passed. `tsc` over the repo: **the same
10 errors as before** — `ApiKeysFlow` ×8, `ChartVisualizations:246`,
`antdTheme.ts:251` — and none from these files. Note that the check now needs
`--resolveJsonModule`, since the pages import the token files.

---

## D88 — `text.secondary` is gone; the second rank of text is slate-700

**17 December. Yana:** "я хочу прибрати text.secondary, а text.body залишити,
і щоб він був slate-700 і все, що було text.secondary стало text.body."

The question that led here was hers: "я зараз не сильно розумію різницю між
text.body і text.secondary." There wasn't one worth keeping. `text.body` named
itself after the body text and was not it — the body text is navy
`text.heading`, 713 times over — while `text.body` slate-700 appeared four
times, all of them inside the neutral badge, where the same value already sat
in the badge group as `badge.available.text`. Two names, one job and a half.

### What changed

`text.secondary` slate-600 `#45556c` is deleted. `text.body` keeps its value,
slate-700 `#314158`, and takes over the work: supporting lines, the labels
beside a value, a modal's loose sentence, the hand-rolled outline button's
label, the neutral badge.

**The inactive icon went with it.** Asked whether `icon.default` should follow
the text to slate-700 or stay at slate-600, Yana chose to move it. That is the
answer that makes the change coherent rather than merely smaller: slate-600 was
carrying two tokens, and had the icon stayed behind, every icon sitting beside
a label would have been one step lighter than the label — a difference nobody
designed, left over from a token being retired. Slate-600 is now gone from the
product entirely. It stays on the scale in `primitives.json`, where an unused
step costs nothing.

The text ladder is four honest steps:

| | | |
|---|---|---|
| `text.heading` | navy-950 `#0a2333` | headings **and** body text, table cells |
| `text.body` | slate-700 `#314158` | the second rank, and every inactive icon |
| `text.muted` | slate-500 `#62748e` | captions, meta, table column headers |
| `text.light` | slate-400 `#90a1b9` | placeholders and disabled only |

### How it was done

`migration/tokens.json` lost `text.secondary` and re-pointed `icon.default`;
`gen-theme.py` now reads `text.body` for Ant's `colorTextSecondary` — Ant's
name for the slot, not ours — and regenerating wrote `antdTheme.ts` and
`theme-vars.css`, where `--text-secondary` no longer exists. Then 95 literals
across 41 files were swept `#45556c` → `#314158`. Nothing read
`--text-secondary`, so no usage had to be rewired; the hex in the components
was the only thing holding the old colour.

### Measured

Zero occurrences of `#45556c` left in `src`. All 25 screens moved, 583 to
30,585 pixels out of 5,184,000 — against a noise floor of 305 — so the change
is real on every screen, largest on the paywall, the dashboard-actions menu and
the export modal, which are mostly supporting text. `npm run build` passed,
console clean on all 25. Before and after side by side:
`migration/slate700/index.html`.

---

## D89 — one surface for anything chosen, and a chosen thing has no hover

**17 December. Yana:** "surface.subtle думаю має бути поєднано з
surface.selected, бо для surface.subtle пояснення звучить як 'the selected nav
item, the selected segment in a toggle', тобто все одно позначає якийсь обраний
стан, а обидва ці токени використовують slate-100. surface.selected_hover
напевно краще взагалі не мати, бо зазвичай вибрані елементи не мають стану
наведення."

Both were true, and the first one had already been caught once: CLAUDE.md has
said since D71 that "nav active is `surface.selected` slate-100", while
`gen-theme.py` was feeding the nav, the segmented toggle and the borderless
icon button's hover from `surface.subtle`. Same value, two names, and the
documentation and the generator disagreeing about which one the nav used.

`surface.subtle` is deleted. `surface.selected` slate-100 `#f1f5f9` now covers
everything chosen: the nav item, the selected segment, the chosen row in a
dropdown or list, and the borderless icon button under the cursor.

### The press on a segment was named for something that cannot happen

`surface.selected_hover` slate-200 was feeding three Ant tokens — the chosen
row's hover, `colorPrimaryBgHover`, and `Segmented.itemActiveBg`, which D64 set
as the press on a segment. Asked about that third one, Yana went straight past
the question: "якщо це натиск на обраний сегмент, то обраний сегмент не може
бути повторно натисненим, тільки невибраний може бути наведений і натиснений."

She was right, and Ant's own selector says so — read out of the running page:

```
.ant-segmented-item:not(.ant-segmented-item-selected)
                   :not(.ant-segmented-item-selected-text)
                   :not(.ant-segmented-item-disabled):active::after
```

Hover and press reach an **unselected, enabled** segment only. So the value was
never "the selected surface one step darker"; the comment in `gen-theme.py`
reasoned from a state that does not exist. `itemActiveBg` now takes
`surface.selected`: pressing an unselected segment shows the surface that
segment is about to take, which is the only thing a press there can usefully
say. `controlItemBgActiveHover` and `colorPrimaryBgHover` take it too — a
chosen row does not move under the cursor.

Slate-200 is no longer a surface anywhere. It stays what it has always been
first: `border.default`.

### `icon.light`

**Yana:** "до групи токенів іконок думаю варто також додати icon.light для
вимкнених станів компонентів, де є іконки."

Added as slate-400 `#90a1b9`, the step the disabled label already takes. It
changes nothing on screen, and that is the point: an icon is `currentColor`, so
in a switched-off control it already follows the label that
`disabled:text-[#90a1b9]` or Ant's `colorTextDisabled` set. The group now has a
step for every state the glyph has, rather than three and a gap.

### Measured

Every merged token kept its value, so nothing at rest moved: all 25 screens are
within noise of before (0–401 pixels, Dev Docs 4,349 against its 4,296 floor).
The changes are states a still screenshot cannot hold, so they were read out of
the running page instead — `--surface-subtle` and `--surface-selected-hover`
both resolve to nothing, `--icon-light` to `#90a1b9`, and on the Analytics
toggle `itemActiveBg` is `#f1f5f9` where it was `#e2e8f0`, with
`itemSelectedBg` and the painted "Daily" segment unchanged at
`rgb(241, 245, 249)`. `npm run build` passed, console clean on all 25.

---

## D90 — the press gets the token it is named for

**17 December. Yana:** "а натиск не має бути підв'язаний до токена? я не бачу
surface.pressed."

D89 pointed `Segmented.itemActiveBg` at `surface.selected`, on the reading that
pressing an unselected segment previews the surface it is about to take. That
is a fair description of what the press *looks* like, and a poor reason to bind
it there: the press was then tied to a token named for a different state, and
the only record of why was a comment in the generator. Change what a selection
looks like and the press would follow it for no reason anybody chose.

`surface.pressed` slate-100 `#f1f5f9` is added, and the press reads it.

It carries the same value as `surface.selected`, which is not an objection —
it is how this file already works. `surface.hover` and `surface.page` have both
been slate-50 since D1, kept apart with the note "same value as page for now,
separate token so they can part later". That is the same argument: two jobs
that agree today and need not agree tomorrow. What D89 removed was the opposite
case — `surface.subtle` and `surface.selected`, two names for **one** job.

Note also that `interactive` has named a hover and a press since D50, but as
the navy a border or a label moves to. The surface side had a hover and no
press. Now both sides of the pair are complete.

### Measured

No value changed, so nothing moved: `npm run build` passed. Read out of the
running page — `--surface-pressed` `#f1f5f9`, `--surface-selected` `#f1f5f9`,
`--surface-hover` `#f8fafc`, and the Analytics toggle's `itemActiveBg`
`#f1f5f9`, now reached through the token that says what it is for.

---

## D91 — a token names its role, and a dot is the only separator

**17 December. Yana:** "surface.white перейменуй в surface.default /
primary.base перейменуй в primary.default / commercial.pro_bg і
commercial.pro_text — чому не називаються commercial.pro.bg і
commercial.pro.text? чому десь розділення крапкою, а десь підкресленням?"

Three renames, and behind the third a question the file had never answered.

### `surface.white` → `surface.default`

Every other token in the group names a role — `page`, `hover`, `pressed`,
`disabled`, `selected`. This one named its value. That reads fine until the
surface is not white, at which point the token is either a lie or has to be
renamed in the same breath as its value changes, which is the one thing a token
exists to prevent.

### `primary.base` → `primary.default`

Yana settled the state vocabulary on 13 December: the resting state is called
**Default**, not Rest. The token had kept a third word for the same thing.
`primary.default` / `hover` / `active`.

### `commercial.pro_bg` → `commercial.pro.bg`

There was no rule; the underscore was there because nobody had asked. `status`
and `badge` have expressed the same `{bg, text}` pair as nesting from the
start — `status.success.bg`, `badge.confirmed.bg` — so PRO was the group out
of step, and the dot is what the file already meant by "this token has parts".

**The rule, written down in CLAUDE.md so it is settled:** a token names its
role, never its value; a dot is the only separator and it means nesting; an
underscore never appears in a name; the resting state is `default`.

### Still out of step, and not changed here

- `effect.shadow_subtle`, `shadow_raised`, `shadow_overlay`, `shadow_panel` are
  the last four underscores. Nesting them as `effect.shadow.subtle` would be
  the same move, but it changes the shape of a group that also holds
  `hairline` and `scrim`, which are not shadows — so it is Yana's call, not a
  tidy-up to slip in.
- Pressing is said three ways: `primary.active`, `interactive.press`,
  `surface.pressed`. One of those words should win.

### Measured

Renames only — no value moved. `gen-theme.py` had 3 readers of `surface.white`
and 11 of `primary.base`, all repointed; nothing in `src` or `migration` reads
the old names. `npm run build` passed, `tsc` unchanged at 10. The Colours page
in Storybook lists `surface.default`, `primary.default` and
`commercial.pro.bg` / `commercial.pro.text` without a line of code changing —
the nested pair renders through the same branch `status` and `badge` use.

---

## D92 — the border gets its states, and a press is called `pressed`

**17 December. Yana:** "беремо pressed / для бордерів не бачу токенів для
станів? коли наводимо на кнопку або поле або інший контрол, у нас там теж
бордер змінює колір, а токенів для цього не бачу / Вклади чотири тіні як
effect.shadow.subtle формат."

### One word for a press

`primary.active` → `primary.pressed`, `interactive.press` →
`interactive.pressed`. With `surface.pressed` from D90 and `border.pressed`
below, the system says it one way, and that way is the one the component
documentation already uses: Default / Hover / Pressed.

### The border had no states, and two other tokens were standing in for them

She was right that they were missing, and the interesting part is what the
theme was doing instead. The Input and Select border states read
`primary.default` for the pressed line and `interactive.hover` for the hovered
one — two tokens named for a button's fill and a button's label, borrowed
because they happened to hold the right values.

The group is now four, and the shape says what each pair is for: the first two
name **what kind of thing** is drawn, the last two **what is happening to it**.

| | | |
|---|---|---|
| `border.default` | slate-200 `#e2e8f0` | static — cards, rows, dividers; and a disabled control, whose line stops being interactive |
| `border.interactive` | slate-300 `#cad5e2` | a control at rest |
| `border.hover` | navy-700 `#0e5475` | that control under the cursor |
| `border.pressed` | navy-950 `#0a2333` | under a finger, focused from the keyboard, or a dropdown held open |

Nothing was invented: all four values were already in `CONTROL_BASE` in
`fieldStyles.ts`, where every control's states have lived since D11. This names
them, and `gen-theme.py` now feeds Ant's `hoverBorderColor` and
`activeBorderColor` from the border tokens rather than from the button's.

`border.pressed` navy-950 is deliberately **not** `interactive.pressed`
navy-800. A label lightens on press (D9); a line darkens. They were never the
same value, which is the clearest sign they were never the same token.

`border.dark` became `border.interactive` in the same pass — "dark" described
the value, not the role, which D91 had just ruled out.

### The shadows are nested

`effect.shadow_subtle` and its three siblings are now
`effect.shadow.{subtle,raised,overlay,panel}`, the last underscores in the
file. `hairline` and `scrim` stay leaves beside the ladder, because they are
not shadows. The Shadows page flattens the two shapes back into one list, so
the page reads the same as before while the file no longer has two conventions.

### Measured

Renames and names for values that already existed, so nothing moved: all 25
screens within noise of before (max 401 pixels, Dev Docs 4,349 against its
4,296 floor), console clean. `npm run build` passed, `tsc` unchanged at 10.
In Storybook, Colours lists the four border tokens and Shadows lists
`hairline`, `shadow.subtle`, `shadow.raised`, `shadow.overlay`, `shadow.panel`,
`scrim`. No old name survives anywhere in `src` or `migration`.

## D93 — the icons are Phosphor, and the weight is one line

**17 December. Yana:** "Замінити бібліотеку іконок у прототипі: Lucide React →
Phosphor Icons."

101 glyphs across 74 files. Nothing about how an icon is used changed: the
sizes are still 14 / 16 / 20px, the colour is still `currentColor`, an icon on
a button is still passed as the component (`icon={Trash}`, now, not
`icon={Trash2}`), and no icon gained a colour class.

### The names are not a rename

Phosphor names the object where Lucide names the act — `Search` is a
`MagnifyingGlass`, `Save` a `FloppyDisk`, a chevron a `Caret`, a bin a `Trash`.
So the map was made by looking at the drawings, pair by pair, rendered side by
side at 16px and at 44px, and every pair carries its reason. It lives in
`migration/icon-map.md`, with `icon-map.json` beside it as the file the codemod
actually read.

Two pairs were traps. What Lucide calls `Settings2` — lines with round knobs —
Phosphor calls `SlidersHorizontal`; what Lucide calls `SlidersHorizontal`
Phosphor calls `FadersHorizontal`. The names swapped places, the drawings did
not, and reading the names alone would have put the wrong glyph in both
places. And `Webhook`, which looked like the one glyph Phosphor was missing,
is the same webhooks.io sign Lucide draws, filed under Logos as
`WebhooksLogo` — Yana confirmed it on 17 December.

One pair has no answer and is Yana's call: `FileSpreadsheet`. Lucide draws a
document with cells; Phosphor tells files apart by the format lettered on
them, and the Upload user list modal takes both .xlsx and .csv, so either
lettered file is wrong half the time — and at 15px the letters are mush.
`FileText` stands there for now.

### The weight is a token, not a habit

Lucide has one stroke weight. Phosphor has six, and **none of them is Lucide's**.
Measured on the straight bar of `Minus`, as a share of the glyph's box:

| | share of the box | at a 16px icon |
|---|---|---|
| Lucide | 2 / 24 = 8.33% | 1.33px |
| Phosphor `light` | 12 / 256 = 4.69% | 0.75px |
| Phosphor `regular` | 16 / 256 = 6.25% | 1.00px |
| Phosphor `bold` | 24 / 256 = 9.38% | 1.50px |

`regular` sits a quarter lighter than what the product draws today, `bold` an
eighth heavier. Which one the product wears is a design decision, not a
migration detail, so it is named once — `ICON_WEIGHT` in
`shared/IconDefaults.tsx` — and handed to the app and to Storybook through the
same `AntProvider` that carries the theme. **Never pass `weight` on a usage**:
a glyph a shade heavier than the ones beside it is exactly what one library was
meant to prevent.

**It is `bold`** (Yana, 17 December), decided from all 25 screens shot in both.
The rail settles it: at 20px a `regular` glyph sits visibly lighter than the
semibold label beside it, so the icon reads a step behind its own word, and the
10px corner crown on Share and Export all but disappears. The cost is real and
is paid at 14px, where the densest glyphs start to close up — `Buildings` loses
its windows, `Couch` the gap under its back. The rail and the top bar are on
every screen; the Orders table is one.

### Four glyphs changed again once they were on screen

Same day, looking at the result rather than at the map:

- **The language picker is `Translate`, not `Globe`.** A globe already names a
  *channel* — H5, Web portal — in the top bar and in Settings → Channels, so a
  second globe two controls along read as another channel control rather than
  as a choice of language. `Globe` keeps the channel; the picker takes the
  glyph that is about words.
- **Download is `DownloadSimple`, Upload is `UploadSimple`** — the bare arrows,
  not the ones dropping into or rising out of a tray. D6's pairing is the
  reason: Export is `FileArrowDown`, a *document* with an arrow, and the
  trayed download put a second container next to it at the same size. A bare
  arrow moves a file that exists, a document with an arrow makes one, and now
  the two cannot be confused at 14px.
- **`FileSpreadsheet` is the plain `File`.** It is the one pair Phosphor has no
  like-for-like answer to: Lucide draws cells inside the document, Phosphor
  tells its files apart by the format lettered on them, and at the 15px this
  one is drawn at the lettering is mush — worse at `bold` than at `regular`.
  Since the modal accepts **both .xlsx and .csv**, a lettered file would be
  wrong half the time regardless. The candidates were rendered in the row they
  live in rather than compared by name
  (`migration/phosphor/filespreadsheet.html`): `FileDashed` says *no file* in
  Phosphor's own vocabulary, `Table` and `GridFour` are grids and not files,
  and between the lined `FileText` and the plain `File` the plain sheet reads
  more cleanly at that size. It claims nothing about the contents, which is
  right for a modal taking two formats, and the filename sits beside it. It is
  imported as `File as FileGlyph`, because Phosphor's name for the plain sheet
  is also the DOM type the modal types its upload with — unaliased, the
  compiler checks the component where the code means the uploaded file.

Product Modules is left as it is. Those glyphs are likely to be replaced by
custom icons from the other product (Yana, 17 December), so there was no point
choosing them carefully twice.

### Measured

`grep -rn "lucide" src` is empty and `lucide-react` is out of `package.json`.
`npm run build` and `npm run build-storybook` both pass. `tsc` is unchanged at
the same 10 errors — `ApiKeysFlow` ×8, `ChartVisualizations:246`,
`antdTheme.ts:252` — with none of them about an icon.

All 25 screens were shot from the same tree three times — Lucide, Phosphor
`regular`, Phosphor `bold` — and the three sets are kept in `migration/shots/`
under those names. Every screen changed, as it must, since the glyphs are
different; `bold`, which is what ships, differs from Lucide by between 4,491
and 12,403 pixels of 5,184,000 (0.09–0.24%), and `regular` by 4,314 to 11,674.
Either way that is glyphs alone — nothing shifted, no row or control moved.
Console clean on every run. Storybook's Foundations → Icons
draws Phosphor at 14/16/20px and the `IconButton` picker lists all 1,512 of
them.

The before / after, the three weights side by side at the rail, the top bar,
the dashboard controls and the Orders rows, and the one open question are in
`migration/phosphor/index.html`.

---

## D94 — the product is on the token scale

**17 December. Yana**, asked which of the two scales wins: "ця" — the token
scale, 10 / 12 / 14 / 16 / 20 / 24 / 28.

### There were two scales, and both were live

The question came out of hers: "в типографіці не бачу, де у нас стиль для
лейблу контролів (лейбл кнопки, наприклад)? абсолютно всі тексти в системі
мають бути підв'язані до текстових стилів." The missing control label turned
out to be a symptom.

Measured on the Analytics screen before anything changed:

| on screen | drawn at | the scale said |
|---|---|---|
| page title "Analytics" | 22px / 700 | `h2` 24px |
| table cell "17 Nov" | 13px / 400 | `body` 14px |
| table header "DATE" | 11px / 600 | nothing at 11 |
| hand-rolled control "Overview" | 13px / 600 | nothing at 13 |
| Ant button "All projects" | 14px / 500 | `body` 14/400 |

So Ant's own components drew from the theme at 14 while the hand-written
classes drew at 13, side by side on the same row. Counted across `src`: 13px
appeared **360 times**, the single most common size in the product, and had no
token at all; 11px 157 times, 15px 70, 22px 40.

### The move

Every off-scale size went to its nearest step, by role rather than by
arithmetic:

| | | |
|---|---|---|
| 9px → 10px | `badge` | an overline in the widget library |
| 11px → 12px | `caption` | table headers, meta, supporting text |
| 13px → 14px | `body` / `control` | body text, table cells, control labels |
| 15px → 16px | `section` | section headings |
| 17–18px → 20px | `h3` | modal and dialog titles |
| 22px → 24px | `h2` | page titles |
| 32px → 28px | `h1` | one KPI figure |

81 files. Afterwards `src` holds seven sizes and no others, except
`src/deck/DeckExport.tsx` at 64px — a presentation slide, not interface, and
deliberately outside the scale.

This also answers D7's open question about the modal title. Yana asked on
8 December why a modal heading looked so small; it was 18px while the scale
said 20. It is 20 now.

### `type.control`

Added: 14px / 500 — "the label on a control: a button, a segment, a dropdown
trigger, a pager." Body size, medium weight, because a control's label is read
as a thing you press rather than as a sentence. The value is not a choice —
it is what Ant's Button already draws, measured at 14/500. Three steps now
share 14px and are told apart by weight and role: `body` 400, `label` 500
above a field, `control` 500 on a button.

### The measuring instrument was on the old scale too

The screenshot harness probes for a screen's heading and falls back to
`[class*="text-[22px]"]` and `[class*="text-[15px]"]`. After the sweep it found
neither and two screens failed their assertion — which is exactly what the
assertion is for, and it caught the harness rather than the product. Updated to
24 and 16.

### What the change cost, on one table

Benefit Activation is the clearest case and worth recording honestly. The
"Upload time" column was **already** touching the Actions column before this —
the before shot shows `17:08View` with no gap. At 14px the timestamp no longer
fits on one line, so it wraps, rows grow taller, nine rows fit where ten did,
and the pagination bar is pushed below the fold. The collision is older than
this change; the wrapping is new. The column needs more room — left for Yana
to call.

### Measured

All 25 screens moved, 3.6% to 17.3% of pixels against a noise floor of 0.006%
— by far the largest visual change of the migration, and expected. Console
clean on all 25, `npm run build` passed. Before and after side by side:
`migration/typescale/index.html`.

**Not done:** this puts every text **on** the scale. It does not yet bind each
text **to** a named style — the sizes are still written as Tailwind classes at
each usage rather than taken from a token. That is the next step, and a larger
one.

---

## D95 — a column is as wide as what it holds, and a row's actions are icons

**17 December. Yana**, looking at what D94 did to Benefit Activation: "зроби
колонку UPLOAD TIME ширшою, щоб дати влізали, а не йшли на другий рядок / дії
в рядку (View, Download) мають бути icon button / якщо потрібно, таблиця може
мати горизонтальний скрол."

### The columns were shares of the window, not room for content

Every column was a percentage — `w-[24%]`, `w-[10%]`, `flex-1`. A percentage
gives a column a share of whatever width happens to be there, which has nothing
to do with what goes in it. So "Total rows" sat half empty at 10% while the
timestamp, which needs 111px, got whatever was left and wrapped onto a second
line. Taller rows, nine visible instead of ten, the pager pushed under the fold.

Each column is now sized in pixels from its own content, measured on the page
at the 14px scale:

| column | content | width |
|---|---|---|
| File name | longest 171px | 260px |
| Total / Valid / Failed rows | header 83px | 100px |
| Status | widest pill 85px | 116px |
| Created by | longest name 82px | 112px |
| Upload time | timestamp 111px | 140px |
| Actions | two 36px buttons + 16px gutter | 104px |

**Those widths are floors, not finals.** Every column but two grows by the
same amount to fill the surface — `grow basis-[N] min-w-[N]`. It took three
tries to get there, and both wrong answers looked like the same bug:

1. `flex-1` on the file name: it swallowed the whole remainder and came out
   386px for content of 171. Yana: "зараз колонка name занадто широка і
   виглядає це дивно".
2. Every column fixed: the remainder then parked itself in one gap, between
   Upload time and the pinned actions, and Upload time read as a 400px column.
   Yana: "зараз колонка UPLOAD TIME заширока для стандартних екранів" — the
   column was 140px, but a column plus the empty space after it is what the
   eye measures.

So slack in one place reads as a column that is too wide, wherever that place
is. Shared equally it is invisible: at 1440 each growing column takes 24px and
the row ends exactly at the surface's edge, with no gap before the actions.

**Upload time does not grow**, and neither do the actions. A timestamp is a
value of fixed length — every pixel added to its column is empty by
definition — and the actions are two buttons of a known size.



### The table scrolls rather than squeezes

988px of columns plus the row's padding. Below that the table scrolls sideways
inside its own surface — `overflow-x-auto` on the surface, `min-w-[988px]` on
the header row and every body row, so the two never drift apart. The **page**
does not scroll; only the table does. Measured at 1100px: 834 visible of 988,
scrollable, nothing wrapped.

A narrow window now costs a horizontal scroll instead of silently breaking the
layout, which is the trade Yana asked for.

### The actions column is pinned to that scroll

"колонка з діями має бути закріплена в кінці таблиці, якщо в таблиці
з'являється горизонтальний скрол" — so the actions stay reachable at any scroll
position instead of being the first thing that leaves the screen.

`sticky right-0 z-10`. There is no `ml-auto`: the data columns take the slack
themselves, so the cell already sits at the end of the row and sticky has only
the scrolled case to handle. The row's 16px of right padding moved off the row and onto this cell, so
the buttons sit the same distance from the edge whether pinned or not. The cell
carries the row's own background — white, slate-50 on hover through `group` —
or the cells sliding beneath would show through it.

**A pinned cell needs an edge, but only once there is something behind it.**
Scrolled, the timestamp passes under the actions and is cut mid-text; with
nothing marking the boundary the header read as a single word, `UPLOAD
TACTIONS`, and a clipped date looked broken rather than scrolled. So the cell
takes a 1px left border at all times and only its **colour** changes —
`border.default` `#e2e8f0` while `scrollLeft > 0`, transparent otherwise,
tracked by the surface's own `onScroll`. An unscrolled table carries no stray
vertical rule.

Two details cost a measurement each. Switching the border's *width* moved the
glyphs 1px sideways the moment the edge appeared — measured, 971 → 972 — so it
is the colour that changes and the width that stays. And the first version put
`border-l-transparent` in the cell's base classes and the colour in the
conditional one: two utilities for one property, which resolve by stylesheet
order rather than by the order they are written, so the transparent one won and
the edge never appeared. Exactly one colour class at a time now.

No shadow: none of `effect.shadow.*` is a left edge, and inventing a value for
one is Yana's call, not mine.

### View and Download are icon buttons

They were a word and a word-with-a-glyph, the second of them in `#1447e6` — a
blue belonging to no token, which goes away with the words. Both are now
`IconButton variant="text"`: `Eye` to open the batch, `DownloadIcon`
(`DownloadSimple`, the bare arrow — the file already exists, D6/D93) to take
the file. 36×36, borderless, on the row's own white surface.

Download on a still-processing batch is `disabled` rather than hidden, so the
row keeps its shape through the batch's life and the glyph greys to slate-400
on its own, being `currentColor`.

This is the only table in the product with an Actions column, so there is
nothing else to bring along.

### Measured

Ten rows again, every timestamp on one line (21px, none at 42px), 20 icon
buttons at 36×36, one of them disabled.

At 1440 the columns measure 284 / 124 / 124 / 124 / 140 / 136 / 140 / 104 and
the row ends at 1175px in a 1174px surface — it fills it, with nothing left
over to pool anywhere.

Pinning measured at 1100px, where the table scrolls (834 visible of 1032): the
View button's left edge is identical at `scrollLeft` 0 and scrolled to the end,
drift 0.000px. The cell reports `position: sticky`, `right: 0px`, and its left
border goes `rgba(0,0,0,0)` → `rgb(226,232,240)` on scroll. The page itself
never scrolls sideways; only the table does.

All 25 screens shot three times. Only `04-benefit-activation` moved for a
reason of its own; three screens moved 5,032px each on the last run and the
cause was **the calendar**, not the code — those shots were taken on 18 Dec
against a set from 17 Dec, and Analytics' activity table draws dates relative
to today, so every row read one day later while every figure beside it stayed
identical. Worth recording because three identical counts look like a bug until
you crop the region and read it. Console clean, `npm run build` passed, `tsc`
unchanged at the same 10 pre-existing errors.

---

## D96 — a shared control forwards its ref

**18 December. Yana**, with a screenshot of an open Status filter: "коли
клікаєш на фільтр, то з'являється додаткова квадратна рамка, вона не потрібна."

There was a second ring around the open trigger: the button's own, correctly
rounded at 8px, and a square one just outside it.

### Where the square came from

Not from the ring. `CONTROL_OPEN` is `ring-2 ring-[#0a2333]/10`, and a Tailwind
ring is a box-shadow, which follows the element's border-radius. Read live, the
button was `border-radius: 8px` with exactly that shadow — rounded, as intended.

The square was being drawn on **a second element nobody wrote**. Walking up
from the button:

```
BUTTON  ant-btn … ant-dropdown-trigger … border-[#0a2333] ring-2   radius 8px
SPAN    ant-dropdown-trigger …           border-[#0a2333] ring-2   radius 0px
```

Ant's Dropdown needs its trigger's DOM node to position the menu. `Button` is a
plain function component, so there was no ref to take — and rather than fail,
`rc-trigger` wraps a ref-less child in a `<span>`, copies the child's className
onto it, and measures that. The className it copied included `CONTROL_OPEN`. So
the ring was drawn twice: once on the button, where it is round, and once on a
span with no radius, where it is a square.

The span was there the whole time, on every filter, open or not — it only
became visible when the open state added something to draw.

### The fix is the ref, not the ring

`Button` and `IconButton` now `forwardRef` to the Ant button underneath.
Patching `FilterSelect` to stop passing `CONTROL_OPEN` would have hidden the
square and left the wrapper, and with it a trigger whose DOM node Ant has to
guess at.

**Any control in `shared/` that something can hang a menu, a tooltip or a
popover on forwards its ref.** It is not a nicety: without one the component is
silently wrapped, its classes land on an element it does not control, and the
symptom shows up somewhere else entirely as a stray square.

### Measured

Before: two `span.ant-dropdown-trigger` wrappers on the page, one per filter.
After: zero — the button carries `ant-dropdown-trigger` itself, its parent is
the filter row, radius 8px, and the single remaining ring is
`oklab(… / 0.1) 0 0 0 2px` on it. FilterSelect is the only Ant trigger in the
app, so nothing else was wearing a wrapper.

All 25 screens shot: only `23-orders-filter-open` moved, 1,960px, bounded to
the filter row itself (y 169–208 CSS) — the square ring leaving. Everything
else inside the noise floor. Console clean, `npm run build` and
`npm run build-storybook` passed, `tsc` unchanged at the same 10.

---

## D97 — the progress strip is Ant's Steps

**18 December. Yana**, on the activation drawer's four-step strip: "тут треба
вирівняти текст відносно іконок, а взагалі за основу візьми Antівський Steps
(це як компонент також має бути в сторібуку)."

### The alignment was a symptom

The strip was hand-rolled in `BatchDetailDrawer` — a flex row per step with the
marker and the label side by side, `items-start`. With every label on one line
that reads straight; the moment `Generating activation info` wrapped onto two,
its tick stayed level with the first line and the whole row went crooked.

Ant's `Steps` owns that layout, so it is now `shared/Steps.tsx`: Ant draws the
item, the rail between two markers and the wrapping, and we supply the marker
and the states. **Measured**: at the drawer's 880px, each marker's centre and
its title's centre sit at the same y, offset 0; at 420px, where every title
wraps to two lines, the offset is 1px of rounding.

### What stayed ours

The four states, and the marker that shows them. A step reports **its own**
state rather than the strip carrying one `current` index, because a run can
stop part-way: the step it stopped on is `failed` and the ones after it are
`pending` — absences, not failures, which is why they stay grey rather than
turning red with it.

| ours | Ant's | marker |
|---|---|---|
| `done` | `finish` | green-100 disc, green-800 tick |
| `active` | `process` | blue-100 disc, blue-700 spinner |
| `failed` | `error` | red-100 disc, red-800 warning |
| `pending` | `wait` | slate-100 disc, slate-200 ring, its number |

The disc is ours rather than Ant's numbered circle — but it carries the number
all the same; see D98, which settled that.

### Three things Ant needed told

- **`variant="outlined"`.** Ant 6 defaults `Steps` to `filled`, which renders
  the rail element but gives it no colour — the strip came out as four markers
  floating with nothing between them.
- **`word-break: normal` and `min-width: min-content` on the title.** Ant ships
  `word-break: break-word`, so a step narrower than its longest word split the
  label mid-word: `Validati / ng users`. The rail beside it gives up the space
  instead, which is what a `flex: 1` rail is for.
- **`align-items: center` on the item wrapper** — the fix Yana actually asked
  for. Ant aligns the marker to the top of the section.

The last two are in `antd-overrides.css` under `.dp-steps`, not inline, because
they are Ant's own classes.

### In Storybook

`Status/Steps`, beside Badge and Test mode — it reports a state rather than
taking input. Seven stories: a Playground, the four states together, a run in
progress, a finished one, a stopped one, a wrapping title at 420px (the case
that started this), and vertical. The stories carry a width decorator: with
none, Ant shrink-wraps each step to its title and the rails collapse to
nothing, which is not how the component is ever used.

### The harness had a blind spot

All 25 screens came back identical after this change — because **none of them
opened the drawer.** A component could be rewritten under it and the diff would
say nothing. Added `26-activation-drawer`, and it earned its place on the first
run: it caught two deprecation warnings no other screen could see,
`labelPlacement` → `titlePlacement` and `direction` → `orientation`, both
renamed in Ant 6 and both still working while warning. Fixed; console clean on
all 26.

`npm run build` and `npm run build-storybook` pass, `tsc` unchanged at the
same 10.

**The navy rail stays.** Ant colours a traversed rail with the primary, so the
line between two finished steps is navy `#0a2333` where the hand-rolled strip
drew every rail in `border.default`. Put to Yana as a change she had not asked
for; her answer, 18 Dec: "це ок, лишаємо". The dark line is how far the run has
got, and that is worth saying.

---

## D98 — what a step says, and what it is for

**18 December. Yana**, after D97 landed, on what was still missing.

### A step that has not happened says which step it is

> "все таки треба мати номери в іконках, а не просто пусті іконки, якщо там
> немає галочки чи лоадеру"

An empty disc reads as a thing that failed to load. The number reads as "fourth
of five, not yet". So `pending` carries `index + 1`, and the other three states
keep their glyph — the number is what fills the disc when there is nothing else
to put in it.

**The number is not `icon.light`.** Slate-400 is what a *glyph* in a
switched-off control takes, and a number is text: measured, `#90a1b9` on the
disc's `#f1f5f9` is **2.40:1**, well under the 4.5:1 text has to clear. It is
`text.body` `#314158`, at **9.45:1**. Slate-500 `#62748e` was the tempting
middle and fails at 4.35:1. The grey title beside it already says the step has
not happened; the number does not have to say it a second time by being
illegible.

Put to Yana as a departure from the token group she would have expected —
`icon.light` is what every other switched-off glyph takes — and confirmed,
18 Dec: "Лишаємо". **A number is text, and takes a text colour**, whatever the
disc around it is doing.

### It is a progress bar, and it may one day be navigation

> "На сірі кроки перескочити не можна, вони видимі, але не клікабельні… це
> скоріше як варіант прогрес бару, що показує статус задачі, а не навігаційний
> елемент. Проте цей компонент може у майбутньому бути використаний в якості
> journey navigation… Проте наразі такої задачі у нас на продукті немає."

So: **nothing is clickable**, and no `onStepClick` is built. The future is
recorded rather than coded — when a long form is split into stages, the steps
behind the current one become links and this component grows that, rather than
a second component appearing beside it. A prop built for a screen that does not
exist is a guess about a screen that does not exist.

### A circle is always a circle

> "іконки степів мають бути не овальними, а завжди круглими"

`h-6 w-6` is square on its own, but as a flex child beside a long title the
disc was being squeezed. It is now `h-6 w-6 shrink-0 aspect-square`.
**Measured** across all nine canvases of the docs page: 37 discs, every one
24×24.

### Descriptions, behind a boolean

> "у Анта є рядок підпису під заголовком кожного кроку — ми теж повинні це
> мати, але ці підписи мають бути booleans, по дефолту вимкнені"

Each item takes a `description`; `descriptions` on the strip draws them. **Off
by default**, because the strip is read at a glance and a second line per step
turns a glance into reading. The line lives on the item whether or not it is
shown, so turning it on is a switch rather than a rewrite — the `DescriptionsOff`
story is the same items with the flag down.

Ant 6 renamed the item field: it is `content`, not `description` (which still
works while warning).

### How many steps

> "кількість кроків не має бути обмежена, мінімум звісно 2, але рекомендацією
> має бути намагатися не використовувати степи для двох етапів тільки, а хоча б
> від трьох (проте прямо це не забороняємо)"

Written down, not enforced. A tuple type `[StepItem, StepItem, ...StepItem[]]`
would pin the minimum at two for free, and it was rejected: every caller that
builds its items with `.map` — which the drawer does — then needs a cast, and a
type that has to be lied to is worse than a sentence in the docs. Three or more
is a recommendation in the component's doc comment, the MDX page and the `Do`
list; `TwoSteps` and `ManySteps` (seven) are both stories, both working.

### The docs page was simply missing

> "наразі я не бачу сторінку docs для steps у сторібуку, наче там якийсь баг"

Not a bug. Every component in this Storybook has a hand-written `.mdx` beside
its stories — there is no `autodocs` tag anywhere and no `docs.autodocs` in
`main.ts`, so a component with no MDX gets no Docs entry. 18 of them had one and
Steps did not. `Steps.mdx` written; `status-steps--docs` now in the index.

### And a warning glyph that turned out to be ours

The Canvas toolbar carried a small triangle that Badge's did not. Traced it to
a button with `aria-label="Incomplete code snippet"`: six of the nine canvases
referenced module-level constants (`RUN[0]`, `WITH_NOTES`) that Storybook cannot
inline, so the snippet it showed a reader could not copy and run. Every story
now spells its items out. **Measured**: 9 canvases, 0 incomplete snippets.

---

## D99 — a row that opens a panel ends in a chevron, and the row is the control

**18 December. Yana**, having noticed the two lists disagreeing: "таблиці, які
містять замовлення, мають шеврони для відкриття модалки з даними про
замовлення, а на сторінці Benefit Activation модалка (drawer) … показується по
кліку на іконку ока. Тобто механіка і логіка досить схожа, а іконки для цього
різні."

### What was actually true

Both rows already opened on a click anywhere in them. Orders drew a chevron at
the end — a marker, no hit area of its own. Benefit Activation drew an **Eye
button**, in the pinned actions column, whose `onClick` was the same
`setOpenBatch(batch)` the row already ran.

So the Eye was not a second way in. It was the same way in, drawn twice, in a
column meant for what the row click does *not* do. D95 put it there when the
column was built; this takes it out again.

### The rule

- **A row that opens a panel ends in a `CaretRight`** — `#90a1b9`, darkening
  to `#314158` with the row, no click of its own. It says "this leads
  somewhere"; the row is what you press.
- **The actions column holds only what the row click does not do.** On
  activation that is Download, and nothing else. Where there is no such
  action, as on Orders, there is no actions column — only the marker.

The pinned cell is now `w-[80px]`: 36px button + **12px** + 16px chevron + the
row's own 16px padding, which is exactly 80. `ROW_MIN` falls 1032 → 1008. The
chevron sits outside the `stopPropagation` the Download button needs, so a
click on it reaches the row like any other.

**The 12 is the point.** It was 4 first, and at 4 the chevron sat against the
Download button's 36px hover square: the two read as a pair of controls, which
is the one thing the chevron is not (Yana, 18 Dec). **Measured** at 12: 12px
from the button's edge, 22px glyph to glyph, 16px from the chevron to the
row's edge.

### The row had to become a control

Taking the Eye away took the drawer's only keyboard route with it: the row was
a plain `div` with an `onClick`, reachable by mouse alone. So both lists'
rows now carry `role="button"`, `tabIndex={0}`, an `aria-label`
(`Open q4-gold-tier-wave-3.xlsx`, `Open order DP-24-8831`), Enter/Space, and a
`focus-visible` outline. Orders was in the same state and is fixed with it —
its chevron was never a button either.

The harness lost its handle with the Eye (`button[aria-label^='View ']`) and
picks up the row's new label instead.

### The pinned edge now follows overflow, not scroll

D95 showed the pinned cell's left border only once `scrollLeft > 0`. That is
the wrong test: content runs under the cell the moment the row is wider than
its surface, scrolled or not, and with no rule there the header read as
**`CACTIONS`** — the tail of CREATED BY flush against ACTIONS with nothing to
say one was passing behind the other. It is measured from
`scrollWidth > clientWidth` now, through a `ResizeObserver` rather than a
window listener: the surface also narrows when the nav rail collapses, and
that moves no window edge. A table that fits still carries no stray rule.

**Measured**: at 1440 the row is 1174px in a 1174px surface, edge transparent;
at the narrow pane 1008 in 762, edge `rgb(226,232,240)`. Clicking Download
leaves the drawer shut; clicking the row opens it.

---

## D100 — the icon tile has a surface of its own

**18 December. Yana**, on the benefit detail header: "фон іконки майже
зливається з фоном сторінки, треба інший колір, напевно темніший, і потім не
забути оновити колір в картці бенефіта на сторінці Benefits Usage."

`IconBox` was slate-100 `#f1f5f9`. On a white card that reads; on the benefit
detail header it sits on `surface.page` slate-50 `#f8fafc`, **one step away**,
and all but vanished. Both places she named are the same component, so one
change covers both — and the Settings tiles with them.

### The fill was the wrong lever

First attempt was a darker fill, slate-200, under a new `surface.raised` token.
Seen in the product: "мені не подобається slate-200 для кольору фону іконок,
давай повернемо як було і додамо легенький контур може?" (Yana, 18 Dec). Two
steps of fill made the tile read as a filled chip — a thing with a state —
rather than a quiet frame around a glyph.

**The edge was what was missing, not the weight.** So the fill goes back to
`surface.selected` slate-100 and the tile gains a 1px `border.default`
slate-200 outline — the same line every other static divider in the product
draws. It reads on the page and on white, and it stays a frame.

`surface.raised` is deleted again: it described nothing the product draws, and
a token that names a value nobody uses is worse than no token.

`border` on a `w-10 h-10` box keeps the box at 40px — Tailwind's preflight
sets `box-sizing: border-box` — so nothing beside it moved. **Measured**:
`rgb(241,245,249)` fill, `1px solid rgb(226,232,240)`, 40×40.

Moves with it, all through `IconBox`: the benefit detail header, the benefit
cards on Benefits Usage, Settings → Channels, Settings → Modules, Settings →
Developers, and the data-processing modal.

---

## D101 — usage alerts are a paid entry, and now the control says so

**18 December. Yana**: "треба оновити дизайн і логіку згідно із останніми
даними, тобто додати бейдж PRO і показувати модалку по кліку на тогли (коли у
юзера безкоштовний план, або пройшов траял, або закінчилась підписка)."

Nothing new was decided here — the copy deck has said it since the 14 Dec
answers. `SCOPE` lists "Benefits — export a benefit's activity, **set usage
alerts**"; `NEEDS_PRO` lists "Usage alerts — switching one back on, or changing
a threshold"; `EXPIRED_CONSEQUENCE` and `bannerTrial` both name them. The
control was the only place that had not heard.

- New `PaidEntry` **`alerts`**, titled **"Set usage alerts"**. Not "Switch on":
  changing a threshold or a recipient is the same paid act, which `NEEDS_PRO`
  already says in as many words.
- **The mark goes on the section heading**, not on each switch. A toggle has no
  label for a pill to sit beside, and four crowns in one card would read as
  four separate paid things rather than one.
- **Every toggle goes through `runPaid('alerts', …)`.** An entitled tenant's
  click flips it; anyone else's opens the paywall, which remembers the flip and
  runs it the moment a trial starts. No caller branches on state, and nothing
  is disabled — §4.2's rule, and the reason `PaidControl` has no `disabled`
  prop.

The thresholds follow their toggle and the recipients follow the pair, so
gating the switches gates the card without a second mechanism.

**Verified** on a `free` tenant: clicking either switch leaves it as it was and
opens "Set usage alerts · PRO" with the offer, the three-line scope and
Start free trial.

### A `free` tenant has no alerts running

Put to Yana as the one thing this left inconsistent; her answer, 18 Dec: "для
free вимкнути тогли у Usage alerts."

A tenant who has never had PRO could never have switched an alert on, so on
`free` both switches are off and the recipient list is empty — and with them
the thresholds and the Add field, which follow the switches already.

**Only `free`.** Both expired states keep their setup, because `STILL_YOURS`
promises exactly that — "Your alert setup — thresholds and recipients" — and
what stopped is the alerts running, which is what `NEEDS_PRO`'s "switching one
back on" is about. The seeded threshold numbers stay in the fields on `free`
too: they are what the switch would turn on, not something that was running.

**Verified**: on `free`, both switches off, no recipient chip, thresholds and
Add greyed. On Lapsed, both switches on and `admin@example.com` still listed.

---

## D102 — a menu picks its own side, and the last hand-rolled filters go

**18 December. Yana**, on the Daily usage period: "список вилазить за край, а
взагалі, список не завжди має йти вліво, а в даному випадку вправо." And on
the Recent activity row: "деякі кнопки менші по висоті, ніж мають бути."

Both were the same thing: the benefit detail page still carried its own
`FilterDropdown` and `RangeDropdown`, written before the shared ones existed.

- **`FilterDropdown` is deleted.** It was `h-8` where everything beside it is
  `h-9`, which is the height she saw. The page uses `FilterSelect` now, and
  its filters move from an `'all'` option to `''` with the clearing row
  `FilterSelect` puts on top itself — the rule since the filters section was
  written. **Measured**: Status, Customer, Created time, Redemption time and
  the period all 36px.
- **`RangeDropdown` is rebuilt on Ant's `Dropdown`** with `popupRender`, so
  the panel stays ours — the options, Custom Range, two date fields — while
  Ant decides which way it opens from the room actually available. Its own
  panel was `absolute right-0`, pinned to open leftward whatever was there,
  which is what ran off the window. `placement="bottomLeft"` is a preference,
  not an instruction: Ant flips it when the menu would leave the viewport.
  **Measured** at 1024 and at 820: opens rightward from the trigger, neither
  edge outside the viewport.

That also takes the page's last two hand-rolled outside-click listeners with
it.


---

## D103 — the header's global search is hidden

**18 December. Yana**: "в хедері давай сховаємо пошук, бо у нас зараз
глобального пошуку в продукті немає."

The field has always been a prop. There is no global index behind it, and a
field that searches nothing is worse than no field — it is a promise the
product does not keep, in the most prominent row on screen.

**Hidden, not deleted.** `GLOBAL_SEARCH = false` in `TopBar`, with the state
and the action left where they are — `state.globalSearchQuery` and
`SET_GLOBAL_SEARCH` are still in the store — so it comes back by flipping the
flag. The same way the Dashboards nav item waits in `IconNav`.

### And the row stopped claiming room it no longer needed

The left block was `flex-1 min-w-0`, which existed to stretch the search field.
With the field gone that only ate the space the stats on the right need, and on
a narrow window it pushed them under the selectors. It is plain `min-w-0` now;
`justify-between` on the row already puts the block left.

**Measured** at 1440: left block 24–492, right block 814–1416, no overlap.

**Pre-existing, not fixed**: below about 1200px the two blocks still collide —
both are `shrink-0` and the header has no responsive behaviour of its own.
Hiding the search made that better, not gone. Separate from this.


---

## D104 — one product, one glyph, in one place

**18 December. Yana**: "для eSIM має бути іконка sim-card з іконок phosphor."

### The glyph

`SimCard`, not `DeviceMobile`. An eSIM is a SIM, and the phone glyph is what the
**Dragonpass App** channel wears — two controls two steps apart in Settings
were drawing one glyph, which D93 already ruled against for the globe.

### What she actually found

Looking for where to change it turned up the cause, and it was not eSIM's
alone. The catalog data still carried **Lucide** icon names — `Plane`,
`Building2`, `Sofa`, `Smartphone`, `Zap`, `UtensilsCrossed` — while all five
`iconMap`s had been translated to **Phosphor** names in D43. Only `Car`,
`Ticket`, `Heart` and `Shuffle` are spelled the same in both libraries, so
those four resolved and **the other six fell through to `|| DeviceMobile`**.

A lounge, a hotel, a flight, a restaurant, a fast-track lane and an eSIM were
all wearing a phone, and the fallback made it look deliberate. **Measured**
before: six of the ten product cards drew the same path. After: ten distinct
glyphs, on Benefits Usage, the Orders rows, Settings → Product Modules, the
benefit detail header and the Add benefit catalog.

### One map

The five copies are gone. `src/app/components/entitlements/productIcons.ts`
holds the only one, with `productIcon(name)` and `productIconForSlug(slug)` —
the catalog is the one place a slug and an icon are tied together. The data now
names the Phosphor icon it wants, so there is nothing left to translate at
render time.

`ProductDetailView` keeps a local `featureIcon` map: the bullets inside a
product page — a globe, a price, a shield — are their own vocabulary, not
products.

**The fallback is a `Package`**, not a phone. An unknown name should look like
a gap, not like a decision. A silent phone is what hid this for a month.

### What stays a phone

`DeviceMobile` is still right in three places, and they were checked one by
one: the **Dragonpass App** channel in `TopBar` and Settings → Channels, and
the "Digital Pass / Passes / Tickets" bullets inside Lounge, Fast Track and
Tickets — a pass carried on a phone really is a phone.

### The harness could not have caught it

Screens 03 and 04 watch the benefit **list** and Benefit Activation; nothing
watched the benefit **detail** page, which also carries a product glyph. Screen
**27-benefit-detail** is added.

Its first attempt landed on the list page: a `sel` step runs 700 ms after the
one before it, and the ten-card grid is not up yet, so the click found nothing
and the shot would have been the list page labelled as the detail page. The
entry's `expect: { h1: 'Airport Lounge' }` caught that — the check D19 put
there doing its job — and the step now waits 1600 ms. A shot that landed on the
wrong screen is worse than no shot, because it looks like evidence.

**`AddBenefitModal.tsx` is imported by nothing.** It was rewired with the rest
and is still dead; left in place rather than deleted without asking.


---

## D105 — an order has twenty-three states, and one map holds them

**20 December. Yana** supplied the full status list from the backend with a
colour marked against each, then ruled on the two questions it raised: the
amber group stays one colour for now, and `Aftermarket Completion` goes green.

### The rule underneath

> **Green** — the customer has, or is getting, the thing they ordered.
> **Amber** — not yet. **Red** — never; the order is over.

It is worth writing down because it is the test for the twenty-fourth status.
It explains why `In Service` is green while `Processing` is amber: both are
"happening now", but in one of them the lounge is being used.

`Aftermarket Completion` is green on that rule — *completion* says the
after-sales case closed, and a closed case is green. It was the one place the
original marking disagreed with its own logic.

### One map

`src/app/components/orders/orderStatus.ts` holds the code, the label and the
tone together, and nothing else decides any of the three. `OrderManagementPage`
and `OrderDetailPanel` each had their own `statusTones` of three entries;
twenty-three would have been two lists to keep in step, which is how
`productIcons` went wrong (D104).

The codes are the backend's; the **label** is ours, which matters for §1 of the
questions file — several of these labels read as machine translation and may
have to change without the codes moving.

### Still open, in `tasks/UEP-5378-questions-orders-statuses.md`

- **The labels.** `Wait hand`, `Wait settle`, `Aftermarket Completion` look
  like literal renderings of Chinese backend strings (`售后` is *after-sales*,
  not *aftermarket*). A colour cannot rescue a word nobody understands
- **`Canceling` is red and should probably be amber.** It is to `Cancelled`
  what `Processing` is to `Completed`, and `Cancel failed` already exists to
  say the cancellation itself went wrong
- **Thirteen of twenty-three share amber.** The split that would fix it —
  amber for "waiting on a person", `info` blue for "the system is working" —
  needs no new token, since Export tasks already uses blue that way
- **A 23-row filter.** **Measured** at 1440×900: the Status dropdown is 624px
  tall and scrolls, covering most of the table

### What this forced, and it was overdue

`AFTERMARKET COMPLETION` is a **146px** badge where `CANCELLED` is **86**.
Orders was the last table still on percentage column widths, with `flex-1` on
Status — both forbidden by D95 — and at 1440 the longest badge only just fitted
in the ~150px that happened to be left over. Below that it broke.

Every column is now a pixel floor measured from the longest thing in it, and
they grow from those floors equally. **Measured**: at 1440 the row is 1174 in
1174, no scroll; at 1100 it is 1012 in 834, scrolling inside its own surface
with the page still.

The chevron is **pinned**. D95 pins an *actions* column and Orders has none —
only the marker — but Benefit Activation keeps its chevron on screen inside its
pinned cell, and one marker behaving two ways on two tables is what D99 set out
to stop. Its edge follows the overflow, as D99 requires: **measured**
`rgba(0,0,0,0)` at 1440, `rgb(226,232,240)` at 1100.

### The harness baseline goes stale when the date moves

The run against the 18 Dec baseline showed eight analytics screens moved by
about 0.45% each — far above the 305px noise floor — and none of them is
anything this change touched.

`src/app/timeSeries.ts:74` anchors every series to `startOfDay(new Date())`, so
each screen with a chart or a relative timestamp re-buckets as the calendar
moves. The baseline was taken on 18 December and this run on the 21st.

**Proved rather than assumed**: re-running `01-analytics-overview` and
`27-benefit-detail` the same day gives **0 pixels** against the run an hour
earlier. The split is clean — the three Orders screens are this change, the
eight date-driven ones are the clock, and every Settings screen, Benefits
Usage, Benefit Activation and Dev Docs is exactly 0.

So a baseline is only comparable on the day it was taken, for any screen with a
date on it. Worth knowing before reading a diff as a regression.


---

## D106 — a menu is eight rows and a bit, then it scrolls

**21 December. Yana**: "для дропдаун меню... коли воно відкрите, треба
вирішити максимальну висоту, все, що не влазить - просто вертикально
скролиться... максимальне обмеження висоти дропдаун меню має стосуватися всіх
місць, де цей компонент застосований."

Ant leaves a dropdown as tall as its contents and only clips it against the
viewport. **Measured** before: the Orders status filter, twenty-three rows,
opened **640px** tall and covered most of the table it was there to filter. The
height of a menu was a function of how many rows the data happened to have.

### 320px

A menu row is **36px** — the control height, measured, not chosen. 320 is eight
full rows plus two thirds of a ninth, and the menu's own 4px of padding.

**The cap is deliberately not a whole number of rows.** One that landed on a
row boundary would look like the list ends there, with nothing on screen to say
it scrolls. The partial row is the affordance.

The price is that a nine-row menu — Product type — scrolls by 12px rather than
drawing in full. That is honest: it does not fit the height we decided on.

### One rule, every menu

`--dp-menu-max-h` in `antd-overrides.css`, on `.ant-dropdown-menu` and
`.ant-select-dropdown .rc-virtual-list-holder`. It reaches every `Dropdown` and
every `Select` without a component having to remember it, which is the point —
Yana asked for it to apply wherever the component is used, and a prop each
caller passes is a rule that gets forgotten.

`Select` *also* passes `listHeight`, because Ant sizes that virtual list from a
prop rather than from CSS and would otherwise cap it at its own default 256.
`MENU_MAX_HEIGHT` in `fieldStyles.ts` holds the number for that one case, with
both sides commented to point at each other. Two places for one number is a
real cost and the alternative was `!important` against Ant's inline style,
which would have left Ant's virtualisation thinking the list was a different
height from the one drawn.

**Measured** after: status (23 rows) 320px and scrolls, product type (9 rows)
320px and scrolls, benefit type (4 rows) 152px and does not.

In Storybook on **FilterSelect** and **Select**, with `LongList` and
`ShortList` canvases on the first.

---

## D107 — the pinned cell carries the row's right padding

**21 December. Yana**: "коли таблиця вузька і зявляється горизонтальний скрол,
то шеврон не має бути так близко до краю таблиці, відстань шеврону до краю має
бути однаково незалежно від того, чи є скрол в таблиці чи немає."

D95 already said this — "the row's right padding lives on this cell rather than
on the row so the buttons sit the same distance from the edge either way" — and
Orders was the one table that did not do it. A sticky cell parks against the
**scroll container's** edge, which sits inside the row's own padding: with
`px-4` on the row the chevron went flush to the table's border the moment the
table scrolled, and 16px in when it did not.

The row keeps `pl-4`; the marker cell is `w-[64px] pr-4`, so the chevron sits
in the same place as before when nothing scrolls. **Measured**: 17px from the
chevron's right edge to the surface's — the 16px of padding and the 1px
border — at 1440 with no scroll **and** at 1100 with one.

Benefit Activation and Export tasks already carried their padding on the
pinned cell; only Orders had this.


---

## D108 — the header's fill belongs to the row, and a pinned cell is row-height

**21 December. Yana**, with a screenshot of the Orders header: "немає фону в
хедері таблиці", and a second of a badge: "тут теж щось дивне".

Two faults, one cause each, both only visible once the table scrolls.

### The fill stopped at the scroll container

Orders painted the header on a **wrapper** around the row:

    <div className="border-b bg-[#f8fafc]">        <- as wide as the container
      <div className={`${ROW_MIN} flex ...`}>      <- as wide as the table

A block child of a scrolling box is as wide as that box's content area, not as
wide as its overflowing contents. So the grey and the rule under it ran to
834px while the row ran to 1012, and from `STATUS` rightwards the header showed
the surface's own white. **Measured** after: the header is 1012 wide,
`rgb(248, 250, 252)`, the same as `scrollWidth`.

Benefit Activation and Export tasks already put the fill on the element that
carries the min-width. Orders was again the one that did not.

### A pinned cell was only as tall as its glyph

The row is `flex items-center`, so a child is as tall as its own content — the
marker cell was 39px in a 68px row. Its background is what stops the data
columns showing through, so a badge sliding under it was covered across the
middle and peeked out above and below: a sliver of green beside a half-cut
`AFTERMARKET COMPLE`.

`self-stretch` on the pinned cell fixes it — the row keeps `items-center` for
everything else. **Measured** at 1100 scrolled to 0: the status column is
completely hidden, no sliver, the divider one clean full-height line.

Benefit Activation had the same gap, 1px rather than 20 — its tallest row
content is a 36px `IconButton` and the cell was exactly 36 in a 37px content
box, so nothing showed yet. Given the same class, both tables got the same
class. Export tasks uses a grid, whose items stretch by default, and needed
nothing.


---

## D109 — the divider has 16px on both sides of it

**21 December. Yana**, on Benefit Activation: "коли в таблиці є горизонтальний
скрол, то колонка/клітинка мають мати паддінг збоку, щоб дівайдер не був
прибитий до краю". And on Orders: "відстань зліва до дівайдера від шеврона є
більшою, ніж до краю таблиці справа, має бути однаково, але при цьому відстань
до краю таблиці не має стати ближчою".

D107 put the row's right padding on the pinned cell and stopped there, so the
cell had a gap on one side and none on the other. Both faults are that.

### Orders: the slack was in the wrong place

`w-[64px] pr-4` with `justify-end` left **31px between the divider and the
chevron and 16 between the chevron and the table's edge** — measured. The cell
was simply wider than its contents and the remainder pooled at the start.

Now `w-[49px] px-4`: 1px divider + 16 + the 16px chevron + 16. **Measured**:
16 and 16. The edge gap is the one that did not move, which is what Yana asked
for - the fix takes the extra off the inside, not off the edge.

### Benefit Activation: no gap at all on the left

`w-[80px] pr-4` meant the divider was drawn hard against the download button's
hover square, and in the header against the word itself: `CRE|ACTIONS`.

Now `w-[97px] px-4`: 1px + 16 + 36px button + 12 + 16px chevron + 16.
**Measured**: divider to the button 16, chevron to the edge 16, the 12 between
button and chevron untouched (D99 - the chevron is not a second control).

The left 16 is to the button's **box**, not to its glyph, which sits a further
10px in. A borderless `IconButton` is a 36px square with a hover surface, and
that square is the thing the divider must not touch.

`ROW_MIN` follows the arithmetic: Orders 1012 → **997**, Activation 1008 →
**1025**.

Export tasks needed nothing: its pinned cell is divided by a shadow, not a
border, so there is no line to crowd.

**Harness** 27/27, console clean. Four screens moved and they are the right
four: `02-orders` 2.545%, `04-benefit-activation` 2.334%,
`23-orders-filter-open` 2.283% (the same table behind the menu),
`22-orders-detail-panel` 1.335%. `13-dev-docs` 0.084% is its own noise floor.


---

## D110 — Recent activity is a table like the others

**21 December. Yana**: "таблиця замовлень на сторінці бенефіту не працює як
треба - колонка з шевроном там не закріплюється."

It did not pin because **nothing told it to**. Recent activity had never been
through D95: percentage columns (`w-[18%]`, `w-[12%]`) with `flex-1` on
Redemption time, a `w-[48px]` marker cell with no `sticky` on it at all, and
the surface wrapped three deep — `overflow-hidden` around `overflow-x-auto`
around a `min-w-[860px]` div.

Brought up to the same rules as Orders and Benefit Activation:

- **Pixel floors, measured** (D95). `ORD-2026-0044` 111, `Airport Fast Track`
  plus its 14px glyph and 8px gap 123, `CUSTOMER` 68, the `Cancelled` badge
  68, `20 Dec 2026, 08:05` 125, `REDEMPTION TIME` 113
- **Each floor is that measurement plus 16.** The first pass set them to the
  bare numbers and the columns touched at their narrowest: the header read
  `CUSTOMERSTATUS`, and a date ran into the one beside it. Orders has always
  carried 12–22px of the same slack; 16 is the step the rest of the system
  spaces by. **Measured** after: the tightest header gap is 17px
- **The marker is pinned** — `sticky right-0`, `self-stretch`, `px-4`, and the
  `ResizeObserver` edge (D99, D107, D108, D109). The three wrappers collapse
  to one `overflow-x-auto` surface with the min-width on each row
- **The row is the button** (D99): `role`, `tabIndex`, `aria-label`,
  Enter/Space and a `focus-visible` outline. It opened the panel on click
  alone before, so the keyboard could not reach it

`ROW_MIN` is 789 — 724 of columns, the 49px marker, the row's own 16.
**Measured**: at 1440 it fills 1174 and does not scroll, the divider is
transparent; at 900 the surface is 634, the row 789, it scrolls sideways, the
page does not, the divider is `rgb(226, 232, 240)` and the chevron holds its
place. Both gaps 16.

### What the harness could not tell me

`27-benefit-detail` came back at **0 pixels**, and that is not evidence the fix
works: the harness shoots a 1440×900 viewport and Recent activity sits below
the fold on that page. The zero says nothing above it moved. The fix itself is
held up by the measurements above, taken in the browser at 900 and 1440.

The memberships table higher on the same page is still on percentages with a
`flex-1`. It has no marker column and no row click, so nothing is mispinned -
left alone rather than widening the change unasked.


---

## D111 — two columns sized to their headers, one that takes the rest

**21 December. Yana**, on Swappable Entitlements Detail: "колонка Membership
Code має бути фіксована в пікселях, як і колонка Swappable Entitlements, а
колонка Eligible Products повинна заповнювати решту ширини таблиці... таку
ширину, щоб охопити назву колонки так, щоб вона не розбивалась на два рядки,
але не робити занадто широкими, так як контент цих колонок короткий, тільки
назви колонок довгі."

### The one place a `flex-1` is right

D95 says never `flex-1` on a single column, because slack landing in one place
reads as a column that is too wide. **Eligible Products is the exception**, and
the reason is what the column holds: pills that wrap. Slack there is spent on
content - fewer rows of pills - rather than sitting empty. The other two hold a
ten-character code and a single digit, so every pixel added to them *is* empty,
which is why they are fixed rather than sharing.

This is a rule with a reason, not a rule with an exception list. A column whose
content consumes width can take the remainder; a column whose content is a
fixed length cannot.

### Sized from the header, not the content

Unusually, the header is the longest thing in both columns: `MEMBERSHIP CODE`
**118** against an 84px code, `SWAPPABLE ENTITLEMENTS` **166** against one
digit. So the width is the header plus the 16 that keeps two headers from
touching (D110) - 134 and 182 - and not a pixel more.

**Measured** at 1440: 134 / 182 / 433, every header on one line (15px), gaps 17
and 16. At 820: 134 / 182 / 206, headers still one line, and the pills wrap to
three rows - the narrowing is absorbed where it should be. `shrink-0` on the
two is what guarantees the header can never wrap: they do not compress at any
width.

`MEMBER_ROW_MIN` is 488 - 134 + 182 + 140 of pills + the row's own 32. The
three nested wrappers collapse to one `overflow-x-auto` surface, as on Recent
activity.

### Still outside the harness

`27-benefit-detail` is 0 pixels again, and again that is not evidence: the
screen opens **Airport Lounge**, which is not swappable, so this table does not
render there at all - and it would be below the 900px fold even if it did.
Checked in the browser at 1440 and 820 instead. The harness shoots a viewport
and `shots.mjs` has no scroll step, so a new screen would not reach it either;
noted rather than built, since nothing asked for it.


---

## D112 — the filters break to the second line as one block

**21 December. Yana**: "коли фільтри не вміщаються в один рядок, мають йти всі
разом на другий, а на першому має залишитись зліва пошук, справа кнопка
експорту. коли місця достатньо, то фільтри просто правіше від пошуку."

The row was a plain `flex flex-wrap`, so it shed **one filter at a time**. On
Recent activity that left a single `Redemption time` and `Clear all` on the
second line with Export stranded beside them on the first — the screenshot
Yana sent.

### Why no CSS does this

A flex container lays its items out in one order, and this needs two: the
filters **before** the action on one line, **after** it on two. `order` fixes
the order for both cases at once; `basis-full` forces the second line always.
There is no selector for "wrapped".

So `FilterBar` measures. `search + filters + action` against its own width; if
it does not fit, the filter group takes `order-last basis-full` and the action
keeps its `ml-auto`.

**The measurement is the sum of the filters' own widths**, never the group's
rendered width. A trigger hugs its label and is the same size on either line,
so `needed` does not depend on the answer — which is what stops the two modes
flip-flopping. A `ResizeObserver` watches the group as well as the bar, because
a set filter's trigger grows — `Status` becomes `Status: Cancelled` — and the
width changes with no window movement at all.

### One component, three usages

Orders, Recent activity and Benefit Activation. Writing the measurement three
times would be the bug; the row was already a system-wide pattern in CLAUDE.md
rather than a page's own layout.

**Measured** on Orders: at 1440 one line; at 1340 stacked, and correctly so —
`needed` 1086 against 1076 of width, ten pixels short; at 1150 search left,
Export flush right, all six on line two; at 880 the filters wrap among
themselves once a whole line is not enough either. Recent activity at 1150:
Export flush right, every filter on line two. Benefit Activation has no action
and two filters, so it never stacks.

In Storybook as **Controls/FilterBar**, with `OneLine`, `Stacked` and
`NoAction`.


---

## D113 — a table cell is written in body, and in nothing else

**21 December. Yana**, with a row of Orders circled: "в таблицях всі базові
тексти мають бути в одному стилі - body text."

The circled row carried three styles at once: `ENTITLEMENT` at 12px slate-700,
`£85.00` at 14px semibold navy, `15 Mar 2024` at 14px regular navy. Three ranks
for three facts of equal standing.

### The rule

Every base value in every table is `body` — 14px, `#0a2333`, weight 400.

Two things made that not so, and both are off the scale rather than a choice:

**Weight.** There is no bold body token (D94 put every text *on* the scale;
14px at 500 or 600 is off it exactly as 13px is). Seven cells carried one, most
of them a first column being made to look like an anchor: the order reference,
the batch's file name, the activity's order id, the membership code, the export
task's name, the team member's name, the role's name. A table's anchor is the
column's position, not its weight.

**Colour.** `#314158` and `#62748e` are ranks of *text*, not of cells. A
timestamp in slate-500 beside an amount in navy reads as two kinds of fact.
Eight such cells across Orders, Benefit Activation, Recent activity, Exports,
Team and Roles are now navy.

### What is not a base value

Four things keep what they have, and they are the whole exception list:

- the **header** — `caption`, 12px semibold uppercase slate-500
- a **badge** — 10px, its own tone
- a **second line under a value** — the booking sub-reference, the email under
  a name, `Invitation sent 18 Nov`. A caption, subordinate on purpose
- the **absence marker** `—` in slate-400 — it stands for no value, rather than
  being one

Two judgement calls inside that: a **failed-rows** count keeps its red-800
`#9f0712`, because the colour means something, but loses the `font-semibold`
that was saying it a second time; `Expired` in the Exports table keeps
slate-400, being the absence of a window rather than a date.

### The benefit column printed a code

`ENTITLEMENT` was the raw `BenefitType`, left over from when the cell was a
badge. At 14px it reads as an overline, and it disagreed with its own filter,
which had offered `Entitlement` all along. `BENEFIT_LABEL` now does for the
benefit what `ORDER_STATUS` does for the status: the code is the data, the
label is what the tenant reads.

### Verified

Live at 1440, reading computed styles off the rendered rows. Orders: every
value 14px / 400 / `rgb(10,35,51)`; the only others in the row are the
sub-reference, the badge and the em-dash. Recent activity: no deviation at all.
Benefit Activation: only the red failed counts, now at 400. Team and Exports:
only the emails, `(you)`, `Invitation sent…` and `Expired`.

Harness 27/27, console clean. Exactly the screens with tables moved —
`04-benefit-activation` 1.049%, `12-settings-exports` 0.978%,
`26-activation-drawer` 0.608%, `23-orders-filter-open` 0.511%, `02-orders`
0.510%, `08-settings-roles` 0.420%, `24-team-invite-modal` 0.364%,
`07-settings-team` 0.362% — and nothing else did.


---

## D114 — the table header is its own step, `type.tableHeader`

**21 December. Yana** asked which named style and which colour token a table's
header and its cells use. The answer did not come out clean:

- the cells were fine — `type.body` 14/400, colour `text.heading` `#0a2333`
- the **header claimed `caption` and did not match it**. `type.caption` is
  12px/**400**; every header draws 12px/**600**, plus `uppercase` and
  `tracking-wider`, which no token carries at all

So the header was borrowing caption's size and colour and inventing the rest —
written out by hand as the same 68-character string **24 times across 14
files**. And caption is genuinely used at 400 elsewhere (the email under a
name, the sub-reference under an order number), so one name covered two jobs.

**Yana: "так, окремий стиль."**

`type.tableHeader` — 12px, 600, `text.muted` `#62748e`, uppercase with
tracking. A size is not a style: `caption` and `tableHeader` share 12px the way
`body` and `label` share 14px, and are told apart by weight.

`TABLE_HEADER` in `src/app/components/shared/typeStyles.ts` is the class, the
way `CONTROL_BASE` in `fieldStyles.ts` is for a control's surface. That file is
the home for any further named style.

**Verified**: 27/27 harness, console clean, and **nothing moved** — the largest
diff was 101 px on `10-settings-modules`, under the noise floor. A pure rename
should change no pixels, and it changed none. Build clean, Storybook clean,
`tsc` the same 10 pre-existing errors.

### What the audit alongside it found

Every `text-[Npx]` in `src/app`, outside docs and stories, paired with its
weight. Nine of the pairs are the scale. **Six are not:**

| Pair | Places | What they actually are |
|---|---|---|
| 10px / 600 | 4 | badges — `Badge.tsx` itself draws 600 |
| 10px / 500 | 1 | an overline in the widget library |
| 10px / 400 | 2 | overlines in the order detail panel |
| 12px / 500 | 3 | drift — three unrelated small labels |
| 14px / 600 | 11 | the name of a thing inside a card |
| 14px / 700 | 7 | a small figure, and two account names |

The 10px family is the sharp one: **`type.badge` says 700 and the product
draws 600 everywhere**, `Badge.tsx` included — exactly one usage writes 700.
The token is wrong about the product, not the other way round.

Proposed to Yana, not yet done, since a new token needs her agreement:
move `type.badge` to 600; add one step for emphasised 14px body; treat the
12/500 trio as drift. Pending.


---

## D115 — `badge` is 600, and the 10px family is one weight

**21 December. Yana: "ок"**, to moving the token rather than the product.

`type.badge` said 10px/**700**. `Badge.tsx` draws `font-semibold` — **600** —
and so does every hand-rolled badge: the TopBar's count pill, the dashboard
table's tone pill, the plan mark in `PlanBlock`. Exactly **one** place in the
whole product wrote 700: the widget-type pill in `WidgetLibrary`. The token
was wrong about the product, not the other way round, so the token moved.

The 10px family had **three** weights across eight places, because an overline
is `badge` by CLAUDE.md's rule but nobody had said what weight that meant:

| was | where | now |
|---|---|---|
| 700 | the widget-type pill | 600 |
| 500 | `Preview` above the widget preview | 600 |
| 400 | `Benefit Funded`, `Customer Pays` in the order panel | 600 |

Nothing else at 10px changed — the rest already drew 600.

**Verified**: 27/27, console clean, and exactly the three screens that hold
those elements moved — `22-orders-detail-panel` 0.052% (the two overlines),
`14-dashboard-builder` 0.044% (the pill and `Preview`); `13-dev-docs` 0.084%
is its own standing floor. Everything else at or under noise. The theme reads
`type.badge`'s **size** only, so nothing generated changed.

After this the audit's six orphan pairs are **three**: 12/500 (×3), 14/600
(×11), 14/700 (×7).

### Bold in a table is allowed after all

D113 took `font-semibold` off seven first columns on the rule that there is no
bold body. **Yana, 21 Dec: "це не проблема, таблиця може мати жирні тексти,
наприклад, перша колонка може його мати."**

So the restriction D113 implied is lifted, and the 14/600 step does not need to
carry a prohibition. D113's rule still stands for what it was actually about —
the *base* values in a row are one style — with the record's own name in the
first column as a named exception rather than a hand-written weight. Whether
those seven columns get their weight back is her call, and is open.

### Where `icon.strong` lives

She asked. **One place:** `DashboardCanvas.tsx:80`, the drag-to-resize triangle
in the bottom-right corner of a dashboard widget, at 50% opacity.

It is written as a raw `#1D293D` in the SVG's `fill`, not through the token —
which is why a first search for `#1d293d` found nothing, the literal being
uppercase. `--icon-strong` is declared in `theme-vars.css` and **read by
nothing**. So the token has exactly one user and that user does not use it.


---

## D116 — every size/weight pair in the product now has a name

**21 December, Yana**, answering the audit point by point. Five instructions,
and after them the orphan list is **empty**: all ten pairs written anywhere in
`src/app` are steps of the scale.

### `type.strong` — one emphasis step, 14/600

**"теоретично body bold може бути і не тільки в таблицях."** So the step is not
scoped to tables, and it carries no prohibition.

It is **the name of a record or a thing**: a table's first column, the title
inside a card, the account in the rail, a small figure.

**14/700 folds into it.** Seven places drew a second emphasis weight — the
account name in `IconNav` and `Sidebar`, `92%` on a chart, the flight times and
the two funding figures in the order panel. Two emphasis weights are the
discrepancy Yana asked to remove, not a louder option, so there is one step and
it is 600.

Open: D113 took `font-semibold` off seven first columns, and whether they get
it back under this step is still her call.

### The detail panel is body, not caption

**"роби це body текст, щоб частину була bold, частина regular, всі 14 px."**

`DetailRow` drew its label at 12/400 muted and its value at 12/500 navy — a
whole panel a size below the table it opens from. Now the label is `body`
`#314158` and the value is `strong` `#0a2333`, both 14px.

### The date popover's Clear and Apply are text buttons

**"тут мають використовуватись text button."** They were hand-rolled
`<button>`s at 12px — the control weight at caption's size, which is why they
read as links rather than as the buttons they are. Both are now
`<Button variant="text">`: 14/500, 36px tall, with the states every other text
button has. Measured live: `14px 500 rgb(144,161,185)` disabled, `14px 500
rgb(10,35,51)` at rest.

### The step numbers are body

**"body текст, колір secondary/tertiary - виріши сама."** 12/500 slate-400 →
14/400 **`#62748e`**. Tertiary rather than secondary: the number is meta about
position while the title beside it is the content, and at `#314158` an ordinal
would sit almost as loud as the thing it numbers.

### A value that is not there is tertiary

**"ок."** The `—` moves slate-400 → `#62748e`. It is read — it says "nothing
here" — so it is text at the supporting rank, not a switched-off control. Six
places: both in `BatchDetailDrawer`, both in `BenefitActivationPage`, both in
`OrderManagementPage`.

**Not done, and worth knowing:** a second group of em-dashes is returned as a
bare string from a formatter (`SettingsExportsTab`, `EntitlementDetailPage`,
`OrderDetailPanel`, `DashboardCanvas`, `KpiTrendModal`) and so inherits the
cell's navy. Giving those the same tertiary means changing those functions'
return type from `string` to `ReactNode`. Left for Yana.

### The icon tokens take the text ranks' names

**Yana:** `icon.default → icon.primary`, `icon.muted → icon.secondary`,
`icon.light → icon.disabled`, and **`icon.strong` is gone** — its one user
takes `icon.secondary`.

That user is the dashboard widget's resize corner, which drew a raw `#1D293D`
at 50% opacity, never reading the token at all. It is now `#62748e` — a real
change, slate-800 → slate-500, on a 14px triangle at half opacity.

`--icon-strong` is out of `theme-vars.css`, and nothing read it.

### The scale after all of it

| pair | step | places |
|---|---|---|
| 10 / 600 | badge | 8 |
| 12 / 400 | caption | 110 |
| 12 / 600 | tableHeader | 9 |
| 14 / 400 | body | 175 |
| 14 / 500 | label · control | 53 |
| 14 / 600 | **strong** | 19 |
| 16 / 700 | section | 37 |
| 20 / 700 | h3 | 16 |
| 24 / 700 | h2 | 22 |
| 28 / 700 | h1 | 3 |

**Verified.** Live at 1440: the popover's two buttons 14/500 and 36px tall; the
em-dashes 14/400 `rgb(98,116,142)`; `DetailRow` label 14/400 `rgb(49,65,88)`
and value 14/600 `rgb(10,35,51)`.

Harness 27/27, console clean, and the screens that moved are exactly the ones
holding what changed: `22-orders-detail-panel` 2.339% (the whole panel went up
a size), `21-test-mode` 0.327% (the step numbers), then the em-dashes at
0.02–0.03% on Orders, Benefit Activation, the entitlement detail and the
activation drawer. `13-dev-docs` 0.099% is its own floor.

Build clean, Storybook clean, `tsc` the same 10 pre-existing errors.

**Still frozen:** the text colour tokens. `text.heading/body/muted/light` keep
their names until Yana says to move them to
`primary/secondary/tertiary/disabled` — so the icon group is on the new
vocabulary and the text group is not, which is a half-state on purpose.


---

## D117 — the first column gets its weight back, as a named step

**21 December. Yana: "Так, поверни."**

D113 had taken `font-semibold` off seven first columns on the rule that there
is no bold body. There is one now — `type.strong`, 14/600 (D116) — so the
record's name goes back to carrying it, and this time as a step rather than a
hand-written weight.

Eight cells, in seven files: the order reference, the batch's file name, the
membership code, the activity's order id, the export task's name, the team
member's name, the role's name, the API key's name.

Four of them had been `font-semibold` and four `font-medium` — 500 at 14px is
`label`/`control`, the weight of a thing you press, which was never right for
a name in a cell. All eight are `strong` now.

**The rest of the row is unchanged.** D113 stands for what it was about: the
base values in a row are one style. The first column is the record's name, a
different role, and the only exception.

### `BODY_STRONG`, and every 14/600 bound to it

`BODY_STRONG` in `shared/typeStyles.ts`, beside `TABLE_HEADER`. All **27**
places that draw 14/600 now write the name instead of the three utilities —
the eight restored cells and the nineteen that were already emphasised. Two
literals are left in `docs/flows/`, which are frozen reproductions of old UI
and are outside the product.

**Verified**: 27/27, console clean. The screens that moved are the ones whose
first column went bold — `04-benefit-activation` 0.623%, `26-activation-drawer`
0.615%, `12-settings-exports` 0.602% (long names, many glyphs), then
`07-settings-team` / `02-orders` / `23-orders-filter-open` / `22-orders-detail-panel`
/ `24-team-invite-modal` at a uniform 0.213%, which is the rail's caption fix
below showing on every screen, and `08-settings-roles` 0.043%.

Live at 1440: the order reference, the file name, the member name and the role
name all `14px 600 rgb(10,35,51)`.

### What a *computed* audit found that a written one could not

The static audit (D116) reads `className` strings. It cannot see a weight that
is **inherited**, and it cannot see a size set inside a chart library. Reading
`getComputedStyle` off every leaf element on five screens found three pairs
still off the scale:

| pair | what | status |
|---|---|---|
| 12 / 500 | the role line under the account name in the rail | **fixed** |
| 12 / 500 | `Production` / `Test`, the environment switch in the top bar | open |
| 11 / 400 | chart axis labels (`21 Nov`, `$0k`) | open — charts |
| 13 / 700 | the usage-ring percentages on Benefits Usage | open — charts |

The rail's line carried no weight class at all and inherited 500 from the
account button above it, so it was drawing a caption at control weight.
`font-normal` pins it to `caption` 12/400.

The environment switch is `text-[12px] font-medium` on two hand-rolled
buttons — the same shape of bug as the date popover's Clear and Apply: control
weight at caption size. It is a control, so it wants `control` 14/500, but that
widens it in the top bar, so it is left for Yana to look at.

11px and 13px are off the seven-size scale entirely (D94). Both are inside
charts, which Yana has deferred.

**So:** everything written in the product is a named step, and everything
*rendered* is too, apart from the top bar's environment switch and the charts.

---

## D118 — the environment switch, and the shadcn base layer underneath every button

**21 December. Yana: "Лишити 12px."**

So `Production` / `Test` keeps caption's size. The weight was mine to pick, and
it is **`caption` 12/400**: the selection is already said by the fill — navy
for Production, amber for Test, the loudest pair in the top bar — and weight on
top of that says the same thing twice. 500 was not a step in any case.

Measured after: both segments `12px 400`. Harness 27/27, console clean, a
uniform 0.172% on every screen, which is the top bar appearing on all of them.

### Taking `font-medium` off it did nothing, and that is the real finding

The class came off and the button still computed **500**. No stylesheet rule
matched it, nothing was inherited — the parent was 400 — and a bare `<button>`
appended to the page measured 500 while a bare `<span>` measured 400.

`src/styles/theme.css`, in `@layer base`:

```css
h1 { font-size: var(--text-2xl); font-weight: var(--font-weight-medium); }
h2 { font-size: var(--text-xl);  font-weight: var(--font-weight-medium); }
h3 { font-size: var(--text-lg);  font-weight: var(--font-weight-medium); }
h4 { font-size: var(--text-base); font-weight: var(--font-weight-medium); }
label  { font-size: var(--text-base); font-weight: var(--font-weight-medium); }
button { font-size: var(--text-base); font-weight: var(--font-weight-medium); }
input  { font-size: var(--text-base); font-weight: var(--font-weight-normal); }
```

This is **shadcn's base typography**, and it survived D43, which took out every
shadcn primitive. It gives every hand-rolled `<button>` in the product 500 and
16px before any class is written, and every bare `h1`–`h4` a `--text-*` size
that belongs to no step of ours.

Ant's own buttons are untouched: the layer order is
`properties, theme, base, components, antd, utilities`, so `antd` beats `base`.
It reaches the hand-rolled ones — the rail's items, the filter triggers, the
top bar's dropdowns, the settings tabs, this switch.

**Measured**: on Orders, 21 of 21 buttons take their weight from this rule; on
Settings, 29 of 29. Not one writes a weight class of its own.

So the audit's picture was right about what is written and wrong about why.
Those buttons are not *choosing* 500 — they are inheriting a default from a
library that is supposed to be gone, and a `font-medium` written on one of them
is a no-op that looks deliberate.

**Not removed.** Deleting the block changes the weight of every hand-rolled
button in the product at once, which is a bigger visual change than anything
else decided today and one Yana has not seen. It is the next step, not this
one. Until then, a button that must sit on the scale writes its weight
explicitly, as this switch now does.

**Still open after it:** 11/400 chart axis labels and 13/700 usage-ring
percentages, both inside charts, which Yana has deferred.

---

## D119 — the shadcn base layer is gone, and the four controls say their own weight

**21 December. Yana: "Так, разом"** — remove the block and write the weight on
the controls that were leaning on it, in one step, so nothing visibly changes.

### What was removed

The `h1`–`h4` / `label` / `button` / `input` block in `src/styles/theme.css`
(D118). It outlived D43 by three weeks and set, before any class was written:
every hand-rolled `<button>` to 500 and 16px, every `<label>` — which is what
Ant draws each segment of a `Segmented` as — to the same, and every bare
heading to a `--text-*` size belonging to no step of ours.

A comment stands in its place saying what was there and why it went.

### What now writes its own weight

Measured before and after, element by element, on three screens: exactly
**18 labels** moved, all 14/500 → 14/400. Four places, three files:

| | file |
|---|---|
| the rail's items and the settings sub-items | `IconNav.tsx`, two spans — `active ? 'font-semibold' : 'font-medium'` |
| the dashboard tab strip | `App.tsx`, `tabTrigger`'s unselected branch |
| the grain toggle | `SegmentedToggle.tsx`, the label span |

Everything else in the top bar and the filter rows already wrote 500 and did
not move: `All projects`, `Web portal`, `EN`, `Last 30 Days`, `Dev Docs`,
every filter trigger, `Clear all`, `Export`.

**Verified** after both changes: all 18 back at `14px 500`; a bare `<button>`
and a bare `<label>` appended to the page now measure `16px 400`, so there is
no silent default left. Off-scale across Analytics, Settings, Orders and the
builder is 11/400 alone — the chart axis labels.

### Two things the block was hiding

**A caption inside a button was drawing at 500.** The widget library's
description lines sit inside the clickable row, carry no weight class, and so
took the button's 500. They are `caption` 12/400 now, which is what they were
always meant to be — a pair the static audit could never have found, because
nothing anywhere said 500. That is the 0.784% on `14-dashboard-builder`.

**Modals sit 2px differently.** The block also carried `line-height: 1.5` on
button and label; without it the line-height comes from the theme. The text is
unchanged — `24-team-invite-modal` 2.568% and the three at ~1.03% are the
whole dialog shifting, not a weight moving. Checked against the crops: the
paywall modal is identical but for two pixels of vertical position.

Harness 27/27, console clean. Build clean, Storybook clean, `tsc` the same 10
pre-existing errors.

### Left open

`SegmentedToggle`'s **selected** segment is 500 like the other two, while
CLAUDE.md describes it as `font-semibold` on `#f1f5f9`. The toggle had been
leaning on shadcn's 500 for all three segments, so the documented treatment has
never actually been drawn. Writing `font-medium` here keeps today's look
exactly; making the selected one 600 is a real visual change and is Yana's
call.

Also still open: 11/400 axis labels and 13/700 usage-ring percentages, both
inside charts, deferred.

---

## D120 — the segmented toggle says a selection with the surface alone

**21 December. Yana: "Лишити 500"**, after seeing both drawn at DPR 2, one
above the other.

Every segment is `control` 14/500, the selected one included. The selection is
said by the nav active surface — `#f1f5f9` with `#0a2333` text — and nothing
else. On a 30px segment, 600 beside 500 inside one small control is a sharper
step than the job needs.

This settles the question D119 left open, and it closes a doc that was never
true: CLAUDE.md said in two places that the selected segment is `font-semibold`.
Until D119 all three segments were 500 by inheriting shadcn's base `label`
rule, so the semibold was never drawn — the toggle Yana has been looking at all
along is the one she kept. Both statements in CLAUDE.md now match the code.

**It is a deliberate difference from the rail**, not an oversight: the rail
carries surface *and* weight for an active item, the toggle carries surface
only. The rail's item is a destination and sits in a standing list of equals;
a segment is one of two or three readings of the screen already in front of
you, inside a bordered control that is itself the group.

Nothing changed in the code — `SegmentedToggle` already wrote `font-medium` on
all three after D119, and the semibold variant was only ever a temporary build
for the comparison, reverted before this was written. Build clean.

---

## D121 — a read-only field is a control, and a table surface clips its corner

**21 December, Yana**, two things spotted on screen.

### The Role field was 44px

`SettingsGeneralTab` wrote `h-11` on the read-only Role row while every field
beside it is the 36px control height. `h-11` appeared **once in the whole of
`src/`** — that line. It is `h-9` now, and the five controls on General
Settings measure 36px each.

`FIELD_READONLY` is not a field, but it is still a control in a row of
controls: a value you may not change is drawn as a plain `div` with nothing to
click or tab into, and it lines up with the fields around it. The other usage,
`ShareDashboardModal`, had `h-9` all along.

### The API keys table drew its corner twice

The surface is `bg-white rounded-xl border` with **no `overflow-hidden`**, and
its header row carries `bg-[#f8fafc]` with square corners — so the grey ran
into the rounded corner and the border's arc crossed it, which is the double
corner Yana photographed. The last row also kept its `border-b`, drawing a
rule just inside the bottom radius.

Now: `overflow-hidden` on the surface and `last:border-b-0` on the rows.

**A table surface owns its radius and clips it**, exactly as `Card` does
(D81) — the radius belongs to the surface, so what sits inside cannot reach
past it. One rule fixes all four corners, where rounding the header only fixes
the top two.

**One mechanism, not two.** `SettingsTeamTab` had solved the same problem by
giving its header `rounded-t-xl`. That works, and it is a second way of saying
the same thing — a header that has to know the surface's radius. It now clips
like the rest; verified unchanged at 94 px, the noise floor.

The remaining D84 tables — Orders, Benefit Activation and the two on the
entitlement detail page — already clip, because `overflow-x-auto` forces
`overflow-y` to `auto` and the corner is cut either way.

**Verified.** Harness 27/27, console clean. `05-settings-general` 1.942% —
the Role field losing 8px and everything under it moving up;
`11-settings-developers` **120 px**, which is what a corner costs. Every other
screen at the noise floor, 86–99 px.

### Noticed, not fixed

`shared/Select.tsx:46` passes Ant 6's deprecated `suffixIcon`; the console says
to use `suffix`. Pre-existing, one line, and it does not show in the product.

---

## D122 — one icon tile, drawn one way

**Хто:** Яна, 21 Dec — «всі ці іконки і подібні мають бути одного розміру і гліфи
в них теж, з однаковими скругленнями, кольором фону, бордеру і гліфу».

`IconBox` було намальовано **дев'ятьма** способами: плитка 36 / 40 / 48px,
радіус `rounded-lg` / `rounded-xl`, гліф 16 / 18 / 20 / 22px, колір гліфа
`#0a2333` / `#314158` / `#62748e`. Компонент приймав `children`, тож кожне
використання малювало іконку само — а значить, будь-що.

Тепер він приймає **іконку, а не дітей**: `icon={Lock}`, як `IconButton`. Це
єдиний спосіб зробити так, щоб використання не могло змінити гліф. Пропи
`size` немає; лишився один `muted`, і то лише тому, що картка неактивного
бенефіта справді тихіша за решту.

Одна плитка: `w-10 h-10 rounded-lg bg-[#f1f5f9]` + 1px `#e2e8f0`, гліф 18px у
`#0a2333` (або `#62748e` при `muted`). Десять використань переведено.

**Що це не є:** круглі slate-100 кружечки порожніх станів і аватар у рейці —
не `IconBox`. Вони нічого не позначають, окрім відсутності; плитка позначає
продукт.

**Перевірено:** Developers, Channels, Product Modules, Benefits Usage і шапка
сторінки бенефіта — усюди 40×40, r8, гліф 18, `rgb(10,35,51)`; `muted` —
`rgb(98,116,142)`. Харнес: `10-settings-modules` 5.273%,
`09-settings-channels` 0.037%, `27-benefit-detail` 0.010%.

---

## D123 — Orders малював свою власну модалку

**Хто:** Яна, 21 Dec — «скріни 1-3 - це все по суті теж модальні вікна, зі
сторібуку має бути зрозуміло, що модальні вікна - не тільки діалогові вікна».

`OrderDetailPanel` не проходив через `shared/Modal` взагалі: власний
`fixed inset-0`, власна підкладка `bg-black/20`, власна тінь і рамка, і власний
хрестик — 28×28 з гліфом 15px у `#314158`, тоді як D44 каже 36×36, 16px від
кута, гліф 16px у `#62748e`. Фокус не замикався, Escape не працював.

Переведено на `Modal` (480px). Шапка отримала `pr-14`, щоб бейдж статусу
розминувся з хрестиком, який діалог малює в куті сам.

**Чому це важливо більше, ніж один екран:** модалка — це не лише діалог. Одна
оболонка несе чотири різні речі: підтвердження (питає), запис для читання
(не питає нічого), пейволл (пропонує) і метрику з дашборда. Відрізняється
вміст, ніколи — оболонка. Storybook тепер показує це: `RecordDetail` і
`Paywall` поруч із `Confirmation`, і розділ у `Modal.mdx` називає всі чотири.

**Перевірено:** хрестик тепер 36×36, 16px від кута, радіус 6px, гліф 16px
`rgb(98,116,142)` — той самий, що в кожного діалога й панелі. Харнес:
`22-orders-detail-panel` 74.466% — це маска Ant поверх сторінки, якої раніше
не було.

---

## D124 — деструктивна дія несе деструктивну кнопку

**Хто:** Яна, 21 Dec — «деструктивні дії мають мати деструктивну кнопку як
праймарі дію».

Скріншот був зі Storybook: історія `Modal.stories` «Remove Priya Raman from the
team?» малювала темно-синю `variant="primary"`. Сам продукт був не набагато
кращий: `RemoveMemberDialog` і `DeleteRoleDialog` малювали червоні кнопки
**руками** — `bg-[#9f0712]` з `hover:bg-[#e7000b]`. `#9f0712` — це red-800,
колір **тексту** помилки; деструктивний контрол — red-700 `#c10007` (D69). Дві
кнопки в продукті були не того червоного, і жодна не проходила через тему.

Усі три тепер `<Button variant="destructive">`, а Cancel поруч —
`<Button variant="outlined">`. Жодної самописної червоної кнопки в `src/app`
не лишилось.

**Перевірено:** діалог видалення учасника — `rgb(193, 0, 7)`, білий текст,
36px; Cancel — білий фон, `rgb(10, 35, 51)`, 36px.

---

## D125 — сортування виглядає як фільтр, бо стоїть у тому ж ряду

**Хто:** Яна, 21 Dec — «стиль кнопки і меню відрізняється від тих, що в
filterselect».

`SortDropdown` на сторінці бенефітів був написаний руками: власний
`useEffect` на клік поза ним, меню `w-40 rounded-xl shadow-lg` з власною
галочкою `Check`, і шеврон, прибитий до `#90a1b9` — проти D63, який каже, що
шеврон на кнопці це `currentColor`.

Тепер це той самий `Dropdown` від Ant і та сама наша `Button variant="outlined"`,
що й у `FilterSelect`. Рядка очищення немає: сортування ніколи не буває
незаданим — цим воно й відрізняється від фільтра.

**Перевірено:** тригер 36px, радіус 8px, бордер при відкритому меню
`rgb(10,35,51)`, текст 14/500 наві; меню — Ant'ове, радіус 12px,
`max-height 320px` з того самого правила `--dp-menu-max-h`, обраний рядок
slate-100 `rgb(241,245,249)`. Один в один з `FilterSelect`.

---

## D126 — рейка й таби живуть у Storybook, Test mode — ні

**Хто:** Яна, 21 Dec — «це в сторібуку не треба, це тільки для прототипу» (про
Test mode), «ось це по ідеї теж має буи в сторібуку, сайдбар», «таби мають бути
в сторібуку».

Нова група **Navigation**: `Rail` (це `IconNav`) і `Tabs`. Історії Test mode
видалені — смуга й бейдж лишаються в продукті, але в системі їм нема чого
показувати: вони не компонент, а стан середовища.

Щоб таби взагалі можна було показати, їх довелось **витягти з `App.tsx`** у
`shared/Tabs.tsx`. Воно пробрасує ref на **обгортку** (D96): саме через нього
сторінка прокручує відкритий таб у видиме. Дорогою знайшлась мертва річ —
ефект шукав `[role="tab"][data-state="active"]`, атрибут, якого ніхто не
ставить ще з часів shadcn. Тепер `aria-selected="true"`, і ефект нарешті
працює.

**Побічна зміна, навмисна:** старий код малював роздільник між системними й
користувацькими дашбордами **завжди**, навіть коли користувацьких нема — тобто
риску, після якої нічого. Тепер роздільник з'являється лише тоді, коли після
нього щось є. Це ті самі 432 пікселі, що зсунулись на одинадцяти екранах
харнеса.

**Перевірено:** `npm run build-storybook` — 0 помилок; у сайдбарі є Navigation →
Tabs, Rail, і нема Test mode.

---

## D127 — `FilterSelect` → `DropdownButton`, і хедер нарешті на ньому

**Хто:** Яна, 22 Dec — «filterselect треба якось перейменувати в щось типу
dropdown button, бо такий же компонент має бути в хедері для вибору мови (там
до речі теж меню треба оновити, як і в виборі каналу в хедері), а це все явно
не фільтри».

Назва була хибна двічі. **`Filter`** — бо вибір мови й каналу не фільтрує
нічого, він перемикає те, на що дивишся. **`Select`** — бо `Select` у нас це
поле у формі: тягнеться на ширину, має лейбл над собою. Цей — тулиться до
свого лейбла й стоїть у ряду контролів.

Тепер `DropdownButton`. Один проп розрізняє два застосування:

- **`clearable` (за замовчуванням `true`) — фільтр.** У меню зверху рядок
  `Any status`, а тригер каже `Status`, поки нічого не обрано, і
  `Status: Failed` після. Він мусить називати себе сам: у незаданого фільтра
  нема значення, яке б його назвало
- **`clearable={false}` — пікер.** Мова й канал є завжди, тож тригер просто
  показує обране, а очищати нема чого

Решта пропів з'явилась рівно під те, що хедер справді малює: `icon` (гліф
зліва, який рахує викликач, бо в каналу він залежить від обраного),
`menuLabel` на опції (у каналу в рядку є свій гліф і бейдж DEFAULT),
`trigger` (у мови в тригері `EN`, а в меню `English`), `align` (праві контроли
хедера), і `open` / `onOpenChange` — бо `useMenuOpen` у хедері відмовляється
відкриватись, коли контрол поза межами юзабіліті-тесту, і цю поведінку не
можна було загубити.

**Projects лишився самописним** — він multi-select, це інший контрол.

**Видима зміна, дрібна:** шеврон у хедері був 14px, а в кожного фільтра 12px.
Тепер скрізь 12. Це ті ~13 300 пікселів, що зсунулись на всіх 27 екранах —
текст після «Web portal» поїхав на пару пікселів. Порівняла кропи: виглядає
так само, просто рівніше.

**Перевірено:** обидва тригери 36px, r8, 14/500, бордер `#cad5e2` у спокої й
`#0a2333` при відкритому меню; меню — Ant'ові, r12, `max-height 320px`; обраний
рядок slate-100; меню мови вирівняне по правому краю тригера. Харнес 27/27,
консоль чиста.

---

## D128 — один шеврон, заголовок h3, і два контроли, яких не було

**Хто:** Яна, 22 Dec — «всі шеврони в продукті мають мати однаковий розмір»,
«заголовки модалок робимо h3 (20 px)», «тоді радіо поки не робимо».

**Шеврони.** Було три розміри: 12 на тригерах дропдаунів, 14 на пагінації й
згортанні рейки, 16 на розкривачках бібліотеки віджетів, пагінації канваса і
маркерах рядків. Тепер **усі 14** — 26 місць. `src/app/components/docs/` не
чіпала: це заморожені репродукції. Дорогою зник ще один колір на шевроні —
канвас писав `text-[#62748e]` на своєму, проти D63.

**Заголовки модалок.** Десять були 20px, п'ять — 16px. Тепер усі 20
(`UnsavedChangesDialog` ×2, `RemoveMemberDialog`, `DeleteRoleDialog`,
`ProductionAccessSection`, шапка `OrderDetailPanel`). Цифри «всього» й
«сплачено» в підвалі панелі замовлення лишились 16px — це не заголовки.

**Switch і Checkbox.** Обидва жили локальними функціями всередині сторінок:
`ToggleSwitch` у `EntitlementDetailPage`, `Checkbox` у `EditRoleModal`. Тепер
`shared/Switch.tsx` і `shared/Checkbox.tsx` на Ant.

У кожного з них була не тільки непослідовність, а й поламана доступність:

- свіч був `<button>` з двома намальованими заливками, **без `role`** — читалка
  називала його кнопкою без імені й без стану. Тепер `role="switch"` і
  `aria-checked`
- чекбокс не мав `<input>` взагалі: клік сидів на `<span>` усередині `<label>`,
  тож **текст поруч не клікався**, і **Tab проходив повз усі шістнадцять
  дозволів** у редакторі ролі. Тепер це справжній інпут у лейблі

**Дві видимі зміни, які це принесло:** свіч виріс з 36×20 до Ant'ових 44×22, і
його вимкнена доріжка стала `#90a1b9` замість `#cad5e2`. Обидві — дефолти Ant
з теми. Якщо треба колишній розмір, це компонентний токен, а не правка в
компоненті.

**Radio не робимо** — у продукті немає жодного екрана, якому він потрібен.

**Перевірено:** 16 чекбоксів у редакторі ролі — кожен `<label>` зі справжнім
`<input>`; свічі на сторінці бенефіта — `role="switch"`, `aria-checked`,
44×22. Збірка й Storybook без помилок.

---

## D129 — група `text` бере ті самі ранги, що й `icon`

**Хто:** Яна, 22 Dec — побачила на сторінці Foundations → Colours старі назви й
спитала, чому вони там. Бо сама ж їх і заморозила 21 грудня: «Не змінюй поки в
колірних токенах нічого, поки не узгодимо». Тоді ж вона погодила перейменування
групи `icon`, і воно пройшло (D116), а `text` лишилась чекати. Звідси й
розбіжність: icon уже в нових рангах, text — ще в старих.

| було | стало | значення |
|---|---|---|
| `text.heading` | `text.primary` | `#0a2333` navy-950 |
| `text.body` | `text.secondary` | `#314158` slate-700 |
| `text.muted` | `text.tertiary` | `#62748e` slate-500 |
| `text.light` | `text.disabled` | `#90a1b9` slate-400 |

**Жодне значення не зрушило.** Порівняла всі хекси в згенерованому
`antdTheme.ts` до і після — списки збігаються один в один. У продукті не
змінився жоден піксель; змінилось тільки те, що написано.

**Ім'я `text.secondary` повернулось, ранг — ні.** D88 прибрав його, бо тоді
воно означало slate-600 `#45556c` — зайвий щабель між body і muted. Тепер та
сама назва означає slate-700, тобто той щабель, який D88 якраз і залишив.
Абзац у CLAUDE.md, що починався «There is no `text.secondary`», переписаний:
інакше він суперечив би сам собі вже наступним реченням.

**Де довелось правити:** `tokens.json`, `gen-theme.py` (одинадцять місць —
`colorText*`, сегменти, заголовок Steps), і дванадцять файлів із згадками в
коментарях, mdx і CLAUDE.md. `theme-vars.css` і `antdTheme.ts` перегенеровані,
руками не чіпались.

**Перевірено:** `--text-primary/-secondary/-tertiary/-disabled` у
`theme-vars.css`; збірка й Storybook без помилок; сторінка Colours показує нові
назви.

---

## D130 — плейсхолдер читають, тож він tertiary

**Хто:** Яна, 22 Dec, дивлячись на сторінку Colours: «плейсхолдери мають
перейти на text.tertiary», і окремо — «чому тут мова про іконки, для них окремі
токени».

**Плейсхолдер.** Був `text.disabled` slate-400, разом із лейблом вимкненого
контрола. Це дві різні речі: вимкнений контрол не можна використати, і
приглушеність — його повідомлення; а плейсхолдер **читають** — він каже, чого
поле від тебе хоче. Поле при цьому живе, бракує тільки значення.

Цифри підтверджують: slate-400 на білому дає **2.63:1**, slate-500 — **4.76:1**,
тобто проходить AA для звичайного тексту. Текст, який мають прочитати, не має
сидіти під порогом.

Виправлено в двох місцях, бо колір писався двічі: `colorTextPlaceholder` у
темі (через `gen-theme.py`) і `placeholder:text-[#90a1b9]` руками в
`FIELD_BASE`. **Це видима зміна** — плейсхолдер у кожному полі продукту став на
крок темнішим.

`text.disabled` тепер означає тільки лейбл вимкненого контрола, і примітка про
AA лишається при ньому — там вона доречна.

**Іконки.** Опис `text.secondary` закінчувався словами «and every inactive
icon». Це залишок з часів, коли групи `icon` не існувало — тоді текстовий токен
справді був єдиним місцем, де можна було назвати колір гліфа. Відколи є
`icon.primary` / `icon.secondary` / `icon.disabled` (D116), текстовий опис
забирає собі чуже: той самий slate-700 має в іконок власне ім'я. Переписала —
тепер `text.secondary` називає свою роль і відсилає до `icon.primary`, а не
привласнює її. Те саме прибрано зі сторінки Colours.

**Перевірено:** `colorTextPlaceholder: '#62748e'` у згенерованому
`antdTheme.ts`; плейсхолдери в полях живі; збірка й Storybook без помилок.

---

## D131 — свіп по всіх описах токенів

**Хто:** Яна, 22 Dec, після D130: «пройдись по всіх описах токенів, чи немає ще
такого». Тобто: де ще опис говорить не про себе. Пройшла по всіх 49 кольорових
токенах і по решті груп. Знайшлось чотири, різної ваги.

### 1. `brand.accent` називав дві речі, яких немає

Опис казав «the online dot in the rail, **the toast success icon, benefit
status**». У `Toast.tsx` teal немає взагалі, і статус бенефіта його не вживає —
там `badge.entitlement`, teal-100 під наві, інший колір на іншій роботі.
Насправді `#00d5be` стоїть у трьох місцях: точка присутності на аватарі рейки,
ціль перетягування на канвасі дашборда і teal-серія в графіках. Опис переписано
на те, що є, з явною відсилкою, щоб teal бейджа більше не плутали з brand.

### 2. `surface.default` носив лічильник

«265 uses, the second most-used colour in the prototype». Зараз таких місць 99:
за час міграції білі поверхні зібрались у `Card` і в таблиці. **Число в описі
токена псується само** — воно було правдою в день, коли його записали, і
відтоді ніхто його не оновлював. Прибрано; опис тепер каже роль, а не
статистику.

### 3. `type.label` описує роботу, якої не виконує

Опис: «the label above a field». Виміряла `Field.tsx`: лейбл **над** полем —
12/400 (це `caption`), лейбл **збоку** — 14/400 (це `body`). Жоден лейбл поля в
продукті не 14/500.

А єдине, що цей токен реально живить — `Button.fontWeight` в Ant-темі. Тобто
він фарбує **контрол**, і це дослівно робота `type.control`, який має те саме
14/500 і правильний опис. Два токени, одне значення, одна робота, і назва
одного з них бреше.

Опис виправлено на те, що є, з позначкою. **Самі токени не чіпала** — це
рішення Яни: або `type.label` зникає і `Button` читає `type.control`, або він
лишається і описує справжній лейбл поля, але тоді має бути 12/400.

Дорогою виправлено CLAUDE.md: рядок D69 стверджував, що лейбл збоку — 13px.
Це не так (14), і 13 взагалі немає на шкалі з D94.

### 4. Не помилка опису, а відсутність ролі: `textHoverBg`

`Button.textHoverBg` у темі прив'язаний до **`surface.selected`**. Тобто
**ховер** читає токен **обраності**. Це рівно те, що забороняє D90: «стан, який
задає тема, прив'язується до токена, названого для нього, а не до того, що
випадково має потрібне значення».

Випадковості тут, щоправда, немає: `surface.hover` — slate-50, а безрамкова
кнопка-іконка справді намальована slate-100, темнішим. 36-піксельний квадрат
під курсором потребує сильнішої заливки, ніж рядок на всю ширину. Тож це не
описка, а **роль без імені**. Лишено як є до рішення Яни.

### Окремо: 28 кольорових токенів без опису

`primary.default`, усі `status.*.bg/border/text`, усі дванадцять `badge.*` і
обидва `commercial.*`. Вони не брешуть — вони мовчать, і сторінка Colours
показує їх порожнім стовпчиком. Не вигадувала: описи треба писати з Яною.

**Перевірено:** `Field.tsx` 12px/14px; `Toast.tsx` без teal; `#00d5be` у
чотирьох файлах; `textHoverBg: '#f1f5f9'` у згенерованій темі; 99 білих
поверхонь; збірка і Storybook без помилок.

---

## D132 — дві ширини модалки, і обидві мають імена

**Хто:** Яна, 22 Dec: «зробімо два варіанти — поменше і побільше… щоб були
кратні 8», і на пропозицію — «ок».

Було **десять** ширин на шістнадцять модалок: 420, 440, 448, 460, 480, 520,
560, 620, 640, 680. Стало дві, обидві кратні 8:

- **`MODAL_SM` 480** — модалка, яка щось каже: підтвердження, пейволл, запис,
  відкритий для читання, шеринг. Сюди приїхали 420 ×2, 440, 448, 460
- **`MODAL_LG` 640** — модалка, в якій працюють: форма, завантаження, таблиця
  чи графік. Сюди приїхали 520 ×2, 560, 620 ×2, 680

Числа живуть у `shared/Modal.tsx` як дві константи, і кожне використання пише
ім'я, а не число — інакше одинадцята ширина з'явиться наступного разу, коли
комусь здасться, що 600 тут краще. Це те саме, що `typeStyles.ts` робить для
тексту (D114).

Найбільший зсув — `KpiTrendModal` 680 → 640: графік тренду став на 40px
вужчим. `BatchDetailDrawer` не чіпала, це `Drawer`, не модалка.

---

## D133 — `type.label` став тим, чим називається

**Хто:** Яна, 22 Dec, на вибір «прибрати чи зробити 12/400»: «краще так».

Був 14/500 з описом «the label above a field», і то була неправда двічі: жоден
лейбл поля в продукті не 14/500 (`Field.tsx` малює 12/400 над контролом і
14/400 збоку), а єдине, що цей токен живив — `Button.fontWeight`, тобто роботу
`type.control`.

Тепер `type.label` — 12/400, справжній лейбл над полем, а `Button` читає
`type.control`. Вага кнопки як була 500, так і лишилась: **жодного пікселя не
зрушило**, просто кожен токен тепер живить те, що називає.

`caption` і `label` відтепер однакові за розміром і вагою — і це два окремі
кроки, бо називають різні речі: один несе примітку, другий називає контрол.
Коли один зрушить, другий не має їхати за ним.

---

## D134 — ховер безрамкового контрола дістав ім'я

**Хто:** Яна, 22 Dec: «то що з цим робити?»

`Button.textHoverBg` був прив'язаний до **`surface.selected`** — ховер читав
токен обраності, проти D90.

Але slate-100 тут не випадковість: `surface.hover` — slate-50, а 36-піксельний
квадрат під курсором потребує сильнішої заливки, ніж рядок на всю ширину. Тобто
бракувало не значення, а **імені**. Створено `surface.control.hover` slate-100,
і тема читає його.

**Значення не зрушило** — безрамкова кнопка-іконка виглядає точно як раніше.
Тепер slate-100 носять чотири токени: `pressed`, `disabled`, `selected` і
`control.hover`. Чотири роботи — чотири імені, рівно як D89 і D90 це вже
роблять для `surface.hover` та `surface.page`.

---

## D135 — 28 кольорових токенів дістали описи

**Хто:** Яна, 22 Dec: «давай напишемо, запропонуй варіанти, а я подивлюсь».

Мовчали `primary.default`, усі `status.*.bg/border/text`, `status.error.badge_bg`,
усі дванадцять `badge.*` і обидва `commercial.*` — на сторінці Colours вони
стояли з порожнім стовпчиком. Описи написані з того, що токен робить у
продукті, нічого не вигадано; **Яна ще не підтвердила** їх — чекають на її
читання.

Два з них кажуть те, що варто прочитати окремо:

- `status.error.bg` — red-50 там, де success і warning сидять на -100, бо
  червоне поле на тому ж кроці читається важче. Через це існує окремий
  `badge_bg` red-100. Це розходження позначено ще в D73 і досі не вирішене
- `badge.entitlement.text` — наві, а не крок teal, бо teal-900 на teal-100 це
  вже бейдж DISCOUNT, і два бейджі з однаковою заливкою розрізняє саме колір
  слова

**Видалено:** точка присутності на аватарі рейки (Яна: «вона не несе ніякої
інформації»). Teal у рейці більше немає; обгортка `relative` зникла разом із
нею, вона існувала тільки заради цієї точки.

**Перевірено:** жодної числової ширини в модалках не лишилось; `fontWeight: 500`
у темі не зрушив; `textHoverBg: '#f1f5f9'` з новим токеном; збірка й Storybook
без помилок.

---

## D136 — бейджі: токени відстали від компонента на одинадцять днів

**Хто:** Яна, 22 Dec, двома питаннями, які виявились одним: «ми давно вже мали
видалити бейджі entitlement, discount, чому не видалені і токени?» і «в списку
токенів для бейджів немає success, warning, error, info бейджів — чому?»

Відповідь на обидва однакова. **D71 (11 Dec) уже замінив тринадцять випадкових
пар на п'ять тонів** у `shared/Badge.tsx`: success, warning, info, neutral,
error. Компонент — єдине джерело, і колір там береться з того, що стан
**означає**. А група `badge.*` у `tokens.json` — це список **до** D71, і його
просто ніхто не оновив. Тому там і бракує чотирьох станів (це нові імена), і
досі лежать entitlement та discount (це старі).

Група переписана на те, що `Badge.tsx` справді малює. Назви, які читає
користувач — CONFIRMED, PENDING, CANCELLED — це **лейбли, а не токени**:
`orderStatus.ts` розкладає всі двадцять три статуси на ці п'ять тонів.

**Але teal ще не можна видалити.** Одне місце в продукті так і не переїхало на
`Badge`: `SettingsRolesTab.tsx:97` малює пігулку типу ролі руками і фарбує
Custom у teal-100/teal-900 — рівно стару пару DISCOUNT. Там же й друга похибка:
її нейтральний варіант пише `#62748e`, тоді як `Badge` для neutral дає
`#314158`.

Тож `entitlement` і `discount` перенесені в `_deferred.badge_legacy` — щоб той
хекс мав на що лінкуватись, поки пігулку не вирішено. Видалити їх можна рівно
тоді, коли вона переїде.

**Що з нею робити — рішення Яни.** За правилом самого D71 колір бейджа означає
**стан**, а тип ролі — не стан, а класифікація. Чесна відповідь — `neutral` для
обох, і BUILT-IN проти CUSTOM розрізняє слово. Але це видима зміна: teal стане
сірим.

### Чому `status.error.bg` червоний-50, а success і warning — -100

Я в D135 написала, що так задумано, бо червоне поле читається важче. **Це я
вигадала, і це неправда** — виправлено.

Справжня причина — розбіжність **в іменах**, не в кольорах. Обидві червоні
заливки є і обидві правильні: red-50 стоїть в одному місці, фон тоста про
помилку (`Toast.tsx:27`), і це робота, яку в інших родинах зветься `panel`;
red-100 — це заливка бейджа, тобто робота, яку в інших родинах зветься `bg`.
Просто родину error назвали першою і по-своєму, а D73 додав `panel` до success
та warning і зафіксував розходження, не прибравши його.

**Пропозиція** (нічого не чіпала): `status.error.bg` → `status.error.panel`,
`status.error.badge_bg` → `status.error.bg`. Жодне значення не рушить, усі
чотири родини стануть однакові: `bg` — заливка бейджа (-100), `panel` —
найсвітліша (-50).

### Легенди графіків

**Яна:** лейбли нейтральні, кольоровою лишається тільки крапка.

Recharts фарбує кожен підпис у колір його серії, через що легенда читається як
п'ять різновидів тексту. Взяла **`text.tertiary`** `#62748e`: підпис легенди —
12px, а 12 + tertiary це рівно пара `caption`, яку система вже вживає скрізь.
Це ще й те, що один із п'яти графіків уже робив у себе руками.

Formatter переїхав у сам `LEGEND_STYLE`, а не лишився на використанні, — тепер
жоден графік не можна намалювати без нього. Кольорова лишається 8px крапка,
яку око й зіставляє з графіком.

**Прибрано:** згадка про точку на аватарі з опису `brand.accent` — сама точка
зникла цього ж дня, опис застарів за годину.

---

## D137 — остання пігулка повз систему, і teal нарешті зник

**Хто:** Яна, 22 Dec: «так, neutral».

`SettingsRolesTab` малював тип ролі руками — єдине місце, яке не переїхало на
`shared/Badge` після D71. Тепер це `<Badge tone="neutral">`, однаково для
BUILT-IN і CUSTOM: тип ролі — **класифікація, а не стан**, тож за правилом
самого D71 кольору тут не належить, і різницю несе слово.

**Чому цього не було видно.** У `mockTeam.ts` лежать три ролі, і всі три
Built-in, тож teal-гілка з даними не зустрічалась ніколи. Кастомна роль
з'являється лише тоді, коли її створити самому — `TeamContext.tsx:74` ставить
`type: 'Custom'`. Саме тому пара DISCOUNT прожила одинадцять днів після D71
непоміченою: на жодному екрані за замовчуванням її немає.

**Полагодилось дві речі, не одна.** Teal пішов, але й сіра гілка була не та:
вона писала `#62748e`, тоді як `Badge` для neutral дає `#314158`. Виміряно
живцем — тепер усі три пігулки `rgb(49,65,88)` на `rgb(241,245,249)`, 18px,
10/600, повний радіус, без бордера. Великі літери тепер робить компонент, а не
`.toUpperCase()` на даних — як D71 і задумував.

**Токени видалено.** `_deferred.badge_legacy` більше не потрібен:
`#0b4f4a` (teal-900) зник із коду продукту повністю, а `#cbfbf1` (teal-100)
лишився тільки в заливці зони перетягування на канвасі дашборда, яку
`_deferred.dashboard_builder` уже накриває — дописала це туди явно, щоб хекс
не лишився без сліду.

**Не забути:** `_deferred.badges_in_tables` каже, що Яна колись хотіла бачити
ці пігулки **звичайним текстом**, а не бейджами. Це не скасовано — просто крок
структурний, не кольоровий, і сьогоднішня зміна йому не заважає.

---

## D138 — `badges_in_tables` закрито: пігулки лишаються бейджами

**Хто:** Яна, 22 Dec: «ні, built-in та custom хай будуть нейтральними
бейджами».

Нотатка в `_deferred` казала: «ENTITLEMENT / DISCOUNT на Orders і рольові
бейджі в Settings → Team мають бути звичайним текстом». Пішла перевірити всі
три місця, яких вона стосувалась, — і виявилось, що жодне з них уже не
потребує роботи:

- **Orders** — `OrderManagementPage.tsx:58` друкує `Entitlement` / `Discount`
  звичайним `body` 14/400, не бейджем. Це зробив D113 («комірка друкує лейбл,
  а не бекендний код»), просто нотатку тоді не закрили
- **Settings → Team**, роль учасника — уже `<Badge tone="neutral">`, із
  коментарем, який слово в слово повторює міркування про класифікацію проти
  стану (11 Dec)
- **Settings → Role Management**, тип ролі — став нейтральним бейджем учора,
  D137

Тобто нотатка описувала стан, якого вже немає, і єдине, що в ній лишалось
нерозв'язаним — чи ці бейджі взагалі мають бути бейджами. Яна вирішила: мають.
Нотатку видалено.

**Дорогою.** `SettingsTeamTab:214` писав `{m.role.toUpperCase()}`. Великі
літери `Badge` робить сам, через `textTransform` — саме для того, щоб дані
зберігали своє написання і бейдж не читався як ACTIVE на одній сторінці й
Active на іншій (D71). Виклик, який кричить за компонент, — це той самий клас
дублювання, що й колір, написаний двічі. Прибрано; на екрані нічого не
змінилось.

---

## D139 — знімок після дня правок: 27 екранів, жодної несподіванки

Від `dropdownbtn` накопичилось багато видимих змін без жодного прогону:
шеврони, заголовки модалок, їхні ширини, плейсхолдери, легенди, свіч, чекбокс,
пігулка ролі, точка на аватарі. Прогнала `migration/shots/tokens`, 27 із 27,
консоль чиста.

**Змінились усі 27, і кожна розбіжність пояснена:**

| що | скільки | чому |
|---|---|---|
| `24-team-invite-modal` | 9.754% | 520 → 640, найбільший зсув дня |
| `22-orders-detail-panel` | 2.691% | заголовок 16 → 20, увесь вміст поїхав на ~13px вниз |
| `27-benefit-detail`, `23-orders-filter-open`, `02-orders` | 0.65–0.73% | шеврони 12 → 14 у фільтрах і плейсхолдери |
| `08-settings-roles` | 0.299% | пігулка типу ролі стала `Badge` |
| одинакові **9 531 px** на одинадцяти екранах | 0.184% | шеврони топбара повернулись на 14 — топбар є скрізь |

Нуль екранів без змін — і це очікувано: топбар спільний для всіх.

**Перевірено оком, не лише числами:** вирізала пари до/після для картки
замовлення і для запрошення в команду. Заголовок став більшим і вміст з'їхав
рівно на свою висоту; модалка на 640 не виглядає порожньою — поля тримають
ширину, новий Ant-свіч у рядку «Can invite team members» читається нормально.

---

## D140 — родина error стала в один ряд з іншими, і це зрушило значення

**Хто:** Яна, 22 Dec: «окей» на перейменування.

`status.error.bg` → `status.error.panel`, `status.error.badge_bg` →
`status.error.bg`. Тепер усі чотири родини читаються однаково: `panel` — -50,
найсвітліша заливка картки чи смужки; `bg` — -100, заливка бейджа.

**Але перейменування виявилось не безкоштовним**, і це варто було побачити, а
не припустити. Генератор віддає `colorErrorBg` з ключа `bg` — тож після
перейменування Ant отримав red-100 замість red-50. Саме так і має бути (у
трьох інших родинах там теж -100), але слідом вилізло інше: `error.bg_hover`
лишався red-100, тобто **збігся з новим `bg`**. У деструктивної текстової
кнопки ховер і натиск стали однакові.

Полагоджено: `error.bg_hover` → red-200 `#ffc9c9`, той самий крок, що success
і warning уже мали (bg -100 → hover -200). Родина тепер структурно ідентична.

**Що зрушило у вигляді:** `colorErrorBg` red-50 → red-100, `colorErrorBgHover`
red-100 → red-200. Видно це на фоні ховера й натиску деструктивної текстової
кнопки. `<Alert>` у продукті немає, поля на помилці фарбують бордер, а не фон,
тож більше ніде.

**Лишилось нерівним:** тепер `info` — єдина родина, що сидить на крок світліше
(`bg` blue-50, `panel` немає). Не чіпала: Яна погодила саме error.

---

## D141 — вимкнений свіч виглядає як вимкнений чекбокс

**Хто:** Яна, 22 Dec: «я б зробила фон такий самий, як в вимкненому чекбоксі…
причому для обох варіантів — і on, і off».

Ant малює вимкнений свіч, накладаючи 65% прозорості на живі кольори: вимкнений
off лишався slate-400, вимкнений on — наві, і єдине, що казало «це не чіпати»,
був загальний вицвіт. Чекбокс поруч у тому ж стані йде в slate-100 з сірою
галочкою.

Тепер свіч каже те саме тим самим: `.ant-switch-disabled` бере
`--surface-disabled` slate-100 і `opacity: 1` — пласка заливка не потребує
вицвітання, щоб читатись інертною. Ручка біла з 1px `border.default`.
**On і off у вимкненому стані однакові** — різницю несе лише положення ручки,
як Яна й описала.

Виміряно: обидва тепер `rgb(241,245,249)`, прозорість 1.

**Відкрите:** доріжка **живого** off-свіча — досі `#90a1b9`, значення, чиї ролі
(`text.disabled`, `icon.disabled`) не означають «перемикач вимкнено». Це те
саме питання, з якого все почалось, і воно не закрите.

---

## D142 — drag & drop став компонентом

**Хто:** Яна, 22 Dec: «треба додати» (у сторібук).

Drag&drop у продукті — не компонент, а нативний HTML5-drag, написаний
всередині двох файлів: `WidgetLibrary` тягне, `DashboardCanvas` приймає. У
сторібук не було що класти.

Винесла `shared/DropZone.tsx` — **вигляд, не поведінку**. Куди можна кинути,
на який індекс воно ляже і що станеться далі, лишається екрану: канвас рахує
точку вставки з курсора і сітки, і жодній іншій поверхні ця логіка не
потрібна. Спільні ж у всіх цілей **два стани**, і вони були виписані руками
двічі.

`DropPlaceholder` — щілина, що відкривається там, куди річ ляже. Несе ту саму
заливку **без** пунктиру: рамка навколо порожнього місця читається як предмет,
а це простір.

Обидва місця в канвасі переведені; сторінка в Storybook під `Surfaces`, з
живим прикладом, який можна потягати.

---

## D143 — info вирівняна, плитка названа, графіки на ролях, свіч на токенах

**Хто:** Яна, 22 Dec, чотири рішення одним повідомленням.

### info стала в один ряд з рештою
`bg` blue-50 → blue-100, новий `panel` blue-50, `bg_hover` blue-100 → blue-200.
Тепер усі чотири родини читаються однаково. У темі зрушило `colorInfoBg` і
`colorInfoBgHover`; в продукті Ant-компонентів на info немає, тож видимих змін
нуль — токен тепер просто не бреше.

### surface.tile
Яна запропонувала `surface.raised`; я підняла, що плитка **темніша** за
картку, на якій лежить, тож «піднята» читається навпаки. Погодились на
`surface.tile` — називає саму річ, як `surface.page` називає сторінку.

### Кольори графіків — ролі замість відтінків
Перевірка проти примітивів дала несподівано добру картину: **сім із дев'яти
значень уже були точними кроками шкали**. Поза нею лише `deepTeal #104e64`
(→ navy-700, Δ18) і `dark #152c3c` — а `dark` і `tealDark` **не мали жодного
споживача** і просто видалені.

Ключі перейменовані за роллю: `series1…5` — категорійна драбинка в тому
порядку, в якому графік має до них тягнутись; `baseline` — земля, відносно
якої міряють серію (усі, хто має право, ціле за часткою), сіра навмисно, бо
це не серія; `axis` і `grid` — власні меблі графіка.

Три окремі хекси в коді графіків теж підтягнуті: `#f59e0b` → amber-500 (той
самий рух, що D73 зробив для кільця), `#3b82f6` → navy-700 як `series4`, і
`#d4183d` → red-500, для чого додано `status.error.accent` — поруч із
`success.accent` і `warning.accent`, які вже були.

### Свіч повністю на токенах
Блок `Switch` у темі: on — `primary.default`, on під курсором —
`interactive.hover`, off — новий `control.track.default`, off під курсором —
`control.track.hover`, ручка — `surface.default`. Сирих значень не лишилось.

`control.track` — власна роль, бо жоден із surface-токенів не означає «вимкнено,
але живе»: slate-300 носить `border.interactive`, а бордер — це лінія, не
заливка.

**Видима зміна:** доріжка вимкненого свіча slate-400 → **slate-300**. Це
значення, яке саморобний свіч малював до міграції; Ant підставляв свій
`colorTextQuaternary`, на крок темніший.

Виміряно в сторібуку: off `#cad5e2`, on `#0a2333`, обидва вимкнені `#f1f5f9`,
ручка біла.

---

## D144 — Alert і Toast, і чому DropZone лишається своїм

**Хто:** Яна, 22 Dec: «хіба у Ант немає якогось такого компоненту?» і «немає
компонентів по типу Alert, Toast — треба і в сторібук додати».

Перевірила, що Ant 6 насправді має (`Object.keys(antd)`):

- **Для канваса дашборда — немає нічого.** Серед експортів antd на drag/drop/
  sort лише `Dropdown`. Їхня власна документація для перетягування рядків
  тягне стороннє `dnd-kit`. Тож `DropZone` (D142) лишається своїм — і він усе
  одно лише про вигляд
- **Для завантаження файлів — є `Upload.Dragger`**, і ми малюємо таку зону
  руками в `UploadUserListModal`. Це справжня знахідка, але це зміна поведінки
  (Ant бере на себе вибір файлу, список, валідацію), тож це окремий захід
- **Для Alert — є**, і ми малювали три смужки руками

### Alert
`shared/Alert.tsx` на Ant-івському `Alert`, з нашими фосфорними гліфами.
Переведені всі три смужки: `EntitlementDetailPage` (T+1), `ApiKeysSection`
(тестові ключі, з хрестиком) і `BatchDetailDrawer` (лист після активації).

Вони встигли розійтись **у кожній** деталі: два радіуси (8 і 12), два розміри
тексту (12 і 14) і blue-200 проти blue-300 на бордері. Тепер усі три — 14px на
8px куті, на `status.<tone>.panel` з бордером і гліфом тієї ж родини.

**14px, не 12.** Alert — речення, звернене до читача, а не нотатка під
контролом; Ant і сам малює його 14px.

Побічно: Ant 6 перейменував проп `message` на `title`, консоль про це
попереджала — виправлено.

### Toast
Розділений на `ToastView` (вигляд) і `Toast` (той самий, підв'язаний до стора
й таймера). Інакше в сторібук його не покласти: він читає
`state.toastMessage`, і трьох одразу на екран не поставити.

**Toast і Alert — різні речі, і це записано на їхніх сторінках.** Toast
доповідає, що щойно сталось, і прибирається сам; alert описує стан і висить,
поки стан не зміниться. Якщо від того, що читач його не побачив, він щось
втрачає — це alert.

У сторібуку з'явилась група **Feedback** (між Overlays і Loading).

**Відкрите:** повноекранна смужка «You are viewing test data» теж Ant-івський
Alert, але руками пофарбована в amber-**100** з наві-бордером і без радіуса.
Це банер сторінки, не рядковий alert — інша річ, не чіпала.

---

## D145 — зона завантаження взята в Ant, Alert і Toast — повністю на токенах

**Хто:** Яна, 22 Dec: «так, це і треба» (Upload.Dragger) і «перевір, щоб Alert
і Toast всі були на токенах, текстових і кольорових».

### Upload.Dragger
`UploadUserListModal` малював зону перетягування руками: свій `onDragOver`,
свій стан `dragging`, прихований `<input type="file">` і `useRef`, щоб по ньому
клікнути. Усе це тепер Ant-івський `Upload.Dragger`.

**Що з цього реально виграли:** справжній `<input>` з `accept=".xlsx,.csv"`,
який фільтрує і при виборі через діалог, і при перетягуванні. Саморобна зона
мала `accept` лише на прихованому інпуті — перетягнутий файл проходив повз
нього і впирався аж у нашу перевірку розширення з тостом про помилку.

Валідація лишилась наша: `beforeUpload` викликає той самий `accept()` і
повертає `false`, бо нічого нікуди не вивантажується — файл читається на
місці.

Вигляд зони — у `antd-overrides.css`, на змінних: фон `surface.page`, 2px
пунктир `border.default`, під курсором `border.interactive`, під час
перетягування `border.pressed`, кут `radius.xl`. Виміряно живцем: `#f8fafc`,
2px dashed `#e2e8f0` → `#cad5e2` під курсором, 12px, `accept=".xlsx,.csv"`,
`multiple: false`.

Заразом четверта саморобна смужка в цій же модалці (зелена, про лист після
активації) пішла на `Alert`. Амбер-смужку над таблицею невалідних рядків **не**
чіпала: вона приклеєна до таблиці спільним бордером і без свого радіуса — це
заголовок блока, не рядковий alert.

### Alert і Toast — жодного сирого значення
`Alert` і так був чистий: усе через тему. `Toast` був найбруднішим із трьох —
дев'ять хексів у мапі тонів плюс розмір і колір тексту руками.

Тепер тон — це одне слово (`success` / `error` / `info`), з якого будуються
три змінні: `--status-<тон>-panel`, `-border`, `-text`. Гліф не фарбується
взагалі — бере `color` від батька, як і має icon на кольоровій поверхні.

Текст пішов на іменовані стилі. У `typeStyles.ts` додані **`BODY`** (14/400,
`text.primary`) і **`CAPTION`** (12/400, `text.tertiary`) — досі там були лише
`TABLE_HEADER` і `BODY_STRONG`, хоча правило «стиль, який шкала називає,
отримує константу» діє з D114.

Щоб усе це було чим писати, генератор тепер віддає в `theme-vars.css` ще й
**шкалу радіусів** (`--radius-sm … --radius-full`). Раніше кольорові групи
мали змінні, а кут у рукописному CSS доводилось писати числом.

Виміряно в сторібуку: три тони тоста дають рівно ті самі значення, що й до
зміни — рухалось не значення, а те, звідки воно береться.

**Лишається:** `UploadUserListModal` ще має ~40 сирих значень поза зоною
завантаження. Це частина того великого свіпу, який домовились робити після
того, як назвемо ролі, — не цей захід.

---

## D146 — доріжка свіча переїхала до заливок
**Хто:** Яна, 22 грудня. **Що:** `control.track` → `surface.track`.

Доріжка — капсула, в якій їздить біла ручка свіча — це **заливка**, а не
лінія. У D143 вона отримала власні ролі, і це лишається правильним: slate-300
і slate-400 уже належать `border.interactive` та `icon.disabled`, а бордер —
це лінія, іконка — гліф. Стан прив'язується до токена, названого для нього, а
не до того, що випадково має потрібне значення (D90).

Неправильним було **місце**. Група `control` крім цього тримає тільки `height`
36px і `radius` 8px — тобто розміри, — тож колір сидів серед чисел. І через це
не потрапляв у CSS-змінні взагалі: генератор пише `--…` лише для груп `text`,
`border`, `icon`, `surface`, `interactive`, `brand`, `status`, `chart`. Слова
`track` у `theme-vars.css` не було. Колір доходив до Ant-теми й нікуди більше;
перше ж рукописне місце, якому знадобився б той самий сірий, написало б
`#cad5e2` числом.

Тепер `surface.track.default` (slate-300, спокій) і `surface.track.hover`
(slate-400, під курсором) лежать серед заливок, одразу після `surface.control`.
Вкладеність там уже працювала — `surface.control.hover` давно дає
`--surface-control-hover`, — тож змінні з'явились самі, без жодної правки в
списку груп.

**Чому не slate-100.** Найсвітліший сірий — єдиний, що був вільний за змістом
(`surface.disabled`), — відпадає двічі: він означає *недоступний* контрол, а
вимкнений свіч цілком доступний, і на ньому майже не видно білої ручки.

Виміряно після переїзду: вимкнений `#cad5e2`, під курсором `#90a1b9`,
увімкнений `#0a2333`, обидва disabled `#f1f5f9` при opacity 1, ручка біла —
рівно ті самі чотири стани, що й до зміни. `antdTheme.ts` вийшов побайтово
той самий, у `theme-vars.css` додалось два рядки. Консоль чиста, збірка
без помилок.

---

## D147 — `npm run typecheck` як окрема команда
**Хто:** Яна, 22 грудня. **Що:** доданий `tsconfig.json` і скрипт `typecheck`.

У проєкті не було `tsconfig.json` взагалі, а `npm run build` — це `vite build`.
Vite збирає, зрізаючи типи й не розв'язуючи імпорти: файл зі зламаним імпортом
збирається без скарги і падає вже в браузері. Перевірено навмисно — зламаний
шлях імпорту в `Alert.tsx` дає `TS2307`, файл одразу відновлено.

**Не вішаємо на `build`.** У коді 50 давніх помилок типів, і білд почав би
падати на рівному місці. Окрема команда, яку видно в `package.json`.

`strict: true` **нічого не коштує**: без нього помилок 52, з ним 50. Шум не
від строгості — 38 з 50 це один і той самий зразок у десяти сторі-файлах, де
Storybook 11 вимагає `args` навіть там, де `render` сам усе малює.

Конфіг навмисно вузький — `include: ["src"]`, без `.storybook` і
`vite.config.ts`, бо вони потягли б `@types/node`, якого в проєкті немає.
`allowImportingTsExtensions` потрібен, бо `main.tsx` імпортує з розширенням,
як Vite і дозволяє.

**Що воно спіймало першим же запуском.** `BenefitsFlow.tsx:120` малював
`<IconBox><Icon/></IconBox>` — а `IconBox` після D122 бере `icon={Glyph}` і
дітей ігнорує. Тобто `Glyph` там `undefined`.

Перевірено живцем, повернувши старий рядок на хвилину: падає не картка, а
**весь застосунок** — `Uncaught Error: Element type is invalid`, дерево React
знімається, екран білий. Кожен, хто відкривав Dev Docs → Benefits → кадр 7,
бачив порожню сторінку. Виправлено на `<IconBox icon={Icon} />`; 18px і
`text.primary` `IconBox` малює сам, тож нічого не втрачено. Помилок стало 49,
екран малюється, консоль чиста.

Рівно той випадок, заради якого команда й заводилась: збирається мовчки,
ламається в браузері.

Друге: `antdTheme.ts` віддає Ant `Modal.contentPadding`, якого в типах Ant 6
немає. Отже Ant його ігнорує, і модалки можуть носити його власний внутрішній
відступ поверх свого. Не чіпала — це окремий захід.

Збірки не змінились: `vite build` і `build-storybook` обидві проходять,
прототип малюється, консоль чиста.

---

## D148 — назви радіусів взяті з UAT
**Хто:** Яна, 22 грудня. **Що:** `radius.sm/md/lg/xl` → `xs/sm/md/lg`.

Значення ті самі — 4, 6, 8, 12 — назви зсунуті на сходинку:

| | 4px | 6px | 8px | 12px |
|---|---|---|---|---|
| було в нас | `sm` | `md` | `lg` | `xl` |
| стало, як в UAT | `xs` | `sm` | `md` | `lg` |

Наші колишні назви не були нашими — це шкала Tailwind v4. Вірна для
фреймворку і зсунута проти продукту, тобто `radius.md` означав 6 в одному
місці й 8 в іншому. Одне ім'я на два числа в системі, яку ми передаємо
розробці, — це пастка, і вона коштує дешевше зараз, ніж потім.

UAT має ще `xl` 14px. Не беремо: 14 не належить жодній шкалі, і картка в
прототипі вже на 12 (`tasks/UEP-5378-uat-token-gap.md` §2.2).

**Правило, за яким це вирішено** (Яна, 22 грудня): **що видно на екрані —
наше, що технічне — їхнє.** UAT довго робили без дизайнера, і візуальні
значення там місцями випадкові; а от імена, структура й те, як токени лежать,
мають збігтись, бо інакше передача не склеїться. Статусні кольори лишаємо
свої, назви радіусів беремо їхні — обидва за одним правилом.

### Змінні дістали префікс

Генератор віддавав `--radius-sm … --radius-full`, і Tailwind у `theme.css`
тримає свій набір під тими самими іменами. Один простір імен на два значення
`lg`. Тепер наші — `--dp-radius-*`, як `--dp-menu-max-h` з D106.

**Чим це не було:** я спершу сказала, що зсув назв зламає 359 вживань
`rounded-*`. Неправда — перевірено в зібраному CSS: `@theme inline` вкомпільовує
значення в літерали, `.rounded-lg{border-radius:8px}`, жодної змінної. Класи
Tailwind не читають ці змінні взагалі. Нашу `--radius-*` читало рівно одне
місце — `antd-overrides.css`. Префікс лишається правильним прибиранням, але
рятував він від одного вживання, не від трьохсот.

Виміряно після зміни: `rounded-lg` 8px, `rounded-xl` 12px, `rounded-md` 6px,
`rounded-full` 9999, кнопка Ant 8px — усе як було. `--dp-radius-xs/sm/md/lg`
віддають 4/6/8/12. `antdTheme.ts` вийшов побайтово той самий, збірка проходить,
помилок типів так само 49.

---

## D149 — чотири сирі значення дістали ролі
**Хто:** Яна, 22 грудня. **Де:** IconNav, DropZone, EntitlementCard, DashboardFlow.

Перші чотири з свіпу — ті, що не мали ролі взагалі. Свіп стояв, поки не було
ясно, які назви ролей остаточні; звірка з UAT це закрила (D148), тож він пішов.

### `#45556C` в рейлі → `icon.primary`
Це був **баг, не вибір**. D88 вилучив slate-600 з кодової бази, а неактивна
іконка в навігації лишилась на ньому — сама, одна на весь продукт. Тепер
`var(--icon-primary)` slate-700, та сама сходинка, що й підпис поруч.
Виміряно: `rgb(49, 65, 88)`.

### `#cbfbf1`/50 в DropZone → **новий `surface.drop`**, суцільний teal-50
Прозорість тут нічого не робила: за зоною нічого немає, що мало б просвічувати
(перевірено), тож `/50` був просто способом попросити світліший бірюзовий.
Порахували, у що він змішується — `#e2faf6` на сторінці, `#e5fdf8` на білому —
і найближчий суцільний виявився teal-50 `#f0fdfa`, який уже є в примітивах
(Яна: «якщо не буде прозорості, можна взяти не teal-100, а teal-50»).

Токен живе в `surface`, бо заливка — це поверхня. `DropPlaceholder` бере ту
саму заливку без пунктиру (D142). Виміряно: `rgb(240, 253, 250)`, бордер
`rgb(0, 213, 190)` 2px dashed.

### `#2b7fff` на знаку нескінченності → **`status.info.accent`**
Тут виявилось цікавіше, ніж здавалось. `#2b7fff` **уже був примітивом** —
blue-500. І з чотирьох статусних тонів рівно info не мав `accent`, хоча
success, warning і error мають його давно (green-500, amber-500, red-500).
Тобто бракувало не кольору, а ролі.

Знак малюється двома шляхами: доріжка `#dbeafe` (вона й так була на
`status.info.bg`) і рухома змійка поверх неї. Обидва тепер через змінні.
**Жодного візуального зсуву** — виміряно `rgb(219, 234, 254)` і
`rgb(43, 127, 255)`, як було.

### `#FA4A3D` логотипа → **виняток, а не токен**
Яна: «ми не будемо токенізувати всі логотипи». Виняток покриває **файл
цілком**, а не одне значення: у логотипі чотири хекси, і `#0A2333` серед них
збігається з `text.primary` випадково — за значенням, не за роллю. Якби його
прив'язали, зміна текстового токена одного дня перефарбувала б бренд.

Записано машинно в `migration/token-exemptions.json`, щоб сторож п'ятого етапу
читав список, а не сперечався щоразу, і коментарем у самому файлі.

### Один хвіст, якого не було в списку
Греп спершу не побачив `#cbfbf1` в `docs/flows/DashboardFlow.tsx:120` — Dev
Docs мальовали drop-зону **своєю розміткою** замість компонента. Прив'язано до
тих самих токенів. Дублювання лишилось, воно окремо.

---

## D150 — свіп: 705 сирих значень прив'язано до токенів
**Хто:** Яна, 22 грудня («свіп значень»).

Пройшли шість значень, у яких роль однозначна — одна роль на пару
«значення + утиліта», без вибору:

| було | стало | разів |
|---|---|---|
| `text-[#0a2333]` | `text-[color:var(--text-primary)]` | 240 |
| `text-[#62748e]` | `text-[color:var(--text-tertiary)]` | 202 |
| `border-[#e2e8f0]` і боки | `border-[color:var(--border-default)]` | 129 |
| `text-[#314158]` | `text-[color:var(--text-secondary)]` | 67 |
| `text-[#90a1b9]` | `text-[color:var(--text-disabled)]` | 51 |
| `border-[#cad5e2]` і боки | `border-[color:var(--border-interactive)]` | 16 |

**1055 → 350** живих сирих значень, 81 файл. Заміна прив'язана до самої
утиліти (`text-[#…]`, `border-[#…]`), а не до здогадки про контекст, тож
`bg-[#0a2333]` лишився недоторканим — навмисно, це `primary.default`, інша
роль з тим самим значенням.

Пропущено одне: `text-[#0a2333]/5` у `DocsLayout`. Змінна і прозорість разом
не працюють — потрібен `color-mix`, це окремо.

### Доказ

27 екранів до і після, попіксельно. **24 з 27 побайтово однакові.**

Решта три — 2, 99 і 6 пікселів із 5 184 000. Розібрані по парах кольорів:
анімація знака нескінченності (пари ходять в обидва боки) і один-єдиний
піксель згладжування в топбарі, той самий на всіх трьох. Жодної пари, яка
була б справжньою зміною кольору.

**Контрольний дослід знадобився.** Перший знімок «після» показав 4335
пікселів різниці на Dev Docs, і це виглядало як регресія. Переznяли ті самі
екрани ще раз, нічого не міняючи між запусками, — вийшло **побайтово те саме,
що «до»**. Тобто перший прогін зловив дев-сервер посеред перезбірки. Без
контрольного прогону я б записала в рішення неіснуючу зміну.

### Що лишилось

350 значень, і далі вже без механіки. Найбільші два — `#f8fafc` (95 фонів) і
`#f1f5f9` (24) — **неоднозначні**: slate-50 це і `surface.page`, і
`surface.hover`; slate-100 це `tile`, `pressed`, `disabled`, `selected` і
`control.hover` одночасно. Яка з них — видно тільки з місця вживання.

---

## D151 — неоднозначні фони: 93 з 173 прив'язано, решта чекає ролей
**Хто:** Яна, 22 грудня («неоднозначні фони»).

slate-50 і slate-100 — найважча частина свіпу, бо одне значення несе кілька
ролей: slate-50 це і `surface.page`, і `surface.hover`; slate-100 — `tile`,
`pressed`, `disabled`, `selected` і `control.hover` разом.

Виявилось їх **173**, не 119: попередній підрахунок вгадував роль за 26
символами перед значенням і частину проґавив. Тепер рахунок іде від самої
утиліти.

### Що вирішив префікс варіанта — 61
`hover:bg-[#f8fafc]` і `group-hover:` → `surface.hover` (60),
`disabled:bg-[#f1f5f9]` → `surface.disabled` (1). Тут читати нічого: префікс
**і є** роль.

### Що вирішило місце вживання — 32
`surface.page` 12 (повноекранні оболонки), `surface.tile` 9 (кружок чи
квадрат під іконкою), `surface.selected` 5 (активний пункт), `badge.neutral.bg`
5, `surface.disabled` 1.

Група `badge` доти **не потрапляла в CSS-змінні взагалі** — її не було в
списку груп у `gen-theme.py`. Додано.

### Помилка, яку зловили знімки
Чотири місця я склала в купу «вимкнений контрол» і перевела на
`surface.disabled`. Але три з них малювали **slate-50**, а не slate-100:
`EntitlementDetailPage:751`, `PaidMarksFlow:1909` і `:1947`.

Екран `27-benefit-detail` показав **7783 змінені пікселі**. Повернула як було.

Це і є та розбіжність, якої не видно з коду: CLAUDE.md каже, що вимкнений
контрол — slate-100, а три місця в продукті малюють slate-50. **Не свіпу це
вирішувати**, тож вони лишились сирими й пішли в список на рішення.

### Доказ, і нова обережність
Два прогони знімків поспіль **без жодної зміни коду** дали 6 нестабільних
екранів із 27. Тобто стенд має власну шумову підлогу, і порівнювати зміну
треба з нею, а не з нулем.

Після виправлення: 24 з 27 побайтово однакові. Три решти — анімований знак
нескінченності й **один піксель згладжування**, який на різних екранах
змінюється в протилежні боки (`#859199`→`#475a66` на одному,
`#475a66`→`#859199` на іншому). Пара, що ходить в обидва боки, не може бути
зміною кольору.

Разом зі свіпом D150: **1055 → 275** сирих значень.

### Лишилось 80, і вони впираються в ролі, яких немає
Не в читання — у те, що називати. Перелічено в наступному рішенні, коли Яна
назве ролі.

---

## D152 — `surface.table.header`, і що показали пікселі
**Хто:** Яна, 22 грудня («то давай додамо»).

Новий токен, slate-50, під заливку рядка заголовків таблиці — і під закріплену
комірку дій на тому ж рядку, яка несе фон рядка, бо інакше колонки
просвічували б під нею (D108). У продукті для цього є `--table-header-bg`, у
нас не було нічого, і шістнадцять місць писали хекс.

Названий за роботою, а не за значенням: сторінка й поверхня наведення несуть
той самий slate-50 і мають уміти зрушити, не потягнувши шапку за собою.

Перед заміною перевірила значення в кожному з шістнадцяти — усі slate-50.
Після минулої помилки це тепер крок, а не припущення. 26 з 27 екранів
побайтово однакові; двадцять п'ять пікселів на Settings → Plan — відомий
одиничний піксель згладжування, таблиці там немає взагалі.

### «Тихий блок» виявився двома різними речами

Яна попросила показати візуально, і це врятувало від поганого токена.

Виміряно піксель у піксель на Settings → Developers: блок Production Access —
`#f8fafc`, **і сторінка під ним теж `#f8fafc`**. Заливка не робить нічого,
блок тримає бордер.

А в модалці пейволу тіло — `#ffffff`, список усередині — `#f8fafc`. Там
заливка працює: вона справді втоплена.

З 28 вживань приблизно **10 на сторінці** (заливка дорівнює фону) і
**15–18 на білому** (справжня западина). Одна назва на обидва означала б
токен, половина вживань якого нічого не малює.

Рішення не ухвалене — чекає на Яну.

---

## D153 — `surface.subtle` повертається, але іншою роллю
**Хто:** Яна, 22 грудня.

Два рішення одним рухом, після того як пікселі показали, що «тихий блок» — це
дві різні речі (D152).

### Блок Production Access мав бути білим
Він малювався `#f8fafc` **на сторінці того самого кольору**. Тобто це картка,
намальована кольором фону: бордер є, а поверхні немає. Тепер
`surface.default`, біла. Разом із ним три його копії в Dev Docs — інакше
документація показувала б те, чого в продукті немає.

Це **єдина навмисна візуальна зміна** за весь свіп. Решта тисячі з гаком
замін не зрушили жодного пікселя; ця зрушила, і так і має бути.

### `surface.subtle`, slate-50 — заливка, що відділяє блок від фону
Для випадків, де роль не конкретніша за «це окремий блок»: список у пейволі,
зведення в модалці, пунктирна заготовка. 22 вживання.

**Заливка лишається навіть там, де збігається з фоном** (Яна). Блок має казати,
що він блок, незалежно від того, на чому лежить сьогодні; і якщо фон колись
зрушить, блок не поїде разом з ним.

### Чому ім'я вільне, хоча вже було
`surface.subtle` існував і був **видалений у D89** — тоді він ніс slate-100 і
означав «обране», тобто казав те саме, що `surface.selected`. Тут інше
значення й інша робота: не «обраний», а «відділений». D89 не скасовано, і
правило з нього — одна роль на «обране», без дублів — лишається чинним.

Назва не містить значення (D91): slate-50 сьогодні несуть `page`, `hover` і
`table.header`, і кожен з них має вміти зрушити окремо.

### Де свіп зараз
Неоднозначних фонів було 173 — лишилось **36**. Сирих значень разом:
**1055 → 250**.

---

## D154 — Dev Docs виходить із перевірок, і 36 стає шістьма
**Хто:** Яна, 22 грудня: «все, що є в дев докс, важить мало — це чисто для
читання, а не для розробки, і багато речей там уже застарілі».

Dev Docs (`src/app/components/docs/`) більше не рахується. Це не послаблення
правила, а визнання того, чим ці сторінки є: мальовані копії інтерфейсу для
читання, а не продукт. Токени в них уже прив'язані дорогою і хай лишаються,
але **рішень на них не витрачаємо**.

### Що це змінило одразу
З 36 неоднозначних **17 були в Dev Docs**. Лишилось 19 справжніх.

І головне — вісім із дев'яти «полів» були саме звідти. Причому вони малювали
поле **в спокої**, яке в продукті біле, тож `surface.disabled` зробив би їх
ще темнішими за те, чим вони мають бути. Питання зникло разом із ними.

З трьох вимкнених контролів на slate-50 два теж були в Dev Docs. Лишився
**один** — `EntitlementDetailPage:751`.

### Прив'язано 13
`badge.neutral.bg` 2, `surface.tile` 1, `surface.page` 3,
`surface.table.header` 2, `surface.subtle` 4 (підвал панелі замовлення, підвал
пейволу, прев'ю віджета, пігулка-одержувач).

Пігулка пішла не в бейджі: вона з бордером і хрестиком, тобто знімається —
це чип, а не ярлик.

### Видалено мертве
`src/app/components/figma/ImageWithFallback.tsx` ніде не імпортувався —
залишок від імпорту з Figma, і вся тека складалася з нього одного.

### Лишилось шість, і всі потребують рішення
`fieldStyles.ts:55` (справжній readonly), `EntitlementDetailPage:751`,
`Steps.tsx:61`, `DataProcessingModal:73`, `ChartPrimitives:295`,
`TopUpModal:14`.

### Стенд знімків довелося лагодити
Прогін почав падати з `setTypeOfService EINVAL` — Node 26 кидає це з
нутрощів undici, на циклі подій, куди не дістає жоден `try/catch`. Виклик лише
ставить підказку якості обслуговування; на вміст запиту й на PNG він не
впливає, тож заглушений.

Далі виявилось **88 headless Chrome**, що лишились від попередніх прогонів,
найстарший чотириденної давнини: харнес не прибирав за собою, і вони тримали
порт. Свої прибрала; два слухачі могли бути не мої, тож порт тепер береться з
`CDP_PORT`.

### Доказ, і що він показав про сам інструмент
`11-settings-developers`: **604 228 пікселів**, пара рівно одна —
`#f8fafc → #ffffff` на 594 811 з них. Решта 370 пар — згладжені краї тексту й
ліній на новому білому.

`delta.py` назвав це «згладжуванням», бо судить за величиною каналу, а slate-50
від білого різниться на 7. **Мала різниця каналу не означає, що зміни немає** —
на великій площі це цілком видима зміна. Інструмент годиться відрізнити
одиничний піксель від заливки, але вирок виносити йому не можна.

---

## D155 — readonly бере те, що вже є, і правило «−100 носить бейдж»
**Хто:** Яна, 22 грудня: «наразі у нас немає потреби якось окремо створювати
токен під це, бо це єдине місце. тому використаємо поки що це. в майбутньому,
якщо такого стане більше, то будемо змінювати».

### readonly лишається окремим від вимкненого, але без свого токена
Вони навмисно різні: readonly несе навyний текст, бо це значення, яке читають,
а вимкнений контрол — slate-400. Звести поверхні означало б сказати, що це одне
й те саме, тоді як текст лишається різним.

Власного токена при цьому не створюємо — єдине місце. `FIELD_READONLY` бере
`surface.subtle`: блок, відділений від того, на чому лежить, без ролі
конкретнішої. Значення не змінюється.

**Це правило, а не разова поступка:** одне місце бере наявну роль; токен
з'являється, коли місць стане більше.

### Чотири маркери кроку — одна родина
`Steps` тримав усі чотири сирими, не лише pending: `#dcfce7`, `#dbeafe`,
`#ffe2e2`, `#f1f5f9`.

Куди їх вести, вирішило правило, яке вже записане: **−100 носить бейдж, −50 —
панель**, бо бейдж завбільшки зі слово, а панель несе речення. Диск кроку
розміром зі слово, отже родина бейджів: `badge.success.bg`, `badge.info.bg`,
`badge.error.bg`, `badge.neutral.bg`. Усі чотири з однієї родини — інакше три
маркери одного компонента брали б з одного місця, а четвертий з іншого.

Той самий `badge.neutral.bg` дістався нумерованому диску в
`DataProcessingModal`.

Значень не змінено: 27 екранів, усе в межах шуму, жодної нової пари кольорів.

### Лишилось три, і кожне — одне місце
- **`EntitlementDetailPage:751`** — вимкнений контрол, намальований slate-50,
  тоді як правило системи каже slate-100. Розбіжність, і виправлення буде видно
- **`ChartPrimitives:295`** — доріжка під смугою в графіку, slate-100. Тут
  правило «бери наявне» не спрацьовує: у групі `chart` є `grid` `#e2e8f0`,
  `baseline` `#cad5e2`, `axis`, і жоден не того значення. Четвертий сусід у тій
  самій родині — `chart.track`
- **`TopUpModal:14`** — не токен. Це `SegmentedToggle`, зібраний руками, і
  контейнер не той: справжній білий у бордері, а не сіра плитка

### Стенд знімків
`CDP_PORT` тепер береться з оточення (D154), бо порт 9333 тримають два
слухачі, які можуть бути не наші.

---

## D156 — вимкнений контрол за правилом, і загадка 7783 пікселів розгадана
**Хто:** Яна, 22 грудня: «роби як в правилі написано».

`EntitlementDetailPage:751` малював вимкнений контрол як slate-50, тоді як
правило каже slate-100. Тепер `surface.disabled`.

### Це та сама зміна, якої я не могла пояснити
У D151 записано, що екран `27-benefit-detail` показав **7783 змінені пікселі**,
яких не було в шумовому прогоні, і що я повернула зміну, бо не розуміла її.

Тепер, зроблена свідомо, вона дала **рівно 7783 пікселі** й пару
`#f8fafc → #f1f5f9` на 7443 з них; решта 131 пара — згладжені краї контрола.

Тобто то був не привид і не збій стенда: з першого разу я змінила цей контрол
помилково, разом із трьома іншими, і знімки чесно це показали. Повернути було
правильно — рішення тоді ще не було ухвалене.

**Що з цього варто винести:** незрозуміла різниця на знімках — це не шум, поки
не доведено. Шумову підлогу треба міряти окремо (D151), а все, що над нею,
пояснювати до пари кольорів.

### TopUpModal виявився мертвим
`TopUpModal.tsx` ніде не імпортується — дві згадки в усьому `src/`, обидві
всередині самого файлу. Питання про зібрану руками сегментовану кнопку в ньому
знімається: цього екрана не існує. Доля файлу — за Яною.

### Доріжка в графіку — показано
`HorizontalBars` малює її в `Analytics → Supply`: віджети Top Destinations і
Top Suppliers, де світла частина рядка за бірюзовою смугою і є доріжка.
Найкраще видно на коротких смугах. Рішення про `chart.track` лишається
відкритим.

---

## D157 — доріжка бере `surface.subtle`, і це не перейменування
**Хто:** Яна, 22 грудня, побачивши доріжку на Supply: «я думаю, це може бути
surface.subtle».

Доріжка в `HorizontalBars` — незаповнена частина смуги, видно її в
`Analytics → Supply` (Top Destinations, Top Suppliers, Origin Cities).

Чому не `chart.grid` і не `chart.baseline`: ті двоє — **лінії** в координатах
графіка, а це **заливка** всередині самої смуги. Вона живе не в полі графіка, а
в рядку, і зникає разом зі смугою. `surface.subtle` описує саме це: ділянка,
відділена від того, на чому лежить, без ролі конкретнішої.

### Значення змінилось
Доріжка була slate-100 `#f1f5f9`, `surface.subtle` несе slate-50 `#f8fafc`.
Виміряно після заміни: `rgb(248, 250, 252)`. Тобто доріжка **посвітлішала** —
контраст із бірюзовою смугою виріс, а сама доріжка стала менш помітною на білій
картці. Найбільше це видно на коротких смугах, де доріжка займає майже весь
рядок.

Нового токена не створено — за правилом D155: одне місце бере наявну роль.

### TopUpModal видалено
Мертвий (D156). Файл мав правки свіпу, тому `git rm -f`.

Разом із `ImageWithFallback` (D154) це другий мертвий файл, що знайшовся не
пошуком мертвого коду, а тим, що хтось спитав «покажи, де це на екрані».
Питання, на яке немає відповіді, і є знахідка.

---

## D158 — доріжка позичає `surface.tile`
**Хто:** Яна, 22 грудня: «ні, точно slate-100, але я питала про токен, чи
підходить щось із існуючого, може, surface.tile?»

Доріжка в `HorizontalBars` лишається slate-100 і бере `surface.tile`. Виміряно
в браузері після заміни: `rgb(241, 245, 249)` через `--surface-tile`. Жодного
пікселя не зрушено.

### Чому саме tile, а не інший slate-100
Їх п'ять: `tile`, `badge.neutral.bg`, `pressed`, `disabled`, `selected`.
Останні три несуть **стан** — з контролом щось сталося. Доріжка стану не має,
тож будь-який із них читався б як неправда.

Лишаються `badge.neutral.bg` і `tile`. Бейдж — це ярлик зі словом усередині;
плитка — форма, що тримає іншу форму. Доріжка тримає смугу так само, як плитка
тримає гліф, і це найближча з наявних робіт.

### Чого я мало не зробила
Я готувалась запропонувати `chart.track` і навіть порахувала відтінки. Яна
спинила: питання було не «який колір», а «чи є вже роль». Правило D155 — одне
місце бере наявну роль — я записала сама й ледь не обійшла його на наступному
ж випадку.

Опис токена доповнено, і там названо умову, за якої доріжку слід відділити:
якщо з'явиться друга доріжка іншого роду, або коли заливка `IconBox` колись
зрушить і графік не має йти за нею.

### Експеримент із surface.subtle скасовано
Пробували slate-50 (D157) — доріжка посвітлішала й стала гірше видимою на
білій картці. Повернуто. Контрасти проти картки / проти смуги:
slate-50 1.05 / 1.78, slate-100 1.10 / 1.70, slate-200 1.23 / 1.51,
slate-300 1.49 / 1.25 — два числа тягнуть у різні боки, і slate-100 лишається
тим, що продукт малює.

### Неоднозначні фони закінчились
Усі 173 розібрані (D151, D152, D154, D155, D156, D158).

---

## D159 — довгий хвіст: 142 заміни, і прихована дірка в генераторі
**Хто:** Яна, 22 грудня: «Давай».

### Спершу рахунок виявився завищеним
Я казала «226 сирих значень». Насправді в **продукті** їх було **159**:
решта — 84 в історіях Storybook і 7 у коментарях, де хекс написано прозою.
Регулярка не відрізняла коментар від коду. Тепер рахунок рахує те, що
малюється.

### Прогін: 130 + 12
Статусні кольори, навyна заливка й межі, бірюза, фіолет PRO. Бейдж від стану
відрізняється файлом: у `Badge.tsx`, `TestModeBadge.tsx` і `TrialBadge.tsx` —
`badge.*`, деінде — `status.*`.

Далі 9 поодиноких (межа під курсором, доріжки двох світчів, три контури
фокуса, біла поверхня, бірюза) і 3 розділювачі → `border.default`: розділювач
**і є** бордер, просто намальований дивом.

### Дірка, яку свіп і відкрив
Після перших 130 знімки показали **32 тисячі змінених пікселів** на більшості
екранів: заливка кнопок зникла, а на її місці — сірий.

Причина: `--primary-default` **не існувало**. Генератор емітує CSS-змінні за
списком груп, і в ньому не було ні `primary`, ні `commercial` — обидві групи
жили в `tokens.json`, потрапляли в тему Ant, але не ставали змінними. Доти
цього ніхто не помічав, бо жоден клас їх не читав.

Додано обидві. Після полагодження: **24 з 27 екранів побайтово однакові**,
решта — відомий шум.

**Що винести:** токен, якого ніхто не читає, може роками бути зламаним і
мовчати. Генератор тепер треба перевіряти не на «чи згенерувалось», а на «чи
всі групи вийшли».

### Лишилось 20, і вони впираються в дві речі
**Прозорість — 11.** `ring-[#0a2333]/10` (фокусне кільце, 10 місць) і
`bg-[#e17100]/20`. Змінна з модифікатором прозорості в Tailwind не працює:
потрібен або `color-mix`, або окремий токен з готовим rgba.

**Slate-200 там, де система має інше — 4.** Доріжка прогресу в
`GettingStartedCard` (а наша доріжка графіка — slate-100), заливка скелета,
вимкнена залита кнопка (а `surface.disabled` — slate-100), наведення на малу
круглу кнопку (а `surface.hover` — slate-50).

Плюс `bg-[#000]` під медіа і `·` у slate-200 на спільному знімку.

### Історії Storybook — 84 значення
Не чіпала. Dev Docs виведено з перевірок (D154), але Storybook — це те, що
віддається в розробку, тож питання відкрите.

---

## D160 — slate-200 зведено до токенів, і третя мертва річ
**Хто:** Яна, 22 грудня: «дай їй теж surface.tile» / «виправ, має бути як в
токені surface.disabled».

### Дві зміни, обидві видимі й обидві навмисні
- **Доріжка прогресу** в `GettingStartedCard` була slate-200 → `surface.tile`,
  тобто той самий slate-100, що й доріжка графіка (D158). Дві доріжки в
  продукті тепер одного відтінку, чого раніше не було
- **Вимкнена залита кнопка** в `InviteMemberModal` була slate-200 →
  `surface.disabled` slate-100, як каже правило

Знімки: `21-test-mode` 35 956 пікселів і `24-team-invite-modal` 15 458, пара в
обох рівно одна — `#e2e8f0 → #f1f5f9`.

### `ProductDetailView` недосяжний
Шукаючи, де показати `bg-[#000]`, виявилось, що **на жоден екран воно не
виходить**: `EntitlementsPage` рендерить `ProductDetailView` на вигляді
`:product:<slug>`, і **ніщо в коді такого вигляду не створює**. Картки в
Settings → Product Modules не клікабельні.

Це третя мертва річ за день, але іншого штибу: не файл без імпорту
(`ImageWithFallback`, `TopUpModal`), а сторінка, вплетена в перемикач виглядів,
до якої немає дороги. Або картки мали б відкривати її, або це скоуп на потім.
Не токенне питання — за Яною.

Чорне тло під відео, до речі, правильне: це леттербокс довкола плеєра YouTube,
а не поверхня інтерфейсу. На шкалі його немає і не має бути.

### Де живуть решта
- **Скелет** — `TableSkeleton`, сірі пігулки, що пульсують, поки вантажиться
  таблиця. Є історія в Storybook
- **Крапка-роздільник** — сторінка поділеного знімка
  (`#share/<id>`), рядок під заголовком: період `·` опис. У slate-200 вона
  майже невидима на slate-50
- **Мала кругла кнопка** — хрестик на пігулці одержувача в Usage alerts.
  Показати не вийшло: алерти за PRO, поле вимкнене, пігулки без нього не
  з'являються. Її наведення slate-200 **на пігулці slate-50** — тому воно
  темніше за `surface.hover`: slate-50 на slate-50 було б невидимим

---

## D161 — крапка, скелет, і картки, що нічого не відкривають
**Хто:** Яна, 22 грудня.

### Крапка-роздільник → `text.tertiary`
Була slate-200, тобто світліша за будь-який текстовий ранг, і на slate-50 її
практично не було видно. Яна дала на вибір `text.tertiary` або
`text.secondary`; узято **tertiary**, бо рядок довкола написаний у
`text.secondary`, а роздільник має бути на ранг тихішим за те, що він
розділяє, а не рівним йому.

Виміряно на сторінці поділеного знімка: `rgb(98, 116, 142)`.

### Скелет → `surface.tile`
`Bone` у `Skeleton.tsx` малював slate-200. Тепер slate-100 — той самий
відтінок, що доріжка графіка й доріжка прогресу. Виміряно в Storybook:
`rgb(241, 245, 249)`.

Три сірі заготовки продукту — дві доріжки й скелет — тепер одного відтінку.
Доти кожна мала свій.

### Картки Product Modules лишаються без дії
«наразі не мають нічого відкривати» (Яна). Отже `ProductDetailView` — скоуп на
потім, а не втрачений лінк. Файл лишається; `bg-[#000]` у ньому теж, і воно
правильне: це леттербокс плеєра, а не поверхня інтерфейсу.

Знімки: жодна з двох змін не виходить на 27 екранів — сторінка поділеного
знімка не знімається, а скелет живе лише під час завантаження. Прогін дав сам
шум (6, 53, 22, 78 пікселів).

---

## D162 — `effect.focus.ring`, і кільце, якого було чотири
**Хто:** Яна, 22 грудня: «Так, effect.focus-ring».

### Токен
`effect.focus.ring` = `rgba(10, 35, 51, 0.1)`, navy-950 при 0.1. Назва вкладена
(`focus.ring`), а не через підкреслення: D91 каже, що крапка — єдиний
роздільник, а частини вкладаються. У наборі є `status.*.action_hover` і
`bg_hover`, які це правило порушують — вони старші за нього й варті окремого
проходу.

Група `effect` **ніколи не ставала CSS-змінними** — та сама дірка, в якій
сиділи `primary` і `commercial` (D159). Тепер емітиться вся: кільце, завіса,
волосінь і чотири тіні.

### Моя попередня причина була хибна
Я казала, що кільце мусить лишатись сирим хексом, бо Tailwind не вміє накласти
прозорість на `var()`. **Вміє** — Tailwind v4 перетворює її на `color-mix`, і
в коді це вже працювало: `hover:border-[color:var(--border-pressed)]/30` на
клікабельній картці компілюється саме так.

Токен усе одно кращий, але з іншої причини: прозорість — частина ролі, а не
число, яке кожне з десяти місць обирає собі саме.

### Генератор писав це значення шість разів
`controlOutline`, `colorErrorOutline`, `colorWarningOutline`, `activeShadow`,
`activeOutlineColor` — усі літералом. Ant малює кільце для кожного свого
контрола сам, тож половина продукту брала значення звідти, а половина — з
рукописних класів. Тепер усі читають токен.

### Чому два екрани зрушили
`17-topbar-scope-menu` і `19-daterange-open` — 2686 і 2824 пікселі, різниця
скрізь **один крок в одному каналі**. Спершу я думала на пробіли в записі;
повернула їх — не допомогло. Справжня причина: Tailwind компілював
`ring-[#0a2333]/10` в **oklab**, а токен — звичайна `rgba`. Вони змішуються
трохи по-різному.

Напрямок правильний: Ant завжди писав `rgba(10, 35, 51, 0.1)`, тож рукописне
кільце тепер змішується точно так само, як Антове. Доти дві половини продукту
малювали кільце, що різнилось на крок.

### Кільце — не одне, їх чотири
| Сила | Де | Чи є причина |
|---|---|---|
| 10% | контрол із бордером: поле, тригер фільтра, і все, що малює Ant | токен |
| 20% | клікабельна картка і віджет на канвасі | причини не записано |
| 40% | залита кнопка, натиск | `FILLED_STATES` |
| суцільний | залита кнопка, фокус із клавіатури | на наві прозоре кільце не видно, тому воно назовні з білим відступом |

Суцільний має причину в CLAUDE.md. **20% на картці — ні.** Питання відкрите.

---

## D163 — фокус: інпут світиться, решта питає
**Хто:** Яна, 22 грудня: «фокус стан треба для навігації за допомогою
клавіатури, а всі інші контроли, окрім інпута, не вмикаються одразу, а
показують "фокус на мені, чи хочеш ти мене застосувати?". при цьому інпут
таке не запитує — він одразу стає активним».

### Правило
**Інпут на фокусі вже активований** — курсор блимає, можна друкувати. Кільце
там лише показує, де ти, тож йому досить бути м'яким: `effect.focus.ring`,
10% наві, плюс бордер, що темніє.

**Будь-що інше — кандидат, а не дія.** Кнопка, чекбокс, світч, сегментований
тогл, клікабельна картка не вмикаються від Tab: вони питають. Питання має
бути видно, тому обведення **суцільне**: 2px `border.pressed`, відступ 1px.

### Ant уже проводить цю межу
Виміряно з клавіатури в Storybook:

| Контрол | Фокус |
|---|---|
| Button | `outline: #0a2333 solid 2px`, відступ 1px |
| Checkbox | те саме |
| Switch | те саме |
| SegmentedToggle | те саме |
| **Input** | бордер → наві **+** `box-shadow 0 0 0 2px rgba(10,35,51,0.1)` |

Тобто правило Яни — це вже поведінка Ant. Ламали його лише два **рукописні**
місця, не Антові: клікабельна картка (`Card.tsx`) і віджет на канвасі
(`DashboardCanvas.tsx`), обидва з м'яким кільцем 20% і вимкненим обведенням.
Обидва переведені; виміряно — тепер байт у байт як у кнопки.

### Чому так вийшло
`CONTROL_BASE` містить `focus:outline-none` і далі м'яке кільце. Де цей клас
лягає на Антів елемент, Антове обведення все одно виграє — тому сегментований
тогл був правильним випадково. Де елемент наш власний (`div role="button"`),
гасити нічому, і лишалось саме́ кільце. Не рішення, а побічний ефект одного
рядка, якого ніхто не перевіряв на не-Антових елементах.

### Токен звужено
`effect.focus.ring` тепер означає **кільце інпута, і нічого більше**. Ant
роздає його сам через `controlOutline` і `activeShadow`; рукописному коду воно
на фокусі не потрібне взагалі.

Три місця в `DashboardCanvas` беруть це значення для ореолу навколо віджета,
який **перетягують** — інша робота, позичена за правилом D155, доки не
з'явиться другий такий ореол.

### Що лишилось сирим
`FIELD_BASE` і `FILLED_STATES` у `fieldStyles.ts` — **мертві**: перший тягне
лише `ThemeCheck`, другий не тягне ніхто. Усі справжні контроли Антові. Там же
лежать останні два сирих кільця (40% і суцільне). Прибирати їх — окремий
прохід.

---

## D164 — мертві константи полів видалені
**Хто:** Яна, 22 грудня: «Так, видаляй».

`FILLED_STATES` не тягнув **ніхто**. `FIELD_BASE` тягнув один рядок у
`ThemeCheck` — дев-сторінці, де сирий `<input>` стоїть поруч з Антовим для
порівняння. Його два класи вписані туди напряму: єдиний споживач не потребує
спільної константи (D155).

Обидві пережили міграцію як спогад про те, як поля робились до Ant. Усі
справжні контроли — Антові, і стани їм роздає тема.

Разом з ними пішли **останні два сирих кільця**, 40% і суцільне. Це був не
борг, а мертвий код: про них я написала Яні як про роботу, якої насправді не
було.

Коментар біля `FIELD_READONLY` посилався на `FIELD_BASE` — переписаний на
`CONTROL_BASE`.

### Сирих значень у продукті лишилось три
| Значення | Де | Що з ним |
|---|---|---|
| `bg-[#e2e8f0]` | хрестик на пігулці одержувача | єдине живе; наведення на пігулці slate-50, тому темніше за `surface.hover` |
| `bg-[#000]` | леттербокс плеєра YouTube | правильне, на шкалі його не має бути |
| `bg-[#e17100]/20` | пігулка «Pay as you go» | на сторінці, до якої немає дороги (D161) |

Два з трьох — на `ProductDetailView`, яку ніщо не відкриває.

---

## D165 — хрестик пігулки бере все від хрестика пошуку
**Хто:** Яна, 22 грудня: «хай цей хрестик буде такий самий, як в полі пошуку
(кнопка очищення введеного тексту), бере всі значення звідти».

### Що малює Антів `allowClear`
Виміряно на Orders, із введеним текстом:

| Стан | Значення | Роль |
|---|---|---|
| спокій | `rgb(144, 161, 185)` | `icon.disabled` slate-400 |
| наведення | `rgb(98, 116, 142)` | `icon.secondary` slate-500 |
| тло | прозоре в обох | немає |

**Тла немає взагалі** — працює тільки колір гліфа, на крок темніший під
курсором. Ми його ніколи не стилізували: це Антова типова поведінка.

### Хрестик пігулки приведено до того самого
| | було | стало |
|---|---|---|
| спокій | `text.disabled` | `icon.disabled` — те саме значення, але токен іконки, бо це гліф |
| наведення | `text.primary` **+ тло `#e2e8f0`** | `icon.secondary`, тла немає |
| вимкнено | `text.disabled` | `icon.disabled` |

Виміряно на живій сторінці: спокій `rgb(144, 161, 185)`, наведення
`rgb(98, 116, 142)`, тло прозоре в обох. Збіг із пошуком точний.

### Останнє сире значення в продукті пішло, і не тому, що знайшлась роль
Я шукала токен під slate-200 і не знаходила: жодна наявна роль не має
slate-200 як поверхні. Відповідь була не в тому, щоб назвати цю заливку, а в
тому, що **заливки там не має бути**. Два хрестики, що роблять одне й те саме —
прибирають уведене — тепер поводяться однаково.

Щоб до цього екрана дістатись, прототипний план треба перемкнути на PRO
(Settings → Plan); на Free поле одержувачів вимкнене й пігулок немає.

### Лишилось два
Обидва на `ProductDetailView`, до якої немає дороги (D161): чорний леттербокс
плеєра, який правильний, і пігулка «Pay as you go» з прозорістю 20%.

---

## D166 — один хрестик очищення на весь продукт
**Хто:** Яна, 22 грудня: «так це ж різні хрестики» → «використай з phosphor
x-circle filled».

D165 звів кольори й стани, а **гліфи лишив різні**, і я помилково сказала, що
збіг точний. Яна це побачила на екрані.

### Що там було
| | гліф | звідки |
|---|---|---|
| пошук | Антів `close-circle` — суцільний диск | `allowClear` малює його сам усередині |
| пігулка | Phosphor `X` — голі штрихи | наш код |

Антів `close-circle` був **єдиною не-Phosphor іконкою, видимою в продукті**.
Правило «тільки Phosphor» його не бачило, бо він ніде не імпортується.

### Що стало
Обидва — Phosphor `XCircle`, 14px, вага `fill`.

### Токени, які прописані для цієї іконки
| Стан | Токен | Значення |
|---|---|---|
| спокій | `icon.secondary` | `#62748e` slate-500 |
| наведення | `icon.primary` | `#314158` slate-700 |
| вимкнено (лише пігулка) | `icon.disabled` | `#90a1b9` slate-400 |
| тло | **немає в жодному стані** | — |

Виміряно наживо в обох місцях: спокій `rgb(98, 116, 142)`, наведення
`rgb(49, 65, 88)`, тло прозоре. Гліф Phosphor, 14×14.

Спершу я поставила в спокої `icon.disabled` — просто щоб повторити значення,
яке малював Ант. Яна це зупинила: «.disabled не має ніколи бути застосоване
для стану спокою, це ж для вимкнених елементів, на які не можна натиснути».
Правильно: токен називає роль, а не значення (D91), і роль «вимкнено» на
елементі, який натискають, бреше про сам елемент. Див. D167.

### Пошук теж переведено на icon-токени
Доти його колір брався з **Антових text-токенів**: `colorTextQuaternary`
(← `text.disabled`) у спокої і `colorTextTertiary` (← `text.tertiary`) під
курсором. Значення ті самі, але сімейство не те: це гліф, а не текст, і в нас
для іконок свої три ранги (D116). Тепер `clearIcon` несе класи сам, тож обидва
хрестики читають `icon.*`.

### Виняток із D93
D93 каже: вага іконки задається **один раз** в `IconDefaults` (`bold`) і
ніколи не передається в місці вживання. Тут передається: `weight="fill"`.

Це **названий виняток, а не недогляд**. Причина: `XCircle` при `bold` —
обведене коло, а треба суцільний диск, який ця іконка мала завжди. Інших
вживань `fill` у продукті немає. Якщо з'явиться друге, вагу варто виносити в
окремий спільний компонент `ClearIcon`, а не плодити `weight=` по місцях.

### Масштаб
`SearchInput` вживається в 12 компонентах, тож змінився хрестик на всіх
пошукових полях продукту.

---

## D167 — slate-400 не є кольором живого елемента
**Хто:** Яна, 22 грудня: «.disabled не має ніколи бути застосоване для стану
спокою, це ж для вимкнених елементів, на які не можна натиснути, як би тоді
юзер натиснув на цю іконку».

### Контраст вирішує питання
| Колір | На білому | На сторінці slate-50 |
|---|---|---|
| slate-400 `#90a1b9` | **2.63:1** | **2.51:1** |
| slate-500 `#62748e` | 4.76:1 | 4.55:1 |
| slate-700 `#314158` | 10.36:1 | 9.90:1 |

Текст має брати 4.5:1, не-текст (іконка, межа) — 3:1.

**slate-400 не бере навіть 3:1.** Тобто це не «тихий живий» колір, а колір,
який має право бути нечитабельним — і єдине місце, де це доречно, це вимкнений
контрол, бо там нечитабельність і є повідомленням.

Проєкт уже вирішував це одного разу: D98 відмовився від slate-400 на номері
кроку саме через контраст. Тепер це правило, а не окремий випадок.

### Чому так вийшло
У шкалі **немає живої ролі на slate-400**. Текст має чотири щаблі
(primary / secondary / tertiary / disabled), іконки — три
(primary / secondary / disabled), і в обох найсвітліший живий щабель — це
slate-500. Усе, що дизайн хотів світліше й живим, мусило позичати `disabled`.

### Скільки цього в коді
**37 місць** вживають `text.disabled` або `icon.disabled` на елементі, який не
вимкнений: 28 текстів і 9 гліфів. Це не рахуючи `components/docs/` і сторібуку.

Серед них порожні стани таблиць, підписи під рядками, лічильники пагінації,
маркер `CaretRight` у кінці клікабельного рядка, «(you)» біля імені.

### Рішення
Яна, 22 грудня: «Підняти на slate-500». Тобто slate-400 лишається **винятково**
для вимкненого, а живий елемент бере найсвітліший живий щабель.

Альтернативу — додати живу роль на slate-400 — відкинуто: на екрані вона не
змінила б нічого, але шкала тоді офіційно санкціонувала б контраст 2.6:1.

### Що змінено
**34 місця** в 20 файлах:
- **22 тексти** → `text.tertiary` `#62748e`
- **12 гліфів** → `icon.secondary` `#62748e`

Гліфи переведені не просто на інше значення, а в **інше сімейство**: вони
сиділи на `text.*`, хоча для іконок є свої ранги. Де гліф мав
`group-hover:text.secondary`, воно стало `group-hover:icon.primary` — те саме
значення `#314158`, правильна роль.

**Одне місце не змінено:** `EntitlementDetailPage:751` — там `cursor-not-allowed`,
тобто елемент справді вимкнений, просто через тернарку, а не через варіант
`disabled:`.

### Перевірено
27 знімків до і після. Змінені пікселі дають рівно одну пару — `#90a1b9 →
`#62748e`, 5107 пікселів на Orders і 5453 на Developers; решта різниці — це
згладжування на краях тих самих гліфів. `CONSOLE_ERRORS []`.

Зачеплені екрани: Orders (підпис під номером і каретка), Developers (іконки
ключів і порожній стан), Exports, Team, Benefits, Test mode, конструктор
дашборду.

### CLAUDE.md
Оновлено чотири місця: каретка рядка (була прямо зафіксована на `#90a1b9`),
маркер відсутності `—`, `Expired`, і сам рядок про icon-токени, який тепер
каже, що `icon.disabled` буває **тільки** на вимкненому контролі.

Побічно це прибрало суперечність: CLAUDE.md в одному місці казав, що
відсутнє значення `—` це slate-400, а в іншому — що `#62748e`. Тепер обидва
кажуть одне.

---

## D168 — правило називає токен, а не значення
**Хто:** Яна, 22 грудня: «важливо розуміти, на які токени це все посилається, а
не тільки на примітив».

D91 уже казав, що токен називає роль, а не значення. D168 поширює це на
**документацію**: якщо правило написане хексом, воно не каже, яку роль мало на
увазі.

### Чому це не формальність
Один хекс — багато ролей:

| Значення | Скільки ролей | Яких |
|---|---|---|
| `#f1f5f9` | **6** | `surface.control.hover`, `surface.tile`, `surface.pressed`, `surface.disabled`, `surface.selected`, `badge.neutral.bg` |
| `#f8fafc` | 4 | `surface.page`, `surface.subtle`, `surface.hover`, `surface.table.header` |
| `#0a2333` | 4 | `text.primary`, `border.pressed`, `primary.default`, `chart.series.1` |
| `#90a1b9` | 3 | `text.disabled`, `surface.track.hover`, `icon.disabled` |
| `#62748e` | 3 | `text.tertiary`, `icon.secondary`, `chart.axis` |

Правило «напиши `#f1f5f9`» не відрізняє вимкнений контрол від вибраного пункту
нав-рейки. Саме так D167 і стався: значення збігалось, роль — ні.

### Що зроблено
Таблицю кольорів у CLAUDE.md переписано: тепер **три колонки** — роль, токен,
значення, — і в шапці сказано, що значення стоїть, щоб колір упізнати, а не
щоб його писати.

Додано рядки, яких у таблиці не було зовсім: `border.pressed`,
`surface.pressed`, `surface.selected`, `status.error.action`,
`status.*.panel`, `status.*.accent`, `commercial.pro.*`.

### Що залишилось
**80 рядків CLAUDE.md** досі містять хекс без назви токена поруч — поза
таблицею кольорів, у розділах про кнопки, поля, таблиці й нав-рейку. Це
наступний прохід; таблиця була найважливішою, бо до неї звертаються першою.

### Дві дірки, знайдені дорогою
1. **`#1d293d` (slate-800)** стояв у таблиці як «позначка, темніша за гліф».
   Токена для нього немає, і в продукті він **не вживається жодного разу** —
   лише лежить у `primitives.json`. Рядок прибрано з таблиці: правило описувало
   колір, якого в інтерфейсі немає
2. **Гліф `IconBox` сидить на текстових токенах** — `text.primary`, а `muted`
   → `text.tertiary`. Для `muted` це безкоштовна заміна на `icon.secondary`
   (те саме `#62748e`), а от неприглушений гліф навігаційно-синій `#0a2333`, і
   **в шкалі іконок немає такого щабля**: найтемніший `icon.primary` це
   `#314158`. Тобто або гліф має стати на щабель світлішим, або шкала іконок
   потребує наві-щабля. Не чіпала — це зміна значення, а не ролі

### Кнопка Save на картці алертів
`EntitlementDetailPage:751`, єдине місце, що лишилось на `text.disabled` поза
варіантом `disabled:`. Токени там правильні для вимкненого контрола:
`surface.disabled` + `border.default` + `text.disabled`. Проблеми дві, і обидві
не про колір: стан виражений тернаркою замість `disabled:`, а сама кнопка
намальована руками замість `Button`. Йде в спільний список із рештою
рукописних кнопок. Білий текст в активній гілці — `text-white` — теж не токен.

---

## D169 — вимкнений стан це токен, а не прозорість
**Хто:** Яна, 22 грудня: «всі ці картки мають брати токени типу .disabled, а не
міняти прозорістю».

### Чому прозорість не підходить
`opacity` гасить **усе однаково** і не належить жодному токену, тож те, що
виходить на екрані, не можна звірити зі шкалою. Виміряно на
`InactiveCategoryCard`:

| | Прописано | Фактично крізь `opacity-60` |
|---|---|---|
| гліф плитки | `icon.secondary` 4.76:1 | `#8e959f` — **3.02:1** |

Гліф опинявся нижче 3:1, яких вимагає не-текстова позначка, і світлішим за
сам `icon.disabled` — тобто за значення, яке цей стан і означає.

На кнопках Export було ще гірше: Ант уже малює вимкнену кнопку з токенів —
підпис `text.disabled` `#90a1b9`, межа `border.default` `#e2e8f0` (D92) — а
рукописний `disabled:opacity-50` зверху різав це навпіл:

| | Значення | Контраст |
|---|---|---|
| підпис за токеном | `#90a1b9` | 2.63:1 |
| він же крізь 50% | `#c8d0dc` | **1.55:1** |
| межа крізь 50% | `#f0f4f8` | майже невидима |

### Виправлено
1. **`InactiveCategoryCard`** — `opacity-60` прибрано. Заголовок, опис і примітка
   беруть `text.disabled`, гліф плитки — `icon.disabled`. Бейдж `INACTIVE`
   лишився бейджем: він несе причину, а не стан поверхні.
   Перевірено наживо: прозорість картки `1`, заголовок і гліф обидва
   `rgb(144, 161, 185)`
2. **`IconBox`** — проп `muted` перейменовано на `disabled`, гліф із
   `icon.secondary` на `icon.disabled`. Назва тепер каже, що це за стан:
   `muted` звучало як відтінок, а йдеться про вимкненість
3. **Дві кнопки Export** (Orders, Entitlement detail) — `disabled:opacity-50`
   прибрано. Ант уже робить це з токенів, рукописний шар лише псував
4. **`WidgetLibrary`** — доданий віджет більше не гасне прозорістю: назва й
   опис беруть `text.disabled` через локальні змінні `--item-name` /
   `--item-desc`. Зелена галка «вже додано» лишилась при своєму кольорі — вона
   повідомлення, а не стан. Перевірено наживо: звичайний `rgb(10,35,51)` /
   `rgb(98,116,142)`, доданий — обидва `rgb(144,161,185)`
5. **`ApiKeysTable`** — відкликаний ключ так само, через `--row-text`. Червоний
   бейдж `Revoked` і кнопки Copy / Download лишились: кнопки працюють і на
   відкликаному ключі, тож гасити їх було неправильно

### Перевірено
27 знімків. Змінився рівно один екран — `03-benefits-usage`, 7.5% пікселів:
дві картки категорій. `CONSOLE_ERRORS []`.

### Що лишилось, і це інша проблема
Ще **дев'ять** місць тримають `disabled:opacity-50`, і всі вони — **рукописні
кнопки, які не йдуть через `Button`**: `DashboardToolbar` (3),
`DashboardCanvas` (2), `EditRoleModal`, `ApiKeysTable:58`,
`EntitlementDetailPage:718`, `ProductDetailView:146`.

Вони гасять прозорістю саме тому, що в обхід `Button` не отримують Антових
токенів вимкненого стану. Латати кожну окремо — значить закріпити обхід;
правильно перевести їх на `Button` / `IconButton`, і це той самий пункт про
рукописні кнопки, що вже стоїть у списку. `ProductDetailView` до того ж
недосяжний.

### Побічно знайдено
`ApiKey.status` має значення `'revoked'` у типі, але **жодні дані його не
ставлять** — гілка відкликаного ключа в прототипі недосяжна. Токени їй
проставлені, та побачити її зараз ніде.

---

## D170 — прохід по CLAUDE.md: кожне правило називає токен
**Хто:** Яна, 22 грудня: «важливо розуміти, на які токени це все посилається, а
не тільки на примітив» → «Так, пройдись».

### Зроблено
**44 заміни** по всьому файлу. Було 80 рядків із хексом без назви ролі,
лишилось **два**, і в обох хекс і є предметом речення:
- рядок 122 — пояснення самого D168 («шість ролей ділять `#f1f5f9`»)
- рядок 437 — пояснення D167 («`#90a1b9` не бере жодного порога»)

Плюс **шість** хексів лишились навмисно: `#45556c`, `#e5e7eb`, `#f9fafb`,
`#dc2626`, `#f3f4f6`, `#16a34a` — це заборонені значення, і правило про них
звучить саме як «цього хексу тут бути не має». Називати для них токен не було б
чим.

Перевірено скриптом: усі **53** названі токени існують у `tokens.json` (окрім
шести навмисних контрприкладів у розділі D91, які показують, як **не** треба
називати).

### Чотири місця, де правило розійшлося з кодом
1. **Бейджі ENTITLEMENT і DISCOUNT**, які таблиця описувала як бірюзові, більше
   **не бейджі**: колонка benefit друкує їх звичайним `body` (D113). Бірюза
   пішла разом із бейджем DISCOUNT, і токена вона ніколи не мала — `#cbfbf1` і
   `#0b4f4a` живуть лише в міграційних файлах. Таблицю замінено на справжні
   **п'ять тонів** `Badge`: success, warning, error, info, neutral
2. **Кнопка Primary** описувалась рядком класів `bg-[#0a2333] …
   hover:bg-[#0e5475]`. `Button` так уже не робить: колір приходить із теми
   (`primary.default` / `primary.hover`), а рукописний рядок — це рівно те, що
   `Button` замінив. Переписано
3. **`surface.subtle`** D89 оголосив зниклим, але він існує і вживається в
   **16 місцях**. Розгадка: пішов slate-100-овий, однойменний із
   `surface.selected`, а є slate-50-овий — тихе тло панелі всередині картки чи
   шухляди. Рядок уточнено. Відкрите питання: чи заслуговує він на ім'я поряд
   із `surface.page` і `surface.hover`, які тримають те саме `#f8fafc`
4. **Рядок заголовка таблиці** бере `surface.table.header` — токен, якого
   CLAUDE.md не згадував зовсім

### Дірка в коді
`TONES` у `shared/Badge.tsx` тримає всі десять значень **літеральними
хексами**, а не читає `badge.*`. Це єдиний спільний компонент, який ще не
переведений — решта сміття винесли D70–D145, а цей лишився, бо значення
сидять у звичайному об'єкті, а не в класах, тож жоден свіп по
`text-[#…]` його не бачив.

### Прибрано
Рядок `#1d293d` («позначка, темніша за гліф») — токена немає, у продукті не
вживається жодного разу, лежить тільки в `primitives.json`.

---

## D171 — `Badge` читає `badge.*`, а не тримає хекси
**Хто:** Яна, 22 грудня: «Так, переведи».

### Зроблено
`TONES` у `shared/Badge.tsx` більше не тримає десять літеральних хексів — він
тримає десять `var(--badge-…)`.

Чому воно так довго жило: колір бейджа йде в `style`, а не в клас, бо
`.ant-tag` — один клас, і утиліта програла б за порядком у таблиці стилів
(Яна, 16 грудня). Тож жоден свіп, що шукав `text-[#…]`, цих значень не бачив.
Це був **останній спільний компонент із власними значеннями**.

### Сторінка перевірки теми
`BadgeCheck` розбирала `TONES` і друкувала хекс. Тепер вона читає значення з
документа через `getComputedStyle` — тобто показує і назву токена, і те, у що
він розгортається зараз. Для сторінки, яка існує, щоб звіряти тему, це
точніше, ніж було.

### Перевірено
Виміряно наживо на Orders: success `rgb(220, 252, 231)` / `rgb(1, 102, 48)`,
error `rgb(255, 226, 226)` / `rgb(159, 7, 18)` — байт у байт як до зміни.
27 знімків: найбільша різниця **125 пікселів**, і та на графіку, який і так
дрижить між прогонами. `CONSOLE_ERRORS []`.

### Третій бейдж, і він не переведений
`DashboardCanvas:340` має власний `BADGE_TONES` — пігулку в таблиці віджета,
намальовану руками за тим самим патерном. Вона вже на токенах, але на
**`status.*`**, тоді як `Badge` на `badge.*`. Значення в обох парах збігаються
до байта, сімейство — ні.

Яна, 22 грудня: «Так, переведи». `BADGE_TONES` тепер мапить `good | warn |
bad` на `BadgeTone`, а комірка повертає `<Badge>`.

**Видима зміна, навмисна:** три підписи — `Excellent`, `Good`, `Fail` — стали
великими. Вони були у звичайному регістрі саме тому, що малювались в обхід
`Badge`, тобто це рівно та розбіжність, проти якої правило від 11 грудня й
писалось: бейдж не має читатись як `ACTIVE` на одній сторінці й `Active` на
іншій.

Разом із регістром пігулка отримала й решту спільної форми: висоту 18px і
радіус із секції `Tag` у темі, замість рукописних `px-2 py-0.5 rounded-full`.

Виміряно наживо на дашборді Program Performance: success
`rgb(220, 252, 231)` / `rgb(1, 102, 48)`, warning `rgb(254, 243, 198)` /
`rgb(151, 60, 0)`, error `rgb(255, 226, 226)` / `rgb(159, 7, 18)` — значення
ті самі, бо `status.*` і `badge.*` збігаються до байта.

27 знімків показали найбільшу різницю 78 пікселів, але це **не доказ** для
цієї зміни: дашборда Program Performance серед тих 27 екранів немає, тож вони
лише підтверджують, що решта продукту не зрушила. Сам віджет перевірено
окремо, у браузері.

---

## D172 — три останні рукописні бейджі переведені
**Хто:** Яна, 22 грудня: «Так, всі три».

Після цього в продукті **не лишилось жодного** `inline-flex … rounded-full
text-[10px] font-semibold`, написаного руками.

| Де | Було | Стало |
|---|---|---|
| `TopBar` | `DEFAULT`, тло `badge.neutral.bg`, текст `text.tertiary` | `Badge tone="neutral"` |
| `ApiKeysTable` | `Active` / `Revoked` на `status.*` | `Badge` success / error |
| `BatchDetailDrawer` | `Triggered` / `Trigger Failed` на `status.*` | `Badge` success / error |

### Дві видимі зміни
1. **Чотири підписи стали великими** — `Active`, `Revoked`, `Triggered`,
   `Trigger Failed`. Та сама причина, що в D171
2. **`DEFAULT` потемнішав.** Його тло вже було `badge.neutral.bg`, а текст —
   `text.tertiary` `#62748e`. `Badge` бере пару цілком, тож текст пішов на
   `badge.neutral.text` `#314158`. Це був єдиний бейдж у продукті, чиї тло й
   текст приходили з різних груп

`ApiKeysTable` отримав `className="w-fit"`: у клітинці ґрати елемент із
`inline-flex` блокифікується й розтягся б на всю колонку. Рукописний варіант
ніс `w-fit` рівно з тієї ж причини.

### Перевірено наживо
- `DEFAULT` — `rgb(241, 245, 249)` / `rgb(49, 65, 88)`
- `ACTIVE` — `rgb(220, 252, 231)` / `rgb(1, 102, 48)`, ширина 46px, не розтягся
- `TRIGGER FAILED` — `rgb(255, 226, 226)` / `rgb(159, 7, 18)`
- усі висотою 18px

### Знімки цього не покривають, і це важливо
27 екранів дали найбільшу різницю 117 пікселів — але **жодна з трьох змін на
них не видно**:
- екран Developers знімається в середовищі **Production**, де ключів немає
  зовсім («No API keys for this environment»), тож бейджа там нема
- шухляда активації й випадайка каналів у набір не входять

Тобто знімки підтвердили лише, що решта продукту не зрушила. Кожен із трьох
бейджів виміряно окремо, в браузері.

### Ще одна недосяжна гілка
`EmailTriggeredCell` має зелену гілку для `emailTriggered === 'triggered'`, але
`activationData.ts:97` ставить тільки `'trigger-failed'` або `'none'`. Зелений
варіант не малюється ніде — той самий клас, що `ApiKey.status === 'revoked'`
(D169).

---

## D173 — вимкнений стан скрізь на токенах, прозорості не лишилось
**Хто:** Яна, 22 грудня: «Дев'ять кнопок».

### Їх було не дев'ять, а п'ятнадцять
Мій попередній підрахунок шукав `disabled:opacity-50`. Частина контролів
гасила себе просто `opacity-50` або `opacity-40`, без префікса, тож у те
число не потрапила.

### Шість пейджерів
`BenefitActivationPage` ×2, `BatchDetailDrawer` ×2, `DashboardCanvas` ×2.

Чотири з них уже брали `CONTROL_BASE`, який **сам несе** правильний набір:
`disabled:bg surface.disabled`, `disabled:text text.disabled`,
`disabled:border border.default`. Тобто `opacity-40` лежав зверху вже
правильних токенів — зайвий.

Але сірішали вони все одно не так: гліф мав власний
`className="text-[color:var(--text-secondary)]"`, а це звичайний клас, який
не має варіанта `disabled:`. Тож стрілка лишалась тою самою, хоч би що
робила кнопка. Прибрано: колір переїхав на саму кнопку
(`icon.secondary` у спокої, `icon.disabled` вимкненою), а гліф лишився
`currentColor` — як і каже правило про іконку на кнопці.

### Шість кнопок панелі білдера → `Button` / `IconButton`
`DashboardToolbar` мав **шість** рукописних кнопок, не три: Edit, Share,
Export, More, Save, Close. Три без вимкненого стану в підрахунок не
потрапили, хоч були тим самим рукописним рядком.

Вони ще й гасли на тло (`hover:bg surface.hover`), а бордерний контрол має
темнити межу. Тепер це `Button`, і стани приходять із теми.

**Перевірено наживо, що видно користувачу:** білдер показує лише **Save** і
**Close**. Гілка режиму перегляду (Edit / Share / Export / More) рендериться
тільки через окремий модуль Dashboards, який `hidden` у `IconNav`. Тобто з
шести кнопок дві живі. Переведені все одно — код є код.

Побічне: гліф Close пішов `text.secondary` → `text.primary`, бо
`IconButton variant="outlined"` саме такий у спокої.

### Решта
- `EditRoleModal` — Cancel і Save на `Button`
- `ApiKeysTable`, завантаження ключа — форму лишено (поруч Copy тієї ж форми),
  замінено лише вимкнений стан на `icon.disabled`
- `EntitlementDetailPage`, Add — `CONTROL_BASE` уже мав що треба, прибрано
  зайвий `opacity-50`
- `ProductDetailView` — вимкнена псевдокнопка тримала **сирий хекс**
  `bg-[#e17100]/20` під `opacity-50`. Пішла на токени вимкненого стану;
  екран і так недосяжний

### Виміряно
Save вимкнений у білдері: `opacity: 1`, тло `rgb(241, 245, 249)`, текст
`rgb(144, 161, 185)`, межа `rgb(226, 232, 240)` — рівно
`surface.disabled` / `text.disabled` / `border.default`.

27 знімків, дві справжні зміни:
- `14-dashboard-builder` 12 256 пікселів: `#818e97 → #f1f5f9`. `#818e97` — це
  навій `#0a2333` під 50% прозорості. Тобто вимкнений Save був **сірувато-синьою
  залитою кнопкою**, яка й далі читалась як робоча основна
- `27-benefit-detail` 9 616 пікселів: `#f8fafc → #f1f5f9` — Add, вибілений
  до майже невидимого, став нормальним вимкненим контролом

`CONSOLE_ERRORS []`. Нових помилок типів немає: всі 48, що лишились, були до
цього (38 у сторі-файлах, 8 у дев докс, три поодинокі).

### Два місця чекають рішення
1. **Copy і Download у таблиці ключів** — пара однакових кнопок `p-1.5` з
   гліфом 13px. Правило каже, що кнопка з самою іконкою — це `IconButton`, а
   він фіксовано 36×36 із гліфом 16px. Перевести можна, але вони помітно
   виростуть у рядку таблиці. Copy ще й міняє гліф на зелений `Check` після
   копіювання, а `IconButton` колір гліфа не віддає
2. **Add на сторінці ентайтлментів** — має підпис, тож його дім — `Button`.
   Але `Button variant="outlined"` у спокої пише `text.primary`, а тут зараз
   `text.secondary`

---

## D174 — Copy, Download і Add на спільних компонентах
**Хто:** Яна, 22 грудня: «Так, переведи» і «ця кнопка має брати все від
outline button».

### Таблиця ключів
Copy і Download стали `IconButton variant="text"`. Були `p-1.5` з гліфом
13px — тепер фіксований квадрат 36×36 із гліфом 16px, як у кожної
іконкової кнопки.

Гліф потемнішав: `icon.secondary` `#62748e` → `text.primary` `#0a2333`.
Це колір, який `IconButton` дає в спокої, і він той самий, що в текстової
та контурної кнопки (D55).

Зелений тик після копіювання вцілів: `className` у `IconButton` зливається
останнім через `cn()`, тож звичайна утиліта виграє — **`!` не потрібен**,
перевірено виміром (`rgb(1, 102, 48)` з ним і без нього).

### Add на сторінці ентайтлментів
Став `Button variant="outlined" icon={Plus} iconLeft`. Де він: Benefits →
Benefits Usage → відкрити бенефіт → картка Usage alerts, рядок Alert
recipients. Потрібен план PRO.

### Два вигляди вимкненого контуру
Рукописні контролі на `CONTROL_BASE` (пейджери) у вимкненому стані заливались
`surface.disabled`, а `Button variant="outlined"` лишався прозорим за D52.
Розв'язано в D176: заливаються обидва.

---

## D175 — контурна кнопка не має заливки в жодному стані (скасовано D176)
> **Скасовано того ж дня, див. D176.**

**Хто:** Яна, 22 грудня: «outline button не повинна мати заливку ні в якому
стані». **Розширює D52**, де це було сказано лише про вимкнений стан.

### Що було залито
| Де | Стан | Тло |
|---|---|---|
| `Button` / `IconButton` outlined, `DropdownButton`, `DateRangeFilter` | спокій, наведення, натиск | біле, від Ant |
| `CONTROL_BASE`: пейджери, Share / Export / Edit на Analytics, вибір періоду | спокій; вимкнений | біле; `surface.disabled` |
| Cancel ×3 і Discard, намальовані руками | наведення | `surface.hover` |

### Що зроблено
- Тема: `defaultBg`, `defaultHoverBg`, `defaultActiveBg`, `defaultBgDisabled` —
  `transparent`. Правило D52 в `antd-overrides.css` видалено: четвертий токен
  робить те саме з теми
- `CONTROL_BASE` більше не несе тла. Полів на ньому в продукті немає, вони від
  Ant, тож їхня заливка не змінилась
- Cancel ×3 і Discard (`UnsavedChangesDialog` ×2, `InviteMemberModal`,
  `ManageMemberModal`) — `Button variant="outlined"`

### Два винятки з власним `bg-white`
- ручка рейки: вона лежить на межі рейки й має її перекривати
- чекбокс згоди в `DataProcessingModal`: це не кнопка, і позначений він залитий

### Видима зміна
На білій поверхні різниці немає. На сторінці `surface.page` фільтри, Export і
вибір періоду тепер того ж тону, що сторінка, а поле пошуку поряд лишається
білим.

### Перевірено
Наживо: спокій, наведення, натиск, відкрите меню й вимкнений — тло
`rgba(0, 0, 0, 0)`. Вимкнений Save поряд лишився залитим, бо він primary.
27 знімків: на Orders 80 926 пікселів однієї пари `#ffffff → #f8fafc`, решта —
згладжування. Консоль чиста, нових помилок типів немає. Cancel у запрошенні
став на 8px вужчим: у `Button` бічний відступ 12, а не 16.

---

## D176 — контурна кнопка залита в усіх станах
**Хто:** Яна, 22 грудня: «я помилилась раніше, outline button повинна мати
заливку, в усіх станах». **Скасовує D175 і D52.**

| Стан | Тло | Межа |
|---|---|---|
| Спокій | `surface.default` | `border.interactive` |
| Наведення, натиск, відкрите меню | `surface.default` | темнішає |
| Вимкнений | `surface.disabled` | `border.default` |

У вимкненому стані саме `surface.disabled`, а не біле: так само вимикаються
поля й основна кнопка. Яна підтвердила окремо: «Так, сіра».

- Тема називає всі чотири тла (`defaultBg`, `defaultHoverBg`,
  `defaultActiveBg`, `defaultBgDisabled`) токенами
- `CONTROL_BASE` несе ті самі два, тож пейджери, Share / Export / Edit і вибір
  періоду збігаються з `Button`. Окремі `bg-white` на ручці рейки й чекбоксі
  більше не потрібні
- Cancel ×3 і Discard лишились на `Button`, правило D52 в
  `antd-overrides.css` не повернулось

Виміряно наживо в усіх станах. Наслідок: вимкнені контурна й основна кнопки
тепер однакові (Add і Save у Usage alerts).

---

## D177 — гліф `IconBox` на `icon.primary`
**Хто:** Яна, 22 грудня: «icon.primary», а раніше — «має братись з токенів для
іконок».

Було `text.primary` `#0a2333`, стало `icon.primary` `#314158`. Навію в шкалі
іконок немає, і заводити його заради однієї плитки не стали. Вимкнений гліф
лишається `icon.disabled` (D169). Закриває питання з D168.

Перевірено наживо на Benefits Usage і Channels: усі живі гліфи
`rgb(49, 65, 88)`, вимкнені `rgb(144, 161, 185)`. 27 знімків: на Channels
основна пара `#0a2333 → #314158`, консоль чиста, нових помилок типів немає.

### Плитка в Getting Started
Яна, 22 грудня: «Так, переведи». Плитка з ракетою в `GettingStartedCard` була
намальована руками, тепер це `<IconBox icon={Rocket} />`. Розмір, радіус і
заливка ті самі; гліф став `icon.primary` і з'явилась межа `border.default`.
Виміряно в режимі Test: 40×40, 8px, межа `rgb(226, 232, 240)`, гліф
`rgb(49, 65, 88)`.

---

## D178 — усі залиті й контурні кнопки на `Button` та `IconButton`
**Хто:** Яна, 22 грудня: «їх теж переведи на спільний баттон, як і 9 залитих», і
«так» про плитку в картці експорту.

### Залиті, дев'ять
Save & Continue, Delete у підтвердженні (`destructive`), Send invitation, Save
changes у Manage member і на General, Invite member, Create role, Save в Usage
alerts, View API Documentation на порожній Analytics.

### Контурні
| Було намальовано | Стало |
|---|---|
| Share, Export, Edit на Analytics | `IconButton` |
| Вибір періоду, Rows per page | `Button variant="outlined"` |
| Стрілки пейджерів: Benefit Activation, деталі батча, Export Management | `IconButton` |
| Стрілки під таблицею на дашборді | `IconButton variant="text"` |
| New dashboard у бічній панелі, Edit у рядку ролі | `Button variant="outlined"` |

Останній рядок у переліку для Яни не називався; переведено, бо це ті самі
контурні кнопки.

`IconButton` дістав проп `mark`: корона PRO в кутку, всередині кнопки. Саме
через неї Share й Export були рукописними.

### Видимі зміни
- стрілки пейджерів, Rows per page і номери сторінок 32 → 36px, гліф стрілки
  14 → 16
- гліфи Share, Export, Edit і стрілок стали `text.primary`: у спільній кнопці
  гліф іде за кольором напису (D55). Календар у виборі періоду теж, був
  `text.tertiary`
- View API Documentation 41 → 36px, іконка 13 → 14
- рядки таблиці ролей висоти не змінили: кнопка має `-my-0.5`

### Плитка в «Export ready»
32×32 → `IconBox` 40×40, гліф 18px `icon.primary`, з'явилась межа. Висота
картки та сама, 145px.

### Лишилось рукописним
- `CONTROL_BASE`: кругла ручка рейки й чекбокс згоди
- номери сторінок під таблицею на дашборді
- кнопки-іконки без межі — переведено в D179, крім семи малих хрестиків

### Перевірено
Наживо виміряно кожну, крім двох: New dashboard у бічній панелі (модуль
схований) і View API Documentation (порожній стан не відкривався). 27 знімків, консоль чиста, помилок типів 49, як і було.
`migration/shots.mjs` тепер ділиться на частини через `PART=0/3`.

---

## D179 — кнопки-іконки без межі на `IconButton`
**Хто:** Яна, 22 грудня: «Так, переведи».

`variant="text"`: `+` біля вкладок, дзвіночок, хрестик у смузі про тріал, Export
на віджетах і в модалці метрики (з `mark`), меню рядка в Team, Download в Export
Management. `variant="destructiveText"`: смітник у рядку ролі.

### Видимі зміни
- дзвіночок 20 → 16px, смітник 14 → 16px: гліф у `IconButton` завжди 16
- меню рядка й смітник 32 → 36px; рядки таблиць висоти не змінили
- гліфи стали `text.primary`; три крапки були `text.tertiary`
- наведення `surface.selected` slate-100 замість slate-50 (D134), у смітника — red-50
- радіус 8px замість 6

### Не переведено
Сім хрестиків, менших за 36px. П'ять переведено в D180; тост і чип отримувача
(20px) лишаються малими за рішенням Яни.

### Перевірено
Наживо виміряно кожну, з кліком; Download і доступний, і вимкнений. 27 знімків,
консоль чиста, нових помилок типів немає.

---

## D180 — два чекбокси на `Checkbox`, п'ять хрестиків на `IconButton`
**Хто:** Яна, 23 грудня: «так» на чекбокси, «ок» на пораду щодо хрестиків.

- **Чекбокси:** згода перед завантаженням списку (`DataProcessingModal`) і «Keep
  the data formatted» у вікні експорту. `Checkbox` дістав `className` — для
  поверхні навколо, не для самого квадратика
- **Хрестики:** Getting Started, Export ready, картки KPI, графіка й таблиці в
  конструкторі. 36px замість 24
- **Лишаються малими (20px):** тост і чип отримувача — 36px не вміщається
- **Меню проєктів у верхній смузі:** переведено в D182

### Правило для галочки
Ant ставить квадратик посередині всього підпису, тож на двох рядках він висів
між ними. Тепер він на першому рядку — одне правило в `antd-overrides.css` для
всіх чекбоксів. На однорядковому підписі (редактор ролей) нічого не змінилось.

### Видимі зміни
- квадратик в експорті 16 → 18px, його межа `border.interactive`
- відступ до тексту: згода 12 → 8px, експорт 10 → 8px
- хрестики `text.primary` замість `text.tertiary`; гліф 14 → 16px (у Getting
  Started був 16)
- у конструкторі довга назва віджета обривається перед хрестиком, а не під ним

### Перевірено
Наживо: обидва чекбокси вмикаються й вимикаються, Agree & Continue
розблоковується, усі п'ять хрестиків натиснуто. 27 знімків, консоль чиста; різниця —
лише дати в таблиці, бо змінився день.

---

## D181 — порожнеча перед «% usage» в Usage alerts
**Хто:** Яна, 23 грудня: «Так, прибери».

Поле в рядку росло на все вільне місце, а фіксовану ширину мав лише сам
`Input` усередині, тож залишок був видний як порожнеча. Ширина тепер на
обгортці: `ThresholdInput` 64px, `VolumeInput` 80px (бенефіт без ліміту, та сама
помилка). Самі поля не змінились, відступ з обох боків 4px.

На вузькому вікні (1147px) у бенефіта без ліміту слово «redemptions» переходить на
новий рядок; раніше поле його перекривало. На 1440px усе в один рядок.

Та сама помилка була в шапці конструктора: між назвою дашборда й описом 147px
на вікні 1440px. Яна, 23 грудня: «та порожнеча має заповнюватись полем для опису».
Назва лишилась 203px, відступ 12px, решту місця бере опис.

---

## D182 — меню проєктів на `Checkbox`
**Хто:** Яна, 23 грудня: «переведи й квадратики в меню проєктів і каналів».

Увесь рядок — підпис чекбокса, тож клік будь-де в рядку його вмикає. **У меню
каналів квадратиків немає:** канал вибирається один, це `DropdownButton`, він
не змінювався. Рукописних квадратиків у продукті більше немає (Dev Docs поза
перевіркою, D154).

### Видимі зміни
- квадратик 16 → 18px, межа `border.interactive` замість `border.default`
- під курсором квадратик реагує: вибраний світлішає до `primary.hover`

### Перевірено
Наживо: клік по квадратику й по краю рядка, Tab і пробіл, останній проєкт не
знімається, All projects повертає всі. 27 знімків, консоль чиста.

### Риска в All projects
Яна, 23 грудня: «Так, риску». Коли вибрано частину проєктів, у квадратику «All
projects» риска, а не порожнеча. Клік по ній вибирає всі.
Ant малює там квадрат 8×8; наше правило в `antd-overrides.css` робить його рискою
10×2, колір лишається з теми.

---

## D183 — чекбокс із рискою має ту саму заливку, що й з галочкою
**Хто:** Яна, 23 грудня: «він теж має мати заливку як звичайний чекбокс з галочкою
(той же токен, гліф інший)».

`primary.default` у спокої, `primary.hover` під курсором; риска біла, як
галочка (`surface.default`). Ant лишав квадратик білим із темною рискою.
Вимкнений лишається з `surface.disabled` і сірою рискою. У Storybook до States
додано вимкнений варіант.

---

## D184 — пагінація й тост на Ant, решта кольорів і Storybook на токенах
**Хто:** Яна, 23 грудня, відповідь на чотири пункти зі списку «що залишилось».

### Пагінація
«це має бути пагінація, як компонент і відображений в сторібуку… всі перемикачі
будь-яких сторінок тоді мають бути на цьому компоненті».

`shared/Pagination.tsx` на `Pagination` з Ant, стрілки Phosphor. На ньому всі
чотири місця: таблиця активності на дашборді, Benefit Activation, рядки з
помилками в шухляді, Export Management. Поточна сторінка — вибрана річ, тож
`surface.selected`, як у меню й перемикачі. Це мій вибір за правилом D89, Яна
його окремо не затверджувала.

### Тост
«тост бажано щоб був з Ant». Тостів було два: на Ant (внизу по центру, 4 с) і
рукописний зі store (внизу праворуч, 3 с). Лишився один, на Ant, 3 секунди.
Вигляд — заливки й межі альорта. Рукописний `Toast.tsx` видалено.

**Виправлення:** я казав Яні, що в тоста немає сторінки в Storybook. Була —
для рукописного. Тепер вона описує той, що лишився.

### Кольори
- **банер тест-режиму** — `Alert` із новим `banner`: на всю ширину, без скруглень
- **PRO** — `commercial.pro.bg` і `commercial.pro.text`. Значення ті самі
- **картка бенефіту** — уже була `surface.default` (виміряно `#ffffff`). Сирі
  кольори були в кільці: доріжка `border.default`, безліміт `status.info.bg`,
  дуги `status.warning.accent` і `status.success.accent`, галочка
  `icon.secondary`. Значення ті самі
- `TrialBadge` — `badge.warning.*`. Значення ті самі

### Перемикачі
Invite member і Manage member — спільний `Switch`.

### Storybook
- сторінки Pagination та IconBox нові, Toast переписана
- у stories не лишилось hex, усюди `var(--token)`
- у документації колір називає `<Token name="…" />`: зразок, назва токена,
  примітив і hex, усе з `tokens.json`. Hex лишились тільки там, де сторінка
  Colours перелічує заборонені
- дорогою виправлено застаріле: синій текст бейджа (`#193cb8` → `#1447e6`),
  «вимкнена outlined без заливки» (скасовано D176), `gray-100` у
  SegmentedToggle, `icon.light` у Steps, 18px у EmptyState, доріжка Switch

### Видимі зміни
- номер поточної сторінки на дашборді: темно-синій → світло-сірий
- Benefit Activation і шухляда: замість «Page 1 of 2» номери сторінок і
  «1–10 of 12 uploads»; лічильник переїхав ліворуч → праворуч
- Export Management: коли все на одній сторінці, стрілок немає
- меню Rows per page відкривається вниз, а не вгору
- тости про збереження дашборда й налаштувань: праворуч → по центру; усі тости
  на Ant стоять 3 с замість 4 і мають кольорову заливку
- банер тест-режиму: заливка світліша (`#fef3c6` → `#fffbeb`), лінія
  `status.warning.border`, замість «Dismiss ✕» самий хрестик
- перемикачі в Invite / Manage: 36×20 → 44×22

### Перевірено
Наживо: кожен перемикач сторінок (уперед, остання сторінка, 10/20/50 рядків),
обидва перемикачі, тости зі store і з Ant, зникнення через 3 с, хрестик, банер.
27 знімків: змінились тільки тест-режим, Export Management і запрошення. Усі 34
сторінки документації відкриваються, консоль чиста, обидві збірки проходять.
Помилок типів 49, як і було.

## D185 — графіки на ролях, крапки замість підкреслень

**Хто:** Яна, 23 грудня. «створи ролі або підбери з існуючих», «має бути
крапка, а не підкреслення», про `surface.subtle` — «лишаємо звісно».

### Графіки
`CHART_COLORS` тепер `var(--chart-…)`, а не hex. Решту взято з існуючих ролей:

| Що | Роль |
|---|---|
| сітка | `chart.grid` |
| порожня частина кільця, доріжка смуг | `chart.rest` — **нова**, slate-100 |
| рамка підказки | `border.default` |
| підсвітка під курсором | `surface.hover` |
| середина точки на лінії, межі лійки | `surface.default` |
| текст підказки | `text.tertiary`, `text.primary` |
| SLA нижче 95 / нижче 85 | `status.warning.accent`, `status.error.accent` |

`chart.grid` був slate-200, але так малював один графік (Usage на сторінці
бенефіту), а решта п'ять місць малювали slate-100 від руки. Роль отримала
значення більшості: slate-200 → slate-100.

**Видима зміна одна:** сітка Usage на сторінці бенефіту світліша.

### Назви
Шістнадцять назв у `status`: `bg_hover` → `bg.hover`, `border_hover` →
`border.hover`, `action_hover` → `action.hover`, `action_active` →
`action.pressed` (D91: натискання завжди `pressed`). Назва не може бути й
значенням, і групою, тому стан спокою став `default`: `status.*.bg.default`,
`status.*.border.default`, `status.error.action.default`. Згенерована тема Ant
до й після однакова.

### `surface.subtle`
Лишається окремою роллю, хоч значення те саме, що в `surface.page` і
`surface.hover`. Питання з D170 закрите.

### Не чіпаємо
`ProductDetailView`, `AnalyticsPage` і статус `revoked` лишаються в коді без
змін (Яна: «поки лишаємо, але не будемо там нічого міняти»).

### Export Management
Перевірено з планом PRO і 22 записами. Записи створено самим експортом у
тестовому вікні браузера, код і дані не мінялись. Сторінки 1–10, 11–20, 21–22,
назад, пошук — працює. Файл завантажується з тостом **лише у збірці для
юзабіліті-тесту**: у прототипі кнопка активна, але клік нічого не робить, так
задумано в `handleDownload`.

Знайдено: картка «Export ready» у правому нижньому куті накриває перемикач
сторінок, доки її не закрити. Не виправлено, чекає на рішення.

### Лишилось сирим
Права межа меню, бічної панелі й бібліотеки віджетів — чорний 4%
(`effect.hairline` це тінь цілком, не колір). Тінь закріплених колонок в Export
Management — navy 18%. Ролей для них немає.

### Storybook
На сторінці Colours новий розділ Charts. Колонка з назвою токена ширша
(200 → 288px): довші назви з крапками накривали примітив.

## D186 — картка «Export ready» зникає на Export Management

**Хто:** Яна, 23 грудня («Так, прибирай»).

Картка веде на Export Management і накривала там перемикач сторінок. Тепер вона
закривається, щойно сторінку відкрито: своєю кнопкою чи через меню. Те саме з
«Preparing your export» — стан експорту видно в самому списку. На решті сторінок
картка стоїть, доки її не закрити. Закриває її сама сторінка
(`SettingsExportsTab`), тож збірка для юзабіліті-тесту поводиться так само.

## D187 — межі панелей і закріплені колонки

**Хто:** Яна, 23 грудня. Про межі — «зробимо їх border.default». Про тінь —
«там не має бути тіні, тільки дівайдер». Далі: «як зробив на Export Management,
так зроби і на інших таблицях, де є закріплені колонки».

### Межі
Права межа меню, бічної панелі й бібліотеки віджетів: чорний 4% →
`border.default`. `effect.hairline` лишився без жодного місця в продукті; сам
токен не видалено, чекає на рішення.

### Закріплені колонки
Чотири таблиці — Orders, Benefit Activation, Recent activity на сторінці
бенефіту, Export Management — тепер на одному `shared/pinnedColumn.ts`. До того
кожна мала свою копію.

| | Було | Стало |
|---|---|---|
| Export Management | тінь | дівайдер `border.default` |
| решта три | дівайдер із розривом на кожному рядку | суцільний, від шапки до низу |

Дівайдер видно, лише коли таблиця ширша за своє місце. Коли вміщається, він
прозорий. На Export Management колонка з кнопкою 60 → 69px (1 + 16 + 36 + 16,
D109), а назва файлу має 16px до лінії, тож обрізається трохи раніше.

Кільце фокуса на рядку раніше малювалось під закріпленою клітинкою. Тепер воно
над нею.

Ліву колонку закріплено тільки на Export Management, як і було.

## D188 — перша колонка закріплена, `effect.hairline` прибрано

**Хто:** Яна, 23 грудня. «Так, закріпи», «прибери».

### Перша колонка
Orders (номер замовлення), Benefit Activation (назва файлу) і Recent activity
(номер замовлення) тепер тримають першу колонку на місці, як Export Management.
Без неї прогорнутий рядок не мав імені.

Щоб текст не торкався дівайдера, перша колонка має 16px з обох боків, а
наступна — ще 16px зліва. Через це найменша ширина таблиць зросла: Orders
997 → 1014, Benefit Activation 1025 → 1041, Recent activity 789 → 805.

### `effect.hairline`
Видалено: після D187 його ніхто не використовував. Записи в D16, D92, D185 і
D187 лишаються як історія. На темі Ant це не позначилось.

## D189 — білий колір і тіні на токенах

**Хто:** Яна, 23 грудня. Про фон — «має бути surface.default». Про текст —
«давай додамо, або якщо є, то використай». Про тіні — «вибери наші підходящі».

- `bg-white` → `surface.default`, 41 місце, і кільце навколо корони PRO
- `text-white` → новий `text.inverse`, `base-white`, 5 місць. Підходящого не
  було: `surface.default` має те саме значення, але це фон, а не текст. Ним
  тепер живиться і `colorTextLightSolid` в Ant, тобто підпис на основній кнопці
- `shadow-lg` → `effect.shadow.overlay` (11), `shadow-md` → `raised` (2),
  `shadow-sm` → `subtle` (1). Значення збігались, тож вигляд той самий. Виняток —
  картка під час перетягування в дашборді: її тінь була 15% чорного, стала 10%

## D190 — меню й підказки на спільних компонентах

**Хто:** Яна, 23 грудня. «Переведи це все на наші компоненти, не ручні».

- `ActionMenu` (новий): акаунт у меню, дії в Team
- `Dropdown` від Ant: вибір проєктів. Меню лишається відкритим, поки ставиш
  галочки
- `DateRangeSelector`: період дашборда і період графіка на сторінці бенефіту.
  Другий мав власну копію — її прибрано
- `Tooltip` (новий): згорнуте меню і правила колонок у Upload User List

**Що змінилось на вигляд.** Меню стали такими, як усі інші меню від Ant: кут
8 → 12px, без бордера 1px, обраний рядок із фоном замість галочки. Іконки в діях
Team темніші, бо йдуть за кольором підпису. Іконка календаря на графіку бенефіту
тепер зліва, як на дашборді. Підказки мають стрілку.

**Меню без бордера, лише з тінню** — Яна, 23 грудня: «Так, без бордера».

## D191 — календар від Ant

**Хто:** Яна, 23 грудня. «Має бути антівський календар, але з нашими кольорами,
текстами, стилями».

`DatePicker` (новий) замість календаря браузера: фільтри дат в Orders і Recent
activity, період дашборда й графіка, модалка Share. `Input` більше не має типу
`date`.

Дата читається `7 Dec 2026`, тиждень починається з понеділка, як у Великій
Британії: решта дат у продукті у британському форматі. Обраний день —
`primary.default` із `text.inverse`. Назви днів тижня й дні сусіднього місяця —
`text.tertiary`: Ant малював їх сірим вимкненого, хоча вони живі.

**Зміна поведінки.** Фільтр дат застосовується, коли панель закривається
(Apply, Escape або клік поруч), а не після кожної дати. Інакше кнопка ширшала,
рядок фільтрів перебудовувався, і відкрита панель відривалась від кнопки.

Додано залежність `dayjs`: її вже використовує Ant, версія та сама.

## D192 — автоматична перевірка на токени

**Хто:** Яна, 23 грудня: «Так, роби». Це етап 5 міграції.

`npm run check` (`migration/check-tokens.mjs`) читає весь `src` менш ніж за
секунду й показує файл, рядок і що взяти натомість. Запускається сам перед
`npm run build` і `npm run build-storybook`: з помилкою збірка не починається.

**Що ловить**
- колір значенням, назвою або класом Tailwind; тінь і кут повз шкалу
- розмір тексту поза шкалою, шрифт на компоненті, товщину іконки
- токен, якого немає: одрук у `var(--…)` або в `<Token name>` нічого не малює
  і нічого не каже
- меню й вікна, намальовані руками; `<select>` і `type="date"`; компонент прямо
  від Ant, коли є наша обгортка; вимкнений стан прозорістю
- hex у `tokens.json`, що не збігається з примітивом, і тему, яку забули
  перегенерувати (`gen-theme.py --check`)

Коментарі не читає: рішення може цитувати hex, про який воно.

**Винятки** — у `migration/token-exemptions.json`, кожен із причиною. Нові:
Dev Docs (D154), чорне тло відео в `ProductDetailView` і `src/theme-check/`,
сторінка порівняння з етапу 1. Останній виняток Яна підтвердила 23 грудня:
«ок».

**Що перевірка знайшла одразу, і це виправлено**

| Де | Було | Стало |
|---|---|---|
| осі графіків, підписи воронки | 11px | 12px |
| значення в підказці графіка | 13/600 | 14/600 |
| відсоток у кільці бенефіту | 13/700 | 14/600 |
| прев'ю в бібліотеці віджетів | кут 14px | 12px |
| рядок віджета в списку | кут 10px | 8px |
| текст, якому не задали колір | майже чорний від shadcn | `text.primary` |

Розміри — за таблицею D94. Вона тоді пройшла повз: у графіках розмір записаний
числом у коді, а не класом.

**Чого не ловить:** відступи, і чи правильна *роль* обрана. `text.disabled` на
живому тексті для неї — токен, і цього досить. У `deploy.yml` її немає: той
файл збирає через `npx vite build`, тобто повз `npm run build`.

## D193 — таблиці на Ant

**Хто:** Яна, 23 грудня. Питання було, чи наші таблиці не суперечать антівським
і чи можна взяти їхні з нашими правилами й виглядом. Після проби на Orders:
«Так, переводь».

Це мало бути ще на етапі 3 (`component-map.md`, «All tables») і лишалось
незробленим: одинадцять таблиць були рядами з `div`, одна — `<table>` руками.
Тепер усі на `shared/Table.tsx`: Orders, Benefit Activation, Failed details у
панелі пакета, Recent activity, Swappable Entitlements, Team, Roles, API keys,
Export Management, Activity Summary і три таблиці на дашбордах.

**Правила ті самі** (D95, D99, D107–D113, D187, D188), але живуть в одному
місці. `pinnedColumn.ts` більше немає. Антівське вимкнено там, де воно інакше:
тінь біля закріплених колонок, риски між заголовками, власна пагінація.
Вільне місце Ant ділить пропорційно ширинам, у нас воно ділиться порівну, тож
ширини рахує `Table`.

**Що видно**

| Де | Було | Стало |
|---|---|---|
| шапка: Team, Roles, API keys, Exports | 43px | 49px, як в Orders |
| шапка в панелі пакета / на дашборді | 42 / 34,5px | 39px |
| рядок Team | 64px | 68px, як в Orders |
| колонки Team / API keys | — | лівіше до 4 / 13px: справа більше місця для кнопок |
| низ Orders, Activation, Recent activity | дві лінії поруч | одна |
| порожня таблиця | три різні висоти | одна, 117px |
| Team, Roles, API keys на вузькому вікні | стискались | прокручуються, перша й остання колонки закріплені |

Orders, Benefit Activation, Recent activity, Swappable, Roles і Exports: колонки
стоять там, де стояли, на 1440 і на 1180.

**Failed details — 14px.** Текст у цій таблиці був 12px, повз D113. Яна,
23 грудня: «Так, 14px». Іконка біля Valid і Failed теж 14. Ширини колонок
лишились: найдовші значення в прикладах вміщаються повністю.

Колонка Email у ній не закріплена, хоч таблиця й прокручується. Яна, 23 грудня:
«Лишити як є».

**Що змінилось у поведінці.** Це справжні таблиці, тож читач екрана називає
колонку й рядок. Enter на кнопці завантаження в рядку раніше відкривав панель
замість завантажити; тепер ні.

`npm run check` ловить `<table>` руками. Таблицю з `div` він не впізнає.

## D194 — прибирання коду: бібліотеки й типи

**Хто:** Яна, 23 грудня: «роби».

**Чотирнадцять бібліотек видалено**, жодна ніде не використовувалась: MUI
(дві), Emotion (дві), `@popperjs/core`, `date-fns`, `motion`, `react-dnd` з
`react-dnd-html5-backend`, `react-hook-form`, `react-popper`,
`react-responsive-masonry`, `react-router`, `react-slick`. Версії решти не
змінились. `node_modules`: 699 → 446 МБ.

**Помилок типів було 49, лишилась одна** — у `ProductDetailView`, який Яна
просила не чіпати.

- 38 у прикладах Storybook: `StoryObj<typeof meta>` вимагав `args` там, де
  приклад малює себе сам. Тепер `StoryObj<typeof Компонент>`
- 8 у Dev Docs: таблиці API-ключів передавали три дії, яких у неї немає
- `contentPadding` у темі: Ant цей токен читає, але у своїх типах не називає.
  Рядок лишився з поясненням, генерує його `gen-theme.py`
- графік Daily Active Users: лінії передавали `color`, а `SimpleLineChart`
  читає `stroke`. Колір ігнорувався, і лінія малювалась `chart.baseline`,
  slate-300

На екрані від цього нічого не змінилось: 27 знімків до й після.

**Видима зміна, окремо.** Лінія Daily Active Users тепер `chart.series.1`,
navy-950, як і було задумано в коді. `chart.baseline` — це те, з чим
порівнюють, а тут лінія одна й головна. Яна, 23 грудня: «Так, темно-синя».

## D195 — внутрішні назви розділів збігаються з меню

**Хто:** Яна, 23 грудня: «виправ внутрішні назви розділів». Нагадування стояло
з 24 листопада, коли в меню змінились підписи, а назви в коді — ні.

| Розділ | Було | Стало |
|---|---|---|
| Analytics | `dashboard`, `dashboard:<id>` | `analytics`, `analytics:<id>` |
| Dashboards (прихований) і конструктор | `analytics`, `analytics:new`, `analytics:edit:<id>` | `dashboards`, `dashboards:new`, `dashboards:edit:<id>` |

Змінено в `App.tsx`, `IconNav.tsx`, `TestScopeContext.tsx` (межі юзер-тесту),
`TestApp.tsx` і двох сторінках Dev Docs. Правило: назва в коді — слово з меню;
змінився підпис, змінюється й вона. На екрані нічого не змінилось.

**Tailwind поки лишається**, Яна, того ж дня: «Tailwind поки лишаємо». Він
відповідає за розкладку й відступи; кольори, розміри тексту й тіні — з токенів.

## D196 — Storybook опублікований поруч із прототипом

**Хто:** Яна, 23 грудня: «Так, опублікуй».

| Адреса | Що там |
|---|---|
| `/Dragonpass-Client-Portal/` | прототип, поточна версія |
| `/Dragonpass-Client-Portal/before/` | прототип до Ant, мітка `before-ant-design` |
| `/Dragonpass-Client-Portal/storybook/` | Storybook поточної версії |

Усі три збирає `.github/workflows/deploy.yml`, коли оновлюється `main`.
Storybook збирається через `npm run build-storybook`, тож спершу проходить
перевірка токенів: якщо вона падає, сайт не оновлюється. Node у публікації
піднято з 20 до 22, бо Storybook 11 вимагає щонайменше 22.12.

**Імен у Storybook немає.** Сторінка відкрита для всіх, тому з описів, історій
і приміток у `tokens.json` та `primitives.json` прибрано, хто саме вирішив;
дати й номери рішень лишились. Хто й чому записано тут, у `decisions.md`.

## D197 — згорнутий сайдбар показує сторінки групи

**Хто:** Яна, 23 грудня: «так, давай додамо в протип таку логіку теж». Прийшло
зі звірки з продуктом: там наведення на Settings у згорнутому сайдбарі
відкриває меню зі сторінками, а в прототипі була лише підказка з назвою.

| | Було | Стало |
|---|---|---|
| Наведення на Benefits чи Settings | підказка з назвою | меню сторінок праворуч від іконки |
| Наведення на Analytics чи Orders | підказка з назвою | так само |
| Клік по іконці групи, Enter | сайдбар розгортається з відкритою групою | так само |

Меню — `Dropdown` від Ant з тими самими стилями, що й решта (D190): рядок 36px,
кут 12px, без обведення. Сторінка, на якій ти зараз, має `surface.selected`.
Іконок у ньому немає, як і в розгорнутому сайдбарі; у продукті вони є.
Після вибору сторінки сайдбар лишається згорнутим.

## D198 — номер замовлення в довгому форматі продукту

**Хто:** Яна, 23 грудня: «для номеру замовлення давай теж візьмемо довгий
формат, бо у нас зараз короткий». Зразок — її знімок колонки Order ID.

| | Було | Стало |
|---|---|---|
| Orders | `BK-FL-001` | `SL20240310BHKRW3T` |
| Benefits Usage, Recent activity | `ORD-2026-0047` | `SL20261223BHKRW3T` |

Будова: `SL`, день замовлення, сім знаків. Дата в номері збігається з датою
замовлення в рядку. Самі номери вигадані, справжніх у прототипі немає.

**Колонка ширша:** 179px замість 117 в Orders і 144 в Recent activity. Це
найдовший номер, 146, плюс відступи й лінія (D109). Номер стоїть одним рядком
за будь-якої ширини вікна. На 1440px Orders далі вміщається без прокрутки; на
1280px таблиця тепер гортається вбік, перша колонка лишається на місці.

## D199 — легенди графіків в одному стилі, у пончика вона поруч із кільцем

**Хто:** Яна, 23 грудня: «помітила, що у нас різний колір тексту легенд» і «в
пончику легенда занадто далеко від крафіку».

Правило «лейбли нейтральні, кольорова тільки крапка» (D136) стояло в
`LEGEND_STYLE`, а пончик і воронка малюють легенду самі, тож воно їх не дістало.

| | Було | Стало |
|---|---|---|
| Підпис у пончику | `text.primary` | `caption`, 12px `text.tertiary`, як у решти |
| Крапка в пончику й воронці | 10px | 8px, як у решти |
| Пончик у картці | кільце посеред вільного місця, легенда біля правого краю | кільце й легенда поруч, 32px між ними, разом по центру |

Відсотки у воронці лишились `strong`: це значення, а не підпис.

---

## D200 — у Dev Docs лишається Paid & Free, і вона показує живий прототип

**Хто:** Яна, 23 грудня: «думаю, варто приховати всі таби там, крім Paid & Free,
а цю табу оновити згідно із останніми змінами».

**Сховано, не видалено:** Benefits, API Keys, Environment, Dashboard Builder. У
`docTabs` вони мають `hidden: true`; прибрати цей рядок — і вкладка повернеться.

**Paid & Free переписано з копій на компоненти продукту.** Раніше кадри
малювали кнопки, вікна й таблиці вручну, тому відстали від прототипу після
переходу на Ant. Тепер:

- кадри зі сторінками (Analytics, Plan, сторінка бенефіту) — це сам прототип у
  потрібному стані тарифу. Корона відкриває справжній paywall, тріал
  запускається, корони зникають;
- решта складена зі спільних компонентів, вікна мають розміри, зняті з
  живого paywall (480, кут 12, хрестик 36);
- дати всюди ті самі, що в прототипі: 7 December – 7 March, 14 November;
- у видимому тексті немає імен людей і номерів рішень, бо прототип публічний.

**38 кадрів, було 37.** Доданий один: Usage alerts на сторінці бенефіту. Порядок
тепер каже, що де: спершу те, що є в прототипі, далі «Designed, not in the
prototype» (місця в команді, попередження до завершення, банер підписки), далі
«Next release» (Usage alerts у вікні).

**Перевірка токенів тепер бачить і Dev Docs.** Виняток D154 був на всю папку, а
лишився на чотирьох схованих файлах.

**Помічено в прототипі:** дві вади виправлено в D201. Одна лишилась відкрита:
paywall каже, що файли доступні 30 днів, порожній Export Management — сім.

Код кадрів: `src/app/components/docs/flows/paid/`.

---

## D201 — мітка біля «Usage alerts» зникає з тарифом, індикатор стоїть поруч із текстом

**Хто:** Яна, 23 грудня: «Виправ обидва».

| | Було | Стало |
|---|---|---|
| PRO біля «Usage alerts» | завжди | як на решті платних елементів: є у Free і після завершення, немає під час тріалу й підписки |
| «Starting your trial…» | індикатор над текстом, намальований окремо | ліворуч від тексту, через `loading` самої кнопки |

Ant робить кнопку з `loading` напівпрозорою. Тут це знято: вимкнений стан іде
токеном, а не прозорістю (D169).

---

## D202 — правки після рев'ю передачі

**Хто:** Яна, 24 грудня: «Виправ усе». Кожне зауваження рев'ю спершу
перевірене власним заміром.

**Прототип**

| | Було | Стало |
|---|---|---|
| Фокус із клавіатури | не видно в бічному меню, вкладках, меню акаунта, Production / Test, Dev Docs | той самий темно-синій контур 2px, що в кнопок і карток. Правило одне, у `theme.css` |
| Edit і видалення в ролях | прозорі, навіть коли на них фокус | з'являються на фокусі |
| Колір тренду | зелений угору, червоний униз | зелений, коли зміна добра. П'ять показників, де менше означає краще: Response Time, Program Cost, Refund Rate, Churn Rate, CAC |
| Картка показника | кнопка всередині кнопки | дві кнопки поруч |
| Іконки 13px | в 11 файлах | 14px, крім `ProductDetailView`, якого не чіпаємо. Менші лишились тільки позначки: стрілки 12, корона 10–11 |
| «Not available for this channel» | `text.disabled`, контраст 2.63 | `text.tertiary`, 4.76 |
| Заголовок сторінок Settings | `h2`, на всіх восьми | `h1`, вигляд той самий |
| Стрілки пагінації | без назви | «Previous page», «Next page» |

`npm run check` тепер ловить ще висоту числом (`h-[40px]`) і будь-який колір,
записаний словом.

**Документ про токени.** Невживаних змінних 33, а не 38: перший підрахунок не
бачив скриптів. Різниці кольорів перераховані за dE2000. Додано, що продукт на
Ant 5, а прототип на 6. Розділ про помаранчевий переписаний: він у продукті живий.

**Звіт.** Рядки 3.7–3.9, 4.8, 8.2, 8.3, 9.1, 25.7, 42.4. Три рядки про меню
стали M замість S і перейшли з теми в компонент, тому змін у темі 31, а не 34.

**Не змінено.** Бірюзовий акцент: контраст на білому 1.86, але це рішення про
бренд.
