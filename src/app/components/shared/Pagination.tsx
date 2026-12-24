import type { ReactNode } from 'react';
import { Pagination as AntPagination } from 'antd';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { DropdownButton } from './DropdownButton';
import { CAPTION } from './typeStyles';

interface PaginationProps {
  /** The page on screen, counted from 1. */
  page: number;
  pageSize: number;
  /** How many rows there are after filtering, not how many are on screen. */
  total: number;
  onChange: (page: number) => void;
  /** What a row is, in the plural or not: `uploads`, `failed rows`, `result`. */
  noun?: string;
  /** Page sizes to choose from. Left out, the size is the table's to decide. */
  pageSizes?: number[];
  onPageSizeChange?: (pageSize: number) => void;
}

const count = (n: number) => n.toLocaleString('en-GB');

/**
 * The row under a table: how many rows a page holds, where in the list you
 * are, and the pages themselves (D184).
 *
 * Ant's underneath, so a long list folds into `1 … 4 5 6 … 33` and the arrows
 * switch themselves off at either end. The four it replaced each drew their
 * own: page numbers on a dashboard, `Page 1 of 4` in two places, a bare number
 * in a third.
 *
 * **One page, no pages.** With everything on screen only the count is left -
 * two dead arrows either side of a 1 are three controls that do nothing.
 */
export function Pagination({
  page, pageSize, total, onChange, noun, pageSizes, onPageSizeChange,
}: PaginationProps) {
  const start = (page - 1) * pageSize;
  const range = total > pageSize
    ? `${count(start + 1)}–${count(Math.min(start + pageSize, total))} of ${count(total)}`
    : count(total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      {pageSizes && onPageSizeChange ? (
        <div className="flex items-center gap-2">
          <span className={CAPTION}>Rows per page</span>
          <DropdownButton
            label="Rows per page"
            title="Rows per page"
            clearable={false}
            value={String(pageSize)}
            onChange={v => onPageSizeChange(Number(v))}
            options={pageSizes.map(n => ({ value: String(n), label: String(n) }))}
          />
        </div>
      ) : null}

      <div className="ml-auto flex flex-wrap items-center gap-3">
        <span className={CAPTION}>{noun ? `${range} ${noun}` : range}</span>
        <AntPagination
          current={page}
          pageSize={pageSize}
          total={total}
          onChange={onChange}
          showSizeChanger={false}
          showLessItems
          responsive={false}
          hideOnSinglePage
          prevIcon={<Arrow label="Previous page"><CaretLeft size={16} /></Arrow>}
          nextIcon={<Arrow label="Next page"><CaretRight size={16} /></Arrow>}
        />
      </div>
    </div>
  );
}

// Ant's list item takes the click and the focus, so this is not a second tab
// stop: the button inside it is the shape its styles are written for.
function Arrow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button type="button" tabIndex={-1} aria-label={label} className="ant-pagination-item-link">
      {children}
    </button>
  );
}
