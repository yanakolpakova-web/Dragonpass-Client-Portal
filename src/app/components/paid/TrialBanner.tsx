import { X } from 'lucide-react';
import type { PaidState } from '../shared/paidState';
import { PaidMark } from '../shared/PaidMark';
import { TrialBadge } from '../shared/TrialBadge';
import { UpgradeCta } from '../shared/UpgradeCta';
import { bannerTrial, expiredLead, EXPIRED_CONSEQUENCE } from './paywallCopy';

// The one piece of commercial UI that belongs to the tenant rather than to a
// page, so it sits where tenant-scope things sit: full width, directly under
// TopBar, above the nav rail and the page. Putting it inside a page header
// would make a fact about the account look like a fact about Analytics.
//
// It is not a reminder schedule. §6.2's 30/7/1-day milestones went away with
// the reminder emails (decision 11), so there is one banner that is simply
// present for the whole trial. The only escalation is at the end, and it is
// made by taking the dismiss away rather than by turning the strip red —
// §4.2's refusal to make paid states look like faults applies here too.
//
// Colour: none of its own. The strip is the neutral surface every other header
// block uses, and the state is carried by the mark on the left — TrialBadge
// while the trial runs, the locked PRO pill once it has not. That pill is the
// same mark the gated controls wear, so the banner and the thing it explains
// are visibly the same subject, and §4 gains no new colour.

interface TrialBannerProps {
  state: PaidState;
  /** Days remaining in the trial. Read only while `state` is `trial`. */
  daysLeft?: number;
  /** Trial end date, or the date access lapsed. Pre-formatted, e.g. "14 January". */
  date: string;
  /** Whether the tenant has dismissed it. Ignored once it can no longer be dismissed. */
  dismissed?: boolean;
  onDismiss?: () => void;
  onContact?: () => void;
}

export function TrialBanner({
  state,
  daysLeft = 0,
  date,
  dismissed = false,
  onDismiss,
  onContact,
}: TrialBannerProps) {
  if (state === 'free' || state === 'subscribed') return null;

  const running = state === 'trial';

  // "If the tenant dismisses it, it returns once, one day before the trial ends,
  // and is not dismissible then." That is one rule, not two: the final day
  // simply cannot be dismissed, so a dismissal taken earlier stops applying and
  // the banner is back. No second flag, and nothing to reset when the trial is
  // extended — a tenant given more days gets the dismissible banner again.
  const dismissible = running ? daysLeft > 1 : true;
  if (dismissed && dismissible) return null;

  return (
    // px-6 and #e2e8f0, not the page's px-8 and #e5e7eb: this is a top-bar
    // family element. TopBar and TestModeBanner both inset by 24px, so the
    // dismiss lands under the bell rather than 8px inside it.
    <div className="shrink-0 w-full flex items-center gap-3 bg-white border-b border-[#e2e8f0] px-6 py-2.5 font-['Cabin',sans-serif]">
      {running ? <TrialBadge daysLeft={daysLeft} /> : <PaidMark locked />}

      {/* The sentence is what gives on a narrow window — it wraps to a second
          line. The action does not: truncating a notice loses words that matter
          more than the height does.

          Expired reads as two sentences rather than one. The fact and its date
          take the page's own text colour and the consequence falls back to the
          supporting one, because the date is what a tenant checks against their
          own records and mid-sentence in a quiet strip is the hardest place to
          find it. The words are the paywall modal's, exactly: the banner
          announces the change, the modal is where they meet it, and one account
          of it cannot contradict itself. */}
      <p className="min-w-0 text-[13px] text-[#0a2333]">
        {running ? (
          bannerTrial(daysLeft, date)
        ) : (
          <>
            <span className="font-semibold">{expiredLead(state, date)}</span>{' '}
            <span className="text-[#586e7d]">{EXPIRED_CONSEQUENCE}</span>
          </>
        )}
      </p>

      {/* Fixed at the dismiss button's own height so the strip is the same
          height with it and without it. Otherwise the whole page shifts down
          15px on the final day, when the dismiss goes — the one day the tenant
          is most likely to notice something moving. */}
      <div className="ml-auto shrink-0 flex items-center gap-1 h-9">
        <UpgradeCta onClick={onContact} />
        {dismissible && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
          >
            <X size={16} className="text-[#45556c]" />
          </button>
        )}
      </div>
    </div>
  );
}
