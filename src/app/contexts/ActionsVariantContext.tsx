import { createContext, useContext, type ReactNode } from 'react';

// How a dashboard's actions are presented, and what shape the commercial mark
// takes. Both default to what the prototype ships today, so the main app is
// unchanged by this file existing — only the usability-test build overrides it.
//
// This lives beside the other contexts rather than in src/usertest/ because
// DashboardActions reads it. A component in the product importing from the
// test harness would be the dependency pointing the wrong way, and the test
// build would stop being something that can simply be deleted.

/** Where the four dashboard actions live. */
export type ActionsLayout =
  | 'menu'   // one ⋮ opening a menu of labelled rows — what ships today
  | 'icons'; // a divider, then four icon buttons in the row itself

/** What the PRO mark looks like. */
export type MarkGlyph =
  | 'word'   // the PRO pill as built — no glyph
  | 'crown'; // a crown ahead of the word, and the glyph alone in a corner badge

interface ActionsVariantValue {
  layout: ActionsLayout;
  glyph: MarkGlyph;
  /**
   * Whether a lapsed tenant's mark swaps the glyph for a lock. False is the
   * option-C reading: once the badge carries a crown of its own, the lock
   * leaves the controls entirely and the modal's words carry the difference.
   */
  lockAfterExpiry: boolean;
}

const DEFAULT: ActionsVariantValue = {
  layout: 'menu',
  glyph: 'word',
  lockAfterExpiry: true,
};

const ActionsVariantContext = createContext<ActionsVariantValue>(DEFAULT);

export function ActionsVariantProvider({
  children,
  ...value
}: Partial<ActionsVariantValue> & { children: ReactNode }) {
  return (
    <ActionsVariantContext.Provider value={{ ...DEFAULT, ...value }}>
      {children}
    </ActionsVariantContext.Provider>
  );
}

// No null check and no throwing provider guard: the default *is* the product's
// behaviour, so every screen outside the test build reads it without being
// wrapped in anything.
export function useActionsVariant() {
  return useContext(ActionsVariantContext);
}
