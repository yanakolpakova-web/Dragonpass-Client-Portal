import type { Icon as PhosphorIcon } from '@phosphor-icons/react';

interface IconBoxProps {
  /**
   * The Phosphor component, never an element. The tile sizes and colours the
   * glyph itself, so a usage cannot hand it a different one.
   */
  icon: PhosphorIcon;
  /** The thing the tile marks is switched off — the glyph takes `icon.disabled`. */
  disabled?: boolean;
  /** Position only: a margin placing the tile in its row. Never size, radius or colour. */
  className?: string;
}

/**
   * The tinted tile a product glyph sits in.
   *
   * `surface.tile` slate-100 with a `border.default` slate-200 outline. The
   * fill alone was one step off `surface.page` slate-50, so on the benefit
   * detail header — which is on the page, not on a card — the tile all but
   * vanished. Filling it two steps darker fixed that and cost more than it was
   * worth: the tile started reading as a filled chip. The outline does the same
   * job with the lighter fill, because it is the *edge* that was missing, not
   * the weight (Yana, 18 Dec).
   *
   * **One tile, one glyph** (D122). It was `size="sm" | "md"` with a usage free
   * to add `w-12 h-12 rounded-xl` on top, and each passing its own glyph at 16,
   * 18, 20 or 22px in one of three colours — so the same mark was drawn nine
   * ways across six screens. The size prop and the children are gone: 40px, an
   * 8px corner, an 18px glyph in `icon.primary` (D177), and `disabled` for
   * the one real state.
   *
   * **The off state is a token, never opacity** (D169). The card above carried
   * `opacity-60`, which composited this glyph down to 3.02:1 — under the 3:1 a
   * non-text mark has to clear, and lighter than `icon.disabled` itself, which
   * is the value the state actually means. Opacity dims everything by the same
   * fraction and belongs to no token, so what lands on screen cannot be read
   * off the scale.
   *
   * `border` on a `w-10 h-10` box keeps the box 40px — Tailwind's preflight sets
   * `box-sizing: border-box` — so nothing beside it moves.
 */
export function IconBox({ icon: Glyph, disabled = false, className = '' }: IconBoxProps) {
  return (
    <div
      className={`w-10 h-10 rounded-lg bg-[color:var(--surface-tile)] border border-[color:var(--border-default)] flex items-center justify-center shrink-0 ${className}`}
    >
      <Glyph size={18} className={disabled ? 'text-[color:var(--icon-disabled)]' : 'text-[color:var(--icon-primary)]'} />
    </div>
  );
}
