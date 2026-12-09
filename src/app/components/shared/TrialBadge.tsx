// The trial marker. While a trial runs, every paid control drops its badge and
// behaves as bought, so this is the only mark left in the product — the one
// place a tenant reads "everything is open" at a glance.
//
// Place: page header and Settings > Plan. Never on an individual button, never
// repeated per card (§4.2 forbids a countdown on every card). There is no
// `size` or `placement` prop because there are only two places it may go.
//
// Amber, from the token the product already uses for a pending, time-bound
// state (#FEF3C7 / #92400E — the same pair as PENDING and TEST). A trial is
// exactly that: real access with a clock on it.

interface TrialBadgeProps {
  daysLeft: number;
  className?: string;
}

export function TrialBadge({ daysLeft, className = '' }: TrialBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[10px] h-[18px] px-[7px] text-[10px] leading-none font-semibold uppercase tracking-wide font-['Cabin',sans-serif] whitespace-nowrap bg-[#FEF3C7] text-[#92400E] ${className}`}
    >
      {/* tabular-nums so 9 and 67 occupy the same width and the badge never
          reflows as the trial counts down (§6.2's layout note). */}
      Trial · <span className="tabular-nums mx-[0.25em]">{daysLeft}</span>
      {daysLeft === 1 ? 'day left' : 'days left'}
    </span>
  );
}
