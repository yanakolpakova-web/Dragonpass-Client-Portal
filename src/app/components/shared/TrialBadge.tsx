import { Tag } from 'antd';

// The trial marker. While a trial runs, every paid control drops its badge and
// behaves as bought, so this is the only mark left in the product - the one
// place a tenant reads "everything is open" at a glance.
//
// Place: page header and Settings > Plan. Never on an individual button, never
// repeated per card (§4.2 forbids a countdown on every card). There is no
// `size` or `placement` prop because there are only two places it may go.
//
// Amber, from the approved scale - the same pair the warning badges carry. A
// trial is exactly that: real access with a clock on it.

interface TrialBadgeProps {
  daysLeft: number;
  className?: string;
}

export function TrialBadge({ daysLeft, className = '' }: TrialBadgeProps) {
  return (
    <Tag
      variant="filled"
      // No border, and the row centred by flex: Ant gives every Tag variant a
      // 1px transparent border so filled and outlined line up, which took 2px
      // of the pill as invisible border box, and block layout then dropped the
      // line box to the top. Both go in `style`, since `.ant-tag` is a single
      // class too and a utility would resolve by stylesheet order (Yana, 16 Dec).
      style={{ background: 'var(--badge-warning-bg)', color: 'var(--badge-warning-text)', textTransform: 'uppercase', border: 'none', display: 'inline-flex', alignItems: 'center', height: 18 }}
      className={`font-semibold whitespace-nowrap ${className}`}
    >
      {/* tabular-nums so 9 and 67 occupy the same width and the badge never
          reflows as the trial counts down (§6.2's layout note). */}
      Trial · <span className="tabular-nums mx-[0.25em]">{daysLeft}</span>
      {daysLeft === 1 ? 'day left' : 'days left'}
    </Tag>
  );
}
