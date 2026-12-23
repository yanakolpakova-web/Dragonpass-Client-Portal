import { Crown } from '@phosphor-icons/react';
import { Tag } from 'antd';
import type { PaidLevel, PaidState } from './paidState';
import { markFor } from './paidState';

// The commercial marks: the PRO badge and the ADD-ON badge. Built once and
// reused in every module — §4 allows no new colour, no new badge shape, no
// per-module variant. These are deliberately NOT part of Badge.tsx: that file
// is the vocabulary for what a *record* is (an order is CONFIRMED, an
// entitlement is EXHAUSTED). A commercial mark says what the *tenant* may do,
// and mixing the two invites `<Badge variant="pro">` into a table cell where it
// means nothing.
//
// Two forms and no others, settled by Yasin 10 Dec: the pill, crown then word,
// wherever there is room for a label; and the crown alone in a corner circle
// where there is not. There is no third form and no lock — see below.
//
// Size follows the badge spec: 10px caps, 7px of side padding, a full radius —
// held as a fixed 18px height rather than vertical padding, so the pill is the
// same height whatever sits inside it, and both levels match.
//
// That box is centred by flex, not left to block layout (Yana, 16 Dec). Ant
// gives the Tag `display: block` with a 16px line box inside those 18px, and a
// block puts its line at the top, so the spare 2px all fell below: 1px above
// the content and 3px under it. Centring splits it.
//
// Colour: a subtle violet, `commercial.pro`, and the same one everywhere —
// §4's "no new colour, no new badge shape, no per-module variants" asks for the
// set to be built once here and then reused across the product, not for the
// palette to stay closed (Yana, 7 Dec).
//
// Violet because every other hue in the badge vocabulary is already spoken for
// and means something else: green is CONFIRMED and ENTITLEMENT, amber is
// PENDING and TEST and the trial itself, red is CANCELLED, blue is the
// UNLIMITED entitlement, grey is INACTIVE and AVAILABLE. A commercial mark
// borrowing any of them would read as a record's status. Violet is the one
// unclaimed hue, so PRO cannot be mistaken for a state of the data.
//
// Subtle rather than filled because §4.1 settles the density argument before it
// starts: "If a page contains five paid actions, each action carries its own
// badge and the page header carries none." On Analytics that is one mark per
// widget — a KPI card, a chart and a table all export — so the count is however
// many widgets the open dashboard holds, and a custom one holds whatever was
// dragged onto it. A mark that repeats without bound has to be quiet: badges
// that appear on everything stop being read, and repeated callouts measurably
// slow down scanning a list. GitLab's Pajamas puts it as "visible but not
// punitive".
//
// The crown rather than the word alone (Yasin, 10 Dec): on a metric card a bare
// PRO pill reads as a claim about the metric — that this figure is the special
// one — where a glyph reads as a property of the control beside it. Crown out of
// Phosphor because the alternatives each mean something else in a product this
// size: Star is a favourite, Sparkle is AI, Medal and Certificate are
// certification.
//
// And no lock, in any state. The crown is the *tier's* glyph, not the state's,
// so it stays put after expiry and the paywall's words carry the difference. A
// lock swapped in would be a second glyph saying what the modal already says,
// and on an icon-only control it put two line glyphs of the same weight side by
// side, which read as one garbled symbol rather than as action-plus-status.

const LEVEL_LABEL: Record<PaidLevel, string> = {
  pro: 'PRO',
  addon: 'ADD-ON',
};

// The two `commercial.pro` tokens (D184). PRO keeps a hue of its own - every
// other colour in the badge vocabulary names a record's state, and a commercial
// mark borrowing one would read as a state of the data.
const PRO_BG = 'var(--commercial-pro-bg)';
const PRO_TEXT = 'var(--commercial-pro-text)';

const LEVEL_STYLE: Record<PaidLevel, React.CSSProperties> = {
  // One PRO badge, one colour, everywhere - gated controls, Settings, the
  // banner. A second treatment for "emphasis" is how a product ends up with
  // two PRO badges that mean the same thing.
  // No border: a filled badge has none, and Ant's own 1px transparent one
  // (which it gives every variant so filled and outlined line up) was taking
  // 2px of the pill's height as invisible border box (Yana, 16 Dec).
  pro: { background: PRO_BG, color: PRO_TEXT, border: 'none' },
  // ADD-ON is the outline: transparent fill, 1px edge in the same violet, so it
  // reads as a different category rather than a louder PRO.
  // ADD-ON is the one that really has an edge, so it keeps the 1px and loses
  // it from its content box instead — both badges stay 18px tall.
  addon: { background: 'transparent', borderColor: PRO_TEXT, color: PRO_TEXT },
};

interface PaidMarkProps {
  level?: PaidLevel;
  className?: string;
}

/**
 * The badge: crown, then the word. Use inside PaidControl, or directly where
 * you place it yourself.
 *
 * The crown is PRO's. ADD-ON keeps the word alone — it is a separate tier sold
 * per contract, not a louder PRO, and giving it the same glyph would be the one
 * change that makes the two badges hard to tell apart at 10px.
 */
export function PaidMark({ level = 'pro', className = '' }: PaidMarkProps) {
  return (
    <Tag
      variant={level === 'pro' ? 'filled' : 'outlined'}
      // display/alignItems go in style, not a class: Ant's own `.ant-tag` rule
      // is a single class too, so a Tailwind utility for the same property
      // would resolve by stylesheet order rather than by being written here.
      style={{
        ...LEVEL_STYLE[level],
        textTransform: 'uppercase',
        display: 'inline-flex',
        alignItems: 'center',
        height: 18,
      }}
      className={`font-semibold whitespace-nowrap ${className}`}
    >
      {/* Ant's Tag is not a flex box, so a bare icon sits on the text's
          baseline and the crown rides low. The row is its own flex line. */}
      <span className="inline-flex items-center">
        {level === 'pro' && (
          <Crown size={11} strokeWidth={2.5} aria-hidden className="mr-[3px] -ml-[1px] shrink-0" />
        )}
        {LEVEL_LABEL[level]}
      </span>
    </Tag>
  );
}

/**
 * The badge shrunk to its glyph, in the top-right corner of an icon-only
 * control — GitLab's feature-management pattern. The word rides with a
 * labelled control; where there is no label there is no room for it, and a
 * pill beside a 36px square doubles the control's width.
 *
 * Offset 2px in and 2px down from the corner rather than hung outside it: on
 * the corner proper the ring reads as a notch cut out of the button's edge.
 * The white ring is what separates it from whatever it overlaps, so it is part
 * of the mark, not decoration.
 *
 * `title` and `aria-label` carry the word the badge has no room for — Pajamas
 * asks for a tooltip on an icon-only mark, and without it the badge is a
 * coloured dot to a screen reader.
 */
export function PaidCornerMark() {
  return (
    <span
      title="PRO"
      aria-label="PRO"
      style={{ background: PRO_BG, color: PRO_TEXT }}
      className="absolute -top-0.5 -right-0.5 z-10 w-[17px] h-[17px] flex items-center justify-center rounded-full ring-2 ring-[color:var(--surface-default)]"
    >
      <Crown size={10} strokeWidth={2.5} aria-hidden />
    </span>
  );
}

interface PaidControlProps {
  state: PaidState;
  level?: PaidLevel;
  /** The control's own content — a label, an icon, or both. */
  children: React.ReactNode;
  className?: string;
}

/**
 * Wraps a labelled paid entry and places its mark: one pill after the content.
 *
 * Labelled only. An icon-only control has no label for a pill to sit beside,
 * so it takes PaidCornerMark on the button itself — see above. A mark inside
 * the button displaces nothing, so there is no slot to reserve and nothing for
 * this wrapper to do there.
 *
 * It annotates; it never disables. §4.2 lists the forbidden alternatives
 * explicitly — disabled state, opacity below 1, a hidden control, a tooltip as
 * the only explanation — so there is deliberately no `disabled` prop to reach
 * for. An unentitled tenant clicks the control and gets the paywall; that click
 * is the whole mechanism.
 */
export function PaidControl({
  state,
  level = 'pro',
  children,
  className = '',
}: PaidControlProps) {
  const mark = markFor(state, level);

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {children}
      {mark !== 'none' && <PaidMark level={level} />}
    </span>
  );
}
