import * as Phosphor from '@phosphor-icons/react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';

/**
 * Every icon Phosphor ships, as a name → component map, for Storybook's icon
 * pickers. Nothing in the product imports this: the app names the handful of
 * icons it uses, one import at a time, so the bundle only carries those.
 *
 * Phosphor exports each icon twice — `Trash` and `TrashIcon` — plus `IconBase`,
 * `IconContext` and the `SSR` namespace, which are not glyphs. Only the bare
 * names are kept, so the picker lists each drawing once.
 */
const NOT_GLYPHS = new Set(['IconBase', 'IconContext', 'SSR']);

const isIcon = (value: unknown): value is PhosphorIcon =>
  typeof value === 'object' && value !== null && '$$typeof' in value;

export const PHOSPHOR = Object.fromEntries(
  Object.entries(Phosphor).filter(
    ([name, value]) =>
      /^[A-Z]/.test(name) && !name.endsWith('Icon') && !NOT_GLYPHS.has(name) && isIcon(value),
  ),
) as Record<string, PhosphorIcon>;

export const PHOSPHOR_NAMES = Object.keys(PHOSPHOR).sort();

/** The argTypes entry that turns an `icon` prop into a picker over the library. */
export const iconArgType = {
  control: 'select' as const,
  options: PHOSPHOR_NAMES,
  mapping: PHOSPHOR,
  description: 'Any icon from Phosphor. Type the first letters to jump down the list.',
};

/**
 * The same picker for a prop that takes an element rather than a component —
 * `EmptyState`'s `icon`, which is `<Tray size={20} />` in the product.
 */
export const iconNodeArgType = (size: number) => ({
  control: 'select' as const,
  options: PHOSPHOR_NAMES,
  mapping: Object.fromEntries(
    PHOSPHOR_NAMES.map(name => {
      const Glyph = PHOSPHOR[name];
      return [name, <Glyph size={size} />];
    }),
  ),
  description: 'Any icon from Phosphor. Type the first letters to jump down the list.',
});
