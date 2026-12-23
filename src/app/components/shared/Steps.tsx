import { Steps as AntSteps } from 'antd';
import { Check, CircleNotch, Warning } from '@phosphor-icons/react';
import { cn } from './cn';

/**
 * Where a record is in a sequence it moves through on its own — a batch being
 * processed, a job in a queue. Each step reports its own state rather than the
 * strip carrying one "current" index, because a run can stop part-way: the
 * step it stopped on is `failed` and everything after it is still `pending`.
 */
export type StepState = 'done' | 'active' | 'failed' | 'pending';

export interface StepItem {
  /** What the step is doing, in words. */
  title: string;
  state: StepState;
  /**
   * A line under the title — a timestamp, a count, why it stopped. Carried on
   * the item whether or not it is shown, so turning `descriptions` on is a
   * switch rather than a rewrite.
   */
  description?: string;
}

interface StepsProps {
  /**
   * At least two — one step is not a sequence. There is no upper bound, but
   * prefer three or more: two steps say little that a single line of status
   * would not say better. Not a rule, a recommendation (Yana, 18 Dec).
   */
  items: StepItem[];
  /**
   * Show each item's `description` under its title. Off by default: the strip
   * is usually read at a glance, and a second line per step turns a glance
   * into reading.
   */
  descriptions?: boolean;
  /** Horizontal reads as a strip across the top of a panel; vertical as a list. */
  direction?: 'horizontal' | 'vertical';
  className?: string;
}

// Ant's own four, which it uses for the rail and the title colour.
const ANT_STATUS = {
  done: 'finish',
  active: 'process',
  failed: 'error',
  pending: 'wait',
} as const;

// A 24px disc in the status pair the badges already use. `h-6 w-6` with
// `shrink-0` and `aspect-square`: as a flex child next to a long title the
// disc was being squeezed into an oval, and a circle that is only sometimes
// round is worse than no circle (Yana, 18 Dec).
const DISC = 'flex h-6 w-6 shrink-0 aspect-square items-center justify-center rounded-full';

const TONE: Record<StepState, string> = {
  done: 'bg-[color:var(--badge-success-bg)]',
  active: 'bg-[color:var(--badge-info-bg)]',
  failed: 'bg-[color:var(--badge-error-bg)]',
  pending: 'bg-[color:var(--badge-neutral-bg)] border border-[color:var(--border-default)]',
};

/**
 * A step with nothing to report still says which step it is. An empty disc
 * reads as a thing that failed to load; the number reads as "fourth of five,
 * not yet" (Yana, 18 Dec). Nothing here is clickable — the number is a label.
 *
 * `text.secondary` slate-700 rather than the `icon.light` slate-400 a switched-off
 * glyph takes: a number is text, and slate-400 on the disc's slate-100 is
 * 2.40:1, well under the 4.5:1 that text has to clear. Slate-700 is 9.45:1.
 * The grey title beside it already says the step has not happened.
 */
function Marker({ state, index }: { state: StepState; index: number }) {
  return (
    <span className={cn(DISC, TONE[state])}>
      {state === 'done' && <Check size={13} className="text-[color:var(--status-success-text)]" />}
      {state === 'active' && <CircleNotch size={13} className="animate-spin text-[color:var(--status-info-text)]" />}
      {state === 'failed' && <Warning size={12} className="text-[color:var(--status-error-text)]" />}
      {state === 'pending' && (
        <span className="text-[12px] font-semibold tabular-nums text-[color:var(--text-secondary)]">{index + 1}</span>
      )}
    </span>
  );
}

/**
 * Ant's `Steps`, which owns the layout: the rail between two markers, the
 * wrapping of a long title, and a title that stays centred against its marker
 * however many lines it runs to. What is ours is the marker and the four
 * states.
 *
 * Nothing here is clickable, by design: today this is a progress bar for a
 * job the tenant is watching, not navigation. The day a long form is split
 * into stages, the steps behind the current one could become links — but
 * there is no such screen, so there is no such behaviour.
 */
export function Steps({
  items,
  descriptions = false,
  direction = 'horizontal',
  className = '',
}: StepsProps) {
  return (
    <AntSteps
      size="small"
      variant="outlined"
      // Ant 6 renamed both of these: `direction` became `orientation` and
      // `labelPlacement` became `titlePlacement`, and the old names still
      // work while warning. Ours keeps the word `direction`, which is what
      // the rest of the codebase says.
      orientation={direction}
      titlePlacement="horizontal"
      className={cn('dp-steps', className)}
      items={items.map((item, i) => ({
        title: item.title,
        status: ANT_STATUS[item.state],
        icon: <Marker state={item.state} index={i} />,
        ...(descriptions && item.description ? { content: item.description } : {}),
      }))}
    />
  );
}
