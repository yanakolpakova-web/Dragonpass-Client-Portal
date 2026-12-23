import type { ReactNode } from 'react';
import { Plus, XCircle } from '@phosphor-icons/react';
import { Alert } from '../../../shared/Alert';
import { Button } from '../../../shared/Button';
import { Card } from '../../../shared/Card';
import { Input } from '../../../shared/Input';
import { MODAL_LG } from '../../../shared/Modal';
import { PaidMark } from '../../../shared/PaidMark';
import { Switch } from '../../../shared/Switch';
import { Table, type Column } from '../../../shared/Table';
import { BODY_STRONG, CAPTION } from '../../../shared/typeStyles';
import { EntitlementDetailPage } from '../../../entitlements/EntitlementDetailPage';
import { MOCK_ENTITLEMENTS } from '../../../entitlements/mockEntitlements';
import { Badge } from '../../../shared/Badge';
import { Code, ENDED_ON, Heading, LiveScreen, ModalSpecimen, noop, Overline, Sheet, Text } from './kit';

const RECIPIENTS = ['ops@example.com', 'finance@example.com', 'admin@example.com'];

const LOUNGE = MOCK_ENTITLEMENTS.find(e => e.environment === 'production' && e.productSlug === 'airport-lounge')
  ?? MOCK_ENTITLEMENTS.find(e => e.environment === 'production' && e.cap)!;

/** The card where it lives, on the running benefit page. */
export function AlertsPage() {
  return (
    <LiveScreen state="free" scrollTo="Usage alerts">
      <EntitlementDetailPage entitlement={LOUNGE} activeView="entitlements" onNavigate={noop} onBack={noop} />
    </LiveScreen>
  );
}

// ---- the form, in a position the live page only reaches by hand ----
//
// The benefit page keeps its form in its own state, so a frame that needs 80 on
// and 90 off builds it here, from the same shared controls and the same words.

function Threshold({ value, helper, on }: { value: number; helper: string; on: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-1 text-[14px] text-[color:var(--text-primary)]">
          Alert at
          <div className="w-16 shrink-0">
            <Input size="small" type="number" value={value} onChange={noop} disabled={!on} className="text-center font-semibold" />
          </div>
          % usage
        </div>
        <div className={CAPTION}>{helper}</div>
      </div>
      <Switch checked={on} onChange={noop} aria-label={`Alert at ${value}% usage`} />
    </div>
  );
}

function AlertsForm({ on, recipients, note = false }: { on: [boolean, boolean]; recipients: string[]; note?: boolean }) {
  const any = on[0] || on[1];
  return (
    <div className="space-y-4">
      <Threshold value={80} helper="Get notified before approaching your limit" on={on[0]} />
      <Threshold value={90} helper="Final warning before hitting your cap" on={on[1]} />
      {note && (
        <Alert tone="warning">
          Usage data is reported with a one-day delay (T+1). Please account for this lag when setting alert thresholds.
        </Alert>
      )}
      <div className="flex flex-col gap-2">
        <span className="text-[14px] text-[color:var(--text-tertiary)]">Alert recipients</span>
        <div className="flex items-start gap-2">
          <Input
            type="email"
            value=""
            onChange={noop}
            helper="Separate multiple addresses with commas"
            placeholder="name@company.com, another@company.com"
            disabled={!any}
            className="flex-1 min-w-0"
          />
          <Button variant="outlined" icon={Plus} iconLeft disabled className="shrink-0">Add</Button>
        </div>
        {recipients.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {recipients.map(r => (
              <span
                key={r}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] pl-2.5 pr-1 text-[12px] text-[color:var(--text-primary)]"
              >
                {r}
                <span className={`flex h-5 w-5 items-center justify-center ${any ? 'text-[color:var(--icon-secondary)]' : 'text-[color:var(--icon-disabled)]'}`}>
                  <XCircle size={14} weight="fill" />
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AlertsCard({
  on, recipients, dirty, marked = false,
}: { on: [boolean, boolean]; recipients: string[]; dirty: boolean; marked?: boolean }) {
  return (
    <div className="w-[480px]">
      <h3 className="mb-3 flex items-center gap-2 font-bold text-[16px] text-[color:var(--text-primary)]">
        Usage alerts
        {marked && <PaidMark />}
      </h3>
      <Card>
        <div className="p-5">
          <AlertsForm on={on} recipients={recipients} note />
          <div className="mt-4 flex justify-end">
            <Button disabled={!dirty}>Save</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function AlertsFallback() {
  return (
    <Sheet
      title="Usage alerts: what this release ships"
      note="The card keeps its layout and gains one mark on its heading. The switches are the paid controls: a click on either one opens the paywall."
    >
      <div className="flex gap-8">
        <div>
          <Overline note="nothing was ever set up">Free</Overline>
          <AlertsCard on={[false, false]} recipients={[]} dirty={false} marked />
        </div>
        <div>
          <Overline note="trial or subscription">Expired</Overline>
          <AlertsCard on={[true, true]} recipients={RECIPIENTS.slice(0, 2)} dirty={false} marked />
        </div>
        <div className="w-[336px] space-y-5">
          <div>
            <Heading>The mark is on the heading</Heading>
            <Text className="mt-1.5">
              A switch has no label for a badge to follow, and a crown on each would read as several paid things. The
              heading names the block, so the mark belongs there.
            </Text>
          </div>
          <div>
            <Heading>Free: grey is not the paywall</Heading>
            <Text className="mt-1.5">
              The fields are off because no alert is on. A subscriber with both alerts off sees the same card. The
              switches stay live for everyone.
            </Text>
          </div>
          <div>
            <Heading>Expired: the setup stays</Heading>
            <Text className="mt-1.5">
              Alerts stop on the day the plan ends. The switches, thresholds and recipients stay as they were, and the
              alerts run again with a new subscription.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

export function AlertsDependency() {
  return (
    <Sheet
      title="Usage alerts: what is on, and what saves"
      note="Product rules and not commercial ones. They hold for every tenant who can manage alerts."
    >
      <div className="flex gap-8">
        <div>
          <Overline note="the empty state">Nothing on</Overline>
          <AlertsCard on={[false, false]} recipients={[]} dirty={false} />
        </div>
        <div>
          <Overline note="not saved yet">80% switched on</Overline>
          <AlertsCard on={[true, false]} recipients={RECIPIENTS.slice(0, 1)} dirty />
        </div>
        <div className="w-[336px] space-y-5">
          <div>
            <Heading>A threshold follows its switch</Heading>
            <Text className="mt-1.5">The number can be changed only while that alert is on.</Text>
          </div>
          <div>
            <Heading>Recipients follow the pair</Heading>
            <Text className="mt-1.5">
              The field works once either alert is on. The live product keeps it open at all times, so this is a change.
            </Text>
          </div>
          <div>
            <Heading>Add follows its field</Heading>
            <Text className="mt-1.5">It works once something is typed, which is why it is off in both cards.</Text>
          </div>
          <div>
            <Heading>Save follows unsaved changes</Heading>
            <Text className="mt-1.5">
              Not the switches: turning the last alert off is a change that has to be savable. Nothing applies before
              Save, the switches included, and Configuration saved is the only message.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

// ---- next release: the controls move into a dialog ----

const NEXT = <Badge tone="neutral">Next release</Badge>;

type SummaryState = 'free' | 'trial' | 'subscribed' | 'expired';

function SummaryCard({ state }: { state: SummaryState }) {
  const row = (label: string, value: string) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-[color:var(--border-default)] py-2.5">
      <span className="text-[14px] text-[color:var(--text-tertiary)]">{label}</span>
      <span className="text-[14px] text-[color:var(--text-primary)]">{value}</span>
    </div>
  );
  return (
    <div className="w-[600px]">
      <h3 className="mb-3 font-bold text-[16px] text-[color:var(--text-primary)]">Usage alerts</h3>
      <Card>
        <div className="p-5">
          {state === 'free' ? (
            <div>
              <p className={BODY_STRONG}>No usage alerts set up</p>
              <p className="mt-1 text-[14px] text-[color:var(--text-secondary)]">
                Get an email before this benefit reaches its cap, while there is still time to top it up.
              </p>
            </div>
          ) : (
            <>
              <div className="-mt-2.5">
                {row('Alert at', '80% and 90% of cap')}
                {row('Recipients', 'ops@example.com and 2 more')}
              </div>
              <div className="mt-4">
                {state === 'expired' ? (
                  <Alert tone="info">Alerts stopped on {ENDED_ON}. Your thresholds and recipients are kept.</Alert>
                ) : (
                  <Alert tone="warning">
                    Usage is reported a day late (T+1), so an alert arrives the day after the threshold is crossed.
                  </Alert>
                )}
              </div>
            </>
          )}
          <div className="mt-4 flex justify-end">
            <Button variant="outlined">
              Manage alerts
              {(state === 'free' || state === 'expired') && <PaidMark />}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function AlertsBeforeAfter() {
  return (
    <Sheet
      title="Usage alerts: the controls move into a dialog"
      tag={NEXT}
      note="This release ships the form on the page. The next step turns the card into a summary with one button."
    >
      <div className="flex gap-16">
        <div>
          <Overline>This release</Overline>
          <AlertsCard on={[true, true]} recipients={RECIPIENTS} dirty={false} />
        </div>
        <div className="w-[600px]">
          <Overline>Next release</Overline>
          <SummaryCard state="subscribed" />
          <div className="mt-7 space-y-4">
            <Text lead="One paid control.">
              The badge sits on a button label, the way it does everywhere else, and the switches no longer have to be
              gated one by one.
            </Text>
            <Text lead="A summary where people read.">
              The benefit page already carries a lot. A tenant who only checks what is set meets two lines and not a
              form.
            </Text>
            <Text lead="Saving does not change.">
              Everything already waits for Save, on the card and in the dialog alike.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

export function AlertsStateBoard() {
  const cell = (label: string, state: SummaryState, note?: string) => (
    <div>
      <Overline note={note}>{label}</Overline>
      <SummaryCard state={state} />
    </div>
  );
  return (
    <Sheet
      title="Usage alerts: the summary card in its four states"
      tag={NEXT}
      note="Trial and subscribed are the same card. Free and expired differ in whether anything was set up."
    >
      <div className="grid grid-cols-2 gap-x-16 gap-y-6">
        {cell('Free', 'free', 'nothing set up')}
        {cell('Trial', 'trial', 'the same as subscribed')}
        {cell('Expired', 'expired', 'trial or subscription')}
        {cell('Subscribed', 'subscribed')}
      </div>
      <Text className="mt-6 max-w-[1240px]" lead="The plan stops the alerts and keeps the setup.">
        Files, dashboards and team members outlive the plan because they already exist. An alert is work the product keeps
        doing, so it stops. An alert that stops silently is worse than one never set up, which is why the card gives the
        date.
      </Text>
    </Sheet>
  );
}

export function AlertsModal() {
  return (
    <Sheet
      title="Usage alerts: what Manage alerts opens"
      tag={NEXT}
      note="Every control from the card, unchanged, and a Cancel that discards."
    >
      <div className="flex gap-14">
        <ModalSpecimen title="Manage usage alerts" subtitle="Airport Lounge" width={MODAL_LG}>
          {/* 90 has just been switched off: its field is off with it, and Save has something to store. */}
          <AlertsForm on={[true, false]} recipients={RECIPIENTS} note />
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outlined">Cancel</Button>
            <Button>Save</Button>
          </div>
        </ModalSpecimen>
        <div className="w-[560px] space-y-6">
          <div>
            <Heading>Only an entitled tenant sees it</Heading>
            <Text className="mt-2">
              The button is the paid control, so a free or expired tenant meets the paywall instead. Nothing inside the
              dialog is marked.
            </Text>
          </div>
          <div>
            <Heading>The same rules apply</Heading>
            <Text className="mt-2">
              90 is off, so its field is off. Recipients work because 80 is on. Save works because something has changed.
            </Text>
          </div>
          <div>
            <Heading>The word is Manage in every state</Heading>
            <Text className="mt-2">
              Set up is right only while the card is empty, and Edit needs something to edit. Manage is true for both and
              is already the word this module uses.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

interface OptionRow {
  question: string;
  now: ReactNode;
  next: ReactNode;
}

const OPTIONS: OptionRow[] = [
  { question: 'Where the mark goes', now: 'On the Usage alerts heading.', next: 'On the Manage alerts button.' },
  { question: 'The paid control', now: 'The switches. A click on either opens the paywall.', next: 'The Manage alerts button.' },
  { question: 'Anything off because the tenant has not paid', now: 'No. The switches stay live.', next: 'No. The button stays live.' },
  { question: 'What a subscriber sees', now: 'The form, on the page.', next: 'A summary, and one button to change it.' },
  { question: 'What a free tenant sees', now: 'The card a subscriber with no alerts sees, plus the mark.', next: 'A line saying nothing is set up, and a marked button.' },
  { question: 'How it saves', now: 'One Save, the switches included.', next: 'The same, in the dialog.' },
  { question: 'To build', now: 'The mark, and the switches wired to the paywall.', next: 'A new dialog, and the card rebuilt as a summary.' },
];

const OPTION_COLUMNS: Column<OptionRow>[] = [
  { title: 'Question', width: 320, grow: 0, cell: r => r.question },
  { title: 'This release', width: 400, cell: r => r.now },
  { title: 'Next release', width: 400, cell: r => r.next },
];

export function AlertsOptions() {
  return (
    <Sheet
      title="Usage alerts: this release and the next, side by side"
      tag={NEXT}
      note="Both carry one mark and both reach the paywall. They differ in what a tenant meets on the page."
    >
      <Table columns={OPTION_COLUMNS} rows={OPTIONS} rowKey={r => r.question} />
      <div className="mt-7 grid grid-cols-2 gap-14">
        <Text lead="Why the mark is not on Save alone.">
          A free tenant would switch an alert on, set a threshold, add a recipient, and meet the paywall at the last
          click with the form already filled in. The mark belongs on the control that starts the work.
        </Text>
        <Text lead="In the code.">
          The card is in <Code>EntitlementDetailPage.tsx</Code>. Its switches call <Code>runPaid</Code> with{' '}
          <Code>alerts</Code>, like every other paid control.
        </Text>
      </div>
    </Sheet>
  );
}
