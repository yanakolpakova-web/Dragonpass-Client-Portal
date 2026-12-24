import type { ReactNode } from 'react';
import { PageShell } from '../../../shared/PageShell';
import type { PaidState } from '../../../shared/paidState';
import { CAPTION } from '../../../shared/typeStyles';
import { TrialBanner } from '../../../paid/TrialBanner';
import { PlanBlock, PlanCard } from '../../../paid/PlanBlock';
import { usePaid } from '../../../../contexts/PaidContext';
import { AM, Code, ENDED_ON, Heading, LiveScreen, noop, Overline, Sheet, Text, TRIAL } from './kit';

// ---- the banner ----

export function BannerSpec() {
  // Full width and square, edge to edge: a boxed specimen would show a card
  // that does not exist.
  const strip = (label: string, note: string, banner: ReactNode) => (
    <div>
      <div className="px-10"><Overline note={note}>{label}</Overline></div>
      <div className="border-t border-[color:var(--border-default)]">{banner}</div>
    </div>
  );

  return (
    <Sheet
      title="The banner in its four states"
      note="One strip for the whole trial. It belongs to the tenant and not to a page, so it spans the window under the top bar and above the rail."
    >
      <div className="-mx-10 space-y-4">
        {strip('Trial running', 'can be dismissed', <TrialBanner state="trial" daysLeft={TRIAL.daysLeft} date={TRIAL.date} />)}
        {strip('Trial, final day', 'cannot be dismissed, and is back if it was dismissed earlier', <TrialBanner state="trial" daysLeft={1} date={TRIAL.date} />)}
        {strip('Trial expired', 'can be dismissed and does not come back', <TrialBanner state="trial-expired" date={ENDED_ON} />)}
        {strip('Subscription expired', 'the same strip, one word apart', <TrialBanner state="subscription-expired" date={ENDED_ON} />)}
      </div>
      <p className={`mt-3 ${CAPTION}`}>Free and subscribed show nothing.</p>

      <div className="mt-6 grid grid-cols-4 gap-8">
        <div>
          <Heading>It carries no colour</Heading>
          <Text className="mt-2">
            The strip stays white and the badge on the left says which state it is. The end of a trial is marked by
            taking the cross away, not by turning the strip red: a paid state must not look like a fault.
          </Text>
        </div>
        <div>
          <Heading>It shares the slot</Heading>
          <Text className="mt-2">
            The test-mode banner sits in the same place, in amber. In test mode on a trial the two stack, test mode
            first.
          </Text>
        </div>
        <div>
          <Heading>One dismiss rule</Heading>
          <Text className="mt-2">
            The final day cannot be dismissed, so an earlier dismissal stops counting and the strip is back. If the
            trial is extended, the strip can be dismissed again, with nothing to reset.
          </Text>
        </div>
        <div>
          <Heading>The same words as the paywall</Heading>
          <Text className="mt-2">
            An expired strip repeats the paywall’s first line, from the same strings. Its one action is the account
            manager.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}

// ---- Settings → Plan ----

function PlanSettings() {
  const { state, daysLeft, date, startedOn } = usePaid();
  return (
    <PageShell activeView="settings:plan" onNavigate={noop}>
      <div className="flex-1 overflow-auto px-6 py-6">
        <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">Plan</h1>
        <p className="mb-4 text-[14px] text-[color:var(--text-tertiary)]">
          Your plan is set by your account manager. Changes are made offline.
        </p>
        <PlanCard state={state} daysLeft={daysLeft} date={date} startedOn={startedOn} accountManager={AM} />
      </div>
    </PageShell>
  );
}

/**
 * The page on the first day of a trial, the only state that fills all three
 * rows. The prototype's own plan switcher is left off: it is not product.
 */
export function PlanPage() {
  return (
    <LiveScreen state="trial">
      <PlanSettings />
    </LiveScreen>
  );
}

export function PlanSpec() {
  const card = (label: string, note: string, state: PaidState) => (
    <div>
      <Overline note={note}>{label}</Overline>
      <PlanCard state={state} date={ENDED_ON} accountManager={AM} />
    </div>
  );

  return (
    <Sheet
      title="Settings → Plan in all five states"
      note="Everything about the plan and the trial is in this one place. Every state uses the same three rows, and the heading above the card never changes, so it is drawn once."
    >
      <div className="grid grid-cols-2 gap-x-10">
        <div className="space-y-4">
          <PlanBlock state="trial" {...TRIAL} accountManager={AM} />
          {card('Free', 'never on a trial', 'free')}
          <Text>
            Three badges and no more. Both expired states wear Free, because that is the plan the tenant is on once a
            trial or a subscription ends, and the row below says which one ended and when.
          </Text>
          <Text>
            A free tenant who has never been on a trial has no period row. A subscriber is the only one without the
            button: there is nothing gated for them to get out of.
          </Text>
        </div>
        <div className="space-y-4">
          {card('Trial expired', 'back on Free', 'trial-expired')}
          {card('Subscribed', 'paid and current', 'subscribed')}
          {card('Subscription expired', 'back on Free', 'subscription-expired')}
        </div>
      </div>
    </Sheet>
  );
}

export function PlanRationale() {
  return (
    <Sheet
      title="Settings → Plan: how it differs from the brief"
      note="What the plan page shows, what it leaves out, and why."
    >
      <div className="grid grid-cols-2 gap-x-16 gap-y-8">
        <div>
          <Heading>The plan is a badge, the date has its own row</Heading>
          <Text className="mt-2">
            The brief writes the status as a sentence with the plan and the date in it: Trial · ends on 14 January. Here
            the plan reads as a badge, like every other status in the product, and the date moves to a row of its own, so
            it appears once.
          </Text>
          <Text className="mt-2">
            The period row names the thing on the left and dates it on the right: Trial period, 7 December – 7 March;
            Trial, Ended on 14 November; Subscription, Expires on 14 November.
          </Text>
        </div>
        <div>
          <Heading>There is no Start free trial button</Heading>
          <Text className="mt-2">
            It looks natural on a plan page, and it would waste the trial. A trial starts from a paid control because the
            action the tenant was after then runs by itself. Started from Settings, it begins with nothing happening.
          </Text>
        </div>
        <div>
          <Heading>Two statuses from the brief are gone</Heading>
          <Text className="mt-2">
            Requested went with the request form: nothing is submitted through the product. Trial ending is a backend
            status the tenant is never shown, and the countdown in the badge and the banner says it instead.
          </Text>
        </div>
        <div>
          <Heading>Extensions are never mentioned</Heading>
          <Text className="mt-2">
            An account manager can have a trial extended, but that stays offline. The page names the manager and says no
            more. The same holds for the paywall and the banner.
          </Text>
        </div>
        <div>
          <Heading>It is not a form</Heading>
          <Text className="mt-2">
            Every other page in Settings is full of fields. Here every line is a fact the tenant cannot edit, so the
            values are plain text. In read-only boxes the page would look half disabled.
          </Text>
        </div>
        <div>
          <Heading>In the code</Heading>
          <Text className="mt-2">
            <Code>PlanCard</Code> draws the card and <Code>planPeriod</Code> writes the middle row. The plan switcher
            under the card in the prototype is only there to reach each state, and is not part of the product.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}
