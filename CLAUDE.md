# Dragonpass Client Portal — Project Guidelines

## Stack
- React + Vite + TypeScript
- Tailwind CSS v4 (utility-first, inline classes — no CSS modules)
- Ant Design 6, themed through `ConfigProvider` (`src/app/theme/`); shadcn is gone
- Phosphor Icons (`@phosphor-icons/react`) for all icons
- State management: custom context/reducer in `src/app/store.tsx`
- No router — navigation is state-based via `activeView` in `App.tsx`

---

## Navigation Pattern
- `App.tsx` owns `activeView: string` state
- `IconNav` receives `activeView` + `onNavigate` props and highlights the active item
- Each top-level view is a full-page component (e.g. `OrderManagementPage`, `DashboardBuilder`)
- To add a new view: add a branch in `App.tsx` and wire the nav id in `IconNav`.
  **The id is the label's own word** (D195): Analytics is `analytics`, the
  dashboard builder is `dashboards`. A renamed label renames its id
- Dashboards live as tabs on Analytics, not as their own nav item: the five
  system dashboards are permanent tabs, then a divider, then the saved custom
  ones, then a `+`. The `+` goes to `dashboards:new`, which opens the builder on
  a fresh dashboard; saving returns to `analytics:<id>` so the new tab is the
  one on screen, and closing or discarding returns to `analytics`
- The strip is `Tabs` from `src/app/components/shared/Tabs.tsx`, not markup in
  `App.tsx` (D126). It forwards its ref to the **wrapper**, and the divider is
  drawn only when there is a tab after it.
- The tab strip scrolls sideways; the `+` sits outside it, pinned past its end,
  so adding a dashboard never depends on how many there already are. The strip
  is the flex item that shrinks (`min-w-0 overflow-x-auto no-scrollbar`) and the
  `+` is `shrink-0`, so with few tabs the `+` still sits right after the last one
  rather than against the far edge. The underline is on the wrapper around both,
  so it runs the full width as one line. Switching to a tab that is scrolled out
  of sight — a dashboard just saved, the builder closing — scrolls it back into
  view. That effect's ref goes on the **wrapper**, never on `TabsList`: the
  shadcn component is a plain function and drops a ref, silently, leaving the
  effect dead
- Save is disabled until the dashboard has at least one widget — an empty one
  would otherwise reach the tabs with nothing to show. `SAVE_DASHBOARD` and
  `SAVE_COMPLETE` both refuse an empty dashboard as well, so no path can save one
- Closing the builder asks about unsaved changes only when there is something to
  save. An empty dashboard closes straight away, rolling back exactly as Discard
  does: one that was never saved is dropped, and an existing one whose widgets
  were all removed comes back as it was. The save-or-discard dialog would
  otherwise offer a Save that cannot happen
- Anything that acts on one dashboard sits **below** the tab strip, never in the
  page header: above the tabs is page scope, below is the open tab's. The page
  header carries the title and description alone
- Below the tabs is one row: the open dashboard's **name** on the left as a
  section heading, and on the right the grain toggle, the date range, a divider
  and four icon buttons — Share, Export, Edit, Delete — in `DashboardActions`.
  Share and Export are paid and each carries its own corner crown; Edit and
  Delete are free and carry nothing, which is why a single mark on one shared
  control (the `⋮` menu this replaced, Yasin 10 Dec) would have been a lie.
  Delete is an `IconButton variant="destructiveOutlined"` — the **neutral
  border every square in the row wears, with the red in the glyph alone**
  (Yana, 15 Dec). The border is the shape the row shares; the glyph is what
  this one does. The crown is `IconButton`'s `mark` prop, which draws it inside
  the button (D178)
- All four are `IconButton` — the same bordered square as the builder's Close —
  so the whole row reads as one family of controls. The divider is the tab strip's own 1px: past it the controls act
  rather than filter
- Share and Export are on every dashboard; Edit and Delete appear only on a
  custom one, since the system five are permanent. Edit goes to
  `dashboards:edit:<id>`, which opens that dashboard in the builder, and
  Delete's glyph is `status.error.action.default` red-700 — the destructive control's red, out of
  the theme
- **The range and the grain belong to the dashboard, not to the page.** Each one
  keeps its own, in `state.dateRanges` / `state.grains` keyed by dashboard id,
  so filtering one tab leaves the others as they were. `SET_FILTER_SCOPE` names
  the dashboard the controls are currently editing and swaps `state.dateRange`
  and `state.grain` to that one's; every widget still reads those two. Analytics
  scopes them to the open tab, the builder to the dashboard open in it
- **The grain is the user's choice, never the range's.** Any range can be read
  Daily, Weekly or Monthly, and it is Daily until they say otherwise — 90 days
  of daily points is a legitimate thing to ask for. The selected segment takes
  the nav active surface — `surface.selected` and `text.primary`, at `control`
  14/500 like the other two (D120).
  `timeSeries.ts` buckets from the period and the grain, scaling flow metrics
  by the days each bucket really covers, so a part-week or part-month at either
  end reads lower rather than being rounded up to a whole one. The activity table pages once it passes ten
  rows, whatever the combination
- Closing the builder returns to the tab that was being edited; a discarded new
  dashboard has no tab, so that case lands on the first one
- The standalone Dashboards module (view `dashboards`) is still in the code but
  `hidden` in `IconNav` — it is scope for a later release, so nothing should
  leave the user sitting on it

---

## The check (D192)

`npm run check` fails on a value written past its token, and `npm run build`
runs it first. Run it after any change to the interface. It reads code and not
comments, takes the type scale and the token names from `tokens.json`, and says
what to write instead. **An exception goes in `migration/token-exemptions.json`
with who decided it**, never in the script, and never to silence a value that
has no role yet. It cannot tell whether the *role* is the right one: that is
still on whoever writes it.

---

## Design System

The theme has its own pages in Storybook, under **Foundations** — Colours,
Typography, Icons, Spacing, Radius, Shadows and effects (D87). They read
`migration/tokens.json` and `migration/primitives.json` at render time, the same
files `gen-theme.py` builds the Ant theme from, so a value shown there is the
value the product draws. Look there before writing one down from here.

**A story and a docs page name tokens too** (D184). A story writes
`var(--token)`, never a hex. An `.mdx` page writes `<Token name="…" />` from
`foundations/Token`, which looks the primitive and the hex up in `tokens.json`
— so a page cannot say a value the product does not draw. An unknown name
throws.

### Font
Cabin, and nothing else. It is set once on `html` from `--font-sans`, which
`gen-theme.py` writes from the same constant it gives Ant's theme (D82), so
every component inherits it. **Never write `font-['Cabin',sans-serif]` on a
component** — all 647 of those were swept out in D83, and a new one would be
the only place the typeface is said twice.

### How a token is named (D91)

- **A token names its role, never its value.** `surface.default`, not
  `surface.white`: the day a surface stops being white, a token called `white`
  is either wrong or has to be renamed everywhere at once
- **A dot is the only separator, and it means nesting.** An underscore never
  appears in a token name. Where a token has parts, they are nested the way
  `status.success.bg.default` and `badge.confirmed.bg` already are — so
  `commercial.pro.bg`, not `commercial.pro_bg`
- **The resting state is `default`**, matching Default / Hover / Pressed in the
  component docs — `primary.default`, not `primary.base`
- **A press is `pressed`, everywhere.** `primary.pressed`,
  `interactive.pressed`, `surface.pressed`, `border.pressed` — one word, the
  same word the component docs use. There is no `active` and no `press`
- **A part that has states has a `default` too** (D185): `status.error.action.default`,
  `.hover`, `.pressed`, and the same for `status.<tone>.bg` and `.border`. There
  is no bare `status.error.action` to write

### Color Tokens
**A row names a token. The value is there to recognise it by, never to write**
(D168) — six different roles share `#f1f5f9`, so a hex in a rule says nothing
about which one is meant.

| Role | Token | Value |
|---|---|---|
| Primary / dark navy | `text.primary` | `#0a2333` (navy-950) |
| Secondary text | `text.secondary` | `#314158` (slate-700) |
| Tertiary text, and a field's placeholder | `text.tertiary` | `#62748e` (slate-500) |
| Disabled control's label | `text.disabled` | `#90a1b9` (slate-400) |
| Text and a glyph on a dark fill | `text.inverse` | `#ffffff` |
| A value that is not there (`—`) | `text.tertiary` | `#62748e` — it is read, so it is text, not a switched-off control (D116, value corrected D167) |
| Border static (cards, rows, dividers, top bars) | `border.default` | `#e2e8f0` (slate-200) |
| Border interactive (fields, selects, outline buttons) | `border.interactive` | `#cad5e2` (slate-300) |
| Border under the cursor | `border.hover` | `#0e5475` (navy-700) |
| Border under a finger, and keyboard focus | `border.pressed` | `#0a2333` (navy-950) |
| Page background | `surface.page` | `#f8fafc` (slate-50) |
| Row / menu / card hover | `surface.hover` | `#f8fafc` (slate-50) |
| Disabled control fill | `surface.disabled` | `#f1f5f9` (slate-100) |
| Surface / card | `surface.default` | `#ffffff` |
| Nav active surface, and any chosen thing | `surface.selected` | `#f1f5f9` (slate-100) |
| Nav hover surface | `surface.hover` | `#f8fafc` (slate-50) |
| A press | `surface.pressed` | `#f1f5f9` (slate-100) |
| Icon tile fill (`IconBox`) | `surface.tile` | `#f1f5f9` (slate-100) |
| Nav divider | `border.interactive` | `#cad5e2` (slate-300) |
| Brand accent | `brand.accent` | `#00d5be` (teal-400) |
| Error text / a thing that went wrong | `status.error.text` | `#9f0712` (red-800) |
| Destructive control | `status.error.action.default` | `#c10007` (red-700) |
| Lightest success fill (panel, strip) | `status.success.panel` | `#f0fdf4` (green-50) |
| Lightest warning fill (panel, strip) | `status.warning.panel` | `#fffbeb` (amber-50) |
| Solid amber on a graphic, not in text | `status.warning.accent` | `#fd9a00` (amber-500) |
| Solid green on a graphic, not in text | `status.success.accent` | `#00c951` (green-500) |
| PRO / paid mark | `commercial.pro.bg` + `commercial.pro.text` | `#ede9fe` bg, `#5d0ec0` text |

**A chart takes `CHART_COLORS`, and those are the `chart` tokens** (D185):
`series.1…5`, `baseline` (the line a series is measured against), `rest`
slate-100 (what is left of a whole: a quota ring, the track behind a bar),
`axis`, and `grid` slate-100. An SVG `fill` or `stroke` takes `var(--token)` as
it is, so there is never a reason for a hex in one.

**Icons have their own three ranks**, matching the text ones: `icon.primary`
`#314158`, `icon.secondary` `#62748e`, `icon.disabled` `#90a1b9`. There is no
`icon.strong` (D116). **`icon.disabled` is only ever a switched-off control**
(D167): at 2.63:1 it clears no contrast floor, so the quietest a live glyph
goes is `icon.secondary`. An inactive nav icon is `icon.primary` — the same
step as the text beside it.

`IconBox` is a 40px square, `rounded-lg`, `surface.tile` fill with a 1px
`border.default` outline and one 18px glyph, and it takes `icon={Glyph}` rather
than children so a usage cannot redraw it (D122). The glyph is `icon.primary`,
or `icon.disabled` when the thing the tile marks is switched off (D177).

### Commercial Marks
The PRO badge is **one violet, everywhere** — gated controls, Settings → Plan,
the trial banner. Violet is reserved for it: every other hue in the badge
vocabulary already names a record's status, so a commercial mark borrowing one
would read as a state of the data rather than a fact about the account. Never
add a second PRO treatment for emphasis.

The badge carries a **crown**, and comes in exactly two forms (Yasin, 10 Dec):
`PaidMark`, crown then the word, wherever there is room for a label; and
`PaidCornerMark`, the crown alone in a 17px circle, in the top-right corner of
an icon-only control and *inside* its button so the mark is part of what the
click hits. ADD-ON keeps the word alone — it is a separate tier, not a louder
PRO, and a second crown would make the two hard to tell apart at 10px.

**There is no lock, in any state.** The crown is the tier's mark, not the
state's, so an expired tenant wears the same badge a never-entitled one does and
the paywall's words carry the difference. `markFor` returns `'badge' | 'none'`
and nothing else.

Built in `src/app/components/shared/PaidMark.tsx` — `PaidControl` wraps a gated
control and places the badge. There is deliberately no `disabled` prop: a paid
entry is annotated, never switched off, and the click opens the paywall.

A control with **no label** for a pill to sit beside — a switch — puts the mark
on its **section heading** instead, and the control itself goes through
`runPaid` (D101). Usage alerts are the case: one `PaidMark` on the heading,
four toggles each calling `runPaid('alerts', …)`. Never a crown per switch —
four marks in one card read as four separate paid things.

### Paid-flow modal headers
The PRO badge goes **after the title, where the modal says PRO is needed** —
every paywall variant (the offer, the confirming step, both expired bodies, the
seat paywall), because each is telling the tenant the same thing. It is the same
`PaidMark` the control wore, carried into the modal that control opened.

Two modals carry none. The **failed** trial start keeps its red `AlertCircle`
inline with the title and nothing else: it is about a trial that did not start,
not about the tier. The **pre-expiry popup** carries no mark and no header
glyph — it is telling the tenant a date, not that they need PRO, and its Stops
list already crowns the lines that are paid.

No modal in this flow carries a tinted header glyph; Share and Export options
carry nothing at all.

### Status Badges
| Tone | Background | Text |
|---|---|---|
| `success` — CONFIRMED, ENTITLEMENT | `badge.success.bg` `#dcfce7` | `badge.success.text` `#016630` |
| `warning` — PENDING | `badge.warning.bg` `#fef3c6` | `badge.warning.text` `#973c00` |
| `error` — CANCELLED | `badge.error.bg` `#ffe2e2` | `badge.error.text` `#9f0712` |
| `info` | `badge.info.bg` `#dbeafe` | `badge.info.text` `#1447e6` |
| `neutral` | `badge.neutral.bg` `#f1f5f9` | `badge.neutral.text` `#314158` |

**Five tones, and `Badge` draws them all** — there is no teal one. The
ENTITLEMENT and DISCOUNT rows this table used to carry were teal pairs with no
token behind them, and neither is a badge any more: the benefit column prints
them as `body` text (D113). The teal was retired with the DISCOUNT badge.

`TONES` in `shared/Badge.tsx` reads those tokens (D171).

Badge pattern: `inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold`

### Typography Scale
| Use | Token | Style |
|---|---|---|
| Page title | `h2` | 24px/700, `text.primary` |
| Modal / dialog title | `h3` | 20px/700, `text.primary` |
| Section heading | `section` | 16px/700, `text.primary` |
| Body / table cell | `body` | 14px/400, `text.primary` — `BODY` in `shared/typeStyles.ts` |
| The name of a record or a thing | `strong` | 14px/600, `text.primary` — `BODY_STRONG` |
| Control label | `control` | `text-[14px] font-medium` |
| Supporting text | `caption` | 12px/400, `text.tertiary` — `CAPTION` |
| A field's label, above it | `label` | `text-[12px]` — what `Field` draws |
| Table header | `tableHeader` | 12px/600 uppercase, `text.tertiary` — `TABLE_HEADER` |
| Badge / overline | `badge` | `text-[10px] font-bold uppercase` |

`shared/typeStyles.ts` names `BODY`, `CAPTION`, `BODY_STRONG` and
`TABLE_HEADER` so far; the colour in each comes from a CSS variable, not a hex
(D145).

**Seven sizes, and nothing else: 10, 12, 14, 16, 20, 24, 28** (D94).
A **size is not a style**: steps can share a size and be told apart by weight —
at 14px, `body` 400, `control` 500 and `strong` 600; at 12px, `caption` 400,
`label` 400 and `tableHeader` 600. Two steps may share a size *and* a weight
and still be separate steps, the way `caption` and `label` do: one carries a
note, the other names a control, and the day one moves the other should not
follow (D133).
**`strong` is the one emphasis step** (D116). It is the name of a record or a
thing — a table's first column, the title inside a card, the account in the
rail, a small figure — and it is **600, never 700**: a second emphasis weight
is a discrepancy, not a louder option. It is not scoped to tables (Yana,
21 Dec), and it is not a heading: `section` is 16/700 and sits above a block. A style that the scale names gets a constant in
`shared/typeStyles.ts`, so a usage writes the name rather than the size, the
weight and the colour (D114). The
prototype drew at 11 / 13 / 15 / 18 / 22 as well, which is why the theme and
the hand-written classes disagreed on every screen — an Ant control at 14px
beside a hand-rolled one at 13px. A size that is not on the scale is a bug;
`src/deck/` is outside it, being slides rather than interface.
**No rule sets a weight by element** (D119). shadcn's base block gave every
`h1`–`h4`, `label` and `button` 500 and a `--text-*` size before a class was
written, which is why a `font-medium` on a hand-rolled button was a no-op that
read as a choice, and why a caption inside a button silently drew at 500. It is
gone: a control that wants `control` 14/500 writes it — the rail's items, the
dashboard tabs, the settings sub-items and `SegmentedToggle` all do.


### Layout Shell
Every full-page view follows this structure:
```
<div className="flex flex-col h-screen w-screen overflow-hidden bg-[color:var(--surface-page)]">
  <TopBar />
  <div className="flex flex-1 overflow-hidden">
    <IconNav activeView={activeView} onNavigate={onNavigate} />
    <main content />
  </div>
</div>
```
- `TopBar` is the first level of navigation: it spans the full window width and
  carries the Dragonpass logo on the left. Its **global search is hidden**
  (`GLOBAL_SEARCH = false`, D103) — there is no global index behind it. The
  state and `SET_GLOBAL_SEARCH` stay in the store, so it returns by flipping
  the flag
- `IconNav` is the second level: it starts below the top bar
- The rail's collapse toggle is a circular button positioned absolutely on the
  rail's right edge near the top (`absolute top-5 -right-[13px]`), half overlapping
  the content area — the rail must stay `relative` for this
- **Collapsed, a group lists its pages in a menu on hover** (D197), beside its
  icon, with the current page on `surface.selected`; an item without pages keeps
  its tooltip. A click, or Enter, opens the rail with the group unfolded
- `TopBar` is always shared and unchanged across views
- `IconNav` is always shared — pass `activeView` + `onNavigate` from `App.tsx`
- Main content area: `flex-1 flex flex-col overflow-hidden`

### Shared Layout Components
- `TopBar` — `src/app/components/TopBar.tsx` — uses `useApp()`, must be inside `<AppProvider>`
- `IconNav` — `src/app/components/IconNav.tsx` — accepts `activeView`, `onNavigate`
- `AppProvider` wraps all views in `App.tsx`

### Cards & Surfaces
- A card is `Card` from `src/app/components/shared/Card.tsx`, and it is the
  **shape, not the contents** (D81). It says the surface (white), the border
  (1px `border.default`), the corner (12px, and it clips) and — only with `onClick` —
  the states its surface and border take. Everything else is a layer inside
  it: the padding, a header row, where the actions go, the table or the chart,
  a pagination bar. **A table is not a card**; a card can hold one, the same
  way it holds a chart. There is no `variant` and no `padding` prop: the
  content wraps itself in a `div` that carries its own
- **A surface holding nothing but a table is a table** (D84), and its border
  and radius belong to it, not to a card underneath. `Table` draws them,
  and does not go through `Card`. A card holds a table only as one thing in a
  composition, the way the dashboard widget does: a title, an action, the
  table, a pagination bar. A drawer's own surface is not a card either
- A clickable card is a `div` with `role="button"`, never a `<button>` — a
  card often holds its own buttons, and a button cannot contain one. A dashboard
  figure, which does hold one, puts a button over the whole card beside the
  export button, not around it (D202)
- **A trend is coloured by whether it is good, not by its sign** (D202):
  `trendTone`, with `lowerIsBetter` on the figures where a fall is good news
- Hand-rolled, for the ones not yet moved across: `bg-[color:var(--surface-default)] rounded-xl border border-[color:var(--border-default)]`
- Page header block: `bg-[color:var(--surface-default)] border-b border-[color:var(--border-default)] px-8 py-5`
- A table is `Table` from `shared/Table.tsx`, on Ant's (D193), never a grid of
  `div`s or a `<table>` by hand: `npm run check` stops the second. `bare` is the
  one inside a card that is already the surface
- Section divider inside panels: `border-t border-[color:var(--border-default)]`
- **Never `bg-white`, `text-white` or `shadow-lg`** (D189). White is
  `surface.default` under things and `text.inverse` on them; a shadow is
  `shadow-[var(--effect-shadow-overlay)]` and its three siblings. Tailwind here
  is layout and spacing only
- **Never a named Tailwind colour class** — `text-green-600`, `bg-blue-100`,
  `text-amber-600` (D75). Those names resolve either to Tailwind's own palette
  or to the shadcn variables that used to sit in `theme.css`, and in both cases
  the value is off our scale: Tailwind's `green-600` is `#16a34a`, ours is
  `status.success.action.hover` `#00a63e`. Write `var(--token)` in square
  brackets — never the value itself (D168)
- **One token for anything chosen, and it has no hover** (D89).
  `surface.selected` slate-100 is the nav item, the selected segment, the
  chosen row in a dropdown and the borderless icon button under the cursor;
  the slate-100 `surface.subtle` said the same thing with the same value and is
  gone. **A slate-50 `surface.subtle` is a role of its
  own** (D170, settled D185): the quiet panel inside a card or a drawer. It
  holds the same `#f8fafc` as `surface.page` and `surface.hover` and stays
  apart from both, because a panel, a page and a hover are three jobs.
  `surface.selected_hover` is gone too — a chosen thing is not hovered or
  pressed again. Ant's own selector agrees: a segment takes a hover or a press
  only while it is **not** selected
- **A press has its own surface** (D90). `surface.pressed` slate-100 is what
  goes under a finger — today only the unselected segment of a toggle. It
  holds the same value as `surface.selected`, and is a token of its own all
  the same, because a press and a selection are different jobs: the way
  `surface.hover` and `surface.page` have both been slate-50 and apart since
  D1. A state the theme sets is bound to the token named for it, never to a
  token that happens to carry the right value
- **Slate-600 is not a text colour** (D88). The second rank of text is
  `text.secondary` `#314158`, and the inactive icon is the same step —
  `icon.primary`, same value — so an icon
  never sits a shade lighter than the label it belongs to. `#45556c` is gone
  from the codebase. The name `text.secondary` now belongs to that slate-700
  step (D129) — D88 deleted it as a name for slate-600, and the rank it
  deleted has not come back
- **The border has four tokens** (D92): `border.default` `#e2e8f0` for anything
  static — and for a disabled control, whose line stops being interactive;
  `border.interactive` `#cad5e2` for a control at rest; `border.hover`
  `#0e5475` and `border.pressed` `#0a2333` for that line under the cursor and
  under a finger. `border.pressed` also covers keyboard focus and a dropdown
  held open, and it is darker than `interactive.pressed`: that one is a label,
  this one is a line. Those first two are the only greys a border takes (D11,
  enforced D62).
  `#e5e7eb` is not on the slate scale and is gone from the codebase — do not
  reintroduce it. The same goes for `#f9fafb` (D66): the page and every hover
  surface are `surface.page` / `surface.hover` slate-50 `#f8fafc`, a
  switched-off control is `surface.disabled` slate-100 `#f1f5f9`

#### Columns, and a row's actions (D95)
- **A column's width is measured from the longest thing in it**, in pixels —
  never a percentage, which gives a column a share of the window instead of
  the room its content needs: the one column that has to be wide gets
  whatever is left and wraps, while a column of three-digit numbers sits half
  empty
- **A column whose content consumes width may take the remainder** (D111).
  That is wrong for a column of three-digit numbers and right for one holding
  pills that wrap: there the slack buys fewer rows instead of sitting empty.
  Where that is so, the columns beside it are `grow: 0`
- **Sometimes the header is the longest thing in the column** — `SWAPPABLE
  ENTITLEMENTS` 166 over a single digit. Then the width is the header plus 16
- **That width is a floor, and the columns share what is left over** —
  every column growing by the same amount to fill the surface. Slack in a single place reads as
  a column that is too wide, whether it lands *in* the column or in the gap *after* it (every column fixed, remainder pooling
  before the pinned actions). Shared equally it is invisible
- **A column holding a value of fixed length does not grow** — a timestamp,
  a pair of icon buttons. Every pixel added to it is empty by definition
- **`Table` does the rest** (D193). A column is `title`, `width`, `cell`, and
  `grow` where it does not take an equal share: 0 for a value of fixed length,
  2 for a description. Ant on its own shares spare width in proportion to the
  columns, which makes the widest wider still, so the widths are worked out
  here
- **A table may scroll sideways**, inside its own surface, and the page does not
  move. The floors added up are where that starts
- **The first column and the actions are `pinned`** (D95, D188): a scrolled row
  without its name is anonymous. A divider and no shadow, drawn only while the
  table is wider than its surface (D99, D187). The width of a pinned cell is
  exactly what it holds: `1px + 16 + contents + 16` (D109). Failed details in the
  batch drawer pins nothing, and stays that way (Yana, 23 Dec)
- **Every header is 49px and every row at least 53** (39 and 42 in `small`), in
  every table. The last row has no line of its own: the surface's edge closes
  the list
- **An `empty` line is for a filter that matched nothing.** A list that never
  had a row is an `EmptyState` in the table's place
- **A floor is the measurement plus 16** — the step the rest of the system
  spaces by (D110). Set to the bare measured width, two columns touch at their
  narrowest and the header reads `CUSTOMERSTATUS`
- **A row that opens a panel takes `onOpen` and `openLabel`, and ends in
  `RowCaret`** (D99): `icon.secondary`, darkening to `icon.primary` with the
  row. It is a marker, not a control. The **row** is what opens the panel, so it
  takes focus, Enter and Space, and a button inside it answers for itself. There
  is no `Eye` button: it was the row's own click drawn a second time
- **The actions column holds only what the row click does not do** —
  `IconButton variant="text"`, never words, `DownloadIcon` to take the file.
  Where there is no such action there is no actions column, only the marker.
  An action that is not available yet is `disabled`, not hidden, so the row
  keeps its shape through the record's life; the glyph greys itself, being
  `currentColor`

#### What a cell is written in (D113)

- **Every base value in every table is `body`** — 14px `text.primary`,
  weight 400 — whatever the column holds: a reference, a name, a date, an
  amount, a count. One row, one style. Orders had three in a single row: the
  benefit 12px slate-700, the total 14px semibold, the dates 14px navy
- **The scale has no bold body.** 14px at 500 or 600 is off it the same way 13
  or 15px is (D94), so a `font-medium` or `font-semibold` cell value is a bug,
  not a treatment. The first column is not special: a table's anchor is its
  position, not its weight
- **Nor a quieter body.** `text.secondary` and `text.tertiary` are ranks of text, not of
  cells — a date in slate-500 beside an amount in navy reads as two kinds of
  fact. Both are `text.primary`
- **Four things in a row are not base values**, and keep what they have: the
  **header** (`caption`, 12px semibold uppercase slate-500); a **badge**, which
  is a badge; a **second line under a value** — a sub-reference, the email
  under a name, `Invitation sent 18 Nov` — which is a caption and subordinate
  on purpose; and the **absence marker** `—` in `text.tertiary` slate-500,
  which stands for no value rather than being one (slate-400 until D167)
- **A colour that means something stays, its weight does not.** A failed-rows
  count is `status.error.text` red-800 `#9f0712`, and was `font-semibold` on
  top — the red already
  says it. `Expired` stays a rank quieter than the row — `text.tertiary`
  slate-500 since D167: it is the absence of a window, not a date
- **A cell prints a label, never a backend code.** `ENTITLEMENT` in a 14px cell
  reads as an overline, and disagreed with its own filter, which had said
  `Entitlement` all along. The code-to-label split is `orderStatus.ts`'s, and
  `BENEFIT_LABEL` is the same thing for the benefit column

#### An order's status (D105)
- **The twenty-three states live in `orders/orderStatus.ts`**, which ties the
  backend code, the label the tenant reads and the badge tone together. Never
  a `statusTones` map beside a component: there were two of three entries, and
  twenty-three would have been two lists to keep in step
- **Green means the customer has or is getting the thing; amber means not yet;
  red means never, the order is over.** That is the test for the next status
  that arrives — it is why `In Service` is green and `Processing` is amber
- The amber block is thirteen of twenty-three **on purpose for now**: the badge
  separates the three outcomes and the word carries the rest. Splitting it, and
  the labels that read as machine translation, are in
  `tasks/UEP-5378-questions-orders-statuses.md`

#### Which menu (D190)
- **Never a hand-rolled menu**: an `absolute top-full` panel with its own
  outside-click listener. Every one is Ant's `Dropdown` underneath, which flips
  to where there is room and closes on Escape
- Things to do — a row's `⋮`, the account — are `ActionMenu`. One value out of
  a list is `DropdownButton`. A period is `DateRangeSelector`, a filter on a
  date `DateRangeFilter`
- A panel that holds more than rows goes in `popupRender` on `MENU_SURFACE`
- **A menu has no border** (Yana, 23 Dec): `effect.shadow.overlay` alone lifts it
  off the page, on a 12px corner
- A destructive row is `danger`: a line above it, red-700 words, and the same
  hover as any other row
- A tooltip is `Tooltip` from `shared/`, never a `group-hover` span

#### How tall a menu gets (D106)
- **A dropdown menu stops at 320px and scrolls** — eight rows of 36px (the
  control height, which is what a menu row is) plus two thirds of a ninth. The
  cap is deliberately *not* a whole number of rows: one that landed on a row
  boundary would read as the end of the list
- It is **one rule** — `--dp-menu-max-h` in `antd-overrides.css`, on
  `.ant-dropdown-menu` and `.ant-select-dropdown .rc-virtual-list-holder` — so
  it reaches every `Dropdown` and every `Select` without a usage passing
  anything. `Select` also passes `listHeight`, since Ant sizes that virtual
  list from a prop; `MENU_MAX_HEIGHT` in `fieldStyles.ts` keeps the two in step
- Never a `maxHeight` on a single menu: the height is the system's, not the
  caller's

#### Where a block's title goes
- **Above the card**, as a section heading, with any controls for that block on the
  same row (the search field on Team members, All roles, Export tasks, Recent
  activity). The card is the surface the content sits on, not the thing being
  named, and a section may hold more than one card
- **Inside the card** only when the card *is* the thing being named, so the title
  has to travel with it:
  - a dashboard widget — it gets dragged across the canvas, previewed in the
    widget library and removed by the X in its own corner
  - an item card standing for one record — a channel, a product module, an
    entitlement, a role
- The test: would the title still make sense if the card were lifted out of the
  page? Yes → inside. No → above

### Buttons
- Primary is `<Button variant="primary">`, and its colour is **not written
  anywhere**: Ant draws it from the theme — `primary.default` at rest,
  `primary.hover` under the cursor. Never a
  hand-rolled `bg-[…] hover:bg-[…]` string: the last nine went in D178
- Every button is 36px tall (`h-9`) with an 8px radius (`rounded-lg`), matching the
  fields and dropdowns beside it; pills keep `h-8 rounded-full`
- `Button` merges `className` over the variant with `cn()`, so an override such as
  `h-9 py-0` actually wins — two utilities for one property otherwise resolve by
  stylesheet order, not by the order they are written
- Destructive actions take `<Button variant="destructive">` (red fill) or
  `variant="destructiveText"` (red label, no surface). There is no outlined
  destructive, and the red comes from the error scale through the theme —
  never write `#dc2626`, which is not on the scale at all and is gone from
  the codebase (D69): a message or glyph that says something went wrong is
  `status.error.text` red-800 `#9f0712`, a destructive control is
  `status.error.action.default` red-700 `#c10007`
- Outlined and text carry the **same** label colour at rest, `text.primary` (D55).
  Their icons are `currentColor` and follow it
- **An outlined button is filled in every state** (D176): `surface.default` at
  rest, on hover, on press and while its menu is open, `surface.disabled` when
  it is off. The fill never moves under the cursor — the border and the label
  do. The theme names all four (`defaultBg` and its siblings)
- Outlined is `<Button variant="outlined">` (called `ghost` until D48), and that
  includes a dropdown trigger; a pager's arrow is an `IconButton` (D178). Neither
  is ever drawn by hand. `CONTROL_BASE` is left for the one thing
  that is not a 36px button: the rail's round toggle
- A button that is only an icon is `<IconButton>` from
  `src/app/components/shared/IconButton.tsx`, never a `Button` with the label
  left out — `Button` requires `children` (D59). It is a fixed 36×36 square,
  `variant="outlined"` for the bordered one and `variant="text"` for the
  borderless one, with `destructiveOutlined` and `destructiveText` as those
  same two shapes in red (D60). The bordered destructive keeps the neutral
  border and its states; only the glyph is red, moving red-700 → red-600 →
  red-900 while the border moves with every other bordered control (D61). It
  takes a required `aria-label`, and an optional `mark` for the crown on a paid
  action
- There is no **filled** icon button, primary or destructive: a 36px solid
  square with no word on it reads as a sign, not a control. A filled
  destructive action is a `Button`, which has a label to carry it
- Any icon on a button is passed as the Phosphor **component** (`icon={Trash}`),
  never as an element with a colour class on it: the glyph is `currentColor`
  and has to follow the label through every state
- **Keyboard focus is drawn once**, in `theme.css`: a 2px `border.pressed` outline,
  1px off the edge, on every `button`, link and `role="button"` (D202). Never
  `outline-none` on a control, and a control that shows on hover shows on
  `focus-visible` too
- A bordered control never hovers on its background — it darkens its border to
  `border.hover`, the same as the field beside it. A hover on
  `surface.hover` is for menu
  rows, table rows and clickable cards, not for controls
- **`Button` and `IconButton` forward their ref**, and any control in `shared/`
  that a menu, tooltip or popover can hang off must do the same (D96). Ant's
  Dropdown needs its trigger's DOM node; given a component it cannot take a ref
  from, `rc-trigger` silently wraps it in a `<span>` and copies the child's
  className onto that span. The span has no border-radius, so an open filter's
  ring was drawn twice — once round on the button, once square on the wrapper.
  The wrapper is invisible until some state gives it something to draw, so the
  bug surfaces far from its cause

### Steps
- A record's progress through a sequence it moves through **on its own** — a
  batch being processed, a job in a queue — is `Steps` from
  `src/app/components/shared/Steps.tsx` (D97), never a hand-rolled row of
  markers and labels. It is not a wizard: there is nothing to click and no
  step to go back to
- Each step carries **its own** state, `done | active | failed | pending`, so
  a run that stopped part-way reads correctly: the step it stopped on is
  `failed` and the ones after it stay `pending` — they are absences, not
  failures, and never turn red with it
- **A `pending` step carries its number**, not an empty disc (D98). The number
  is `text.secondary` `#314158`, not the `icon.disabled` slate-400 a switched-off glyph
  takes: a number is text, and slate-400 on the disc's slate-100 is 2.40:1,
  under the 4.5:1 text has to clear. The disc is `h-6 w-6 shrink-0
  aspect-square` — beside a long title a flex child without those is squeezed
  into an oval
- **Nothing in it is clickable.** It is a progress bar for a job the tenant is
  watching, and a grey step is not a destination. If a long form is ever split
  into stages, the steps behind the current one grow links *here* rather than
  in a second component — but there is no such screen, so there is no such prop
- Each item may carry a `description`, and `descriptions` draws them. **Off by
  default**: the strip is read at a glance, and a second line per step turns a
  glance into reading. The line lives on the item either way, so turning it on
  is a switch rather than a rewrite
- **At least two steps, no upper bound, and prefer three or more.** A
  recommendation, not a rule — the minimum is not enforced in the type, because
  a tuple would make every caller that builds its items with `.map` cast around
  it
- Ant's `Steps` underneath owns the layout: the rail between two markers, the
  wrapping of a long title, and the marker staying centred against the whole
  title however many lines it runs to. Ours is the marker and the four states.
  Ant colours a traversed rail navy — how far the run has got — and that stays
  (Yana, 18 Dec).
  It needs `variant="outlined"` — Ant 6 defaults to `filled`, whose rail has
  no colour — and the two rules under `.dp-steps` in `antd-overrides.css`
- A title breaks **between** words, never inside one. Ant's own
  `word-break: break-word` splits `Validating` the moment a step is narrower
  than the word

### Alerts and toasts
- **A toast** reports what just happened and removes itself after three
  seconds — saved, copied, queued, failed to send. **An alert** states a
  condition and stays until the condition does. If missing it would cost the
  reader something, it is an alert, not a toast (D144)
- Both take `status.<tone>.panel` — the -50 — never the -100 a badge wears: a
  badge is a label the size of a word, an alert is a surface carrying a
  sentence. The glyph takes the tone's **text** colour
- `Alert` is `shared/Alert.tsx` on Ant's own, 14px on an 8px corner. Never a
  hand-rolled strip: the three this replaced had drifted on every detail — two
  radii, two text sizes, blue-200 against blue-300. `description` adds a second
  line, `action` a control on the right, `onClose` the dismiss cross
- Toast has three tones, no warning: a warning is something to act on, and a
  message that removes itself is the wrong place for it
- **There is one toast** (D184): `toast.success / error / info` from
  `shared/Toasts.tsx`, on Ant's `notification`, bottom centre. The store's
  `SET_TOAST` is shown by the same one. `<Toasts />` is mounted once, in
  `App.tsx` — never a second on a page
- `Alert banner` is the same alert as a strip: the full width, no corners, a
  rule under it. For a condition of the whole product — test mode — and
  nothing smaller

### Pagination
- **Every page switcher is `Pagination`** from `shared/Pagination.tsx` (D184),
  on Ant's own. Never a pair of arrows and a `Page 1 of 4` by hand
- `page` counts from 1, `total` is the rows after filtering, `noun` names them.
  The count is always on screen; the pages go when everything fits on one
- The page you are on is a chosen thing: `surface.selected`, 14/500, like a
  segment. `pageSizes` adds Rows per page, where the reader has a reason to
  change it

### Drag and drop
- **Ant has nothing for it** — the only drag-shaped export is `Dropdown`, and
  Ant's own docs reach for `dnd-kit`. The dashboard canvas uses native HTML5
  drag
- `DropZone` from `shared/DropZone.tsx` owns the **look** — the brand teal at
  half strength behind a 2px dashed teal line — and not the behaviour: where a
  thing may be dropped and what index it lands at belong to the screen.
  `DropPlaceholder` is the slot that opens where it would land, carrying the
  fill without the dashed line (D142)
- **A file drop area is a different thing**: it is Ant's `Upload.Dragger`
  (D145), styled from tokens in `antd-overrides.css` — `surface.page` behind a
  2px dashed `border.default`, going `border.interactive` under the cursor and
  `border.pressed` while a file is over it. Never a hand-rolled zone with a
  hidden `<input>`: the real one filters on `accept` for the drop as well as
  the dialog, which the hand-rolled one did only for the dialog

### Segmented Toggles
- Two or three ways of reading the same screen — Daily/Weekly/Monthly on a
  dashboard — are one `SegmentedToggle` from
  `src/app/components/shared/SegmentedToggle.tsx`, never a row of pills. It is
  for a fixed set with one always chosen, not for a filter that can be off
- The container is a bordered white control (`h-9 rounded-lg`, 3px of padding);
  the selected segment takes the nav active surface — `surface.selected` and
  `text.primary`
  text — so a selection reads the same here as in the rail
- **Every segment is `control` 14/500, the selected one included** (D120). The
  rail says a selection with surface *and* weight; a 30px segment says it with
  the surface alone, because 600 beside 500 inside one small control is a
  sharper step than the thing needs. Until D119 all three were 500 only by
  inheriting shadcn's base `label` rule, so the `font-semibold` written here
  was never actually drawn — the look Yana kept is the look the product has
  always had
- A segment may carry a count, as plain text after the label in `text.tertiary` and
  `tabular-nums` — never a badge. A pill with its own padding does not fit a
  30px segment, and a count is a number, not a state (Yana, 14 Dec)
- `onChange` is optional, for a toggle still standing in for behaviour that
  isn't built. Orders had a Today / Upcoming 7 days toggle of that kind — fixed
  counts, neither segment filtering anything — and it is taken off the page
  until it does something

### Filters
- Filters are part of the page, not a panel to open: they are always on screen.
  No page has a Show / Hide filters button, and nothing starts collapsed — a
  filter the user can't see is one they won't use
- The row is `FilterBar` from `src/app/components/shared/FilterBar.tsx`
  (D112), never a hand-rolled `flex flex-wrap`. It takes `search`, `filters`
  (the dropdowns **and** Clear all, which travels with them) and `action` —
  Export, or anything else acting on the result rather than narrowing it
- **The filters are one block.** One line while everything fits: search, the
  filters, the action pushed right. Once it does not, the filters go to the
  second line **all together** and the first line keeps the search on the left
  and the action on the right. A plain `flex-wrap` sheds one filter at a time,
  which left a lone `Redemption time` under the search with Export stranded
  beside it
- It is **measured, not a breakpoint**: a flex container lays its items out in
  one order and this needs two, so `FilterBar` compares search + filters +
  action against its own width. The sum comes from the filters' own widths, so
  the answer cannot change the measurement and the modes cannot flip-flop. The
  `ResizeObserver` watches the filter group too, since a set filter's trigger
  grows (`Status` → `Status: Cancelled`) with no window movement at all
- Clear all is always in the row, `disabled` while nothing is filtered, never
  rendered conditionally: a button that appears when the first filter is set
  shifts everything after it sideways, and the row should not move under the
  cursor. `variant="text"` already greys it to `text.disabled` when disabled
- Every filter dropdown is `DropdownButton` from
  `src/app/components/shared/DropdownButton.tsx` — never a bare `Select` in a
  fixed-width wrapper, which reads as a form field instead of a filter. The
  trigger hugs its label (`Status`, or `Status: Failed` once set) and carries a
  chevron, so a filter looks the same on every page
- **The same component is the header's channel and language pickers** (D127),
  which is why it is not called `FilterSelect` any more: they switch what you
  are looking at rather than narrowing it. `clearable` is the one prop that
  tells the two apart — a filter clears and so names itself on the trigger, a
  picker never clears and simply shows what is chosen. The chevron is 12px in
  both, as it is on every dropdown trigger
- **A dropdown trigger's chevron carries no colour of its own** (D63). It is an
  icon on a button, so it is `currentColor` and travels with the label through
  rest, hover, press and open. The same goes for a set filter's label: being
  set is said with `font-medium` and nothing else — a colour class there is a
  utility of equal weight to Ant's, so it pins the label and the control stops
  moving under the cursor while its border still does
- **`DateRangeFilter` applies when its panel closes**, not on each date (D191):
  a set filter's trigger is wider, and re-flowing the row under an open panel
  tears the panel off its button
- A filter on a date is `DateRangeFilter` from the same folder, and it sits in
  that row with the rest — not off on the right as a period selector. A record
  with two moments gets one per moment, named after its column (Orders:
  Booking date / Service date; Recent activity: Created time / Redemption time).
  Either end of a range can stand alone, and a row whose moment never happened —
  an order never redeemed — falls outside any range that has been set
- An unset filter is `''`, not an `'all'` option: the option list holds only real
  values, and `DropdownButton` puts the clearing row (`Any status`) on top itself.
  `''` is what Clear all restores and what the "is anything filtered" check reads

### Inputs
- Fields are Ant's and take their states from the theme. `CONTROL_BASE` in
  `src/app/components/shared/fieldStyles.ts` is the same set for the one
  control still drawn by hand — the rail's toggle
- A checkbox is `Checkbox` from `shared/` (D128, D180). The box sits on the
  label's **first line**, set once in `antd-overrides.css`; `className` is for the
  surface around it — a panel, or a menu row, where the whole row is the label
  (D182). There is no hand-drawn box left
- **A cross that dismisses is an `IconButton variant="text"`** (D180), with
  `-m-1.5` where it sits in a header, so 36px takes the room 24 did. Two stay
  20px, because 36 does not fit: a toast's and a chip's
- `CONTROL_BASE` carries no text colour on purpose, so a usage can set its own
  without fighting a utility of equal weight
  | State | Style |
  |---|---|
  | Default | `surface.default` + `border.interactive` |
  | Hover | `border.hover` |
  | Pressed | `border.pressed` + a 2px `effect.focus.ring`, for the length of the press |
  | Keyboard focus | the same, via `focus-visible` — never plain `focus`, which
    would leave the ring on the control after a mouse click |
  | Dropdown open | `CONTROL_OPEN`, held while the menu is open |
  | Disabled | `surface.disabled`, `text.disabled`, `border.default`, no hover — **a token, never `opacity`** (D169) |
- A filled button (primary, pill-active) takes `FILLED_STATES` instead: it has no
  border to darken and a navy ring is invisible on navy, so it rings outside
  itself with a white offset
  | Read-only | `FIELD_READONLY` on a plain `div`, not an input — nothing to click or tab into |
- Never style read-only with the `read-only:` Tailwind variant: `:read-only` also
  matches `<select>`, so it would grey out every native dropdown
- Dropdowns use `Select` from `src/app/components/shared/Select.tsx` — never a bare
  `<select>`, whose arrow is drawn by the browser and differs per platform
- A text field is `Input` from `src/app/components/shared/Input.tsx` — never
  Ant's `Input` imported directly (D67). It takes `onChange(value)`, not the
  event, like `Select` and `SearchInput`; `type` is one of `text`, `email`,
  `tel`, `number`, `password`, each of which changes the keyboard a
  phone offers, and anything more specialised is its own component. A
  `password` takes no `suffix` — the eye is already in that corner
- **A date is `DatePicker`** from `shared/DatePicker.tsx` (D191), never
  `type="date"`, whose calendar is the browser's and takes none of our styles.
  It takes and returns `yyyy-mm-dd`, reads `7 Dec 2026`, and the week starts on
  Monday. A pair is `DateRangeFields`
- A field is the label, the control and the line underneath, and `Field`
  carries all three for `Input`, `Textarea` and `OtpInput` alike (D68). Pass
  `label` rather than wrapping the control in a `<label>` of your own, and
  `layout` to choose between the label above (a dialog) and the label in a
  160px column on the left (a settings page). The helper belongs to the
  control, so in the horizontal layout it sits under the field, never under
  the label. A label **above** the field is 12px, a caption; one **beside** it
  is 14px, body size, because standing on its own it is the row's name rather
  than a note above a control (D69). The 13px this line used to claim was
  never on the scale and is not what `Field` draws — measured 22 Dec
- Pass `helper` and `status` rather than drawing a message beside a field:
  `neutral` is an info glyph in `icon.secondary`, `success` a tick in
  `status.success.text` green-800, `error` an exclamation in
  `status.error.text` red-800. The glyph is
  `currentColor`. **Only `error` touches the field** — it turns the border red
  and takes `role="alert"`, because the form cannot go on; a green outline on
  a field that is simply correct is noise. Never write a red border or a red
  message by hand
- Prose is `Textarea`, a one-time code is `OtpInput`, both from `shared/`.
  A textarea's `showCount` draws the count on the helper row, not Ant's
  absolute one, which lands on top of the helper
- `Input` has no `readOnly`: a value that cannot be edited is not a field.
  `FIELD_READONLY` on a plain `div` says so with nothing to click or tab into
- `--ant-color-error` and its siblings are declared **on the Ant element
  itself**, so `var(--ant-color-error)` resolves to nothing on a plain `<p>`
  or `<span>` beside a control. Outside an Ant component, write the token's
  value
- Never write the typeface on a field. Tailwind's preflight gives form
  elements `font: inherit`, so an input is already in Cabin from the root (D83)

### Icons
- Library: Phosphor (`@phosphor-icons/react`) only, at **one weight: `bold`**.
  The weight is named once, in `shared/IconDefaults.tsx`, and reaches the app
  and Storybook alike through `AntProvider` — never pass `weight` on a usage
  (D93). `bold` because at the rail's 20px `regular` sits lighter than the
  label beside it; the price is that the densest glyphs tighten up at 14px. Phosphor's names are not Lucide's: a chevron is a `Caret`, a search is
  a `MagnifyingGlass`, a bin is `Trash`. The whole mapping, and why each pair
  was chosen, is in `migration/icon-map.md`
- Size: `14` or `16`. The nav rail draws at `16`, and an `IconButton` always does,
  the top bar's bell included (D179). Never 13. The small marks are the only
  exceptions (D202): 12 for a trigger's chevron, a trend arrow and the cross in a
  chip or a toast, 10 or 11 for the crown and a badge's spinner
- Inactive nav icons: `icon.primary` `#314158`
- A glyph in a **switched-off** control is `icon.disabled` slate-400 `#90a1b9`,
  the same step the disabled label takes. Nothing has to write it: the icon is
  `currentColor`, so it follows the label that `disabled:text.disabled` or
  Ant's `colorTextDisabled` already set. The token names what happens, so the
  group has a step for every state the glyph has
- Active nav icons: `text.primary` (on a `surface.selected` button, label `font-semibold`)
- **A product's glyph comes from `productIcons.ts`, and from nowhere else**
  (D104). `productIcon(name)` by the catalog's icon name, `productIconForSlug`
  by its slug — one map, so a product cannot wear two glyphs on two screens.
  The catalog data names the **Phosphor** icon directly; there is no Lucide
  name left to translate at render time, and a local `iconMap` beside a
  component is the bug this replaced. An unknown name falls back to `Package`,
  deliberately visible — the old `|| DeviceMobile` hid six products behind one
  phone for a month
- **eSIM is `SimCard`; `DeviceMobile` is a phone and nothing else** — the
  Dragonpass App channel, and a pass carried on a handset. An eSIM is a SIM
- A **globe names a channel**, not a language. `Globe` is H5 / Web portal, in
  the top bar and in Settings → Channels; the language picker is `Translate`
  (D93). Two controls two steps apart wearing one glyph read as the same kind
  of choice
- **Download and Upload are the bare arrows** — `DownloadSimple`,
  `UploadSimple` — never the trayed ones. Export is `FileArrowDown`, a document
  with an arrow, and a trayed download puts a second container beside it at the
  same size. A bare arrow moves a file that exists, a document with an arrow
  makes one (D6, D93)
- **A file with letters on it is unreadable at the sizes we draw.** Phosphor
  tells its file glyphs apart by the format lettered on them — `FileXls`,
  `FileCsv` — and at 14–16px, in `bold`, the lettering closes up. A control
  that accepts more than one format takes the plain `File` and lets the
  filename beside it say which (D93)
- **`File` is imported as `File as FileGlyph`.** Phosphor's plain sheet shares
  its name with the browser's own `File` type, so an unaliased import shadows
  it and the compiler checks the component where the code means an uploaded
  file (D93)
- Every nav item in the rail is 40px tall (`h-10`), main items and sub-items
  alike. The rail is the one place that does not take the 36px control height:
  it is a standing list, not a row of controls. The account block at the bottom
  is a further exception at 52px — it is not a nav item, and it holds a 32px
  avatar over two lines of text
- Nav items sit 2px apart (`gap-0.5`), the same between main items, between a
  main item and its first sub-item, and between sub-items
- The account block is pinned to the bottom of the rail (`absolute bottom-0`,
  on white) and the nav list above it scrolls, reserving the account's height
  as bottom padding so the last item can still be scrolled clear of it
- Nav active is `surface.selected` slate-100 and nav hover is `surface.hover`
  slate-50 — two tokens, two values, so either can change independently. Until
  D71 both were `gray-100` `#f3f4f6`, which belonged to no token and left the
  rail's selection a step off the segmented toggle's, which the theme has
  always drawn in slate-100
- The nav active surface does not replace `text.primary` anywhere else

---

## File Structure
```
src/app/
  App.tsx                     # View routing, AppProvider wrapper
  store.tsx                   # Global state context + reducer
  components/
    TopBar.tsx                # Shared top bar
    IconNav.tsx               # Shared nav rail
    Sidebar.tsx               # Dashboard sidebar
    orders/
      OrderManagementPage.tsx
      OrderDetailPanel.tsx
      orderData.ts
    shared/                   # Modal, Drawer, Button, Select … the Ant wrappers
    docs/                     # Dev documentation views
```

New features go in `src/app/components/<feature-name>/`.

---

## Rules
- There is no `src/app/components/ui/` any more: every shadcn primitive is gone
  (D43). A component that Ant has comes from Ant, through a wrapper in
  `shared/` where one is needed — `shared/Modal.tsx` for every dialog,
  `shared/Drawer.tsx` for every side panel
- A dialog and a side panel wear **the same close button**: 36×36, 16px from
  the top-right corner, 6px radius, a 16px glyph in `icon.secondary` (D44). One rule
  in `antd-overrides.css` sets it for both, so neither can drift
- **A modal is not only a dialog** (D123). The same `shared/Modal` carries a
  confirmation (which asks), a record opened for reading (which asks nothing),
  a paywall (which offers) and a metric opened from a dashboard. What fills
  them differs; the shell never does. Anything drawing its own `fixed inset-0`
  and its own `✕` is drift — Orders did exactly that, with a 28px close button
  in the wrong grey, until D123
- **A destructive confirmation's primary button is `variant="destructive"`**
  (D124), never a navy primary and never a hand-rolled red: `status.error.text`
  red-800 is the colour of error *text*, `status.error.action.default` red-700 is the
  control
- Always wrap new top-level views in `<AppProvider>` (done in App.tsx)
- No router — use `activeView` state pattern
- No dark mode implementation — ignore dark variants
- Figma references live in `figma references/` — check them before building any new UI
- Do not add comments unless logic is non-obvious
- Do not add error handling for impossible scenarios
- Do not create helper abstractions for one-off use
