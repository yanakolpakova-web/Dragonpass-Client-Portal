# Component map — prototype → Ant Design 6

Every building block in the prototype, and what it becomes. Three outcomes:

- **Ant** — an Ant component does the job; the row says which, with the props that matter.
- **Ant + wrapper** — Ant underneath, but a thin component of ours keeps a prop
  shape or a behaviour the prototype relies on.
- **Ours** — Ant has nothing for it. We keep our own component, and it reads its
  values **only** from theme tokens (CSS variables or `theme.useToken()`), never
  from numbers written into the file.

---

## What is actually in use — the survey behind this map

Counted across the 130 app source files on 9 Dec 2026.

### shadcn: only 3 components are used, out of 44

| Primitive | Files importing it |
|---|---|
| `ui/dialog` | 14 |
| `ui/sheet` | 2 |
| `ui/tabs` | 2 |
| `ui/utils` (the `cn()` helper, not a component) | 10 |

The other 41 primitives — accordion, calendar, carousel, command, drawer, form,
menubar, navigation-menu, resizable, sidebar, slider, table, … — are generated
Figma Make scaffolding that nothing imports. About **5,100 lines of dead code**
that can be deleted without replacing anything.

So the shadcn part of this migration is three components wide: Dialog → `Modal`,
Sheet → `Drawer`, Tabs → `Tabs`.

### Other libraries, and whether they stay

| Library | Used in | Verdict |
|---|---|---|
| `lucide-react` | 83 files | **Stays.** Passed to Ant through `icon` props. |
| `recharts` | 2 files (`charts/`) | **Open — see "Charts" below.** |
| `sonner` | 1 file (`shared/Toasts.tsx`) | Replace with Ant `message` / `notification`, or keep. **Open.** |
| `exceljs` | 1 file (activation user-list template) | **Stays.** Not a UI concern. |
| Native HTML5 drag-and-drop | `DashboardCanvas.tsx` | **Stays.** Ant has no DnD. (`react-dnd` is in package.json but only a documentation file imports it.) |
| `@mui/material`, `@mui/icons-material`, `@emotion/*` | **0 files** | **Deleted, D194.** |
| `react-router` | **0 files** | Delete. Navigation is `activeView` state in `App.tsx`. |
| `cmdk`, `vaul`, `react-day-picker`, `react-hook-form`, `embla`, `react-slick`, `react-popper`, `input-otp`, `next-themes`, `react-resizable-panels`, `date-fns`, `motion`, `class-variance-authority`, `tailwind-merge` | only by the dead `ui/` primitives, or 0 files | **Deleted, D43 and D194** — except `tailwind-merge`, which `cn` uses. |

---

## Layout and shell

| Prototype | → | Ant 6 | Notes |
|---|---|---|---|
| `shared/PageShell.tsx` | Ant | `Layout` + `Layout.Sider` + `Layout.Content` | The shell is `flex h-screen overflow-hidden`; Ant's Layout is flex too, so this maps cleanly. |
| `TopBar.tsx` | Ant + wrapper | `Layout.Header` | Header content stays ours: logo, two scope `Select`s, search `Input`, two inline stats, language `Select`, Production/Test `Segmented`, notification `Badge`. `headerHeight: 64`, `headerBg: #fff`, bottom border via override. |
| `IconNav.tsx` | Ant + wrapper | `Menu mode="inline"` inside a collapsible `Sider` | **The highest-risk row.** See "Where Ant will fight us" below. |
| Account block at the bottom of the rail | Ours | — | Pinned `absolute bottom-0`, 52px, avatar + two lines + `Dropdown` for the Log out menu. Ant's Menu cannot pin a non-item to the bottom. |
| Rail collapse toggle | Ours | — | A circular button half-overlapping the content edge. Ant's `Sider` trigger is a full-width bar at the bottom; set `trigger={null}` and keep ours. |
| `shared/PageHeader.tsx` | Ours | — | Ant removed `PageHeader` in v5. Title 22/700 + description 13/`#6a7282`, built on tokens. |
| `shared/SectionHeading.tsx` | Ours | — | 15px/700 heading that sits *above* a card, often with controls on the same row. |
| `shared/Card.tsx`, `shared/PanelSection.tsx` | Ant | `Card` | `bodyPadding: 20`, `borderRadiusLG: 12`, no shadow. |

## Controls

| Prototype | → | Ant 6 | Notes |
|---|---|---|---|
| `shared/Button.tsx` | Ant | `Button` | `type="primary"` navy; `default` = our outline; `variant="text"` → `type="text"`. `controlHeight: 36`. |
| Borderless icon button | Ant | `Button type="text" icon={…}` | 36×36, `rounded-md`, hover `gray-100`. |
| `shared/SearchInput.tsx` | Ant | `Input` with `prefix` | Not `Input.Search` — the prototype has no search button. |
| `shared/Select.tsx` | Ant | `Select` | Exists only because a bare `<select>` draws a platform arrow. Ant's Select removes the reason for it. |
| `shared/FilterSelect.tsx` | Ant + wrapper | `Select` | The trigger **hugs its label** (`Status`, then `Status: Failed`). Ant's Select is a fixed-width field. Needs `labelRender` + `variant`, or a `Dropdown` + `Button`. **Decide in the pilot.** |
| `shared/DateRangeFilter.tsx`, `DateRangeSelector.tsx` | Ant + wrapper | `DatePicker.RangePicker` | Ant 6 needs a date library adapter. The prototype uses none for this. **Open: dayjs (Ant's default) or the `date-fns` adapter.** Also: either end of the range can stand alone here. |
| `shared/SegmentedToggle.tsx`, `GrainToggle.tsx` | Ant | `Segmented` | Selected segment = `bg-gray-100` + navy semibold, **not** a filled primary. Count badges on segments stay ours via `label` nodes. |
| `shared/Badge.tsx` (status) | Ant + wrapper | `Tag` | 10px/600 uppercase pill, no border. The three `Tag` font tokens do not exist in Ant 6 — they go to overrides. |
| `shared/PaidMark.tsx` (PRO) | Ours | — | Deliberately has no `disabled` prop: a paid entry is annotated, never switched off. Keep the component, colours from tokens. |
| `shared/TrialBadge.tsx`, `UpgradeCta.tsx`, `TestModeBadge.tsx` | Ours | — | Same reasoning. |
| Pagination | Ant | `Pagination` | `itemSize: 32`. |
| `shared/Skeleton.tsx` | Ant | `Skeleton` | Check the shapes match; the prototype has page-specific skeletons. |
| `shared/EmptyState.tsx`, `ComingSoon.tsx` | Ant + wrapper | `Empty` | `Empty` takes `image`, `description`, children — close enough; our wrapper keeps the 18px heading and 28px icon. |
| `shared/IconBox.tsx` | Ours | — | A tinted square behind an icon. |

## Overlays

| Prototype | → | Ant 6 | Notes |
|---|---|---|---|
| `ui/dialog` (14 files) | Ant | `Modal` | The whole modal surface of the product. Also removes the pre-existing React ref warning. |
| `ui/sheet` (2 files) | Ant | `Drawer` | `EntitlementManageSheet`, `BatchDetailDrawer`. |
| `orders/OrderDetailPanel.tsx` | Ant | `Drawer` | Currently a hand-rolled side panel. |
| `analytics/DashboardActions.tsx` (⋮ menu) | Ant | `Dropdown` + `Menu` | Trigger keeps `CONTROL_OPEN` while open — Ant needs `open` state wired to the trigger's class. |
| Top-bar scope menus | Ant | `Select` or `Dropdown` | Decide in the pilot. |
| `shared/Toasts.tsx` (sonner) | Ant | `App.useApp().message` | **Open:** the prototype's toasts are bottom-centre. Ant's `message` is top-centre by default; placement is configurable but the shape differs. |
| `Toast.tsx` | Ant | same as above | A second, older toast. Check whether it is still reachable. |
| `UnsavedChangesDialog.tsx`, `DeleteConfirmDialog` | Ant | `Modal.confirm` or `Modal` | Three-way choice (Save / Discard / Cancel) — plain `Modal` is likelier than `confirm`. |
| `IconNav` tooltips | Ant | `Tooltip` | Shown only when the rail is collapsed. |

## Data display

| Prototype | → | Ant 6 | Notes |
|---|---|---|---|
| **All tables** | Ant | `Table` | **Done, D193: `shared/Table.tsx`.** What it replaced: **The biggest single change.** Orders, Team, Roles, Exports, API keys, the activity table — none of them are `<table>` elements. They are `div` grids built with flex. Verified in the browser: on Orders, `document.querySelectorAll('table').length === 0`. Each becomes `columns` + `dataSource`, row click via `onRow`. Expect this to take most of Stage 3. |
| Table row click → detail | Ant | `Table onRow` + `Drawer` | |
| `charts/ChartVisualizations.tsx`, `ChartPrimitives.tsx` | **Open** | — | See below. |
| `DashboardCanvas.tsx` widgets | Ours | `Card` for the frame | The canvas, drag-to-place and resize stay ours. |
| `WidgetLibrary.tsx` | Ours | `Card` + `Collapse` for groups | |
| Progress / usage bars (entitlements) | Ant | `Progress` | Check the prototype's bar is not a custom shape first. |
| Avatars | Ant | `Avatar` | Account block, team list. |
| File upload (`UploadUserListModal`) | Ant | `Upload.Dragger` | Compare against the prototype's drop zone. |

## Charts — needs your decision

Ant Design itself has no charts. Two options:

**A. `@ant-design/charts`** (G2/G2Plot under the hood). Same family, reads an Ant
theme, actively maintained. Cost: `ChartVisualizations.tsx` + `ChartPrimitives.tsx`
(~740 lines) are rewritten, and every chart is re-checked against the baseline. The
prototype uses Line, Bar, Area, Composed, Pie and Funnel charts plus a custom
tooltip and legend — Composed (bars + line on one axis pair) is the one to verify
first, since it is the least standard.

**B. Keep Recharts**, feed it colours from the theme. Cost: near zero now; the
product carries a second charting library, and chart styling lives slightly apart
from the Ant theme.

**Recommendation: B for now, A as its own task if the developers want one library.**
Charts are not what this migration is about, and rewriting them would mix a
visual-language change with a data-rendering change in the same stage.

---

## Where Ant will fight us — check each of these by measuring, not by eye

| # | Behaviour | Prototype | Ant 6 default | Plan |
|---|---|---|---|---|
| 1 | Selected nav item | `bg-gray-100`, navy text, semibold | a tint derived from `colorPrimary` — here a navy-grey | Set `Menu.itemSelectedBg` / `itemSelectedColor` explicitly. Named in the brief as the thing most likely to go wrong. |
| 2 | Control height | 36px everywhere | 32px | `controlHeight: 36` |
| 3 | Radius | 8 controls / 12 cards | 6 / 8 | set all four radius tokens |
| 4 | Bordered control hover | border darkens to `#cad5e2`, background unchanged | border takes a primary tint | set `hoverBorderColor` per component |
| 5 | Focus ring | 2px `#0a2333` at 10%, `focus-visible` only | `colorPrimaryBorder` + its own outline | set `activeShadow`; check keyboard vs mouse focus separately |
| 6 | Shadows | none on containers | `boxShadow` on cards, buttons | `boxShadow: 'none'`, `primaryShadow: 'none'`, `defaultShadow: 'none'` |
| 7 | Menus and modals opening | instant | fade + zoom motion | decide once: keep Ant's motion, or `motion: false` |
| 8 | Table header | 11px/600 uppercase, 0.55px tracked, `#f9fafb` fill | 14px normal | tokens get the colours; the typography needs an override |
| 9 | Tag typography | 10px/600 uppercase pill | 12px, bordered, square-ish | `tagFontSize` etc. are **not** valid Ant 6 tokens — overrides |
| 10 | Tabs | underline, 13px, navy ink bar | larger type, primary ink bar | `Tabs` tokens |
| 11 | Tailwind vs Ant specificity | — | the two override each other unpredictably while both are installed | CSS layers: `StyleProvider` with `layer`, and `@layer theme, base, antd, components, utilities;` for Tailwind 4 |

---

## Prototype-only — these do **not** go to Storybook, and are not product UI

Flagged separately because the brief asks for it.

| What | Where | Why it exists |
|---|---|---|
| Production / Test toggle | `TopBar.tsx` + `contexts/EnvironmentContext.tsx` | demonstrates the environment switch |
| Test-mode banner and badge | `shared/TestModeBanner.tsx`, `TestModeBadge.tsx` | follows from the toggle |
| Usability-test harness | `contexts/TestScopeContext.tsx`, `contexts/ActionsVariantContext.tsx`, `src/usertest/` + `usertest.html` | the build a test participant opened; makes out-of-scope modules inert |
| Printable deck | `src/deck/` + `deck.html` | renders Dev Docs frames at true 1440×900 for print |
| Dev Docs | the floating launcher in `App.tsx`, `components/docs/` | developer handoff documentation inside the prototype |
| `DASHBOARD_BUILDER_DOCUMENTATION.tsx` | `src/app/` | 715 lines, documentation, not a screen |
| Hidden nav items | `IconNav.tsx` — Dashboards (`analytics`), Members | later-release scope |
| `components/figma/`, `components/brand/` | — | prototype assets |

**Not yet classified — your call:** the top bar's *All projects* and *Web portal*
scope selectors, and the *EN* language selector. These look like real product
controls rather than demo switches, but nothing in the code says so. The brief
mentions a "role picker" as demo-only; I did not find one — the account block's
menu holds only *Log out*, and the role (`Admin`) is display text.
