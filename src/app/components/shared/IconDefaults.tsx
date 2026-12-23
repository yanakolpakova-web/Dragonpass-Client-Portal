import type { ReactNode } from 'react';
import { IconContext } from '@phosphor-icons/react';
import type { IconWeight } from '@phosphor-icons/react';

/**
 * Phosphor draws the same glyph at six stroke weights; Lucide had one. The
 * product uses this one, everywhere, and this is the only place it is named —
 * change it here and every icon in the app and in Storybook moves together.
 *
 * Measured, on the straight bar of `Minus`, as a share of the glyph's box:
 *
 *   Lucide            2 / 24   = 8.33%   → 1.33px at 16px
 *   Phosphor light   12 / 256  = 4.69%   → 0.75px
 *   Phosphor regular 16 / 256  = 6.25%   → 1.00px
 *   Phosphor bold    24 / 256  = 9.38%   → 1.50px
 *
 * Neither lands on Lucide's weight: regular is a quarter lighter, bold an
 * eighth heavier. `bold` is the one (Yana, 17 Dec): at the 20px of the rail a
 * regular glyph sits visibly lighter than the semibold label beside it, and
 * the 10px corner crown all but disappears. The cost is paid at 14px, where
 * the densest glyphs — `Buildings`, `Couch` — start to close up (D93).
 */
export const ICON_WEIGHT: IconWeight = 'bold';

/**
 * The rest of the context is Phosphor's own default, written out rather than
 * left off: a Provider replaces the whole value, so a glyph that does not pass
 * its own `size` would otherwise be handed `undefined` and draw full-width.
 */
export function IconDefaults({ children }: { children: ReactNode }) {
  return (
    <IconContext.Provider
      value={{ color: 'currentColor', size: '1em', weight: ICON_WEIGHT, mirrored: false }}
    >
      {children}
    </IconContext.Provider>
  );
}
