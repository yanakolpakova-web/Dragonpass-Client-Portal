# Migration: shadcn + Tailwind → Ant Design 6

The plan and the running state of the port. A new session should be able to read
this file and pick up where the last one stopped.

**Branch:** `ant-design`, cut from `yana` at `7fe89a5` on 9 Dec 2026
**Restore point:** branch `before-ant-migration` → `5a35bc6` (20 Oct 2026), the
prototype as it stood before any of this. `git switch before-ant-migration` to
look at it, `git switch yana` to come back.
**Rule:** nothing is pushed, merged or published without Yana saying so.

**Published since 23 Dec 2026** (D196), from `main` on GitHub:

| Address | What it is |
|---|---|
| https://yanakolpakova-web.github.io/Dragonpass-Client-Portal/ | the prototype, current version |
| …/before/ | the prototype of 24 September, tag `before-ant-design`. September on purpose, not the last version before Ant (Yana, 23 Dec) |
| …/storybook/ | Storybook |

The repository is public, so the **local** `ant-design` is never pushed: it and
its history carry `tasks/`. What goes out is the local branch `github` — the
same tree without the working documents — to both `ant-design` and `main` on
GitHub. A push to `main` publishes all three addresses.

---

## Where we are

| Stage | What it is | State |
|---|---|---|
| 0 | Survey, style inventory, **approved style set**, component map, "before" baseline | done |
| 1 | Ant 6 installed, ConfigProvider theme, showcase page, measured comparison | done |
| 2 | Pilot: one screen ported end to end | done |
| 3 | The rest of the screens, then shadcn + Tailwind removed | **shadcn gone (D43); every table on Ant's `Table` (D193); Tailwind stays for now, for layout and spacing (Yana, 23 Dec, D195)** |
| 4 | Storybook | **done (D46, D47, D58): 34 component pages — Docs, a Playground, then the stories worth a page — and six under Foundations (D87)** |
| 5 | CLAUDE.md rules + a check script that fails on off-theme values | **done (D192): `npm run check`, run before every build** |

**Where stage 3 stands, 23 Dec.** Every shadcn primitive is deleted and 35
packages left `package.json` with them; nothing in the tree depends on Radix.
The last 14 unused ones went on 23 Dec (D194): MUI and Emotion, react-dnd,
react-router and the rest. `npm run typecheck` reports one error, in
`ProductDetailView`, which Yana has asked to leave alone.
What is still Tailwind: every layout and every colour written as a utility in a
`className`, plus `cn` (`shared/cn.ts`), which exists to merge those utilities
and goes when they do. Decisions D1–D43 are in `decisions.md`; the measured
comparison is `migration/compare.html`.

The two things once deferred are done as far as they go:

- **The charts stay on Recharts** — Ant has none. Their colours are the `chart`
  tokens (D143, D185), with no hex left in `charts/`
- **The builder's canvas and widget library keep their own drag and layout** —
  Ant has nothing for either. What they hold is shared: `DropZone` (D142),
  `Table`, `Pagination`, `Badge`, `IconButton`, `SearchInput`

---

## Stage 0 — done

Nothing in the prototype was changed. What was added, all new files:

- `MIGRATION.md`, `decisions.md` — this plan and the decision log
- `migration/style-inventory.md` — the survey: every colour, size, radius, height
  and font in the prototype, counted, with its source
- `migration/archive/first-proposal.md` — **the proposed set**: palette, type sizes, spacing,
  radii and shadows collapsed to one value per role, every value in the code
  mapped onto it, and the screens where that would change what you see. 68
  colours → 37, twelve type sizes → nine, six shadow levels → four; spacing and
  radii unchanged. Seven questions at the end. This is the file to rule on, and
  once ruled on it — not the prototype's code — is what the theme is built from
- `migration/component-map.md` — every prototype component → its Ant 6 equivalent,
  or "no Ant equivalent, build on theme tokens"
- `migration/shots.mjs` — the screenshot harness (see below)
- `migration/baseline/before/` — 25 PNGs at a true 1440×900, the reference every
  later stage compares against

### The screenshot harness

`migration/shots.mjs` drives headless Chrome over CDP. No new dependency: it uses
the Chrome already on the machine and Node's built-in WebSocket.

```bash
npm run dev          # in one terminal
SHOTS='[{"name":"01-analytics-overview","steps":[]}]' OUT=migration/baseline/before node migration/shots.mjs
```

Each shot reloads the app, clears `localStorage`/`sessionStorage` so every shot
starts from the same state, runs its click steps, then prints a text probe (the
page heading, any open dialog, how many layers are open) before writing the PNG.
The probe is what proves a screenshot shows the screen it claims to — file size
alone does not.

`OUT` sets the output folder, `APP` the URL. Steps are `{"click": "<visible text>"}`
or `{"sel": "<css selector>"}`, plus optional `wait` in ms.

### What the baseline covers

14 screens: Analytics, Orders, Benefits Usage, Benefit Activation, the 8 Settings
sections, Dev Docs, Dashboard builder.

11 states: rail collapsed, account menu, top-bar scope menu, dashboard ⋮ menu,
date-range open, export options modal, Test mode, Orders detail panel, Orders
filter open, Invite-member modal, Orders export modal.

Verified: every shot's heading was read back from the DOM and matches its name.
Console during capture: clean, except one pre-existing React warning (below).

### What the baseline does NOT cover yet — needs Yana's call

- **Hover and focus of every control.** A static PNG per control across 130 files
  is a large job, and stages 2 and 3 re-capture these per screen anyway. See
  "Open question D".
- **The paywall modal.** Clicking a PRO-marked control in the default account
  state opens the real feature, not the paywall, so the paywall needs a specific
  account state set up first. See "Open question E".
- **Error states.** None were found reachable from the UI; if they exist, they
  need to be named.

### Pre-existing console warning (present before any migration work)

```
Warning: Function components cannot be given refs …
  at DialogOverlay (src/app/components/ui/dialog.tsx:62)
  … at PaywallModal (src/app/components/paid/PaywallModal.tsx:300)
```

It came from the shadcn `ui/dialog` wrapper. **Gone since D42**, when every
dialog moved to Ant's `Modal`, and the file itself is gone since D43. Kept here
as the record that it was never ours.

---

## Settled on 9 Dec 2026

**A. Uncommitted work — done.** The tree held 52 modified files, 2 deleted and 63
untracked paths. Committed on `yana` as two commits and pushed to GitHub:

- `2116acb` — the prototype source (120 files, +15,201 lines): paid/free marks,
  Export Management, Benefit Activation, dashboard sharing, Settings rebuilt
  around eight sections, the shared control states, `timeSeries.ts`, the
  `usertest` and `deck` entries, and CLAUDE.md's new rules
- `7fe89a5` — the UEP-5378 working documents (18 files)

**B. Base branch — `yana`.** `main` was 5 commits behind it, so branching from
`main` would have dropped them. `ant-design` is cut from `yana`.

**The baseline PNGs are committed** (7 MB in `migration/baseline/`). If that turns
out to be unwanted they come out in one commit; the harness regenerates them.

---

## Stage 0 is closed. Stage 1 can start.

The style set is settled across **D6-D14** in `decisions.md`, and the result is
`migration/tokens.json`, every value checked to resolve against
`primitives.json`. It began as 45 tokens and has grown since: the file is the
current list. That file is what the Ant theme is
built from.

**Type:** seven steps, 10/12/14/16/20/24/28. **Controls:** 36px, button and field
always equal (this line said 40px until D202). **Colour:** tokens named after the
product.
**Palette:** nine scales, eight Tailwind v4 plus Emerald v3 for the brand accent.

### Deferred on 9 Dec, all three since closed

- **Charts — done.** On the `chart` tokens (D143, D185).
- **The dashboard builder — done**, including the widget drop-zone fill:
  `DropZone` (D142).
- **Badges in tables becoming plain text — settled.** The benefit on Orders is
  text (D113); a role on Settings · Team stays a neutral badge (D138).

### One small thing never explicitly confirmed

Shadows fold from six levels to four (`archive/first-proposal.md` §1.5). Nobody objected and
nothing depends on it, but it was proposed rather than ruled on. Radii do not
change at all.

**D. Depth of the hover/focus baseline** — see above.

**E. How to reach the paywall state** — see above.

**F. Charts — settled.** Ant has no chart components, so Recharts stays and reads
the `chart` tokens (D143, D185).

**G. Review cadence for Stages 2 and 3** — decided at the end of Stage 1, per the
brief. If Yana reviews everything at the end, Stages 2 and 3 run without stopping,
each screen is checked against the agreed steps, and the screenshots and per-screen
reports collect in one folder.

**H. "If I make edits to main while the work runs."** The brief says to carry them
into the branch and re-shoot the "before" baseline for the changed screens. Note
the design work is on `yana`, not `main` — `main` is behind it. Confirm that
`yana` is meant.

---

## Standing rules for this migration

- Stop after Stages 0 and 1 without fail and report: what was done, why,
  before/after screenshots, questions. Do not continue without an explicit OK.
  How Stages 2 and 3 are reviewed is agreed at the end of Stage 1.
- Everything on the `ant-design` branch. Never push, merge or deploy unasked.
- Commit after every step so a new session resumes from the same place.
- The prototype defines the screens, their structure, copy, states, transitions
  and styles. Port them; do not improve them. Every deviation gets written down
  with its reason.
- **Exception: the styles tidied up in Stage 0.** Those visual changes are
  expected. They go in `decisions.md` and are marked separately in every
  before/after comparison, so they are never mistaken for mistakes.
- Until Yana has ruled on a behaviour, keep Ant's (hover, motion, how menus and
  modals open) and match the look through the theme alone. Every such difference
  goes on the list for her.
- If Yana edits the prototype while the migration runs, carry those edits into the
  branch before the next stage and re-shoot the "before" baseline for the screens
  they touched.
- "Done" means verified in the browser: values measured, screenshots taken,
  console clean. "It builds" and "it should work" do not count.
- Every report marks what was checked (measured, opened, compared) and what is
  only assumed.


## Looking at the work

`migration/compare.html` is the before/after page. Open it at
`http://localhost:5173/Dragonpass-Client-Portal/migration/compare.html` while
the dev server is running — the base URL matters, a bare `/migration/...` is a
404.

It pairs each of the 25 screens: pre-Ant on the left of the line, current on the
right, dragged to compare. Both sets are shot by the same script, by the same
steps, with animations off, so a difference on the page is a difference in the
code. Each card says whether that screen changed and what to look at; a red box
marks the difference when it is local, and is left off when the whole frame
shifted, where it would only outline everything.

Regenerate it after a new shoot — the generator is inline in the commit that
added it, and the numbers come from `migration/compare.py`.
