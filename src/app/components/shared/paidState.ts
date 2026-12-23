// The tenant's commercial state, and the three questions every paid entry asks
// of it. One record, read everywhere: §7.6 — "the client keeps no feature list
// of its own", so no screen decides for itself what a state means.
//
// Five states, not the brief's four. §8 lists free·unentitled / trial /
// expired / PRO, which is a drawing checklist for one button; it collapses the
// two ways a tenant can lose access. A lapsed trial and a lapsed subscription
// look identical and read differently — same lock, same badge, different copy
// behind the click, and neither is ever offered a trial again.
export type PaidState =
  | 'free'                  // never trialled, nothing bought
  | 'trial'                 // trial running
  | 'trial-expired'         // trial ran out, never bought
  | 'subscribed'            // paid and current
  | 'subscription-expired'; // paid once, lapsed without renewal

// PRO is the subscription level in the client's language; ADD-ON is sold per
// contract and never covered by the trial (§3). The admin console's own names
// — Free / Subscription / Enterprise — never reach the tenant.
export type PaidLevel = 'pro' | 'addon';

// What the control wears. Two values, since Yasin settled the crown on 10 Dec:
// the badge is the tier's mark, not the state's, so it does not change shape
// when access lapses. §5.5's "a lock instead of the PRO badge" described the
// Export Management nav row, which no longer carries a mark at all.
export type PaidMarkKind = 'badge' | 'none';

export function markFor(state: PaidState, level: PaidLevel = 'pro'): PaidMarkKind {
  // An add-on has no lifecycle to read the state against. §3 gives PRO three
  // marks — badge while unentitled, lock once access has lapsed, none while
  // active — and gives ADD-ON one: "entries carry an outlined ADD-ON badge",
  // full stop. It is sold per contract and never covered by the trial, so no
  // tenant state this release can produce reaches it.
  //
  // Which means the badge stays on through trial and subscription alike. Read
  // without the level, a subscriber's add-on entry came out unmarked and read
  // as free — the exact opposite of what they are owed, and the one way the
  // subscribed state could have been wrong while rendering nothing.
  if (level === 'addon') return 'badge';

  switch (state) {
    case 'free':
      return 'badge';
    case 'trial':
    case 'subscribed':
      return 'none';
    // The same badge a never-entitled tenant wears. What differs is the words
    // behind the click, which is where the difference belongs: a glyph cannot
    // say "you had this and it lapsed", and the paywall says it in a sentence.
    case 'trial-expired':
    case 'subscription-expired':
      return 'badge';
  }
}

// Whether the click runs the action or opens the paywall. During the trial
// every PRO capability behaves as bought — no badge, no counter, no allowance.
export function isEntitled(state: PaidState, level: PaidLevel = 'pro'): boolean {
  if (level === 'addon') return false; // add-ons are never granted by this release
  return state === 'trial' || state === 'subscribed';
}

// Only a tenant who has never bought and never trialled. Both expired states
// route to the account manager instead — offering a second trial is the one
// thing the expired copy must never do.
//
// The two are refused for different reasons, which is why the expired copy
// never states one. A lapsed trial is refused because the trial was taken; a
// lapsed subscription because the tenant has already bought, and a buyer who
// skipped the trial has one unused to this day. "One trial per account" is
// true in the offer modal and would be false here, so the expired modal says
// nothing about trials at all.
//
// OPEN: the second refusal has never been agreed. §2 gives one trial per
// account, which covers the lapsed trial; refusing a first trial to a tenant
// who bought instead of trialling is a commercial policy nobody has stated.
// This takes the strict reading pending Yasin's answer — if it changes, this
// function gains one state and that tenant meets the offer modal instead of
// the expired one.
export function offersTrial(state: PaidState, level: PaidLevel = 'pro'): boolean {
  if (level === 'addon') return false; // "Add-ons never become available during the trial" (§3)
  return state === 'free';
}
