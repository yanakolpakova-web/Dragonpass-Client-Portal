# UEP-5378 — open questions before design starts

> **Superseded by the call on 2 Dec 2026.** Most of this was answered live; see
> `UEP-5378-decisions-from-call.md` for what was settled and what is still open.
> Kept as the record of what was asked. Do not send this as-is.

Checked section 5 against both references: the live product on UAT
(`client-portal-uat.dragonpass.com/tenant/home`, tenant DC KPI(0132-生产)) and the
Figma Make prototype linked in §1.1. Benefits is covered too — not because §5
gates anything there, but because it turns out to feed Export Management and to
have a commercial vocabulary of its own.

The two attachments came through separately and answered several questions
outright; what they settled is listed at the end rather than asked.

The brief is accurate. The problem is that it is accurate about **two different
products**, and they have drifted apart.

Section numbers refer to UEP-5378 v1.00.

---

## The thing to settle first: which reference governs?

§1.1 says "If a Figma file differs from this document, treat it as drift in the
file." That rule assumes the document and UAT agree. They do not. On every §5
topic where the two differ, the brief describes the prototype and UAT has not
caught up:

| §5 topic | Matches prototype | Matches UAT |
|---|---|---|
| Analytics card download icons | yes | not built |
| Analytics header download + share | yes | not built |
| Export Management column list | yes, exactly | UAT has 2 more |
| Export Management search (Query / Reset) | yes | UAT says Search / Reset |

Benefits is the exception: the two references match each other closely there —
same title, same subtitle, same summary banner, same card pattern. That is why
the Benefits findings below can be trusted without settling this question first.

**Which one are we designing against?** My assumption unless you say otherwise:
the prototype is the design target, UAT is what exists, and the gap between them
is someone else's ticket.

---

## Blockers

### 1. Export Management has five job producers, and Benefits looks like three of them

§5.2 says "The module has no action that creates a job; the Orders Export button
is the only trigger." The prototype's own table disagrees. Its five rows are:

- Order Management Export
- Sending SendDetails Export
- Redemption Report Export
- **Template Export**
- **Passenger Export**

The subtitle backs this up: "Track and download data export tasks generated
**across the portal**." On UAT the subtitle is narrower — "Track and download your
**order** export files" — but that tenant has zero tasks, so it proves nothing
either way.

Benefits looks like the source of three of those five:

- **Benefit Activation** has a **Download Template** button in its page header,
  beside Upload User List, and the page exists to upload an end-user list — the
  two row names above. Both controls are live on UAT, not just in the prototype.
- **Every benefit detail page** has an **Export** button on its Recent activity
  block. That one is not an inference from an icon: on UAT the control's
  accessible name is literally "Export" — the same word as the Order Management
  button §5.1 marks PRO — and it sits over a table of redemption orders, which is
  what "Redemption Report Export" sounds like.

That would leave only Order Management Export, the one §5.1 names, and Sending
SendDetails Export unaccounted for. I have not fired any of them to prove where
the job lands, so please confirm the producer map.

If the link is real it is a problem, because §8 puts **both** benefit program
details and bulk activation in Free:

- a free tenant performs a free action in Benefits;
- the job lands in Export Management;
- §5.4 locks that module for a free tenant and removes the list, the statuses and
  the Download column **entirely**;
- so the free tenant cannot reach the output of the free action.

§2 lists "any change to what free tenants can already do today" as explicitly out
of scope for this release. By that rule this is not a design decision I can make.

**The lifecycle attachment makes this sharper, not softer.** Step 7 reads "Export
Management and **every export action** lock, including files created during the
trial." Step 2 lists the paid entries and the benefit Export button is not among
them. So one attachment scopes the lock to four or five named controls and the
other extends it to every export action in the portal — and Benefits has at least
one. Which is it?

### 2. §5.1's download icon puts a badge on every widget

§5.1 says "any card that exposes a download icon is a paid entry". Every widget
on a dashboard exposes one — KPI card, chart and table alike — so the mark is one
per widget, and the number on screen is whatever the open dashboard holds:
twelve on the system Overview, and no cap at all on a custom one, which holds
whatever was dragged onto the canvas.

§4.1 permits it, one badge per element, and we have drawn it that way. The
control itself is now built in the prototype — on each KPI card, chart and table,
and in the trend modal a KPI card opens — so the paid design can be seen whole
and your team has the UI to build against.

**Confirm the ratio is intended.** If you would rather gate the dashboard once
instead of each widget on it, that is your decision to make: the mark itself is
unaffected, only where it sits changes.

### 3. Export Management's columns differ, and UAT already has a download expiry

The brief's column list — Task name, Export status, File size, Submission time,
Completion time, Operator, Operate — matches the prototype exactly.

UAT has two more: **Export rows** and **Download expires**. The second one
matters: the product already expires a file on its own schedule, per task.

§5.4 and the copy deck then add a second and third deadline — files created
during the trial stop being downloadable at trial end, and `locked.body.expired`
names a `{delete_date}` when records are deleted.

- Which deadline wins when a file's own Download expires date falls after the
  trial end date?
- Is `{delete_date}` the existing per-file expiry, or a new tenant-level deletion?
  If new, how long after expiry, and is it configurable like the trial length?
- If the prototype is the design target, do Export rows and Download expires
  survive into the design, or is the prototype's seven-column table what we draw?

---

## Smaller, but needed before the states are drawn

### 4. "+ New dashboard" is a paid capability that section 5 does not mark

The UAT Analytics header has a **+** button, labelled New dashboard, beside the
tab strip. §8 lists custom dashboards as PRO, so there is a sixth paid entry that
§5.1 does not cover.

- Is **+** in scope, with a PRO badge and the four states?
- If a tenant already has custom dashboards and the trial expires, what happens to
  them — still readable like Analytics data, or locked like Export Management?
- Does a custom dashboard tab carry any mark of its own?

### 5. Benefits already has a commercial vocabulary, and it is not ours

§5.6 says only the listed entries are gated, and §8 keeps benefit program details
and bulk activation Free, so none of this is in scope. It is a consistency
problem rather than a gap, but the screens sit next to each other:

- **The Inactive benefit card does what §4.2 forbids.** §4.2, and the badge
  attachment, say a paid entry stays visible and clickable and is never disabled,
  never below full opacity. On both references the inactive cards — Fast Track,
  Gym, eSIM, Local offer, Padel and Swappable Entitlement on UAT — lose their
  chevron, lose their numbers and say "Not activated for this channel." Disabled
  in place, no route forward, no CTA. Two opposite patterns for "you do not have
  this", one screen apart.
- **"Export" will mean two things.** The benefit detail page's Export button and
  the Order Management Export button carry the same word on the same product, and
  §5.1 marks only one of them. Confirm the badge reads as "this module is paid"
  rather than "this action is paid" — a tenant who learns that Export costs money
  will look for the badge on both.
- **"Pay as you go"** is a pill on the prototype's eSIMs card, in the same shape
  §3 gives PRO, ADD-ON and TRIAL, and it sits beside an "Active" pill on that same
  card. UAT has no such badge — its eSIM card is simply Inactive — so this is the
  prototype running ahead of the product. If it ships, §2 gains a fourth
  commercial word and §4.1's one-badge-per-element rule gains an exception.

### 6. Settings > Plan and the upgrade request have no home on UAT

The badge attachment specifies a **Plan status row** in Settings > Plan, "the only
place that states the tenant's commercial status in words", with three specimens:
`PRO`, `Trial · ends 2027-02-17` and `Free · upgrade requested`. §7.5 adds that
the request status is what the tenant sees, never email alone, and that both
outcomes must read back to them as "request received" and "request closed".

None of it exists on UAT. General Settings is Client Information only —
organization name, contact email, telephone, user name, role, default time zone —
and there is no Plan tab, no plan row and nowhere to request an upgrade. §5.1
does not list a Settings surface either.

So the Plan block and the upgrade request flow are two more surfaces to design,
and neither is in the §5.1 inventory. Confirm they are in this release, because
they are the only place the commercial state is stated in words, and the trial
cannot be requested or tracked without them.

### 7. Four states per entry, or six?

§7 says "Four required: free unentitled, trial, expired, PRO. A module without all
four is not ready for review." §6.3's status model lists **six**: Free, Trial,
Trial ending, Expired, Requested, Active.

Trial ending and Requested are the two extra. Do they get their own treatment per
paid entry, or are they banner-and-Plan-row variations only, with the entry
itself still showing one of the four? Asking because it is the difference between
four specimens per entry and six across five entries.

### 8. The paywall mockup hard-codes "3-month"

§2's trial rules say "the interface never hard-codes 'three months', it renders
the stored dates", and the copy deck gives `cta.trial` as **"Start free trial"**
and the length as "90 days free, rendered from the configured value".

The modal in the badge attachment reads "Included in PRO. Start a **3-month** free
trial, no card required" with a primary button labelled "Start **3-month** free
trial". That is the one thing the rules forbid, in the mockup the ticket ships.

Taking the written rule as correct and the mockup as stale, so I will render the
configured length. Confirm, because if the modal really should say a fixed
duration then the configurability in §2 is cosmetic.

### 9. The locked page has to replace an existing empty state

UAT's Export Management already has one: an illustration and "No export tasks
yet." §5.4 describes the locked panel but not its relationship to this.

A free tenant with no tasks and a free tenant who is gated are different messages.
Confirm the locked state replaces the empty state rather than stacking with it.

### 10. Share: what breaks at expiry?

§5.2 says share produces a read-only snapshot link.

- Does a link created during the trial keep working after expiry, or die with it?
  §5.4 only covers export files.
- If it dies, the recipient may not be a portal user at all. What do they see?

**Drawn, 8 Dec, so the question is now narrower.** The page a share link opens
is designed (frames 20 and 21): a view-only snapshot with no rail, no account
and no PRO marks, and the dead-link state to go with it — *This link has
expired. Ask whoever shared it to send a new one.* The link carries its own
absolute expiry date, which the sharer sets to 7 days, 30 days or Never, so the
page can answer for itself without reading the account.

What is left is the collision between the two clocks: when the trial ends, does
a link issued during it run to its own date, or die with the trial? Two further
gaps we would otherwise decide ourselves:

- The link carries the period but not the grain, so a 90-day snapshot reads
  daily. Should the grain travel with it?
- Nothing revokes a live link before its date, and no screen lists the links a
  tenant has issued. Is that in scope, or a later ticket?

### 11. Does anything ship as ADD-ON now?

§3 defines the ADD-ON badge but every entry in §5.1 is Subscription. Taking it
that no add-on surface ships in this release and the badge is built for the
pattern only — confirm, so I design it without a live example.

### 12. Are the reminder emails design's scope?

§6.2 lists email to admins at every milestone. Design the templates this sprint,
or in-product banners only?

Related: every benefit detail page already has a **Usage alerts** panel — two
thresholds, toggles, an alert recipients list and a Save button — that emails the
same admins for a different reason. It is live on UAT, so this is real today. If
the trial reminders are ours, do the two share a notification surface, or stay
unrelated?

### 13. What does the portal read entitlement from?

Track B is the admin console. For the client work, is there an entitlement
contract to design against yet, or do we assume the states and let engineering
wire them later?

---

## Answered by looking, so not asking

**From the two attachments:**

- **Where the trial banner sits.** A fixed site-wide strip, one at a time,
  dismissible except within one day of expiry, state on the left and the single
  next action on the right, same height in both states. The day counter goes in
  the page header ("PRO trial ends 18 Feb 2027"), and the TRIAL badge appears in
  the page header and Settings > Plan only, never on individual buttons and never
  repeated per card. That answers the top-bar crowding worry.
- **The §4.2 disabled-state reading is confirmed.** Expired shows the lock icon
  with the control still enabled and clickable; never a disabled state, never
  opacity below 1, never a hidden button, never a tooltip-only explanation. So
  the job-status greying in Export Management and Benefit Activation is a
  different thing and is unaffected in all states.
- **Badge geometry is specified**: right of the button label, menu item or card
  title, never replacing the label, 10px caps, 4px/7px padding, 10px radius;
  ADD-ON is the same slot with a transparent fill and a 1px dark outline, and the
  two never appear side by side on one element.

**From the two references:**

- **The Operate column** is a per-row **Download** link, greyed out for Processing
  and Failed rows. Benefit Activation greys its row Download the same way in the
  prototype; on UAT the Actions column exists but the tenant has no uploads, so
  there was nothing to check it against.
- **Orders Export stays visible** when filters are hidden, in both references, so
  there is no §4.2 conflict about a hidden paid entry.
- **Order export really is asynchronous** and Export Management is its
  destination, in both references.
- **Benefits Usage itself has no download or export control** — the summary banner
  and the product cards carry none. Only the benefit detail page and Benefit
  Activation do, which is why question 5 is scoped to those two.
- **Usage alerts thresholds differ between the references** — percentages on UAT,
  absolute counts in the prototype. Noting it as more §1.1 drift rather than
  asking, since nothing in §5 depends on it.
