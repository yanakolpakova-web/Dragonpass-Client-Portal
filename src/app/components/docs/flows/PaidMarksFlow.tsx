import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { DownloadSimple, ShareNetwork, X, WarningCircle, Plus, PencilSimple, Trash, Crown, UserPlus, Users, ShieldCheck, Envelope, Check } from '@phosphor-icons/react';
import { ExportIcon } from '../../shared/actionIcons';
import type { Frame } from '../types';
import type { PaidState } from '../../shared/paidState';
import { PaidControl, PaidMark, PaidCornerMark } from '../../shared/PaidMark';
import { markFor } from '../../shared/paidState';
import { TrialBadge } from '../../shared/TrialBadge';
import { UpgradeCta } from '../../shared/UpgradeCta';
import { Button } from '../../shared/Button';
import { DocFrame } from '../DocFrame';
import { TopBar } from '../../TopBar';
import { IconNav } from '../../IconNav';
import { PageHeader } from '../../shared/PageHeader';
import { OrderBreakdownChart, ChannelDistributionChart } from '../../charts/ChartVisualizations';
import { GrainToggle } from '../../shared/GrainToggle';
import { DashboardDateRange } from '../../analytics/DashboardDateRange';
import { CONTROL_BASE } from '../../shared/fieldStyles';
import { TrialBanner } from '../../paid/TrialBanner';
import { PlanBlock, PlanCard, PlanBadge } from '../../paid/PlanBlock';
import { PaywallBody, paywallTitle } from '../../paid/PaywallModal';
import type { PaywallProps } from '../../paid/PaywallModal';
import { TITLES, expiredLead, expiredRestore, planPeriod, EXPIRED_CONSEQUENCE } from '../../paid/paywallCopy';
import {
  ShareDashboardFields,
  SHARE_SUBTITLE,
  shareTitle,
} from '../../analytics/ShareDashboardModal';
import type { Dashboard, DateRange } from '../../../types';
import { SharedSnapshotView } from '../../share/SharedSnapshotPage';
import { ExportReadyTray, ExportOptionsBody, EXPORT_SUBTITLE } from '../../exports/ExportFlow';
import { ExportsProvider, useExports } from '../../../contexts/ExportsContext';
import { ExportTasksPanel } from '../../settings/tabs/SettingsExportsTab';
import { TABLE_HEADER } from '../../shared/typeStyles';

function Sheet({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div
      style={{ width: 1440, height: 900 }}
      className="bg-white flex flex-col overflow-hidden"
    >
      <div className="shrink-0 px-10 pt-9 pb-5 border-b border-[color:var(--border-default)]">
        <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">{title}</h1>
        {note && <p className="mt-1.5 text-[12px] text-[color:var(--text-tertiary)] max-w-[960px]">{note}</p>}
      </div>
      <div className="flex-1 overflow-hidden px-10 py-8">{children}</div>
    </div>
  );
}

function Spec({ name, rule, children }: { name: string; rule: string; children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <div className="h-[92px] flex items-center justify-center rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)]">
        {children}
      </div>
      <p className="mt-3 font-bold text-[14px] text-[color:var(--text-primary)]">{name}</p>
      <p className="mt-1 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">{rule}</p>
    </div>
  );
}

// ---- the five paid entries, as they really sit on their screens ----

function MetricExport({
  state,
}: { state: PaidState }) {
  const mark = markFor(state);
  const button = (
    <button
      type="button"
      aria-label="Export this metric"
      className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-[color:var(--surface-hover)] transition-colors"
    >
      <ExportIcon size={16} className="text-[color:var(--text-secondary)]" />
    </button>
  );

  // Both alternatives mark a widget the same way, because the rule is about
  // the control and not about the frame: a widget's export is an icon with no
  // label, so there is nothing for a worded badge to sit beside, and the mark
  // goes in the corner. The corner needs no reserved slot either — it sits on
  // top of the button rather than beside it, so the icon never moves between
  // states.
  // A widget's export is an icon with no label, so there is nothing for a
  // worded badge to sit beside and the mark goes in the corner. The corner
  // needs no reserved slot either — it sits on top of the button rather than
  // beside it, so the icon never moves between states.
  return (
    // w-max because this is dropped straight into grid and flex cells: a
    // stretched wrapper would anchor the corner mark to the cell's right edge
    // instead of the button's, and the crown would drift off on its own.
    <span className="relative inline-flex w-max shrink-0">
      {button}
      {mark !== 'none' && <PaidCornerMark />}
    </span>
  );
}

// Share and Export in the dashboard actions row. Icon-only, so they take the
// crown in the corner exactly as a widget's export does — the badge beside the
// button went with the word-versus-crown decision (Yasin, 10 Dec).
function HeaderIcon({
  state,
  icon: Icon,
  label,
}: { state: PaidState; icon: typeof ExportIcon; label: string }) {
  const mark = markFor(state);
  return (
    <span className="relative inline-flex w-max shrink-0">
      <button
        type="button"
        aria-label={label}
        className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-[color:var(--surface-hover)] transition-colors"
      >
        <Icon size={16} className="text-[color:var(--text-secondary)]" />
      </button>
      {mark !== 'none' && <PaidCornerMark />}
    </span>
  );
}

// A labelled button carries its badge *inside* the border, after the label.
function LabelledExport({ state, label }: { state: PaidState; label: string }) {
  return (
    <Button variant="outlined">
      <PaidControl state={state}>
        <ExportIcon size={14} />
        <span>{label}</span>
      </PaidControl>
    </Button>
  );
}

const CONTROLS: { label: string; where: string; render: (s: PaidState) => ReactNode }[] = [
  {
    label: 'Metric export icon',
    where: 'Analytics · every analysis card',
    render: s => <MetricExport state={s} />,
  },
  {
    label: 'Page export',
    where: 'Analytics · actions row',
    render: s => <HeaderIcon state={s} icon={ExportIcon} label="Export this page" />,
  },
  {
    label: 'Page share',
    where: 'Analytics · actions row',
    render: s => <HeaderIcon state={s} icon={ShareNetwork} label="Share this page" />,
  },
  {
    label: 'Export',
    where: 'Order Management · page header',
    render: s => <LabelledExport state={s} label="Export" />,
  },
  {
    label: 'Export',
    where: 'Benefit detail · Recent activity',
    render: s => <LabelledExport state={s} label="Export" />,
  },
];

const STATES: { value: PaidState; label: string; note: string }[] = [
  { value: 'free', label: 'Free', note: 'never trialled' },
  { value: 'trial', label: 'Trial', note: 'running' },
  { value: 'trial-expired', label: 'Trial expired', note: 'never bought' },
  { value: 'subscribed', label: 'Subscribed', note: 'paid, current' },
  { value: 'subscription-expired', label: 'Subscription expired', note: 'lapsed' },
];

// ---- frames ----

function MarkSet() {
  return (
    <Sheet
      title="The component set"
      note="Five marks carry every commercial difference in the product. Built once, reused in every module — §4 allows no new colour, no new badge shape and no per-module variant. There is no lock: the crown is the tier's mark, not the state's, so it stays put after expiry and the paywall's words carry the difference (Yasin, 10 Dec)."
    >
      <div className="grid grid-cols-5 gap-6">
        <Spec name="PRO badge" rule="Crown, then the word. Right of the label or card title, never replacing it. 10px caps, 4px/7px padding, 10px radius.">
          <PaidMark />
        </Spec>
        <Spec name="ADD-ON badge" rule="Same slots as PRO. Transparent fill, 1px dark outline, so it reads as a different category rather than a louder PRO. Never beside PRO on one element.">
          <PaidMark level="addon" />
        </Spec>
        <Spec name="TRIAL badge" rule="Page header and Settings → Plan only. Never on a button, never repeated per card. The only mark left while a trial runs.">
          <TrialBadge daysLeft={67} />
        </Spec>
        <Spec name="PRO badge, icon only" rule="The same badge where there is no label to sit beside: the crown alone, in the corner of an icon-only control. Inside the button, so the mark is part of what the click hits.">
          <span className="relative inline-flex">
            <span className={`${CONTROL_BASE} w-9 h-9 flex items-center justify-center rounded-lg`}>
              <ExportIcon size={16} className="text-[color:var(--text-secondary)]" />
            </span>
            <PaidCornerMark />
          </span>
        </Spec>
        <Spec name="Upgrade CTA" rule="The one route out of every gated state. Always the account manager — there is no in-product request flow left to offer.">
          <UpgradeCta />
        </Spec>
      </div>

      <div className="mt-10 rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-6 py-5">
        <p className="font-bold text-[14px] text-[color:var(--text-primary)]">Why PRO is violet, and why it is the only violet</p>
        <p className="mt-1.5 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed max-w-[1000px]">
          Every other hue in the badge vocabulary already means something: green is CONFIRMED and
          ENTITLEMENT, amber is PENDING, TEST and the trial itself, red is CANCELLED, blue is the{' '}
          <span className="text-[color:var(--text-primary)] font-semibold">UNLIMITED</span> entitlement, grey is INACTIVE and
          AVAILABLE. A commercial mark borrowing any of them would read as a status of the record rather than a fact
          about the account. Violet was the one unclaimed hue. §4&rsquo;s &ldquo;no new colour, no per-module
          variants&rdquo; asks for this set to be built once and reused product-wide — one PRO badge, one colour, on
          gated controls, in Settings and in the banner alike — not for the palette to stay closed.
        </p>
      </div>
    </Sheet>
  );
}

function MiniCard({ state }: { state: PaidState }) {
  return (
    <div className="rounded-xl border border-[color:var(--border-default)] bg-white px-4 py-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] text-[color:var(--text-tertiary)]">Redemptions</p>
        <MetricExport state={state} />
      </div>
      <p className="mt-1 font-bold text-[24px] text-[color:var(--text-primary)] tabular-nums">12,480</p>
    </div>
  );
}

function StateBoard() {
  return (
    <Sheet
      title="State board — five controls × five states"
      note="Two visuals across five states: the badge, or nothing. The three marked columns are identical on screen and differ only in the copy behind the click — the detail most likely to be missed in review, and the reason this board exists."
    >
      <div className="overflow-hidden rounded-xl border border-[color:var(--border-default)]">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[color:var(--surface-table-header)]">
              <th className="text-left px-5 py-3 border-b border-[color:var(--border-default)] w-[230px]">
                <span className={TABLE_HEADER}>Control</span>
              </th>
              {STATES.map(s => (
                <th key={s.value} className="text-left px-5 py-3 border-b border-l border-[color:var(--border-default)]">
                  <span className={TABLE_HEADER}>{s.label}</span>
                  <span className="block mt-0.5 font-normal normal-case tracking-normal text-[12px] text-[color:var(--text-disabled)]">
                    {s.note}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONTROLS.map((c, i) => (
              <tr key={i} className="border-b border-[color:var(--border-default)] last:border-b-0">
                <td className="px-5 py-4 align-middle">
                  <p className="text-[14px] text-[color:var(--text-primary)]">{c.label}</p>
                  <p className="mt-0.5 text-[12px] text-[color:var(--text-disabled)]">{c.where}</p>
                </td>
                {STATES.map(s => (
                  <td key={s.value} className="px-5 py-4 border-l border-[color:var(--border-default)] align-middle">
                    {c.render(s.value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-start gap-8">
        <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed max-w-[620px]">
          Export Management is absent on purpose. All exports now land there, including the free
          benefit activation download, so the module carries no mark and no locked page — the PRO tag
          moved onto the Orders Export button alone.
        </p>
        <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed max-w-[620px]">
          The benefit detail Export is present on purpose. It draws on order management data, so it is
          paid — a sixth entry the brief's inventory of five never listed.
        </p>
      </div>
    </Sheet>
  );
}

function Rules() {
  const rows: { allowed: ReactNode; allowedNote: string; banned: ReactNode; bannedNote: string }[] = [
    {
      allowed: <LabelledExport state="free" label="Export" />,
      allowedNote: 'Badge beside the label, control at normal weight and fully clickable.',
      banned: (
        <Button variant="outlined" className="opacity-50 cursor-not-allowed">
          <ExportIcon size={14} />
          <span>Export</span>
        </Button>
      ),
      bannedNote: 'Disabled state, reduced opacity, or hiding the control from free tenants.',
    },
    {
      allowed: <LabelledExport state="trial-expired" label="Export" />,
      allowedNote: 'The same badge after expiry as before it. The crown is the tier\u2019s mark, not the state\u2019s, and the modal carries the difference in words.',
      banned: (
        <span className="inline-flex items-center gap-1.5 text-[color:var(--text-disabled)]">
          <span className="text-[14px]">Export</span>
          <span className="text-[12px] italic">hover to see why</span>
        </span>
      ),
      bannedNote: 'A tooltip as the only explanation. The mark has to be visible without interaction.',
    },
  ];

  return (
    <Sheet
      title="Rules that must not be broken"
      note="§4.2. The mark is an annotation on a working control, never a way of taking the control away. A free tenant sees real numbers and real charts; only the action is gated."
    >
      <div className="grid grid-cols-2 gap-10">
        {(['Allowed', 'Not allowed'] as const).map(col => (
          <div key={col}>
            <p className={`font-bold text-[16px] ${col === 'Allowed' ? 'text-[color:var(--text-primary)]' : 'text-[#9f0712]'}`}>{col}</p>
            <div className="mt-4 space-y-4">
              {rows.map((r, i) => (
                <div key={i} className="rounded-xl border border-[color:var(--border-default)] bg-white px-6 py-5">
                  <div className="h-[52px] flex items-center">{col === 'Allowed' ? r.allowed : r.banned}</div>
                  <p className="mt-1 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
                    {col === 'Allowed' ? r.allowedNote : r.bannedNote}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-6 py-5">
        <p className="font-bold text-[14px] text-[color:var(--text-primary)]">Export and Download are different actions</p>
        <p className="mt-1 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed max-w-[1000px]">
          Different words and different glyphs, so the difference is visible before the click rather than after it.
          Only one of the two is paid.
        </p>
        <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed max-w-[1000px]">
          Export is Phosphor&rsquo;s <span className="text-[color:var(--text-primary)] font-semibold">file-arrow-down</span> on every entry it has,
          labelled or icon-only — a document with an arrow coming out of it, which is what an export produces. Download
          keeps the plain arrow: a document with an arrow <span className="text-[color:var(--text-primary)]">makes</span> a file, a bare
          arrow <span className="text-[color:var(--text-primary)]">moves</span> one that already exists.
        </p>
        <div className="mt-4 flex items-start gap-10">
          <div className="flex items-center gap-3">
            <Button variant="outlined">
              <ExportIcon size={14} />
              <span>Export</span>
            </Button>
            <span className="text-[12px] text-[color:var(--text-tertiary)] max-w-[280px] leading-relaxed">
              Queues a task in Export Management; the file arrives there. <span className="text-[color:var(--text-primary)]">Paid.</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outlined">
              <DownloadSimple size={14} />
              <span>Download Template</span>
            </Button>
            <span className="text-[12px] text-[color:var(--text-tertiary)] max-w-[280px] leading-relaxed">
              Hands the file straight to the browser, now. <span className="text-[color:var(--text-primary)]">Free</span> — and so is the
              per-row Download inside Export Management.
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-6 py-5">
        <p className="font-bold text-[14px] text-[color:var(--text-primary)]">During the trial, every mark comes off</p>
        <div className="mt-3 flex items-center gap-6">
          <LabelledExport state="trial" label="Export" />
          <MetricExport state="trial" />
          <span className="text-[12px] text-[color:var(--text-tertiary)]">
            No badge, no counter, no per-feature allowance. The trial badge lives in the page header and
            in Settings → Plan, and nowhere else:
          </span>
          <TrialBadge daysLeft={67} />
        </div>
      </div>
    </Sheet>
  );
}


// The modal's own chrome, so a specimen reads as a dialog without the portal
// that the real Dialog mounts on <body> — that would escape the scaled frame.
// The banner as it actually ships: real top bar, real rail, real page beneath
// it. Everything else in this deck is a specimen on a white sheet, which is
// the wrong surface for the one component whose whole argument is where it
// sits and how wide it is.
// The two lapsed states, side by side. Not another gallery — the specimens are
// in the banner, Settings and paywall frames already. This is the diff, and it
// is read out of the shipping copy functions rather than retyped, so it cannot
// drift from what the product says.

// What a paying tenant sees, which is almost nothing. Drawn because "nothing"
// is a design with reasons behind it, and because the one surface that does
// render for them is the one where the PRO badge means the opposite of what it
// means everywhere else.
function TrialState() {
  // The trial is the only state whose screen changes without the tenant doing
  // anything, so it is drawn as a timeline rather than as a board. Each row is
  // a moment, and the three columns are everything that can differ.
  const MOMENTS: {
    when: string;
    note: string;
    strip: string;
    mark: PaidState;
    plan: ReactNode;
  }[] = [
    {
      when: 'The day it starts',
      note: 'from a click on any paid entry',
      strip: 'Appears, dismissible. The action that opened the paywall runs.',
      mark: 'trial',
      plan: <TrialBadge daysLeft={90} />,
    },
    {
      when: 'Every day between',
      note: '89 of them, and nothing marks any',
      strip: 'The same strip — or nothing at all, once dismissed.',
      mark: 'trial',
      plan: <TrialBadge daysLeft={67} />,
    },
    {
      when: 'The final day',
      note: 'the only escalation there is',
      strip: 'Back even if dismissed, and the dismiss is gone.',
      mark: 'trial',
      plan: <TrialBadge daysLeft={1} />,
    },
    {
      when: 'The day after',
      note: 'not a trial any more',
      strip: 'New words, dismissible, and it does not return.',
      mark: 'trial-expired',
      plan: <PlanBadge state="trial-expired" />,
    },
  ];

  return (
    <Sheet
      title="Trial — the only state with a clock"
      note="A trialist and a subscriber see the same page: markFor returns none for both, isEntitled returns true for both, and no component anywhere branches on one against the other. The entire difference is a strip at the top and a row in Settings — which is why both carry a countdown, and why nothing else does."
    >
      <div className="flex gap-10">
        <div className="w-[800px] shrink-0">
          <div className="overflow-hidden rounded-xl border border-[color:var(--border-default)]">
            <div className="grid grid-cols-[180px_1fr_110px_120px] gap-4 bg-[color:var(--surface-table-header)] px-4 py-2">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Moment</p>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">The banner</p>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Controls</p>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Plan row</p>
            </div>
            {MOMENTS.map(m => (
              <div
                key={m.when}
                className="grid grid-cols-[180px_1fr_110px_120px] gap-4 items-center px-4 py-3 border-t border-[color:var(--border-default)]"
              >
                <div>
                  <p className="text-[14px] text-[color:var(--text-primary)]">{m.when}</p>
                  <p className="mt-0.5 text-[12px] text-[color:var(--text-disabled)]">{m.note}</p>
                </div>
                <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">{m.strip}</p>
                <MetricExport state={m.mark} />
                <div>{m.plan}</div>
              </div>
            ))}
          </div>

          <p className="mt-5 font-bold text-[14px] text-[color:var(--text-primary)]">The countdown exists twice, and nowhere else</p>
          <p className="mt-1.5 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Banner and plan row carry the same <span className="text-[color:var(--text-primary)] font-semibold">TrialBadge</span>, and
            between them that is the whole countdown — §4.2 forbids one per card, so no card ever counts down. The
            digits are tabular, so the badge holds still from day to day; it steps narrower at 99 and again at 9, and
            reads <span className="text-[color:var(--text-primary)]">day</span> rather than days on the last one.
          </p>
          <div className="mt-3 flex items-center gap-3">
            {[90, 30, 7, 1].map(d => (
              <TrialBadge key={d} daysLeft={d} />
            ))}
          </div>

          <p className="mt-4 font-bold text-[14px] text-[color:var(--text-primary)]">
            Dismissed, a trialist&rsquo;s page is a subscriber&rsquo;s page
          </p>
          <div className="mt-2 overflow-hidden rounded-xl border border-[color:var(--border-default)]">
            <p className="bg-[#f8fafc] px-5 py-1.5 text-[12px] text-[color:var(--text-tertiary)]">Day 67 — the strip is there</p>
            <TrialBanner state="trial" daysLeft={67} date="14 January" />
            <p className="bg-[#f8fafc] px-5 py-1.5 text-[12px] text-[color:var(--text-tertiary)]">Day 67 — dismissed on day 90</p>
            <div className="px-6 py-3 text-[14px] text-[color:var(--text-disabled)]">
              Nothing. Every control below is bare, Analytics is whole, and no surface on screen separates this tenant
              from one who has paid.
            </div>
          </div>
          <p className="mt-1.5 text-[12px] text-[color:var(--text-disabled)]">
            At panel width, so the sentence wraps — the documented narrow-window behaviour, not a second layout.
          </p>

          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">The flip is one day wide and total.</span> Between the
            third row and the fourth, every paid control goes from bare to marked at once — no winding down, no
            last-chance state, nothing greyed in advance. Files exported during the trial are unaffected: decision 5
            gives each one its own 30 days, which outlive the trial that produced it.
          </p>
        </div>

        <div className="w-[480px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">A trial that advertised itself would hide the product</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The point of the trial is to let a tenant use the paid product as a paying tenant would. Badges on the
            controls during it would mean they never once see that product — they would spend 90 days looking at the
            advertisement instead. So the marks go quiet, and §4.2 gets the state it was written for.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">Nothing is metered</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            No counter, no allowance, no cap, and nothing stamped on an exported file. §3 gives the trial no metering
            and the interface invents none. An <span className="text-[color:var(--text-primary)] font-semibold">ADD-ON</span> entry is
            the one exception and keeps its badge throughout: add-ons are sold per contract and the trial never covers
            them. None ships this release.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">The dismissed trial is the gap</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Dismiss the strip on day 90 and the account says nothing until day 1 brings it back. That is the design
            working as specified — decision 11 removed the reminder emails and §6.2&rsquo;s 30/7/1-day milestones went
            with them — but the two decisions compound: a tenant can dismiss once and meet the paywall with no warning
            they would recognise.
          </p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[#9f0712] font-semibold">Worth raising, not worth fixing here.</span> Settings →
            Plan still holds the date, so the fact is never unavailable, only unasked-for. Anything stronger is a
            notification, and notifications were decided against as a whole rather than one at a time.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">One trial, and the interface says so once</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            &ldquo;One trial per account&rdquo; appears in the offer modal and nowhere else. Neither expired state
            repeats it, because the sentence is only true of a lapsed trial — and extensions, which an account manager
            can arrange, are never mentioned anywhere.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

function SubscribedState() {
  const row = (surface: string, renders: string, why: string) => (
    <div className="grid grid-cols-[190px_120px_1fr] gap-4 px-4 py-2.5 border-t border-[color:var(--border-default)]">
      <p className="text-[14px] text-[color:var(--text-primary)]">{surface}</p>
      <p className="text-[14px] text-[color:var(--text-disabled)]">{renders}</p>
      <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">{why}</p>
    </div>
  );

  return (
    <Sheet
      title="Subscribed — the state that renders nothing"
      note="§6.3's Active row: everything, no mark, no banner, expiry date visible in Settings. One surface shows a subscriber anything at all, and §5.6 is the reason the rest do not — no card, column, tab or filter is removed or added to make room for the commercial layer."
    >
      <div className="flex gap-10">
        <div className="w-[760px] shrink-0">
          <div className="rounded-xl border border-[color:var(--border-default)] overflow-hidden">
            <div className="grid grid-cols-[190px_120px_1fr] gap-4 bg-[color:var(--surface-table-header)] px-4 py-2">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Surface</p>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Renders</p>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Why</p>
            </div>
            {row('All five PRO controls', 'no mark', 'markFor returns none. The control is the control, exactly as a free tenant sees it minus the badge.')}
            {row('Trial banner', 'nothing', 'Returns null. There is no fact about the account to carry.')}
            {row('Paywall modal', 'never opens', 'isEntitled is true, so every click runs the action.')}
            {row('Settings → Plan', 'the PRO badge', 'The one place. §6.3 asks for the expiry date, and the badge names the plan.')}
            {row('An ADD-ON entry', 'the ADD-ON badge', '§3 gives add-ons no lifecycle: sold per contract, never covered by the trial, so the badge stays on for a subscriber too. None ships this release.')}
          </div>

          <p className="mt-4 font-bold text-[14px] text-[color:var(--text-primary)]">The only surface, in full</p>
          <div className="mt-2">
            <PlanCard state="subscribed" date="14 January" accountManager={AM} />
          </div>
        </div>

        <div className="w-[480px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">The badge means the opposite here</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            On a control the violet pill means <span className="text-[color:var(--text-primary)]">this needs PRO</span>. On the plan row
            it means <span className="text-[color:var(--text-primary)]">you are on PRO</span>. One mark, two readings — and they never
            meet, because the only tenant who sees PRO on the plan row is the one who sees it on no control at all.
            Every other state puts Free or Trial in that row.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">No upgrade CTA</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Talk to your Account Manager is the way out of a gated state, and a subscriber is not in one. Their manager
            is named in the row above, which is all the block owes them — and decision 12 leaves nothing to upgrade to.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">Nothing happens as the date approaches</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            A trial is announced for its whole life and escalates on the last day. A subscription runs silent to the
            end and then lapses. That asymmetry is deliberate — renewal is the account manager&rsquo;s business, it is
            usually automatic, and a countdown on a subscription that renews itself would alarm a tenant who has
            nothing to do.
          </p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[#9f0712] font-semibold">Open, and never discussed.</span> It also means the first
            thing a lapsing subscriber hears is the past tense. Whether the portal can even know a renewal is pending
            is a question for Yasin; without that, any warning would fire on the tenants who least need it.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

function LapsedDiff() {
  const DATE = '14 January';
  // The plan row is a label and a value in two columns; here they are one line,
  // so the row can sit in the same table as the two sentences.
  const periodLine = (st: PaidState, date: string) => {
    const p = planPeriod(st, date);
    return p ? `${p.label} · ${p.value}` : '—';
  };
  const rows: { where: string; trial: string; sub: string }[] = [
    {
      where: 'Banner and paywall, first line',
      trial: expiredLead('trial-expired', DATE),
      sub: expiredLead('subscription-expired', DATE),
    },
    {
      where: 'Paywall, closing line',
      trial: expiredRestore('trial-expired'),
      sub: expiredRestore('subscription-expired'),
    },
    {
      where: 'Settings → Plan, period row',
      trial: periodLine('trial-expired', DATE),
      sub: periodLine('subscription-expired', DATE),
    },
  ];

  return (
    <Sheet
      title="Subscription expired — three strings apart"
      note="Decision 8 keeps the two apart in the status model: a plan that lapsed without renewal is not a trial that ran out. Everything a tenant sees of that difference is below — no component branches on it, and no tenant is ever in both."
    >
      <div className="flex gap-10">
        <div className="w-[760px] shrink-0">
          <div className="rounded-xl border border-[color:var(--border-default)] overflow-hidden">
            <div className="grid grid-cols-[150px_1fr] bg-[color:var(--surface-table-header)] border-b border-[color:var(--border-default)] px-4 py-2">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Where</p>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">What it says</p>
            </div>
            {rows.map((row, i) => (
              <div
                key={row.where}
                className={`grid grid-cols-[150px_1fr] px-4 py-3 ${i ? 'border-t border-[color:var(--border-default)]' : ''}`}
              >
                <p className="text-[12px] text-[color:var(--text-tertiary)] pr-4">{row.where}</p>
                <div className="space-y-1.5">
                  <div className="flex items-start gap-2">
                    <span className="mt-[2px] shrink-0 w-[92px] text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">
                      Lapsed trial
                    </span>
                    <span className="text-[14px] text-[color:var(--text-primary)]">{row.trial}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="mt-[2px] shrink-0 w-[92px] text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">
                      Lapsed sub.
                    </span>
                    <span className="text-[14px] text-[color:var(--text-primary)]">{row.sub}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Three branches, all of them in <code className="text-[color:var(--text-primary)]">paywallCopy.ts</code>. The mark, the badge,
            the banner, the modal, the plan card and every gated control read the state and treat the two identically —{' '}
            <code className="text-[color:var(--text-primary)]">markFor</code>, <code className="text-[color:var(--text-primary)]">isEntitled</code> and{' '}
            <code className="text-[color:var(--text-primary)]">offersTrial</code> each return one answer for both. That is the whole cost
            of the fifth state.
          </p>
        </div>

        <div className="w-[480px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">Why one visual</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            No tenant is ever in both states, so the two are never compared by anyone but us. A second visual would
            buy nothing a tenant could perceive and cost a second set of specimens, a second set of QA states and a
            second chance to drift. Settled 3 Dec: one expired visual, two copy variants.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">Neither is offered a trial — for different reasons</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            A lapsed trial is refused because the trial was taken. A lapsed subscription is refused because the tenant
            has already bought — and a buyer who skipped the trial still has an unused one. So{' '}
            <span className="text-[color:var(--text-primary)] font-semibold">the expired modal says nothing about trials at all.</span>{' '}
            &ldquo;One trial per account&rdquo; is true in the offer and would be false here, and no copy should have
            to guess which tenant is reading it.
          </p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[#9f0712] font-semibold">The second of those is an assumption, not a decision.</span>{' '}
            §2 settles one trial per account, which refuses the lapsed trial. Refusing a first trial to someone who
            paid instead of trialling is a commercial policy nobody has stated. The design takes the strict reading —{' '}
            <code className="text-[color:var(--text-primary)]">offersTrial</code> is false for both — and the question is with Yasin.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">Where the sameness strains</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[#9f0712] font-semibold">Share links after expiry</span> is still open, and it lands
            harder here: a subscriber may have been sending links for a year, a trialist for ninety days at most.
            Export Management thins the same way — every file keeps its own 30 days, so a long subscription&rsquo;s
            history empties over the month after, while a trial&rsquo;s was short to begin with. Neither changes the
            screen; both change how much is behind the reassurance on it.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// Analytics as it actually ships: real top bar, real rail, real page header,
// real charts. Everything else in this deck is a specimen on a white sheet,
// which is the wrong surface for the two questions this page answers — how wide
// the banner is, and what a badge on every widget looks like at once.

// The free state's one hard question, with the numbers measured off the frame
// before this one rather than guessed at.
function FreeDensity() {
  const row = (entry: string, page: string, count: string, last = false) => (
    <div className={`grid grid-cols-[240px_200px_1fr] gap-4 px-4 py-2.5 ${last ? '' : 'border-b border-[color:var(--border-default)]'}`}>
      <p className="text-[14px] text-[color:var(--text-primary)]">{entry}</p>
      <p className="text-[14px] text-[color:var(--text-tertiary)]">{page}</p>
      <p className="text-[14px] text-[color:var(--text-primary)] tabular-nums">{count}</p>
    </div>
  );

  return (
    <Sheet
      title="Free — a badge on every widget, and why it stays quiet"
      note="The resting state, and the one the whole commercial layer is built for. A free tenant sees no banner and no page-level notice; the badges on the controls are the entire telling, and clicking any one of them is the entire mechanism. How many there are is not a number the design gets to pick."
    >
      <div className="flex gap-10">
        <div className="w-[720px] shrink-0">
          <div className="rounded-xl border border-[color:var(--border-default)] overflow-hidden">
            <div className="grid grid-cols-[240px_200px_1fr] gap-4 bg-[color:var(--surface-table-header)] border-b border-[color:var(--border-default)] px-4 py-2">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Paid entry</p>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Page</p>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">Badges on it</p>
            </div>
            {row('Widget export', 'Analytics · every widget', 'one each')}
            {row('Export', 'Analytics · actions row', '1')}
            {row('Share', 'Analytics · actions row', '1')}
            {row('Export orders', 'Order Management', '1')}
            {row('Export benefit activity', 'Benefit detail', '1', true)}
          </div>

          <div className="mt-3 flex gap-8">
            <div>
              <p className="font-bold text-[24px] text-[color:var(--text-primary)] tabular-nums">1 : 1</p>
              <p className="text-[12px] text-[color:var(--text-tertiary)]">badge per widget</p>
            </div>
            <div>
              <p className="font-bold text-[24px] text-[color:var(--text-primary)] tabular-nums">34×18</p>
              <p className="text-[12px] text-[color:var(--text-tertiary)]">each, in px</p>
            </div>
            <div>
              <p className="font-bold text-[24px] text-[color:var(--text-primary)] tabular-nums">0.57%</p>
              <p className="text-[12px] text-[color:var(--text-tertiary)]">of a twelve-widget page</p>
            </div>
          </div>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">The count is not the design&rsquo;s to choose.</span> Every
            widget exports — card, chart and table alike — so every widget carries a mark, and a dashboard holds as
            many as its owner put on it: twelve on the system Overview, whatever was dragged onto a custom one. There
            is no number to design for, only a ratio — which is the argument for a quiet badge, and it gets stronger as
            the dashboard grows. A mark that repeats without bound has to stay readable at any density. Repeated
            callouts stop being read and measurably slow down scanning a list.
          </p>

          <p className="mt-3 font-bold text-[14px] text-[color:var(--text-primary)]">Each control carries its own mark</p>
          <div className="mt-2 flex items-start gap-10">
            <div>
              <div className="flex items-center">
                <ActionIconRow state="free" />
              </div>
              <p className="mt-1.5 max-w-[280px] text-[12px] text-[color:var(--text-disabled)] leading-relaxed">
                Free tenant. Share and Export are paid and wear the crown; Edit and Delete are free and wear nothing.
              </p>
            </div>
            <div>
              <div className="flex items-center">
                <ActionIconRow state="trial-expired" />
              </div>
              <p className="mt-1.5 max-w-[280px] text-[12px] text-[color:var(--text-disabled)] leading-relaxed">
                Expired tenant · the same row, the same marks. Two of the four are paid, which is why a single mark
                on one shared control would have been a lie.
              </p>
            </div>
          </div>

          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">Export Management carries no mark at all.</span> Decision 1
            made it free, so a free tenant lands on the product&rsquo;s own &ldquo;No export tasks yet&rdquo; empty
            state rather than §5.4&rsquo;s locked page, which went with that decision.
          </p>
        </div>

        <div className="w-[520px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">Share and Export are drawn where they are built</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            §5.1 puts both in the &ldquo;Analytics page header&rdquo;. The product puts them in the actions row below
            the tab strip, following its own rule — anything acting on one dashboard sits below the strip, because
            above the tabs nothing is specific to the open one. §5.1 reads as though it was written before dashboards
            became tabs. <span className="text-[color:var(--text-primary)] font-semibold">Four icon buttons past a divider
            (Yasin, 10 Dec);</span> §5.1&rsquo;s wording needs updating either way.
          </p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Two marks are therefore behind a click — but a free tenant still sees the page is gated without opening
            anything, because every widget on it carries one.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">Why not one badge in the page header</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            §4.1 forbids it outright — &ldquo;if a page contains five paid actions, each action carries its own badge
            and the page header carries none&rdquo; — and the reason holds on its own: a tenant should know which
            control costs money <span className="text-[color:var(--text-primary)]">before</span> clicking it.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">No banner for a free tenant</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The banner belongs to a tenant with a clock running or one that has stopped. A free tenant has neither and{' '}
            <code className="text-[color:var(--text-primary)]">TrialBanner</code> returns null for them. A mark on every widget is
            already a clearer statement than a strip saying the same thing in a sentence.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">One click is the whole mechanism</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Any badge, any page: the control is live, the click opens the paywall, the trial starts and{' '}
            <span className="text-[color:var(--text-primary)]">the action they were trying to take runs by itself.</span> Every mark on
            every page comes off at the same moment. That is why there is no &ldquo;Start free trial&rdquo; button in
            Settings — started from there, a trial begins with nothing happening.
          </p>

          <p className="mt-4 font-bold text-[16px] text-[color:var(--text-primary)]">Settled: both levels are gated</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">The dashboard is gated as a whole, and every widget on it is
            gated as well (Yana, 16 Dec)</span> — not one in place of the other. §5.1 makes the ratio a consequence
            rather than a choice: &ldquo;any card that exposes a download icon is a paid entry&rdquo;, and the product
            puts the icon on every widget. §4.1 keeps each action carrying its own mark, so gating the dashboard once
            does not take the marks off the widgets inside it.
          </p>
        </div>
      </div>
    </Sheet>
  );
}


// Exploration, 8 Dec — not the product. The ⋮ menu opened out into the row:
// a divider matching the tab strip's, then the four actions the menu holds, as
// icon buttons in the menu's own glyphs. Share and Export carry the mark they
// carry inside the menu, which on a free tenant is two PRO badges standing in
// the row.
function ActionIconRow({ state }: { state: PaidState }) {
  const mark = markFor(state);

  const btn = (icon: ReactNode, label: string, danger = false) => (
    <span
      title={label}
      aria-label={label}
      className={`${CONTROL_BASE} w-9 h-9 flex items-center justify-center rounded-lg ${
        danger ? 'text-[#c10007]' : 'text-[color:var(--text-secondary)]'
      }`}
    >
      {icon}
    </span>
  );

  // Pajamas says to keep badges out of buttons, and with a labelled button that
  // is right. An icon-only button has no label for a badge to sit beside, and
  // a pill in the row doubles the control's width, so the corner is where it
  // goes — overlapping the border rather than displacing anything.
  const paid = (icon: ReactNode, label: string) => (
    <span className="relative inline-flex shrink-0">
      {btn(icon, label)}
      {mark !== 'none' && <PaidCornerMark />}
    </span>
  );

  return (
    <>
      {/* The tab strip's divider, same 1px and same 16px height. */}
      <span aria-hidden className="shrink-0 self-center mx-1 h-4 w-px bg-[#e2e8f0]" />
      {paid(<ShareNetwork size={16} />, 'Share')}
      {paid(<ExportIcon size={16} />, 'Export')}
      {btn(<PencilSimple size={16} />, 'Edit dashboard')}
      {btn(<Trash size={16} />, 'Delete dashboard', true)}
    </>
  );
}

// Analytics as the product is actually built: the page header carries the title
// alone, the dashboards are tabs, and everything that acts on the open tab —
// the grain, the range, Share and Export — sits in the row below the strip.
//
// §5.1 puts Share and Export in the "Analytics page header". The product puts
// them in the row under the tab strip, following the rule that anything acting
// on one dashboard sits below the strip and never above it. Four icon buttons
// past a divider, settled by Yasin 10 Dec.
function AnalyticsShell({
  state,
  customTab,
  banner,
}: {
  state: PaidState;
  /** Opens a custom dashboard's tab instead of the first system one. */
  customTab?: string;
  /** Replaces the product's banner, for a frame showing a different strip. */
  banner?: ReactNode;
}) {
  // Every widget carries its own export, so every widget carries its own mark —
  // a KPI card, a chart and a table alike. §5.1 says "any card that exposes a
  // download icon is a paid entry" and the product exposes one on all of them.
  const widget = (title: string, body: ReactNode, className = '') => (
    <div className={`rounded-xl border border-[color:var(--border-default)] bg-white px-5 py-3.5 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] text-[color:var(--text-tertiary)]">{title}</p>
        {/* During a trial every paid control behaves as bought and carries no
            mark, which is exactly why the banner has to hold the fact alone.
            Free and expired put a mark on every one of these. */}
        <MetricExport state={state} />
      </div>
      {body}
    </div>
  );

  const kpi = (label: string, value: string) =>
    widget(label, <p className="mt-1 font-bold text-[24px] text-[color:var(--text-primary)] tabular-nums">{value}</p>);

  const KPIS: [string, string][] = [
    ['Eligible Members', '12.4K'],
    ['Active Members', '8.9K'],
    ['Engagement Rate', '71.6%'],
  ];

  const TABS = ['Overview', 'User Engagement', 'Program Performance', 'Financial', 'Supply'];

  return (
    <DocFrame>
      <div className="flex flex-col overflow-hidden bg-[color:var(--surface-page)]" style={{ width: 1440, height: 900 }}>
        <TopBar />
        {banner ?? <TrialBanner state={state} daysLeft={67} date="14 January" />}
        <div className="flex flex-1 overflow-hidden">
          <IconNav activeView="analytics" onNavigate={() => {}} />
          <main className="flex-1 flex flex-col overflow-hidden">
            {/* The real PageHeader: no surface of its own, no bottom border,
                and the title alone — above the tabs is page scope. */}
            <PageHeader title="Analytics" description="Your personalized overview and insights" />

            <div className="px-6 shrink-0">
              <div className="flex items-stretch border-b border-[color:var(--border-default)]">
                <div className="flex min-w-0 justify-start gap-0 -mb-px">
                  {TABS.map((tab, i) => (
                    <span
                      key={tab}
                      className={`flex-none px-4 py-2.5 text-[14px] border-b-2 ${
                        i === 0 && !customTab
                          ? 'border-b-[#0a2333] text-[color:var(--text-primary)] font-semibold'
                          : 'border-b-transparent text-[color:var(--text-tertiary)]'
                      }`}
                    >
                      {tab}
                    </span>
                  ))}
                  <span aria-hidden className="shrink-0 self-center mx-2 h-4 w-px bg-[#e2e8f0]" />
                  {customTab && (
                    <span className="flex-none px-4 py-2.5 text-[14px] border-b-2 border-b-[#0a2333] text-[color:var(--text-primary)] font-semibold">
                      {customTab}
                    </span>
                  )}
                </div>
                {/* No badge: creating a custom dashboard is free (Yana,
                    16 Dec), so the + carries no mark. */}
                <span className="shrink-0 self-center w-9 h-9 flex items-center justify-center rounded-md">
                  <Plus size={16} className="text-[color:var(--text-secondary)]" />
                </span>
              </div>
            </div>

            {/* The open tab's dashboard: its name, and everything that acts on
                it — the grain and the range included, since each tab filters on
                its own. */}
            <div className="px-6 pt-4 shrink-0 flex items-center justify-between gap-4">
              <h2 className="font-bold text-[16px] text-[color:var(--text-primary)] truncate">{customTab ?? 'Overview'}</h2>
              <div className="flex items-center gap-2 shrink-0">
                <GrainToggle />
                <DashboardDateRange />
                <ActionIconRow state={state} />
              </div>
            </div>

            {/* The Overview tab holds twelve widgets — six KPIs, five charts
                and a table — and the page scrolls to reach them all. Six are
                drawn here, one row of each shape, which is what the frame is
                for: the mark lands the same way on a KPI card, a chart and a
                table. The count is the dashboard's business, not the mark's. */}
            <div className="flex-1 overflow-hidden px-6 pt-4 pb-6">
              <div className="grid grid-cols-3 gap-4">
                {KPIS.map(([label, value]) => (
                  <div key={label}>{kpi(label, value)}</div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  {widget(
                    'Order Breakdown',
                    // No height on the wrapper: both charts set their own on a
                    // ResponsiveContainer, so a shorter box would not shrink
                    // them, only let them spill over the card onto the table.
                    <div className="mt-2">
                      <OrderBreakdownChart />
                    </div>,
                  )}
                </div>
                {widget(
                  'Channel Distribution',
                  <div className="mt-2">
                    <ChannelDistributionChart />
                  </div>,
                )}
              </div>
              <div className="mt-4">
                {widget(
                  'Monthly Activity Summary',
                  <table className="mt-2 w-full">
                    <thead>
                      <tr>
                        {['Date', 'New members', 'Active members', 'Total members', 'Total orders', 'Entitlement'].map(
                          h => (
                            <th
                              key={h}
                              className={`${TABLE_HEADER} text-left pb-1`}
                            >
                              {h}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['7 Nov', '167', '9,142', '11,600', '192', '138'],
                      ].map(r => (
                        <tr key={r[0]} className="border-t border-[color:var(--border-default)]">
                          {r.map((cell, i) => (
                            <td key={i} className="py-1.5 text-[14px] text-[color:var(--text-primary)] tabular-nums">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>,
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </DocFrame>
  );
}

function BannerSpec() {
  // Full-bleed, square, edge to edge. The banner spans the window and butts
  // against the top bar, so it has no corners to round and no side borders —
  // a boxed specimen would show a card that does not exist.
  const strip = (label: string, note: string, banner: ReactNode) => (
    <div>
      <div className="flex items-baseline gap-2 px-10">
        <p className="font-bold text-[14px] text-[color:var(--text-primary)]">{label}</p>
        <p className="text-[12px] text-[color:var(--text-disabled)]">{note}</p>
      </div>
      <div className="mt-1 border-t border-[color:var(--border-default)]">{banner}</div>
    </div>
  );

  return (
    <Sheet
      title="The trial banner"
      note="One banner, present for the whole trial — §6.2's 30/7/1-day milestones went with the reminder emails. It belongs to the tenant, not to a page, so it spans the window under the top bar and above the rail. It carries no colour of its own: the mark on the left is the same one the gated controls wear."
    >
      <div className="-mx-10 space-y-2.5">
        {strip('Trial, running', 'dismissible', <TrialBanner state="trial" daysLeft={67} date="14 January" />)}
        {strip(
          'Trial, final day',
          'not dismissible — and back if it was dismissed earlier',
          <TrialBanner state="trial" daysLeft={1} date="14 January" />,
        )}
        {strip(
          'Trial ended',
          'dismissible, does not return — the marks on the controls take over',
          <TrialBanner state="trial-expired" date="14 January" />,
        )}
        {strip(
          'Subscription ended',
          'same shape, one noun apart',
          <TrialBanner state="subscription-expired" date="14 January" />,
        )}
        <p className="px-10 text-[12px] text-[color:var(--text-disabled)]">
          Free and subscribed render nothing: a free tenant is told by the badges on the controls, a subscriber has
          nothing to be told.
        </p>
      </div>

      <div className="mt-3 flex gap-10">
        <div className="w-[660px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">No corners, no side borders</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            It butts against the top bar and runs to both window edges, so it has nothing to round; its only border
            is along the bottom. Full width also makes it a fact about the account, not about Analytics.
          </p>

          <p className="mt-5 font-bold text-[16px] text-[color:var(--text-primary)]">It shares the slot with the test-mode banner</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">TestModeBanner</span> already sits there, filled amber, so
            this one stays white: filled means &ldquo;not real&rdquo;, quiet means &ldquo;how your account
            stands&rdquo;. In test mode they stack — about 100px, worth a look before it ships.
          </p>

          <p className="mt-5 font-bold text-[16px] text-[color:var(--text-primary)]">The dismiss rule is one rule</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            &ldquo;Returns once, one day before the end, and is not dismissible then&rdquo; needs no second flag and
            nothing to reset: the final day cannot be dismissed, so an earlier dismissal stops applying. An extended
            trial gets the dismissible banner again — what anyone would expect, and what a{' '}
            <span className="text-[color:var(--text-primary)] font-semibold">hasReturned</span> flag would have got wrong.
          </p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The end is marked by taking the dismiss away, not by turning the strip red: §4.2 refuses to let a paid
            state look like a fault, here as much as on a button.
          </p>
        </div>

        <div className="w-[660px]">

          <p className="mt-5 font-bold text-[16px] text-[color:var(--text-primary)]">The expired strip has no words of its own</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Exactly what the paywall modal&rsquo;s first line says: the fact and its date in the page&rsquo;s text
            colour, the consequence in the supporting one. Two accounts of one change are two chances to disagree —
            and one pair of sentences for Yasin to approve, not two.
          </p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">One route, though the modal now has two.</span> §6.2 is
            explicit: every reminder carries one, the Account Manager. The modal earns a second button by opening on a
            click that wanted a file; the banner interrupts nobody.
          </p>

          <p className="mt-5 font-bold text-[16px] text-[color:var(--text-primary)]">A subscriber gets no banner at all</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">TrialBanner</span> returns nothing for a subscribed
            tenant, so the four strips above are the whole component. A trial warns for 90 days and a paid
            subscription for none — the tenant with money at stake is told last, on the day it stops. Exploration
            draws the gap as <span className="text-[color:var(--text-primary)] font-semibold">The banner, extended to a lapsing
            subscription</span>: one more state, 30 days out, strip, mark and action unchanged. Not here, because it
            is not approved — this frame is the product as built.
          </p>
        </div>
      </div>
    </Sheet>
  );
}
const AM = { name: 'Daniel Okafor', email: 'daniel.okafor@dragonpass.com' };

// The Plan page in place, as of 8 Dec: its own row in the Settings list, under
// General Settings. Drawn on a trial — the only state that fills all three rows
// — and with the banner above it, so the two places a countdown appears are on
// one frame. The prototype's plan switcher is scaffolding and is not product;
// it is left off here.
function PlanPage() {
  return (
    <DocFrame>
      <div className="flex flex-col overflow-hidden bg-[color:var(--surface-page)]" style={{ width: 1440, height: 900 }}>
        <TopBar />
        <TrialBanner state="trial" daysLeft={67} date="14 January" />
        <div className="flex flex-1 overflow-hidden">
          <IconNav activeView="settings:plan" onNavigate={() => {}} />
          <main className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-auto px-6">
              <div className="py-6">
                {/* The page names itself, so the card carries no heading of its
                    own — PlanCard, not PlanBlock. */}
                <h2 className="font-bold text-[24px] text-[color:var(--text-primary)]">Plan</h2>
                <p className="text-[14px] text-[color:var(--text-tertiary)] mb-4">
                  Your plan is set by your account manager. Changes are made offline.
                </p>
                <PlanCard
                  state="trial"
                  daysLeft={67}
                  date="14 January"
                  startedOn="16 October"
                  accountManager={AM}
                />
              </div>
            </div>
          </main>
        </div>
      </div>
    </DocFrame>
  );
}

function PlanSpec() {
  const state = (label: string, note: string, st: PaidState, daysLeft?: number) => (
    <div>
      <div className="flex items-baseline gap-2">
        <p className="font-bold text-[14px] text-[color:var(--text-primary)]">{label}</p>
        <p className="text-[12px] text-[color:var(--text-disabled)]">{note}</p>
      </div>
      <div className="mt-1.5">
        <PlanCard
          state={st}
          daysLeft={daysLeft}
          date="14 January"
          startedOn="16 October"
          accountManager={AM}
        />
      </div>
    </div>
  );

  return (
    <Sheet
      title="Settings → Plan"
      note="Decision 12 puts plan and trial information in one place and nowhere else — a page of its own in the Settings list, as of 8 Dec. Every state uses the same three rows; the heading above the card is constant, so it is drawn once."
    >
      <div className="flex gap-8">
        <div className="w-[660px] space-y-3">
          <PlanBlock state="trial" daysLeft={67} date="14 January" startedOn="16 October" accountManager={AM} />
          {state('Free', 'never trialled', 'free')}

          <div className="pt-1">
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Three badges and no more. Both lapsed states wear{' '}
              <span className="text-[color:var(--text-primary)] font-semibold">Free</span>, because that is what the tenant is on once a
              trial or a subscription ends — the row below says which one ended and when. Nobody is shown a broken
              PRO, and the end date appears once rather than twice.
            </p>
            <p className="mt-2.5 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              A free tenant who has never trialled has no period row at all, and the subscriber is the only state with
              no action: the upgrade CTA is the way out of a gated state and they are not in one.
            </p>
          </div>
        </div>

        <div className="w-[660px] space-y-3">
          {state('Trial expired', 'back on Free', 'trial-expired')}
          {state('PRO', 'paid, current', 'subscribed')}
          {state('Subscription expired', 'back on Free', 'subscription-expired')}
        </div>
      </div>
    </Sheet>
  );
}

function PlanRationale() {
  return (
    <Sheet
      title="Settings → Plan — what changed from §6.3"
      note="The status model the tenant is shown, after decision 8 removed two of its rows and the plan row became a badge."
    >
      <div className="flex gap-10">
        <div className="w-[620px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">The plan row is a badge</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            §6.3&rsquo;s &ldquo;Shown as&rdquo; column is a set of sentences — &ldquo;Trial · ends on 14
            January&rdquo;, &ldquo;Free · trial ended on 14 January&rdquo; — each carrying a plan and a date together.
            The plan row carries a <span className="text-[color:var(--text-primary)] font-semibold">badge</span> instead, and the date
            moved to its own row. Status now reads the way every other status in the product reads, and the end date
            stopped appearing in two rows at once.
          </p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The period line names the thing on the left and dates it on the right, so neither half repeats the other:
            Trial period — 16 October – 14 January; Trial — Ended on 14 January; Subscription — Expires on 14 January.
            All four are drafted and need approval with the rest of the copy.
          </p>

          <p className="mt-6 font-bold text-[16px] text-[color:var(--text-primary)]">Two §6.3 rows are gone</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">Requested</span> went with the request flow (decision 8);
            nothing is submitted through the interface, so there is no status to show.{' '}
            <span className="text-[color:var(--text-primary)] font-semibold">Trial ending</span> is backend-side and was never a state
            the tenant is shown — the countdown lives in the badge and the banner instead.
          </p>
        </div>

        <div className="w-[620px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">One button never appears</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            There is no <span className="text-[color:var(--text-primary)] font-semibold">Start free trial</span> button here, however
            natural it looks on a plan page. §6.3 starts a trial &ldquo;from any paid entry&rdquo;, and that is the
            point of the paywall: the action you were trying to take runs the moment the trial begins. Started from
            Settings, a trial begins with nothing happening, and the tenant has spent their one trial to watch a date
            change.
          </p>

          <p className="mt-6 font-bold text-[16px] text-[color:var(--text-primary)]">And one thing is never said</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Nothing here mentions that a trial can be extended. Extensions are real — an account manager can have the
            enablement team add days — but they stay offline by Yasin&rsquo;s decision, so the block names the account
            manager and says no more than that.
          </p>

          <p className="mt-6 font-bold text-[16px] text-[color:var(--text-primary)]">It is not a form</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Every other page in the Settings list is full of editable boxed fields; everything here is a fact the
            tenant cannot edit, so the values are plain text on the same 200px label column. Boxing them as read-only
            fields would have made a settings page look half-disabled, when nothing here was ever editable.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

function ModalChrome({
  label,
  children,
  title,
  alert = false,
  mark = null,
  width = 440,
  subtitle,
}: {
  label: string;
  title: string;
  children: ReactNode;
  alert?: boolean;
  /** The PRO badge, on the variants that say PRO is needed. */
  mark?: ReactNode;
  width?: number;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col">
      <p className="mb-2 text-[12px] text-[color:var(--text-disabled)] uppercase tracking-wider font-semibold">{label}</p>
      <div style={{ width }} className="rounded-xl border border-[color:var(--border-default)] bg-white shadow-lg overflow-hidden">
        <div className="relative px-6 pt-6">
          <h2 className="font-bold text-[20px] text-[color:var(--text-primary)] pr-8 flex items-center gap-2">
            {alert && <WarningCircle size={18} className="shrink-0 text-[#9f0712]" />}
            {title}
            {mark}
          </h2>
          <span className="absolute top-4 right-4 w-6 h-6 flex items-center justify-center rounded-md text-[color:var(--text-tertiary)]">
            <X size={16} />
          </span>
          {subtitle && <p className="mt-1 text-[14px] text-[color:var(--text-secondary)] pr-8">{subtitle}</p>}
        </div>
        <div className="px-6 pb-6 pt-3">{children}</div>
      </div>
    </div>
  );
}

const OFFER: PaywallProps = {
  entry: 'metric',
  state: 'free',
  trialDays: 90,
  trialStart: '4 Dec 2026',
  trialEnd: '4 Mar 2027',
};

function PaywallOffer() {
  return (
    <Sheet
      title="The paywall — the offer"
      note="One modal for every blocked click, because §4.2 requires the click to return the tenant to the screen they were on. One primary trial action, one secondary contact action, no price and no plan matrix. The scope list follows the call, not §6.1: Export Management is absent because it is free now."
    >
      <div className="flex gap-12">
        <ModalChrome label="Free tenant · trial available" mark={<PaidMark className="ml-0.5 shrink-0" />} title={paywallTitle(OFFER)}>
          <PaywallBody {...OFFER} />
        </ModalChrome>
        <div className="max-w-[560px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">The title names the action, verbatim</p>
          <div className="mt-3 space-y-2">
            {(Object.keys(TITLES) as (keyof typeof TITLES)[]).map(k => (
              <div key={k} className="flex items-baseline gap-3">
                <code className="text-[12px] text-[color:var(--text-tertiary)] w-[150px] shrink-0">modal.title.{k}</code>
                <span className="text-[14px] text-[color:var(--text-primary)]">{TITLES[k]}</span>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Three are §9 as approved. <span className="text-[color:var(--text-primary)] font-semibold">Export benefit activity</span> is
            drafted — §5.1&rsquo;s inventory never listed that entry — and{' '}
            <span className="text-[color:var(--text-primary)] font-semibold">Export this metric</span> departs from §9 under the rule
            below.
          </p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">Export when it creates a task, Download when the file goes
            straight to the browser.</span> So §9&rsquo;s <span className="text-[color:var(--text-primary)]">Download this metric</span>{' '}
            becomes <span className="text-[color:var(--text-primary)]">Export this metric</span>. Share keeps its own verb — nothing is
            produced. Benefit activation&rsquo;s Download Template is untouched, because that file really does go
            straight to the browser.
          </p>
          <p className="mt-5 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[#9f0712] font-semibold">§9&rsquo;s modal.dates is not used.</span> It said files
            exported during the trial must be downloaded before the end date; decision 5 reversed that, so the closing
            line now says what survives instead.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

function PaywallProgress() {
  return (
    <Sheet
      title="The paywall — confirming and failure"
      note="§6.4. The confirmation writes the entitlement in the same request, so the modal waits rather than closing. On failure the service rolls back completely and no trial is consumed — the copy says so, because one trial per tenant makes a failed attempt look expensive."
    >
      <div className="flex gap-12">
        <ModalChrome label="Step 2 · confirming" mark={<PaidMark className="ml-0.5 shrink-0" />} title={paywallTitle(OFFER)}>
          <PaywallBody {...OFFER} phase="confirming" />
        </ModalChrome>
        <ModalChrome label="Step 5 · failed" alert title={paywallTitle({ ...OFFER, phase: 'failed' })}>
          <PaywallBody {...OFFER} phase="failed" />
        </ModalChrome>
      </div>
      <p className="mt-6 max-w-[900px] text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
        Retry is the only button, per §6.4 step 5 — but the dialog&rsquo;s X stays, so this is not a close-trap. The
        spinner sits on the primary button rather than over the modal, so the tenant can still read what they are
        agreeing to while it runs.
      </p>
    </Sheet>
  );
}

function PaywallExpired() {
  const noop = () => {};
  const trial: PaywallProps = {
    entry: 'order',
    state: 'trial-expired',
    endedOn: '18 Feb 2027',
    onOpenExports: noop,
  };
  const sub: PaywallProps = { ...trial, state: 'subscription-expired' };
  return (
    <Sheet
      title="The paywall — expired, two causes, one layout"
      note="A lapsed trial and a lapsed subscription are one screen and two sets of words. Neither offers a second trial — one per tenant, already taken. The body is not the offer's: an offer argues for something never had, this accounts for something just lost, and after decision 5 that account is mostly good news."
    >
      <div className="flex gap-10">
        <ModalChrome
          label="Trial expired"
          title={paywallTitle(trial)}
          mark={<PaidMark className="ml-0.5 shrink-0" />}
        >
          <PaywallBody {...trial} />
        </ModalChrome>
        <ModalChrome
          label="Subscription expired"
          title={paywallTitle(sub)}
          mark={<PaidMark className="ml-0.5 shrink-0" />}
        >
          <PaywallBody {...sub} />
        </ModalChrome>
        <div className="w-[320px] shrink-0">
          <p className="font-bold text-[14px] text-[color:var(--text-primary)]">Eight lines, four of them ticks</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The offer&rsquo;s scope list cannot be reused. There every line ticks and reads as{' '}
            <span className="text-[color:var(--text-primary)]">what you would get</span>; here the same list would read as{' '}
            <span className="text-[color:var(--text-primary)]">what you have</span> while naming two things that just stopped.
          </p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Usage alerts and seats made the halves even, so the order carries what the proportion used to: Still
            yours is read first, and four things survive — the alert setup and the team among them. Four actions
            stopped; no data and nobody. The Needs PRO half is muted, never struck or red — §4.2 governs the modal
            too.
          </p>
          <p className="mt-4 font-bold text-[14px] text-[color:var(--text-primary)]">The second button</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The click that opens this was usually someone after a file, and after decision 5 that file is often
            already in Export Management, free. One button saying{' '}
            <span className="text-[color:var(--text-primary)]">talk to a human</span> sends them away from the page that answers
            them.
          </p>
          <p className="mt-4 font-bold text-[14px] text-[color:var(--text-primary)]">A tick is what you keep, a crown is what is paid</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Where a list is all one thing — the offer&rsquo;s three lines are all PRO — every row ticks, since a
            crown on each marks nothing the heading has not said. Where it is mixed, the mark divides: a crown on what
            needs PRO, a tick on what is kept. The pre-expiry popup splits Stops and Stays the same way.
          </p>

          <p className="mt-4 font-bold text-[14px] text-[color:var(--text-primary)]">The badge goes where the modal says PRO is needed</p>
          <p className="mt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The mark that sat on the control, carried into the modal it opened, after the title. Every paywall
            variant wears it — offer, confirming step, both expired bodies, the seat paywall. The failure does not: it
            is about a trial that did not start. The pre-expiry popup wears neither (Yana, 11 Dec): its lists
            already carry the crowns.
          </p>
        </div>
      </div>
      <p className="mt-5 max-w-[1240px] text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
        <span className="text-[#9f0712] font-semibold">Drafted whole, awaiting Yasin.</span> §9&rsquo;s{' '}
        <code className="text-[color:var(--text-primary)]">locked.body.expired</code> is written for a lapsed trial only and says
        exported files stop downloading and are then deleted — decision 5 reversed that and decision 1 made Export
        Management free, so the one approved sentence is false twice over. A lapsed subscription was never written.
        Neither mentions that an account manager can extend a trial: extensions exist, the interface never says so.
      </p>
    </Sheet>
  );
}


// The deck draws the modal; `preview` keeps its two actions inert here.
const SHARE_DASHBOARD = { id: 'sys-overview', name: 'Overview' } as Dashboard;

function ShareModal() {
  return (
    <Sheet
      title="Share — what an entitled tenant gets"
      note="The paywall is what a Free or lapsed tenant meets on the Share row. This is the other side of the same click: on trial or subscribed, the row opens this. §5.1 names the entry and stops there, so everything below the title is ours to decide."
    >
      <div className="flex gap-12">
        {/* The fields read the dashboard's own date range, so they need the
            store the rest of the deck's live components use. */}
        <DocFrame>
          <ModalChrome
            label="Trial or subscribed · the Share row"
            title={shareTitle(SHARE_DASHBOARD.name)}
            subtitle={SHARE_SUBTITLE}
            width={480}
          >
            <ShareDashboardFields dashboard={SHARE_DASHBOARD} onClose={() => {}} preview />
          </ModalChrome>
        </DocFrame>

        <div className="max-w-[520px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">Three decisions, and the reason for each</p>

          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">The range is the modal&rsquo;s own.</span> It opens on
            whatever the dashboard is showing, and changing it here does not re-filter the page behind. The sharer and
            the reader are two audiences, and a link narrowed to a week for someone outside is no reason to narrow the
            screen the sharer is working on. Custom Range brings up From and To, exactly as the dashboard&rsquo;s own
            selector does.
          </p>

          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">Link expiration is the sharer&rsquo;s, not the
            plan&rsquo;s.</span> 7 days, 30 days or Never, defaulting to 30 — the same window decision 5 gives an
            exported file. It is a separate clock from the trial: a live link runs for the term it was given and
            then dies, the same as an exported file. Whether a lapsed subscription cuts it short before that is a
            configuration decision rather than a design one.
          </p>

          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">Copy sits beside the link, not in the footer.</span> It acts
            on the link; the footer acts on the modal. Copying leaves the modal open, so a second set of terms can be
            copied without reopening it, and the toast names the terms rather than the URL — a share link is the
            capability itself, and the toast outlives the modal that framed it.
          </p>

          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">Open shared link is the primary.</span> It is how the sharer
            checks what the other side will actually see before anyone else does, so it opens in a tab of its own and
            leaves this one where it was.
          </p>

          <p className="mt-5 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[#9f0712] font-semibold">The page that link opens is not designed yet.</span> A
            public, view-only snapshot — no rail, no nav, no account — is a screen of its own, and nothing in §5
            describes it. In the prototype the link lands back on the portal.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

const SNAPSHOT_RANGE: DateRange = { label: 'Last 7 Days', value: '7d' };

// Framed at 1440x900 like the other full-page shells: the page the link opens,
// not a drawing of it.
function SharedSnapshot({ expires }: { expires: string | null }) {
  return (
    <DocFrame>
      <div className="overflow-hidden" style={{ width: 1440, height: 900 }}>
        <SharedSnapshotView
          link={{ dashboardId: 'sys-overview', range: SNAPSHOT_RANGE, expires }}
        />
      </div>
    </DocFrame>
  );
}


// Both states of the list, at the width it really has in Settings — narrow
// enough here that the pinned columns are doing their job in the frame.
function ExportTable() {
  return (
    <Sheet
      title="Export Management — the list every export lands in"
      note="Settings → Export Management. Nine columns do not fit the panel, so the task name and the download pin themselves to the edges and the rest scrolls between them."
    >
      <div className="flex gap-8 items-start">
        <div className="w-[840px]">
          <p className="mb-2 text-[12px] text-[color:var(--text-disabled)] uppercase tracking-wider font-semibold">
            With tasks in it
          </p>
          <ExportsProvider>
            <ExportTasksPanel />
          </ExportsProvider>
        </div>

        <div className="w-[460px]">
          <p className="mb-2 text-[12px] text-[color:var(--text-disabled)] uppercase tracking-wider font-semibold">
            Nothing exported yet
          </p>
          <ExportsProvider initialTasks={[]}>
            <ExportTasksPanel />
          </ExportsProvider>
        </div>
      </div>

      <div className="mt-8 flex gap-12">
        <div className="max-w-[420px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">What a row has to answer</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Whether the file is ready, whether it is the data they meant
            (<span className="text-[color:var(--text-primary)] font-semibold">Export rows</span>), what kind of file it is
            (the extension, in the name) and how long they have to fetch it
            (<span className="text-[color:var(--text-primary)] font-semibold">Download expires</span>, seven days after it is
            built). Past that date the cell reads <span className="text-[color:var(--text-primary)] font-semibold">Expired</span> and
            the download is off — the column would be decoration if the button
            ignored it.
          </p>
        </div>

        <div className="max-w-[420px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">Why the name truncates in the middle</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Every task name ends in a timestamp and an extension, which is
            exactly what tells two exports of the same thing apart. An ordinary
            end-ellipsis would cut off both, so the head truncates and the tail
            is pinned: <span className="text-[color:var(--text-primary)] font-semibold">Order Management Export 202…502.csv</span>.
          </p>
        </div>

        <div className="max-w-[420px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">The empty state has no search</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            A field that can only ever return nothing is worse than no field, so
            the search and the pager go with the rows. What is left says where
            exports come from and how long they last, because a tenant meeting
            this page first has no other way to learn either.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// One modal serves every export entry, so the frame shows the real body with
// the title the entry hands it.
function ExportModal() {
  return (
    <Sheet
      title="Export — the two questions"
      note="Every export entry in the product opens this one modal: the dashboard ⋮ menu, a widget’s export, the trend modal, Orders, benefit activity and memberships. Only the title changes — it names what is being exported."
    >
      <div className="flex gap-12 items-start">
        <ModalChrome label="Any export entry" title="Export GMV" subtitle={EXPORT_SUBTITLE} width={440}>
          <ExportOptionsBody onCancel={() => {}} onConfirm={() => {}} />
        </ModalChrome>

        <div className="max-w-[460px] pt-7">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">Two questions, no more</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            A file type and a formatting choice are the only things the tenant
            can decide that change the file. Everything else about it — the rows,
            the period, the columns — is already decided by the thing they pressed
            Export on.
          </p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">Formatted is on by default</span>, because the common case is
            a person opening the file to read it. Unticked, dates and amounts come
            out raw, for a spreadsheet or a script to work on — so the helper line
            says what each choice actually produces rather than naming the setting
            twice.
          </p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">The subtitle sets the expectation</span>: this does not
            download anything. The file is prepared and appears in Export
            Management, which is what decision 6 says Export means.
          </p>
          <p className="mt-5 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">The modal sits behind the paid mark</span>, not in front of
            it. A Free tenant pressing Export meets the paywall; this is the next
            screen once they may export at all.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// The deck shows the tray on the dashboard it was started from, so the corner
// it sits in is the point rather than the card on its own.
function ExportTrayDemo() {
  const { request, requestExport, confirmExport } = useExports();
  useEffect(() => {
    requestExport({ title: 'Export GMV', taskLabel: 'GMV Metric' });
  }, [requestExport]);
  useEffect(() => {
    if (request) confirmExport({ format: 'csv', formatted: true });
  }, [request, confirmExport]);
  return <ExportReadyTray className="absolute bottom-6 right-6 z-40" />;
}

function ExportTray() {
  return (
    <Sheet
      title="Where an export ends up"
      note="Decision 6: Export creates a task, and the file is fetched from Export Management. A toast says that happened and takes the fact away with it four seconds later, so the result sits in the corner until it is dismissed — naming the file, and offering the one place it can be fetched from."
    >
      <div className="flex gap-12">
        <div className="relative w-[720px] h-[420px] rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] overflow-hidden">
          <p className="absolute top-4 left-5 text-[12px] text-[color:var(--text-disabled)] uppercase tracking-wider font-semibold">
            Any page · bottom right
          </p>
          <ExportsProvider>
            <ExportTrayDemo />
          </ExportsProvider>
        </div>

        <div className="max-w-[460px]">
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">Why not a toast</p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            An export is a file that outlives the sentence about it. A toast is
            gone before the task finishes, and it cannot carry the one thing the
            tenant needs next — the way to the file.
          </p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            It opens on <span className="text-[color:var(--text-primary)] font-semibold">Preparing your export</span> and finishes in
            place, because the task really is prepared server-side (§5.6). Nobody
            has to watch it: the file is in Export Management either way, and the
            tray is dismissed with the ×.
          </p>
          <p className="mt-3 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[color:var(--text-primary)] font-semibold">The name is the one Export Management lists</span>, plus the
            extension the tenant chose — so the row they land on is recognisably
            the thing the tray told them about.
          </p>
          <p className="mt-5 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="text-[#9f0712] font-semibold">In the prototype it sits 52px higher</span>, because the Dev
            Docs launcher holds that corner. In the product the corner is free.
          </p>
        </div>
      </div>
    </Sheet>
  );
}
function IconStability() {
  return (
    <Sheet
      title="Icon buttons hold their place"
      note="An icon-only entry pins itself to a corner, and a badge beside it would move the button — a free tenant and a subscriber seeing the same card laid out differently. The crown goes inside the button instead, overlapping its own top-right, so the control's box and the icon's centre are identical in every state."
    >
      <div className="flex gap-12">
        <div>
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">The card icon, five states</p>
          <div className="relative mt-2.5 w-[340px] space-y-1.5">
            {/* the icon's centre: 16px card padding + half a 36px button */}
            <div className="absolute top-0 bottom-0 right-[34px] w-px border-l border-dashed border-[#9f0712] z-10" />
            {STATES.map(st => (
              <div key={st.value}>
                <p className="mb-1 text-[12px] text-[color:var(--text-disabled)] uppercase tracking-wider">{st.label}</p>
                <MiniCard state={st.value} />
              </div>
            ))}
          </div>
          <p className="mt-2.5 w-[340px] text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The guide runs through every icon centre: the crown appears and disappears on the button&rsquo;s own
            corner; the button does not move. Nothing is reserved for it, because it displaces nothing.
          </p>
        </div>

        <div>
          <p className="font-bold text-[16px] text-[color:var(--text-primary)]">A labelled control takes its badge in the flow</p>
          <div className="mt-3 w-[420px] space-y-3">
            {(['free', 'trial', 'trial-expired'] as PaidState[]).map(st => (
              <div key={st}>
                <p className="mb-1 text-[12px] text-[color:var(--text-disabled)] uppercase tracking-wider">{st}</p>
                <LabelledExport state={st} label="Export" />
              </div>
            ))}
          </div>
          <p className="mt-2.5 w-[420px] text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Orders&rsquo; Export button and a benefit&rsquo;s are labelled, so they need no reserved slot: §5.1 puts
            the badge after the label, and a button is allowed to be as wide as its contents. Nothing shares their
            line, so nothing moves when the badge arrives.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// ---- usage alerts, proposed 10 Dec. A proposal, not the product ----
//
// Today the card is an inline form: two thresholds, two toggles, a recipients
// field and a Save. Gating every control puts four to six marks on one small
// card, so the proposal moves the controls behind one button and leaves a
// single gated control.
//
// Saving was never the problem it was written up as. The card has one save
// model: toggles, thresholds and recipients are all local state and Save is the
// only commit (EntitlementDetailPage.tsx:581, :700). What the toggle does is
// toast "80% alert enabled" the moment it is clicked, announcing a save that
// has not happened. Rule 2 states the behaviour and takes the toast out.

type AlertsState = 'free' | 'trial' | 'subscribed' | 'expired';

function AlertsToggle({ on }: { on: boolean }) {
  return (
    <span
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full ${
        on ? 'bg-[#0a2333]' : 'bg-[#cad5e2]'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white ${on ? 'translate-x-4.5' : 'translate-x-0.5'}`}
      />
    </span>
  );
}

/** The T+1 caveat, drawn identically wherever it appears. */
function T1Note({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-[#fee685] bg-[#fffbeb] px-3 py-2">
      <WarningCircle size={14} className="mt-0.5 shrink-0 text-[#973c00]" />
      <p className="text-[12px] text-[#973c00] leading-relaxed">{children}</p>
    </div>
  );
}

function NumberBox({ value, disabled = false }: { value: string; disabled?: boolean }) {
  return (
    <span
      className={
        disabled
          ? 'inline-flex h-7 w-[52px] items-center justify-center rounded-md border border-[color:var(--border-default)] bg-[#f8fafc] text-[14px] text-[color:var(--text-disabled)]'
          : `${CONTROL_BASE} inline-flex h-7 w-[52px] items-center justify-center rounded-md text-[14px] text-[color:var(--text-primary)]`
      }
    >
      {value}
    </span>
  );
}

// ---- what is live, Yana 14 Dec, checked against UAT ----
//
// A threshold's input is live only while its own toggle is on. The recipients
// field follows the pair. Save follows *unsaved changes*, never the toggles:
// switching the last alert off is a change that has to be savable. Add follows
// the recipients input's own content.
//
// The live card does the first, third and fourth already; tying recipients to
// the pair is ours, and the one place the prototype departs from UAT.
//
// None of this is the disabling §4.2 forbids: that rule is about a control dead
// *because the tenant has not paid*. These are dead because there is nothing
// for them to act on yet, and a paying tenant with both alerts off sees exactly
// the same thing. They hold whichever container ships.

/** One threshold row. The input follows its own toggle. */
function ThresholdRow({ value, helper, on }: { value: string; helper: string; on: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-1.5 text-[14px] text-[color:var(--text-primary)]">
          Alert at <NumberBox value={value} disabled={!on} /> % usage
        </div>
        <div className="mt-0.5 text-[12px] text-[color:var(--text-tertiary)]">{helper}</div>
      </div>
      <AlertsToggle on={on} />
    </div>
  );
}

/** Recipients. Live only once an alert is on; the chips stay readable either way. */
function RecipientsField({ disabled, chips = [] }: { disabled: boolean; chips?: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <span className={`text-[14px] ${disabled ? 'text-[color:var(--text-disabled)]' : 'text-[color:var(--text-tertiary)]'}`}>Alert recipients</span>
      <div className="flex items-center gap-2">
        <span
          className={`h-9 flex-1 rounded-lg border px-3 text-[14px] leading-9 text-[color:var(--text-disabled)] ${
            disabled ? 'border-[color:var(--border-default)] bg-[#f8fafc]' : 'border-[color:var(--border-default)] bg-white'
          }`}
        >
          name@company.com
        </span>
        {/* Add follows the input's own content, not the toggles. Every card
            here draws an empty input, so it is dead in all of them — which is
            exactly how the live card looks beside a usable field. */}
        <span className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[color:var(--border-default)] bg-[#f8fafc] px-3 text-[14px] text-[color:var(--text-disabled)]">
          <Plus size={14} />
          Add
        </span>
      </div>
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {chips.map(r => (
            <span
              key={r}
              className="inline-flex h-7 items-center gap-1 rounded-full border border-[color:var(--border-default)] bg-[#f8fafc] pl-2.5 pr-1 text-[12px] text-[color:var(--text-primary)]"
            >
              {r}
              <span className="flex h-5 w-5 items-center justify-center rounded-full text-[color:var(--text-disabled)]">
                <X size={12} />
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Save. Live only once an alert is on — there is nothing to save before that. */
function AlertsSave({ disabled }: { disabled: boolean }) {
  return (
    <span
      className={`inline-flex h-9 items-center rounded-lg px-4 font-medium text-[14px] ${
        disabled
          ? 'border border-[color:var(--border-default)] bg-[#f8fafc] text-[color:var(--text-disabled)]'
          : 'bg-[#0a2333] text-white'
      }`}
    >
      Save
    </span>
  );
}

function ManageAlertsButton({ marked }: { marked: boolean }) {
  return (
    <button
      type="button"
      className={`${CONTROL_BASE} inline-flex items-center gap-2 h-9 px-3 rounded-lg text-[14px] text-[color:var(--text-secondary)]`}
    >
      Manage alerts
      {marked && <PaidMark />}
    </button>
  );
}

function SummaryRow({ label, value, muted }: { label: string; value: string; muted: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[color:var(--border-default)] py-2.5 last:border-b-0">
      <span className="text-[12px] text-[color:var(--text-tertiary)]">{label}</span>
      <span className={`text-[14px] ${muted ? 'text-[color:var(--text-disabled)]' : 'text-[color:var(--text-primary)]'}`}>{value}</span>
    </div>
  );
}

/** The proposed card: a read-only summary, with every control behind one button. */
function UsageAlertsCard({ state }: { state: AlertsState }) {
  const configured = state !== 'free';
  const stopped = state === 'expired';
  const marked = state === 'free' || state === 'expired';

  return (
    <div className="flex h-full w-[596px] flex-col">
      <h3 className="mb-3 font-bold text-[16px] text-[color:var(--text-primary)]">Usage alerts</h3>
      <div className="flex flex-1 flex-col rounded-xl border border-[color:var(--border-default)] bg-white p-5">
        {stopped && (
          <div className="mb-3 flex items-start gap-2 rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-3 py-2">
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Alerts stopped on 14 January. Your thresholds and recipients are kept.
            </p>
          </div>
        )}

        {configured ? (
          <div className="flex-1">
            <SummaryRow label="Alert at" value="80% and 90% of cap" muted={stopped} />
            <SummaryRow label="Recipients" value="ops@dragonpass.com and 2 more" muted={stopped} />
            {/* The T+1 lag is advice when you are setting a threshold and a
                fact when you are reading one, so the modal instructs and the
                card explains. It is suppressed where no alert is running:
                nothing arrives on free or after expiry, so a sentence about
                when one arrives would be untrue. */}
            {!stopped && (
              <div className="pt-3">
                <T1Note>
                  Usage is reported a day late (T+1), so an alert arrives the day after the threshold is crossed.
                </T1Note>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1">
            <p className="font-medium text-[14px] text-[color:var(--text-primary)]">No usage alerts set up</p>
            <p className="mt-1.5 max-w-[420px] text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Get an email before this benefit reaches its cap, while there is still time to top it up.
            </p>
          </div>
        )}

        <div className="flex justify-end pt-3">
          <ManageAlertsButton marked={marked} />
        </div>
      </div>
    </div>
  );
}

/** The card as it is today, for the comparison. */
function TodayAlertsCard() {
  const thresholdRow = (value: string, helper: string, on: boolean) => (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-1.5 text-[14px] text-[color:var(--text-primary)]">
          Alert at <NumberBox value={value} /> % usage
        </div>
        <div className="mt-0.5 text-[12px] text-[color:var(--text-tertiary)]">{helper}</div>
      </div>
      <AlertsToggle on={on} />
    </div>
  );

  return (
    <div className="w-[596px]">
      <h3 className="mb-3 font-bold text-[16px] text-[color:var(--text-primary)]">Usage alerts</h3>
      <div className="flex h-[408px] flex-col gap-4 rounded-xl border border-[color:var(--border-default)] bg-white p-5">
        {thresholdRow('80', 'Get notified before approaching your limit', true)}
        {thresholdRow('90', 'Final warning before hitting your cap', true)}

        <T1Note>Usage data is reported with a one-day delay (T+1).</T1Note>

        <div className="flex flex-1 flex-col gap-2">
          <span className="text-[14px] text-[color:var(--text-tertiary)]">Alert recipients</span>
          <div className="flex items-center gap-2">
            <span className="h-9 flex-1 rounded-lg border border-[color:var(--border-default)] bg-[#f8fafc] px-3 text-[14px] leading-9 text-[color:var(--text-disabled)]">
              name@company.com
            </span>
            <span className={`${CONTROL_BASE} inline-flex h-9 shrink-0 items-center gap-1 rounded-lg px-3 text-[14px] text-[color:var(--text-secondary)]`}>
              <Plus size={14} />
              Add
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['ops@dragonpass.com', 'finance@dragonpass.com', 'alex@dragonpass.com'].map(r => (
              <span
                key={r}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-[color:var(--border-default)] bg-[#f8fafc] pl-2.5 pr-1 text-[12px] text-[color:var(--text-primary)]"
              >
                {r}
                <span className="flex h-5 w-5 items-center justify-center rounded-full text-[color:var(--text-disabled)]">
                  <X size={12} />
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <span className="inline-flex h-9 items-center rounded-lg bg-[#0a2333] px-4 font-medium text-[14px] text-white">
            Save
          </span>
        </div>
      </div>
    </div>
  );
}

// ---- the fallback, proposed by Yasin 14 Dec ----
//
// His concern is the sprint, not the design: he prefers the restructure and is
// checking whether it fits. This is the version that does not restructure —
// the card as it is today, marked, with the paywall reachable from it. What he
// asked for was "the badge on the card, toggle the switch off and disable the
// input field and buttons"; the badge is kept and the disabling is not, because
// §4.2 is what makes a paid control sell rather than look broken.

/** The card as it is today, marked. The toggles are the only live controls. */
function FallbackAlertsCard({ state }: { state: 'free' | 'expired' }) {
  const stopped = state === 'expired';

  return (
    <div className="w-[520px]">
      {/* The mark goes on the heading line, not inside the box: the heading is
          what names this block, and anything that belongs to the block sits on
          its row. Inside the card it would have to float clear of the first
          threshold's toggle, and would read as part of the content rather than
          a fact about the block. It is the word, not the 17px crown — §4.1 puts
          the badge in the smallest slot that still reads, and a heading has
          room for a label. */}
      <div className="mb-3 flex items-center gap-2">
        <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">Usage alerts</h3>
        <PaidMark />
      </div>
      <div className="flex h-[376px] flex-col gap-3.5 rounded-xl border border-[color:var(--border-default)] bg-white p-5">
        {stopped && (
          <div className="rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-3 py-2">
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Alerts stopped on 14 January. Your thresholds and recipients are kept, and resume when a subscription
              starts.
            </p>
          </div>
        )}

        <ThresholdRow value="80" helper="Get notified before approaching your limit" on={false} />
        <ThresholdRow value="90" helper="Final warning before hitting your cap" on={false} />

        <div className="flex-1">
          <RecipientsField disabled chips={stopped ? ['ops@dragonpass.com', 'finance@dragonpass.com'] : []} />
        </div>

        <div className="flex justify-end">
          <AlertsSave disabled />
        </div>
      </div>
      <p className="mt-2.5 text-[12px] text-[color:var(--text-disabled)] leading-relaxed">
        Both toggles are live. A click on either opens the paywall.
      </p>
    </div>
  );
}

function AlertsFallback() {
  return (
    <Sheet
      title="Usage alerts — the fallback, and the one we are building"
      note="The card untouched, one mark on the heading, and exactly one gated control: the toggle. Everything else on the card is dead for a reason that has nothing to do with paying — no alert is on yet — so a paying tenant with both alerts off sees the same card."
    >
      <div className="flex gap-10">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">Free · unentitled</span>
            <span className="text-[12px] text-[color:var(--text-disabled)]">nothing configured</span>
          </div>
          <div className="mt-2.5">
            <FallbackAlertsCard state="free" />
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">Expired</span>
            <span className="text-[12px] text-[color:var(--text-disabled)]">either cause</span>
          </div>
          <div className="mt-2.5">
            <FallbackAlertsCard state="expired" />
          </div>
        </div>

        <div className="w-[320px] space-y-3">
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The mark is on the heading, not in the box.</span> The
            heading names the block, so what is true of the block belongs on its row — and inside the card the badge
            would read as part of the content, next to a threshold it does not describe.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The toggle is the gated control, and the only one.</span>{' '}
            Not the inputs, not the recipients, not Save. A free tenant can reach for the one thing that would start
            an alert, and that reach opens the paywall — which is the shortest path from noticing the feature to
            being told what it costs.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The greyed controls are not a paywall.</span> They follow
            the rules on the previous frame: an input is live while its own toggle is on, recipients follow the
            pair, and Save follows unsaved changes. §4.2 forbids a control that is dead because the tenant has not
            paid. These are dead because nothing is switched on or nothing has been changed, and they are dead in
            exactly the same way for a subscriber.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Expired shows the toggles off, which is a change of
            position.</span>{' '}
            The earlier argument against switching them off was that it claims the tenant's setting changed. It still
            would, on its own — so the card says the thresholds and recipients are kept and will resume, and the
            toggle becomes the way back rather than a dead end. What was wrong with the original request was the
            disabling, not the off position: it left no route to the paywall at all.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">What it leaves.</span> Only the shape. A subscriber still
            meets a form rather than a summary, and six controls sit heavily on a detail page that already carries a
            lot. Saving is not part of it — the card already commits everything at Save.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

function AlertsDependency() {
  const col = (label: string, tag: string, on: [boolean, boolean], unsaved: boolean) => {
    const any = on[0] || on[1];
    return (
      <div className="w-[480px]">
        <div className="flex items-baseline gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">{label}</span>
          <span className="text-[12px] text-[color:var(--text-disabled)]">{tag}</span>
        </div>
        <div className="mt-2.5 flex h-[324px] flex-col gap-3.5 rounded-xl border border-[color:var(--border-default)] bg-white p-5">
          <ThresholdRow value="80" helper="Get notified before approaching your limit" on={on[0]} />
          <ThresholdRow value="90" helper="Final warning before hitting your cap" on={on[1]} />
          <div className="flex-1">
            <RecipientsField disabled={!any} chips={any ? ['ops@dragonpass.com'] : []} />
          </div>
          <div className="flex justify-end">
            <AlertsSave disabled={!unsaved} />
          </div>
        </div>
      </div>
    );
  };

  return (
    <Sheet
      title="Usage alerts — two rules, whichever container ships"
      note="Product rules, not commercial ones, read off the live card on UAT (14 Dec). They apply to the card and to the modal alike, and to every tenant who can manage alerts at all."
    >
      <div className="flex gap-10">
        {col('Nothing on', 'the empty state', [false, false], false)}
        {col('80% switched on', 'not saved yet', [true, false], true)}

        <div className="w-[320px] space-y-3">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">Rule 1 · what is live</p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">A threshold follows its own toggle.</span> The number is
            editable only while that alert is on. An 80 sitting in a live field under an off toggle invites someone
            to set a value that will never be used, and then to wonder why no alert arrived.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Recipients follows the pair.</span> Live once either
            alert is on: with nothing on there is no alert for an address to belong to. Today's card keeps it
            editable regardless, so this one is a deliberate change rather than a match (Yana, 14 Dec).
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Add follows the field beside it.</span> Live only once
            something has been typed, which is why it reads dead in both cards above. It commits a chip, and is not
            part of the alert chain.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Save follows unsaved changes, not the toggles.</span> Live
            whenever the form differs from what is stored, as the product already works. Tying it to the toggles would
            strand the change a tenant most needs: switching the last alert off, which a Save that is dead because
            nothing is on cannot store.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">None of this is the disabling §4.2 forbids.</span> That
            rule is about a control killed because the tenant has not paid. These are dead because nothing is on yet,
            and a subscriber meets them exactly the same way.
          </p>

          <p className="pt-2 text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">Rule 2 · what saves</p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Save commits everything, the toggle position
            included.</span> Nothing applies on click, which is already how the card is built — every control is held
            until Save. The second card above has 80 switched on and nothing stored yet, so leaving without Save
            leaves the alert off.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The toast is the thing to remove.</span> Clicking a
            toggle today says <span className="italic">80% alert enabled</span> before anything is saved, so the
            tenant is told a change landed while Save still sits there unpressed. Save's own
            <span className="italic"> Configuration saved</span> is the only confirmation the card should give. That
            is the whole fix — the save model itself needs no change, in the card or in the modal.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

function AlertsOptions() {
  const row = (q: string, fallback: ReactNode, restructure: ReactNode) => (
    <div className="grid grid-cols-[240px_1fr_1fr] gap-x-8 border-b border-[color:var(--border-default)] py-3 last:border-b-0">
      <span className="text-[12px] font-semibold text-[color:var(--text-primary)]">{q}</span>
      <span className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">{fallback}</span>
      <span className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">{restructure}</span>
    </div>
  );

  return (
    <Sheet
      title="Usage alerts — the two options, against the same questions"
      note="Both carry one mark and both reach the paywall. They differ in what they leave behind. Settled 16 Dec: the fallback is what this release builds, and the restructure — the usage-alert modal — comes after it."
    >
      <div className="max-w-[1180px]">
        <div className="grid grid-cols-[240px_1fr_1fr] gap-x-8 border-b border-[#0a2333] pb-2">
          <span />
          <span className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
            Fallback · card marked in place
          </span>
          <span className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
            Restructure · controls behind one button
          </span>
        </div>

        {row('Where the mark goes', 'On the Usage alerts heading.', 'On the Manage alerts button.')}
        {row(
          'The gated control',
          'The toggles. A click on either opens the paywall.',
          'The Manage alerts button.',
        )}
        {row(
          'Anything dead because unpaid',
          <>No. §4.2 holds — the toggles stay live.</>,
          <>No. §4.2 holds — the button stays live.</>,
        )}
        {row(
          'What is live',
          'On the card: inputs follow their toggle, recipients follow the pair, Save follows unsaved changes.',
          'The same, inside the modal.',
        )}
        {row(
          'How saving works',
          'One Save, toggle position included.',
          'The same, in the modal.',
        )}
        {row(
          'What a PRO tenant sees',
          'The card as it is today — six controls, inline on the page.',
          'A read-only summary of what is set, and one button to change it.',
        )}
        {row(
          'What a free tenant sees',
          'The same card a subscriber with no alerts on sees, plus the mark.',
          'A summary saying nothing is set up, and a marked button.',
        )}
        {row(
          'Build',
          'The mark, and the card wired to the paywall. No new modal, no card rewritten.',
          'A new modal holding every control, and the card rebuilt as a summary.',
        )}
        {row(
          'What it leaves',
          <span className="text-[color:var(--text-primary)]">A form where a summary would read better.</span>,
          'Nothing outstanding on this card.',
        )}
      </div>

      <p className="mt-6 max-w-[1180px] border-t border-[color:var(--border-default)] pt-4 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
        <span className="font-semibold text-[color:var(--text-primary)]">The fallback is not a smaller restructure, it is a different
        decision.</span>{' '}
        It answers the commercial question — a paid capability is marked, and the click that would start an alert
        sells. The two rules close most of the rest: with them a free tenant no longer meets live fields they cannot
        use, and the card stops claiming a change has been saved before it has. What is left between the options is
        presentation — whether a subscriber meets a form or a summary — which is a real difference on a detail page
        that already carries a lot, but the only one. Settled 16 Dec: the fallback ships in this release, and the
        restructure — the usage-alert modal — is the thing to come back for.
      </p>

      <p className="mt-4 max-w-[1180px] text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
        <span className="font-semibold text-[color:var(--text-primary)]">Why not gate Save alone.</span>{' '}
        The cheap answer, and it was dropped for the wrong reason: the write-up said the toggles commit on click, so
        gating Save would leave them open. They do not — nothing commits until Save. The real reason is sequence.
        With only Save marked, a free tenant switches an alert on, sets a threshold, adds a recipient, and meets the
        paywall at the last click with the form already filled. Nothing was ever at risk of being stored; the cost is
        the wasted work and the refusal at the end. §4.1 also wants the mark on the control that sells, and Save
        finishes rather than starts.
      </p>
    </Sheet>
  );
}

function AlertsBeforeAfter() {
  return (
    <Sheet
      title="Usage alerts — the controls move into a modal"
      note="A proposal, not a decision. The card today is an inline form with six controls in it; the card proposed is a summary with one gated button."
    >
      <div className="flex gap-12">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">Today</span>
          <div className="mt-2.5">
            <TodayAlertsCard />
          </div>
        </div>

        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">Proposed</span>
          <div className="mt-2.5">
            <UsageAlertsCard state="subscribed" />
          </div>

          <div className="mt-5 w-[596px] space-y-2.5">
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              <span className="font-semibold text-[color:var(--text-primary)]">One gated control instead of six.</span> §4.1 wants the
              badge in the smallest slot that still reads — a button label. The card had no single one; now it does.
            </p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              <span className="font-semibold text-[color:var(--text-primary)]">Saving is not an argument for this, and never was.</span>{' '}
              An earlier version of this frame said the card held two save models and that the modal would end them.
              It does not: the card already holds every control until Save. The case for the modal rests on the card
              becoming a summary, and on there being one gated control instead of six.
            </p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              <span className="font-semibold text-[color:var(--text-primary)]">A free tenant never meets a dead control.</span> §4.2
              forbids disabling anything, so gating the card in place would mean a switch that looks switchable and
              then refuses. A button that opens a paywall is what every other paid entry already is.
            </p>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function AlertsStateBoard() {
  const cell = (label: string, tag: string | null, state: AlertsState) => (
    <div className="flex h-full flex-col">
      <div className="flex items-baseline gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">{label}</span>
        {tag && <span className="text-[12px] text-[color:var(--text-disabled)]">{tag}</span>}
      </div>
      <div className="mt-2 flex-1">
        <UsageAlertsCard state={state} />
      </div>
    </div>
  );

  return (
    <Sheet
      title="Usage alerts — the four states"
      note="Trial and PRO are the same card, which is the point: during the trial a paid capability behaves as bought. Free and expired differ only in whether anything is configured."
    >
      <div className="grid auto-rows-fr grid-cols-2 gap-x-12 gap-y-7">
        {cell('Free · unentitled', 'nothing configured', 'free')}
        {cell('Trial', 'identical to PRO', 'trial')}
        {cell('PRO', null, 'subscribed')}
        {cell('Expired', 'either cause', 'expired')}
      </div>

      <p className="mt-6 max-w-[1120px] border-t border-[color:var(--border-default)] pt-4 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
        <span className="font-semibold text-[color:var(--text-primary)]">Expiry stops the alerts, and keeps the configuration.</span>{' '}
        Files, dashboards and team seats all survive expiry because they are things that already exist. An alert is
        work the product keeps doing on a schedule — if it outlived expiry, nobody would ever need to subscribe. So it
        stops, the thresholds and recipients are kept untouched, and a resubscribe resumes them with nothing to
        re-enter. The one condition: a notification that stops silently is worse than one never set up, so the card
        names the date and the pre-expiry warning says it is coming.
      </p>
    </Sheet>
  );
}

function AlertsModal() {
  return (
    <Sheet
      title="Usage alerts — what the button opens"
      note="Every control that was on the card, unchanged, plus the one thing the card loses: a Cancel that discards."
    >
      <div className="flex gap-12">
        <div className="w-[560px] overflow-hidden rounded-xl border border-[color:var(--border-default)] bg-white shadow-sm">
          <div className="flex items-start justify-between gap-4 border-b border-[color:var(--border-default)] px-6 py-5">
            <div>
              <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">Manage usage alerts</h2>
              <p className="mt-1 text-[12px] text-[color:var(--text-tertiary)]">Lounge Access · Visa Infinite</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-md text-[color:var(--text-secondary)]">
              <X size={16} />
            </span>
          </div>

          <div className="space-y-4 px-6 py-5">
            {/* 90 is drawn off so the dependency rule is visible here too:
                its input is dead while its own toggle is. */}
            <ThresholdRow value="80" helper="Get notified before approaching your limit" on />
            <ThresholdRow value="90" helper="Final warning before hitting your cap" on={false} />

            <T1Note>
              Usage data is reported with a one-day delay (T+1). Account for this lag when setting thresholds.
            </T1Note>

            <RecipientsField
              disabled={false}
              chips={['ops@dragonpass.com', 'finance@dragonpass.com', 'alex@dragonpass.com']}
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[color:var(--border-default)] px-6 py-4">
            <span className={`${CONTROL_BASE} inline-flex h-9 items-center rounded-lg px-4 text-[14px] text-[color:var(--text-secondary)]`}>
              Cancel
            </span>
            {/* Live because 90 has just been switched off in here — rule 2,
                not a Save that is simply always on. */}
            <AlertsSave disabled={false} />
          </div>
        </div>

        <div className="w-[480px] space-y-3">
          <p className="font-bold text-[14px] text-[color:var(--text-primary)]">Only a paid tenant ever sees this</p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            The button is the gate, so a free tenant clicking <span className="font-semibold">Manage alerts</span>{' '}
            opens the paywall instead, titled <span className="font-semibold">Manage usage alerts</span> — §6.1 asks
            the title to name the blocked action, which is why the button carries one label in every state rather than
            reading <span className="italic">Set up</span> when empty and <span className="italic">Manage</span> when
            not.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Nothing in the modal is marked. One badge per entry, and the entry is the button on the card behind it.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The same rules apply in here.</span> 90 is drawn off, so
            its input is dead while its toggle is; recipients are live because 80 is on; Save is live because
            something has just been changed, not because an alert happens to be on. They are the rules the card
            follows, which is why they sit on their own frame rather than inside either option.
          </p>
          <p className="pt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The word is Manage.</span> The module already says Manage
            your product entitlements, Manage Entitlements and Manage {'{'}productName{'}'}, so nothing new is
            introduced. Set up is right only while the card is empty; Edit presupposes something to edit, which a free
            tenant does not have.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">This has existed before.</span>{' '}
            <span className="font-mono text-[12px]">EntitlementManageSheet.tsx</span> held caps, alerts and usage
            behind a Manage sheet, imported nowhere, while the detail page held the same three for real. One of the
            two had to go and it was that one (Yana, 14 Dec): the file is deleted, so whichever way this lands, it
            lands on the detail page.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// ---- team seats, from Yasin's §5.1 row of 10 Dec ----
//
// The only paid entry in the product that is conditional on data rather than
// on plan: a free tenant under the limit sees nothing at all, and meets the
// ceiling for the first time in the act of trying to pass it. That is why the
// seat count carries its denominator in every state — the mark is the last
// warning, not the first.
//
// It is also the one capability the trial does not include, and the two rules
// are a pair: members already invited keep their access, which is only safe
// because the trial cannot raise the ceiling. Either rule alone is exploitable.

type SeatState = 'free-under' | 'free-at' | 'trial-at' | 'pro' | 'lapsed-over';

const SEATS: Record<SeatState, { used: number; limit: number | null; marked: boolean }> = {
  'free-under': { used: 6, limit: 10, marked: false },
  'free-at': { used: 10, limit: 10, marked: true },
  'trial-at': { used: 10, limit: 10, marked: true },
  pro: { used: 15, limit: null, marked: false },
  'lapsed-over': { used: 15, limit: 10, marked: true },
};

function InviteButton({ state }: { state: SeatState }) {
  const { marked } = SEATS[state];
  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        className="flex shrink-0 items-center gap-2 h-9 rounded-lg bg-[#0a2333] px-4 font-medium text-[14px] text-white"
      >
        <UserPlus size={14} />
        Invite member
        {marked && <PaidMark />}
      </button>
      {marked && (
        <span className="text-[12px] text-[color:var(--text-tertiary)]">Free plan seat limit reached</span>
      )}
    </div>
  );
}

function SeatStatCard({ state }: { state: SeatState }) {
  const { used, limit } = SEATS[state];
  return (
    <div className="flex w-[268px] flex-col gap-1 rounded-xl border border-[color:var(--border-default)] bg-white p-4">
      <div className="flex items-center gap-2">
        <Users size={16} className="text-[color:var(--text-tertiary)]" />
        <span className="text-[14px] text-[color:var(--text-tertiary)]">Team members</span>
      </div>
      <span className="font-bold text-[24px] text-[color:var(--text-primary)] leading-tight">
        {limit === null ? used : `${used} of ${limit}`}
      </span>
      <p className="text-[12px] text-[color:var(--text-tertiary)]">
        {limit === null ? 'Active users in your team' : 'Seats used on your free plan'}
      </p>
    </div>
  );
}

function SeatsInContext() {
  const plain = (label: string, description: string, value: string, icon: ReactNode) => (
    <div className="flex flex-col gap-1 rounded-xl border border-[color:var(--border-default)] bg-white p-4">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-[14px] text-[color:var(--text-tertiary)]">{label}</span>
      </div>
      <span className="font-bold text-[24px] text-[color:var(--text-primary)] leading-tight">{value}</span>
      <p className="text-[12px] text-[color:var(--text-tertiary)]">{description}</p>
    </div>
  );

  return (
    <Sheet
      title="Team seats — where the mark goes"
      note="Settings → Team Management, on a free tenant that has just filled its tenth seat. Two things on this page change; the table below them does not."
    >
      <div className="w-[1120px]">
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
          <div className="flex flex-col gap-1 rounded-xl border border-[#0a2333] bg-white p-4 ring-2 ring-[color:var(--effect-focus-ring)]">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[color:var(--text-tertiary)]" />
              <span className="text-[14px] text-[color:var(--text-tertiary)]">Team members</span>
            </div>
            <span className="font-bold text-[24px] text-[color:var(--text-primary)] leading-tight">10 of 10</span>
            <p className="text-[12px] text-[color:var(--text-tertiary)]">Seats used on your free plan</p>
          </div>
          {plain('Admins', 'Users with admin privileges', '3', <ShieldCheck size={16} className="text-[color:var(--text-tertiary)]" />)}
          {plain('Invite rights', 'Team members who can invite', '4', <UserPlus size={16} className="text-[color:var(--text-tertiary)]" />)}
        </div>

        <div className="mt-7 flex gap-10 border-t border-[color:var(--border-default)] pt-5">
          <div className="w-[520px] space-y-2">
            <p className="font-bold text-[14px] text-[color:var(--text-primary)]">1 · The count carries its ceiling</p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              The card counted active members already; it now reads{' '}
              <span className="font-semibold text-[color:var(--text-primary)]">10 of 10</span> and names the plan. This is the one
              addition not in the brief, and it is there because a seat limit is the only paid entry in the product
              that is invisible until it bites. Without the denominator, a tenant learns the ceiling exists at the
              moment it stops them — while they are halfway through adding a colleague. With it, they have seen{' '}
              <span className="font-semibold text-[color:var(--text-primary)]">6 of 10</span> for weeks.
            </p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              <span className="font-semibold text-[color:var(--text-primary)]">Ten is the agreed baseline.</span> Settled by Yasin on
              14 Dec: ten is the number to design against, and it is configurable on the backend. It is the
              denominator across all three seat frames, and another value changes the digits and nothing else.
            </p>
          </div>
          <div className="w-[520px] space-y-2">
            <p className="font-bold text-[14px] text-[color:var(--text-primary)]">2 · The mark and the hint, at the limit only</p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Exactly as §5.1 asks: the crown appears in the Invite button once the count reaches the limit, with a
              grey hint beneath it. The button is never disabled — §4.2 — so it still opens, onto the paywall rather
              than the invite form. Below the limit there is no mark and no hint, and the page is the page it is today.
            </p>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function SeatStateBoard() {
  const row = (label: string, tag: string, state: SeatState) => (
    <div className="flex items-center gap-6 border-b border-[color:var(--border-default)] py-4 last:border-b-0">
      <div className="w-[150px] shrink-0">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">{label}</div>
        <div className="mt-0.5 text-[12px] text-[color:var(--text-disabled)]">{tag}</div>
      </div>
      <div className="w-[230px] shrink-0">
        <InviteButton state={state} />
      </div>
      <SeatStatCard state={state} />
    </div>
  );

  return (
    <Sheet
      title="Team seats — the five states"
      note="Free, trial and lapsed share one ceiling; only a real subscription lifts it. That makes the trial row the exception to §3, and it is the row worth arguing about."
    >
      <div className="flex gap-12">
        <div className="w-[720px]">
          {row('Free', 'under the limit', 'free-under')}
          {row('Free', 'at the limit', 'free-at')}
          {row('Trial', 'not lifted', 'trial-at')}
          {row('PRO', 'no ceiling', 'pro')}
          {row('Lapsed', 'over the limit', 'lapsed-over')}
        </div>

        <div className="w-[500px] space-y-4">
          <div className="space-y-2">
            <p className="font-bold text-[14px] text-[color:var(--text-primary)]">The trial does not lift the ceiling</p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Everywhere else in this design a trial behaves exactly as a subscription — §3 says so, and the usage
              alerts card draws it. Seats are the single exception, and it has to be written into §3 rather than left
              to be discovered. A tenant on trial sees the same mark and the same hint as a tenant on free.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-bold text-[14px] text-[color:var(--text-primary)]">Nobody loses a colleague at expiry</p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Fifteen members, a limit of ten, and the subscription lapses: all fifteen keep working, and only new
              invites stop. Every other expiry in this design already behaves that way — files keep their window,
              dashboards stay, Analytics stays readable. The rule is that expiry stops new actions and removes
              nothing. The alternative is a screen that asks an admin to pick five colleagues to cut, during the most
              hostile minute the product has.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-bold text-[14px] text-[color:var(--text-primary)]">The two rules only work as a pair</p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              If the trial lifted the ceiling <span className="italic">and</span> invited members kept access, every
              tenant would trial, invite fifty and lapse — fifty free seats, for good. Excluding seats from the trial
              is what makes grandfathering safe. Neither rule survives alone.
            </p>
          </div>

          <div className="rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-3.5 py-3">
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              <span className="font-semibold text-[color:var(--text-primary)]">Open, and commercial rather than design.</span>{' '}
              Grandfathering makes the limit a high-water mark: subscribe for one month, invite fifty, cancel, keep
              fifty. It costs nothing while there is no billing, but it should be a decision taken knowingly.
            </p>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function SeatPaywall() {
  return (
    <Sheet
      title="Team seats — the one paywall with no trial"
      note="Every other gated control offers the trial and promises the clicked action runs the moment it starts. Neither is true here, so this paywall says something different."
    >
      <div className="flex gap-12">
        <div className="w-[520px] overflow-hidden rounded-xl border border-[color:var(--border-default)] bg-white shadow-sm">
          <div className="flex items-start justify-between gap-4 border-b border-[color:var(--border-default)] px-6 py-5">
            <div className="flex items-start gap-3">
              <div>
                <h2 className="font-bold text-[20px] text-[color:var(--text-primary)] flex items-center gap-2">
                  Invite more team members
                  <PaidMark className="shrink-0" />
                </h2>
                <p className="mt-1 text-[12px] text-[color:var(--text-tertiary)]">All 10 seats on your free plan are in use.</p>
              </div>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-md text-[color:var(--text-secondary)]">
              <X size={16} />
            </span>
          </div>

          <div className="space-y-4 px-6 py-5">
            <p className="text-[14px] text-[color:var(--text-primary)] leading-relaxed">
              A PRO subscription raises the seat limit. Your Account Manager can set this up and confirm the number of
              seats your team needs.
            </p>

            <div className="rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-3.5 py-3">
              <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
                <span className="font-semibold text-[color:var(--text-primary)]">The free trial does not include extra seats.</span>{' '}
                Everything else in PRO is included for 90 days, but the seat limit stays at 10.
              </p>
            </div>

            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Your existing 10 members keep full access, whatever you decide.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[color:var(--border-default)] px-6 py-4">
            <span className={`${CONTROL_BASE} inline-flex h-9 items-center rounded-lg px-4 text-[14px] text-[color:var(--text-secondary)]`}>
              Close
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0a2333] px-4 font-medium text-[14px] text-white">
              <Envelope size={14} />
              Talk to your Account Manager
            </span>
          </div>
        </div>

        <div className="w-[520px] space-y-3">
          <p className="font-bold text-[14px] text-[color:var(--text-primary)]">Why this one cannot offer the trial</p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            §6.1 has the paywall name the blocked action and promise it runs as soon as the trial begins. Here it would
            not: the trial leaves the ceiling at ten, so a tenant who started one from this screen would come back to
            the same locked button. A paywall that makes a promise the next screen breaks is worse than one that sends
            them to a person.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            So the trial offer is replaced by the Account Manager, and the exception is stated rather than left to be
            found. A tenant who has seen <span className="font-semibold">Start free trial</span> on four other
            paywalls will expect it here, and the absence has to be explained in the same breath.
          </p>
          <p className="pt-2 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The last line matters.</span> The tenant is standing at a
            wall because of a billing rule; telling them nobody loses access is the difference between a limit and a
            threat. It is the same sentence the lapsed state needs, for the same reason.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Ten is the agreed baseline</span> (Yasin, 14 Dec), and
            configurable on the backend. It appears in four places on these frames — the hint, the count, this title
            line and this body — so a change to the configured limit moves all four.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// ---- the pre-expiry popup, from Yasin's point 4 of 10 Dec ----
//
// Not new scope: decision 11 dropped the reminder emails on the grounds that
// "an in-product pop-up is considered enough", so this is the thing that
// decision already promised. It also closes the two gaps design had left open
// — the trial banner dismissed on day 90 and silent until day 1, and nothing
// at all warning a subscriber before a subscription lapses.
//
// Its body is the expired modal's own two lists, in the future tense. A tenant
// who ignores the warning meets the same two lists again after the fact, in the
// same order, which makes the second one a confirmation rather than news.

const WILL_STOP: { label: string; detail: string }[] = [
  { label: 'New exports', detail: 'any Analytics metric or page, the order list, benefit activity' },
  { label: 'Sharing', detail: 'a link to an Analytics page' },
  { label: 'Usage alerts', detail: 'thresholds and recipients are kept, delivery stops' },
];

// The seat line belongs to the subscription variant alone. A trial never
// lifted the ceiling, so nothing about seats changes when one ends, and saying
// otherwise would promise a tenant something they never had.
const WILL_STAY: { label: string; detail: string }[] = [
  { label: 'Analytics and Orders', detail: 'every card, filter and table, exactly as before' },
  { label: 'Files you already exported', detail: 'in Export Management, for their own 30 days' },
];

const SUBSCRIPTION_STAY = {
  label: 'Everyone on your team',
  detail: 'all 15 members keep working; only new invites stop',
};

function ExpiryPopup({ variant }: { variant: 'trial' | 'subscription' }) {
  const trial = variant === 'trial';
  return (
    <div className="w-[560px] overflow-hidden rounded-xl border border-[color:var(--border-default)] bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-[color:var(--border-default)] px-6 py-5">
        <div className="flex items-start gap-3">
          <div>
            <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">
              {trial ? 'Your PRO trial ends in 14 days' : 'Your PRO subscription ends in 30 days'}
            </h2>
            <p className="mt-1 text-[12px] text-[color:var(--text-tertiary)]">
              {trial ? 'Trial ends 24 March.' : 'Subscription ends 9 April.'}
            </p>
          </div>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-md text-[color:var(--text-secondary)]">
          <X size={16} />
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-3 px-6 py-5">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">
            Stops that day
          </span>
          <div className="mt-2.5 space-y-2.5">
            {WILL_STOP.map(r => (
              <div key={r.label} className="flex items-start gap-2">
                <Crown size={13} className="mt-0.5 shrink-0 text-[#5d0ec0]" />
                <div>
                  <div className="font-medium text-[12px] text-[color:var(--text-primary)]">{r.label}</div>
                  <div className="text-[12px] text-[color:var(--text-disabled)] leading-relaxed">{r.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">
            Stays yours
          </span>
          <div className="mt-2.5 space-y-2.5">
            {(trial ? WILL_STAY : [...WILL_STAY, SUBSCRIPTION_STAY]).map(r => (
              <div key={r.label} className="flex items-start gap-2">
                <Check size={13} className="mt-0.5 shrink-0 text-[color:var(--text-tertiary)]" />
                <div>
                  <div className="font-medium text-[12px] text-[color:var(--text-primary)]">{r.label}</div>
                  <div className="text-[12px] text-[color:var(--text-disabled)] leading-relaxed">{r.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[color:var(--border-default)] px-6 py-4">
        <span className={`${CONTROL_BASE} inline-flex h-9 items-center rounded-lg px-4 text-[14px] text-[color:var(--text-secondary)]`}>
          Got it
        </span>
        <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0a2333] px-4 font-medium text-[14px] text-white">
          <Envelope size={14} />
          Talk to your Account Manager
        </span>
      </div>
    </div>
  );
}

function ExpiryPopupFrame() {
  return (
    <Sheet
      title="Before expiry — one popup, two sets of words"
      note="The same component the expired modal already is, fired ahead of the date instead of after it. Its two lists are that modal's lists in the future tense."
    >
      <div className="flex gap-10">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">Trial ending</span>
          <div className="mt-2.5">
            <ExpiryPopup variant="trial" />
          </div>
        </div>
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">
            Subscription lapsing
          </span>
          <div className="mt-2.5">
            <ExpiryPopup variant="subscription" />
          </div>
        </div>
      </div>

      <div className="mt-7 flex gap-10 border-t border-[color:var(--border-default)] pt-5">
        <p className="w-[560px] text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
          <span className="font-semibold text-[color:var(--text-primary)]">Two columns, so the loss never fills the screen.</span>{' '}
          §4.2 forbids a layout that makes a paid control look broken, and the same holds for the modal behind it. The
          tenant is losing two actions and a delivery, not their data, and the shape of the thing should say so before
          the words do. <span className="font-semibold text-[color:var(--text-primary)]">Only the subscription variant carries the seat
          line</span> — a trial never lifted the ceiling, so nothing about seats changes when one ends, and the
          lapsing tenant is the only one for whom it is the real worry.
        </p>
        <p className="w-[560px] text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
          <span className="font-semibold text-[color:var(--text-primary)]">The primary action is a person, in both variants.</span>{' '}
          There is no self-serve checkout — §2 puts card payment out of scope — so every commercial action in this
          product ends at the Account Manager. The secondary is <span className="font-semibold">Got it</span> rather
          than <span className="italic">Remind me later</span>: the popup does come back, but at the next milestone,
          not because this dismissal expired.
        </p>
      </div>
    </Sheet>
  );
}

function ExpiryFiringRule() {
  const station = (day: string, what: string, detail: string, strong: boolean) => (
    <div className="flex-1">
      <div className="flex items-center">
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${strong ? 'bg-[#0a2333]' : 'border-2 border-[color:var(--border-interactive)] bg-white'}`}
        />
        <span className="h-px flex-1 bg-[#e2e8f0]" />
      </div>
      <div className="pt-3 pr-6">
        <div className="font-bold text-[14px] text-[color:var(--text-primary)]">{day}</div>
        <div className="mt-0.5 text-[12px] text-[color:var(--text-primary)]">{what}</div>
        <div className="mt-1 text-[12px] text-[color:var(--text-disabled)] leading-relaxed">{detail}</div>
      </div>
    </div>
  );

  const option = (name: string, verdict: string, body: string, chosen: boolean) => (
    <div
      className={`rounded-lg border px-3.5 py-3 ${
        chosen ? 'border-[#0a2333] bg-white ring-2 ring-[color:var(--effect-focus-ring)]' : 'border-[color:var(--border-default)] bg-[#f8fafc]'
      }`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-bold text-[12px] text-[color:var(--text-primary)]">{name}</span>
        <span className="text-[12px] text-[color:var(--text-disabled)]">{verdict}</span>
      </div>
      <p className="mt-1 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">{body}</p>
    </div>
  );

  return (
    <Sheet
      title="Before expiry — when it fires"
      note="The shape is design's; the days and the cadence are the team's to configure. 14 / 3 and 30 / 7 are drawn so the timeline has stations on it. Sequence, not to scale."
    >
      <div className="flex">
        {station('Day 1', 'Trial starts', 'The banner appears and can be dismissed.', false)}
        {station('Day 76', 'Popup · 14 days left', 'First and only early warning. Dismissing it is final.', true)}
        {station('Day 87', 'Popup · 3 days left', 'Second milestone, fires once. Still time to reach an AM.', true)}
        {station('Day 89', 'Banner locks', 'Already in the build: it stops being dismissible under 2 days.', false)}
        {station('Day 90', 'Expired', 'The expired modal, carrying the same two lists.', false)}
      </div>

      <div className="mt-6 flex gap-10 border-t border-[color:var(--border-default)] pt-5">
        <div className="w-[620px] space-y-3">
          <p className="font-bold text-[14px] text-[color:var(--text-primary)]">Once per milestone, per admin</p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            Two fixed points, each shown once and remembering that it was. A milestone becomes{' '}
            <span className="font-semibold text-[color:var(--text-primary)]">due</span> on its day and waits for the admin to arrive,
            so missing the day does not miss the warning. Dismissal is permanent for that milestone and has no
            effect on the next one.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The days are configured, not designed.</span> The team
            sets them on the backend; a trial is drawn at 14 and 3, a subscription at 30 and 7, so that the timeline
            has stations on it. What is ours is the shape — two of them, and a subscription warned earlier than a
            trial, because renewing one means getting finance to act and that takes longer than deciding to buy.
            Changing the days changes nothing else on this frame.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Per admin, not per tenant.</span> A tenant-wide once would
            mean the first person to log in absorbs the warning and the other four admins never see it. A popup about
            billing shown to someone who cannot act on billing is noise, so members who are not admins keep the
            banner and get no modal.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Day 1 is deliberately empty.</span> The banner already
            stops being dismissible under two days — that is in the build today — so a modal there would be the
            second thing shouting the same sentence.
          </p>
        </div>

        <div className="w-[500px] space-y-2.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">
            The three rules on the table
          </span>
          {option(
            'Once per tenant',
            'too quiet',
            'One modal in ninety days. Whoever sees it on day 76 has forgotten by day 88, and nobody else ever saw it.',
            false,
          )}
          {option(
            'Once per session',
            'ruled out by §4.2',
            'This is the "modal that reappears on each visit" the brief forbids by name. It also trains people to dismiss without reading.',
            false,
          )}
          {option(
            'Once per milestone',
            'recommended',
            'Two modals across a trial, each dismissible for good. Enough to be heard twice, few enough that neither is reflex.',
            true,
          )}
          <p className="pt-1.5 text-[12px] text-[color:var(--text-disabled)] leading-relaxed">
            Two milestones, not three: §6.2 had 30 / 7 / 1 for the emails decision 11 removed, and three modals is
            more than three emails ever were. How many days each one sits at is the open question, not how many
            there are.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// ---- what happens when nobody is there to see it ----
//
// The firing frame as first drawn said the popup "fires on day 76", which
// quietly assumed the admin was logged in that day. They usually are not: the
// person who holds the budget is often the least frequent user in the tenant.
// A milestone therefore has to be a state that becomes due and waits, not an
// event on a date — and the copy has to state the truth at the moment it is
// finally shown, not the number that made it due.

function ExpiryReach() {
  const scenario = (when: string, sees: string, detail: string, tone: 'ok' | 'thin' | 'none') => (
    <div className="flex items-start gap-4 border-b border-[color:var(--border-default)] py-3.5 last:border-b-0">
      <div className="w-[150px] shrink-0 text-[12px] text-[color:var(--text-primary)]">{when}</div>
      <div className="w-[230px] shrink-0">
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            tone === 'ok'
              ? 'bg-[#dcfce7] text-[#016630]'
              : tone === 'thin'
                ? 'bg-[#fef3c6] text-[#973c00]'
                : 'bg-[#ffe2e2] text-[#9f0712]'
          }`}
        >
          {sees}
        </span>
      </div>
      <p className="flex-1 text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">{detail}</p>
    </div>
  );

  return (
    <Sheet
      title="Before expiry — what if the admin never sees it"
      note="A milestone is a state that becomes due and waits, not an event on a date. This frame answers the question the timeline leaves open: the admin who has to pay was not logged in that day."
    >
      <div className="w-[1140px]">
        <div className="mb-5">
          {scenario(
            'Logs in on day 76',
            'Sees it, 14 days left',
            'The milestone is due and shown at once. This is the case the timeline draws, and the least common one.',
            'ok',
          )}
          {scenario(
            'Next logs in on day 80',
            'Sees it, 10 days left',
            'The milestone waited four days and is shown on arrival. The copy says ten, not fourteen — the milestone decides whether to show, never what the sentence says.',
            'ok',
          )}
          {scenario(
            'Next logs in on day 88',
            'Sees it once, 2 days left',
            'Both milestones are overdue. Only the more urgent one is shown and both are marked seen — two modals back to back would be the thing §4.2 forbids, arriving all at once.',
            'ok',
          )}
          {scenario(
            'Dismisses both unread',
            'Banner only',
            'Each milestone is spent. On a trial the banner stops being dismissible under two days and carries it. On a subscription there is no banner at all.',
            'thin',
          )}
          {scenario(
            'Never logs in',
            'Nothing',
            'The expired modal is the first thing they read, after the fact. No in-product warning can reach someone who is not in the product.',
            'none',
          )}
        </div>

        <div className="flex gap-10 border-t border-[color:var(--border-default)] pt-5">
          <div className="w-[540px] space-y-3">
            <div className="rounded-lg border border-[#fee685] bg-[#fffbeb] px-4 py-3">
              <p className="font-bold text-[12px] text-[#973c00]">
                A subscriber gets no banner — found 10 Dec
              </p>
              <p className="mt-1.5 text-[12px] text-[#973c00] leading-relaxed">
                <span className="font-mono text-[12px]">TrialBanner</span> returns nothing for a subscribed tenant;
                it is drawn for the trial and for the expired states only. So the trial has a backstop the
                subscription does not: a trial admin who dismisses both popups still meets a banner that will not go
                away under two days, while a subscription admin who does the same meets silence and then the expired
                modal. The subscription needs the same final-stretch banner, and that is a change to a component
                already built rather than a new one.
              </p>
            </div>
          </div>

          <div className="w-[540px] space-y-3">
            <p className="font-bold text-[14px] text-[color:var(--text-primary)]">The last row is not a design problem</p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              Decision 11 dropped the reminder emails because "an in-product pop-up is considered enough". The bottom
              row is the case where it is not, and no arrangement of modals fixes it — the billing admin may simply
              not open the product between now and the date.
            </p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              There is no self-serve checkout, and every commercial action in this product already ends at the
              Account Manager. So the real safety net for a renewal is the AM's own calendar, outside the product
              entirely. That is probably the right answer for an enterprise product — but it has to be someone's
              job at Dragonpass rather than an assumption, because if nobody owns the chase, the tenant lapses in
              silence and the first anyone hears of it is a complaint.
            </p>
            <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
              The alternative is to put one email back at a single milestone, which reverses part of decision 11.
              Either is defensible; drifting into neither is not.
            </p>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

// ---- the banner, extended to a lapsing subscription ----
//
// TrialBanner returns null for `subscribed`, so the trial has a backstop the
// subscription does not. The fix is one more state in a component that already
// exists, not a new component: the same strip, the same mark on the left, the
// same single action on the right, and one more set of words.
//
// The banner is the continuous presence and the popup is the interrupt. They
// begin together — 30 days out for a subscription, when the first milestone
// becomes due — so whoever dismisses the modal still has the strip, and
// whoever never meets the modal still has the strip.

function BannerRow({ badge, lead, trail, locked }: {
  badge: ReactNode;
  lead: string;
  trail?: string;
  locked: boolean;
}) {
  return (
    <div className="flex w-[1360px] items-center gap-3 border-b border-[color:var(--border-default)] bg-white px-6 py-2.5">
      {badge}
      <p className="min-w-0 text-[14px] text-[color:var(--text-primary)]">
        {trail ? (
          <>
            <span className="font-semibold">{lead}</span> <span className="text-[color:var(--text-secondary)]">{trail}</span>
          </>
        ) : (
          lead
        )}
      </p>
      <div className="ml-auto flex h-9 shrink-0 items-center gap-1">
        <span className="font-semibold text-[14px] text-[color:var(--text-primary)]">Talk to your Account Manager</span>
        {!locked && (
          <span className="flex h-9 w-9 items-center justify-center rounded-md">
            <X size={16} className="text-[color:var(--text-secondary)]" />
          </span>
        )}
      </div>
    </div>
  );
}

const BADGE_BASE =
  "inline-flex items-center rounded-[10px] h-[18px] px-[7px] text-[10px] leading-none font-semibold uppercase tracking-wide whitespace-nowrap bg-[#fef3c6] text-[#973c00]";

function ClockBadge({ word, days }: { word: string; days: number }) {
  return (
    <span className={BADGE_BASE}>
      {word} · <span className="tabular-nums mx-[0.25em]">{days}</span>
      {days === 1 ? 'day left' : 'days left'}
    </span>
  );
}

function SubscriptionBanner() {
  const label = (text: string, tag?: string) => (
    <div className="mb-1.5 mt-4 flex items-baseline gap-2 first:mt-0">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--text-disabled)]">{text}</span>
      {tag && <span className="text-[12px] text-[color:var(--text-disabled)]">{tag}</span>}
    </div>
  );

  return (
    <Sheet
      title="The banner, extended to a lapsing subscription"
      note="One more state in a component that already exists. The strip, the mark and the action are unchanged; only the words and the one word in the badge are new."
    >
      <div>
        {label('Trial', 'today')}
        <BannerRow
          badge={<ClockBadge word="Trial" days={42} />}
          lead="Your PRO trial ends on 24 March. Exporting, sharing and usage alerts are open until then."
          locked={false}
        />

        {label('Trial', 'final day — the dismiss is gone')}
        <BannerRow
          badge={<ClockBadge word="Trial" days={1} />}
          lead="Your PRO trial ends tomorrow. Exporting, sharing and usage alerts are open until then."
          locked
        />

        {label('Subscription', 'new — appears 30 days out')}
        <BannerRow
          badge={<ClockBadge word="PRO" days={30} />}
          lead="Your PRO subscription ends on 9 April. Renew to keep exporting, sharing and usage alerts."
          locked={false}
        />

        {label('Subscription', 'new — final day')}
        <BannerRow
          badge={<ClockBadge word="PRO" days={1} />}
          lead="Your PRO subscription ends tomorrow. Renew to keep exporting, sharing and usage alerts."
          locked
        />

        {label('Expired', 'today, unchanged')}
        <BannerRow
          badge={<PaidMark />}
          lead="Your PRO subscription ended on 14 January."
          trail="Exporting, sharing and usage alerts stopped that day. Nothing else changed."
          locked
        />
      </div>

      <div className="mt-7 flex gap-10 border-t border-[color:var(--border-default)] pt-5">
        <div className="w-[650px] space-y-2.5">
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">Thirty days, not the whole subscription.</span> A strip
            present for a year is wallpaper, and the component's own note says it is not a reminder schedule. It
            appears at the moment the first popup becomes due, so the two are one event with two surfaces: the modal
            interrupts once, the strip stays until the date.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">One dismissal rule, both states.</span>{' '}
            <span className="font-mono text-[12px]">daysLeft &gt; 1</span> already governs the trial, and it governs
            this unchanged: dismissible until the last two days, then not. Pinning a subscription&rsquo;s strip earlier
            was tempting — by day 2 nobody can get finance to move — but pinning it is about not being surprised, and
            the thing that asks for action is the popup at 7 days. One rule is also one rule to explain.
          </p>
        </div>

        <div className="w-[650px] space-y-2.5">
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The badge gains a word, not a colour.</span> Amber is
            already the product's token for a real but time-bound state, which is exactly what a subscription in its
            final month is. <span className="font-mono text-[12px]">TrialBadge</span> takes the word as a prop and
            reads <span className="font-semibold">PRO · 30 days left</span>; everything else about it, the
            tabular-nums included, is untouched.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The action needs nothing.</span>{' '}
            <span className="font-mono text-[12px]">UpgradeCta</span> is deliberately one string for every gated
            state, and the comment above it says why: a second, friendlier-sounding route on one screen is exactly
            what it exists to prevent. A renewing subscriber ends at the same Account Manager as everyone else.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
            <span className="font-semibold text-[color:var(--text-primary)]">The whole change in code.</span> The guard at line 45
            stops returning <span className="font-mono text-[12px]">null</span> for a subscribed tenant inside the
            final stretch, <span className="font-mono text-[12px]">running</span> becomes a three-way, and one copy
            function joins <span className="font-mono text-[12px]">bannerTrial</span>.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

export const paidMarksFrames: Frame[] = [
  {
    id: 'paid-set',
    title: 'The component set',
    description: 'PRO badge, ADD-ON badge, TRIAL badge, lock and upgrade CTA — built once, reused everywhere.',
    category: 'Foundations',
    render: () => <MarkSet />,
  },
  {
    id: 'paid-states',
    title: 'State board',
    description: 'Five paid controls across five tenant states. What developers build from.',
    category: 'States',
    render: () => <StateBoard />,
  },
  {
    id: 'paid-stability',
    title: 'Icon buttons hold their place',
    description: 'The crown sits inside the button, so a gated icon is in the same spot for every tenant.',
    category: 'States',
    render: () => <IconStability />,
  },
  {
    id: 'paid-rules',
    title: 'Rules that must not be broken',
    description: '§4.2 — what the mark may do to a control, and what it may never do.',
    category: 'States',
    render: () => <Rules />,
  },
  {
    id: 'paid-free-shell',
    title: 'Analytics, free — a badge on every widget',
    description: 'KPI card, chart and table: every widget exports, so every widget is marked.',
    category: 'States',
    render: () => <AnalyticsShell state="free" />,
  },
  {
    id: 'paid-free-density',
    title: 'Free — a badge on every widget, and why it stays quiet',
    description: 'Where the marks are, what they cost, and the three things the free state does not do.',
    category: 'States',
    render: () => <FreeDensity />,
  },
  {
    id: 'paid-trial',
    title: 'Trial — the only state with a clock',
    description: 'The same page a subscriber sees, for ninety days, and the one strip that says so.',
    category: 'States',
    render: () => <TrialState />,
  },
  {
    id: 'paid-subscribed',
    title: 'Subscribed — the state that renders nothing',
    description: 'Every commercial surface for a paying tenant, and the one that shows them anything.',
    category: 'States',
    render: () => <SubscribedState />,
  },
  {
    id: 'paid-lapsed-diff',
    title: 'Subscription expired — three strings apart',
    description: 'The whole difference between a lapsed trial and a lapsed subscription, read out of the copy.',
    category: 'States',
    render: () => <LapsedDiff />,
  },
  {
    id: 'paid-banner-shell',
    title: 'The banner in place — on trial',
    description: 'Analytics during a trial: real top bar, real rail, banner spanning the window.',
    category: 'Banner',
    render: () => <AnalyticsShell state="trial" />,
  },
  {
    id: 'paid-banner-shell-expired',
    title: 'The banner in place — expired',
    description: 'The same page the day after: the strip, and the marks it explains, together.',
    category: 'Banner',
    render: () => <AnalyticsShell state="trial-expired" />,
  },
  {
    id: 'paid-banner',
    title: 'The trial banner — states',
    description: 'All four states full-bleed, the dismiss rule, and why it carries no colour.',
    category: 'Banner',
    render: () => <BannerSpec />,
  },
  {
    id: 'paid-plan-page',
    title: 'Settings → Plan — the page',
    description:
      'Where the plan lives: its own row in the Settings list, the card, and nothing else on the page.',
    category: 'Settings',
    render: () => <PlanPage />,
  },
  {
    id: 'paid-plan',
    title: 'Settings → Plan',
    description: 'Where plan and trial information lives, in all five tenant states.',
    category: 'Settings',
    render: () => <PlanSpec />,
  },
  {
    id: 'paid-plan-why',
    title: 'Settings → Plan — what changed',
    description: 'The §6.3 status model after decision 8, and the two things the block never offers.',
    category: 'Settings',
    render: () => <PlanRationale />,
  },
  {
    id: 'paywall-offer',
    title: 'Paywall — the offer',
    description: 'What a free tenant sees on a blocked click, and the five titles behind it.',
    category: 'Paywall',
    render: () => <PaywallOffer />,
  },
  {
    id: 'paywall-progress',
    title: 'Paywall — confirming and failure',
    description: '§6.4 steps 2 and 5. The modal waits, and a failure consumes no trial.',
    category: 'Paywall',
    render: () => <PaywallProgress />,
  },
  {
    id: 'paywall-expired',
    title: 'Paywall — expired',
    description: 'Lapsed trial and lapsed subscription: one layout, two sets of words.',
    category: 'Paywall',
    render: () => <PaywallExpired />,
  },
  {
    id: 'share-modal',
    title: 'Share — the entitled side of the click',
    description: 'What the Share row opens once the tenant may use it: range, expiry, link.',
    category: 'Share',
    render: () => <ShareModal />,
  },
  {
    id: 'share-snapshot',
    title: 'The shared snapshot — what the viewer sees',
    description:
      'The page the link opens, for someone with no account: one dashboard, the sharer\u2019s period, no rail, no marks, nothing to click.',
    category: 'Share',
    render: () => <SharedSnapshot expires="2027-03-07" />,
  },
  {
    id: 'share-expired',
    title: 'The shared snapshot — a link that has run out',
    description:
      'Expiry is in the design, so this is the state it produces. A deleted dashboard shows the same page under \u201cThis link is no longer available\u201d.',
    category: 'Share',
    render: () => <SharedSnapshot expires="2026-11-14" />,
  },
  {
    id: 'export-table',
    title: 'Export Management \u2014 the list',
    description: 'Where every export lands: what a row says, and the page before anything has been exported.',
    category: 'Share',
    render: () => <ExportTable />,
  },
  {
    id: 'export-modal',
    title: 'Export \u2014 the two questions',
    description: 'One modal for every export entry: file type, formatting, and what Export actually does.',
    category: 'Share',
    render: () => <ExportModal />,
  },
  {
    id: 'export-tray',
    title: 'Where an export ends up',
    description: 'Export creates a task, so the result is a file in a corner, not a toast.',
    category: 'Share',
    render: () => <ExportTray />,
  },
  {
    id: 'alerts-before-after',
    title: 'Usage alerts \u2014 the controls move into a modal',
    description:
      'The card today against the card proposed: six controls inline, or a summary with one gated button.',
    category: 'Exploration',
    render: () => <AlertsBeforeAfter />,
  },
  {
    id: 'alerts-states',
    title: 'Usage alerts \u2014 the four states',
    description:
      'Free, trial, PRO and expired. What expiry stops, what it keeps, and why alerts are the one thing that does not survive it.',
    category: 'Exploration',
    render: () => <AlertsStateBoard />,
  },
  {
    id: 'alerts-modal',
    title: 'Usage alerts \u2014 what the button opens',
    description:
      'Every control from the card, one Save, one Cancel \u2014 and why the button says Manage in every state.',
    category: 'Exploration',
    render: () => <AlertsModal />,
  },
  {
    id: 'alerts-dependency',
    title: 'Usage alerts \u2014 two rules, whichever container ships',
    description:
      'What is live follows what is on; Save commits everything, toggle position included. Product rules, not commercial ones.',
    category: 'Exploration',
    render: () => <AlertsDependency />,
  },
  {
    id: 'alerts-fallback',
    title: 'Usage alerts \u2014 the fallback, and the one we are building',
    description:
      'Yasin\u2019s 14 Dec option, settled 16 Dec as the one to build: the card untouched, one mark, nothing disabled.',
    category: 'Exploration',
    render: () => <AlertsFallback />,
  },
  {
    id: 'alerts-options',
    title: 'Usage alerts \u2014 the two options, against the same questions',
    description:
      'Fallback against restructure on the mark, the gated control, what a subscriber meets and the build.',
    category: 'Exploration',
    render: () => <AlertsOptions />,
  },
  {
    id: 'seats-context',
    title: 'Team seats \u2014 where the mark goes',
    description:
      'Settings \u2192 Team Management at the limit: the crown in the Invite button, the hint beneath it, and the count that now carries its ceiling.',
    category: 'Exploration',
    render: () => <SeatsInContext />,
  },
  {
    id: 'seats-states',
    title: 'Team seats \u2014 the five states',
    description:
      'Free under and at the limit, trial, PRO and lapsed over the limit \u2014 with why the trial is excluded and why nobody loses a colleague.',
    category: 'Exploration',
    render: () => <SeatStateBoard />,
  },
  {
    id: 'seats-paywall',
    title: 'Team seats \u2014 the one paywall with no trial',
    description:
      'The seat paywall sends the tenant to their Account Manager, and says plainly that the trial does not raise the limit.',
    category: 'Exploration',
    render: () => <SeatPaywall />,
  },
  {
    id: 'expiry-popup',
    title: 'Before expiry \u2014 one popup, two sets of words',
    description:
      'The trial and subscription variants side by side: the expired modal\u2019s own two lists, in the future tense.',
    category: 'Exploration',
    render: () => <ExpiryPopupFrame />,
  },
  {
    id: 'expiry-firing',
    title: 'Before expiry \u2014 when it fires',
    description:
      'Two milestones across a trial, each firing once per admin \u2014 the two rules that were rejected, and the days the team configures.',
    category: 'Exploration',
    render: () => <ExpiryFiringRule />,
  },
  {
    id: 'expiry-reach',
    title: 'Before expiry \u2014 what if the admin never sees it',
    description:
      'Milestones wait for the admin rather than firing on a date \u2014 and the one case no modal can fix, plus the subscriber who has no banner.',
    category: 'Exploration',
    render: () => <ExpiryReach />,
  },
  {
    id: 'banner-subscription',
    title: 'The banner, extended to a lapsing subscription',
    description:
      'The five banner states side by side \u2014 two of them new \u2014 and the whole change expressed as one guard, one word and one string.',
    category: 'Exploration',
    render: () => <SubscriptionBanner />,
  },
];
