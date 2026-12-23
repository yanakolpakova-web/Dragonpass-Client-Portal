// TODO(API reconciliation): Confirm with API/SaaS team which of the following fields
// are returned per single pass: allocation, used, remaining, usage %, daily-usage
// series (last 14 days), per-order activity (reference, date, customer, order ref,
// status). Any field not available needs to be hidden or replaced before Q2 ship.
import { useState } from 'react';
import { Input } from '../shared/Input';
import { Alert } from '../shared/Alert';
import { Switch } from '../shared/Switch';
import { FilterBar } from '../shared/FilterBar';
import { ArrowLeft, Warning, CaretRight, Plus, XCircle } from '@phosphor-icons/react';
import { productIcon, productIconForSlug } from './productIcons';
import { ExportIcon } from '../shared/actionIcons';
import { PaidControl, PaidMark } from '../shared/PaidMark';
import { markFor } from '../shared/paidState';
import { usePaid } from '../../contexts/PaidContext';
import { useExports } from '../../contexts/ExportsContext';
import type { Entitlement } from '../../types/portalTypes';
import { Badge } from '../shared/Badge';
import type { BadgeTone } from '../shared/Badge';
import { IconBox } from '../shared/IconBox';
import { PageShell } from '../shared/PageShell';
import { SearchInput } from '../shared/SearchInput';
import { DateRangeFilter, EMPTY_RANGE, isRangeSet } from '../shared/DateRangeFilter';
import { DropdownButton } from '../shared/DropdownButton';
import type { DateRange } from '../shared/DateRangeFilter';
import { DateRangeSelector } from '../shared/DateRangeSelector';
import type { DateRange as ChartRange } from '../../types';
import { Button } from '../shared/Button';
import { OrderDetailPanel } from '../orders/OrderDetailPanel';
import type { Order } from '../orders/orderData';
import { CATALOG_PRODUCTS } from './catalogData';
import { SWAPPABLE_MEMBERSHIPS } from './mockEntitlements';
import type { SwappableMembership } from './mockEntitlements';
import { UsageComboChart } from '../charts/ChartPrimitives';
import { cn } from '../shared/cn';
import { benefitTags } from './benefitStatus';
import { useApp } from '../../store';
import { Card } from '../shared/Card';
import { BODY_STRONG } from '../shared/typeStyles';
import { RowCaret, Table, type Column } from '../shared/Table';

function ThresholdInput({ value, onChange, disabled }: { value: number; onChange: (v: number) => void; disabled?: boolean }) {
  // The width goes around the field, not on it: a field grows to fill a row,
  // and set on the input alone it leaves the rest of that room as a gap.
  return (
    <div className="w-16 shrink-0">
      <Input size="small"
        type="number"
        min={1}
        max={100}
        disabled={disabled}
        value={value}
        onChange={next => {
          const n = Number(next);
          if (!Number.isNaN(n)) onChange(Math.min(100, Math.max(1, n)));
        }}
        className="text-center font-semibold"
      />
    </div>
  );
}

// The activity filters list plain strings, and DropdownButton takes the same
// {value,label} a Select does.
const asOptions = (values: string[]) => values.map(v => ({ value: v, label: v }));

const CHART_RANGES: ChartRange[] = [
  { label: 'Last 7 Days', value: '7' },
  { label: 'Last 30 Days', value: '30' },
  { label: 'Last 90 Days', value: '90' },
  { label: 'Custom Range', value: 'custom' },
];

function VolumeInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div className="w-20 shrink-0">
      <Input size="small"
        type="number"
        min={1}
        disabled={disabled}
        value={value}
        placeholder="—"
        onChange={onChange}
        className="text-center font-semibold"
      />
    </div>
  );
}

function buildUsageSeries(days: number, seed: number, endDate?: string) {
  const out: { label: string; full: string; usage: number }[] = [];
  const end = endDate ? new Date(endDate) : new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    const wave = Math.abs(Math.sin((seed + i) * 1.7));
    out.push({
      label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      full: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
      usage: Math.round(20 + wave * 55),
    });
  }
  return out;
}

// Dates are relative to today so the Today / Last 7 days filters have something
// to match in the prototype.
function daysAgo(n: number, hour: number, minute: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function formatMoment(d: Date | null) {
  if (!d) return '—';
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${date}, ${time}`;
}

// The product's own format: SL, the day the order was made, seven characters.
function orderNumber(made: Date, code: string) {
  const day = [made.getFullYear(), made.getMonth() + 1, made.getDate()].map(n => String(n).padStart(2, '0')).join('');
  return `SL${day}${code}`;
}

const ACTIVITY_ROWS = [
  { orderId: orderNumber(daysAgo(0, 9, 14), 'BHKRW3T'), customer: 'J. Harrison', status: 'Used' as const, created: daysAgo(0, 9, 14), redeemed: daysAgo(0, 11, 2) },
  { orderId: orderNumber(daysAgo(0, 14, 20), 'BHNQX7D'), customer: 'S. Mitchell', status: 'Used' as const, created: daysAgo(0, 14, 20), redeemed: daysAgo(0, 18, 45) },
  { orderId: orderNumber(daysAgo(1, 8, 5), 'BHTGV5M'), customer: 'D. Chen', status: 'Pending' as const, created: daysAgo(1, 8, 5), redeemed: null },
  { orderId: orderNumber(daysAgo(3, 16, 32), 'BHWPL2C'), customer: 'A. Patel', status: 'Used' as const, created: daysAgo(3, 16, 32), redeemed: daysAgo(2, 7, 10) },
  { orderId: orderNumber(daysAgo(5, 11, 48), 'BHRJF8Y'), customer: 'L. Kim', status: 'Used' as const, created: daysAgo(5, 11, 48), redeemed: daysAgo(5, 13, 26) },
  { orderId: orderNumber(daysAgo(9, 10, 2), 'BHXDN4K'), customer: 'M. Torres', status: 'Cancelled' as const, created: daysAgo(9, 10, 2), redeemed: null },
  { orderId: orderNumber(daysAgo(12, 19, 15), 'BHMVC9Q'), customer: 'R. Singh', status: 'Used' as const, created: daysAgo(12, 19, 15), redeemed: daysAgo(12, 20, 40) },
];

// Swappable Entitlements Detail. Eligible Products holds pills that wrap, so it
// takes all the slack: there it buys fewer rows (D111). The other two hold a
// code and a single digit, and their width is the header's - 118 and 166 - plus
// 16 (D110).
const MEMBERSHIP_COLUMNS: Column<SwappableMembership>[] = [
  {
    title: 'Membership Code',
    width: 150,
    grow: 0,
    cell: m => <span className={BODY_STRONG}>{m.code}</span>,
  },
  {
    title: 'Swappable Entitlements',
    width: 182,
    grow: 0,
    cell: m => <span className="tabular-nums">{m.entitlements}</span>,
  },
  {
    title: 'Eligible Products',
    width: 156,
    cell: m => (
      <div className="flex flex-wrap gap-1.5">
        {m.eligible.map(slug => {
          const CategoryIcon = productIconForSlug(slug);
          return (
            <span
              key={slug}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[color:var(--badge-neutral-bg)] text-[12px] text-[color:var(--text-secondary)]"
            >
              <CategoryIcon size={12} className="shrink-0 text-[color:var(--text-secondary)]" />
              {productName(slug)}
            </span>
          );
        })}
      </div>
    ),
  },
];

type ActivityRow = (typeof ACTIVITY_ROWS)[number] & { module: string; moduleSlug: string };

// Measured from the longest thing each column holds, plus 16 (D95):
//
//   an order number, up to 146 as its date changes
//   Airport Fast Track + 14px glyph + 8 123 | CUSTOMER 68
//   the Cancelled badge 68 | 20 Dec 2026, 08:05 125 | REDEMPTION TIME 113
const ACTIVITY_COLUMNS: Column<ActivityRow>[] = [
  {
    title: 'Order ID',
    width: 179,
    pinned: 'left',
    cell: row => <span className={BODY_STRONG}>{row.orderId}</span>,
  },
  {
    title: 'Benefit Module',
    width: 156,
    cell: row => {
      const ModuleIcon = productIconForSlug(row.moduleSlug);
      return (
        <div className="flex items-center gap-2">
          <ModuleIcon size={14} className="shrink-0 text-[color:var(--text-secondary)]" />
          <span className="truncate">{row.module}</span>
        </div>
      );
    },
  },
  { title: 'Customer', width: 84, cell: row => row.customer },
  {
    title: 'Status',
    width: 84,
    cell: row => (
      <Badge tone={row.status === 'Used' ? 'success' : row.status === 'Pending' ? 'warning' : 'error'}>
        {row.status}
      </Badge>
    ),
  },
  { title: 'Created Time', width: 144, cell: row => formatMoment(row.created) },
  { title: 'Redemption Time', width: 144, cell: row => formatMoment(row.redeemed) },
  { title: '', width: 49, grow: 0, pinned: 'right', cell: () => <RowCaret /> },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const productName = (slug: string) =>
  CATALOG_PRODUCTS.find(p => p.slug === slug)?.name ?? slug;

function makeOrder(row: typeof ACTIVITY_ROWS[number], moduleName: string): Order {
  return {
    id: row.orderId,
    orderRef: row.orderId,
    bookingRef: row.orderId,
    type: 'airport-lounge',
    serviceDate: formatMoment(row.created),
    benefit: 'ENTITLEMENT',
    total: 18,
    paid: 0,
    funded: 18,
    status: 'COMPLETED',
    bookingId: row.orderId,
    bookingDate: formatMoment(row.created),
    customerName: row.customer,
    customerEmail: `${row.customer.toLowerCase().replace(/[^a-z]/g, '')}@example.com`,
    customerPhone: '+44 7700 900000',
    basePrice: 15,
    taxesFees: 3,
    paymentMethod: 'Entitlement',
    serviceDescription: moduleName,
  };
}

interface EntitlementDetailPageProps {
  entitlement: Entitlement;
  /** Set when the category has no entitlement behind it. */
  categoryState?: 'payg' | 'inactive';
  /** Overrides the computed rate — the aggregate view averages per-benefit rates. */
  usageRate?: number;
  activeView: string;
  onNavigate: (id: string) => void;
  onBack: () => void;
  /** Swappable (Combine) benefit: slugs of the categories its points cover. */
  swappableCategories?: string[];
  /** Slugs to spread across the activity rows, where a single benefit name
      would be wrong: a swappable pool, or the all-benefits aggregate. */
  activityModules?: string[];
}

export function EntitlementDetailPage({ entitlement, categoryState, usageRate, activeView, onNavigate, onBack, swappableCategories, activityModules }: EntitlementDetailPageProps) {
  const { state: paidState, runPaid } = usePaid();
  const { dispatch } = useApp();
  const { requestExport } = useExports();
  const isPayg = categoryState === 'payg';
  // No pool of points behind this category, so there are no figures to show.
  const noPool = categoryState !== undefined;
  // These two branches still spoke the shadcn Badge's `variant` while the
  // render reads `tone`, so an inactive or pay-as-you-go category reached
  // `TONES[undefined]` and threw. Neither build catches it; tsc does (D67).
  const headerTags: { tone: BadgeTone; label: string }[] =
    categoryState === 'inactive'
      ? [{ tone: 'neutral', label: 'Inactive' }]
      : isPayg
        ? [{ tone: 'success', label: 'Active' }, { tone: 'info', label: 'Pay as you go' }]
        : benefitTags(entitlement);
  const hasCap = entitlement.cap !== null && entitlement.cap !== undefined;
  const capValue = entitlement.cap || 0;
  // A `free` tenant has never had PRO, so by D101 they could never have
  // switched an alert on and none is running. Both expired states keep theirs:
  // STILL_YOURS promises "your alert setup — thresholds and recipients", and
  // the alerts have simply stopped, which is what NEEDS_PRO's "switching one
  // back on" is about (Yana, 18 Dec). The thresholds themselves stay at the
  // seeded numbers either way — they are what the switch would turn on.
  const neverHadPro = paidState === 'free';
  const [alert80, setAlert80] = useState(!neverHadPro && entitlement.alertThresholds.thresholds.includes(80));
  const [alert90, setAlert90] = useState(!neverHadPro && entitlement.alertThresholds.thresholds.includes(90));
  const [threshold1, setThreshold1] = useState(entitlement.alertThresholds.thresholds[0] ?? 80);
  const [threshold2, setThreshold2] = useState(entitlement.alertThresholds.thresholds[1] ?? 90);
  const [volumeAlert, setVolumeAlert] = useState(false);
  const [volumeThreshold, setVolumeThreshold] = useState('');
  const [dailyAlert, setDailyAlert] = useState(false);
  const [dailyThreshold, setDailyThreshold] = useState('');
  // Recipients go with the alerts: a tenant who never had one never named
  // anybody to send it to.
  const [recipients, setRecipients] = useState<string[]>(
    neverHadPro ? [] : entitlement.alertThresholds.recipients,
  );
  const [newRecipient, setNewRecipient] = useState('');
  const [recipientError, setRecipientError] = useState('');
  // What is stored. Save is live only while the form differs from this, which
  // is how the live card behaves (UAT, 14 Dec) — never "has been touched".
  // Tying Save to the toggles instead would strand the all-off state: turning
  // the last alert off is a change that has to be savable.
  const [saved, setSaved] = useState({
    alert80: !neverHadPro && entitlement.alertThresholds.thresholds.includes(80),
    alert90: !neverHadPro && entitlement.alertThresholds.thresholds.includes(90),
    threshold1: entitlement.alertThresholds.thresholds[0] ?? 80,
    threshold2: entitlement.alertThresholds.thresholds[1] ?? 90,
    volumeAlert: false,
    volumeThreshold: '',
    dailyAlert: false,
    dailyThreshold: '',
    recipients: neverHadPro ? [] : entitlement.alertThresholds.recipients,
  });
  const [chartRange, setChartRange] = useState<ChartRange>(CHART_RANGES[0]);
  const [activitySearch, setActivitySearch] = useState('');
  // The two moments a transaction has, filtered separately — the same pair the
  // order list offers on booking and service date.
  const [createdRange, setCreatedRange] = useState<DateRange>(EMPTY_RANGE);
  const [redeemedRange, setRedeemedRange] = useState<DateRange>(EMPTY_RANGE);
  // '' is unset, not an 'all' option: the option list holds only real values
  // and DropdownButton puts the clearing row on top itself.
  const [statusFilter, setStatusFilter] = useState('');
  const [customerFilter, setCustomerFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const Icon = productIcon(entitlement.productIcon);
  const pct = usageRate ?? (hasCap && capValue > 0 ? Math.min(100, (entitlement.used / capValue) * 100) : 0);
  const { from: chartFrom, to: chartTo } = chartRange;
  const customDays = chartFrom && chartTo
    ? Math.min(365, Math.max(1, Math.round((new Date(chartTo).getTime() - new Date(chartFrom).getTime()) / 86400000) + 1))
    : 7;
  const chartDays = chartRange.value === 'custom' ? customDays : Number(chartRange.value);
  const usageSeries = buildUsageSeries(
    chartDays,
    entitlement.id.length + entitlement.used,
    chartRange.value === 'custom' && chartTo ? chartTo : undefined,
  );
  const avgPerDay = Math.round(usageSeries.reduce((sum, d) => sum + d.usage, 0) / usageSeries.length);

  const alertsForm = {
    alert80, alert90, threshold1, threshold2,
    volumeAlert, volumeThreshold, dailyAlert, dailyThreshold, recipients,
  };
  // A threshold follows its own toggle; recipients follow the pair.
  const anyAlertOn = hasCap ? alert80 || alert90 : volumeAlert || dailyAlert;
  const alertsDirty = JSON.stringify(alertsForm) !== JSON.stringify(saved);

  const addRecipient = () => {
    // Pasting a comma-separated list is common, so each address becomes its
    // own chip. Whatever is valid and new gets added; the rest is reported
    // rather than silently dropped.
    const entries = newRecipient.split(',').map(e => e.trim()).filter(Boolean);
    if (!entries.length) return;

    const seen = new Set<string>();
    const valid: string[] = [];
    const invalid: string[] = [];
    const duplicate: string[] = [];

    entries.forEach(e => {
      if (!EMAIL_RE.test(e)) invalid.push(e);
      else if (recipients.includes(e) || seen.has(e)) duplicate.push(e);
      else { seen.add(e); valid.push(e); }
    });

    if (valid.length) setRecipients([...recipients, ...valid]);

    const problems = [];
    if (invalid.length) problems.push(`Not a valid email address: ${invalid.join(', ')}.`);
    if (duplicate.length) problems.push(`Already added: ${duplicate.join(', ')}.`);
    setRecipientError(problems.join(' '));

    // Keep the malformed ones in the field so they can be corrected; a
    // duplicate is nothing to fix, so it is only reported.
    setNewRecipient(invalid.join(', '));
  };

  const UNLIMITED = 'Unlimited';
  const EM_DASH = '—';
  const showWarning = hasCap && pct >= 80;

  // Either end of a range can stand alone. A row with no moment at all — never
  // redeemed — falls outside any window that has been set.
  const inRange = (d: Date | null, range: DateRange) => {
    if (!isRangeSet(range)) return true;
    if (!d) return false;
    if (range.from && d < new Date(`${range.from}T00:00`)) return false;
    if (range.to && d > new Date(`${range.to}T23:59`)) return false;
    return true;
  };

  const isSwappable = Boolean(swappableCategories?.length);
  const memberships = SWAPPABLE_MEMBERSHIPS[entitlement.environment] ?? [];
  // "Eligible across all templates" is exactly that: the union of what the
  // templates cover, so it tracks the environment's data.
  const eligibleUnion = [...new Set(memberships.flatMap(m => m.eligible))];
  const moduleSlugs = isSwappable ? eligibleUnion : activityModules;

  // A swappable point is spent in one of the supported categories, so each row
  // reports where it landed rather than the benefit it was drawn from.
  const activityRows = ACTIVITY_ROWS.map((r, i) => {
    const slug = moduleSlugs?.length
      ? moduleSlugs[i % moduleSlugs.length]
      : entitlement.productSlug;
    return {
      ...r,
      moduleSlug: slug,
      module: moduleSlugs?.length ? productName(slug) : entitlement.productName,
    };
  });

  const q = activitySearch.trim().toLowerCase();
  // AC-27: a pay-as-you-go category has no redemption history to list.
  const filtered = (noPool ? [] : activityRows).filter(r =>
    (!q || r.orderId.toLowerCase().includes(q) || r.customer.toLowerCase().includes(q)) &&
    (!statusFilter || r.status === statusFilter) &&
    (!customerFilter || r.customer === customerFilter) &&
    (!categoryFilter || r.module === categoryFilter) &&
    inRange(r.created, createdRange) &&
    inRange(r.redeemed, redeemedRange)
  );

  const customers = [...new Set(activityRows.map(r => r.customer))];
  // Only a swappable benefit spans more than one category, so the filter is
  // only offered where there is something to choose between.
  const categories = [...new Set(activityRows.map(r => r.module))];
  const hasHistory = !noPool && activityRows.length > 0;

  // Both create a task in Export Management rather than handing the browser a
  // file: that is what Export means here, and Download is the other verb.
  const exportActivity = () =>
    requestExport({
      title: `Export ${entitlement.productName} activity`,
      taskLabel: `${entitlement.productName} Activity`,
    });
  const exportMemberships = () =>
    requestExport({
      title: `Export ${entitlement.productName} memberships`,
      taskLabel: `${entitlement.productName} Memberships`,
    });

  const hasActiveFilters = Boolean(q || statusFilter || customerFilter || categoryFilter)
    || isRangeSet(createdRange) || isRangeSet(redeemedRange);

  return (
    <PageShell activeView={activeView} onNavigate={onNavigate}>
      <div className="flex flex-col flex-1 overflow-auto w-full max-w-[1440px] mx-auto">

        {/* Header — scrolls with the page */}
        <div className="px-4 sm:px-6 pt-5 pb-4 shrink-0">
          <button
            onClick={onBack}
            className="cursor-pointer inline-flex items-center gap-1.5 text-[12px] text-[color:var(--text-tertiary)] hover:text-[color:var(--text-primary)] transition-colors mb-3"
          >
            <ArrowLeft size={13} />
            Back to Benefits
          </button>

          {/* Top-aligned: the eligible-categories list can wrap to several rows,
              and centring would drag the icon down past the title. The offset
              keeps a two-line header looking exactly as it did. */}
          <div className="flex items-start gap-4">
            <IconBox icon={Icon} className="mt-[7px]" />
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">{entitlement.productName}</h1>
                {headerTags.map(t => (
                  <Badge key={t.label} tone={t.tone}>{t.label}</Badge>
                ))}
              </div>
              {/* On a swappable benefit the eligible list takes the description's
                  place — the description only restated it. The list is the union
                  across membership templates; no single template need cover all
                  of them, hence the label. */}
              {isSwappable ? (
                <div className="flex items-center flex-wrap gap-1.5 mt-0.5">
                  <span className="text-[14px] text-[color:var(--text-tertiary)]">
                    Eligible across all templates:
                  </span>
                  {eligibleUnion.map(slug => {
                    const CategoryIcon = productIconForSlug(slug);
                    return (
                      <span
                        key={slug}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[color:var(--badge-neutral-bg)] text-[12px] text-[color:var(--text-secondary)]"
                      >
                        <CategoryIcon size={12} className="shrink-0 text-[color:var(--text-secondary)]" />
                        {productName(slug)}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[14px] text-[color:var(--text-tertiary)] mt-0.5">{entitlement.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div>

          {/* KPI Cards */}
          <div className="px-4 sm:px-6 py-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Allocation */}
              <Card>
                <div className="p-4 flex flex-col gap-1">
                <span className="text-[14px] text-[color:var(--text-tertiary)]">Allocation</span>
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-[24px] text-[color:var(--text-primary)] leading-tight">{noPool ? EM_DASH : hasCap ? entitlement.allocation.toLocaleString() : UNLIMITED}</span>
                </div>
              </div>
              </Card>

              {/* Used */}
              <Card>
                <div className="p-4 flex flex-col gap-1">
                <span className="text-[14px] text-[color:var(--text-tertiary)]">Used</span>
                <div className="flex items-baseline gap-2">
                  <span className={`font-bold text-[24px] leading-tight ${noPool ? 'text-[color:var(--text-tertiary)]' : 'text-[color:var(--text-primary)]'}`}>{noPool ? EM_DASH : entitlement.used.toLocaleString()}</span>
                </div>
              </div>
              </Card>

              {/* Remaining */}
              <Card>
                <div className="p-4 flex flex-col gap-1">
                <span className="text-[14px] text-[color:var(--text-tertiary)]">Remaining</span>
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-[24px] text-[color:var(--text-primary)] leading-tight">{noPool ? EM_DASH : hasCap ? entitlement.remaining.toLocaleString() : UNLIMITED}</span>
                </div>
              </div>
              </Card>

              {/* Cap / Usage */}
              <Card>
                <div className="p-4 flex flex-col gap-1">
                <span className="text-[14px] text-[color:var(--text-tertiary)]">Usage Rate</span>
                <div className="flex items-baseline gap-2">
                  <span className={`font-bold text-[24px] leading-tight ${hasCap && !noPool ? 'text-[color:var(--text-primary)]' : 'text-[color:var(--text-tertiary)]'}`}>
                    {hasCap && !noPool ? `${pct.toFixed(0)}%` : EM_DASH}
                  </span>
                  {hasCap && !noPool && showWarning && (
                    <span className={`flex items-center gap-0.5 text-[12px] ${pct >= 90 ? 'text-[color:var(--status-error-text)]' : 'text-[color:var(--status-warning-text)]'}`}>
                      <Warning size={12} />
                      {pct >= 100 ? 'Cap reached' : 'Approaching'}
                    </span>
                  )}
                </div>
              </div>
              </Card>
            </div>
          </div>

          {/* Cap Configuration + Usage Chart side by side */}
          <div className="px-4 sm:px-6 py-2">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:h-[482px]">
              {/* Usage Alerts */}
              <div className="flex flex-col lg:min-h-0">
                {/* The mark goes on the section, not on each toggle: a switch
                    has no label for a pill to sit beside, and four crowns in
                    one card would read as four separate paid things rather
                    than one. */}
                <h3 className="font-bold text-[16px] text-[color:var(--text-primary)] mb-3 flex items-center gap-2">
                  Usage alerts
                  {markFor(paidState) !== 'none' && <PaidMark />}
                </h3>
                <Card className="flex flex-col lg:flex-1 lg:min-h-0">
                  <div className="p-5 flex flex-col flex-1 min-h-0">
                  <div className="space-y-4 flex flex-col lg:flex-1 lg:min-h-0">
                    {noPool ? (
                      <p className="text-[14px] text-[color:var(--text-tertiary)]">
                        {isPayg
                          ? 'This category is provided on a pay-as-you-go basis. No benefit points are issued, so usage alerts do not apply.'
                          : 'This category is not available for this channel, so there is no usage to alert on.'}
                      </p>
                    ) : hasCap ? (
                      <>
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[14px] text-[color:var(--text-primary)]">
                          Alert at
                          <ThresholdInput value={threshold1} onChange={setThreshold1} disabled={!alert80} />
                          % usage
                        </div>
                        <div className="text-[12px] text-[color:var(--text-tertiary)]">Get notified before approaching your limit</div>
                      </div>
                      <div className="shrink-0">
                        <Switch checked={alert80} onChange={v => runPaid('alerts', () => setAlert80(v))} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[14px] text-[color:var(--text-primary)]">
                          Alert at
                          <ThresholdInput value={threshold2} onChange={setThreshold2} disabled={!alert90} />
                          % usage
                        </div>
                        <div className="text-[12px] text-[color:var(--text-tertiary)]">Final warning before hitting your cap</div>
                      </div>
                      <div className="shrink-0">
                        <Switch checked={alert90} onChange={v => runPaid('alerts', () => setAlert90(v))} />
                      </div>
                    </div>
                      </>
                    ) : (
                      <>
                        {/* AC-22: no cap to measure against, so alerts are on absolute
                            volume. Both off by default with no preset threshold. */}
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[14px] text-[color:var(--text-primary)]">
                            Alert when total usage reaches
                            <VolumeInput value={volumeThreshold} onChange={setVolumeThreshold} disabled={!volumeAlert} />
                            redemptions
                          </div>
                          <div className="shrink-0">
                          <Switch checked={volumeAlert} onChange={v => runPaid('alerts', () => setVolumeAlert(v))} />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[14px] text-[color:var(--text-primary)]">
                            Alert when same-day usage reaches
                            <VolumeInput value={dailyThreshold} onChange={setDailyThreshold} disabled={!dailyAlert} />
                            redemptions/day
                          </div>
                          <div className="shrink-0">
                          <Switch checked={dailyAlert} onChange={v => runPaid('alerts', () => setDailyAlert(v))} />
                          </div>
                        </div>
                      </>
                    )}

                    {!noPool && (
                    <Alert tone="warning">
                      Usage data is reported with a one-day delay (T+1). Please account for this lag when setting alert thresholds.
                    </Alert>
                    )}

                    {!noPool && (
                    <div className="flex flex-col gap-2 lg:flex-1 lg:min-h-0">
                      <label className="text-[14px] text-[color:var(--text-tertiary)]">Alert recipients</label>

                      {/* items-start, not center: the field now carries its own
                          helper line, so centring would push Add down past it. */}
                      <div className="flex items-start gap-2">
                        <Input
                          type="email"
                          value={newRecipient}
                          onChange={value => { setNewRecipient(value); setRecipientError(''); }}
                          helper={recipientError || 'Separate multiple addresses with commas'}
                          status={recipientError ? 'error' : 'neutral'}
                          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addRecipient(); } }}
                          placeholder="name@company.com, another@company.com"
                          disabled={!anyAlertOn}
                          className="flex-1 min-w-0"
                        />
                        <Button
                          variant="outlined"
                          icon={Plus}
                          iconLeft
                          onClick={addRecipient}
                          disabled={!anyAlertOn || !newRecipient.trim()}
                          className="shrink-0"
                        >
                          Add
                        </Button>
                      </div>

                      <div className="flex flex-wrap content-start gap-1.5 lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
                        {recipients.map(r => (
                          <span key={r} className="inline-flex items-center gap-1 max-w-full h-7 pl-2.5 pr-1 rounded-full border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)]">
                            <span className="truncate text-[12px] text-[color:var(--text-primary)]">{r}</span>
                            <button
                              onClick={() => setRecipients(recipients.filter(x => x !== r))}
                              aria-label={`Remove ${r}`}
                              disabled={!anyAlertOn}
                              className="cursor-pointer shrink-0 w-5 h-5 flex items-center justify-center rounded-full text-[color:var(--icon-secondary)] hover:text-[color:var(--icon-primary)] transition-colors disabled:cursor-not-allowed disabled:text-[color:var(--icon-disabled)]"
                            >
                              <XCircle size={14} weight="fill" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="flex justify-end pt-1">
                        <Button
                          onClick={() => {
                            setSaved(alertsForm);
                            dispatch({ type: 'SET_TOAST', payload: { message: 'Configuration saved', type: 'success' } });
                          }}
                          disabled={!alertsDirty}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                    )}
                  </div>
                </div>
                </Card>
              </div>

              {/* Daily Usage Chart */}
              <div className="flex flex-col lg:min-h-0">
                <h3 className="font-bold text-[16px] text-[color:var(--text-primary)] mb-3">Daily usage</h3>
                <Card className="flex flex-col lg:flex-1 lg:min-h-0">
                  <div className="p-5 flex flex-col flex-1 min-h-0">
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    {/* AC-25: range selector */}
                    <DateRangeSelector value={chartRange} onChange={setChartRange} options={CHART_RANGES} />
                    <span className="text-[12px] text-[color:var(--text-tertiary)]">Avg: {avgPerDay}/day</span>
                  </div>
                  <div className="h-[230px] lg:h-auto lg:flex-1 lg:min-h-0">
                    <UsageComboChart
                      data={usageSeries}
                      xKey="label"
                      dataKey="usage"
                      height="100%"
                      barSize={chartDays > 30 ? 4 : chartDays > 7 ? 8 : 16}
                      labelFormatter={(label) => usageSeries.find(d => d.label === label)?.full ?? String(label)}
                    />
                  </div>
                </div>
                </Card>
              </div>  {/* close chart column */}
            </div>  {/* close grid */}
          </div>  {/* close px-6 py-2 */}

          {/* Swappable (Combine) benefit: which categories each membership
              template can spend its points in. */}
          {isSwappable && (
            <>
              <div className="px-4 sm:px-6 pt-5 pb-3 flex items-center justify-between gap-3">
                <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">
                  Swappable Entitlements Detail
                </h3>
                <Button variant="outlined" onClick={() => runPaid('benefit', exportMemberships)}>
                  <PaidControl state={paidState}>
                    <ExportIcon size={13} />
                    <span>Export</span>
                  </PaidControl>
                </Button>
              </div>

              <div className="px-4 sm:px-6 pb-2">
                <Table columns={MEMBERSHIP_COLUMNS} rows={memberships} rowKey={m => m.code} />
              </div>
            </>
          )}

          {/* Recent Activity */}
          <div className="px-4 sm:px-6 pt-5 pb-3">
            <h3 className="font-bold text-[16px] text-[color:var(--text-primary)] mb-3">Recent activity</h3>
            <FilterBar
              search={
                <SearchInput
                  value={activitySearch}
                  onChange={setActivitySearch}
                  placeholder="Search order ID, customers..."
                  className="w-[260px]"
                />
              }
              filters={<>
              <DropdownButton
                label="Status"
                value={statusFilter}
                options={asOptions(['Used', 'Pending', 'Cancelled'])}
                onChange={setStatusFilter}
              />
              <DropdownButton
                label="Customer"
                value={customerFilter}
                options={asOptions(customers)}
                onChange={setCustomerFilter}
              />
              {categories.length > 1 && (
                <DropdownButton
                  label="Category"
                  value={categoryFilter}
                  options={asOptions(categories)}
                  onChange={setCategoryFilter}
                />
              )}
              <DateRangeFilter label="Created time" value={createdRange} onChange={setCreatedRange} />
              <DateRangeFilter label="Redemption time" value={redeemedRange} onChange={setRedeemedRange} />
              <Button
                variant="text"
                className="px-3"
                disabled={!hasActiveFilters}
                onClick={() => {
                  setActivitySearch('');
                  setStatusFilter('');
                  setCustomerFilter('');
                  setCategoryFilter('');
                  setCreatedRange(EMPTY_RANGE);
                  setRedeemedRange(EMPTY_RANGE);
                }}
              >
                Clear all
              </Button>
              </>}
              action={
                <Button
                  variant="outlined"
                  onClick={() => runPaid('benefit', exportActivity)}
                  disabled={filtered.length === 0}
                 
                >
                  <PaidControl state={paidState}>
                    <ExportIcon size={13} />
                    <span>Export</span>
                  </PaidControl>
                </Button>
              }
            />
          </div>

          <div className="px-4 sm:px-6 pb-6">
            <Table
              columns={ACTIVITY_COLUMNS}
              rows={filtered}
              rowKey={row => row.orderId}
              onOpen={row => setSelectedOrder(makeOrder(row, row.module))}
              openLabel={row => `Open order ${row.orderId}`}
              empty={hasHistory ? 'No activity matches your filters.' : 'No data available'}
            />
            <div className="mt-3">
              <span className="text-[12px] text-[color:var(--text-tertiary)]">
                {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

        </div>
      </div>

      {selectedOrder && (
        <OrderDetailPanel
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </PageShell>
  );
}
