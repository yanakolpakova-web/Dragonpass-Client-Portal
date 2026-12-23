import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

interface FilterBarProps {
  /** The search field. Always first, always on the top line. */
  search: ReactNode;
  /** The filter dropdowns and Clear all. They move as one block. */
  filters: ReactNode;
  /** Export, or anything else acting on the result rather than narrowing it. */
  action?: ReactNode;
  className?: string;
}

// `gap-2`, in pixels, because the measurement has to agree with the layout.
const GAP = 8;

/**
 * The search, the filters and the action that acts on the result (D112).
 *
 * One line while everything fits: search, then the filters, then the action
 * pushed right. Once it does not, **the filters go to the second line all
 * together** and the top line keeps the search on the left and the action on
 * the right - rather than shedding one filter at a time, which is what plain
 * `flex-wrap` did and why a lone `Redemption time` sat under the search with
 * Export stranded beside it (Yana, 21 Dec).
 *
 * No CSS does this on its own. A single flex container lays its items out in
 * one order, and this needs two: the filters before the action on one line,
 * after it on two. So the width is measured.
 *
 * The measurement is the sum of the filters' own widths, never the group's
 * rendered width: a trigger hugs its label and is the same size on either
 * line, so `needed` does not change with the answer and the two modes cannot
 * flip-flop between each other.
 */
export function FilterBar({ search, filters, action, className = '' }: FilterBarProps) {
  const [row, setRow] = useState<HTMLDivElement | null>(null);
  const [searchEl, setSearchEl] = useState<HTMLDivElement | null>(null);
  const [filtersEl, setFiltersEl] = useState<HTMLDivElement | null>(null);
  const [actionEl, setActionEl] = useState<HTMLDivElement | null>(null);
  const [stacked, setStacked] = useState(false);

  const measure = useCallback(() => {
    if (!row || !searchEl || !filtersEl) return;
    const kids = [...filtersEl.children] as HTMLElement[];
    const filtersWidth =
      kids.reduce((w, k) => w + k.offsetWidth, 0) + GAP * Math.max(0, kids.length - 1);
    const needed =
      searchEl.offsetWidth +
      GAP +
      filtersWidth +
      (actionEl ? GAP + actionEl.offsetWidth : 0);
    setStacked(needed > row.clientWidth);
  }, [row, searchEl, filtersEl, actionEl]);

  useEffect(() => {
    if (!row || !filtersEl) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    // A filter's trigger grows when it is set - `Status` becomes
    // `Status: Cancelled` - so the block's width changes without the window
    // moving at all.
    ro.observe(filtersEl);
    return () => ro.disconnect();
  }, [row, filtersEl, measure]);

  return (
    <div ref={setRow} className={`flex flex-wrap items-center gap-2 ${className}`}>
      <div ref={setSearchEl} className="shrink-0">
        {search}
      </div>
      <div
        ref={setFiltersEl}
        className={`flex flex-wrap items-center gap-2 ${stacked ? 'order-last basis-full' : ''}`}
      >
        {filters}
      </div>
      {action && (
        <div ref={setActionEl} className="ml-auto shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}
