import { DATE_RANGES } from '../../data';
import type { DateRange } from '../../types';

/**
 * A share link carries everything the page it opens needs, because the viewer
 * has no account to read it from: which dashboard, which period, and the day
 * the link stops working.
 *
 * `#share/<dashboard id>?range=<preset|from:to>&expires=<yyyy-mm-dd|never>`
 *
 * The expiry is an absolute date, not the 7/30/never the sharer picked. A
 * window only means something against the day it was issued, and a link that
 * carried "30d" would be thirty days old forever.
 */
export interface SharedLink {
  dashboardId: string;
  range: DateRange;
  /** null when the sharer chose Never. */
  expires: string | null;
}

export type ExpiryOption = '7d' | '30d' | 'never';

function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function expiryDate(option: ExpiryOption, from = new Date()): string | null {
  if (option === 'never') return null;
  const d = new Date(from);
  d.setDate(d.getDate() + (option === '7d' ? 7 : 30));
  return isoDay(d);
}

export function hasExpired(expires: string | null, today = new Date()): boolean {
  return !!expires && expires < isoDay(today);
}

/** 7 January 2027 — spelled out, since the viewer may be anywhere. */
export function expiryLabel(expires: string): string {
  return new Date(`${expires}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function rangeParam(range: DateRange) {
  return range.value === 'custom' ? `${range.from ?? ''}:${range.to ?? ''}` : range.value;
}

export function buildShareHash(dashboardId: string, range: DateRange, expires: string | null) {
  return `#share/${dashboardId}?range=${rangeParam(range)}&expires=${expires ?? 'never'}`;
}

export function parseShareHash(hash: string): SharedLink | null {
  const match = /^#share\/([^?]+)\?(.*)$/.exec(hash);
  if (!match) return null;

  const [, dashboardId, query] = match;
  const params = new URLSearchParams(query);
  const rangeValue = params.get('range') ?? '';
  const expires = params.get('expires');

  const preset = DATE_RANGES.find(dr => dr.value === rangeValue && dr.value !== 'custom');
  let range: DateRange | null = preset ? { ...preset } : null;
  if (!range && rangeValue.includes(':')) {
    const [from, to] = rangeValue.split(':');
    if (from && to) range = { label: 'Custom Range', value: 'custom', from, to };
  }
  if (!range) return null;

  return { dashboardId, range, expires: !expires || expires === 'never' ? null : expires };
}
