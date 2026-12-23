import type { ReactNode } from 'react';
import { Check, Crown, Envelope, ShieldCheck, UserPlus, Users, X } from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { Badge, type BadgeTone } from '../../../shared/Badge';
import { Button } from '../../../shared/Button';
import { Card } from '../../../shared/Card';
import { IconButton } from '../../../shared/IconButton';
import { MODAL_LG } from '../../../shared/Modal';
import { PaidMark } from '../../../shared/PaidMark';
import { Table, type Column } from '../../../shared/Table';
import { BODY_STRONG, CAPTION } from '../../../shared/typeStyles';
import { UPGRADE_CTA_LABEL, UpgradeCta } from '../../../shared/UpgradeCta';
import { TrialBanner } from '../../../paid/TrialBanner';
import { bannerSubscription, NEEDS_PRO, STILL_YOURS } from '../../../paid/paywallCopy';
import { Code, ENDED_ON, Heading, ModalSpecimen, Overline, Panel, Sheet, Text, TRIAL } from './kit';

// Designed for this release and not wired into the prototype. Everything here
// is built from the shared components, so it looks the way it would ship.

const NOT_BUILT = <Badge tone="neutral">Designed, not in the prototype</Badge>;

// ---- team seats ----

type SeatState = 'free-under' | 'free-at' | 'trial-at' | 'subscribed' | 'lapsed-over';

const SEATS: Record<SeatState, { used: number; limit: number | null; marked: boolean }> = {
  'free-under': { used: 6, limit: 10, marked: false },
  'free-at': { used: 10, limit: 10, marked: true },
  'trial-at': { used: 10, limit: 10, marked: true },
  subscribed: { used: 15, limit: null, marked: false },
  'lapsed-over': { used: 15, limit: 10, marked: true },
};

function InviteButton({ state }: { state: SeatState }) {
  const { marked } = SEATS[state];
  return (
    <div className="flex shrink-0 flex-col items-end gap-1.5">
      <Button icon={UserPlus} iconLeft>
        Invite member
        {marked && <PaidMark />}
      </Button>
      {marked && <span className={CAPTION}>Free plan seat limit reached</span>}
    </div>
  );
}

function StatCard({ icon: Glyph, label, description, value }: { icon: Icon; label: string; description: string; value: string }) {
  return (
    <Card>
      <div className="p-4 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Glyph size={16} className="text-[color:var(--text-tertiary)]" />
          <span className="text-[14px] text-[color:var(--text-tertiary)]">{label}</span>
        </div>
        <span className="font-bold text-[24px] text-[color:var(--text-primary)] leading-tight">{value}</span>
        <p className={CAPTION}>{description}</p>
      </div>
    </Card>
  );
}

const seatCount = (state: SeatState) => {
  const { used, limit } = SEATS[state];
  return limit === null ? String(used) : `${used} of ${limit}`;
};

export function SeatsInContext() {
  return (
    <Sheet
      title="Team seats: where the mark goes"
      tag={NOT_BUILT}
      note="Settings → Team Management, for a free tenant who has just filled the tenth seat. Two things on the page change, and the table below them does not."
    >
      <div className="rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-page)] p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-bold text-[24px] text-[color:var(--text-primary)]">Team Management</h2>
            <p className="text-[14px] text-[color:var(--text-tertiary)]">
              Control who can access the platform, manage roles, and invite new team members.
            </p>
          </div>
          <InviteButton state="free-at" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <StatCard icon={Users} label="Team members" description="Seats used on your free plan" value={seatCount('free-at')} />
          <StatCard icon={ShieldCheck} label="Admins" description="Users with admin privileges" value="3" />
          <StatCard icon={UserPlus} label="Invite rights" description="Team members who can invite" value="4" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-10">
        <div>
          <Heading>The count carries its limit</Heading>
          <Text className="mt-2">
            The card counts active members today. It now reads 10 of 10 and names the plan. A seat limit is the only paid
            thing a tenant cannot see until it stops them, so they see 6 of 10 long before that.
          </Text>
        </div>
        <div>
          <Heading>The mark appears at the limit</Heading>
          <Text className="mt-2">
            The crown and the line under the button appear once the last seat is taken. The button is never disabled: it
            opens the paywall and not the invite form. Below the limit the page is the page it is today.
          </Text>
        </div>
        <div>
          <Heading>Ten is a setting</Heading>
          <Text className="mt-2">
            Ten free seats is the agreed starting number, configured on the backend. Another value changes the digits on
            these three frames and nothing else.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}

interface SeatRow {
  label: string;
  note: string;
  state: SeatState;
}

const SEAT_ROWS: SeatRow[] = [
  { label: 'Free', note: 'under the limit', state: 'free-under' },
  { label: 'Free', note: 'at the limit', state: 'free-at' },
  { label: 'Trial', note: 'the limit stays', state: 'trial-at' },
  { label: 'Subscribed', note: 'no limit', state: 'subscribed' },
  { label: 'Expired', note: 'over the limit', state: 'lapsed-over' },
];

const SEAT_COLUMNS: Column<SeatRow>[] = [
  {
    title: 'State',
    width: 170,
    cell: r => (
      <>
        <p className={BODY_STRONG}>{r.label}</p>
        <p className={CAPTION}>{r.note}</p>
      </>
    ),
  },
  {
    title: 'Team members card',
    width: 220,
    cell: r => (
      <>
        <p className="font-bold text-[24px] leading-tight">{seatCount(r.state)}</p>
        <p className={CAPTION}>{SEATS[r.state].limit === null ? 'Active users in your team' : 'Seats used on your free plan'}</p>
      </>
    ),
  },
  { title: 'Invite', width: 230, cell: r => <div className="flex"><InviteButton state={r.state} /></div> },
];

export function SeatStateBoard() {
  return (
    <Sheet
      title="Team seats: the five states"
      tag={NOT_BUILT}
      note="Free, trial and expired share one limit, and only a subscription lifts it."
    >
      <div className="flex gap-12">
        <div className="w-[720px] shrink-0">
          <Table columns={SEAT_COLUMNS} rows={SEAT_ROWS} rowKey={r => r.state} />
        </div>
        <div className="space-y-6">
          <div>
            <Heading>The trial does not lift the limit</Heading>
            <Text className="mt-2">
              Everywhere else a trial behaves like a subscription. Seats are the one exception, so a tenant on a trial
              sees the same mark and the same line as a free one.
            </Text>
          </div>
          <div>
            <Heading>Nobody loses a colleague</Heading>
            <Text className="mt-2">
              Fifteen members, a limit of ten, and the subscription lapses: all fifteen keep working and only new invites
              stop. Expiry stops new actions and removes nothing.
            </Text>
          </div>
          <div>
            <Heading>The two rules work as a pair</Heading>
            <Text className="mt-2">
              If a trial lifted the limit and invited members stayed, a tenant could invite fifty during a trial and keep
              fifty free seats. Leaving seats out of the trial is what makes it safe to let members stay.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

export function SeatPaywall() {
  return (
    <Sheet
      title="Team seats: the one paywall without a trial"
      tag={NOT_BUILT}
      note="Every other paywall offers the trial and runs the clicked action when it starts. Neither would be true here, so this one says something else."
    >
      <div className="flex gap-14">
        <ModalSpecimen
          title="Invite more team members"
          mark={<PaidMark className="ml-0.5 shrink-0" />}
          subtitle="All 10 seats on your free plan are in use."
        >
          <div className="space-y-4">
            <p className="text-[14px] leading-relaxed text-[color:var(--text-secondary)]">
              A PRO subscription raises the seat limit. Your Account Manager can set this up and confirm the number of
              seats your team needs.
            </p>
            <Panel>
              <p className="text-[14px] leading-relaxed text-[color:var(--text-secondary)]">
                <span className="font-semibold text-[color:var(--text-primary)]">The free trial does not include extra seats.</span>{' '}
                Everything else in PRO is included for 90 days, but the seat limit stays at 10.
              </p>
            </Panel>
            <p className={`${CAPTION} leading-relaxed`}>Your existing 10 members keep full access, whatever you decide.</p>
            <div className="flex gap-3 pt-1">
              <Button variant="outlined" className="shrink-0">Close</Button>
              <Button className="flex-1">{UPGRADE_CTA_LABEL}</Button>
            </div>
          </div>
        </ModalSpecimen>
        <div className="w-[640px] space-y-6">
          <div>
            <Heading>Why the trial is not offered</Heading>
            <Text className="mt-2">
              The trial leaves the limit at ten. A tenant who started one from here would come back to the same marked
              button, so the dialog leads to a person instead of making a promise the next screen breaks.
            </Text>
          </div>
          <div>
            <Heading>Why it says so</Heading>
            <Text className="mt-2">
              A tenant who has met Start free trial on the other paywalls will look for it here, so its absence is
              explained in the dialog.
            </Text>
          </div>
          <div>
            <Heading>Why the last line is there</Heading>
            <Text className="mt-2">
              The tenant has run into a billing rule. Telling them that nobody loses access is the difference between a
              limit and a threat.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

// ---- before expiry ----
//
// The expired paywall's own two lists, in the future tense. A tenant who
// ignores the warning meets the same lists again afterwards, in the same words.

const [EXPORTS, SHARING] = NEEDS_PRO;
const [SCREENS, FILES] = STILL_YOURS;
const ALERTS = { label: 'Usage alerts', detail: 'thresholds and recipients are kept, delivery stops' };
const TEAM = { label: 'Everyone on your team', detail: 'all 15 members keep working, only new invites stop' };

function ExpiryPopup({ variant }: { variant: 'trial' | 'subscription' }) {
  const trial = variant === 'trial';
  const list = (heading: string, items: { label: string; detail: string }[], locked: boolean) => (
    <div>
      <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">{heading}</p>
      <ul className="mt-2 space-y-2">
        {items.map(item => (
          <li key={item.label} className="flex items-start gap-2">
            {locked ? (
              <Crown size={14} aria-hidden className="mt-[3px] shrink-0 text-[color:var(--commercial-pro-text)]" />
            ) : (
              <Check size={14} aria-hidden className="mt-[3px] shrink-0 text-[color:var(--text-primary)]" />
            )}
            <span className="text-[14px] text-[color:var(--text-secondary)]">
              <span className="font-semibold text-[color:var(--text-primary)]">{item.label}</span> — {item.detail}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <ModalSpecimen
      width={MODAL_LG}
      title={trial ? 'Your PRO trial ends in 14 days' : 'Your PRO subscription ends in 30 days'}
      subtitle={trial ? `Trial ends ${TRIAL.date}.` : 'Subscription ends 9 April.'}
    >
      <div className="grid grid-cols-2 gap-6">
        {list('Stops that day', [EXPORTS, SHARING, ALERTS], true)}
        {list('Stays yours', trial ? [SCREENS, FILES] : [SCREENS, FILES, TEAM], false)}
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outlined">Got it</Button>
        <Button icon={Envelope} iconLeft>{UPGRADE_CTA_LABEL}</Button>
      </div>
    </ModalSpecimen>
  );
}

export function ExpiryPopupFrame() {
  return (
    <Sheet
      title="Before expiry: one popup, two sets of words"
      tag={NOT_BUILT}
      note="The expired paywall’s two lists, shown ahead of the date and in the future tense."
    >
      <div className="flex gap-10">
        <div>
          <Overline>Trial ending</Overline>
          <ExpiryPopup variant="trial" />
        </div>
        <div>
          <Overline>Subscription ending</Overline>
          <ExpiryPopup variant="subscription" />
        </div>
      </div>
      <div className="mt-8 grid grid-cols-3 gap-10">
        <div>
          <Heading>Two columns</Heading>
          <Text className="mt-2">
            The tenant is losing two actions and a delivery, not their data. Side by side, the loss never fills the
            dialog. It carries no PRO badge: it tells the tenant a date, and the crowns are already in the list.
          </Text>
        </div>
        <div>
          <Heading>The team line</Heading>
          <Text className="mt-2">
            Only the subscription variant has it. A trial never lifted the seat limit, so nothing about seats changes when
            one ends.
          </Text>
        </div>
        <div>
          <Heading>The primary is a person</Heading>
          <Text className="mt-2">
            There is no checkout in the product. The other button is Got it and not Remind me later: the popup comes back
            at the next milestone, not because it was closed.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}

export function ExpiryFiringRule() {
  const station = (day: string, what: string, detail: string, strong = false) => (
    <div className="flex-1">
      <div className="flex items-center">
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
            strong ? 'bg-[color:var(--primary-default)]' : 'border-2 border-[color:var(--border-interactive)] bg-[color:var(--surface-default)]'
          }`}
        />
        <span className="h-px flex-1 bg-[color:var(--border-default)]" />
      </div>
      <div className="pt-3 pr-6">
        <p className={BODY_STRONG}>{day}</p>
        <p className="text-[14px] text-[color:var(--text-primary)]">{what}</p>
        <p className={`mt-1 ${CAPTION}`}>{detail}</p>
      </div>
    </div>
  );

  const option = (name: string, verdict: string, tone: BadgeTone, body: string) => (
    <Panel>
      <div className="flex items-center justify-between gap-3">
        <span className={BODY_STRONG}>{name}</span>
        <Badge tone={tone}>{verdict}</Badge>
      </div>
      <Text className="mt-1">{body}</Text>
    </Panel>
  );

  return (
    <Sheet
      title="Before expiry: when it appears"
      tag={NOT_BUILT}
      note="Two milestones per cycle. The days are set on the backend: 14 and 3 for a trial, 30 and 7 for a subscription are examples. The line shows the order and is not to scale."
    >
      <div className="flex">
        {station('Day 1', 'Trial starts', 'The banner appears and can be dismissed.')}
        {station('Day 76', 'Popup, 14 days left', 'The early warning.', true)}
        {station('Day 87', 'Popup, 3 days left', 'Still time to reach a person.', true)}
        {station('Final day', 'Banner stays', 'It can no longer be dismissed. In the prototype today.')}
        {station('The day after', 'Expired', 'The expired paywall, with the same two lists.')}
      </div>

      <div className="mt-8 flex gap-14 border-t border-[color:var(--border-default)] pt-7">
        <div className="w-[640px] space-y-5">
          <div>
            <Heading>Once per milestone</Heading>
            <Text className="mt-2">
              A milestone becomes due on its day and waits for the admin to arrive, so a missed day does not miss the
              warning. Closing it is final for that milestone and does not touch the next one.
            </Text>
          </div>
          <div>
            <Heading>Once per admin</Heading>
            <Text className="mt-2">
              If it were once per tenant, the first person to sign in would use up the warning for everyone. Members who
              are not admins keep the banner and get no popup.
            </Text>
          </div>
          <div>
            <Heading>Nothing on the final day</Heading>
            <Text className="mt-2">The banner cannot be dismissed by then, and a popup would repeat the same sentence.</Text>
          </div>
        </div>
        <div className="flex-1 space-y-3">
          <Overline>Three rules compared</Overline>
          {option('Once per milestone', 'chosen', 'success', 'Two popups across a trial, each closed for good. Heard twice, and never a reflex.')}
          {option('Once per tenant', 'too quiet', 'neutral', 'Whoever sees it has forgotten by the end, and nobody else ever saw it.')}
          {option('Once per visit', 'ruled out', 'neutral', 'The brief forbids a dialog that comes back on each visit. It teaches people to close it unread.')}
        </div>
      </div>
    </Sheet>
  );
}

interface Scenario {
  when: string;
  sees: string;
  tone: BadgeTone;
  detail: string;
}

const SCENARIOS: Scenario[] = [
  { when: 'Signs in on day 76', sees: '14 days left', tone: 'success', detail: 'The milestone is due and is shown at once.' },
  { when: 'Next signs in on day 80', sees: '10 days left', tone: 'success', detail: 'The milestone waited four days. The words give the real number: the milestone decides whether to show, never what the sentence says.' },
  { when: 'Next signs in on day 88', sees: '2 days left, once', tone: 'success', detail: 'Both milestones are due. Only the later one is shown and both count as seen, so two popups never follow each other.' },
  { when: 'Closes both unread', sees: 'Banner only', tone: 'warning', detail: 'On a trial the banner takes over and stays on the final day. On a subscription there is no banner yet: see the next frame.' },
  { when: 'Never signs in', sees: 'Nothing', tone: 'error', detail: 'The expired paywall is the first thing they read, after the fact.' },
];

const SCENARIO_COLUMNS: Column<Scenario>[] = [
  { title: 'The admin', width: 210, grow: 0, cell: r => r.when },
  { title: 'Sees', width: 190, grow: 0, cell: r => <Badge tone={r.tone}>{r.sees}</Badge> },
  { title: 'Why', width: 600, cell: r => r.detail },
];

export function ExpiryReach() {
  return (
    <Sheet
      title="Before expiry: what if the admin never sees it"
      tag={NOT_BUILT}
      note="The person who has to renew is often the one who signs in least. This is what they meet, depending on when they come back."
    >
      <Table columns={SCENARIO_COLUMNS} rows={SCENARIOS} rowKey={r => r.when} />
      <div className="mt-8 grid grid-cols-2 gap-14">
        <div>
          <Heading>A subscriber has no banner to fall back on</Heading>
          <Text className="mt-2">
            <Code>TrialBanner</Code> shows nothing for a subscribed tenant. An admin on a trial who closes both popups
            still meets a banner on the final day. A subscriber who does the same meets silence and then the expired
            paywall. The next frame closes that gap.
          </Text>
        </div>
        <div>
          <Heading>The last row is not solved by design</Heading>
          <Text className="mt-2">
            Nothing inside the product reaches someone who does not open it, and reminder emails are out of scope. For a
            renewal the safety net is the account manager, so somebody on the team has to own that call.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}

// ---- the banner for a lapsing subscription ----

/** `TrialBanner`'s own strip, for the one state it does not draw yet. */
function SubscriptionStrip({ daysLeft }: { daysLeft: number }) {
  return (
    <div className="flex w-full items-center gap-3 border-b border-[color:var(--border-default)] bg-[color:var(--surface-default)] px-6 py-2.5">
      <Badge tone="warning">PRO · {daysLeft} {daysLeft === 1 ? 'day left' : 'days left'}</Badge>
      <p className="min-w-0 text-[14px] text-[color:var(--text-primary)]">{bannerSubscription(daysLeft, '9 April')}</p>
      <div className="ml-auto flex h-9 shrink-0 items-center gap-1">
        <UpgradeCta />
        {daysLeft > 1 && <IconButton icon={X} variant="text" aria-label="Dismiss" />}
      </div>
    </div>
  );
}

export function SubscriptionBanner() {
  const strip = (label: string, note: string, banner: ReactNode) => (
    <div>
      <div className="px-10"><Overline note={note}>{label}</Overline></div>
      <div className="border-t border-[color:var(--border-default)]">{banner}</div>
    </div>
  );
  return (
    <Sheet
      title="The banner for a lapsing subscription"
      tag={NOT_BUILT}
      note="One more state for a strip that already exists. The layout and the action stay the same, and the badge and the sentence are new."
    >
      <div className="-mx-10 space-y-4">
        {strip('Subscription, 30 days out', 'new', <SubscriptionStrip daysLeft={30} />)}
        {strip('Subscription, final day', 'new, cannot be dismissed', <SubscriptionStrip daysLeft={1} />)}
        {strip('Trial running', 'in the prototype, for comparison', <TrialBanner state="trial" daysLeft={TRIAL.daysLeft} date={TRIAL.date} />)}
        {strip('Subscription expired', 'in the prototype, for comparison', <TrialBanner state="subscription-expired" date={ENDED_ON} />)}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-10">
        <div>
          <Heading>The last month, not the whole year</Heading>
          <Text className="mt-2">
            A strip that is there all year stops being read. This one appears with the first popup: the popup interrupts
            once, the strip stays until the date.
          </Text>
        </div>
        <div>
          <Heading>The same dismiss rule</Heading>
          <Text className="mt-2">
            It can be dismissed until the final day, like the trial’s. The badge gains a word and not a colour: amber
            already means real access with a date on it.
          </Text>
        </div>
        <div>
          <Heading>What has to change</Heading>
          <Text className="mt-2">
            <Code>TrialBanner</Code> stops returning nothing for a subscribed tenant in the final stretch, and{' '}
            <Code>TrialBadge</Code> takes the word as a prop. The sentence is written: <Code>bannerSubscription</Code> in{' '}
            <Code>paywallCopy.ts</Code>.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}
