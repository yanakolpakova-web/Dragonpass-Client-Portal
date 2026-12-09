# UEP-5378 — what the 2 Dec call settled

Source: "Sync on Free & Paid Capabilities Design Task", 2 Dec 2026, 1h08m, Yana +
Yasin. Timestamps link into the recording.

Yasin committed to updating the requirements document and the Figma demo to match
these decisions, so **the brief as written is now stale in the places marked
below**. Until he resends it, this file is the newer source.

---

## Decisions that change the design

### 1. All exports now go to Export Management, and the module is no longer paid
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=342) · [and here](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=499)

Today only Orders export is asynchronous; Analytics and Benefits downloads go
straight to the browser. Yasin accepted the proposal to **route every export task
through Export Management** so the tenant sees one task list.

The consequence he drew himself: **Export Management must not carry a PRO badge
or a locked page**, because it will hold free exports (benefits activation)
alongside paid ones. The PRO tag moves onto the **Orders Export button** only.

This removes two items from §5.1 and all of §5.4 as written. The locked-page
design is replaced by a pop-up on the blocked button.

### 2. Analytics export is paid; benefits activation download is free
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=1406)

He first said the opposite and corrected himself. Final: **Analytics metric
download, Analytics page download, Analytics share and Orders export are all
Subscription. Benefit activation record download is Free** — deliberately, to
push clients to distribute benefits to their members.

### 3. The benefit detail Export stays paid
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=2714)

The Export button on a benefit's Recent activity block is "also from order
management data, so it's the same" — confirmed paid. So §5.1's inventory of five
entry points really is incomplete: this is a sixth, and it needs the same badge
and states.

### 4. The Analytics controls are built but not live
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=907)

Not "to be built". The work was finished, the developer left Dragonpass, the
remaining bugs were never fixed, so it never shipped. Target is **spring**.
Design specifies the marks; no build estimate hangs on us.

Open within this at the time: Yasin floated PRO on only the two header buttons,
or a hover tooltip. Yana pushed back — a tenant should know before clicking.
**Settled 4 Dec**; see *Settled in design, 4 Dec*.

### 5. A file outlives the trial
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=1785)

Three dates, and the edge case resolved in the tenant's favour: an export created
on day 89 keeps its own **30-day download expiry**, which wins over the trial end
date. Because Export Management is open to free tenants, files already produced
stay downloadable after the trial ends.

**Trial validity controls only the ability to start a new paid export.** This
reverses §2 ("files generated during the trial stop being downloadable") and the
expired half of §5.4.

### 6. "Export" vs "Download" become distinct words
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=1538)

Agreed convention: **Export** = creates a task in Export Management;
**Download** = file straight to the browser. Download Template stays a browser
download; the action inside Export Management stays "Download".

**Extended 4 Dec: distinct glyphs, not only distinct words.** Anything labelled
Export takes a document-with-an-arrow glyph, and the plain downward arrow is
reserved for files that really do go straight to the browser.

**Settled 8 Dec: that glyph is `FileDown`**, on every export entry the product
has, labelled or icon-only. A document with an arrow coming out of it is what
an export produces; the task behind it is the product's business, not the
tenant's. `FileOutput`'s sideways arrow read as "sent somewhere else" instead.
Download keeps the plain arrow, so the two stay tellable apart: a document with
an arrow **makes** a file, a bare arrow **moves** one that already exists. The
Orders Export button pairs "Export" with a download glyph today, so this changes
a live screen. An upward arrow was rejected: it reads as uploading, the opposite
journey. Held in `src/app/components/shared/actionIcons.ts` so the pairing is a
rule rather than a habit.

Yana's action: find a better label than "Export" for the task-creating action.

### 7. Custom dashboards are free, and hidden for now
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=2105) · [and here](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=2592)

Decided with Suhan: "+ New dashboard" only recombines existing metrics, so it is
**Free**, not PRO. Paid would apply only to genuinely new metrics, which no
client has yet (API channel has under 10).

The flow is confusing, both agreed. Until it is fixed the button is **hidden from
clients via backend permission control**. Yana's proposal to split a separate
Dashboard module from the five fixed tabs was accepted as correct but **deferred
to a separate backlog task**. Go-live target is January.

### 8. Four tenant states, not six
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=2994)

**Requested is removed** — tenants never request through the interface. **Trial
ending** is backend-side. The four: **Free, On trial, Trial expired, Expired**
(the last meaning a paid plan lapsed without renewal, which is not the same as
§7's fourth state "PRO").

### 9. The trial-ended message must not mention the account manager
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=3308)

Extensions exist — an account manager can have the enablement team add days — but
the interface says only that the trial ended. Yana raised that tenants then
cannot know an extension is possible; Yasin's decision is to keep that offline
deliberately.

### 10. 90 days, never "3 months"
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=3775)

"3 months can be 93 or 90, 91, 92." Duration is set **per project** in the
backend, default 90, customisable **before** the trial starts and **not during
it** — that rule goes into an SOP for the enablement team.

### 11. No add-ons, no reminder emails
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=3841) · [and here](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=3862)

No add-on requirements exist, so ADD-ON is out of this phase. Reminder emails
were dropped after Yasin and Suhan spoke that morning — an in-product pop-up is
considered enough. §6.2's email column goes away.

### 12. Plan and trial information live in General Settings
[jump](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=2932)

No payment module and no in-app upgrade entry: contract and payment happen
offline through the account manager, then the enablement team sets permissions.
Trial dates and contact details go in **General Settings**. Yana flagged that a
billing/invoice module will be needed once payments are automated, and that a
placeholder menu slot is worth reserving; Yasin agreed in principle.

**Amended in design, 8 Dec: Plan is its own page**, a row of its own in the
Settings list, directly under General Settings. The decision this amends is
that plan facts live in Settings and nowhere else, which still holds — only the
page changes. General Settings is a form about the organisation and the person
signed in, every field editable and a Save at the top; the plan is a set of
facts the tenant cannot change at all, and sitting under that Save implied it
was part of what Save would write. It is also the slot Yana's billing module
would grow from: *Plan* is where an invoice list or a payment method would
later belong, and that cannot be a block appended to someone else's form.

---

## The Analytics module, in one place

A cross-cut of the decisions above, for when you sit down to design Analytics.
Nothing here is new — the same calls, gathered by module.

### In scope

- PRO marking on the three paid controls: the **per-card download icon**, the
  **whole-page download** (a PDF of the open tab — Overview, Financial, Supply)
  and the **share** button, which generates a URL link. All three Subscription,
  confirmed at [23:26](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=1406) after Yasin first said the opposite
  and corrected himself.
- The five button specimens for each, and the paywall modal they open. The copy
  deck already carries the titles: `modal.title.metric` "Download this metric",
  `modal.title.export` "Export this page", `modal.title.share` "Share this page".
- Yasin's scoping at [20:03](https://app.bluedothq.com/preview/6b0fde355d203e9f274c51c6?timestamp=1203): "the only thing for design team
  for you guys to do is we may consider how we need to tell the clients the
  download functionality is a subscription functionality."

### Out of scope

- **Building the controls** — finished, the developer left, the bugs were never
  fixed, spring target. Decision 4.
- **What goes inside the exported file.** The field rules per metric go to the
  dev team; Yasin took that explicitly.
- **Custom dashboards as a paid feature.** Free, decided with Suhan. Decision 7.
- **Fixing the "+ New dashboard" flow.** Deferred to a backlog task, and hidden
  from clients via backend permission control until it is fixed.
- **Gating the data.** Reading dashboards, tabs, filters and date ranges stays
  free. Only the actions are marked.

### Where the document is now wrong

- §5.2 says Analytics exports are synchronous and never reach Export Management.
  After decision 1 they are tasks like any other.
- Which forces the labels: under decision 6, a control that creates a task in
  Export Management is an **Export**, not a Download. Nobody said this out loud
  on the call; Yana confirmed the rule on 4 Dec, so the Analytics metric and
  page actions are Exports. Share keeps its own verb — nothing is produced —
  and benefit activation's Download Template stays a Download, because that
  file still goes straight to the browser.
- §6.1's paywall scope list still names Export Management.
- §8 lists custom dashboards as PRO; decision 7 makes them free.

### Open for design

- **How to mark without noise.** Settled 4 Dec — see *Settled in design, 4 Dec*
  below. Short version: §4.1 had already decided it, and what Yasin floated on
  the call breaks his own rule.
- **Share links after expiry** — the one Analytics-specific item in Still open.

---

## Still open

- **Whether anything warns a subscriber before the subscription lapses.** Never
  discussed. A trial is announced for its whole life and escalates on its last
  day; a subscription runs silent to the end date and then lapses, so the first
  thing a lapsing subscriber hears is in the past tense. The design keeps the
  silence on purpose — renewal is the account manager's business, it is usually
  automatic, and a countdown on a subscription that renews itself would alarm a
  tenant who has nothing to do about it. §6.3's Active row ("no mark, no
  banner") is about the resting state and does not settle the thirty days before
  the date.

  The question underneath it is whether the portal can know a renewal is
  pending. Without that, any warning fires on exactly the tenants who least need
  one. If it can, a late, quiet banner is cheap — the component already renders
  a non-dismissible strip on the trial's last day.
- **Whether a lapsed subscriber may start a free trial.** Never discussed, on
  the call or since. The design assumes **no**: `offersTrial` returns false for
  `subscription-expired`, so a tenant whose subscription lapses is routed to the
  account manager exactly as a lapsed trial is, and the expired modal offers
  nothing else. Yana's read, 7 Dec: that is almost certainly right commercially,
  but it has never been agreed.

  It is not the same question as the lapsed trial's, which §2 settles with one
  trial per account. A tenant who bought the subscription outright has **never
  taken a trial**, so the rule that stops a second one does not apply to them at
  all — they are refused on the grounds that they have already paid, which is a
  commercial policy nobody has stated. Worth asking: does an unused trial
  survive a subscription?

  If Yasin says a lapsed subscriber may trial after all, the change is small —
  `offersTrial` gains one state and they see the offer modal instead of the
  expired one — but the state board, the banner and Settings → Plan would all
  show them as a tenant with a trial available, which is a different account
  than the one the deck currently draws.
- **Share links after expiry.** Share is paid, but nobody covered what happens to
  a link created during the trial once the trial ends — especially as the
  recipient may not be a portal user.
- **The entitlement contract.** Yasin: "I need to check this offline." Pending.
- **§5.1's wording for the Analytics entries.** The placement itself is settled
  (see "Settled in design, 7 Dec — the Analytics placement"), but "Analytics
  page header" describes a layout the product no longer has, and the document
  still needs updating. Yasin's to confirm, not to decide.
- **The `⋮` menu's Export row uses the download glyph** (`Download`, in
  `DashboardActions`). Under the 4 Dec naming rule that row creates a task in
  Export Management, so it should carry the export glyph and leave the arrow to
  real browser downloads. **Fixed 8 Dec**, with the rest of the menu.
- **Two banners stacked.** `TestModeBanner` occupies the same slot between the
  top bar and the rail. A trial tenant working in test mode gets both, costing
  roughly 100px of window. Worth looking at in situ before it ships; the two
  are at least distinguishable, since the filled amber strip means "what you
  are looking at is not real" and the white one means "this is how your account
  stands".

## Settled by the state model, 3 Dec

**Five button specimens, not four:** free·unentitled (PRO badge), trial (no mark),
trial expired (lock + PRO), subscribed (no mark), subscription expired (lock +
PRO). One expired visual with two copy variants — a lapsed trial and a lapsed
subscription look the same and read differently. Neither is ever offered a trial.

Lock **and** badge together, per the badge attachment's specimen. §5.5's "a lock
instead of the PRO badge" applied to the Export Management nav row, which no
longer carries a mark at all, so the two no longer conflict. (Their *placement*
changed on 4 Dec — see below.)

Applies to five controls plus the benefit detail Export confirmed paid on the
call. Account-manager contact is for **upgrading**; trial *extensions* stay
offline and unmentioned in the interface.

**The banner.** Persistent through the trial, not a reminder schedule — §6.2's
30/7/1-day milestones went away with the reminder emails. If the tenant dismisses
it, it returns once, one day before the trial ends, and is not dismissible then.

**The upgrade CTA during the trial** points at the account manager. Nothing is
requested or submitted through the interface.

**The paywall modal's scope list** follows the call, not §6.1: Analytics card
download, Analytics page download, Analytics share, Order export and the benefit
detail Export. Export Management is not listed, because it is free now. The
document still says otherwise and has not been updated yet.

**Modal specimens to draw:** the offer, the confirming state (spinner on the
primary button, §6.4 step 2), and the failure state — §6.4 step 5 keeps the modal
open, says the setup failed and offers **Retry only**, because the service rolls
back completely and no trial is consumed. Worth saying so in the copy, since one
trial per tenant makes a failed attempt look expensive.

**Subscription-expired copy** is ours to draft for now; see below.

## Settled in design, 4 Dec

**The marking question was never open.** §4.1 answers it: "One badge per
element. If a page contains five paid actions, each action carries its own badge
and the page header carries none." Badging only the two header buttons — what
Yasin floated on the call — is precisely what that forbids. So either §4.1
changes or every exportable widget on Analytics carries a badge; there is no third
option that keeps the rule. Nobody cited §4.1 on the call, which is why it felt
unresolved.

**Taking §4.1 as it stands: a badge per widget, so the badge has to be quiet.** PRO
is a **subtle violet**, `#ede9fe` on `#5b21b6`.

*(Superseded 7 Dec — it was navy at 8% until then. §4's "no new colour, no new
badge shape, no per-module variants" asks for the set to be built once in this
task and reused across the product, not for the palette to stay closed; Yana
settled that reading. Violet because every other hue already names a record's
status — green CONFIRMED and ENTITLEMENT, amber PENDING, TEST and the trial, red
CANCELLED, blue UNLIMITED, grey INACTIVE and AVAILABLE — so a commercial mark
borrowing one would read as a state of the data. One PRO badge, one colour,
everywhere: gated controls, Settings and the banner. The `tone` prop is gone
with it, since a second treatment for emphasis is how a product ends up with two
PRO badges meaning the same thing. Recorded in CLAUDE.md as a product token.)*

The supporting evidence, such as it is: GitLab's Pajamas asks for paid features
to be "visible but not punitive"; the badge literature holds that a mark
appearing on everything stops being read, and Baymard finds repeated callouts
measurably slow down scanning a list. None of it addresses a page of gated
controls on one screen directly — that case is undocumented, and the reasoning
above is ours.

**Built, not just decided.** The marks are components in the static prototype —
`src/app/components/shared/PaidMark.tsx`, `paidState.ts`, `TrialBadge.tsx`,
`UpgradeCta.tsx` — with the five states and the five controls laid out as a
board under Dev Docs → Paid & Free.

**The lock moved inside the badge.** The attachment's specimen draws it beside
the control — `lock · Export · PRO` — and built that way an icon-only control
carries three marks, two of them line glyphs of the same weight sitting next to
each other, which read as one garbled symbol rather than as action plus status.
§4.1's own words put the lock "in the slot the badge occupied", so the pill now
carries it: one glyph for what the control does, one pill for whether you may do
it. The badge is pinned to 18px so it is the same height locked or not, and
nothing shifts between states.

A combined glyph — an export icon with a lock in its corner — was considered and
dropped: it needs new artwork for every gateable action, the lock lands around
7px at icon size, and it welds "what this does" to "whether you may" so the two
can no longer be changed apart.

**An icon-only entry never moves.** Its badge is taken out of the flow and hung
off the control's left edge, so the button's own box is identical in all five
states. In flow, a badge pushed a card's export icon about 40px off the corner
it is pinned to, which meant a free tenant and a subscriber saw the same card
laid out differently. Labelled buttons keep the badge inside the button, per
§5.1 — a button may be as wide as its contents.

The one case floating does not solve by itself is two gated icons side by side,
which is the Analytics header: the share badge hangs left into the export
button. The gap between them has to clear the **widest** state, the locked
badge, which is 47px against the unlocked 34px — at a 46px gap the free state
cleared and the locked one overlapped by 7px, a fault that would only ever have
appeared on an expired tenant's screen. 64px holds all five. Worth checking
against the live header before it is final, since it is the one placement that
depends on what sits beside the buttons.

**Two places the brief disagrees with published practice**, both worth putting
to Yasin rather than deciding quietly:

- GitLab shows the tier badge *during* a trial — "For trials, the tier badge
  should always be displayed" — so a trial tenant can see which features will
  go away. We strip every mark during the trial and rely on the banner. A
  deliberate difference, but a contested one.
- GitLab says to "avoid placing badges inside buttons". §5.1 puts the PRO badge
  inside the Orders Export button, after the label, and that is what we built.

## Settled in design, 6 Dec

**The banner carries no colour of its own.** It is the neutral header surface,
and the state is told by the mark on its left: the amber TRIAL badge while the
trial runs, the locked PRO pill once it has not. That pill is the same mark the
gated controls wear, so the banner and the controls it explains are visibly
about one subject, and §4 gains no new colour. The end of the trial is marked by
taking the dismiss away rather than by turning the strip red — §4.2 refuses to
let a paid state look like a fault, and that holds for a banner as much as for a
button.

**Placement: full window width, below the top bar, above the rail.** The banner
is a fact about the tenant, so it sits at the top bar's scope. Inside a page
header it would read as a fact about Analytics and would have to be repeated on
every screen.

**It is a top-bar-family element, not a page one**, which decides two values
that look arbitrary otherwise: `px-6` (24px) and the subtle `#e2e8f0` bottom
border, matching `TopBar` and `TestModeBanner` rather than the page's `px-8`
and `#e5e7eb`. Drawn at page padding, its dismiss sat 8px inside the top bar's
rightmost control — two stacked full-width bars whose controls did not line up.
It has no corner radius and no side borders: it meets both edges of the window
and butts against the bar above it, so there is nothing to round.

**The dismiss rule needs no state of its own.** "Returns once, one day before
the end, not dismissible then" falls out of a single condition — the final day
cannot be dismissed — so an earlier dismissal simply stops applying and the
banner is back. No `hasReturned` flag, and nothing to reset when a trial is
extended: a tenant given more days correctly gets the dismissible banner again.

**The expired banner is dismissible and does not return.** Not specified
anywhere; drafted. An undismissable strip on every screen for a tenant who may
never upgrade is a permanent tax, and the paywall modal already explains the
state on every gated click, which is where the explanation is actually wanted.

**Two §9 banner strings restated**, both needing approval with the rest of the
copy:
- `banner.trial` was "PRO trial · ends {date} · {n} days left" — three facts
  with separators, which is a badge, not a sentence. The TRIAL badge already
  carries the day count, so the banner would have said it twice. The count stays
  in the badge; the date and the consequence go in the line beside it.
- `banner.expired` said Export Management locks, which decision 1 made false.
  Replaced with a short form of the paywall's expired body, so the two agree on
  what survives.

## Settled in design, 7 Dec

**Settings → Plan states facts; it is not a form.** Every other page in the
Settings list is full of editable boxed fields, so the plan rows are plain text
on the same 200px label column. Boxing them as read-only fields would have made
a settings page look half-disabled, when nothing here was ever editable.

**Three rows: current plan, period, account manager.** Decision 12 puts trial
dates *and* contact details here, and with no payment module and no in-app
upgrade entry there is nothing else for the block to hold.

**The plan row is a badge and nothing else**, and all three badges appear
there: Free, Trial · N days left, and the same violet PRO a gated control
wears. §6.3's Active row says "no mark, no banner", which is about the rest of
the product — a subscriber sees no PRO pills on their buttons and no trial
banner — not about the one row whose job is to name the plan. (Superseded the
earlier reading of 7 Dec, which kept PRO off this block; Yana, same day: one
PRO badge, one colour, every page, Settings included.) No lock once something
lapses: a lock marks an action you cannot take, and this block has none.

**No Start free trial button here**, however natural it looks on a plan page.
§6.3 starts a trial "from any paid entry", which is the point of the paywall:
the action you were trying to take runs the moment the trial begins. Started
from Settings, a trial begins with nothing happening, and the tenant has spent
their one trial watching a date change.

**The plan row is a badge, not a sentence — Yana, 7 Dec.** §6.3's "Shown as"
column pairs a plan with a date in one string ("Trial · ends on {date}",
"Free · trial ended on {date}"). The row now carries a badge alone and the date
sits on its own row below. **Three badges exist and no more: Free, Trial · N
days left, PRO.** Status reads the way every other status in the product reads,
and the end date stopped appearing in two rows at once.

**Both lapsed states wear the Free badge**, because that is what the tenant is
on: a trial or a subscription that ended leaves them on the free plan, and the
row below names which one ended and when. Nobody is shown a broken PRO.

**PRO in Settings is the same violet badge as everywhere else.** Beside the grey
Free badge the hue alone separates them, which is what the two states this block
exists to distinguish need. Free takes the grey pair `Badge.tsx` already uses for
AVAILABLE, not the INACTIVE pair, which means switched off.

**The period line names the thing and dates it**, so neither half repeats the
other: Trial period — 16 October – 14 January; Trial — Ended on 14 January;
Subscription — Expires on 14 January; Subscription — Ended on 14 January. A
tenant who has never started a trial has no period row at all. All four are
drafted.

## Settled in design, 7 Dec — the expired paywall

**The expired modal stops reusing the offer's body.** Same component, same
layout for both causes, but its own content. An offer argues for something the
tenant has never had and every line of its scope list is a promise; an expired
modal accounts for something they have just lost, and the identical ticked list
would read as "this is what you have" while naming the two things that stopped.

**Built around decision 5, because that decision is the good news.** The order
is what ended → what is still yours → what needs PRO, rather than the loss first
and the qualifications after. The status block is four lines and only two of
them are losses, which is the honest proportion: Analytics and Orders unchanged,
files already exported still downloadable in Export Management for their own 30
days, against new exports and sharing. §4.2 forbids a paid control that looks
broken; the same applies to the modal behind it, so the locked half is muted —
never struck through, never red.

**Two buttons, not one.** *Talk to your Account Manager* stays the primary (the
only route back to PRO; no second trial, ever) and *Go to Export Management*
becomes the secondary. The click that opened this was usually someone going
after a file, and after decisions 1 and 5 that file is very often already
sitting there, free. A modal whose only action is "go and talk to a human" sends
them away from the page that would have answered them. §5.4's locked page had a
navigational secondary too — "Back to Orders" — before the modal replaced it.

**The title carries the locked PRO pill**, the same mark that sat on the control
they clicked. The offer carries none: its whole body is the explanation.

**All of it is drafted copy.** §9 has nothing usable here. `locked.body.expired`
is written for a lapsed trial only and says the exported files stop being
downloadable and are then deleted — decision 5 reversed exactly that, decision 1
made Export Management free, so the one approved sentence is false twice over. A
lapsed subscription was never written at all. Neither variant mentions trial
extensions (decision 9).


## Settled in design, 7 Dec — the expired banner

**The expired strip has no words of its own.** It renders the paywall modal's
first line, the same two sentences: the fact and its date in the page's text
colour, the consequence behind it in the supporting one. The banner announces
the change and the modal is where the tenant meets it, so two separately worded
accounts of one change were two chances to disagree. `bannerExpired` is deleted;
Yasin approves one pair of sentences instead of two, and a correction to either
lands on both surfaces.

**The date comes out of the middle of the sentence.** It is what a tenant checks
against their own records, and mid-sentence in a quiet strip is the hardest
place to find it. Same move as the plan block's period row.

**One route, though the modal now has two.** §6.2 is explicit that every
reminder carries one, the Account Manager. The modal earns its second button by
opening on a click that was going after a file; the banner interrupts nobody and
has no such question to answer, so Export Management does not appear in it.

**Nothing else about the expired state changes.** Still white, still no colour of
its own, still dismissible and not returning — once it is gone the locked pills
on the controls are the standing indication, which is what §4.1 built them for.
The mark on the left stays the locked PRO pill, so the strip and the controls it
explains are visibly the same subject.

**Drawn in the real shell, not as a strip.** "The banner in place" is now two
frames — on trial and expired — because the expired page is the one picture
where the banner and the nine marks it explains appear together. During a trial
every control is unmarked, which is exactly why the banner has to carry the fact
alone; the day after, it does not.


## Settled in design, 7 Dec — the lapsed subscription

**Three strings, and no component branches.** Decision 8 is right that a plan
lapsed without renewal is not a trial that ran out, but the whole of that
difference reaches the tenant through `expiredLead`, `expiredRestore` and
`planPeriod` — all three in `paywallCopy.ts`. `markFor`, `isEntitled` and
`offersTrial` each return one answer for both, and the mark, the badge, the
banner, the modal, the plan card and every gated control treat them as one
state. That is the entire cost of carrying a fifth state, and it is drawn in
"Subscription expired — three strings apart".

**One visual, deliberately.** No tenant is ever in both, so the two are never
compared by anyone but us. A second visual would buy nothing a tenant could
perceive and cost a second set of specimens, a second set of QA states and a
second chance to drift. (Settled 3 Dec; this is the audit that confirms it held.)

**The two are refused a trial for different reasons, which is why the copy
states neither.** A lapsed trial is refused because the trial was taken; a
lapsed subscription because the tenant has already bought — and a buyer who
skipped the trial still has an unused one to this day. "One trial per account"
is true in the offer modal and would be false in the expired one, so the expired
modal says nothing about trials at all. `offersTrial`'s comment said otherwise
and has been corrected: it was reasoning that invites someone to "fix" it by
letting a never-trialled lapsed subscriber start one.

**But the refusal itself is an assumption, not a decision** — see Still open.
Refusing a *second* trial follows from §2; refusing a *first* one to someone who
paid instead of trialling is a commercial policy nobody has stated. The design
takes the strict reading and the question goes to Yasin.

**Where the sameness strains, without changing the screen.** Share links after
expiry (Still open) lands harder here — a subscriber may have been sending links
for a year, a trialist for ninety days at most. Export Management thins the same
way: every file keeps its own 30 days, so a long subscription's history empties
over the month after it lapses, while a trial's was short to begin with. Neither
changes the design; both change how much sits behind the reassurance on it.


## Settled in design, 7 Dec — the subscribed state

**It renders nothing, and that is the whole design.** §6.3's Active row —
everything, no mark, no banner, expiry date visible in Settings — holds on every
surface: the five PRO controls carry no mark, the banner returns null, the
paywall never opens because `isEntitled` is true. §5.6 is the reason it is
nothing rather than a quiet something: no card, column, tab or filter is removed
*or added* to make room for the commercial layer.

**One surface shows a subscriber anything: Settings → Plan.** And there the
violet pill means the opposite of what it means everywhere else — on a control
"this needs PRO", on the plan row "you are on PRO". The two readings never meet:
the only tenant who sees PRO on the plan row is the one who sees it on no
control at all, and every other state puts Free or Trial in that row. Worth
writing down, because it is the first thing a reviewer will challenge.

**No upgrade CTA for them.** `Talk to your Account Manager` is the way out of a
gated state and a subscriber is not in one; their manager is named in the row
above, and decision 12 leaves nothing to upgrade to.

**A defect found by drawing it: `markFor` ignored the level.** §3 gives PRO
three marks — badge while unentitled, lock once lapsed, none while active — and
gives ADD-ON exactly one: "entries carry an outlined ADD-ON badge", with no
lifecycle, because an add-on is sold per contract and never covered by the
trial. Read without the level, `markFor` returned `none` for a subscriber and a
trialist, so an add-on entry would have rendered unmarked and read as free — the
one way the subscribed state could have been wrong while showing nothing. Fixed:
`markFor(state, level)` returns `badge` for every add-on, in every state. A lock
would have been wrong too — it says you had this and lost it, and nobody ever
had it. No specimen exercised the bug, because the component-set frame draws the
ADD-ON badge directly rather than through `PaidControl`, and no add-on entry
ships this release (§3, and question 11 to Yasin).


## Settled in design, 7 Dec — the free state

**A badge on every widget, drawn rather than argued.** The deck had been
asserting a count in prose since 4 Dec — "fourteen" — and that framing was
wrong, as Yana pointed out on 7 Dec. The mark does not go on KPI cards; it goes
on **every widget that exports**, which is all of them: card, chart and table
alike. So the number is whatever the open dashboard holds. The system Overview
holds twelve widgets; a custom dashboard holds whatever was dragged onto the
canvas, and nothing caps it.

**There is no number to design for, only a ratio — one badge per widget.** That
is what makes the quiet badge necessary rather than merely preferable: a mark
that repeats without bound has to stay readable at any density. Each pill is
34×18, so the Overview's twelve marks come to 0.57% of a 1440×900 page.

The three shell frames draw a row of each widget shape from the real Overview —
three KPI cards, two charts and a table, with the actual chart components — so
free, trial and expired are the same page under three states. Six widgets, not
twelve, because the real page scrolls to reach the rest and a frame that cut a
table in half would read as a bug rather than as the page.

**Where the marks are**: one per widget on Analytics, plus Export and Share as
⋮ menu rows, plus export orders (Order Management) and export benefit activity
(benefit detail). Six entries; on Analytics the instance count follows the
dashboard.

**No banner for a free tenant.** `TrialBanner` returns null: the banner belongs
to a tenant with a clock running or one that has stopped, and a free tenant has
neither. The marks on the controls are the whole telling.

**Export Management carries no mark.** Decision 1 made it free, so a free tenant
reaches it from the rail and lands on the product's own "No export tasks yet"
empty state. §5.4's locked page went with that decision, which also answers the
old question about the locked state stacking with the empty one — there is no
locked state to stack.

**One click is the whole mechanism**, which is why there is no "Start free
trial" in Settings: the control is live, the click opens the paywall, the trial
starts and the action they were trying to take runs by itself. Every mark on
every page comes off at the same moment.


## Settled in design, 7 Dec — the Analytics placement

**Share and Export are drawn where the product builds them: rows in the ⋮ menu
below the tab strip, not icons in the page header.** Yana's call, 7 Dec,
resolving the conflict raised on 4 Dec. §5.1 says "Analytics page header"; the
product follows its own rule — anything acting on one dashboard sits below the
strip, never above it, because above the tabs nothing is specific to the open
one. §5.1 reads as though it was written before dashboards became tabs.

**The badge goes on the rows, never on the ⋮ button.** On a custom dashboard
that menu also holds Edit dashboard and Delete dashboard, which are free, so one
mark on the button would claim the whole menu costs money. A free tenant never
meets that case — custom dashboards are PRO, so they have none and every row in
their menu is paid — but an expired tenant keeps the dashboards they built
during the trial, and theirs is the menu that mixes the two. Both are drawn.

**What moved in the deck.** The three shell frames now draw the real page: page
header with the title alone, the five dashboard tabs and the `+`, then the row
carrying the dashboard name, the grain toggle, the date range and the ⋮ with its
menu open. "Icon buttons hold their place" lost its header-pair column — there
is no header pair — and gained the menu-row case: a menu row is a labelled
control, so §5.1's in-flow badge applies and no reserved slot is needed. Nothing
moves there either, because a dropdown is already as wide as its widest row.

**Two marks behind a click.** A free tenant still sees the page is gated without
opening anything, because every widget on it carries one; the menu is where they
learn these two actions are included as well.

**The `+` is drawn unmarked**, because whether a custom dashboard is itself a
paid entry is still unanswered (§8 lists custom dashboards as PRO; §5.1 never
listed `+`). Drawn as it is rather than guessed at.


## Settled in design, 7 Dec — the trial state

**A trialist and a subscriber see the same page.** `markFor` returns `none` for
both and `isEntitled` returns `true` for both, and no component anywhere
branches on one against the other — the two share a `switch` case. The entire
difference is the banner and the Plan row. Drawn as a timeline rather than a
board, because the trial is the only state whose screen changes without the
tenant touching anything.

**The marks go quiet because a trial that advertised itself would hide the
product.** The point of ninety days is to let a tenant use the paid product as a
paying tenant would; badges on the controls throughout would mean they never
once see that product, only the advertisement for it. This is the state §4.2 was
written for.

**Nothing is metered.** No counter, no allowance, no cap, nothing stamped on an
exported file. §3 gives the trial no metering and the interface invents none. An
ADD-ON entry keeps its badge throughout, since add-ons are sold per contract and
the trial never covers them.

**The countdown exists exactly twice** — the banner and the Plan row, both the
same `TrialBadge`. §4.2 forbids one per card, so no card counts down. The
earlier claim that the badge never changes width was wrong and is corrected in
the deck: tabular digits keep it still from day to day, but it steps narrower at
99 and again at 9, and reads *day* rather than *days* on the last one. The
specimen row drawn beneath that sentence is what caught it.

**The flip is one day wide and total.** Between the final day and the day after,
every paid control goes from bare to locked at once — no winding down, no
last-chance state, nothing greyed in advance. Files exported during the trial
are unaffected (decision 5).

**OPEN — the dismissed trial.** Dismiss the strip on day 90 and the account says
nothing until day 1 brings it back. Each decision behind that is sound on its own
— decision 11 removed the reminder emails, and §6.2's 30/7/1-day milestones went
with them — but together they allow a tenant to dismiss once and meet the lock
with no warning they would recognise. Settings → Plan still holds the date, so
the fact is never unavailable, only unasked-for. Drawn as specified and flagged
for Yasin rather than fixed here, since anything stronger is a notification and
notifications were decided against as a whole.


## Wired into the prototype, 7 Dec

The paid design now runs in the app, not only in the deck.

**`PaidContext` is the one record** (`src/app/contexts/PaidContext.tsx`), kept
apart from `EnvironmentContext` deliberately. Test and Production say whether
the data is real; the paid state says what the account may do, and a tenant on
Free is Free in both. Binding them would have made entitlement look like a
property of the environment to anyone reading the prototype literally, and it
would have broken the moment a trial started — Test would then be a *trial*
tenant, not a Free one.

**`runPaid(entry, action)` is the whole mechanism**, in one call. An entitled
tenant's click runs the action; anyone else's opens the paywall, which holds the
action and runs it the moment the trial starts (§6.3). No call site branches on
state, which is what keeps §7.6 true in code.

**The switcher lives in Settings → Plan**, marked as a prototype control.
Decision 12 already puts plan facts there, so a reviewer finds the switch where
the design tells them to look for the fact. It stands in for the account manager
changing the plan offline, which is the only way this moves in the real product.

**Gated in the live app**: the Orders Export button, the dashboard `⋮` menu's
Share and Export rows (badged on the rows, never on the `⋮`), and both Exports
on the benefit detail page. The expired modal's **Go to Export Management**
button is wired and lands on the real page.

**The per-widget export is now built** (`src/app/components/paid/WidgetExport.tsx`,
8 Dec). Designing it here is the job: the prototype is where this UI is
specified, and Yasin's team develops it on the real product. What is left for him
is the ratio §5.1 implies — one badge per widget, unbounded on a custom
dashboard — which is question 2.

It sits in the slot the builder's remove X uses, which costs nothing because the
two are never on screen together — removing a widget belongs to editing a
dashboard, exporting one belongs to reading it. Always visible, never
hover-only: the badge is how a free tenant sees the page is gated without
touching anything. An `exportable` flag gates it, so it appears on a live
dashboard and not in the widget-library preview or the builder.

Measured in the running app: the Overview carries **twelve widgets and twelve
marks**, which is the ratio the deck argues rather than a number anyone chose.
Titles reserve the badge slot (`EXPORT_SLOT`), so a long name ellipsises instead
of running under the pill; nothing is clipped at 1440. The KPI card is clickable
as a whole, so the export stops its own click — exporting a metric does not also
open its trend.

**The trend modal carries the same control** (8 Dec). Opening a KPI card is the
one place a metric is read on its own, so it is the likeliest place to want it
exported — and a metric the card marks as paid cannot be unmarked once it is
enlarged. The control sits in the value row rather than the header: the header's
right-hand corner belongs to the dialog's close button, and a paid control
crowded against the one way out of a modal is the last place it should go. Same
entry, same mark, same paywall as the card behind it; starting the trial from
there leaves the modal open and runs the export.

**Share opens a modal for an entitled tenant** (8 Dec), not a link straight to
the clipboard: *Share ‹dashboard› dashboard* — "Create a public, view-only
snapshot link for external viewers" — with a **date range** and a **link
expiration** (7 days / 30 days / Never, default 30).

The range is the modal's own. It opens on whatever the dashboard is showing,
but narrowing it to a week for an outside reader does not re-filter the page
the sharer is looking at — two different audiences, two different periods.
Custom Range brings up From and To, and both actions stay disabled until both
ends are set, since a link to no period at all is not worth copying.

**Copy sits beside the link, not in the footer** — it acts on the link, while
the footer acts on the modal — and copying leaves the modal open, so a second
set of terms can be copied without reopening it. The toast names the terms, not
the URL: a share link is the capability itself, and the toast outlives the
modal that framed it. The primary is **Open shared link**, with the
external-link glyph: it is how the sharer checks what the other side will see
before anyone else does, so it opens in a tab of its own.

It is still reached through `runPaid('share', …)`, so Free and lapsed tenants
meet the paywall and a trial started from there opens this modal as the held
action — nothing in it branches on paid state.

**The page the link opens is now designed too** (8 Dec), frames 20 and 21.
Nothing in §5 describes it, so all of it is ours.

It is not the portal with pieces removed. There is no rail, no top bar, no
project or environment switcher and no account block, because none of them
mean anything to someone with nothing to navigate to and no account to switch.
One bar with the logo and a **VIEW ONLY** pill, the dashboard's name, the
period the link carries, the widgets, and the date the link stops working.

**It carries no PRO marks at all.** A mark says what *this tenant* may do, and
the person reading a snapshot is not a tenant — so the per-widget exports and
the KPI drill-in are both gone, the second because the trend modal it opens
carries an export of its own. The canvas takes a `readOnly` flag for this; the
page is the same component the account sees, with nothing to act on it.

**The link carries an absolute expiry date, not the sharer's 7/30/never.** A
window only means something against the day it was issued, and a link that
carried `30d` would be thirty days old forever. So the modal writes
`expires=2027-01-07`, and the page compares it with today.

**Expiry is in the design, so the state it produces is designed too**: the same
bar, no pill — there is nothing to be view-only about — and *This link has
expired. It stopped working on 14 November 2026. Ask whoever shared it to send
a new one.* It offers no way in, because there is nothing here the viewer could
sign in to; the one person who can help is the sharer. A deleted dashboard
shows the same page under *This link is no longer available*.

**Three things for Yasin on this page.** The link carries the range but not the
grain, so a 90-day snapshot reads daily — should the grain travel too? Nothing
revokes a live link before its expiry date, and no screen lists the links a
tenant has issued. And question 10 is now sharper: when the trial ends, does a
link issued during it keep working to its own date, or die with the trial?

**Export now asks two questions before it does anything** (8 Dec), frames 22
and 23. Decision 6 says Export creates a task rather than handing the browser a
file, so the click had two gaps in it: nothing let the tenant pick what the file
is, and nothing told them where it went.

**One modal serves every export entry** — the dashboard ⋮ menu, a widget's
export, the trend modal, Orders, benefit activity and benefit memberships. Only
the title changes, and it names what is being exported (*Export GMV*, *Export
orders*, *Export Overview dashboard*). It asks a **file type** (`.csv` / `.xls`)
and carries **Keep the data formatted**, ticked by default.

Those are the only two things the tenant can decide that change the file.
Everything else about it — the rows, the period, the columns — was already
decided by the thing they pressed Export on, so the modal does not ask again.
Formatted is on because the common case is a person opening the file to read
it; unticked, dates and amounts come out raw for a spreadsheet to work on, and
the helper line says exactly that rather than naming the setting twice. The
subtitle sets the expectation the decision requires: *The file is prepared for
you and appears in Export Management.*

**The result sits in a corner until it is dismissed**, not in a toast. An export
is a file that outlives the sentence about it: a toast is gone four seconds
later and cannot carry the one thing needed next, which is the way to the file.
The tray opens on *Preparing your export*, names the file as Export Management
will list it (`GMV Metric Export 20261208142745.xls`), finishes in place with
the file size, and offers **Go to Export Management**. Nobody has to watch it —
the task is prepared server-side either way, and the × dismisses it.

**It carries the task's status badge**, the same one Export Management's table
uses — Processing, Success, Failed, one component (`ExportStatusBadge`) for both.
The tray is a preview of a row on that page, so it has to say the same word
about the same task; a tray that said “ready” while the row said “failed” would
be two accounts of one file. It also gives the tray somewhere to go when an
export fails, which the words alone did not.

**Export Management now reports what the file is** (8 Dec). The page listed a
task; it did not say how much data came out, what kind of file it is, or how
long it stays fetchable. Four changes:

- **Export rows**, the number of rows in the file — the one figure that says
  whether this is the export the tenant meant. “—” while there is no file.
- **The file type is in the name**, as an extension: `Order Management Export
  20261208145019.csv`. It is a fact about the file, and the name is where a
  person looks for it — a column of its own for three letters would not earn
  its width.
- **Download expires**, a date. A finished export is kept **seven days**, which
  is a decision this design is making and Yasin can overrule: the file is a copy
  of data the portal still holds, so keeping it forever costs storage to re-serve
  something that is two clicks away. Past the date the cell reads *Expired* and
  Download is off — the column would be decoration if the button ignored it.
- **The task name and Download are pinned**, left and right, and everything
  between them scrolls sideways. Nine columns do not fit a settings panel at
  1440, and the two that must never scroll out are the one that says which task
  a row is and the one thing a tenant came to the page to do. They cast a shadow
  only while something is hidden behind them. The action is an **icon button
  under an unlabelled header** — one button in a column needs no column name,
  and the download glyph already says what it is.

**The page has an empty state now** (frame 22), which nothing in the prototype
can reach on its own because the list is always seeded. Before anything has
been exported there is nothing to search and nothing to page through, so the
search field and the pager go with the rows: what is left says where exports
come from and that a file lasts seven days — a tenant meeting this page first
has no other way to learn either.

**The name truncates in the middle, not at the end** — *Order Management Export
202…019.csv*. Every name ends in a timestamp and an extension, so an ordinary
end-ellipsis would cut off the two things that tell two exports of the same
thing apart. The head truncates and the tail is pinned, so the extension
survives any width.

**One record behind all of it** (`src/app/contexts/ExportsContext.tsx`): the
modal, the tray and Settings → Export Management read the same list, so an
export started anywhere is the first row on that page when the tenant arrives.

**Three real CSV downloads came out of the prototype to make this true** —
Orders, benefit activity and benefit memberships each built a file and handed it
to the browser. That is what Download means under decision 6, and those entries
say Export.

**Known, not ours**: mounting the paywall surfaces a React ref warning from the
shadcn `Dialog` primitive. It fires for all twelve modals that use it, predates
this work, and `src/app/components/ui/` is not ours to edit.


## Closed since the call

- **The inactive benefit card.** Raised as a §4.2 contradiction; it is not one.
  §4.2 governs how a **paid entry control** is presented to a tenant without
  entitlement — it does not forbid disabled states elsewhere in the product. An
  inactive benefit card is about channel availability, not entitlement, so the
  rule never applied to it.
- **Usage alerts vs trial notifications.** A notification centre is being designed
  separately, so this is not a question for this ticket.

## What Yasin owes

- Updated requirements document and Figma demo reflecting all of the above
- The backend permission-control demo
- A project / channel / tenant relationship diagram
- Answers to the separate benefit activation questions
- The entitlement contract answer
- An SOP for the enablement team covering permissions and trial duration
- **Approval of the expired copy we draft in the meantime.**
  `locked.body.expired` and `banner.expired` are worded for a lapsed trial only,
  and `request.confirm` describes a request flow that no longer exists. Both
  expired surfaces now share one pair of sentences (`expiredLead` +
  `EXPIRED_CONSEQUENCE`), so that pair, the status block's four lines and
  `expiredRestore` are what he is approving — plus `CTA_EXPORTS`, the only
  drafted string that implies a navigation the ticket does not describe, §5.4's
  locked page having gone. The trial banner line is drafted too — see "Settled
  in design, 6 Dec".
- **A yes or no on a trial after a lapsed subscription** — see Still open. The
  design says no and nothing in the ticket says either way.
- **Whether anything should warn a subscriber before the date** — and whether
  the portal can tell a pending renewal from an imminent lapse. See Still open.
- **Whether a dismissed trial banner is acceptable as the only warning.** A
  tenant who dismisses on day 90 sees nothing until day 1 brings the strip back,
  and decision 11 removed the emails that would otherwise have covered the gap.
  Drawn that way and flagged — see "Settled in design, 7 Dec — the trial state".
  Anything stronger is a notification, which is a separate design.
- **Confirmation that §4.1 still stands** — one badge per action, none on the
  page header. His own suggestion on the call contradicts it, and a badge on
  every exportable widget follows from it. Now drawn and measured rather than
  argued: "Analytics, free — a badge on every widget" puts a dashboard's worth
  on screen at 34×18 each, about half of one percent of the page. The ratio is a
  consequence of §5.1 ("any card that exposes a download icon is a paid entry"),
  so if he wants the dashboard gated once instead of each widget on it, that is
  his decision and the mark is unaffected.
- **Approval of the paywall copy**, which is now part drafted rather than §9 as
  written. Three §9 strings became untrue after the call and are unused:
  `modal.dates` (files must be downloaded before the end date — reversed by
  decision 5), `banner.expired` (says Export Management locks) and
  `request.confirm`. `modal.title.metric` changes from "Download this metric" to
  "Export this metric" under the rule above, and the benefit entry needs a title
  §5.1 never gave it.

## What Yana committed to

- UI for paid/free capabilities and for benefit activation, end of week, Monday
  at the latest, delivered together for review
- A better label for the Export-Management-bound action
- Working on the static prototype so developers can build against it in parallel
