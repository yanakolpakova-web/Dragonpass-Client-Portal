import { useState, type ReactNode } from 'react';
import { DownloadSimple, ShareNetwork } from '@phosphor-icons/react';
import { AppShell } from '../../../../App';
import { Button } from '../../../shared/Button';
import { Card } from '../../../shared/Card';
import { ExportIcon } from '../../../shared/actionIcons';
import { PaidMark, PaidCornerMark } from '../../../shared/PaidMark';
import type { PaidState } from '../../../shared/paidState';
import { markFor } from '../../../shared/paidState';
import { IconButton } from '../../../shared/IconButton';
import { Table, type Column } from '../../../shared/Table';
import { TrialBadge } from '../../../shared/TrialBadge';
import { BODY_STRONG, CAPTION } from '../../../shared/typeStyles';
import { UpgradeCta } from '../../../shared/UpgradeCta';
import { DashboardActions } from '../../../analytics/DashboardActions';
import { TrialBanner } from '../../../paid/TrialBanner';
import { PlanBadge, PlanCard } from '../../../paid/PlanBlock';
import { expiredLead, expiredRestore, planPeriod } from '../../../paid/paywallCopy';
import { SYSTEM_DASHBOARDS } from '../../../../data';
import { AM, ENDED_ON, Code, Heading, LiveScreen, MarkedExport, MarkedIcon, noop, Overline, Panel, Sheet, STATES, Tenant, Text, TRIAL } from './kit';

// ---- foundations ----

function Spec({ name, rule, children }: { name: string; rule: string; children: ReactNode }) {
  return (
    <div>
      <div className="h-[92px] flex items-center justify-center rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)]">
        {children}
      </div>
      <p className={`mt-3 ${BODY_STRONG}`}>{name}</p>
      <p className="mt-1 text-[14px] leading-relaxed text-[color:var(--text-secondary)]">{rule}</p>
    </div>
  );
}

export function MarkSet() {
  return (
    <Sheet
      title="The component set"
      note="Five marks carry every commercial difference in the product. They are built once and reused in every module. There is no lock: the crown is the tier’s mark, not the state’s, so it stays after expiry and the paywall’s words carry the difference."
    >
      <div className="grid grid-cols-5 gap-6">
        <Spec name="PRO badge" rule="Crown, then the word. After a label, a section heading or a dialog title, never instead of it. 18px high, 10px capitals.">
          <PaidMark />
        </Spec>
        <Spec name="PRO, icon only" rule="The crown alone, in the corner of a control that has no label. It sits inside the button, so the mark is part of what the click hits. 17px circle.">
          <IconButton icon={ExportIcon} aria-label="Export" mark={<PaidCornerMark />} />
        </Spec>
        <Spec name="ADD-ON badge" rule="The same places as PRO. Outlined in the same violet and without a crown, so it reads as a separate tier and not a louder PRO. Nothing in this release uses it.">
          <PaidMark level="addon" />
        </Spec>
        <Spec name="Trial badge" rule="The banner and Settings → Plan only. Never on a control and never once per card. The only mark left while a trial runs.">
          <TrialBadge daysLeft={TRIAL.daysLeft} />
        </Spec>
        <Spec name="The way to PRO" rule="One sentence for every gated state. It always leads to the account manager: the product has no request form and no checkout.">
          <UpgradeCta />
        </Spec>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-6">
        <Panel>
          <p className={BODY_STRONG}>Why PRO is violet, and why it is the only violet</p>
          <Text className="mt-1.5">
            Every other badge colour names the state of a record: green is success, amber is a warning, red is an error,
            blue is information, grey is neutral. A commercial mark in one of those would read as a status of the data.
            Violet belongs to the account alone, and it is the same violet on controls, in Settings and in the banner.
          </Text>
        </Panel>
        <Panel>
          <p className={BODY_STRONG}>Where to find them</p>
          <Text className="mt-1.5">
            In Storybook: <Code>Commercial / PaidMark</Code> and <Code>Commercial / TrialBadge</Code>. In the code:{' '}
            <Code>PaidMark</Code> and <Code>PaidCornerMark</Code> draw the badge, <Code>PaidControl</Code> places it
            after a label, and an <Code>IconButton</Code> takes the crown through its <Code>mark</Code> prop. The
            colours are <Code>commercial.pro.bg</Code> and <Code>commercial.pro.text</Code>.
          </Text>
        </Panel>
      </div>
    </Sheet>
  );
}

// ---- states ----

interface ControlRow {
  label: string;
  where: string;
  render: (s: PaidState) => ReactNode;
}

const CONTROLS: ControlRow[] = [
  { label: 'Metric export', where: 'Analytics, every widget', render: s => <MarkedIcon state={s} variant="text" label="Export this metric" /> },
  { label: 'Page export', where: 'Analytics, dashboard actions', render: s => <MarkedIcon state={s} label="Export" /> },
  { label: 'Page share', where: 'Analytics, dashboard actions', render: s => <MarkedIcon state={s} icon={ShareNetwork} label="Share" /> },
  { label: 'Order export', where: 'Orders, filter row', render: s => <MarkedExport state={s} /> },
  { label: 'Activity export', where: 'Benefit page, Recent activity', render: s => <MarkedExport state={s} /> },
  { label: 'Memberships export', where: 'Swappable benefit page', render: s => <MarkedExport state={s} /> },
  {
    label: 'Usage alerts',
    where: 'Benefit page, section heading',
    render: s => (
      <span className="inline-flex items-center gap-2">
        <span className="font-bold text-[16px]">Usage alerts</span>
        {markFor(s) !== 'none' && <PaidMark />}
      </span>
    ),
  },
];

const BOARD: Column<ControlRow>[] = [
  {
    title: 'Control',
    width: 250,
    cell: r => (
      <>
        <p className={BODY_STRONG}>{r.label}</p>
        <p className={CAPTION}>{r.where}</p>
      </>
    ),
  },
  ...STATES.map(s => ({ title: s.label, width: 200, cell: (r: ControlRow) => r.render(s.value) })),
];

export function StateBoard() {
  return (
    <Sheet
      title="State board: seven controls, five states"
      note="Two pictures for five states: the badge, or nothing. The three marked columns look the same and differ only in the words behind the click, which is the detail easiest to miss in review."
    >
      <Table columns={BOARD} rows={CONTROLS} rowKey={r => r.label} />
      <div className="mt-5 grid grid-cols-2 gap-10">
        <Text lead="Export Management is absent on purpose.">
          It is free. Every export lands there, so it carries no mark and no locked page, and a tenant without PRO still
          downloads the files they already have.
        </Text>
        <Text lead="So is the plus after the dashboard tabs.">
          Creating, editing and deleting a custom dashboard is free. Only sharing and exporting it are paid.
        </Text>
      </div>
    </Sheet>
  );
}

function MetricCard({ state }: { state: PaidState }) {
  return (
    <Card>
      <div className="p-4">
        <div className="flex h-5 items-center justify-between gap-2">
          <p className="text-[14px] text-[color:var(--text-tertiary)]">Total Orders</p>
          <MarkedIcon state={state} variant="text" label="Export this metric" />
        </div>
        <p className="mt-1 font-bold text-[24px] leading-tight text-[color:var(--text-primary)] tabular-nums">12,480</p>
      </div>
    </Card>
  );
}

export function IconStability() {
  return (
    <Sheet
      title="Icon buttons hold their place"
      note="An icon-only control has no label for a badge to follow, and a badge beside it would push the button. The crown goes inside the button instead, over its top-right corner, so the button is in the same spot for every tenant."
    >
      <div className="flex gap-16">
        <div className="w-[400px]">
          <Heading>One card, five states</Heading>
          <div className="relative mt-3 space-y-2">
            {/* The centre of every icon: 1px border, 16px padding, half of a 36px button. */}
            <div className="absolute inset-y-0 right-[35px] z-10 border-l border-dashed border-[color:var(--status-error-accent)]" />
            {STATES.map(s => (
              <div key={s.value}>
                <Overline>{s.label}</Overline>
                <MetricCard state={s.value} />
              </div>
            ))}
          </div>
        </div>

        <div className="w-[560px]">
          <Heading>What the dashed line shows</Heading>
          <Text className="mt-2">
            It runs through the centre of every icon. The crown comes and goes on the button’s own corner and the button
            does not move. Nothing is reserved for the crown, because it displaces nothing.
          </Text>

          <Heading className="mt-8">A labelled control takes its badge in the flow</Heading>
          <div className="mt-3 flex items-end gap-8">
            {STATES.slice(0, 3).map(s => (
              <div key={s.value}>
                <Overline>{s.label}</Overline>
                <MarkedExport state={s.value} />
              </div>
            ))}
          </div>
          <Text className="mt-3">
            The Export buttons in Orders and on a benefit page have a label, so the badge follows it inside the border
            and the button grows. Each one is the last control on its row, so nothing beside it moves.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}

export function Rules() {
  const example = (specimen: ReactNode, note: string) => (
    <Card>
      <div className="px-5 py-4">
        <div className="flex h-9 items-center">{specimen}</div>
        <Text className="mt-2">{note}</Text>
      </div>
    </Card>
  );

  return (
    <Sheet
      title="Rules that must not be broken"
      note="The mark is a note on a working control, never a way of taking the control away. A free tenant sees real numbers and real charts, and only the action is gated."
    >
      <div className="grid grid-cols-2 gap-x-10 gap-y-4">
        <Heading>Do</Heading>
        <Heading>Never</Heading>
        {example(<MarkedExport state="free" />, 'The badge follows the label. The control keeps its normal weight and the click works: it opens the paywall.')}
        {example(<Button variant="outlined" disabled icon={ExportIcon} iconLeft>Export</Button>, 'A control that is disabled, faded or hidden because the tenant has not paid.')}
        {example(<MarkedExport state="trial-expired" />, 'The same badge after expiry as before it. The words in the paywall say what changed.')}
        {example(<Button variant="outlined" icon={ExportIcon} iconLeft>Export</Button>, 'An unmarked control that explains itself only in a tooltip or after the click. The mark is visible without touching anything.')}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-10">
        <Panel>
          <p className={BODY_STRONG}>Export and Download are different actions</p>
          <div className="mt-3 space-y-3">
            <div className="flex items-center gap-4">
              <div className="w-[190px] shrink-0"><Button variant="outlined" icon={ExportIcon} iconLeft>Export</Button></div>
              <Text><b className="font-semibold text-[color:var(--text-primary)]">Paid.</b> Makes a file. A task is queued and the file arrives in Export Management.</Text>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-[190px] shrink-0"><Button variant="outlined" icon={DownloadSimple} iconLeft>Download Template</Button></div>
              <Text><b className="font-semibold text-[color:var(--text-primary)]">Free.</b> Hands over a file that already exists. The Download in Export Management is the same.</Text>
            </div>
          </div>
        </Panel>
        <Panel>
          <p className={BODY_STRONG}>During a trial every mark comes off</p>
          <div className="mt-3 flex items-center gap-4">
            <MarkedExport state="trial" />
            <MarkedIcon state="trial" label="Export" />
            <TrialBadge daysLeft={TRIAL.daysLeft} />
          </div>
          <Text className="mt-3">
            No badge, no counter and no allowance per feature. The trial badge is in the banner and in Settings → Plan,
            and nowhere else.
          </Text>
        </Panel>
      </div>
    </Sheet>
  );
}

/** The running prototype, opened on Analytics, for one tenant state. */
export function AnalyticsScreen({ state }: { state: PaidState }) {
  const [view, setView] = useState('analytics');
  return (
    <LiveScreen state={state} onNavigate={setView}>
      <AppShell activeView={view} onNavigate={setView} />
    </LiveScreen>
  );
}

interface EntryRow {
  entry: string;
  page: string;
  marks: string;
}

const ENTRIES: EntryRow[] = [
  { entry: 'Metric export', page: 'Analytics', marks: 'One on every widget' },
  { entry: 'Dashboard export and share', page: 'Analytics', marks: 'One each' },
  { entry: 'Order export', page: 'Orders', marks: 'One' },
  { entry: 'Activity export', page: 'Benefit page', marks: 'One' },
  { entry: 'Memberships export', page: 'Swappable benefit page', marks: 'One' },
  { entry: 'Usage alerts', page: 'Benefit page', marks: 'One, on the section heading' },
];

const ENTRY_COLUMNS: Column<EntryRow>[] = [
  { title: 'Paid entry', width: 230, cell: r => r.entry },
  { title: 'Page', width: 190, cell: r => r.page },
  { title: 'Marks', width: 220, cell: r => r.marks },
];

const CUSTOM_DASHBOARD = { ...SYSTEM_DASHBOARDS[0], id: 'docs-custom', name: 'My dashboard', isSystem: false };

export function FreeDensity() {
  return (
    <Sheet
      title="Free: a mark on every paid control, and why it stays quiet"
      note="A free tenant sees no banner and no notice on the page. The marks on the controls say it all, and a click on any of them is the whole mechanism."
    >
      <div className="flex gap-12">
        <div className="w-[700px] shrink-0">
          <Table size="small" columns={ENTRY_COLUMNS} rows={ENTRIES} rowKey={r => r.entry} />
          <Text className="mt-4" lead="The design does not choose the count.">
            Every widget exports, whether it is a figure, a chart or a table, so a dashboard carries as many crowns as it
            has widgets: twelve on Overview, any number on a custom one. A mark that repeats without a limit has to be
            small, which is why it is a 17px crown in the corner and not a pill.
          </Text>

          <Heading className="mt-6">Each control carries its own mark</Heading>
          <div className="mt-3">
            <Tenant state="free">
              <div className="flex">
                <DashboardActions dashboard={CUSTOM_DASHBOARD} editable onEdit={noop} />
              </div>
            </Tenant>
          </div>
          <Text className="mt-3">
            A custom dashboard, free tenant. Share and Export are paid and wear the crown. Edit and Delete are free and
            wear nothing. The five system dashboards are permanent, so there the row ends after Export. An expired tenant
            sees the same row with the same marks.
          </Text>
        </div>

        <div className="space-y-6">
          <div>
            <Heading>No badge in the page header</Heading>
            <Text className="mt-2">
              A tenant should know which control costs money before clicking it. One badge at the top of the page would
              say the whole page is paid, and it is not.
            </Text>
          </div>
          <div>
            <Heading>Both levels are gated</Heading>
            <Text className="mt-2">
              The dashboard as a whole and every widget on it, not one in place of the other. Marking the dashboard once
              does not take the crowns off its widgets.
            </Text>
          </div>
          <div>
            <Heading>No banner</Heading>
            <Text className="mt-2">
              The banner belongs to a tenant whose clock is running or has stopped. A free tenant has neither, and{' '}
              <Code>TrialBanner</Code> returns nothing for them.
            </Text>
          </div>
          <div>
            <Heading>One click is the whole mechanism</Heading>
            <Text className="mt-2">
              The control is live. The click opens the paywall, the trial starts, and the action the tenant was after
              runs by itself. Every mark on every page comes off at the same moment.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

interface Moment {
  when: string;
  note: string;
  strip: string;
  state: PaidState;
  plan: ReactNode;
}

const MOMENTS: Moment[] = [
  { when: 'The day it starts', note: 'from a click on any paid control', strip: 'Appears and can be dismissed. The action that opened the paywall runs.', state: 'trial', plan: <TrialBadge daysLeft={90} /> },
  { when: 'Every day between', note: 'nothing marks any of them', strip: 'The same strip, or nothing once it is dismissed.', state: 'trial', plan: <TrialBadge daysLeft={TRIAL.daysLeft} /> },
  { when: 'The final day', note: 'the only escalation', strip: 'Back even if it was dismissed, and it cannot be dismissed now.', state: 'trial', plan: <TrialBadge daysLeft={1} /> },
  { when: 'The day after', note: 'not a trial any more', strip: 'New words. Can be dismissed and does not come back.', state: 'trial-expired', plan: <PlanBadge state="trial-expired" /> },
];

const MOMENT_COLUMNS: Column<Moment>[] = [
  {
    title: 'Moment',
    width: 210,
    grow: 0,
    cell: m => (
      <>
        <p className={BODY_STRONG}>{m.when}</p>
        <p className={CAPTION}>{m.note}</p>
      </>
    ),
  },
  { title: 'The banner', width: 300, cell: m => m.strip },
  { title: 'Controls', width: 100, grow: 0, cell: m => <MarkedIcon state={m.state} variant="text" label="Export this metric" /> },
  { title: 'Plan row', width: 150, grow: 0, cell: m => m.plan },
];

export function TrialState() {
  return (
    <Sheet
      title="Trial: the only state with a clock"
      note="A tenant on trial and a subscriber see the same page. The whole difference is a strip at the top and a row in Settings, so both carry the countdown and nothing else does."
    >
      <div className="flex gap-12">
        <div className="w-[820px] shrink-0">
          <Table columns={MOMENT_COLUMNS} rows={MOMENTS} rowKey={m => m.when} />

          <Heading className="mt-6">The countdown exists twice</Heading>
          <div className="mt-3 flex items-center gap-3">
            {[90, 30, 7, 1].map(d => <TrialBadge key={d} daysLeft={d} />)}
          </div>
          <Text className="mt-3">
            The banner and the plan row share one <Code>TrialBadge</Code>. Its digits are tabular, so the badge holds
            still from day to day, and on the last one it reads day instead of days.
          </Text>

          <Heading className="mt-6">Once dismissed, it is a subscriber’s page</Heading>
          <div className="mt-3 overflow-hidden rounded-lg border border-[color:var(--border-default)]">
            <TrialBanner state="trial" daysLeft={TRIAL.daysLeft} date={TRIAL.date} />
            <p className={`bg-[color:var(--surface-subtle)] px-6 py-2.5 ${CAPTION}`}>
              Dismissed, this strip is gone and nothing on the page separates a trial from a paid plan.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <Heading>Why the marks go quiet</Heading>
            <Text className="mt-2">
              The trial is there so a tenant can use the paid product the way a paying one does. With badges on the
              controls they would spend ninety days looking at an advertisement for it.
            </Text>
          </div>
          <div>
            <Heading>Nothing is metered</Heading>
            <Text className="mt-2">
              No counter, no allowance, no cap, and nothing stamped on an exported file. An ADD-ON control would keep its
              badge, since add-ons are sold per contract and a trial never covers them. Extra team seats are the other
              thing a trial leaves out.
            </Text>
          </div>
          <div>
            <Heading>The change is one day wide</Heading>
            <Text className="mt-2">
              Every paid control goes from bare to marked at once. Nothing winds down and nothing greys out in advance.
              Files exported during the trial keep their own download window.
            </Text>
          </div>
          <div>
            <Heading>One trial per account</Heading>
            <Text className="mt-2">
              The offer says so, and nothing else does. Neither expired state repeats it, because the sentence is only
              true of a trial that was taken.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

interface SurfaceRow {
  surface: string;
  renders: string;
  why: string;
}

const SUBSCRIBER_SURFACES: SurfaceRow[] = [
  { surface: 'Every paid control', renders: 'No mark', why: 'The same control a free tenant sees, without the badge.' },
  { surface: 'Banner', renders: 'Nothing', why: 'There is nothing about the account to say.' },
  { surface: 'Paywall', renders: 'Never opens', why: 'Every click runs its action.' },
  { surface: 'Settings → Plan', renders: 'PRO badge', why: 'Names the plan and the date it ends.' },
  { surface: 'An ADD-ON control', renders: 'ADD-ON badge', why: 'Sold per contract, so a subscription does not cover it.' },
];

const SURFACE_COLUMNS: Column<SurfaceRow>[] = [
  { title: 'Surface', width: 180, grow: 0, cell: r => r.surface },
  { title: 'Shows', width: 140, grow: 0, cell: r => r.renders },
  { title: 'Why', width: 340, cell: r => r.why },
];

export function SubscribedState() {
  return (
    <Sheet
      title="Subscribed: the state that shows nothing"
      note="Everything works, no mark, no banner. No card, column, tab or filter is added or removed to make room for the commercial layer."
    >
      <div className="flex gap-12">
        <div className="w-[760px] shrink-0">
          <Table columns={SURFACE_COLUMNS} rows={SUBSCRIBER_SURFACES} rowKey={r => r.surface} />
          <Heading className="mt-7 mb-3">The one place that says PRO</Heading>
          <PlanCard state="subscribed" date={ENDED_ON} accountManager={AM} />
        </div>
        <div className="space-y-6">
          <div>
            <Heading>The badge means the opposite here</Heading>
            <Text className="mt-2">
              On a control the violet pill says this needs PRO. On the plan row it says you are on PRO. The two never
              meet: the only tenant with PRO on the plan row is the one with no marks on the controls.
            </Text>
          </div>
          <div>
            <Heading>No button</Heading>
            <Text className="mt-2">
              Talk to your Account Manager is the way out of a gated state, and a subscriber is not in one. Their manager
              is still named on the plan card.
            </Text>
          </div>
          <div>
            <Heading>Silent until the end date</Heading>
            <Text className="mt-2">
              A trial is announced from its first day. A subscription says nothing in the prototype until it lapses. The
              warning ahead of that date is designed and not built: see Before expiry and The banner for a lapsing
              subscription.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

interface DiffRow {
  where: string;
  trial: string;
  sub: string;
}

const periodLine = (state: PaidState) => {
  const p = planPeriod(state, ENDED_ON);
  return p ? `${p.label}: ${p.value}` : '—';
};

const DIFF: DiffRow[] = [
  { where: 'Banner and paywall, first line', trial: expiredLead('trial-expired', ENDED_ON), sub: expiredLead('subscription-expired', ENDED_ON) },
  { where: 'Paywall, last line', trial: expiredRestore('trial-expired'), sub: expiredRestore('subscription-expired') },
  { where: 'Settings → Plan, period row', trial: periodLine('trial-expired'), sub: periodLine('subscription-expired') },
];

const DIFF_COLUMNS: Column<DiffRow>[] = [
  { title: 'Where', width: 260, grow: 0, cell: r => r.where },
  { title: 'Trial expired', width: 400, cell: r => <p className="pr-6">{r.trial}</p> },
  { title: 'Subscription expired', width: 400, cell: r => r.sub },
];

export function LapsedDiff() {
  return (
    <Sheet
      title="Trial expired and subscription expired: three sentences apart"
      note="A plan that was not renewed is not a trial that ran out, so the two are separate states. This table is everything a tenant sees of the difference."
    >
      <Table columns={DIFF_COLUMNS} rows={DIFF} rowKey={r => r.where} />
      <div className="mt-8 grid grid-cols-3 gap-10">
        <div>
          <Heading>One look</Heading>
          <Text className="mt-2">
            No tenant is ever in both states, so nobody compares them but us. A second look would give the tenant nothing
            and would be one more thing to build, test and keep in step.
          </Text>
        </div>
        <div>
          <Heading>Neither is offered a trial</Heading>
          <Text className="mt-2">
            One was taken, the other tenant has already bought. The expired paywall says nothing about trials at all, so
            its words are true for both. A tenant who bought without ever trying gets no trial after a lapse either.
          </Text>
        </div>
        <div>
          <Heading>In the code</Heading>
          <Text className="mt-2">
            The three sentences live in <Code>paywallCopy.ts</Code>. The marks, the badge, the banner, the paywall and
            the plan card treat both states the same way, through <Code>markFor</Code>, <Code>isEntitled</Code> and{' '}
            <Code>offersTrial</Code>.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}
