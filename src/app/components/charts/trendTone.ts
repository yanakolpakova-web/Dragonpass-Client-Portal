import type { Widget } from '../../types';

/**
 * Green for a change that is good, red for one that is bad. For most figures up
 * is good; `lowerIsBetter` turns that round for a cost, a wait or a loss. The
 * arrow still says which way the number went (D202).
 */
export function trendTone({ mockTrend = 0, lowerIsBetter = false }: Widget) {
  const good = mockTrend === 0 || (mockTrend > 0) !== lowerIsBetter;
  return good ? 'text-[color:var(--status-success-text)]' : 'text-[color:var(--status-error-text)]';
}
