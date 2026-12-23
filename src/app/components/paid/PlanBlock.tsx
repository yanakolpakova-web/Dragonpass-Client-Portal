import type { PaidState } from '../shared/paidState';
import { PaidMark } from '../shared/PaidMark';
import { TrialBadge } from '../shared/TrialBadge';
import { UpgradeCta } from '../shared/UpgradeCta';
import { planPeriod } from './paywallCopy';
import { Card } from '../shared/Card';

// Settings → Plan, a page of its own in the Settings list. Decision 12 puts
// plan and trial information there and nowhere else: there is no payment module
// and no in-app upgrade entry, so this block states facts and names the person
// who can change them.
//
// It is deliberately not a form. Every other Settings page is full of editable
// boxed fields; everything here is a fact the tenant cannot edit, so the values
// are plain text on the same 200px label column. Boxing them in grey read-only
// fields would have made a settings page look half-disabled, when nothing here
// was ever editable in the first place.
//
// `PlanBlock` is the heading plus the card, which the docs deck uses; the page
// itself renders `PlanCard` alone, since its own title already says Plan.

interface AccountManager {
  name: string;
  email: string;
}

interface PlanBlockProps {
  state: PaidState;
  /** Days remaining; read only while `state` is `trial`. */
  daysLeft?: number;
  /** The date the current plan ends, or ended. Pre-formatted, e.g. "14 January". */
  date: string;
  /** The day the trial began, for the period range. */
  startedOn?: string;
  accountManager: AccountManager;
}

/**
 * The plan, as a badge and nothing else. Exactly three exist.
 *
 * `Free` is the resting state and both lapsed states are *also* Free — a trial
 * or a subscription that ended leaves the tenant on the free plan, so they wear
 * the Free badge and the row below says what ended. Nobody is shown a broken
 * PRO.
 *
 * PRO is the same violet badge it is everywhere else — one PRO badge, one
 * colour, product-wide. Beside the grey Free badge the hue alone separates
 * them, which is what the two states this block exists to distinguish need.
 */
export function PlanBadge({ state, daysLeft = 0 }: { state: PaidState; daysLeft?: number }) {
  if (state === 'trial') return <TrialBadge daysLeft={daysLeft} />;
  if (state === 'subscribed') return <PaidMark />;
  // Grey, from the pair Badge.tsx already uses for AVAILABLE — not the INACTIVE
  // pair, which is the same grey on a lighter text and means switched off.
  return (
    <span className="inline-flex items-center rounded-full h-[18px] px-[7px] text-[10px] leading-none font-semibold uppercase tracking-wide whitespace-nowrap bg-[color:var(--badge-neutral-bg)] text-[color:var(--text-secondary)]">
      Free
    </span>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
      <span className="font-medium text-[14px] text-[color:var(--text-primary)] sm:w-[200px] sm:shrink-0">
        {label}
      </span>
      <div className="text-[14px] text-[color:var(--text-primary)]">{children}</div>
    </div>
  );
}

/** The card alone, without the section heading above it. */
export function PlanCard({ state, daysLeft = 0, date, startedOn, accountManager }: PlanBlockProps) {
  const period = planPeriod(state, date, startedOn);
  const entitled = state === 'subscribed';

  return (
    <Card>
      <div className="p-6">
      <div className="flex flex-col gap-5">
        <Row label="Current plan">
          <PlanBadge state={state} daysLeft={daysLeft} />
        </Row>

        {period && (
          <Row label={period.label}>
            <span className="tabular-nums">{period.value}</span>
          </Row>
        )}

        <Row label="Account manager">
          <span>
            {accountManager.name}
            <span className="text-[color:var(--text-tertiary)]"> · {accountManager.email}</span>
          </span>
        </Row>
      </div>

      {/* No CTA for a subscriber: the upgrade CTA is the way out of a gated
          state, and they are not in one. Their manager is listed above, which
          is all this block owes them.

          No "Start free trial" for a free tenant either, however natural it
          looks here. §6.3 starts a trial "from any paid entry", and that is
          the whole point of the paywall — the action you were trying to take
          runs the moment the trial begins. Started from Settings, a trial
          begins with nothing happening. */}
      {!entitled && (
        <div className="mt-6 pt-5 border-t border-[color:var(--border-default)]">
          <UpgradeCta variant="secondary" />
        </div>
      )}
    </div>
    </Card>
  );
}

export function PlanBlock(props: PlanBlockProps) {
  return (
    <div>
      <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">Plan</h3>
      <p className="mt-0.5 text-[12px] text-[color:var(--text-tertiary)]">
        Your plan is set by your account manager. Changes are made offline.
      </p>
      <div className="mt-3">
        <PlanCard {...props} />
      </div>
    </div>
  );
}
