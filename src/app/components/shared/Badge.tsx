import type { ReactNode } from 'react';
import { Tag } from 'antd';

/**
 * A badge says what state a record is in, and there are five such states.
 *
 * Yana, 11 Dec: the thirteen ad-hoc pairs this replaces named the same state
 * more than once - Confirmed and Active were both success in two different
 * greens, Pending, Low and Requested were three names for warning. A badge's
 * colour now comes from what it means, so two records in the same state cannot
 * look like two different states.
 */
export type BadgeTone = 'success' | 'warning' | 'info' | 'neutral' | 'error';

// Every pair is <scale>-100 behind that scale's text step, read off the
// approved primitives: -800 for the four states, slate-700 for neutral, which
// is what `text.secondary` names (D71). One rule for all five, so a new state has
// nowhere to drift to.
//
// The pairs are `badge.*`, named rather than written (D170). They sat here as
// ten literal hexes until then: the colour went into `style`, not into a
// class, so no sweep looking for `text-[#…]` ever saw them, and this was the
// last shared component holding values of its own.
export const TONES: Record<BadgeTone, [string, string]> = {
  success: ['var(--badge-success-bg)', 'var(--badge-success-text)'],
  warning: ['var(--badge-warning-bg)', 'var(--badge-warning-text)'],
  info:    ['var(--badge-info-bg)',    'var(--badge-info-text)'],
  neutral: ['var(--badge-neutral-bg)', 'var(--badge-neutral-text)'],
  error:   ['var(--badge-error-bg)',   'var(--badge-error-text)'],
};

interface BadgeProps {
  tone: BadgeTone;
  children: ReactNode;
  className?: string;
}

// The shape - 10px type, the pill radius, the line height - comes from the Tag
// section of the theme. A badge is not a control, so controlHeight must not
// reach it (D29): Ant sizes a Tag from fontSizeSM and lineHeightSM, which is
// why those two are set there rather than the control tokens.
// Yana, 11 Dec: every label is upper case. It is done here rather than at the
// call sites, so the data keeps whatever casing it has and a badge cannot read
// as ACTIVE on one page and Active on another.
export function Badge({ tone, children, className = '' }: BadgeProps) {
  const [bg, text] = TONES[tone];
  return (
    <Tag
      variant="filled"
      // No border, and the row centred by flex: Ant gives every Tag variant a
      // 1px transparent border so filled and outlined line up, which took 2px
      // of the pill as invisible border box, and block layout then dropped the
      // line box to the top. Both go in `style`, since `.ant-tag` is a single
      // class too and a utility would resolve by stylesheet order (Yana, 16 Dec).
      style={{ background: bg, color: text, textTransform: 'uppercase', border: 'none', display: 'inline-flex', alignItems: 'center', height: 18 }}
      className={`font-semibold ${className}`}
    >
      {children}
    </Tag>
  );
}
