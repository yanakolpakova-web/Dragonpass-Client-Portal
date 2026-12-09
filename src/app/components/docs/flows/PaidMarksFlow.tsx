import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Download, Share2, X, AlertCircle, MoreVertical, Plus, Edit2, Trash2, Crown, Lock } from 'lucide-react';
import { ExportIcon } from '../../shared/actionIcons';
import type { Frame } from '../types';
import type { PaidState } from '../../shared/paidState';
import { PaidControl, PaidMark, PaidLock } from '../../shared/PaidMark';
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
import { DateRangeSelector } from '../../shared/DateRangeSelector';
import { CONTROL_BASE, CONTROL_OPEN } from '../../shared/fieldStyles';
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

function Sheet({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div
      style={{ width: 1440, height: 900 }}
      className="bg-white flex flex-col overflow-hidden font-['Cabin',sans-serif]"
    >
      <div className="shrink-0 px-10 pt-9 pb-5 border-b border-[#e5e7eb]">
        <h1 className="font-bold text-[22px] text-[#0a2333]">{title}</h1>
        {note && <p className="mt-1.5 text-[12px] text-[#6a7282] max-w-[960px]">{note}</p>}
      </div>
      <div className="flex-1 overflow-hidden px-10 py-8">{children}</div>
    </div>
  );
}

function Spec({ name, rule, children }: { name: string; rule: string; children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <div className="h-[92px] flex items-center justify-center rounded-xl border border-[#e5e7eb] bg-[#f9fafb]">
        {children}
      </div>
      <p className="mt-3 font-bold text-[13px] text-[#0a2333]">{name}</p>
      <p className="mt-1 text-[11px] text-[#6a7282] leading-relaxed">{rule}</p>
    </div>
  );
}

// ---- exploration marks, 8 Dec. Not the product ----
//
// The shipping PaidMark is the word PRO alone. Both marks below put a tier
// glyph on it, the way GitLab's Pajamas tier badge does — a violet pill with a
// seal and the tier name, and an icon-only variant of the same pill.
//
// Crown, out of Lucide's candidates. Star is already the universal "favourite",
// Sparkles has become the AI glyph, Award and Medal read as a certification
// rather than a plan, and Gem is the one real runner-up. Crown says "higher
// tier" with no second meaning and keeps a clear silhouette at 11px.
const TIER_BADGE =
  "inline-flex items-center rounded-[10px] h-[18px] px-[7px] text-[10px] leading-none font-semibold uppercase tracking-wide font-['Cabin',sans-serif] whitespace-nowrap bg-[#ede9fe] text-[#5b21b6]";

/**
 * Alternative 1's badge: glyph, then the word, in the shipping badge's own box
 * and colours.
 *
 * Once access has lapsed the lock *replaces* the crown rather than joining it.
 * Two 11px glyphs inside an 18px pill read as one smudge, and of the two it is
 * the lock that carries the state.
 */
function TierMark({ locked = false, className = '' }: { locked?: boolean; className?: string }) {
  const Glyph = locked ? Lock : Crown;
  return (
    <span className={`${TIER_BADGE} ${className}`}>
      <Glyph size={11} strokeWidth={2.5} aria-hidden className="mr-[3px] -ml-[1px] shrink-0" />
      PRO
    </span>
  );
}

/**
 * Alternative 2's badge: the same pill reduced to the glyph, pinned to the
 * top-right corner of an icon-only button.
 *
 * `title` is not decoration — Pajamas asks for a tooltip naming the tier
 * wherever the icon-only badge is used, since the glyph alone never says which
 * plan. The white ring lifts it off the button's own border.
 */
function CornerTierMark({ locked = false }: { locked?: boolean }) {
  const Glyph = locked ? Lock : Crown;
  return (
    <span
      title="PRO"
      aria-label="PRO"
      className="absolute -top-1 -right-1 z-10 w-[17px] h-[17px] flex items-center justify-center rounded-full bg-[#ede9fe] text-[#5b21b6] ring-2 ring-white"
    >
      <Glyph size={10} strokeWidth={2.5} aria-hidden />
    </span>
  );
}

/**
 * The expired banner as option C would leave it: the same strip, wearing the
 * alternative badge instead of the product's locked pill.
 *
 * It mirrors TrialBanner's expired branch rather than taking a prop on it —
 * this is a proposal, and the product component should not grow an option for
 * a mark that may never ship. The words come from the same copy module, so the
 * two cannot drift apart.
 */
function AltExpiredBanner() {
  return (
    <div className="shrink-0 w-full flex items-center gap-3 bg-white border-b border-[#e2e8f0] px-6 py-2.5 font-['Cabin',sans-serif]">
      <TierMark />
      <p className="min-w-0 text-[13px] text-[#0a2333]">
        <span className="font-semibold">{expiredLead('trial-expired', '14 January')}</span>{' '}
        <span className="text-[#586e7d]">{EXPIRED_CONSEQUENCE}</span>
      </p>
      <div className="ml-auto shrink-0 flex items-center gap-1 h-9">
        <UpgradeCta />
        <span className="w-9 h-9 flex items-center justify-center rounded-md">
          <X size={16} className="text-[#45556c]" />
        </span>
      </div>
    </div>
  );
}

/** Which mark a frame is drawing: the product's, or one of the two alternatives. */
type MarkStyle = 'word' | 'tier' | 'corner';

// ---- the five paid entries, as they really sit on their screens ----

function MetricExport({
  state,
  markStyle = 'word',
  lockMarks = true,
}: { state: PaidState; markStyle?: MarkStyle; lockMarks?: boolean }) {
  const mark = lockMarks ? markFor(state) : markFor(state) === 'none' ? 'none' : 'badge';
  const button = (
    <button
      type="button"
      aria-label="Export this metric"
      className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
    >
      <ExportIcon size={16} className="text-[#45556c]" />
    </button>
  );

  // Both alternatives mark a widget the same way, because the rule is about
  // the control and not about the frame: a widget's export is an icon with no
  // label, so there is nothing for a worded badge to sit beside, and the mark
  // goes in the corner. The corner needs no reserved slot either — it sits on
  // top of the button rather than beside it, so the icon never moves between
  // states, which is the whole reason PaidControl's float slot exists.
  if (markStyle !== 'word') {
    return (
      <span className="relative inline-flex shrink-0">
        {button}
        {mark !== 'none' && <CornerTierMark locked={mark === 'lock'} />}
      </span>
    );
  }

  return (
    <PaidControl state={state} float>
      {button}
    </PaidControl>
  );
}

function HeaderIcon({
  state,
  icon: Icon,
  label,
}: { state: PaidState; icon: typeof ExportIcon; label: string }) {
  return (
    <PaidControl state={state} float>
      <button
        type="button"
        aria-label={label}
        className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
      >
        <Icon size={16} className="text-[#45556c]" />
      </button>
    </PaidControl>
  );
}

// A labelled button carries its marks *inside* the border: lock, label, badge.
function LabelledExport({ state, label }: { state: PaidState; label: string }) {
  return (
    <Button variant="ghost">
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
    where: 'Analytics · page header',
    render: s => <HeaderIcon state={s} icon={ExportIcon} label="Export this page" />,
  },
  {
    label: 'Page share',
    where: 'Analytics · page header',
    render: s => <HeaderIcon state={s} icon={Share2} label="Share this page" />,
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
      note="Five marks carry every commercial difference in the product. Built once, reused in every module — §4 allows no new colour, no new badge shape and no per-module variant."
    >
      <div className="grid grid-cols-5 gap-6">
        <Spec name="PRO badge" rule="Right of the label, menu item or card title. Never replaces the label. 10px caps, 4px/7px padding, 10px radius.">
          <PaidMark />
        </Spec>
        <Spec name="ADD-ON badge" rule="Same slots as PRO. Transparent fill, 1px dark outline, so it reads as a different category rather than a louder PRO. Never beside PRO on one element.">
          <PaidMark level="addon" />
        </Spec>
        <Spec name="TRIAL badge" rule="Page header and Settings → Plan only. Never on a button, never repeated per card. The only mark left while a trial runs.">
          <TrialBadge daysLeft={67} />
        </Spec>
        <Spec name="Lock" rule="Appears once access has lapsed, inside the badge rather than beside the control — one mark, not two competing glyphs. Navy, never an alarm colour on an enabled control.">
          <span className="inline-flex items-center gap-1.5">
            <ExportIcon size={14} className="text-[#45556c]" />
            <span className="text-[13px] text-[#0a2333]">Export</span>
            <PaidMark locked />
          </span>
        </Spec>
        <Spec name="Upgrade CTA" rule="The one route out of every gated state. Always the account manager — there is no in-product request flow left to offer.">
          <UpgradeCta />
        </Spec>
      </div>

      <div className="mt-10 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-6 py-5">
        <p className="font-bold text-[13px] text-[#0a2333]">Why PRO is violet, and why it is the only violet</p>
        <p className="mt-1.5 text-[12px] text-[#6a7282] leading-relaxed max-w-[1000px]">
          Every other hue in the badge vocabulary already means something: green is CONFIRMED and
          ENTITLEMENT, amber is PENDING, TEST and the trial itself, red is CANCELLED, blue is the{' '}
          <span className="text-[#0a2333] font-semibold">UNLIMITED</span> entitlement, grey is INACTIVE and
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
    <div className="rounded-xl border border-[#e5e7eb] bg-white px-4 py-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] text-[#6a7282]">Redemptions</p>
        <MetricExport state={state} />
      </div>
      <p className="mt-1 font-bold text-[22px] text-[#0a2333] tabular-nums">12,480</p>
    </div>
  );
}

function StateBoard() {
  return (
    <Sheet
      title="State board — five controls × five states"
      note="Three visuals across five states: badge, nothing, lock + badge. The two expired columns are identical on screen and differ only in the copy behind the click — the detail most likely to be missed in review, and the reason this board exists."
    >
      <div className="overflow-hidden rounded-xl border border-[#e5e7eb]">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#f9fafb]">
              <th className="text-left px-5 py-3 border-b border-[#e5e7eb] w-[230px]">
                <span className="font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider">Control</span>
              </th>
              {STATES.map(s => (
                <th key={s.value} className="text-left px-5 py-3 border-b border-l border-[#e5e7eb]">
                  <span className="font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider">{s.label}</span>
                  <span className="block mt-0.5 font-normal normal-case tracking-normal text-[11px] text-[#9ca3af]">
                    {s.note}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONTROLS.map((c, i) => (
              <tr key={i} className="border-b border-[#e5e7eb] last:border-b-0">
                <td className="px-5 py-4 align-middle">
                  <p className="text-[13px] text-[#0a2333]">{c.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#9ca3af]">{c.where}</p>
                </td>
                {STATES.map(s => (
                  <td key={s.value} className="px-5 py-4 border-l border-[#e5e7eb] align-middle">
                    {c.render(s.value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-start gap-8">
        <p className="text-[12px] text-[#6a7282] leading-relaxed max-w-[620px]">
          Export Management is absent on purpose. All exports now land there, including the free
          benefit activation download, so the module carries no mark and no locked page — the PRO tag
          moved onto the Orders Export button alone.
        </p>
        <p className="text-[12px] text-[#6a7282] leading-relaxed max-w-[620px]">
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
        <Button variant="ghost" className="opacity-50 cursor-not-allowed">
          <ExportIcon size={14} />
          <span>Export</span>
        </Button>
      ),
      bannedNote: 'Disabled state, reduced opacity, or hiding the control from free tenants.',
    },
    {
      allowed: (
        <span className="inline-flex items-center gap-1.5">
          <ExportIcon size={14} className="text-[#45556c]" />
          <span className="text-[13px] text-[#0a2333]">Export</span>
          <PaidMark locked />
        </span>
      ),
      allowedNote: 'Lock and badge together once access lapses. The control still opens the modal.',
      banned: (
        <span className="inline-flex items-center gap-1.5 text-[#9ca3af]">
          <span className="text-[13px]">Export</span>
          <span className="text-[11px] italic">hover to see why</span>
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
            <p className={`font-bold text-[15px] ${col === 'Allowed' ? 'text-[#0a2333]' : 'text-[#dc2626]'}`}>{col}</p>
            <div className="mt-4 space-y-4">
              {rows.map((r, i) => (
                <div key={i} className="rounded-xl border border-[#e5e7eb] bg-white px-6 py-5">
                  <div className="h-[52px] flex items-center">{col === 'Allowed' ? r.allowed : r.banned}</div>
                  <p className="mt-1 text-[12px] text-[#6a7282] leading-relaxed">
                    {col === 'Allowed' ? r.allowedNote : r.bannedNote}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-6 py-5">
        <p className="font-bold text-[13px] text-[#0a2333]">Export and Download are different actions</p>
        <p className="mt-1 text-[12px] text-[#6a7282] leading-relaxed max-w-[1000px]">
          Different words and different glyphs, so the difference is visible before the click rather than after it.
          Only one of the two is paid.
        </p>
        <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed max-w-[1000px]">
          Export is lucide&rsquo;s <span className="text-[#0a2333] font-semibold">file-down</span> on every entry it has,
          labelled or icon-only — a document with an arrow coming out of it, which is what an export produces. Download
          keeps the plain arrow: a document with an arrow <span className="text-[#0a2333]">makes</span> a file, a bare
          arrow <span className="text-[#0a2333]">moves</span> one that already exists.
        </p>
        <div className="mt-4 flex items-start gap-10">
          <div className="flex items-center gap-3">
            <Button variant="ghost">
              <ExportIcon size={14} />
              <span>Export</span>
            </Button>
            <span className="text-[12px] text-[#6a7282] max-w-[280px] leading-relaxed">
              Queues a task in Export Management; the file arrives there. <span className="text-[#0a2333]">Paid.</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost">
              <Download size={14} />
              <span>Download Template</span>
            </Button>
            <span className="text-[12px] text-[#6a7282] max-w-[280px] leading-relaxed">
              Hands the file straight to the browser, now. <span className="text-[#0a2333]">Free</span> — and so is the
              per-row Download inside Export Management.
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-6 py-5">
        <p className="font-bold text-[13px] text-[#0a2333]">During the trial, every mark comes off</p>
        <div className="mt-3 flex items-center gap-6">
          <LabelledExport state="trial" label="Export" />
          <MetricExport state="trial" />
          <span className="text-[12px] text-[#6a7282]">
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
          <div className="overflow-hidden rounded-xl border border-[#e5e7eb]">
            <div className="grid grid-cols-[180px_1fr_110px_120px] gap-4 bg-[#f9fafb] px-4 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Moment</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">The banner</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Controls</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Plan row</p>
            </div>
            {MOMENTS.map(m => (
              <div
                key={m.when}
                className="grid grid-cols-[180px_1fr_110px_120px] gap-4 items-center px-4 py-3 border-t border-[#e5e7eb]"
              >
                <div>
                  <p className="text-[13px] text-[#0a2333]">{m.when}</p>
                  <p className="mt-0.5 text-[11px] text-[#9ca3af]">{m.note}</p>
                </div>
                <p className="text-[12px] text-[#6a7282] leading-relaxed">{m.strip}</p>
                <MetricExport state={m.mark} />
                <div>{m.plan}</div>
              </div>
            ))}
          </div>

          <p className="mt-5 font-bold text-[13px] text-[#0a2333]">The countdown exists twice, and nowhere else</p>
          <p className="mt-1.5 text-[12px] text-[#6a7282] leading-relaxed">
            Banner and plan row carry the same <span className="text-[#0a2333] font-semibold">TrialBadge</span>, and
            between them that is the whole countdown — §4.2 forbids one per card, so no card ever counts down. The
            digits are tabular, so the badge holds still from day to day; it steps narrower at 99 and again at 9, and
            reads <span className="text-[#0a2333]">day</span> rather than days on the last one.
          </p>
          <div className="mt-3 flex items-center gap-3">
            {[90, 30, 7, 1].map(d => (
              <TrialBadge key={d} daysLeft={d} />
            ))}
          </div>

          <p className="mt-4 font-bold text-[13px] text-[#0a2333]">
            Dismissed, a trialist&rsquo;s page is a subscriber&rsquo;s page
          </p>
          <div className="mt-2 overflow-hidden rounded-xl border border-[#e5e7eb]">
            <p className="bg-[#f9fafb] px-5 py-1.5 text-[11px] text-[#6a7282]">Day 67 — the strip is there</p>
            <TrialBanner state="trial" daysLeft={67} date="14 January" />
            <p className="bg-[#f9fafb] px-5 py-1.5 text-[11px] text-[#6a7282]">Day 67 — dismissed on day 90</p>
            <div className="px-6 py-3 text-[13px] text-[#9ca3af]">
              Nothing. Every control below is bare, Analytics is whole, and no surface on screen separates this tenant
              from one who has paid.
            </div>
          </div>
          <p className="mt-1.5 text-[11px] text-[#9ca3af]">
            At panel width, so the sentence wraps — the documented narrow-window behaviour, not a second layout.
          </p>

          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">The flip is one day wide and total.</span> Between the
            third row and the fourth, every paid control goes from bare to locked at once — no winding down, no
            last-chance state, nothing greyed in advance. Files exported during the trial are unaffected: decision 5
            gives each one its own 30 days, which outlive the trial that produced it.
          </p>
        </div>

        <div className="w-[480px]">
          <p className="font-bold text-[15px] text-[#0a2333]">A trial that advertised itself would hide the product</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            The point of the trial is to let a tenant use the paid product as a paying tenant would. Badges on the
            controls during it would mean they never once see that product — they would spend 90 days looking at the
            advertisement instead. So the marks go quiet, and §4.2 gets the state it was written for.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">Nothing is metered</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            No counter, no allowance, no cap, and nothing stamped on an exported file. §3 gives the trial no metering
            and the interface invents none. An <span className="text-[#0a2333] font-semibold">ADD-ON</span> entry is
            the one exception and keeps its badge throughout: add-ons are sold per contract and the trial never covers
            them. None ships this release.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">The dismissed trial is the gap</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            Dismiss the strip on day 90 and the account says nothing until day 1 brings it back. That is the design
            working as specified — decision 11 removed the reminder emails and §6.2&rsquo;s 30/7/1-day milestones went
            with them — but the two decisions compound: a tenant can dismiss once and meet the lock with no warning
            they would recognise.
          </p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#dc2626] font-semibold">Worth raising, not worth fixing here.</span> Settings →
            Plan still holds the date, so the fact is never unavailable, only unasked-for. Anything stronger is a
            notification, and notifications were decided against as a whole rather than one at a time.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">One trial, and the interface says so once</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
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
    <div className="grid grid-cols-[190px_120px_1fr] gap-4 px-4 py-2.5 border-t border-[#e5e7eb]">
      <p className="text-[13px] text-[#0a2333]">{surface}</p>
      <p className="text-[13px] text-[#9ca3af]">{renders}</p>
      <p className="text-[12px] text-[#6a7282] leading-relaxed">{why}</p>
    </div>
  );

  return (
    <Sheet
      title="Subscribed — the state that renders nothing"
      note="§6.3's Active row: everything, no mark, no banner, expiry date visible in Settings. One surface shows a subscriber anything at all, and §5.6 is the reason the rest do not — no card, column, tab or filter is removed or added to make room for the commercial layer."
    >
      <div className="flex gap-10">
        <div className="w-[760px] shrink-0">
          <div className="rounded-xl border border-[#e5e7eb] overflow-hidden">
            <div className="grid grid-cols-[190px_120px_1fr] gap-4 bg-[#f9fafb] px-4 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Surface</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Renders</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Why</p>
            </div>
            {row('All five PRO controls', 'no mark', 'markFor returns none. The control is the control, exactly as a free tenant sees it minus the badge.')}
            {row('Trial banner', 'nothing', 'Returns null. There is no fact about the account to carry.')}
            {row('Paywall modal', 'never opens', 'isEntitled is true, so every click runs the action.')}
            {row('Settings → Plan', 'the PRO badge', 'The one place. §6.3 asks for the expiry date, and the badge names the plan.')}
            {row('An ADD-ON entry', 'the ADD-ON badge', '§3 gives add-ons no lifecycle: sold per contract, never covered by the trial, so the badge stays on for a subscriber too. None ships this release.')}
          </div>

          <p className="mt-4 font-bold text-[13px] text-[#0a2333]">The only surface, in full</p>
          <div className="mt-2">
            <PlanCard state="subscribed" date="14 January" accountManager={AM} />
          </div>
        </div>

        <div className="w-[480px]">
          <p className="font-bold text-[15px] text-[#0a2333]">The badge means the opposite here</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            On a control the violet pill means <span className="text-[#0a2333]">this needs PRO</span>. On the plan row
            it means <span className="text-[#0a2333]">you are on PRO</span>. One mark, two readings — and they never
            meet, because the only tenant who sees PRO on the plan row is the one who sees it on no control at all.
            Every other state puts Free or Trial in that row.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">No upgrade CTA</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            Talk to your Account Manager is the way out of a gated state, and a subscriber is not in one. Their manager
            is named in the row above, which is all the block owes them — and decision 12 leaves nothing to upgrade to.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">Nothing happens as the date approaches</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            A trial is announced for its whole life and escalates on the last day. A subscription runs silent to the
            end and then lapses. That asymmetry is deliberate — renewal is the account manager&rsquo;s business, it is
            usually automatic, and a countdown on a subscription that renews itself would alarm a tenant who has
            nothing to do.
          </p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#dc2626] font-semibold">Open, and never discussed.</span> It also means the first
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
          <div className="rounded-xl border border-[#e5e7eb] overflow-hidden">
            <div className="grid grid-cols-[150px_1fr] bg-[#f9fafb] border-b border-[#e5e7eb] px-4 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Where</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">What it says</p>
            </div>
            {rows.map((row, i) => (
              <div
                key={row.where}
                className={`grid grid-cols-[150px_1fr] px-4 py-3 ${i ? 'border-t border-[#e5e7eb]' : ''}`}
              >
                <p className="text-[12px] text-[#6a7282] pr-4">{row.where}</p>
                <div className="space-y-1.5">
                  <div className="flex items-start gap-2">
                    <span className="mt-[2px] shrink-0 w-[92px] text-[11px] font-semibold uppercase tracking-wider text-[#9ca3af]">
                      Lapsed trial
                    </span>
                    <span className="text-[13px] text-[#0a2333]">{row.trial}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="mt-[2px] shrink-0 w-[92px] text-[11px] font-semibold uppercase tracking-wider text-[#9ca3af]">
                      Lapsed sub.
                    </span>
                    <span className="text-[13px] text-[#0a2333]">{row.sub}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[12px] text-[#6a7282] leading-relaxed">
            Three branches, all of them in <code className="text-[#0a2333]">paywallCopy.ts</code>. The mark, the badge,
            the banner, the modal, the plan card and every gated control read the state and treat the two identically —{' '}
            <code className="text-[#0a2333]">markFor</code>, <code className="text-[#0a2333]">isEntitled</code> and{' '}
            <code className="text-[#0a2333]">offersTrial</code> each return one answer for both. That is the whole cost
            of the fifth state.
          </p>
        </div>

        <div className="w-[480px]">
          <p className="font-bold text-[15px] text-[#0a2333]">Why one visual</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            No tenant is ever in both states, so the two are never compared by anyone but us. A second visual would
            buy nothing a tenant could perceive and cost a second set of specimens, a second set of QA states and a
            second chance to drift. Settled 3 Dec: one expired visual, two copy variants.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">Neither is offered a trial — for different reasons</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            A lapsed trial is refused because the trial was taken. A lapsed subscription is refused because the tenant
            has already bought — and a buyer who skipped the trial still has an unused one. So{' '}
            <span className="text-[#0a2333] font-semibold">the expired modal says nothing about trials at all.</span>{' '}
            &ldquo;One trial per account&rdquo; is true in the offer and would be false here, and no copy should have
            to guess which tenant is reading it.
          </p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#dc2626] font-semibold">The second of those is an assumption, not a decision.</span>{' '}
            §2 settles one trial per account, which refuses the lapsed trial. Refusing a first trial to someone who
            paid instead of trialling is a commercial policy nobody has stated. The design takes the strict reading —{' '}
            <code className="text-[#0a2333]">offersTrial</code> is false for both — and the question is with Yasin.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">Where the sameness strains</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#dc2626] font-semibold">Share links after expiry</span> is still open, and it lands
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
    <div className={`grid grid-cols-[240px_200px_1fr] gap-4 px-4 py-2.5 ${last ? '' : 'border-b border-[#e5e7eb]'}`}>
      <p className="text-[13px] text-[#0a2333]">{entry}</p>
      <p className="text-[13px] text-[#6a7282]">{page}</p>
      <p className="text-[13px] text-[#0a2333] tabular-nums">{count}</p>
    </div>
  );

  return (
    <Sheet
      title="Free — a badge on every widget, and why it stays quiet"
      note="The resting state, and the one the whole commercial layer is built for. A free tenant sees no banner and no page-level notice; the badges on the controls are the entire telling, and clicking any one of them is the entire mechanism. How many there are is not a number the design gets to pick."
    >
      <div className="flex gap-10">
        <div className="w-[720px] shrink-0">
          <div className="rounded-xl border border-[#e5e7eb] overflow-hidden">
            <div className="grid grid-cols-[240px_200px_1fr] gap-4 bg-[#f9fafb] border-b border-[#e5e7eb] px-4 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Paid entry</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Page</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7282]">Badges on it</p>
            </div>
            {row('Widget export', 'Analytics · every widget', 'one each')}
            {row('Export', 'Analytics · ⋮ menu row', '1')}
            {row('Share', 'Analytics · ⋮ menu row', '1')}
            {row('Export orders', 'Order Management', '1')}
            {row('Export benefit activity', 'Benefit detail', '1', true)}
          </div>

          <div className="mt-3 flex gap-8">
            <div>
              <p className="font-bold text-[22px] text-[#0a2333] tabular-nums">1 : 1</p>
              <p className="text-[12px] text-[#6a7282]">badge per widget</p>
            </div>
            <div>
              <p className="font-bold text-[22px] text-[#0a2333] tabular-nums">34×18</p>
              <p className="text-[12px] text-[#6a7282]">each, in px</p>
            </div>
            <div>
              <p className="font-bold text-[22px] text-[#0a2333] tabular-nums">0.57%</p>
              <p className="text-[12px] text-[#6a7282]">of a twelve-widget page</p>
            </div>
          </div>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">The count is not the design&rsquo;s to choose.</span> Every
            widget exports — card, chart and table alike — so every widget carries a mark, and a dashboard holds as
            many as its owner put on it: twelve on the system Overview, whatever was dragged onto a custom one. There
            is no number to design for, only a ratio — which is the argument for a quiet badge, and it gets stronger as
            the dashboard grows. A mark that repeats without bound has to stay readable at any density. Repeated
            callouts stop being read and measurably slow down scanning a list.
          </p>

          <p className="mt-3 font-bold text-[13px] text-[#0a2333]">The badge goes on the rows, never on the ⋮</p>
          <div className="mt-2 flex items-start gap-10">
            <div>
              <div className="relative inline-block">
                <div className="static w-max min-w-[180px] bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1">
                  <DashboardMenu state="free" editable={false} inline />
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-[#9ca3af]">Free tenant · a system dashboard</p>
            </div>
            <div>
              <div className="w-max min-w-[180px] bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1">
                <DashboardMenu state="trial-expired" editable inline />
              </div>
              <p className="mt-1.5 max-w-[260px] text-[11px] text-[#9ca3af] leading-relaxed">
                Expired tenant · a dashboard built during the trial. Two paid rows, two free — which is why one
                mark on the ⋮ would be a lie.
              </p>
            </div>
          </div>

          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">Export Management carries no mark at all.</span> Decision 1
            made it free, so a free tenant lands on the product&rsquo;s own &ldquo;No export tasks yet&rdquo; empty
            state rather than §5.4&rsquo;s locked page, which went with that decision.
          </p>
        </div>

        <div className="w-[520px]">
          <p className="font-bold text-[15px] text-[#0a2333]">Share and Export are drawn where they are built</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            §5.1 puts both in the &ldquo;Analytics page header&rdquo;. The product puts them in the ⋮ menu below the
            tab strip, following its own rule — anything acting on one dashboard sits below the strip, because above
            the tabs nothing is specific to the open one. §5.1 reads as though it was written before dashboards became
            tabs. <span className="text-[#0a2333] font-semibold">Drawn the built way (Yana, 7 Dec);</span> its wording
            needs updating either way.
          </p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            Two marks are therefore behind a click — but a free tenant still sees the page is gated without opening
            anything, because every widget on it carries one.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">Why not one badge in the page header</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            §4.1 forbids it outright — &ldquo;if a page contains five paid actions, each action carries its own badge
            and the page header carries none&rdquo; — and the reason holds on its own: a tenant should know which
            control costs money <span className="text-[#0a2333]">before</span> clicking it.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">No banner for a free tenant</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            The banner belongs to a tenant with a clock running or one that has stopped. A free tenant has neither and{' '}
            <code className="text-[#0a2333]">TrialBanner</code> returns null for them. A mark on every widget is
            already a clearer statement than a strip saying the same thing in a sentence.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">One click is the whole mechanism</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            Any badge, any page: the control is live, the click opens the paywall, the trial starts and{' '}
            <span className="text-[#0a2333]">the action they were trying to take runs by itself.</span> Every mark on
            every page comes off at the same moment. That is why there is no &ldquo;Start free trial&rdquo; button in
            Settings — started from there, a trial begins with nothing happening.
          </p>

          <p className="mt-4 font-bold text-[15px] text-[#0a2333]">Still to confirm</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#dc2626] font-semibold">The ratio is a consequence of §5.1, not a choice.</span>{' '}
            &ldquo;Any card that exposes a download icon is a paid entry&rdquo;, and the product puts the icon on every
            widget. If Yasin would rather gate the dashboard once instead of each widget on it, that is his decision to
            make and the mark is unaffected either way — but §4.1 as written says each action carries its own.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// The ⋮ menu's two paid rows, drawn as DashboardActions draws them but with
// the marks in place and the menu held open.
//
// The badge goes on the rows, never on the ⋮ button. On a custom dashboard that
// menu also holds Edit dashboard and Delete dashboard, which are free, so one
// mark on the button would claim the whole menu costs money. A free tenant
// never sees that case — custom dashboards are PRO, so they have none, and
// every row in their menu is paid — but an expired tenant keeps the dashboards
// they built during the trial, and theirs is the menu that mixes the two.
const MENU_ROW =
  "w-full flex items-center gap-2.5 px-3 h-9 text-left text-[13px] font-['Cabin',sans-serif] whitespace-nowrap";

function DashboardMenu({
  state,
  editable,
  inline = false,
  markStyle = 'word',
  lockMarks = true,
}: {
  state: PaidState;
  editable: boolean;
  inline?: boolean;
  markStyle?: MarkStyle;
  lockMarks?: boolean;
}) {
  // The mark sits at the end of the row, after the label, where §5.1 puts it on
  // a labelled button — a menu row is a labelled control. It is pushed to the
  // right edge rather than hugging the text so the two rows' badges line up and
  // the row width does not change between states.
  const mark = lockMarks ? markFor(state) : markFor(state) === 'none' ? 'none' : 'badge';
  const paidRow = (icon: ReactNode, label: string) => (
    <div className={`${MENU_ROW} text-[#0a2333] justify-between gap-6`}>
      <span className="flex items-center gap-2.5">
        {icon}
        {label}
      </span>
      {mark !== 'none' &&
        (markStyle === 'word' ? (
          <PaidMark locked={mark === 'lock'} />
        ) : (
          <TierMark locked={mark === 'lock'} />
        ))}
    </div>
  );

  return (
    <div
      className={
        inline
          ? ''
          : 'absolute right-0 top-full mt-1 w-max min-w-[180px] bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50'
      }
    >
      {paidRow(<Share2 size={14} className="text-[#45556c]" />, 'Share')}
      {/* Export, not Download: this row creates a task in Export Management.
          DashboardActions still draws the download arrow — one line to fix
          whenever that file is next touched. */}
      {paidRow(<ExportIcon size={14} className="text-[#45556c]" />, 'Export')}
      {editable && (
        <>
          <div className={`${MENU_ROW} text-[#0a2333]`}>
            <Edit2 size={14} className="text-[#45556c]" />
            Edit dashboard
          </div>
          <div className="my-1 border-t border-[#e5e7eb]" />
          <div className={`${MENU_ROW} text-[#dc2626]`}>
            <Trash2 size={14} />
            Delete dashboard
          </div>
        </>
      )}
    </div>
  );
}

// Exploration, 8 Dec — not the product. The ⋮ menu opened out into the row:
// a divider matching the tab strip's, then the four actions the menu holds, as
// icon buttons in the menu's own glyphs. Share and Export carry the mark they
// carry inside the menu, which on a free tenant is two PRO badges standing in
// the row.
function ActionIconRow({ state, markStyle = 'corner' }: { state: PaidState; markStyle?: MarkStyle }) {
  const mark = markFor(state);

  const btn = (icon: ReactNode, label: string, danger = false) => (
    <span
      title={label}
      aria-label={label}
      className={`${CONTROL_BASE} w-9 h-9 flex items-center justify-center rounded-lg ${
        danger ? 'text-[#dc2626]' : 'text-[#45556c]'
      }`}
    >
      {icon}
    </span>
  );

  // Pajamas says to keep badges out of buttons, and with a labelled button that
  // is right. An icon-only button has no label for a badge to sit beside, and
  // a pill in the row doubles the control's width, so the corner is where it
  // goes — overlapping the border rather than displacing anything.
  const paid = (icon: ReactNode, label: string) =>
    markStyle === 'corner' ? (
      <span className="relative inline-flex shrink-0">
        {btn(icon, label)}
        {mark !== 'none' && <CornerTierMark locked={mark === 'lock'} />}
      </span>
    ) : (
      <PaidControl state={state}>{btn(icon, label)}</PaidControl>
    );

  return (
    <>
      {/* The tab strip's divider, same 1px and same 16px height. */}
      <span aria-hidden className="shrink-0 self-center mx-1 h-4 w-px bg-[#e5e7eb]" />
      {paid(<Share2 size={16} />, 'Share')}
      {paid(<ExportIcon size={16} />, 'Export')}
      {btn(<Edit2 size={16} />, 'Edit dashboard')}
      {btn(<Trash2 size={16} />, 'Delete dashboard', true)}
    </>
  );
}

// Analytics as the product is actually built: the page header carries the title
// alone, the dashboards are tabs, and everything that acts on the open tab —
// the grain, the range, Share and Export — sits in the row below the strip.
//
// §5.1 puts Share and Export in the "Analytics page header". The product puts
// them inside the ⋮ menu under the tab strip, following the rule that anything
// acting on one dashboard sits below the strip and never above it. Drawn the
// built way, per Yana, 7 Dec.
function AnalyticsShell({
  state,
  menuOpen = false,
  actions = 'menu',
  customTab,
  markStyle = 'word',
  lockMarks = true,
  banner,
}: {
  state: PaidState;
  menuOpen?: boolean;
  /** 'menu' is the product. 'row' is the exploration frame's alternative. */
  actions?: 'menu' | 'row';
  /** Opens a custom dashboard's tab instead of the first system one. */
  customTab?: string;
  /** Which badge every paid entry on the page wears. */
  markStyle?: MarkStyle;
  /** False draws option C: the control's mark never takes the lock. */
  lockMarks?: boolean;
  /** Replaces the product's banner, for a frame showing a different strip. */
  banner?: ReactNode;
}) {
  // Every widget carries its own export, so every widget carries its own mark —
  // a KPI card, a chart and a table alike. §5.1 says "any card that exposes a
  // download icon is a paid entry" and the product exposes one on all of them.
  const widget = (title: string, body: ReactNode, className = '') => (
    <div className={`rounded-xl border border-[#e5e7eb] bg-white px-5 py-3.5 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] text-[#6a7282]">{title}</p>
        {/* During a trial every paid control behaves as bought and carries no
            mark, which is exactly why the banner has to hold the fact alone.
            Free and expired put a mark on every one of these. */}
        <MetricExport state={state} markStyle={markStyle} lockMarks={lockMarks} />
      </div>
      {body}
    </div>
  );

  const kpi = (label: string, value: string) =>
    widget(label, <p className="mt-1 font-bold text-[22px] text-[#0a2333] tabular-nums">{value}</p>);

  const KPIS: [string, string][] = [
    ['Eligible Members', '12.4K'],
    ['Active Members', '8.9K'],
    ['Engagement Rate', '71.6%'],
  ];

  const TABS = ['Overview', 'User Engagement', 'Program Performance', 'Financial', 'Supply'];

  return (
    <DocFrame>
      <div className="flex flex-col overflow-hidden bg-[#f9fafb]" style={{ width: 1440, height: 900 }}>
        <TopBar />
        {banner ?? <TrialBanner state={state} daysLeft={67} date="14 January" />}
        <div className="flex flex-1 overflow-hidden">
          <IconNav activeView="dashboard" onNavigate={() => {}} />
          <main className="flex-1 flex flex-col overflow-hidden">
            {/* The real PageHeader: no surface of its own, no bottom border,
                and the title alone — above the tabs is page scope. */}
            <PageHeader title="Analytics" description="Your personalized overview and insights" />

            <div className="px-6 shrink-0">
              <div className="flex items-stretch border-b border-[#e5e7eb]">
                <div className="flex min-w-0 justify-start gap-0 -mb-px">
                  {TABS.map((tab, i) => (
                    <span
                      key={tab}
                      className={`flex-none px-4 py-2.5 text-[13px] border-b-2 ${
                        i === 0 && !customTab
                          ? 'border-b-[#0a2333] text-[#0a2333] font-semibold'
                          : 'border-b-transparent text-[#6a7282]'
                      }`}
                    >
                      {tab}
                    </span>
                  ))}
                  <span aria-hidden className="shrink-0 self-center mx-2 h-4 w-px bg-[#e5e7eb]" />
                  {customTab && (
                    <span className="flex-none px-4 py-2.5 text-[13px] border-b-2 border-b-[#0a2333] text-[#0a2333] font-semibold">
                      {customTab}
                    </span>
                  )}
                </div>
                {/* No badge: whether a custom dashboard is itself a paid entry
                    is question 4 to Yasin, unanswered. Drawn unmarked rather
                    than guessed at. */}
                <span className="shrink-0 self-center w-9 h-9 flex items-center justify-center rounded-md">
                  <Plus size={16} className="text-[#45556c]" />
                </span>
              </div>
            </div>

            {/* The open tab's dashboard: its name, and everything that acts on
                it — the grain and the range included, since each tab filters on
                its own. */}
            <div className="px-6 pt-4 shrink-0 flex items-center justify-between gap-4">
              <h2 className="font-bold text-[15px] text-[#0a2333] truncate">{customTab ?? 'Overview'}</h2>
              <div className="flex items-center gap-2 shrink-0">
                <GrainToggle />
                <DateRangeSelector />
                {actions === 'menu' ? (
                  <div className="relative">
                    <span
                      className={`${CONTROL_BASE} w-9 h-9 flex items-center justify-center rounded-lg ${
                        menuOpen ? CONTROL_OPEN : ''
                      }`}
                    >
                      <MoreVertical size={16} className="text-[#45556c]" />
                    </span>
                    {menuOpen && (
                      <DashboardMenu
                        state={state}
                        editable={!!customTab}
                        markStyle={markStyle}
                        lockMarks={lockMarks}
                      />
                    )}
                  </div>
                ) : (
                  <ActionIconRow state={state} markStyle={markStyle} />
                )}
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
                              className="text-left font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider pb-1"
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
                        <tr key={r[0]} className="border-t border-[#e5e7eb]">
                          {r.map((cell, i) => (
                            <td key={i} className="py-1.5 text-[13px] text-[#0a2333] tabular-nums">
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
        <p className="font-bold text-[13px] text-[#0a2333]">{label}</p>
        <p className="text-[11px] text-[#9ca3af]">{note}</p>
      </div>
      <div className="mt-1 border-t border-[#e5e7eb]">{banner}</div>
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
        <p className="px-10 text-[12px] text-[#9ca3af]">
          Free and subscribed render nothing: a free tenant is told by the badges on the controls, a subscriber has
          nothing to be told.
        </p>
      </div>

      <div className="mt-3 flex gap-10">
        <div className="w-[660px]">
          <p className="font-bold text-[15px] text-[#0a2333]">No corners, no side borders</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            The strip butts against the top bar and runs to both edges of the window, so it has nothing to round. Its
            only border is the one along the bottom, separating it from the rail and the page. Full window width is
            also what makes it a fact about the account: inside a page header it would read as a fact about Analytics,
            and would have to be repeated on every screen.
          </p>

          <p className="mt-5 font-bold text-[15px] text-[#0a2333]">It shares the slot with the test-mode banner</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">TestModeBanner</span> already sits between the top bar and
            the rail, filled amber. So the trial banner stays white: the filled strip keeps meaning &ldquo;what you are
            looking at is not real&rdquo; and the quiet one means &ldquo;this is how your account stands&rdquo;. In test
            mode during a trial they stack — worth a look before it ships, at about 100px of the window.
          </p>
        </div>

        <div className="w-[660px]">
          <p className="font-bold text-[15px] text-[#0a2333]">The dismiss rule is one rule</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            &ldquo;Returns once, one day before the end, and is not dismissible then&rdquo; needs no second flag and
            nothing to reset. The final day simply cannot be dismissed, so an earlier dismissal stops applying and the
            banner is back on its own. A tenant whose trial is extended gets the dismissible banner again, which is
            what anyone would expect and what a <span className="text-[#0a2333] font-semibold">hasReturned</span> flag
            would have got wrong.
          </p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            The end is marked by taking the dismiss away, not by turning the strip red. §4.2 refuses to let a paid
            state look like a fault, and that holds here as much as on a button.
          </p>

          <p className="mt-5 font-bold text-[15px] text-[#0a2333]">The expired strip has no words of its own</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            It says what the paywall modal&rsquo;s first line says, exactly: the fact and its date in the page&rsquo;s
            text colour, the consequence behind it in the supporting one. Two worded accounts of one change are two
            chances to disagree — and one pair of sentences for Yasin to approve, not two.
          </p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">One route, though the modal now has two.</span> §6.2 is
            explicit: every reminder carries one, the Account Manager. The modal earns a second button by opening on a
            click that was going after a file; the banner interrupts nobody.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

// Two shots of the same free-plan custom dashboard, cropped to the top of the
// page and stacked, so the only differences between them are the row under the
// tabs and the badge every paid entry wears. Asked for by Yana, 8 Dec.
// Exploration, 8 Dec. Once the badge carries a tier glyph, the lock has
// nowhere obvious to go: §4.1 had it *replace* the badge's glyph, which worked
// while the badge had none of its own. Three readings, drawn so the cost of
// each is visible rather than argued.
function ExpiredBadge() {
  const pill = (crown: boolean, lock: boolean, trailing = false) => (
    <span className={TIER_BADGE}>
      {crown && <Crown size={11} strokeWidth={2.5} aria-hidden className="mr-[3px] -ml-[1px] shrink-0" />}
      {lock && !trailing && (
        <Lock size={11} strokeWidth={2.5} aria-hidden className="mr-[3px] -ml-[1px] shrink-0" />
      )}
      PRO
      {lock && trailing && (
        <Lock size={11} strokeWidth={2.5} aria-hidden className="ml-[3px] -mr-[1px] shrink-0" />
      )}
    </span>
  );

  const corner = (locked: boolean) => (
    <span className="relative inline-flex">
      <span className="w-9 h-9 flex items-center justify-center rounded-md border border-[#e5e7eb] text-[#45556c]">
        <ExportIcon size={16} />
      </span>
      <CornerTierMark locked={locked} />
    </span>
  );

  const row = (label: string, children: ReactNode) => (
    <div className="flex items-center gap-4">
      <span className="w-[92px] shrink-0 text-[11px] text-[#9ca3af]">{label}</span>
      <div className="flex items-center gap-5">{children}</div>
    </div>
  );

  const option = (
    letter: string,
    title: string,
    tag: string | null,
    free: ReactNode,
    expired: ReactNode,
    notes: ReactNode,
  ) => (
    <div className="w-[420px]">
      <div className="flex items-baseline gap-2">
        <span className="font-bold text-[15px] text-[#0a2333]">{letter}</span>
        <h3 className="font-bold text-[15px] text-[#0a2333] leading-snug">{title}</h3>
      </div>
      {tag && <p className="mt-0.5 text-[11px] text-[#9ca3af]">{tag}</p>}

      <div className="mt-3 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-5 py-4 space-y-3.5">
        {row('Free', free)}
        {row('Trial ended', expired)}
      </div>

      {notes}
    </div>
  );

  const note = (children: ReactNode) => (
    <p className="mt-2.5 text-[12px] text-[#6a7282] leading-relaxed">{children}</p>
  );

  return (
    <Sheet
      title="The badge after expiry — the lock, once the badge has a glyph of its own"
      note="Each option is drawn in both shapes the badge now has: the worded pill a menu row carries, and the corner mark an icon button carries. A rule that only works in one of them is not a rule."
    >
      {/* The heading sits to the left and the reasons run in their own three
          columns, narrower than the options below and offset from them: set on
          the same grid, each paragraph read as a caption for the option under
          it. */}
      <div className="mb-5 flex gap-8">
        <p className="w-[220px] shrink-0 font-bold text-[13px] text-[#0a2333] leading-snug">
          Why put a glyph in the badge at all
        </p>
        <div className="flex gap-7">
          <p className="w-[348px] text-[12px] text-[#6a7282] leading-relaxed">
            A word is read; a glyph is recognised. The mark repeats once per widget, so a tenant scanning
            for what costs money should find them without reading each one. Pajamas builds its tier badge
            the same way.
          </p>
          <p className="w-[348px] text-[12px] text-[#6a7282] leading-relaxed">
            A glyph is the only part that survives being made small. The corner mark exists because the
            badge has one: 17px holds a symbol, never four letters. Without it an icon button carries a full
            pill, or nothing.
          </p>
          <p className="w-[348px] text-[12px] text-[#6a7282] leading-relaxed">
            And it widens the gap to the status badges: every status in the product is a wordmark, so a pill
            with a symbol inside cannot read as one more state of the record.
          </p>
        </div>
      </div>

      {/* The premise is settled above; everything below it is the open
          question. */}
      <div className="flex gap-10 pt-5 border-t border-[#e5e7eb]">
        {option(
          'A',
          'The lock replaces the crown',
          'The rule as written — §4.1',
          <>
            {pill(true, false)}
            {corner(false)}
          </>,
          <>
            {pill(false, true)}
            {corner(true)}
          </>,
          <>
            {note('One slot, one glyph: the pill never grows, and nothing on the page moves when access lapses.')}
            {note(
              <>
                But the mark changes identity for the tenant who has seen it longest. The crown is what makes
                a badge read as <span className="text-[#0a2333] font-semibold">PRO</span> at 11px, and in the
                corner variant the two states then share no glyph at all — a lapsed tenant has to learn a
                second mark to recognise the same thing.
              </>,
            )}
          </>,
        )}

        {option(
          'B',
          'The lock joins the crown',
          null,
          <>
            {pill(true, false)}
            {corner(false)}
          </>,
          <>
            {pill(true, true, true)}
            {corner(false)}
          </>,
          <>
            {note('Keeps the tier glyph constant and still says the state — which is what the question is after.')}
            {note(
              <>
                It costs ~13px on every mark, on a dashboard that carries one per widget. And the corner mark
                cannot do it at all: 17px holds one glyph, so it is drawn here with the crown alone.{' '}
                <span className="text-[#dc2626] font-semibold">
                  The two shapes would say different things
                </span>{' '}
                — one rule becomes two.
              </>,
            )}
          </>,
        )}

        {option(
          'C',
          'No lock on a control at all',
          'Recommended',
          <>
            {pill(true, false)}
            {corner(false)}
          </>,
          <>
            {pill(true, false)}
            {corner(false)}
          </>,
          <>
            {note(
              <>
                A mark on a control answers one question: <em>does this cost money?</em> Free or lapsed, the
                answer is the same — and so is the click.
              </>,
            )}
            {note(
              <>
                What separates the two is the{' '}
                <span className="text-[#0a2333] font-semibold">modal that click opens</span>, not the badge.
                It names the day the trial ended and offers no second one — and it wears the crown as well,
                in its header pill and down its list, so there is no lock left in the product.
              </>,
            )}
            {note('The account says it too, where account facts live: the banner, and Settings → Plan, which names what ended and when.')}
          </>,
        )}
      </div>

      <div className="mt-5 pt-5 border-t border-[#e5e7eb] flex items-start gap-8">
        <div className="w-[520px]">
          <p className="font-bold text-[13px] text-[#0a2333]">C in place: the day after the trial ended</p>
          <p className="mt-2.5 text-[12px] text-[#6a7282] leading-relaxed">
            Every mark here is the crown + PRO a free tenant sees, the strip at the top included: a mark the
            controls no longer wear has no business at tenant scope either, and the sentence was carrying
            the state anyway.
          </p>
          <p className="mt-2.5 text-[12px] text-[#6a7282] leading-relaxed">
            So the lock leaves the banner, and the paywall with it — header pill and list alike — which
            takes it out of the product altogether. What tells a lapsed tenant from a free one is the
            modal&rsquo;s words: it opens on{' '}
            <span className="text-[#0a2333] font-semibold">the day the trial ended</span> and offers no
            second one. Settings → Plan never had a lock: a lapsed tenant wears the grey Free badge there.
          </p>
          <p className="mt-2.5 text-[12px] text-[#6a7282] leading-relaxed">
            §4.1 asks for the lapsed state to read <em>at the control</em>; C gives that up, and the mark
            never changed what the control does anyway.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#e5e7eb]" style={{ width: 800, height: 218 }}>
          <div style={{ width: 1440, height: 900, transform: 'scale(0.5555)', transformOrigin: 'top left' }}>
            <AnalyticsShell
              state="trial-expired"
              customTab="Partner Performance"
              markStyle="tier"
              lockMarks={false}
              banner={<AltExpiredBanner />}
            />
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function ActionsRowTest() {
  // Nothing here scrolls, so the two blocks have to fit the sheet exactly:
  // 314 of frame at 0.70 shows 448 of page — the open menu ends well inside the
  // crop — and a wider notes column keeps each block under the budget.
  const SCALE = 0.7;
  const CROP_H = 314;

  const shot = (label: string, heading: string, notes: ReactNode, shell: ReactNode) => (
    <div className="flex gap-5">
      <div>
        <p className="mb-1.5 text-[11px] text-[#9ca3af] uppercase tracking-wider font-semibold">{label}</p>
        <div
          className="overflow-hidden rounded-xl border border-[#e5e7eb]"
          style={{ width: 1440 * SCALE, height: CROP_H }}
        >
          {/* The real page at its real width, scaled down and cropped — not
              re-laid-out at a width the product never has. */}
          <div
            style={{ width: 1440, height: 900, transform: `scale(${SCALE})`, transformOrigin: 'top left' }}
          >
            {shell}
          </div>
        </div>
      </div>
      <div className="w-[320px] pt-[22px]">
        <p className="font-bold text-[13px] text-[#0a2333] leading-snug">{heading}</p>
        {notes}
      </div>
    </div>
  );

  const note = (children: ReactNode) => (
    <p className="mt-2 text-[11px] text-[#6a7282] leading-relaxed">{children}</p>
  );

  return (
    <Sheet
      title="Dashboard actions — action and badge alternatives"
      note="A test, not a decision. The same custom dashboard on a free plan twice, at the same moment, so one thing differs: where the four actions live. One rule runs through both — the badge keeps its word beside a labelled control and shrinks to the glyph alone where there is no label to sit beside, after GitLab's Pajamas tier badge."
    >
      <div className="space-y-5">
        {shot(
          'Alternative 1',
          'Actions behind the ⋮; the word rides with the menu rows',
          <>
            {note(
              <>
                The four actions stay behind the <span className="text-[#0a2333] font-semibold">⋮</span>.
                A menu row is a labelled control, so its badge keeps the word —{' '}
                <span className="text-[#0a2333] font-semibold">crown + PRO</span>, at the right edge of the
                row where the two line up.
              </>,
            )}
            {note(
              <>
                A widget’s export is an icon with no label, so there the badge is the glyph alone, in the
                button’s corner — the same mark Alternative 2 puts on its row.
              </>,
            )}
            {/* One state only: under option C of the frame before this one the
                mark never takes the lock, so a lapsed tenant sees this same
                badge. */}
            <div className="mt-3 flex items-center gap-3">
              <TierMark />
              <span className="relative inline-flex">
                <span className="w-9 h-9 flex items-center justify-center rounded-md text-[#45556c]">
                  <ExportIcon size={16} />
                </span>
                <CornerTierMark />
              </span>
            </div>
            {note('Drawn with the menu open: closed, those two badges do not exist.')}
          </>,
          <AnalyticsShell state="free" actions="menu" menuOpen customTab="Partner Performance" markStyle="tier" />,
        )}

        {shot(
          'Alternative 2',
          'Actions in the row; the badge reduced to its glyph',
          <>
            {note(
              <>
                A divider, then Share, Export, Edit and Delete as icon buttons. The badge drops the word and
                sits in the button&rsquo;s top-right corner, so a paid control is the same 36px square as a
                free one.
              </>,
            )}
            {note('Pajamas asks for a tooltip wherever the icon-only badge is used — the glyph alone never says which plan — so each one is titled PRO.')}
            <div className="mt-3 flex items-center gap-3">
              <span className="relative inline-flex">
                <span className={`${CONTROL_BASE} w-9 h-9 flex items-center justify-center rounded-lg text-[#45556c]`}>
                  <Share2 size={16} />
                </span>
                <CornerTierMark />
              </span>
              <span className="relative inline-flex">
                <span className={`${CONTROL_BASE} w-9 h-9 flex items-center justify-center rounded-lg text-[#45556c]`}>
                  <ExportIcon size={16} />
                </span>
                <CornerTierMark />
              </span>
            </div>
            {note('Pajamas also says to keep badges out of buttons. That holds for a labelled one; an icon button has no label for a badge to sit beside, and a pill in the row doubles its width.')}
          </>,
          <AnalyticsShell state="free" actions="row" customTab="Partner Performance" markStyle="corner" />,
        )}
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
      <div className="flex flex-col overflow-hidden bg-[#f9fafb]" style={{ width: 1440, height: 900 }}>
        <TopBar />
        <TrialBanner state="trial" daysLeft={67} date="14 January" />
        <div className="flex flex-1 overflow-hidden">
          <IconNav activeView="settings:plan" onNavigate={() => {}} />
          <main className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-auto px-6">
              <div className="py-6">
                {/* The page names itself, so the card carries no heading of its
                    own — PlanCard, not PlanBlock. */}
                <h2 className="font-bold text-[22px] text-[#0a2333]">Plan</h2>
                <p className="text-[13px] text-[#6a7282] mb-4">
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
        <p className="font-bold text-[13px] text-[#0a2333]">{label}</p>
        <p className="text-[11px] text-[#9ca3af]">{note}</p>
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
            <p className="text-[12px] text-[#6a7282] leading-relaxed">
              Three badges and no more. Both lapsed states wear{' '}
              <span className="text-[#0a2333] font-semibold">Free</span>, because that is what the tenant is on once a
              trial or a subscription ends — the row below says which one ended and when. Nobody is shown a broken
              PRO, and the end date appears once rather than twice.
            </p>
            <p className="mt-2.5 text-[12px] text-[#6a7282] leading-relaxed">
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
          <p className="font-bold text-[15px] text-[#0a2333]">The plan row is a badge</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            §6.3&rsquo;s &ldquo;Shown as&rdquo; column is a set of sentences — &ldquo;Trial · ends on 14
            January&rdquo;, &ldquo;Free · trial ended on 14 January&rdquo; — each carrying a plan and a date together.
            The plan row carries a <span className="text-[#0a2333] font-semibold">badge</span> instead, and the date
            moved to its own row. Status now reads the way every other status in the product reads, and the end date
            stopped appearing in two rows at once.
          </p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            The period line names the thing on the left and dates it on the right, so neither half repeats the other:
            Trial period — 16 October – 14 January; Trial — Ended on 14 January; Subscription — Expires on 14 January.
            All four are drafted and need approval with the rest of the copy.
          </p>

          <p className="mt-6 font-bold text-[15px] text-[#0a2333]">Two §6.3 rows are gone</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">Requested</span> went with the request flow (decision 8);
            nothing is submitted through the interface, so there is no status to show.{' '}
            <span className="text-[#0a2333] font-semibold">Trial ending</span> is backend-side and was never a state
            the tenant is shown — the countdown lives in the badge and the banner instead.
          </p>
        </div>

        <div className="w-[620px]">
          <p className="font-bold text-[15px] text-[#0a2333]">One button never appears</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            There is no <span className="text-[#0a2333] font-semibold">Start free trial</span> button here, however
            natural it looks on a plan page. §6.3 starts a trial &ldquo;from any paid entry&rdquo;, and that is the
            point of the paywall: the action you were trying to take runs the moment the trial begins. Started from
            Settings, a trial begins with nothing happening, and the tenant has spent their one trial to watch a date
            change.
          </p>

          <p className="mt-6 font-bold text-[15px] text-[#0a2333]">And one thing is never said</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            Nothing here mentions that a trial can be extended. Extensions are real — an account manager can have the
            enablement team add days — but they stay offline by Yasin&rsquo;s decision, so the block names the account
            manager and says no more than that.
          </p>

          <p className="mt-6 font-bold text-[15px] text-[#0a2333]">It is not a form</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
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
  mark?: ReactNode;
  width?: number;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col">
      <p className="mb-2 text-[11px] text-[#9ca3af] uppercase tracking-wider font-semibold">{label}</p>
      <div style={{ width }} className="rounded-xl border border-[#e5e7eb] bg-white shadow-lg overflow-hidden">
        <div className="relative px-6 pt-6">
          <h2 className="font-bold text-[18px] text-[#0a2333] pr-8 flex items-center gap-2">
            {alert && <AlertCircle size={18} className="shrink-0 text-[#dc2626]" />}
            {title}
            {mark}
          </h2>
          <span className="absolute top-4 right-4 w-6 h-6 flex items-center justify-center rounded-md text-[#6a7282]">
            <X size={16} />
          </span>
          {subtitle && <p className="mt-1 text-[13px] text-[#586e7d] pr-8">{subtitle}</p>}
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
        <ModalChrome label="Free tenant · trial available" title={paywallTitle(OFFER)}>
          <PaywallBody {...OFFER} />
        </ModalChrome>
        <div className="max-w-[560px]">
          <p className="font-bold text-[15px] text-[#0a2333]">The title names the action, verbatim</p>
          <div className="mt-3 space-y-2">
            {(Object.keys(TITLES) as (keyof typeof TITLES)[]).map(k => (
              <div key={k} className="flex items-baseline gap-3">
                <code className="text-[11px] text-[#6a7282] w-[150px] shrink-0">modal.title.{k}</code>
                <span className="text-[13px] text-[#0a2333]">{TITLES[k]}</span>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[12px] text-[#6a7282] leading-relaxed">
            Three are §9 as approved. <span className="text-[#0a2333] font-semibold">Export benefit activity</span> is
            drafted — §5.1&rsquo;s inventory never listed that entry — and{' '}
            <span className="text-[#0a2333] font-semibold">Export this metric</span> departs from §9 under the rule
            below.
          </p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">Export when it creates a task, Download when the file goes
            straight to the browser.</span> So §9&rsquo;s <span className="text-[#0a2333]">Download this metric</span>{' '}
            becomes <span className="text-[#0a2333]">Export this metric</span>. Share keeps its own verb — nothing is
            produced. Benefit activation&rsquo;s Download Template is untouched, because that file really does go
            straight to the browser.
          </p>
          <p className="mt-5 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#dc2626] font-semibold">§9&rsquo;s modal.dates is not used.</span> It said files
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
        <ModalChrome label="Step 2 · confirming" title={paywallTitle(OFFER)}>
          <PaywallBody {...OFFER} phase="confirming" />
        </ModalChrome>
        <ModalChrome label="Step 5 · failed" alert title={paywallTitle({ ...OFFER, phase: 'failed' })}>
          <PaywallBody {...OFFER} phase="failed" />
        </ModalChrome>
      </div>
      <p className="mt-6 max-w-[900px] text-[12px] text-[#6a7282] leading-relaxed">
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
          mark={<PaidMark locked className="ml-0.5 shrink-0" />}
        >
          <PaywallBody {...trial} />
        </ModalChrome>
        <ModalChrome
          label="Subscription expired"
          title={paywallTitle(sub)}
          mark={<PaidMark locked className="ml-0.5 shrink-0" />}
        >
          <PaywallBody {...sub} />
        </ModalChrome>
        <div className="w-[320px] shrink-0">
          <p className="font-bold text-[13px] text-[#0a2333]">Four lines, two of them ticks</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            The offer&rsquo;s scope list cannot be reused here. There every line is ticked and it reads as{' '}
            <span className="text-[#0a2333]">this is what you would get</span>; on this screen the same list would read
            as <span className="text-[#0a2333]">this is what you have</span> while naming two things that just stopped.
          </p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            Split by whether it still holds, the proportion itself is the message — the tenant lost two actions, not
            their data. The locked half is muted, never struck through or red: §4.2&rsquo;s rule that a paid control
            must not look broken governs the modal behind it too.
          </p>
          <p className="mt-4 font-bold text-[13px] text-[#0a2333]">The second button</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            The click that opens this was usually someone going after a file, and after decision 5 that file is very
            often already in Export Management, free. One button saying{' '}
            <span className="text-[#0a2333]">talk to a human</span> sends them away from the page that answers them.
            §5.4 gave the expired state a navigational secondary too, back when it was a locked page.
          </p>
          <p className="mt-4 font-bold text-[13px] text-[#0a2333]">The pill on the title</p>
          <p className="mt-2 text-[12px] text-[#6a7282] leading-relaxed">
            The same locked PRO mark that sat on the control, carried into the modal it opened. The offer needs none —
            its whole body is the explanation.
          </p>
        </div>
      </div>
      <p className="mt-5 max-w-[920px] text-[12px] text-[#6a7282] leading-relaxed">
        <span className="text-[#dc2626] font-semibold">Drafted whole, awaiting Yasin.</span> §9&rsquo;s{' '}
        <code className="text-[#0a2333]">locked.body.expired</code> is written for a lapsed trial only and says the
        exported files stop being downloadable and are then deleted — decision 5 reversed exactly that and decision 1
        made Export Management free, so the one approved sentence is false twice over. A lapsed subscription was never
        written at all. Neither variant mentions that an account manager can have a trial extended: extensions exist,
        but the interface deliberately never says so.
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
          <p className="font-bold text-[15px] text-[#0a2333]">Three decisions, and the reason for each</p>

          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">The range is the modal&rsquo;s own.</span> It opens on
            whatever the dashboard is showing, and changing it here does not re-filter the page behind. The sharer and
            the reader are two audiences, and a link narrowed to a week for someone outside is no reason to narrow the
            screen the sharer is working on. Custom Range brings up From and To, exactly as the dashboard&rsquo;s own
            selector does.
          </p>

          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">Link expiration is the sharer&rsquo;s, not the
            plan&rsquo;s.</span> 7 days, 30 days or Never, defaulting to 30 — the same window decision 5 gives an
            exported file. It is a separate clock from the trial: what happens to a live link when the trial ends is
            still question 10 to Yasin.
          </p>

          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">Copy sits beside the link, not in the footer.</span> It acts
            on the link; the footer acts on the modal. Copying leaves the modal open, so a second set of terms can be
            copied without reopening it, and the toast names the terms rather than the URL — a share link is the
            capability itself, and the toast outlives the modal that framed it.
          </p>

          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">Open shared link is the primary.</span> It is how the sharer
            checks what the other side will actually see before anyone else does, so it opens in a tab of its own and
            leaves this one where it was.
          </p>

          <p className="mt-5 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#dc2626] font-semibold">The page that link opens is not designed yet.</span> A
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
          <p className="mb-2 text-[11px] text-[#9ca3af] uppercase tracking-wider font-semibold">
            With tasks in it
          </p>
          <ExportsProvider>
            <ExportTasksPanel />
          </ExportsProvider>
        </div>

        <div className="w-[460px]">
          <p className="mb-2 text-[11px] text-[#9ca3af] uppercase tracking-wider font-semibold">
            Nothing exported yet
          </p>
          <ExportsProvider initialTasks={[]}>
            <ExportTasksPanel />
          </ExportsProvider>
        </div>
      </div>

      <div className="mt-8 flex gap-12">
        <div className="max-w-[420px]">
          <p className="font-bold text-[15px] text-[#0a2333]">What a row has to answer</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            Whether the file is ready, whether it is the data they meant
            (<span className="text-[#0a2333] font-semibold">Export rows</span>), what kind of file it is
            (the extension, in the name) and how long they have to fetch it
            (<span className="text-[#0a2333] font-semibold">Download expires</span>, seven days after it is
            built). Past that date the cell reads <span className="text-[#0a2333] font-semibold">Expired</span> and
            the download is off — the column would be decoration if the button
            ignored it.
          </p>
        </div>

        <div className="max-w-[420px]">
          <p className="font-bold text-[15px] text-[#0a2333]">Why the name truncates in the middle</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            Every task name ends in a timestamp and an extension, which is
            exactly what tells two exports of the same thing apart. An ordinary
            end-ellipsis would cut off both, so the head truncates and the tail
            is pinned: <span className="text-[#0a2333] font-semibold">Order Management Export 202…502.csv</span>.
          </p>
        </div>

        <div className="max-w-[420px]">
          <p className="font-bold text-[15px] text-[#0a2333]">The empty state has no search</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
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
          <p className="font-bold text-[15px] text-[#0a2333]">Two questions, no more</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            A file type and a formatting choice are the only things the tenant
            can decide that change the file. Everything else about it — the rows,
            the period, the columns — is already decided by the thing they pressed
            Export on.
          </p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">Formatted is on by default</span>, because the common case is
            a person opening the file to read it. Unticked, dates and amounts come
            out raw, for a spreadsheet or a script to work on — so the helper line
            says what each choice actually produces rather than naming the setting
            twice.
          </p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">The subtitle sets the expectation</span>: this does not
            download anything. The file is prepared and appears in Export
            Management, which is what decision 6 says Export means.
          </p>
          <p className="mt-5 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">The modal sits behind the paid mark</span>, not in front of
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
        <div className="relative w-[720px] h-[420px] rounded-xl border border-[#e5e7eb] bg-[#f9fafb] overflow-hidden">
          <p className="absolute top-4 left-5 text-[11px] text-[#9ca3af] uppercase tracking-wider font-semibold">
            Any page · bottom right
          </p>
          <ExportsProvider>
            <ExportTrayDemo />
          </ExportsProvider>
        </div>

        <div className="max-w-[460px]">
          <p className="font-bold text-[15px] text-[#0a2333]">Why not a toast</p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            An export is a file that outlives the sentence about it. A toast is
            gone before the task finishes, and it cannot carry the one thing the
            tenant needs next — the way to the file.
          </p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            It opens on <span className="text-[#0a2333] font-semibold">Preparing your export</span> and finishes in
            place, because the task really is prepared server-side (§5.6). Nobody
            has to watch it: the file is in Export Management either way, and the
            tray is dismissed with the ×.
          </p>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#0a2333] font-semibold">The name is the one Export Management lists</span>, plus the
            extension the tenant chose — so the row they land on is recognisably
            the thing the tray told them about.
          </p>
          <p className="mt-5 text-[12px] text-[#6a7282] leading-relaxed">
            <span className="text-[#dc2626] font-semibold">In the prototype it sits 52px higher</span>, because the Dev
            Docs launcher holds that corner. In the product the corner is free.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

function LockPlacement() {
  const before = (control: ReactNode) => (
    <span className="inline-flex items-center gap-1.5">
      <PaidLock />
      {control}
      <PaidMark />
    </span>
  );
  const iconBtn = (
    <span className="w-9 h-9 flex items-center justify-center rounded-md">
      <ExportIcon size={16} className="text-[#45556c]" />
    </span>
  );
  const shareBtn = (
    <span className="w-9 h-9 flex items-center justify-center rounded-md">
      <Share2 size={16} className="text-[#45556c]" />
    </span>
  );
  const labelBtn = (
    <>
      <ExportIcon size={14} className="text-[#45556c]" />
      <span className="text-[13px] text-[#0a2333]">Export</span>
    </>
  );

  return (
    <Sheet
      title="Where the lock goes"
      note="The lock beside the control put two line glyphs of the same weight next to each other — on an icon-only control that is three marks for one button, and the pair reads as one garbled symbol rather than as action plus status. §4.1 asks for the lock “in the slot the badge occupied”, which is the arrangement on the right."
    >
      <div className="grid grid-cols-2 gap-10">
        <div>
          <p className="font-bold text-[15px] text-[#dc2626]">Before — lock beside the control</p>
          <div className="mt-4 rounded-xl border border-[#e5e7eb] bg-white divide-y divide-[#e5e7eb]">
            {[iconBtn, shareBtn, <Button key="b" variant="ghost">{labelBtn}</Button>].map((c, i) => (
              <div key={i} className="px-5 py-4">{before(c)}</div>
            ))}
          </div>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            Lock, glyph and pill — three elements, and the first two compete. The lock also sits further from the badge
            it belongs to than from the action it does not.
          </p>
        </div>
        <div>
          <p className="font-bold text-[15px] text-[#0a2333]">After — lock inside the badge</p>
          <div className="mt-4 rounded-xl border border-[#e5e7eb] bg-white divide-y divide-[#e5e7eb]">
            <div className="px-5 py-4"><MetricExport state="trial-expired" /></div>
            <div className="px-5 py-4">
              <HeaderIcon state="trial-expired" icon={Share2} label="Share this page" />
            </div>
            <div className="px-5 py-4"><LabelledExport state="trial-expired" label="Export" /></div>
          </div>
          <p className="mt-3 text-[12px] text-[#6a7282] leading-relaxed">
            One glyph for what the control does, one pill for whether you may do it. The pill grows by a lock instead of
            the row growing by an icon, so nothing shifts position between states.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-6 py-5">
        <p className="font-bold text-[13px] text-[#0a2333]">Why not a combined glyph — export-with-a-lock?</p>
        <p className="mt-1.5 text-[12px] text-[#6a7282] leading-relaxed max-w-[1000px]">
          It solves the same crowding, but it needs new artwork for every action that can be gated — export, share, and
          whatever ships next — and at 16px the lock lands around 7px, which goes muddy. It also merges what the button
          does with whether you may do it, so the two can no longer be changed apart. The pill carries the status for
          every control at once and needs drawing once.
        </p>
      </div>
    </Sheet>
  );
}


function IconStability() {
  const headerPair = (state: PaidState) => (
    <div className="flex items-center gap-2">
      <HeaderIcon state={state} icon={ExportIcon} label="Export this page" />
      <HeaderIcon state={state} icon={Share2} label="Share this page" />
    </div>
  );

  return (
    <Sheet
      title="Icon buttons hold their place"
      note="An icon-only entry pins itself to a corner, so a badge in the flow moves the button — a free tenant and a subscriber would see the same card laid out differently. The badge is taken out of the flow and hung off the control's left edge instead, leaving the button's own box identical in every state."
    >
      <div className="flex gap-12">
        <div>
          <p className="font-bold text-[15px] text-[#0a2333]">The card icon, five states</p>
          <div className="relative mt-2.5 w-[340px] space-y-1.5">
            {/* the icon's centre: 16px card padding + half a 36px button */}
            <div className="absolute top-0 bottom-0 right-[34px] w-px border-l border-dashed border-[#dc2626] z-10" />
            {STATES.map(st => (
              <div key={st.value}>
                <p className="mb-1 text-[11px] text-[#9ca3af] uppercase tracking-wider">{st.label}</p>
                <MiniCard state={st.value} />
              </div>
            ))}
          </div>
          <p className="mt-2.5 w-[340px] text-[12px] text-[#6a7282] leading-relaxed">
            The guide runs through every icon centre: the badge grows, shrinks and gains a lock; the button does not
            move.
          </p>
        </div>

        <div>
          <p className="font-bold text-[15px] text-[#0a2333]">The menu rows take theirs in the flow</p>
          <div className="mt-3 w-[420px] space-y-3">
            {(['free', 'trial', 'trial-expired'] as PaidState[]).map(st => (
              <div key={st}>
                <p className="mb-1 text-[11px] text-[#9ca3af] uppercase tracking-wider">{st}</p>
                <div className="w-max min-w-[180px] bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1">
                  <DashboardMenu state={st} editable={false} inline />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2.5 w-[420px] text-[12px] text-[#6a7282] leading-relaxed">
            Share and Export are rows in the ⋮ menu, not icons in the page header, so the reserved slot is not needed
            for them: a menu row is a labelled control, and §5.1 puts the badge after the label. The badge is pushed to
            the row&rsquo;s right edge so the two line up with each other.
          </p>
          <p className="mt-2.5 w-[420px] text-[12px] text-[#6a7282] leading-relaxed">
            Nothing moves here either, for a different reason — a dropdown is already as wide as its widest row, so a
            badge appearing changes the menu&rsquo;s width and not the position of anything the tenant was aiming at.
            The ⋮ button itself never moves and never carries a mark.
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
    description: 'The badge floats, so a gated icon sits in the same spot for every tenant.',
    category: 'States',
    render: () => <IconStability />,
  },
  {
    id: 'paid-lock',
    title: 'Where the lock goes',
    description: 'Why the lock moved inside the badge instead of sitting beside the control.',
    category: 'States',
    render: () => <LockPlacement />,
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
    render: () => <AnalyticsShell state="free" menuOpen />,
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
    render: () => <AnalyticsShell state="trial-expired" menuOpen />,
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
    id: 'expired-badge-test',
    title: 'The badge after expiry \u2014 the lock and the tier glyph',
    description:
      'Once the badge carries a tier glyph, the lock needs somewhere to go: replacing the crown, joining it, or leaving the control alone.',
    category: 'Exploration',
    render: () => <ExpiredBadge />,
  },
  {
    id: 'actions-row-test',
    title: 'Dashboard actions \u2014 action and badge alternatives',
    description:
      'Two readings of the same free custom dashboard: the four actions behind the \u22ee, its rows carrying crown + PRO, or standing in the row with the badge reduced to the glyph. The widgets are marked the same way in both.',
    category: 'Exploration',
    render: () => <ActionsRowTest />,
  },
];
