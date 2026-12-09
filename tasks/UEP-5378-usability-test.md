# UEP-5378 — usability test build

A second build of the prototype, for an unmoderated study on usertesting.com.
It is **not a copy of the codebase**: `usertest.html` is a second Vite entry
over the same `src/app/` components, so a change to the design shows up in the
next session and a finding from the test lands in the prototype. Deleting
`src/usertest/`, `usertest.html` and the `build.rollupOptions` block in
`vite.config.ts` removes it entirely.

---

## The link

```
<host>/Dragonpass-Client-Portal/usertest.html?v=icons
```

Everything the study varies is in the URL, because a participant gets one link
and nothing else — there is no settings screen to reach and nothing to carry
between sessions. A reload is a full reset, so sessions can't contaminate
each other.

| Parameter | Values | Default | What it changes |
|---|---|---|---|
| `v` | `menu` · `icons` | `menu` | Alternative 1 (⋮ menu) or Alternative 2 (divider + four icon buttons) |
| `badge` | `word` · `crown` | `crown` | The PRO pill as built, or the crown variants under test |
| `plan` | `free` · `trial` · `trial-expired` · `subscribed` · `subscription-expired` | `free` | The tenant's commercial state |
| `lock` | `1` | off | Forces the lock back after expiry — the option-A/B reading |
| `intro` | `0` | on | Skips the scenario screen (for your own run-throughs) |

**The two cells:**

- Alternative 1 — `usertest.html?v=menu`
- Alternative 2 — `usertest.html?v=icons`

---

## Study design

**Run it between subjects.** Each participant sees one layout, never both.
Shown both, a participant compares two designs — which is a preference
question, and preference is the one thing a usability test is worst at
answering. One layout each measures what you actually want: whether the mark
gets noticed before it is clicked.

**Vary one thing.** `v` is the study's variable. Leave `badge` on its default
for every cell — if layout and badge style move together, a difference between
cells cannot be attributed to either. If the crown is itself in question, that
is a second study (or a preference prompt at the end of this one, after the
tasks are done and the behavioural data is already recorded).

**The intro screen says nothing about plans, badges, upgrades or money**, on
purpose. The first thing this study measures is whether a mark is noticed
unprompted, and one sentence naming it answers the question before the session
starts. The same goes for your task wording: see below.

### Tasks

Write them as outcomes, never as controls. "Export this dashboard" is a task;
"click the export button" is an instruction, and "find the PRO badge" destroys
the study.

1. *You want to send this month's figures to your manager. Do what you'd
   normally do.* — reaches Share or Export, whichever they pick.
2. *Your manager asks for the Engagement Rate figure on its own.* — reaches the
   per-widget export, which is marked on every card.
3. After they hit the paywall: *What do you think happened? What would you do
   next?* — the one that tells you whether the modal reads as a wall or a door.

### What to watch for

- Do they pause on the mark before clicking, or discover the gate only by
  hitting it?
- Do they read the badge as "costs money", as "locked", or as decoration?
- In `v=icons`, do four unlabelled icons get identified correctly at all —
  separately from whether the mark is understood?
- At the paywall: do they understand what's included, and that the trial is
  free and cardless?

---

## What a participant can and can't do

The test has one subject, so everything that leads away from it is **inert**:
it is still on screen, still looks live, and does nothing when clicked. Not
hidden and not greyed out — a rail with half its items disabled tells the
participant what the study is about by elimination, and a header missing its
controls is no longer the header being evaluated.

### Live

| | |
|---|---|
| Share and Export | icon buttons, menu rows, and every widget's export icon — the subject of the test |
| The paywall | opens on a blocked click; Start free trial works and runs the action that was blocked |
| Copy link | in the share modal |
| Date range | filters as it does in the product |
| Dashboard tabs | all six, including Partner Performance |
| Settings → Plan | reachable, and shows the plan state the link set |
| Settings → Export Management | reachable, **starts empty** — no tasks, as a tenant who has never exported would see |
| Export, during the trial | creates a task, shows the corner tray, and Go to Export Management navigates there |
| Download, on a task | shows a "File downloaded" toast. **Nothing is ever written to the participant's machine** |

### Inert

| | |
|---|---|
| Production / Test | removed from the header entirely — a second, louder question about the account |
| Projects, Channel, Language | still in the header, menus don't open |
| Orders | no response |
| Benefits | no response, and the group doesn't unfold |
| Settings, other pages | the group unfolds, but only Plan and Export Management open |
| Daily / Weekly / Monthly | stays on Daily |
| + (new dashboard) | no response |
| Edit and Delete | no response, in the icon row and in the menu |
| Open shared link | no response — a new tab is a way out of the session |
| The plan switcher on Settings → Plan | hidden. A participant who found it could hand themselves PRO |

Also taken out: the Dev Docs button, so nobody lands in the frame deck
mid-session, and the share-link route, which is a page opened from outside the
product.

Added for the test: one custom dashboard, **Partner Performance**, as a tab.
The build opens on **Overview**, where a tenant opening the portal actually
arrives. The five system dashboards can be shared and exported but never
edited or deleted, so on the first screen the actions under test are Share and
Export — two, not four. The four-button row is a tab away.

Everything else behaves as the product does, which is the point: a click the
design did not anticipate gets the product's own answer, not a dead hotspot.

---

## Before it goes live

**The link is public.** UserTesting participants can't sign in, so the build
has to sit on an address anyone with the link can open. The data is all mock,
but the interface is Dragonpass's. Worth Yasin's OK before it's deployed
rather than after. `usertest.html` carries `noindex, nofollow` and none of the
Figma capture script the main `index.html` loads, so it won't be indexed — but
that is not access control.

**Where it goes.** `vite build` emits `dist/index.html` and
`dist/usertest.html` side by side, sharing the same JS and CSS. Wherever the
prototype is published today, the test build publishes with it, no extra
infrastructure.
