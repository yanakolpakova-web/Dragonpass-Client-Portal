// Dashboard data derived from the selected date range and grain. One range and
// one grain drive every widget on a dashboard, so the series below are
// generated from them rather than stored per widget.
//
// The grain is the user's to pick, not the range's to decide: any range can be
// read daily, weekly or monthly, and it is daily until they say otherwise. A
// single-day range is one point whatever the grain.
//
// Values are deterministic: the same range always produces the same numbers, so
// nothing shifts between renders.

import type { DateRange, Grain } from './types';

export type { Grain };

export const GRAINS: { value: Grain; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export const DEFAULT_GRAIN: Grain = 'daily';

// A custom range spanning years would otherwise chart thousands of points.
const MAX_BUCKETS = 366;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 86_400_000;

function dayLabel(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

// A week reads as the days it covers, so it can't be mistaken for a single day.
function weekLabel(from: Date, to: Date): string {
  return from.getMonth() === to.getMonth()
    ? `${from.getDate()}–${to.getDate()} ${MONTHS[from.getMonth()]}`
    : `${dayLabel(from)} – ${dayLabel(to)}`;
}

function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

function monthLabel(d: Date): string {
  // Full year, so a month bucket can't be read as a day ("Sep 26").
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Parses a custom range, returning null while it is incomplete or inverted. */
function customSpan(range: DateRange): { from: Date; to: Date; days: number } | null {
  if (range.value !== 'custom' || !range.from || !range.to) return null;
  const from = new Date(`${range.from}T00:00:00`);
  const to = new Date(`${range.to}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to < from) return null;
  return { from, to, days: Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1 };
}

/** The trigger label: a complete custom range reads as its own dates. */
export function dateRangeLabel(range: DateRange): string {
  const span = customSpan(range);
  if (!span) return range.label;
  return span.days === 1 ? dayLabel(span.from) : `${dayLabel(span.from)} – ${dayLabel(span.to)}`;
}

/** The period a range covers. The presets end yesterday — today is still in progress. */
function periodBounds(range: DateRange): { from: Date; to: Date; days: number } {
  const span = customSpan(range);
  if (span) return span;

  const days = range.value === 'yesterday' ? 1 : range.value === '7d' ? 7 : range.value === '90d' ? 90 : 30;
  const to = startOfDay(new Date());
  to.setDate(to.getDate() - 1);
  const from = new Date(to);
  from.setDate(from.getDate() - (days - 1));
  return { from, to, days };
}

/** Smooth, repeatable variation around 1 — no randomness, so renders are stable. */
function wave(i: number, seed: number): number {
  return 1 + 0.16 * Math.sin(i * 1.3 + seed) + 0.07 * Math.cos(i * 0.7 + seed * 2);
}

interface Bucket {
  label: string;
  index: number;
  /** 0 → oldest bucket, 1 → newest. Drives the slow growth in population figures. */
  progress: number;
  /** Days this bucket actually covers — flow metrics (orders, revenue) scale by it. */
  days: number;
}

function bucketList(range: DateRange, grain: Grain): Bucket[] {
  const { from, to, days } = periodBounds(range);
  if (days === 1) return [{ label: dayLabel(from), index: 0, progress: 1, days: 1 }];

  const starts: Date[] = [];
  if (grain === 'monthly') {
    const cursor = new Date(from.getFullYear(), from.getMonth(), 1);
    while (cursor <= to && starts.length < MAX_BUCKETS) {
      starts.push(new Date(cursor));
      cursor.setMonth(cursor.getMonth() + 1);
    }
  } else {
    const step = grain === 'weekly' ? 7 : 1;
    const cursor = new Date(from);
    while (cursor <= to && starts.length < MAX_BUCKETS) {
      starts.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + step);
    }
  }

  return starts.map((start, index) => {
    const next = starts[index + 1];
    // The first and last buckets can be partial — a month the range starts
    // halfway through counts only the days inside the range.
    const covered = index === 0 ? from : start;
    const end = next ? new Date(next.getTime() - DAY_MS) : to;
    return {
      label:
        grain === 'monthly' ? monthLabel(start)
        : grain === 'weekly' ? weekLabel(covered, end)
        : dayLabel(start),
      index,
      progress: starts.length === 1 ? 1 : index / (starts.length - 1),
      days: Math.max(1, Math.round((startOfDay(end).getTime() - startOfDay(covered).getTime()) / DAY_MS) + 1),
    };
  });
}

export function bucketLabels(range: DateRange, grain: Grain = DEFAULT_GRAIN): string[] {
  return bucketList(range, grain).map(b => b.label);
}

function buckets(range: DateRange, grain: Grain): Bucket[] {
  return bucketList(range, grain);
}

// Per-day baselines, chosen to line up with the Overview KPI figures:
// ~12.4K eligible users, ~8.9K active, ~5.2K orders and £2.4M GMV a month.
const PER_DAY = {
  newUsers: 150,
  orders: 173,
  entitlementShare: 0.72,
  revenue: 80_000,
};

export function orderBreakdownSeries(range: DateRange, grain: Grain = DEFAULT_GRAIN) {
  return buckets(range, grain).map(b => {
    const total = Math.round(PER_DAY.orders * b.days * wave(b.index, 0.4));
    const entitlement = Math.round(total * PER_DAY.entitlementShare);
    return { label: b.label, entitlement, purchased: total - entitlement };
  });
}

export function programReachSeries(range: DateRange, grain: Grain = DEFAULT_GRAIN) {
  return buckets(range, grain).map(b => ({
    label: b.label,
    eligible: Math.round(11_600 + 800 * b.progress),
    active: Math.round((8_300 + 600 * b.progress) * wave(b.index, 1.1)),
    new: Math.round(PER_DAY.newUsers * b.days * wave(b.index, 2.3)),
  }));
}

export function userActivitySeries(range: DateRange, grain: Grain = DEFAULT_GRAIN) {
  return buckets(range, grain).map(b => ({
    label: b.label,
    newUsers: Math.round(PER_DAY.newUsers * b.days * wave(b.index, 2.3)),
    activeUsers: Math.round(PER_DAY.newUsers * 3.6 * b.days * wave(b.index, 0.8)),
  }));
}

export function revenueTrendSeries(range: DateRange, grain: Grain = DEFAULT_GRAIN) {
  return buckets(range, grain).map(b => ({
    label: b.label,
    revenue: Math.round(PER_DAY.revenue * b.days * wave(b.index, 1.7)),
  }));
}

export interface ActivityRow {
  bucket: string;
  newUsers: number;
  activeUsers: number;
  totalUsers: number;
  totalOrders: number;
  entitlement: number;
  purchased: number;
  value: string;
  utilization: string;
  conversionRate: string;
}

export function activitySummaryRows(range: DateRange, grain: Grain = DEFAULT_GRAIN): ActivityRow[] {
  return buckets(range, grain).map(b => {
    const newUsers = Math.round(PER_DAY.newUsers * b.days * wave(b.index, 2.3));
    const activeUsers = Math.round((8_300 + 600 * b.progress) * wave(b.index, 1.1));
    const totalOrders = Math.round(PER_DAY.orders * b.days * wave(b.index, 0.4));
    const entitlement = Math.round(totalOrders * PER_DAY.entitlementShare);
    const value = Math.round(PER_DAY.revenue * b.days * wave(b.index, 1.7));
    return {
      bucket: b.label,
      newUsers,
      activeUsers,
      totalUsers: Math.round(11_600 + 800 * b.progress),
      totalOrders,
      entitlement,
      purchased: totalOrders - entitlement,
      value: value >= 1000 ? `£${Math.round(value / 1000)}k` : `£${value}`,
      utilization: `${(68 + 6 * wave(b.index, 0.2) - 6).toFixed(1)}%`,
      conversionRate: `${(18 + 4 * wave(b.index, 1.4) - 4).toFixed(1)}%`,
    };
  });
}

// Only worth paging once the table runs past what fits on screen — which now
// depends on the grain as much as the range.
export function supportsPaging(range: DateRange, grain: Grain = DEFAULT_GRAIN): boolean {
  return bucketList(range, grain).length > 10;
}

/** Column heading for the first column of the activity table. */
export function bucketColumnLabel(range: DateRange, grain: Grain = DEFAULT_GRAIN): string {
  return grain === 'monthly' ? 'Month' : grain === 'weekly' ? 'Week' : 'Date';
}

// ── KPI trends ──────────────────────────────────────────────
// KPI widgets carry a single headline figure. To chart one over the selected
// range, the figure is split into prefix / number / suffix, walked backwards to
// where its trend says the period started, and jittered with the same wave() the
// other series use — so the line always ends on the number shown on the card.

export interface ParsedKpiValue {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
}

export function parseKpiValue(raw?: string): ParsedKpiValue | null {
  if (!raw) return null;
  const m = raw.match(/^([^\d-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const digits = m[2].replace(/,/g, '');
  const value = parseFloat(digits);
  if (Number.isNaN(value)) return null;
  return { value, prefix: m[1], suffix: m[3], decimals: (digits.split('.')[1] ?? '').length };
}

export function formatKpiValue(n: number, parsed: ParsedKpiValue): string {
  const rounded = n.toFixed(parsed.decimals);
  const withSeparators = parsed.decimals === 0 ? Number(rounded).toLocaleString() : rounded;
  return `${parsed.prefix}${withSeparators}${parsed.suffix}`;
}

/** Stable per-widget seed, so each KPI's line has its own shape. */
function seedFor(id: string): number {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) % 997;
  return seed / 997 * Math.PI * 2;
}

export function kpiTrendSeries(
  widget: { id: string; mockValue?: string; mockTrend?: number },
  range: DateRange,
  grain: Grain = DEFAULT_GRAIN,
): { label: string; value: number }[] {
  const parsed = parseKpiValue(widget.mockValue);
  const end = parsed?.value ?? 100;
  const trend = widget.mockTrend ?? 0;
  // Where the period started, given the trend quoted on the card.
  const start = trend === -100 ? end : end / (1 + trend / 100);
  const seed = seedFor(widget.id);
  const list = buckets(range, grain);

  return list.map(b => {
    const along = start + (end - start) * b.progress;
    // The last point is the figure on the card itself, so the two always agree.
    const value = b.index === list.length - 1 ? end : along * wave(b.index, seed);
    return { label: b.label, value: Number(value.toFixed(Math.max(2, parsed?.decimals ?? 0))) };
  });
}

/** Revenue split the way orders are: entitlement redemptions vs purchased. */
export function transactionRevenueSeries(range: DateRange, grain: Grain = DEFAULT_GRAIN) {
  return buckets(range, grain).map(b => {
    const total = PER_DAY.revenue * b.days * wave(b.index, 1.7);
    const entitlement = Math.round(total * PER_DAY.entitlementShare);
    return { label: b.label, entitlement, purchased: Math.round(total) - entitlement };
  });
}
