# UEP-5378 — deck for Yasin

Attach `UEP-5378-paid-free-deck.pdf` (29 pages, 1.6 MB).

---

## Short version — for Slack

> Paid & Free design for UEP-5378 is in the attached PDF — 27 frames, every
> commercial surface in the portal across all five tenant states (free, trial,
> subscribed, trial expired, subscription expired).
>
> Contents page is p.2. Read it in order if you want the argument; jump to a
> section if you want an answer.
>
> One thing is still open: the last two frames (Exploration) are alternatives,
> not decisions. They're going into a usability test — I'll come back with
> which one wins rather than asking you to pick from a static page.

---

## Longer version — for the Jira comment

> **Paid & Free capabilities — design, UEP-5378**
>
> Attached is the full design as a 29-page PDF, exported from the working
> prototype rather than drawn separately, so every frame is the real component
> at real size. Contents on p.2.
>
> **How it's organised**
>
> - **Foundations** — the five marks (PRO badge, ADD-ON badge, TRIAL badge,
>   lock, upgrade CTA), built once and reused everywhere. §4's "no new colour,
>   no per-module variant" is the rule the set is built to.
> - **States** — the same controls across all five tenant states. This is what
>   developers build from.
> - **Banner** — the trial strip in place, on trial and after expiry.
> - **Settings → Plan** — where plan and trial information lives, and the two
>   things the block deliberately never offers.
> - **Paywall** — what a blocked click opens, the confirming and failure steps,
>   and the expired variants.
> - **Share** — the entitled side of the click: share modal, the snapshot a
>   viewer sees, a link that has run out, and the export flow end to end.
> - **Exploration** — see below.
>
> **What's decided and what isn't**
>
> Everything up to Exploration is the design, and matches the prototype you can
> click. The last two frames are open questions drawn both ways:
>
> 1. *The badge after expiry* — whether the lock sits inside the badge or
>    beside the control, and whether the badge carries a tier glyph.
> 2. *Dashboard actions* — whether the four actions (Share, Export, Edit,
>    Delete) sit behind a ⋮ menu or stand in the row as icon buttons.
>
> Both are drawn as "a test, not a decision". They're going into an unmoderated
> usability test rather than being settled by preference, so I'd rather bring
> you the result than ask you to choose from a static page. Happy to walk
> through the rest whenever suits.

---

## If he asks

- **"Can I click it?"** — yes, the prototype is the same build the frames come
  from. Send the local URL if he's on the call, or the test build link.
- **"Why two options at the end?"** — because the badge is the whole mechanism;
  if people don't read it, nothing else in the deck works. Worth a test rather
  than a preference.
- **"When's the test result?"** — plan is in `UEP-5378-usertesting-plan.md`:
  12 participants, two cells, 20 minutes each, unmoderated.

---

## Regenerating the deck

The PDF is printed from the Dev Docs tab, so it never drifts from the
prototype. With the dev server running:

```
deck.html?tab=paid-marks          the whole tab
deck.html?tab=paid-marks&only=<frame-id>   one frame, for a PNG
```

Print it with Chrome headless at 1440×964 (frame + footer strip), no header or
footer. Any other Dev Docs tab works the same way — `tab=benefits`,
`tab=api-keys`, `tab=environment`, `tab=dashboard`.
