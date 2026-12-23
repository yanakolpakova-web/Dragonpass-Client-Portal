import type { PaidState } from '../app/components/shared/paidState';

// The study's cells, read off the URL. UserTesting hands each participant one
// link and nothing else, so every variable has to live in that link — there is
// no settings screen to reach and nothing to remember between sessions.
//
// Unknown values fall back to the default rather than throwing: a mistyped
// link should still run the session, not show a participant a blank page.

export interface TestConfig {
  plan: PaidState;
  intro: boolean;
}

// The study's two variant cells — the ⋮ menu against the icon row, and the
// word against the crown — were settled by Yasin on 10 Dec, so the link no
// longer carries them. What is left is the plan state and the intro screen.
const PLANS: PaidState[] = [
  'free',
  'trial',
  'trial-expired',
  'subscribed',
  'subscription-expired',
];

function pick<T extends string>(raw: string | null, allowed: T[], fallback: T): T {
  return allowed.includes(raw as T) ? (raw as T) : fallback;
}

export function readConfig(search = window.location.search): TestConfig {
  const q = new URLSearchParams(search);
  return {
    plan: pick(q.get('plan'), PLANS, 'free'),
    intro: q.get('intro') !== '0',
  };
}
