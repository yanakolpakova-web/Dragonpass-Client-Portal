# Dragonpass Client Portal — Project Guidelines

## Stack
- React + Vite + TypeScript
- Tailwind CSS v4 (utility-first, inline classes — no CSS modules)
- shadcn/ui components in `src/app/components/ui/`
- Lucide React for all icons
- State management: custom context/reducer in `src/app/store.tsx`
- No router — navigation is state-based via `activeView` in `App.tsx`

---

## Navigation Pattern
- `App.tsx` owns `activeView: string` state
- `IconNav` receives `activeView` + `onNavigate` props and highlights the active item
- Each top-level view is a full-page component (e.g. `OrderManagementPage`, `DashboardBuilder`)
- To add a new view: add a branch in `App.tsx` and wire the nav id in `IconNav`
- Dashboards live as tabs on Analytics, not as their own nav item: the five
  system dashboards are permanent tabs, then a divider, then the saved custom
  ones, then a `+`. The `+` goes to `analytics:new`, which opens the builder on
  a fresh dashboard; saving returns to `dashboard:<id>` so the new tab is the
  one on screen, and closing or discarding returns to `dashboard`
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
  section heading, and on the right the grain toggle, the date range and a `⋮`
  menu — `DashboardActions`. The grain and the range are the two controls worth
  a click of their own; every action lives in the menu, so the row stays quiet
  however many actions it grows
- The `⋮` button takes `CONTROL_BASE` with `w-9 h-9 rounded-lg` — the same
  bordered square as the builder's Close — plus `CONTROL_OPEN` while its menu is
  open, so the whole row reads as one family of controls
- The menu holds Share and Export on every dashboard, and on a custom one also
  Edit dashboard and, last behind a divider, Delete dashboard in `#dc2626`. Edit
  goes to `analytics:edit:<id>`, which opens that dashboard in the builder.
  Picking anything closes the menu — the result shows on the page or in a toast,
  never behind an open menu
- **The range and the grain belong to the dashboard, not to the page.** Each one
  keeps its own, in `state.dateRanges` / `state.grains` keyed by dashboard id,
  so filtering one tab leaves the others as they were. `SET_FILTER_SCOPE` names
  the dashboard the controls are currently editing and swaps `state.dateRange`
  and `state.grain` to that one's; every widget still reads those two. Analytics
  scopes them to the open tab, the builder to the dashboard open in it
- **The grain is the user's choice, never the range's.** Any range can be read
  Daily, Weekly or Monthly, and it is Daily until they say otherwise — 90 days
  of daily points is a legitimate thing to ask for. The selected segment takes
  the nav active surface — `bg-gray-100`, `#0a2333` text, `font-semibold`.
  `timeSeries.ts` buckets from the period and the grain, scaling flow metrics
  by the days each bucket really covers, so a part-week or part-month at either
  end reads lower rather than being rounded up to a whole one. The activity table pages once it passes ten
  rows, whatever the combination
- Closing the builder returns to the tab that was being edited; a discarded new
  dashboard has no tab, so that case lands on the first one
- The standalone Dashboards module (view `analytics`) is still in the code but
  `hidden` in `IconNav` — it is scope for a later release, so nothing should
  leave the user sitting on it

---

## Design System

### Font
Always use `font-['Cabin',sans-serif]` — never system fonts or other typefaces.

### Color Tokens (use these exact values)
| Role | Value |
|---|---|
| Primary / dark navy | `#0a2333` |
| Secondary text | `#586e7d` |
| Tertiary text | `#6a7282` |
| Disabled / placeholder text | `#9ca3af` |
| Border default | `#e5e7eb` |
| Border subtle (top bars) | `#e2e8f0` |
| Page background | `#f9fafb` |
| Surface / card | `#ffffff` |
| Nav active surface | `gray-100` (`#f3f4f6`) |
| Nav hover surface | `gray-100` (`#f3f4f6`) |
| Icon color (inactive) | `#45556c` |
| Nav divider | `#cad5e2` |
| Brand accent | `#34d399` |
| Error / destructive | `#dc2626` |
| PRO / paid mark | `#ede9fe` bg, `#5b21b6` text |

### Commercial Marks
The PRO badge is **one violet, everywhere** — gated controls, Settings → Plan,
the trial banner. Violet is reserved for it: every other hue in the badge
vocabulary already names a record's status, so a commercial mark borrowing one
would read as a state of the data rather than a fact about the account. Never
add a second PRO treatment for emphasis.

Built in `src/app/components/shared/PaidMark.tsx` — `PaidMark` is the badge,
`PaidControl` wraps a gated control and places it. There is deliberately no
`disabled` prop: a paid entry is annotated, never switched off, and the click
opens the paywall.

### Status Badges
| Badge | Background | Text |
|---|---|---|
| CONFIRMED | `#dcfce7` | `#166534` |
| ENTITLEMENT | `#d1fae5` | `#0a2333` |
| DISCOUNT | `#ccfbf1` | `#134e4a` |
| PENDING | `#fef9c3` | `#854d0e` |
| CANCELLED | `#fee2e2` | `#991b1b` |

Badge pattern: `inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-['Cabin',sans-serif]`

### Typography Scale
| Use | Class |
|---|---|
| Page title | `font-bold text-[22px] text-[#0a2333]` |
| Section heading | `font-bold text-[15px] text-[#0a2333]` |
| Table header | `font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider` |
| Body / table cell | `text-[13px] text-[#0a2333]` |
| Supporting / label | `text-[12px] text-[#6a7282]` |
| Caption / meta | `text-[11px] text-[#9ca3af]` |

### Layout Shell
Every full-page view follows this structure:
```
<div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f9fafb]">
  <TopBar />
  <div className="flex flex-1 overflow-hidden">
    <IconNav activeView={activeView} onNavigate={onNavigate} />
    <main content />
  </div>
</div>
```
- `TopBar` is the first level of navigation: it spans the full window width and
  carries the Dragonpass logo on the left
- `IconNav` is the second level: it starts below the top bar
- The rail's collapse toggle is a circular button positioned absolutely on the
  rail's right edge near the top (`absolute top-5 -right-[13px]`), half overlapping
  the content area — the rail must stay `relative` for this
- `TopBar` is always shared and unchanged across views
- `IconNav` is always shared — pass `activeView` + `onNavigate` from `App.tsx`
- Main content area: `flex-1 flex flex-col overflow-hidden`

### Shared Layout Components
- `TopBar` — `src/app/components/TopBar.tsx` — uses `useApp()`, must be inside `<AppProvider>`
- `IconNav` — `src/app/components/IconNav.tsx` — accepts `activeView`, `onNavigate`
- `AppProvider` wraps all views in `App.tsx`

### Cards & Surfaces
- White card with border: `bg-white rounded-xl border border-[#e5e7eb]`
- Page header block: `bg-white border-b border-[#e5e7eb] px-8 py-5`
- Table rows: `border-b border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors`
- Section divider inside panels: `border-t border-[#e5e7eb]`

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
- Primary: `bg-[#0a2333] text-white rounded-lg h-9 px-4 hover:bg-[#152c3c] transition-colors`
- Every button is 36px tall (`h-9`) with an 8px radius (`rounded-lg`), matching the
  fields and dropdowns beside it; pills keep `h-8 rounded-full`
- `Button` merges `className` over the variant with `cn()`, so an override such as
  `h-9 py-0` actually wins — two utilities for one property otherwise resolve by
  stylesheet order, not by the order they are written
- Ghost/outline: prefer `<Button variant="ghost">`. Hand-rolled outline buttons,
  dropdown triggers and pagers take `CONTROL_BASE` and add only size, radius and
  text colour: ``className={`${CONTROL_BASE} h-9 px-3 rounded-lg text-[13px] text-[#45556c]`}``
- Icon button, borderless on a white surface: `w-9 h-9 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors`
- A bordered control never hovers on its background — it darkens its border to
  `#cad5e2`, the same as the field beside it. `hover:bg-[#f9fafb]` is for menu
  rows, table rows and clickable cards, not for controls

### Segmented Toggles
- Two or three ways of reading the same screen — Daily/Weekly/Monthly on a
  dashboard — are one `SegmentedToggle` from
  `src/app/components/shared/SegmentedToggle.tsx`, never a row of pills. It is
  for a fixed set with one always chosen, not for a filter that can be off
- The container is a bordered white control (`h-9 rounded-lg`, 3px of padding);
  the selected segment takes the nav active surface — `bg-gray-100`, `#0a2333`
  text, `font-semibold` — so a selection reads the same here as in the rail
- A segment may carry a count badge: white on the selected one, `#e5e7eb` on the
  rest
- `onChange` is optional, for a toggle still standing in for behaviour that
  isn't built. Orders had a Today / Upcoming 7 days toggle of that kind — fixed
  counts, neither segment filtering anything — and it is taken off the page
  until it does something

### Filters
- Filters are part of the page, not a panel to open: they are always on screen.
  No page has a Show / Hide filters button, and nothing starts collapsed — a
  filter the user can't see is one they won't use
- Search and filters share one row: `flex flex-wrap items-center gap-2`, the
  search field first at `w-[260px] shrink-0`, then the filter dropdowns, then
  Clear all. Anything that acts on the result rather than narrowing it — Export —
  is pushed right with `ml-auto`. The row wraps on a narrow window rather than
  scrolling
- Clear all is always in the row, `disabled` while nothing is filtered, never
  rendered conditionally: a button that appears when the first filter is set
  shifts everything after it sideways, and the row should not move under the
  cursor. `variant="text"` already greys it to `#9ca3af` when disabled
- Every filter dropdown is `FilterSelect` from
  `src/app/components/shared/FilterSelect.tsx` — never a bare `Select` in a
  fixed-width wrapper, which reads as a form field instead of a filter. The
  trigger hugs its label (`Status`, or `Status: Failed` once set) and carries a
  chevron, so a filter looks the same on every page
- A filter on a date is `DateRangeFilter` from the same folder, and it sits in
  that row with the rest — not off on the right as a period selector. A record
  with two moments gets one per moment, named after its column (Orders:
  Booking date / Service date; Recent activity: Created time / Redemption time).
  Either end of a range can stand alone, and a row whose moment never happened —
  an order never redeemed — falls outside any range that has been set
- An unset filter is `''`, not an `'all'` option: the option list holds only real
  values, and `FilterSelect` puts the clearing row (`Any status`) on top itself.
  `''` is what Clear all restores and what the "is anything filtered" check reads

### Inputs
- Every bordered control shares one set of states, in `src/app/components/shared/fieldStyles.ts`:
  `CONTROL_BASE` holds the surface, border and states; `FIELD_BASE` is that plus
  the field text and placeholder colours. Fields take `FIELD_BASE`, outline
  buttons and dropdown triggers take `CONTROL_BASE`, and the usage adds only
  size, radius and width: ``className={`${FIELD_BASE} h-9 w-full rounded-lg px-3 text-[13px]`}``
- `CONTROL_BASE` carries no text colour on purpose, so a usage can set its own
  without fighting a utility of equal weight
  | State | Style |
  |---|---|
  | Default | `bg-white` + `border-[#e5e7eb]` |
  | Hover | `border-[#cad5e2]` |
  | Pressed | `border-[#0a2333]` + 2px `#0a2333`/10 ring, for the length of the press |
  | Keyboard focus | the same, via `focus-visible` — never plain `focus`, which
    would leave the ring on the control after a mouse click |
  | Dropdown open | `CONTROL_OPEN`, held while the menu is open |
  | Disabled | `bg-[#f9fafb]`, `text-[#9ca3af]`, no hover |
- A filled button (primary, pill-active) takes `FILLED_STATES` instead: it has no
  border to darken and a navy ring is invisible on navy, so it rings outside
  itself with a white offset
  | Read-only | `FIELD_READONLY` on a plain `div`, not an input — nothing to click or tab into |
- Never style read-only with the `read-only:` Tailwind variant: `:read-only` also
  matches `<select>`, so it greys out every dropdown built on `FIELD_BASE`
- Dropdowns use `Select` from `src/app/components/shared/Select.tsx` — never a bare
  `<select>`, whose arrow is drawn by the browser and differs per platform
- Always include `font-['Cabin',sans-serif]` on inputs

### Icons
- Library: Lucide React only
- Size: `14` or `16` for inline/UI icons, `20` for nav/toolbar
- Inactive nav icons: `text-[#45556c]`
- Active nav icons: `text-[#0a2333]` (on a `bg-gray-100` button, label `font-semibold`)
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
- Nav active and nav hover are separate tokens that happen to share the same value
  (`gray-100`) — keep them as separate classes so either can change independently
- The nav active surface does not replace `#0a2333` anywhere else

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
    ui/                       # shadcn/ui primitives — do not edit
    docs/                     # Dev documentation views
```

New features go in `src/app/components/<feature-name>/`.

---

## Rules
- Never edit files in `src/app/components/ui/` — these are shadcn primitives
- Always wrap new top-level views in `<AppProvider>` (done in App.tsx)
- No router — use `activeView` state pattern
- No dark mode implementation — ignore dark variants
- Figma references live in `figma references/` — check them before building any new UI
- Do not add comments unless logic is non-obvious
- Do not add error handling for impossible scenarios
- Do not create helper abstractions for one-off use
