import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Table as AntTable } from 'antd';
import { CaretRight } from '@phosphor-icons/react';
import { cn } from './cn';

export interface Column<T> {
  /** In sentence case: the header puts it in capitals. Empty over an icon. */
  title: string;
  /** The least the column is, in pixels: its longest content plus 16 (D95). */
  width?: number;
  /** The share it takes of the room left over. 1 unless said, 0 for a value of fixed length. */
  grow?: number;
  /** Stays put while the rest scrolls under it (D187, D188). */
  pinned?: 'left' | 'right';
  cell: (row: T) => ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** The row opens something: a click, Enter or Space. */
  onOpen?: (row: T) => void;
  /** What opening it is called, for a screen reader: `Open order ORD-…`. */
  openLabel?: (row: T) => string;
  /** What stands in the rows' place when there are none. */
  empty?: ReactNode;
  size?: 'default' | 'small';
  /** Drawn under the rows, on the same surface. */
  footer?: ReactNode;
  /** Inside a card that already draws the surface: no border, no header fill. */
  bare?: boolean;
}

/**
 * Whether the table is wider than its surface. Watched on the element, not on
 * `scrollLeft`: content runs under the pinned cell before anything is scrolled
 * (D99), and the surface also narrows when the rail opens.
 */
function useOverflowing() {
  const [wrapper, setWrapper] = useState<HTMLDivElement | null>(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const scroller = wrapper?.querySelector('.ant-table-content');
    if (!scroller) return;
    const measure = () => setOverflowing(scroller.scrollWidth > scroller.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [wrapper]);

  return [setWrapper, overflowing] as const;
}

/**
 * Every table in the product (D193), on Ant's own.
 *
 * Ant brings the `<table>`, the sideways scroll and the pinned columns. Ours is
 * how the room is shared: Ant hands spare width out in proportion to each
 * column, which makes the widest one wider still. Here a column takes its own
 * width and an equal share of what is left over (D95).
 */
export function Table<T extends object>({
  columns, rows, rowKey, onOpen, openLabel, empty, size = 'default', footer, bare = false,
}: TableProps<T>) {
  const [setWrapper, overflowing] = useOverflowing();
  const least = columns.reduce((sum, c) => sum + (c.width ?? 0), 0);
  const shares = columns.reduce((sum, c) => sum + (c.grow ?? 1), 0);

  const width = ({ width: own, grow = 1 }: Column<T>) =>
    own && shares ? `calc(${own}px + max(0px, 100cqw - ${least}px) * ${grow / shares})` : own;

  return (
    <div
      ref={setWrapper}
      className={cn(
        'dp-table',
        bare
          ? 'dp-table-bare'
          : '@container bg-[color:var(--surface-default)] rounded-xl border border-[color:var(--border-default)] overflow-hidden',
        overflowing && 'dp-table-overflowing',
      )}
    >
      <AntTable<T>
        size={size === 'small' ? 'small' : undefined}
        columns={columns.map((c, i) => ({
          key: c.title || i,
          title: c.title,
          width: width(c),
          fixed: c.pinned,
          render: (_: unknown, row: T) => c.cell(row),
        }))}
        dataSource={rows}
        rowKey={rowKey}
        pagination={false}
        // Inside a card the columns take the widths of what they hold, and the
        // card is what scrolls.
        tableLayout={bare ? 'auto' : 'fixed'}
        scroll={bare ? undefined : { x: least }}
        locale={{ emptyText: empty }}
        footer={footer ? () => footer : undefined}
        rowClassName={onOpen ? 'group cursor-pointer' : 'group'}
        onRow={onOpen && (row => ({
          tabIndex: 0,
          'aria-label': openLabel?.(row),
          onClick: () => onOpen(row),
          onKeyDown: e => {
            // Only the row's own keys: a button inside it answers for itself.
            if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
            e.preventDefault();
            onOpen(row);
          },
        }))}
      />
    </div>
  );
}

/**
 * What the last cell of a row that opens something ends in (D99). A marker,
 * not a control: the whole row is what is clicked.
 */
export function RowCaret() {
  return (
    <CaretRight
      size={14}
      className="shrink-0 text-[color:var(--icon-secondary)] group-hover:text-[color:var(--icon-primary)] transition-colors"
    />
  );
}
