# The primitives, the real product, and what they do to the style set

New input from Yana, 9 Dec 2026:

1. Every colour token is built from the supplied primitive palette
   (`primitives.json`). Nothing outside it is invented — a colour that is needed
   and missing is raised as a question, never made up.
2. The token **names and structure** come from the real product at
   `client-portal-uat.dragonpass.com`. Its hex values are not automatically binding.
3. The prototype should sit reasonably close to the product in style, knowing the
   product has plenty done wrong. Everything is agreed, not assumed.

This file records what the primitives and the product actually say, and what that
does to `archive/first-proposal.md`.

---

## 1. The primitives

Eight scales, eleven steps each, in `primitives.json`.

Navy · Slate · Teal · Green · **Amber** · Red · Blue · Violet

*Revised 9 Dec 2026: Yellow replaced by Amber, see decisions.md D8.*

**Cross-check on the transcription:** Slate, Teal, Green, Amber, Red, Blue and
Violet are Tailwind v4's own scales, value for value. Navy is custom, built so
that `navy-950` is the brand navy `#0a2333`. That the seven match a published
palette exactly is good evidence the values were read off the image correctly.

**Not in the palette:** no gray, no emerald, no indigo, no rose, no orange, and —
since the Amber swap — no yellow.

## 2. Checking the prototype against them

Every one of the 68 colours in the prototype was matched to its nearest primitive
by CIE ΔE, not by eye. ΔE below ~2.3 is the threshold at which a difference stops
being visible side by side.

| | Count |
|---|---|
| Exactly a primitive | **20** |
| Within ΔE 2.3 — indistinguishable | **10** |
| No primitive, visibly different | **38** |

### This reverses the fold direction in `archive/first-proposal.md`

The prototype is carrying **two grey systems at once**: Tailwind v4's *slate* and
Tailwind v3's *gray*. The primitives are slate. `archive/first-proposal.md` proposed keeping
the gray values and folding slate into them — the wrong way round.

| Prototype grey | Uses | Family | In the primitives? |
|---|---|---|---|
| `#6a7282` | 337 | gray-500 | **no** — nearest `slate-500` `#62748e`, ΔE 6.6 |
| `#e5e7eb` | 235 | gray-200 | **no** — nearest `slate-200` `#e2e8f0`, ΔE 2.5 |
| `#9ca3af` | 93 | gray-400 | **no** — nearest `slate-400` `#90a1b9`, ΔE 7.4 |
| `#f9fafb` | 118 | gray-50 | near `slate-50` `#f8fafc`, ΔE 0.6 — invisible |
| `#f3f4f6` | 23 | gray-100 | near `slate-100` `#f1f5f9`, ΔE 1.5 — invisible |
| `#62748e` | 81 | **slate-500** | **yes, exactly** |
| `#e2e8f0` | 25 | **slate-200** | **yes, exactly** |
| `#f1f5f9` | 23 | **slate-100** | **yes, exactly** |
| `#cad5e2` | 8 | **slate-300** | **yes, exactly** |
| `#45556c` | 85 | **slate-600** | **yes, exactly** |

So `#62748e` — the grey `archive/first-proposal.md` proposed folding *away* — is the primitive,
and `#6a7282` — the one it proposed keeping, on 337 uses — is the stray.

The same pattern runs through the other families: `#1447e6`, `#008236`, `#bedbff`,
`#eff6ff`, `#dbeafe`, `#ede9fe`, `#dcfce7`, `#f0fdf4`, `#fef2f2`, `#ccfbf1`,
`#1d293d`, `#90a1b9`, `#f8fafc` are all exact primitives; `#dc2626`, `#166534`,
`#92400e`, `#d97706`, `#991b1b`, `#5b21b6`, `#34d399` are all v3 values with no
primitive.

**`archive/first-proposal.md` section 2 is therefore wrong in its direction and is rewritten
once the questions below are answered.** Its structure — one value per role,
every code value mapped, screens named — stands.

### Colours the prototype needs that the palette does not have

These cannot be resolved by picking a primitive. They need a decision or a new
scale from Yana.

| Prototype colour | Uses | Role | Nearest primitive | ΔE |
|---|---|---|---|---|
| `#34d399` | 7 | **brand accent** | `green-300` `#7bf1a8` | 14.3 |
| `#a7f3d0`, `#6ee7b7`, `#065f46` | 3 | chart series (emerald) | green family | 5–13 |
| `#104e64` | 1 | chart series (deep teal) | `navy-700` `#0e5475` | 7.5 |
| `#dc2626` | 40 | error solid | `red-700` `#c10007` | 9.5 |
| `#f59e0b`, `#d97706`, `#92400e`, `#fef3c7` | 51 | the warning/amber family | yellow family | 6–13 |
| `#5b21b6` | 9 | PRO text | `violet-800` `#5d0ec0` | 10.6 |
| `#152c3c` | 21 | primary hover | `navy-900` `#0b293b` | 2.5 |
| `#8200db` | 1 | a purple in `data.ts` | `violet-700` | 8.4 |

The palette has **no amber**, and the prototype's whole warning family is amber.
It has **no emerald**, and the brand accent is emerald.

---

## 3. The real product's token system

> **A deeper read of the product already exists in this folder**, done earlier in
> the migration and not superseded by anything here:
> [`uat-colour-inventory.md`](uat-colour-inventory.md) crawled the whole shipped
> build — 42 JavaScript chunks and 9 stylesheets, 570 distinct colour values —
> rather than the one page I read below;
> [`uat-colour-mapping.md`](uat-colour-mapping.md) maps all 309 app-authored
> values onto an Ant token set, and `antd-theme.proposed.ts` is that set as a
> `ThemeConfig`. Those target **the product on Ant 5**. This section is the
> prototype's side of the same question and takes only the token *names*.
>
> The two agree where they overlap, which is worth noting because they were
> arrived at separately: the inventory also found two grey ramps running side by
> side — the cool `--color-gray-*` and Tailwind's neutral one — and flagged the
> Benefits module as built on the neutral ramp, so the hue shift lands there.

Read from the stylesheets the login page loads — no account needed, nothing was
signed into. The full capture is in `product-tokens.json`; the far larger raw
extraction behind the inventory is in `uat-colour-inventory.json`.

The product is on Ant Design (`ant-btn`, `ant-card`, `ant-form`, `ant-select`,
`ant-input`, `ant-row`, `ant-col`, `ant-app`).

### The naming to adopt

```
--color-gray-{50…900}            primitives, by scale and step
--color-{blue,green,red,teal,orange,yellow}-{50,100,…}

--color-text-{heading,body,secondary,muted,light,dark}
--color-bg-{page,subtle,white}
--color-primary-{dark,darker}

--color-{success,warning,error,info,featured}-{bg,border,text}
--color-{orange,purple,teal}-accent

--border-color{,-light,-dark}  --border-width{,-thick}
--radius-{xs,sm,md,lg,xl,full}
--space-{0,0-5,1,2,3,4,5,6,8,10,12,16}
--font-{family,size,weight}-*   --line-height-{tight,normal,relaxed}
--shadow-{sm,md,lg}
--{btn,input,card,table,tab,badge,dropdown,modal,sidebar}-*
--transition-{fast,normal,slow}  --z-{dropdown,sticky,modal-backdrop,modal,tooltip}
```

Three layers, cleanly separated: primitives → semantic roles → component tokens.
This is a good structure and worth adopting as it stands.

### The product's grey scale confirms the primitives

`--color-gray-50…700` and `900` hold exactly the slate values. So the product has
already made the call the prototype never did.

The exception: `--color-gray-800: #1f2937` is v3 gray sitting in the middle of a
slate scale. One of the product's own slips.

### Where the product and the prototype disagree

Measured on the product, counted in the prototype.

| | Product (declared) | Product (measured) | Prototype |
|---|---|---|---|
| Body text | 14px | **14px** | 13px |
| Caption | 12px | — | 11px |
| Heading 1 | 32px | 24px on the login heading | 22px |
| Button height | 40px | **36px** | 36px |
| Input height | 40px | **44px** | 36px |
| Control radius | 8px | **8px** | 8px |
| Card radius | 14px | **8px** | 12px |
| Card padding | 24px | — | 20px |
| Card shadow | `shadow-sm` | **none** | none |
| Table cell padding | 24 × 16 | — | 16 × 14 |
| Tab font | 14px | — | 13px |
| Badge padding | 10 × 4 | — | 8 × 2 |
| Page background | `#f8fafc` | — | `#f9fafb` |
| Default border | `#e2e8f0` | — | `#e5e7eb` |
| Input border | `#cad5e2` | **#cad5e2** | `#e5e7eb` |
| Error text | `#c70036` | — | `#dc2626` |
| Success text | `#007a55` | — | `#166534` |
| Warning text | `#a16207` | — | `#92400e` |
| Info text | `#1447e6` | — | `#1e40af` |

### The product's token file does not drive the product

This matters more than any single value. `--btn-height: 40px` is declared and the
button renders at 36. `--input-height: 40px` is declared and the input renders at
44. `--card-radius: 14px` is declared and the card renders at 8. The Ant
components are not reading those custom properties; Ant's own theme is.

So the product's component tokens describe an intention, not its behaviour. Taking
their **names** is sound. Taking their **values** as a description of how the
product looks is not — the measured column is the product.

### The product mixes v3 and v4 too

`--color-gray-800: #1f2937` (v3) · `--color-green-700: #15803d` (v3) beside
`--color-green-success: #008236` (v4) · `--color-red-600: #dc2626`,
`--color-red-700: #b91c1c` (v3) · `--color-blue-700: #1d4ed8` (v3) beside
`--color-info-text: #1447e6` (v4) · the warning trio mixes yellow-100 v3,
amber-200 v3 and yellow-700 v3.

The same drift as the prototype, in the same direction. Adopting the names while
taking values from the primitives would fix it in both.

---

## 4. Questions

Ordered by how much rides on them.

**Q1 — ANSWERED 9 Dec 2026, see decisions.md D6: 14px body, 12px caption,
controls no shorter than 40px, button and field always equal.** Original question: The product's text is a step larger
than the prototype's throughout: 14px body against 13px, 12px caption against
11px. This governs every screen, every table row, how much fits above the fold.
Measured, the product is not even consistent with itself — buttons 36px, inputs
44px. Options: keep the prototype's scale and take only the product's names;
adopt the product's scale and accept that every screen gets looser; or a
middle set we agree. **Nothing else can be decided before this one.**

**Q2 — Confirm the grey direction.** The prototype's gray family goes to the
slate primitives: `#6a7282`→`#62748e` (337 uses), `#e5e7eb`→`#e2e8f0` (235),
`#9ca3af`→`#90a1b9` (93), `#f9fafb`→`#f8fafc` (118, invisible),
`#f3f4f6`→`#f1f5f9` (23, invisible). That is roughly 800 uses, and the two big
ones are visible: the greys get cooler and bluer. The product already made this
call. Confirm?

**Q3 — The brand accent `#34d399` has no primitive and no product token.** It is
an emerald; the palette has Teal and Green but nothing at that lightness.

*Where it actually appears, checked 9 Dec 2026.* **In the prototype, 7 places with
real roles:** the online dot on the avatar in the rail (`IconNav.tsx:193`), the
drop-zone border while dragging a widget (`DashboardCanvas.tsx:869`, with
`#d1fae5` as its fill), the success icon in toasts (`Toasts.tsx:16`), the big
percentage on a chart (`ChartVisualizations.tsx:213`), benefit status
(`benefitStatus.ts:39`), the `teal` chart series (`ChartPrimitives.tsx:10`), and
`--brand-accent` in the dead `theme.css`.

**In the product: twice, in `analytics-Cd1qn51J.css`, untokenised.** So it is in
the shipped build but as a raw literal, not a token — the same drift as everywhere
else, not a deliberate brand colour. The rest of the prototype's emerald family
(`#a7f3d0`, `#6ee7b7`, `#065f46`, `#104e64`) does not appear in the product at
all; it is confined to `CHART_COLORS`. The product
offers `--color-teal-accent #007595` and `--color-green-success #008236`, both far
darker. Add an emerald scale, pick a primitive, or keep `#34d399` as a named
brand exception?

**Q4 — ANSWERED 9 Dec 2026: Yellow swapped for Amber in the palette, see
decisions.md D8.** The cost is the PENDING / LOW badge family, genuinely yellow,
which reads warmer. Original question:

*Prototype or UAT? Both, checked 9 Dec 2026.* Amber is in the shipped product as
well: `#f59e0b` in `HomePage` and `analytics` (both CSS and JS), `#fffbeb`,
`#92400e` and `#d97706` in `analytics`, `#fef3c7` and `#b45309` in `HomePage`.
All of those are untokenised literals — **except `#fde68a`, which is a real token:
`--color-warning-border`.**

So the product's own warning trio is itself mixed: `--color-warning-bg` `#fef9c3`
and `--color-warning-text` `#a16207` are yellow, while `--color-warning-border`
`#fde68a` is amber. The prototype did not invent this; it inherited it. Whichever
way it is settled, it wants settling in both places. Add an Amber scale,
or move warnings onto Yellow and accept the shift?

**Q5 — DEFERRED by Yana: to be settled later; `#dc2626` stands meanwhile.** The prototype uses `#dc2626` (40 uses). The product
declares both `--color-red-600: #dc2626` as a primitive and
`--color-error-text: #c70036` as the semantic role — and `#c70036` is a rose, not
a red. Neither is in the palette; `red-700` is `#c10007`.

**Q6 — Which success green?** Prototype CONFIRMED badge is `#dcfce7`/`#166534`.
The product has `--color-success-*` as emerald (`#ecfdf5`/`#a4f4cf`/`#007a55`) and
separately `--color-green-success: #008236`, which *is* `green-700` in the palette.

**Q7 — PRO violet. Yana: design-stage only, not in development, so free to
change.** Still needs a value from the palette. `#5b21b6` is v3 violet-800; the palette's `violet-800` is
`#5d0ec0`, much more saturated. The product's `--color-purple-accent` is `#8200db`
— which is also not in the palette, and is the stray purple I flagged in
`data.ts`. So that one is answered: it is a product token, not a mistake. But
which violet is the PRO mark?

**Q8 — Chart palette.** `CHART_COLORS` is emerald and deep teal: `#34d399`,
`#a7f3d0`, `#6ee7b7`, `#065f46`, `#104e64`. None are primitives. Build a chart
series set from Teal + Navy + Green, or keep the existing one as an agreed
exception?

**Q9 — Do we copy the product's component tokens as values or as names only?**
Given they do not drive the product, I would take the names and the three-layer
structure, and set the values from what we agree in Q1. Confirm.

**Q10 — Is `antd-theme.proposed.ts` in scope, or reference?** It was written for
**the product** on Ant 5, to replace the empty `token: {}` its `BaseThemeProvider`
passes to `ConfigProvider`. Our migration is the **prototype** on Ant 6. Most of
it transfers, but it is a proposal for the developers' codebase, not ours. Is it
something you are taking to them, or does it stay here as reference?

**Q11 — Where does `--color-featured-*` apply?** It is indigo
(`#eef2ff`/`#e0e7ff`/`#432dd7`) and the prototype has no equivalent. Is it the
product's version of the PRO mark, or something else?
