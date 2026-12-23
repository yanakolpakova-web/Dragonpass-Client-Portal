// The paywall's copy deck, in one file so Yasin can approve it as one thing.
//
// APPROVED means the string is §9 as written. DRAFTED means we wrote it and it
// needs his sign-off — either because §9 never covered the case, or because the
// 2 Dec call made the approved string untrue.
//
// Three §9 strings are now false and are NOT used here:
//   modal.dates    "Files you export during the trial must be downloaded before
//                   the end date." Reversed by decision 5 — an export keeps its
//                   own 30-day download window, which outlives the trial.
//   banner.expired "...Export Management are locked." It is free now (decision 1).
//   request.confirm describes a request flow that no longer exists (decision 8).

import type { PaidState } from '../shared/paidState';

/** The paid entries, after the call. Export Management is not one — it is free. */
export type PaidEntry = 'metric' | 'page' | 'share' | 'order' | 'benefit' | 'alerts';

// APPROVED (§9), except `benefit`, which §5.1's inventory never listed.
//
// `metric` departs from §9, confirmed by Yana 4 Dec: Export is the word when the
// action creates a task in Export Management, Download when a file goes straight
// to the browser. Metric and page downloads now create tasks, so both are
// Exports. Share is neither — nothing is produced, so it keeps its own verb.
// Benefit activation's Download Template is untouched: still a browser download.
export const TITLES: Record<PaidEntry, string> = {
  metric: 'Export this metric', // CHANGED from §9's "Download this metric"
  page: 'Export this page',
  share: 'Share this page',
  order: 'Export orders',
  benefit: 'Export benefit activity', // DRAFTED
  // DRAFTED. SCOPE and NEEDS_PRO have both listed usage alerts since the
  // 14 Dec answers; this is the entry that finally reaches the control (Yana,
  // 18 Dec). "Set", not "Switch on": changing a threshold or a recipient is
  // the same paid act as turning the first one on, which NEEDS_PRO says in
  // as many words.
  alerts: 'Set usage alerts',
};

// APPROVED (§9 modal.body). {days} is rendered from the configured trial length
// — never "3 months", which can be 90, 91, 92 or 93 days.
export const body = (days: number) =>
  `Included in PRO. Start a ${days}-day free trial, no card required; the action you clicked runs as soon as it starts. One trial per account.`;

// APPROVED in shape (§6.1: "Three short lines, not a comparison table"), DRAFTED
// in content: the call moved Export Management out of the paid set and the
// benefit Export in, so the list is no longer §6.1's.
export const SCOPE: { screen: string; actions: string }[] = [
  { screen: 'Analytics', actions: 'export any metric, export the page, share a link' },
  { screen: 'Orders', actions: 'export the order list' },
  { screen: 'Benefits', actions: "export a benefit's activity, set usage alerts" },
];

// SCOPE and NEEDS_PRO are no longer the same set, and from here they are
// maintained apart. Seats are the reason: they are PRO (Yasin, 14 Dec, answers
// 1 and 7) but they are not in the trial, so they belong on NEEDS_PRO and must
// stay off SCOPE. Until usage alerts arrived, "what the trial gives you" and
// "what PRO gives you" were one list and one constant served both.

export const dates = (start: string, end: string) => `Trial runs ${start} to ${end}.`;

// DRAFTED. §6.1 asks the closing line to say what stops at the end date; the
// approved version also said files must be retrieved first, which decision 5
// reversed. Saying what *survives* is now the more useful sentence, and it is
// the one a tenant weighing a trial actually wants.
export const closing =
  'When the trial ends, Analytics and Orders stay fully readable and any files you already exported stay downloadable in Export Management for their own 30 days. Only new exports, sharing and usage alerts stop.';

export const CTA_TRIAL = 'Start free trial'; // APPROVED (§9 cta.trial)

// ---- expired, either cause ----
//
// §9 has no usable approved string for this screen. `locked.body.expired` is
// worded for a lapsed trial only and says the exported files stop being
// downloadable and are then deleted — decision 5 reversed exactly that, and
// decision 1 made Export Management free, so the one approved sentence is now
// false twice over. A lapsed subscription was never written at all.
//
// So the expired modal is drafted whole, and it is built around what decision 5
// actually gives the tenant: almost nothing is gone. It says so in that order —
// what ended, what is still theirs, what needs PRO — rather than opening with
// the loss and qualifying it afterwards.
//
// Neither variant offers a trial: one per tenant, already taken. Neither
// mentions that an account manager can have a trial extended — extensions
// exist, but Yasin's decision is that the interface never says so.

/** DRAFTED. The fact and its date, as the modal's first line. */
export function expiredLead(state: PaidState, endedOn: string): string {
  const what = state === 'subscription-expired' ? 'subscription' : 'trial';
  return `Your PRO ${what} ended on ${endedOn}.`;
}

/** DRAFTED. The consequence, in one clause, before the detail below it. */
export const EXPIRED_CONSEQUENCE =
  'Exporting, sharing and usage alerts stopped that day. Nothing else changed.';

// DRAFTED. The two halves of the state, as two lists rather than one paragraph.
//
// They are deliberately unequal: four lines, and only two of them are losses.
// §4.2 forbids anything that makes a paid control look broken, and the same
// applies to the modal behind it — a tenant reading this has lost two actions,
// not their data, and the layout should be the first thing that says so.
export const STILL_YOURS: { label: string; detail: string }[] = [
  { label: 'Analytics and Orders', detail: 'every card, filter and table, exactly as before' },
  { label: 'Files you already exported', detail: 'in Export Management, for their own 30 days' },
  { label: 'Your alert setup', detail: 'thresholds and recipients' },
  { label: 'The team you already have', detail: 'everyone stays, whatever the count' },
];

export const NEEDS_PRO: { label: string; detail: string }[] = [
  { label: 'New exports', detail: 'any Analytics metric or page, the order list, benefit activity' },
  { label: 'Sharing', detail: 'a link to an Analytics page' },
  { label: 'Usage alerts', detail: 'switching one back on, or changing a threshold' },
  { label: 'Extra team seats', detail: 'inviting past the 10 free seats' },
];

export const STILL_YOURS_HEADING = 'Still yours';
export const NEEDS_PRO_HEADING = 'Needs PRO';

// DRAFTED. Nothing in §9 says this, and it is the sentence that stops a tenant
// going to look for data they think they have lost.
export function expiredRestore(state: PaidState): string {
  const back =
    state === 'subscription-expired'
      ? 'the day the subscription is active again'
      : 'the day a PRO subscription starts';
  return `Nothing was deleted. Your alerts stopped running, and everything else is as you left it — all of it returns ${back}.`;
}

// DRAFTED. The free thing to do from here, and the answer to the question that
// usually brought the tenant to this click: where is my file? §5.4 gave the
// expired state a navigational secondary too ("Back to Orders"), before the
// locked page was replaced by this modal.
export const CTA_EXPORTS = 'Go to Export Management';

// ---- the banner ----
//
// §9's banner.trial is "PRO trial · ends {date} · {n} days left" — three facts
// with separators, which is a badge rather than a sentence. The TrialBadge
// already carries "Trial · {n} days left", so the banner would otherwise say
// the day count twice. These keep every fact §9 asked for and put the count in
// the badge, the date and the consequence in the line beside it.
//
// DRAFTED. A rewording of an approved string, keeping every fact §9 asked for.
export function bannerTrial(daysLeft: number, endsOn: string): string {
  const when = daysLeft <= 0 ? 'ends today' : daysLeft === 1 ? 'ends tomorrow' : `ends on ${endsOn}`;
  return `Your PRO trial ${when}. Exporting, sharing and usage alerts are open until then.`;
}

// The expired banner has no string of its own. It says exactly what the paywall
// modal's first line says — expiredLead, then EXPIRED_CONSEQUENCE — because the
// banner is the announcement and the modal is what the tenant meets when they
// test it, and two separately worded accounts of the same change are two
// chances to disagree. §9's banner.expired is not used: it says Export
// Management locks, which decision 1 made false.
//
// It also means Yasin approves one pair of sentences instead of two, and a
// correction to either lands on both surfaces at once.

// ---- Settings → Plan ----
//
// CHANGED, confirmed by Yana 7 Dec. §6.3's "Shown as" column is a set of
// sentences — "Trial · ends on {date}", "Free · trial ended on {date}" — which
// put the plan and its date in one string. The plan row now shows a **badge**
// and nothing else, and the date moves to its own row below. Three badges exist
// and no more: Free, Trial · N days left, PRO.
//
// What that buys: the status reads the way every other status in the product
// reads, as a badge rather than prose; a lapsed trial is plainly Free, because
// it wears the Free badge; and the end date stops appearing twice, which it did
// when "ends on 14 January" sat directly above a period row ending in the same
// date.
//
// Two of §6.3's rows had already gone with decision 8: `Requested`, which no
// longer exists, and `Trial ending`, which is backend-side and never shown.
//
// DRAFTED, all four. The period line names the thing on the left and dates it
// on the right, so neither half repeats the other.
export function planPeriod(
  state: PaidState,
  date: string,
  startedOn?: string,
): { label: string; value: string } | null {
  switch (state) {
    case 'trial':
      return { label: 'Trial period', value: startedOn ? `${startedOn} – ${date}` : `Ends on ${date}` };
    case 'trial-expired':
      return { label: 'Trial', value: `Ended on ${date}` };
    case 'subscribed':
      return { label: 'Subscription', value: `Expires on ${date}` };
    case 'subscription-expired':
      return { label: 'Subscription', value: `Ended on ${date}` };
    // A tenant who has never started a trial has no period to show, and an
    // empty row would invite one.
    default:
      return null;
  }
}

// DRAFTED. §6.4 step 5: the modal stays open, says the setup failed, and offers
// Retry only — the service rolls back completely, so no trial is consumed.
// Saying so is worth the words: one trial per tenant makes a failed attempt
// look far more expensive than it is.
export const FAILURE_TITLE = "We couldn't start your trial";
export const FAILURE_BODY =
  'Nothing was set up and your free trial has not been used. Try again, and the action you clicked will run as soon as the trial starts.';
export const CTA_RETRY = 'Retry';

// NEW, not a rewrite. TrialBanner returns null for `subscribed`, so a
// subscription admin meets silence and then the expired modal, while a trial
// admin gets a banner that cannot be dismissed under two days. This is the
// final-stretch banner that closes that gap, drawn in `banner-subscription`.
//
// The verb differs from the trial's on purpose: a trial is told what is open
// until then, a subscriber what renewing keeps, because the subscriber is the
// one of the two who can act on it directly.
export function bannerSubscription(daysLeft: number, endsOn: string): string {
  const when = daysLeft <= 0 ? 'ends today' : daysLeft === 1 ? 'ends tomorrow' : `ends on ${endsOn}`;
  return `Your PRO subscription ${when}. Renew to keep exporting, sharing and usage alerts.`;
}
