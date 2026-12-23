import { CircleNotch, WarningCircle, Check, Crown } from '@phosphor-icons/react';
import { Modal, MODAL_SM } from '../shared/Modal';
import { Button } from '../shared/Button';
import { UpgradeCta, UPGRADE_CTA_LABEL } from '../shared/UpgradeCta';
import type { PaidState } from '../shared/paidState';
import { offersTrial } from '../shared/paidState';
import type { PaidEntry } from './paywallCopy';
import * as copy from './paywallCopy';
import { PaidMark } from '../shared/PaidMark';

// The paywall. One component for every blocked click in the product, because
// §4.2 requires the click to return the user to the screen they were on — a
// modal does that and a redirect to Settings does not.
//
// What it is NOT: a plan comparison, a price list, or a close-trap. The spec is
// explicit — one primary trial action, one secondary contact action, no price,
// no plan matrix. The Dialog's own X stays, so there is always a way out.
//
// Three phases and two causes, which is five specimens in all:
//   offer       · free tenant, trial still available
//   confirming  · §6.4 step 2 — modal stays open, spinner on the primary button
//   failed      · §6.4 step 5 — rolled back, Retry only, no trial consumed
//   expired     · trial ran out  ┐ one layout, two copy variants, neither
//   expired     · subscription   ┘ offering a second trial
//
// The expired pair does not reuse the offer's body. An offer argues for a thing
// the tenant has never had; an expired modal accounts for one they just lost,
// and after decision 5 that account is mostly good news. Different job, so a
// different body — see ExpiryStatus.
//
// Split into PaywallBody and PaywallModal because Dialog renders through a
// portal attached to <body>, which escapes the scaled frames in the handoff
// docs. The specimens render PaywallBody inside their own chrome; both read
// their strings from paywallCopy, so there is still one copy deck.

export type PaywallPhase = 'offer' | 'confirming' | 'failed';

export interface PaywallProps {
  /** Which control was clicked — names the modal, per §6.1. */
  entry: PaidEntry;
  /** The tenant's commercial state: decides whether a trial is on the table. */
  state: PaidState;
  phase?: PaywallPhase;
  /** Configured per project, default 90. Never rendered as "3 months". */
  trialDays?: number;
  trialStart?: string;
  trialEnd?: string;
  /** The date the trial or subscription lapsed, for the expired variants. */
  endedOn?: string;
  onStartTrial?: () => void;
  onRetry?: () => void;
  onContact?: () => void;
  /** Expired only: the free way out, to the files the tenant already has. */
  onOpenExports?: () => void;
}

export function paywallTitle({ entry, phase = 'offer' }: Pick<PaywallProps, 'entry' | 'phase'>) {
  return phase === 'failed' ? copy.FAILURE_TITLE : copy.TITLES[entry];
}

function ScopeList() {
  return (
    <ul className="rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-4 py-3 space-y-1.5">
      {copy.SCOPE.map(line => (
        <li key={line.screen} className="flex items-start gap-2">
          <Check size={14} className="mt-[2px] shrink-0 text-[color:var(--text-primary)]" />
          <span className="text-[14px] text-[color:var(--text-primary)]">
            <span className="font-semibold">{line.screen}</span>
            <span className="text-[color:var(--text-secondary)]"> — {line.actions}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The expired state as two lists instead of one paragraph.
 *
 * The offer's ScopeList cannot be reused here, however similar it looks. There
 * it is a promise, every line ticked, and it reads as "this is what you would
 * get". On an expired modal the identical list would read as "this is what you
 * have" while describing two things the tenant has just lost.
 *
 * So the same facts are split by whether they still hold. The halves are
 * stacked, Still yours first (Yana, 14 Dec): usage alerts and seats made them
 * even, so the order is what carries the message now — the tenant reads four
 * things they keep before anything they have lost. Side by side, the two
 * compete and the eye picks whichever is darker. The locked half is muted,
 * never struck through or tinted red: §4.2's rule that a paid control must not
 * look broken is about this screen too.
 */
function ExpiryStatus() {
  return (
    <div className="rounded-lg border border-[color:var(--border-default)] overflow-hidden">
      <Half heading={copy.STILL_YOURS_HEADING} items={copy.STILL_YOURS} />
      <Half heading={copy.NEEDS_PRO_HEADING} items={copy.NEEDS_PRO} locked />
    </div>
  );
}

function Half({
  heading,
  items,
  locked = false,
}: { heading: string; items: { label: string; detail: string }[]; locked?: boolean }) {
  return (
    <div className={locked ? 'border-t border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-4 py-3' : 'bg-[color:var(--surface-default)] px-4 py-3'}>
      <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
        {heading}
      </p>
      <ul className="mt-2 space-y-1.5">
        {items.map(item => (
          <li key={item.label} className="flex items-start gap-2">
            {locked ? (
              <Crown size={13} strokeWidth={2.5} aria-hidden className="mt-[3px] shrink-0 text-[color:var(--commercial-pro-text)]" />
            ) : (
              <Check size={14} aria-hidden className="mt-[2px] shrink-0 text-[color:var(--text-primary)]" />
            )}
            <span className="text-[14px] text-[color:var(--text-primary)]">
              <span className="font-semibold">{item.label}</span>
              <span className="text-[color:var(--text-secondary)]"> — {item.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PaywallBody({
  entry: _entry,
  state,
  phase = 'offer',
  trialDays = 90,
  trialStart = '',
  trialEnd = '',
  endedOn = '',
  onStartTrial,
  onRetry,
  onContact,
  onOpenExports,
}: PaywallProps) {
  const canTrial = offersTrial(state);
  const failed = phase === 'failed';
  const confirming = phase === 'confirming';

  return (
    <div className="space-y-4">
      {failed ? (
        <p className="text-[14px] text-[color:var(--text-secondary)] leading-relaxed">
          {copy.FAILURE_BODY}
        </p>
      ) : canTrial ? (
        <>
          <p className="text-[14px] text-[color:var(--text-secondary)] leading-relaxed">
            {copy.body(trialDays)}
          </p>
          <ScopeList />
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            {copy.dates(trialStart, trialEnd)} {copy.closing}
          </p>
        </>
      ) : (
        <>
          <p className="text-[14px] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">{copy.expiredLead(state, endedOn)}</span>{' '}
            <span className="text-[color:var(--text-secondary)]">{copy.EXPIRED_CONSEQUENCE}</span>
          </p>
          <ExpiryStatus />
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            {copy.expiredRestore(state)}
          </p>
        </>
      )}

      <div className="flex gap-3 pt-1">
        {failed ? (
          // "Retry only" (§6.4 step 5). The Dialog's X is still the way out.
          <Button onClick={onRetry} className="flex-1">
            {copy.CTA_RETRY}
          </Button>
        ) : canTrial ? (
          // The primary sits on the right, last in reading order, where a
          // dialog's confirming action is expected; the secondary way out is
          // to its left. Only the primary stretches — it is the offer, and the
          // contact link is a fallback, not its equal.
          <>
            <UpgradeCta variant="secondary" onClick={onContact} className="shrink-0" />
            <Button onClick={onStartTrial} disabled={confirming} className="flex-1">
              {confirming ? (
                <>
                  <CircleNotch size={14} className="animate-spin" />
                  Starting your trial…
                </>
              ) : (
                copy.CTA_TRIAL
              )}
            </Button>
          </>
        ) : (
          // Expired, either cause. The account manager is the only route back
          // to PRO — a second trial is never offered — so he is the primary,
          // where the offer puts Start free trial.
          //
          // Export Management is the secondary, and it is the reason this
          // modal has two buttons rather than one. The click that opened it was
          // usually someone going after a file, and after decision 5 the file
          // they want is very often already sitting there, free. A modal whose
          // only action is "go and talk to a human" sends them away from a page
          // that would have answered them.
          <>
            {onOpenExports && (
              <Button variant="outlined" onClick={onOpenExports} className="shrink-0 whitespace-nowrap">
                {copy.CTA_EXPORTS}
              </Button>
            )}
            <Button onClick={onContact} className="flex-1">
              {UPGRADE_CTA_LABEL}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export function PaywallModal({
  open,
  onClose,
  ...props
}: PaywallProps & { open: boolean; onClose: () => void }) {
  const failed = props.phase === 'failed';
  // The badge goes where the modal says PRO is needed, which is every variant
  // but the failure: that one is about a trial that did not start, not about
  // the tier (Yana, 11 Dec).
  const needsPro = !failed;
  return (
    <Modal open={open} onClose={() => onClose()} width={MODAL_SM} label="Upgrade required">
        <div className="px-6 pt-6 pb-0">
          <h2 className="font-bold text-[20px] text-[color:var(--text-primary)] flex items-center gap-2">
            {failed && <WarningCircle size={18} className="shrink-0 text-[color:var(--status-error-text)]" />}
            {paywallTitle(props)}
            {needsPro && <PaidMark className="ml-0.5 shrink-0" />}
          </h2>
        </div>
        <div className="px-6 pb-6 pt-3">
          <PaywallBody {...props} />
        </div>
    </Modal>
  );
}
