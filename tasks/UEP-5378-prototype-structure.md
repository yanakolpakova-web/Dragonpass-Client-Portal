# UEP-5378 — how the prototype is put together

Written 4 Dec 2026, before any design work. The question behind it: five tenant
states have to be shown, and Track A asks for "one click-through prototype" —
how do both fit?

---

## "One prototype" is a delivery constraint, not a structural one

It means one link Yasin can open, not one flow that walks all five states. A
cover frame with links into each section satisfies it.

§2 Track A supports this reading. Its deliverables are "Component set, the four
states per entry, the paywall modal, the locked page, banner states, **and** one
click-through prototype" — separate line items. The prototype sits alongside the
states; it is not the container for them.

## Only one of the five states is a journey

Free → trial is a real sequence with cause and effect: click a marked control,
read the offer, confirm, watch it resolve, land in the trial. Whether that reads
well cannot be judged from static frames, so it has to be clickable.

The other four are conditions, not journeys. Trial expired, subscribed and
subscription expired are arrived at because a date passed or because someone paid
offline — the tenant never clicks their way in. Building navigation to simulate
the passage of time spends effort on something that, in the product, simply *is*.

So the five states do not need five flows. They need one flow, two short ones,
and a board.

---

## Build order

**Components first.** §4 already asks for the marks to be "built once as a
component set and reused". Done properly, the state question mostly dissolves:

- the mark is one component with variants (PRO badge / lock + PRO / none);
- each paid control is a component with a `state` property — free·unentitled,
  trial, trial expired, subscribed, subscription expired.

Then the state board is **25 instances rather than 25 frames**: a copy change
propagates, and adding a sixth control later is one component, not five new
screens. Built the other way round, every later change is a five-place edit.

---

## Page structure

### 1. Cover

Links into each section below. This is the URL that gets sent.

### 2. Flow — starting a trial

The one real click-through:

Analytics as a free tenant → per-card download icon → paywall modal → confirming
state → trial active, banner up → Settings showing the trial dates.

### 3. Flows — the two blocked clicks

Two frames each, enough to demo the click without pretending it is a journey:

- trial-expired control → trial-ended modal;
- subscription-expired control → subscription-expired modal.

### 4. State board

A flat grid. Five controls down, five states across.

| Control | Free · unentitled | Trial | Trial expired | Subscribed | Subscription expired |
|---|---|---|---|---|---|
| Analytics — per-card download icon | | | | | |
| Analytics — header download | | | | | |
| Analytics — header share | | | | | |
| Orders — Export button | | | | | |
| Benefit detail — Export button | | | | | |

Three distinct visuals across the five columns: PRO badge, no mark, lock + PRO.
The two expired columns share a visual and differ only in the copy behind the
click — which is the detail most likely to be misread, and the reason the board
is worth drawing at all.

This is also what developers build from. They implement conditions, not
journeys.

Note the five controls are not §5.1's five: the Export Management nav row and
page come out (decision 1), the two header icons count separately, and the
benefit detail Export comes in (decision 3).

### 5. Modals

All variants side by side — five offer titles, confirming, failure,
trial-ended, subscription-expired. Two of them wired to the board's expired
controls so the click can be demonstrated.

### 6. Banner and Settings

Banner states stacked: trial, returning one day before the end (not
dismissible), expired. Settings plan-row specimens: Free, Trial · ends {date},
PRO with paid expiry, Free · trial ended {date}.

---

## The alternative, noted and not taken

Figma variables — a `tenantState` enum with conditional navigation and
variant binding — would give a genuine single flow with a state switcher the
reviewer flips at any point. It works. It is also slow to build, brittle when
the structure changes, and reviewers routinely fail to find the switcher and
conclude the prototype is broken.

Keep it in reserve unless Yasin asks to toggle states live.
