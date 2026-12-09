import { Crown, Lock } from 'lucide-react';
import type { PaidLevel, PaidState } from './paidState';
import { markFor } from './paidState';

// The commercial marks: PRO badge, ADD-ON badge, lock. Built once and reused in
// every module — §4 allows no new colour, no new badge shape, no per-module
// variant. These are deliberately NOT part of Badge.tsx: that file is the
// vocabulary for what a *record* is (an order is CONFIRMED, an entitlement is
// EXHAUSTED). A commercial mark says what the *tenant* may do, and mixing the
// two invites `<Badge variant="pro">` into a table cell where it means nothing.
//
// Size follows the badge spec: 10px caps, 4px/7px padding, 10px radius — held
// as a fixed 18px height (10px caps + 8px) rather than vertical padding, so the
// pill is the same height with the lock inside it as without. Padding alone let
// the 11px lock push the badge a pixel taller, and §5.5 asks for the row not to
// jump between states.
//
// Colour: a subtle violet, #ede9fe on #5b21b6, and the same one everywhere —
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

const LEVEL_LABEL: Record<PaidLevel, string> = {
  pro: 'PRO',
  addon: 'ADD-ON',
};

const BADGE_BASE =
  "inline-flex items-center rounded-[10px] h-[18px] px-[7px] text-[10px] leading-none font-semibold uppercase tracking-wide font-['Cabin',sans-serif] whitespace-nowrap";

const LEVEL_STYLE: Record<PaidLevel, string> = {
  // One PRO badge, one colour, everywhere — gated controls, Settings, the
  // banner. A second treatment for "emphasis" is how a product ends up with
  // two PRO badges that mean the same thing.
  pro: 'bg-[#ede9fe] text-[#5b21b6]',
  // ADD-ON is the outline: transparent fill, 1px edge in the same violet, so it
  // reads as a different category rather than a louder PRO.
  addon: 'bg-transparent border border-[#5b21b6] text-[#5b21b6]',
};

interface PaidMarkProps {
  level?: PaidLevel;
  /** Access has lapsed: the lock rides inside the pill, ahead of the label. */
  locked?: boolean;
  className?: string;
}

/**
 * The badge alone. Use inside PaidControl, or directly where you place it
 * yourself.
 *
 * When `locked`, the lock sits *in* the pill rather than beside the control.
 * §4.1 asks for exactly that — "the lock appears only after expiry, in the slot
 * the badge occupied" — and it is the only arrangement that keeps one
 * commercial mark instead of two. A separate lock icon in front of an
 * icon-only control puts two line glyphs of the same weight side by side, and
 * they read as one garbled symbol rather than as action-plus-status.
 *
 * It also keeps the lock attached to the thing it is about. The glyph says what
 * the control does; the pill says whether you may do it. Merging the lock into
 * the action glyph instead would need new artwork for every action — export,
 * share, and whatever ships next.
 */
export function PaidMark({ level = 'pro', locked = false, className = '' }: PaidMarkProps) {
  return (
    <span className={`${BADGE_BASE} ${LEVEL_STYLE[level]} ${className}`}>
      {locked && <Lock size={11} strokeWidth={2.5} aria-hidden className="mr-[3px] -ml-[1px] shrink-0" />}
      {LEVEL_LABEL[level]}
    </span>
  );
}

/**
 * The lock as a standalone glyph, beside the control rather than inside the
 * badge. Kept only to draw the arrangement §4.1 rejected; the shipping lock
 * rides inside the pill.
 *
 * Violet, matching the badge, so the comparison is about placement and nothing
 * else — never amber or red. §4.2 forbids anything that makes the control look
 * broken, and an alarm-coloured lock on an enabled button reads as an error
 * rather than as a mark.
 */
export function PaidLock({ className = '' }: { className?: string }) {
  return <Lock size={14} aria-hidden className={`shrink-0 text-[#5b21b6] ${className}`} />;
}

interface PaidControlProps {
  state: PaidState;
  level?: PaidLevel;
  /**
   * Take the badge out of the flow and hang it off the control's left edge.
   *
   * For an icon-only entry this is the difference between a button that sits in
   * the same place for every tenant and one that slides ~40px sideways
   * depending on who is looking. A card's export icon is pinned to the
   * top-right corner; an in-flow badge pushes the icon off that corner for a
   * free tenant and lets it snap back once they subscribe, so the same screen
   * is laid out differently for two people looking at the same data.
   *
   * A labelled button does not want this — §5.1 puts the badge inside the
   * button, after the label, and a button is allowed to be as wide as its
   * contents.
   */
  float?: boolean;
  /** The control's own content — a label, an icon, or both. */
  children: React.ReactNode;
  className?: string;
}

/**
 * Wraps a paid entry and places its mark: one pill to the right of the
 * content, carrying the lock inside it once access has lapsed. §4.1 puts the
 * lock "in the slot the badge occupied", which is this.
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
  float = false,
  children,
  className = '',
}: PaidControlProps) {
  const mark = markFor(state, level);

  if (float) {
    // The badge sits in a slot that is always there, inside the wrapper's own
    // box: an invisible copy of the widest variant holds it open, and the real
    // badge is laid over that slot. So the control keeps its place in every
    // state — nothing moves — and the badge can never spill out of whatever
    // contains it, which positioning it outside the box (right-full) did.
    //
    // The spacer is always the locked variant because that is the widest the
    // badge ever gets. Measuring it this way rather than reserving a fixed
    // width means a change to the badge carries straight through, and two
    // floating controls side by side space themselves apart with no gap rule
    // to remember.
    //
    // The badge hangs off the *right* edge of that slot, not its left. The slot
    // is 13px wider than an unlocked PRO, and anchoring left spent that 13px as
    // dead space between the badge and the control — a gap that changed with
    // the state, which is the thing this is supposed to stop. Anchored right,
    // the badge always sits 6px from the control and grows leftwards into the
    // slack instead.
    return (
      <span className={`inline-flex items-center ${className}`}>
        <span className="relative shrink-0">
          <span className="invisible block" aria-hidden>
            <PaidMark level={level} locked />
          </span>
          {mark !== 'none' && (
            <PaidMark
              level={level}
              locked={mark === 'lock'}
              className="absolute right-0 top-1/2 -translate-y-1/2"
            />
          )}
        </span>
        <span className="w-1.5 shrink-0" />
        {children}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {children}
      {mark !== 'none' && <PaidMark level={level} locked={mark === 'lock'} />}
    </span>
  );
}

// ---------------------------------------------------------------------------
// The crown variants, under test (UEP-5378 frames 26–27). Not yet the product's
// badge: they are drawn here rather than in the deck so the usability-test
// build and the frames render the same component, and so that adopting one is
// a change to a default rather than a port.
//
// Crown out of Lucide because the alternatives each mean something else in a
// product this size: Star is a favourite, Sparkles is AI, Award and Medal are
// certification. Gem is the runner-up.
// ---------------------------------------------------------------------------

/**
 * The pill with a glyph ahead of the word. The glyph is the tier's, not the
 * state's — it stays put after expiry, which is the whole question frame 26
 * asks. Pass `locked` only to draw the arrangement where the lock replaces it.
 */
export function PaidCrownMark({
  locked = false,
  className = '',
}: { locked?: boolean; className?: string }) {
  const Glyph = locked ? Lock : Crown;
  return (
    <span className={`${BADGE_BASE} ${LEVEL_STYLE.pro} ${className}`}>
      <Glyph size={11} strokeWidth={2.5} aria-hidden className="mr-[3px] -ml-[1px] shrink-0" />
      PRO
    </span>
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
export function PaidCornerMark({ locked = false }: { locked?: boolean }) {
  const Glyph = locked ? Lock : Crown;
  return (
    <span
      title="PRO"
      aria-label="PRO"
      className="absolute -top-0.5 -right-0.5 z-10 w-[17px] h-[17px] flex items-center justify-center rounded-full bg-[#ede9fe] text-[#5b21b6] ring-2 ring-white"
    >
      <Glyph size={10} strokeWidth={2.5} aria-hidden />
    </span>
  );
}
