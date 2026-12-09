# UEP-5378 — usability test plan

For the two builds described in [UEP-5378-usability-test.md](UEP-5378-usability-test.md).

**What this study answers.** Whether a free tenant notices a commercial mark
before they act, what they take it to mean, and whether the ⋮ menu or the icon
row makes a gated action easier to find and understand.

**What it does not answer.** Which layout people *prefer*. Nobody sees both, on
purpose — see Setup.

---

## Setup

| | |
|---|---|
| Type | Unmoderated, think-aloud, desktop only |
| Cells | Two, between subjects. **Cell A** `?v=menu` · **Cell B** `?v=icons` |
| Participants | 6 per cell, 12 total |
| Length | 20 minutes |
| Device | Desktop or laptop. **Not** mobile or tablet — the portal is not responsive below desktop and a phone session would measure the wrong thing |
| Recording | Screen + audio + webcam optional |

**Between subjects, not within.** A participant shown both layouts starts
comparing two designs, and comparison is the one thing a usability test is
worst at measuring — people rationalise a preference and the behavioural data
goes with it. One layout each measures what actually matters: whether the mark
gets noticed before it's clicked.

**One variable.** The layout is the variable. Everything else — badge style,
plan state, starting tab — is identical across cells. If anything else moves,
a difference between cells can't be attributed to either thing.

### Audience

The real users are programme managers at airlines, banks and card issuers who
administer lounge access for their customers. That audience is small and
expensive to recruit, and a general panel will not contain it.

**Recommended screener** — business panel, all must pass:

1. Do you work in a role where you look at reports or dashboards about your
   company's customers or products? *(Yes to qualify)*
2. In the last month, have you used any tool that shows your company's figures
   as charts or tables — for example Google Analytics, Tableau, Power BI,
   Looker, HubSpot, Salesforce, or your company's own system? *(Yes)*
3. Have you ever needed to send figures from such a tool to someone else — a
   colleague, a manager, a client? *(Yes)*
4. Do you work in UX, product design, or software development? *(**No** to
   qualify — designers read interface conventions differently from the people
   this is for)*

This recruits people who know the *job*, not the domain. The badge convention
is general, so comprehension findings transfer. Anything that depends on lounge
programmes specifically will not come out of this study, and shouldn't be read
into it.

---

## Before the tasks

> **Welcome**
>
> Thanks for taking part. You'll be looking at an early prototype of a web
> portal. Parts of it aren't finished, so some things won't respond — when that
> happens, say what you expected and carry on.
>
> Please keep talking the whole way through: what you're looking at, what you
> expect to happen, and anything that surprises or annoys you. There are no
> wrong answers. We're testing the design, not you.

> **Setting the scene**
>
> You look after the airport lounge programme your company offers its
> customers. Part of your job is keeping an eye on how the programme is doing
> and reporting on it to your team.
>
> On the next screen you'll see the portal where you do that.

Nothing here mentions plans, badges, upgrades or paying — and nothing in the
tasks below does either, until the very last question. The first thing this
study measures is whether a mark is noticed unprompted, and one sentence naming
it answers the question before the session starts.

---

## Tasks

Paste the quoted text into UserTesting as written. The notes under each task
are for you, not the participant.

### 1 · First impressions

> Look at this screen without clicking anything yet. Out loud: what is this,
> who do you think it's for, and what do you think you could do here?

> Now spend a minute clicking around to get your bearings. Keep talking.

*Watch for: does anyone mention, hover or point at a PRO mark unprompted? This
is the cleanest noticing measure in the whole study, because nothing has
directed their attention anywhere. Note the timestamp if it happens.*

### 2 · Share the dashboard

> Your manager wants to look at this month's figures for themselves. They don't
> have an account for this portal.
>
> Do whatever you would normally do to get the figures to them.

*Route: Share — gated. Expect the paywall.*

**Ask as soon as the paywall opens:**

> What just happened? Say it in your own words.

> Thinking back to just before you clicked — was there anything on the screen
> that told you this would happen?

> What would you do next, if this were really your job?

> Now please close that window without starting anything.

*The second question is the one that matters, and it only works asked
backwards like this. Asked before the click it would point straight at the
badge.*

*Note whether they close with the X, Cancel, or "Talk to your Account
Manager" — the escape route they pick says how the wall reads.*

### 3 · Export one metric

> Someone on your team has asked for just the Engagement Rate numbers, as a
> spreadsheet they can work with.
>
> Get those numbers to them.

*Route: the export icon on the Engagement Rate card — gated, and marked on
every card.*

**Ask after:**

> Did you notice anything about the cards before you clicked?

> Is this the same thing that happened last time, or something different?

*That second question tests whether one mark is read as one consistent rule or
as unrelated obstacles. Then: close the window without starting anything.*

### 4 · What account are we on?

> Without changing anything, find out what sort of account your company has
> for this portal.

*Route: Settings → Plan, which shows a FREE badge and the account manager's
name. The page deliberately doesn't list what PRO includes — that's in the
paywall. If they expect a comparison here and don't find one, that's a
finding; note it rather than helping.*

**Ask after:**

> Is this what you expected to find? Is anything missing from this page?

### 5 · Start the trial and get the file

> Go ahead and start the free trial.
>
> Then export the whole dashboard, and tell me when you've got the file.

*Route: any gated action → Start free trial → the export runs → options modal
→ the tray in the corner → Go to Export Management → the download icon → a
"File downloaded" toast. Nothing is written to their machine.*

**This task must be last.** Starting the trial removes every mark from the
interface, so any noticing left to observe is gone the moment they do it. If a
participant starts the trial during task 2 or 3, the rest of the badge
observations in that session are lost — note it and treat that session's
later noticing data as void.

**Ask after:**

> Where did your file end up? Was that where you expected?

> What do you think happens when the trial runs out?

*The last one tests whether the closing line of the paywall landed: Analytics
and Orders stay readable, already-exported files stay downloadable for 30
days, only new exports and sharing stop.*

---

## After the tasks

Ask in this order. The badge question goes last, after every behavioural
measure is already recorded.

> Rate how easy or hard each of those was, from 1 (very difficult) to 7 (very
> easy). *(SEQ, one per task)*

**Cell B only:**

> Earlier there was a row of four small buttons at the top right of the
> dashboard. Without going back to look — what did each of them do?

*Icon comprehension, separate from the mark. Four unlabelled icons is a risk
the ⋮ menu doesn't take, and it should be measured in its own right rather
than bundled into the badge result.*

**Both cells, last question of the session.** Show the badge as an image:

> This small mark appeared in a few places. In your own words, what does it
> mean?

> Would you expect a portal like this to charge extra for sending figures to
> other people? Why, or why not?

---

## Reading the results

Per participant, per cell:

| Measure | How it's scored |
|---|---|
| **Unprompted notice** | Did they mention, hover or point at a mark before any task directed them? Yes / No, with timestamp |
| **Retrospective notice** | At task 2's second question, did they recall the mark without being shown it? Yes / No |
| **Correct interpretation** | Does their description amount to "this costs money / needs a paid plan"? Full / partial / wrong |
| **One rule or many** | At task 3, did they connect the second block to the first? |
| **Route found** | Did they reach Share and Export without wandering? Time to first gated click |
| **Wall or door** | After the paywall, do they talk about being blocked or about what they'd get? |
| **Icon comprehension** *(Cell B)* | Of four icons, how many named correctly from memory |

With six per cell this is qualitative. Report it as counts and quotes — "five
of six in Cell B noticed the mark unprompted, two of six in Cell A" — never as
a percentage, and never with a significance claim. Twelve people cannot carry
one.

**Decide in advance what would change the design,** so the result isn't read
backwards from what you find:

- If neither cell notices the mark unprompted, the problem is the mark, not the
  layout, and the crown question becomes the next study.
- If Cell B notices but can't name the icons, the icon row needs labels or
  tooltips before it ships — the badge result stands either way.
- If both cells read the paywall as a door rather than a wall, the copy is
  working and the remaining question is purely placement.

---

## Notes

- **If you run this moderated instead**, the task text stays as it is; the
  follow-up questions become probes you ask live, and you can chase "why" in
  the moment. Four to five per cell is then enough.
- **The crown is not in this study.** Both cells use it, held constant. Whether
  the crown beats the plain PRO pill is a separate test, and mixing it in here
  would make both results unreadable.
- **The build must be on a public URL** before launch — participants cannot
  sign in. That needs Dragonpass's OK.
