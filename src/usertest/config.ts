import type { PaidState } from '../app/components/shared/paidState';
import type { ActionsLayout, MarkGlyph } from '../app/contexts/ActionsVariantContext';

// The study's cells, read off the URL. UserTesting hands each participant one
// link and nothing else, so every variable has to live in that link — there is
// no settings screen to reach and nothing to remember between sessions.
//
// Unknown values fall back to the default rather than throwing: a mistyped
// link should still run the session, not show a participant a blank page.

export interface TestConfig {
  layout: ActionsLayout;
  glyph: MarkGlyph;
  lockAfterExpiry: boolean;
  plan: PaidState;
  intro: boolean;
}

const LAYOUTS: ActionsLayout[] = ['menu', 'icons'];
const GLYPHS: MarkGlyph[] = ['word', 'crown'];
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
  const glyph = pick(q.get('badge'), GLYPHS, 'crown');
  return {
    layout: pick(q.get('v'), LAYOUTS, 'menu'),
    glyph,
    // Once the badge carries a crown, the crown is what stays after expiry —
    // option C. Overridable, so the opposite reading can still be shown.
    lockAfterExpiry: q.get('lock') === '1' ? true : glyph === 'word',
    plan: pick(q.get('plan'), PLANS, 'free'),
    intro: q.get('intro') !== '0',
  };
}
