import { useState, useRef, useEffect, useCallback, useLayoutEffect } from 'react';
import {
  LayoutDashboard, Users, X,
  ArrowUpRight, ArrowDownRight, Star, CheckCircle, ShoppingCart, Gift,
  DollarSign, BarChart, GripVertical, ChevronDown, ChevronLeft, ChevronRight, Check,
  Clock, Percent, RefreshCw, PieChart, Receipt,
} from 'lucide-react';
import { useApp } from '../store';
import { CONTROL_BASE, CONTROL_OPEN } from './shared/fieldStyles';
import { cn } from './ui/utils';
import { ALL_WIDGETS } from '../data';
import { activitySummaryRows, bucketColumnLabel, supportsPaging } from '../timeSeries';
import { Widget, DateRange, Grain } from '../types';
import { getChartForWidget, CHANNEL_PERFORMANCE, TOP_SUPPLIERS } from './charts/ChartVisualizations';
import { KpiTrendModal } from './charts/KpiTrendModal';
import { WidgetExport } from './paid/WidgetExport';

// ── Helpers ─────────────────────────────────────────────────

const GRID_COLS = 12;

// The width WidgetExport occupies measured from the card's right edge: the
// badge slot (always the locked variant, the widest it gets), the 6px gap, the
// 36px button and the 8px inset. Titles reserve it so a long name runs to an
// ellipsis instead of under the badge.
const EXPORT_SLOT = 'pr-[82px]';

function getColSpan(widget: Widget): number {
  if (widget.colSpan) return widget.colSpan;
  if (widget.type === 'TABLE') return 12;
  if (widget.type === 'CHART') return 6;
  return 4;
}

function colSpanClass(span: number, lone = false): string {
  if (span === 12) return 'col-span-12';
  if (span === 6) return 'col-span-12 lg:col-span-6';
  // KPI cards reflow like the Benefits grid: one per row on a phone, two from
  // sm, three from lg — and four from xl for the quarter-width ones. `lone`
  // skips the two-across step for a KPI that would sit beside empty space.
  const twoAcross = lone ? 'col-span-12' : 'col-span-12 sm:col-span-6';
  return span === 3 ? `${twoAcross} lg:col-span-4 xl:col-span-3` : `${twoAcross} lg:col-span-4`;
}

function getColSpanClass(widget: Widget): string {
  return colSpanClass(getColSpan(widget));
}

// ── Empty State ─────────────────────────────────────────────

// `empty` covers a dashboard that is open but has no widgets yet — the builder
// has no dashboard list to send anyone back to.
function EmptyState({ empty = false }: { empty?: boolean }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center max-w-[420px]">
        <div className="mx-auto w-16 h-16 rounded-full bg-[#f1f5f9] flex items-center justify-center mb-4">
          <LayoutDashboard size={32} className="text-[#62748e]" />
        </div>
        <h2 className="font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333] mb-2">
          {empty ? 'No widgets yet' : 'Select a dashboard'}
        </h2>
        <p className="font-['Cabin',sans-serif] text-[14px] text-[#62748e] mb-6">
          {empty
            ? 'Add widgets from the library on the left to build this dashboard.'
            : 'Choose a dashboard from the sidebar or create a new one to get started.'}
        </p>
      </div>
    </div>
  );
}

// ── Resize Handle (Triangle) ─────────────────────────────────

function ResizeHandle({ onResizeStart }: { onResizeStart: (e: React.MouseEvent) => void }) {
  return (
    <div
      className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-10 group/resize"
      onMouseDown={onResizeStart}
      title="Drag to resize"
    >
      <svg width="14" height="14" viewBox="0 0 6 6" fill="none" className="absolute bottom-[3px] right-[3px]">
        <path d="M6 0H0L6 6V0Z" fill="#1D293D" opacity="0.5" />
      </svg>
    </div>
  );
}

// ── KPI Widget Card ─────────────────────────────────────────

// The icon each KPI is shown with, on the card and in its trend modal.
const KPI_ICONS: Record<string, React.ElementType> = {
  'w-transaction-revenue': Receipt,
  'w-revenue-mix': PieChart,
  'w-conversion-rate-fin': Percent,
  'w-order-confirmation': CheckCircle,
  'w-automation-rate': Percent,
  'w-response-time': Clock,
  'w-mau': Users,
  'w-dau-engagement': Clock,
  'w-mac-orders': ShoppingCart,
  'w-total-requests': BarChart,
  'w-request-rate': Percent,
  'w-repeat-users': RefreshCw,
  'w-eligible-members': Users,
  'w-active-members': CheckCircle,
  'w-engagement-rate': ArrowUpRight,
  'w-gmv': DollarSign,
  'w-total-orders': ShoppingCart,
  'w-entitlement-util': Gift,
  'w-satisfaction': Star,
};

export function KpiIcon({ widgetId, className = 'text-[#62748e]' }: { widgetId: string; className?: string }) {
  const Icon = KPI_ICONS[widgetId] ?? BarChart;
  return <Icon size={16} className={className} />;
}

function KpiCard({
  widget, onRemove, isEditMode, extraHeight,
  onResizeStart, isDragging, onOpenTrend, exportable,
}: {
  widget: Widget;
  onRemove?: () => void;
  isEditMode?: boolean;
  extraHeight?: number;
  onResizeStart?: (e: React.MouseEvent) => void;
  isDragging?: boolean;
  /** Set while viewing a dashboard: the card opens its trend. */
  onOpenTrend?: () => void;
  /** A live widget on a dashboard, rather than a library preview. */
  exportable?: boolean;
}) {
  return (
    <div
      onClick={onOpenTrend}
      onKeyDown={onOpenTrend ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenTrend(); } } : undefined}
      role={onOpenTrend ? 'button' : undefined}
      tabIndex={onOpenTrend ? 0 : undefined}
      className={`bg-white rounded-xl border border-[#e2e8f0] relative group min-w-0 h-full select-none transition-[box-shadow,background-color,border-color] duration-200 ${
        isDragging ? 'shadow-lg shadow-black/15 scale-[1.02] z-50 ring-2 ring-[#0a2333]/10' : ''
      } ${
        onOpenTrend
          ? 'cursor-pointer hover:border-[#0a2333]/30 hover:bg-[#f9fafb] focus:outline-none focus-visible:border-[#0a2333] focus-visible:ring-2 focus-visible:ring-[#0a2333]/20'
          : ''
      }`}
      style={{ height: extraHeight ? `calc(100% + ${extraHeight}px)` : undefined }}
    >
      {isEditMode && (
        <div className="absolute top-2 left-2 text-[#62748e] cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <GripVertical size={14} />
        </div>
      )}

      {exportable && <WidgetExport widget={widget} />}

      <div className="p-4 flex flex-col gap-1 h-full">
        {onRemove && (
          <button
            onClick={onRemove}
            className="cursor-pointer absolute top-2 right-2 w-6 h-6 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-gray-100 transition-all z-10"
          >
            <X size={14} className="text-[#62748e]" />
          </button>
        )}
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-2 min-w-0 ${exportable ? EXPORT_SLOT : ''}`}>
            <KpiIcon widgetId={widget.id} />
            <span className="font-['Cabin',sans-serif] text-[13px] text-[#62748e] truncate">{widget.name}</span>
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-['Cabin',sans-serif] font-bold text-[28px] text-[#0a2333] leading-tight">
            {widget.mockValue ?? '—'}
          </span>
          {widget.mockTrend !== undefined && (
            <span className={`flex items-center gap-0.5 font-['Cabin',sans-serif] text-[12px] ${widget.mockTrend >= 0 ? 'text-[#008236]' : 'text-[#d4183d]'}`}>
              {widget.mockTrend >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {Math.abs(widget.mockTrend)}%
            </span>
          )}
        </div>
        <p className="font-['Cabin',sans-serif] text-[12px] text-[#62748e]">
          {widget.mockSubtext ?? widget.description}
        </p>
      </div>

      {isEditMode && onResizeStart && <ResizeHandle onResizeStart={onResizeStart} />}
    </div>
  );
}

// ── Chart Placeholder ───────────────────────────────────────

function ChartPlaceholder({
  widget, onRemove, isEditMode, extraHeight,
  onResizeStart, isDragging, exportable,
}: {
  widget: Widget;
  onRemove?: () => void;
  isEditMode?: boolean;
  extraHeight?: number;
  onResizeStart?: (e: React.MouseEvent) => void;
  isDragging?: boolean;
  exportable?: boolean;
}) {
  return (
    <div
      className={`bg-white rounded-xl border border-[#e2e8f0] relative group h-full select-none transition-shadow duration-200 ${
        isDragging ? 'shadow-lg shadow-black/15 scale-[1.02] z-50 ring-2 ring-[#0a2333]/10' : ''
      }`}
    >
      {isEditMode && (
        <div className="absolute top-2 left-2 text-[#62748e] cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <GripVertical size={14} />
        </div>
      )}

      {onRemove && (
        <button
          onClick={onRemove}
          className="cursor-pointer absolute top-2 right-2 w-6 h-6 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-gray-100 transition-all z-10"
        >
          <X size={14} className="text-[#62748e]" />
        </button>
      )}
      {exportable && <WidgetExport widget={widget} />}

      <div className="p-4">
        <h3 className={`font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333] truncate ${exportable ? EXPORT_SLOT : ''}`}>
          {widget.name}
        </h3>
        <p className={`font-['Cabin',sans-serif] text-[12px] text-[#6a7282] mb-3 ${exportable ? EXPORT_SLOT : ''}`}>
          {widget.description}
        </p>
        <div style={{ minHeight: `${200 + (extraHeight ?? 0)}px` }}>
          {getChartForWidget(widget.id) ?? (
            <div
              className="bg-[#f9fafb] rounded-lg flex items-center justify-center border border-dashed border-[#e2e8f0]"
              style={{ height: `${200 + (extraHeight ?? 0)}px` }}
            >
              <p className="font-['Cabin',sans-serif] text-[13px] text-[#62748e]">Chart visualization placeholder</p>
            </div>
          )}
        </div>
      </div>

      {isEditMode && onResizeStart && <ResizeHandle onResizeStart={onResizeStart} />}
    </div>
  );
}

// ── Table Widget ────────────────────────────────────────────

const PAGE_SIZES = [10, 20, 50, 100];

function RowsPerPage({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(CONTROL_BASE, 'cursor-pointer flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[13px] font-medium text-[#0a2333]', open && CONTROL_OPEN)}
      >
        {value}
        <ChevronDown size={14} className={`text-[#62748e] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 bottom-full mb-1 bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50 min-w-[88px]">
          {PAGE_SIZES.map(size => (
            <button
              key={size}
              onClick={() => { onChange(size); setOpen(false); }}
              className={`cursor-pointer w-full flex items-center justify-between gap-2 px-3 py-1.5 text-left text-[13px] font-['Cabin',sans-serif] hover:bg-[#f9fafb] transition-colors ${
                size === value ? 'text-[#0a2333] font-medium' : 'text-[#62748e]'
              }`}
            >
              {size}
              {size === value && <Check size={14} className="text-[#0a2333] shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Tables with fixed contents, as opposed to the activity summary, which is
// built from the selected date range.
type Cell = string | number | { badge: string; tone: 'good' | 'warn' | 'bad' };

const STATIC_TABLES: Record<string, { headers: string[]; rows: Cell[][] }> = {
  'w-user-segments': {
    headers: ['Segment', 'Users', 'Avg. Orders', 'Value'],
    rows: [
      ['Eligible Users', 195, '3.6', '$0.00'],
      ['Active Users', 81, '8.7', '$0.00'],
      ['With Orders', 55, '12.9', '$0.00'],
      ['Repeat Users', 29, '23.5', '$0.00'],
    ],
  },
  'w-supplier-rankings': {
    headers: ['Supplier', 'Orders', 'Spend (GMV)', 'Avg Order Value', 'Spend Share'],
    rows: (() => {
      const total = TOP_SUPPLIERS.reduce((sum, su) => sum + su.value, 0);
      return TOP_SUPPLIERS.slice(0, 5).map(su => [
        su.name,
        su.orders,
        `£${su.value.toLocaleString()}`,
        `£${Math.round(su.value / su.orders).toLocaleString()}`,
        `${((su.value / total) * 100).toFixed(2)}%`,
      ]);
    })(),
  },
  'w-channel-performance': {
    headers: ['Channel', 'Volume', 'SLA %', 'Response Time', 'Status'],
    rows: CHANNEL_PERFORMANCE.map(c => [
      c.channel,
      c.volume >= 1000 ? `${(c.volume / 1000).toFixed(2)}K` : String(c.volume),
      `${c.sla.toFixed(2)}%`,
      c.responseTime,
      c.sla >= 95
        ? { badge: 'Excellent', tone: 'good' as const }
        : c.sla >= 85
          ? { badge: 'Good', tone: 'warn' as const }
          : { badge: 'Fail', tone: 'bad' as const },
    ]),
  },
};

const BADGE_TONES = {
  good: 'bg-[#dcfce7] text-[#166534]',
  warn: 'bg-[#fef9c3] text-[#854d0e]',
  bad: 'bg-[#fee2e2] text-[#991b1b]',
};

function TableCell({ cell }: { cell: Cell }) {
  if (typeof cell === 'object') {
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-['Cabin',sans-serif] ${BADGE_TONES[cell.tone]}`}>
        {cell.badge}
      </span>
    );
  }
  return <>{cell}</>;
}

function TableWidget({
  widget, onRemove, isEditMode, extraHeight,
  onResizeStart, isDragging, range, grain, exportable,
}: {
  range: DateRange;
  grain: Grain;
  widget: Widget;
  onRemove?: () => void;
  isEditMode?: boolean;
  extraHeight?: number;
  onResizeStart?: (e: React.MouseEvent) => void;
  isDragging?: boolean;
  exportable?: boolean;
}) {
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [page, setPage] = useState(1);

  const rows = activitySummaryRows(range, grain);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));

  // A new range or page size can leave the current page out of bounds.
  useEffect(() => {
    setPage(1);
  }, [range.value, range.from, range.to, grain, pageSize]);

  const paged = supportsPaging(range, grain);
  const current = Math.min(page, totalPages);
  const start = (current - 1) * pageSize;
  const visibleRows = paged ? rows.slice(start, start + pageSize) : rows;
  const staticTable = STATIC_TABLES[widget.id];

  return (
    <div
      className={`bg-white rounded-xl border border-[#e2e8f0] relative group h-full select-none transition-shadow duration-200 ${
        isDragging ? 'shadow-lg shadow-black/15 scale-[1.02] z-50 ring-2 ring-[#0a2333]/10' : ''
      }`}
    >
      {isEditMode && (
        <div className="absolute top-2 left-2 text-[#62748e] cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <GripVertical size={14} />
        </div>
      )}

      {onRemove && (
        <button
          onClick={onRemove}
          className="cursor-pointer absolute top-2 right-2 w-6 h-6 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-gray-100 transition-all z-10"
        >
          <X size={14} className="text-[#62748e]" />
        </button>
      )}
      {exportable && <WidgetExport widget={widget} />}

      <div className="p-4">
        <h3 className={`font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333] truncate ${exportable ? EXPORT_SLOT : ''}`}>
          {widget.name}
        </h3>
        <p className={`font-['Cabin',sans-serif] text-[12px] text-[#6a7282] mb-3 ${exportable ? EXPORT_SLOT : ''}`}>
          {widget.description}
        </p>
        <div className="overflow-x-auto" style={{ maxHeight: extraHeight ? `${300 + extraHeight}px` : undefined }}>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#e2e8f0]">
                {(staticTable?.headers
                  ?? [bucketColumnLabel(range, grain), 'New Members', 'Active Members', 'Total Members', 'Total Orders', 'Entitlement', 'Purchased', 'Value', 'Utilization', 'Conversion Rate']
                ).map(h => (
                  <th key={h} className="py-2 px-3 font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {staticTable?.rows.map((row, i) => (
                <tr key={i} className="border-b border-[#f3f4f6] hover:bg-[#f9fafb]">
                  {row.map((cell, j) => (
                    <td key={j} className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">
                      <TableCell cell={cell} />
                    </td>
                  ))}
                </tr>
              ))}
              {!staticTable && visibleRows.map(row => (
                <tr key={row.bucket} className="border-b border-[#f3f4f6] hover:bg-[#f9fafb]">
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333] whitespace-nowrap">{row.bucket}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.newUsers.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.activeUsers.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.totalUsers.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.totalOrders}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.entitlement.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.purchased}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.value}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.utilization}</td>
                  <td className="py-2.5 px-3 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{row.conversionRate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {paged && !staticTable && (
        <div className="flex items-center justify-between gap-4 flex-wrap pt-3 mt-3 border-t border-[#e5e7eb]">
          <div className="flex items-center gap-2">
            <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">Rows per page</span>
            <RowsPerPage value={pageSize} onChange={setPageSize} />
          </div>

          <div className="flex items-center gap-3">
            <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
              {rows.length === 0 ? '0' : `${start + 1}–${Math.min(start + pageSize, rows.length)}`} of {rows.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(current - 1)}
                disabled={current === 1}
                className="cursor-pointer w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-default transition-colors"
                title="Previous page"
              >
                <ChevronLeft size={16} className="text-[#45556c]" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`cursor-pointer w-8 h-8 flex items-center justify-center rounded-md font-['Cabin',sans-serif] text-[13px] transition-colors ${
                    n === current ? 'bg-[#0a2333] text-white font-semibold' : 'text-[#45556c] hover:bg-gray-100'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                onClick={() => setPage(current + 1)}
                disabled={current === totalPages}
                className="cursor-pointer w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-default transition-colors"
                title="Next page"
              >
                <ChevronRight size={16} className="text-[#45556c]" />
              </button>
            </div>
          </div>
        </div>
        )}
      </div>

      {isEditMode && onResizeStart && <ResizeHandle onResizeStart={onResizeStart} />}
    </div>
  );
}

// ── Drag State ──────────────────────────────────────────────

interface DragState {
  widgetId: string;
  dropIndex: number;
  mouseX: number;
  mouseY: number;
  offsetX: number;
  offsetY: number;
  sourceRect: DOMRect;
}

// ── Drop Index Calculation ──────────────────────────────────

function computeDropIndex(
  mouseX: number,
  mouseY: number,
  gridEl: HTMLElement,
  displayWidgets: Widget[],
  draggedColSpan: number,
): number {
  const gridRect = gridEl.getBoundingClientRect();
  const gap = 16;
  const cols = GRID_COLS;
  const colWidth = (gridRect.width - (cols - 1) * gap) / cols;

  // Build row layout from display widgets (excluding dragged)
  const rows: { widgets: { widget: Widget; colStart: number; colSpan: number }[]; y: number; height: number }[] = [];
  let currentCol = 0;
  let currentRow: { widget: Widget; colStart: number; colSpan: number }[] = [];

  for (const w of displayWidgets) {
    const cs = getColSpan(w);
    if (currentCol + cs > cols) {
      rows.push({ widgets: currentRow, y: 0, height: 0 });
      currentRow = [];
      currentCol = 0;
    }
    currentRow.push({ widget: w, colStart: currentCol, colSpan: cs });
    currentCol += cs;
  }
  if (currentRow.length > 0) {
    rows.push({ widgets: currentRow, y: 0, height: 0 });
  }

  // Get actual row positions from grid children
  const children = Array.from(gridEl.children) as HTMLElement[];
  let childIdx = 0;
  for (const row of rows) {
    let rowY = Infinity;
    let rowBottom = 0;
    for (let i = 0; i < row.widgets.length; i++) {
      if (childIdx < children.length) {
        const rect = children[childIdx].getBoundingClientRect();
        rowY = Math.min(rowY, rect.top);
        rowBottom = Math.max(rowBottom, rect.bottom);
        childIdx++;
      }
    }
    row.y = rowY;
    row.height = rowBottom - rowY;
  }

  // Find which row the mouse is in — use row boundaries, not midpoints
  // This prevents the placeholder from jumping when the cursor barely moves
  let targetRowIdx = rows.length; // default: after all rows
  for (let r = 0; r < rows.length; r++) {
    const rowTop = rows[r].y;
    const rowBottom = rows[r].y + rows[r].height;
    if (mouseY >= rowTop && mouseY <= rowBottom) {
      targetRowIdx = r;
      break;
    }
    // If mouse is between rows (in the gap), snap to the closer row
    if (r < rows.length - 1) {
      const nextRowTop = rows[r + 1].y;
      if (mouseY > rowBottom && mouseY < nextRowTop) {
        const gapMid = (rowBottom + nextRowTop) / 2;
        targetRowIdx = mouseY < gapMid ? r : r + 1;
        break;
      }
    }
    // If mouse is above the first row
    if (r === 0 && mouseY < rowTop) {
      targetRowIdx = 0;
      break;
    }
  }

  // Calculate flat index offset for the target row
  let flatOffset = 0;
  for (let r = 0; r < targetRowIdx && r < rows.length; r++) {
    flatOffset += rows[r].widgets.length;
  }

  // If mouse is past all rows, insert at end
  if (targetRowIdx >= rows.length) {
    return displayWidgets.length;
  }

  // Find position within the row
  const row = rows[targetRowIdx];
  const relX = mouseX - gridRect.left;

  // Check each widget boundary in the row
  for (let i = 0; i < row.widgets.length; i++) {
    const item = row.widgets[i];
    const itemMidX = item.colStart * (colWidth + gap) + (item.colSpan * colWidth + (item.colSpan - 1) * gap) / 2;
    if (relX < itemMidX) {
      return flatOffset + i;
    }
  }

  return flatOffset + row.widgets.length;
}

// ── Main Canvas ─────────────────────────────────────────────

// Drag payload used when a widget is dragged from the library onto the canvas.
export const WIDGET_DRAG_TYPE = 'application/x-dragonpass-widget';

// How a widget looks on a dashboard. The widget library previews through this
// too, so the preview and the real thing cannot drift apart.
export function WidgetRenderer({
  widget,
  onOpenTrend,
  exportable,
}: { widget: Widget; onOpenTrend?: () => void; exportable?: boolean }) {
  const { state } = useApp();
  if (widget.type === 'KPI') {
    return <KpiCard widget={widget} onOpenTrend={onOpenTrend} exportable={exportable} />;
  }
  if (widget.type === 'CHART') return <ChartPlaceholder widget={widget} exportable={exportable} />;
  return <TableWidget widget={widget} range={state.dateRange} grain={state.grain} exportable={exportable} />;
}

export function DashboardCanvas({
  widgetIds: fixedWidgetIds,
  layout,
  readOnly = false,
}: { widgetIds?: string[]; layout?: Record<string, number>; readOnly?: boolean } = {}) {
  const { state, dispatch, activeDashboard } = useApp();
  const isEditMode = fixedWidgetIds ? false : state.isEditMode;

  const widgetIds = fixedWidgetIds ?? activeDashboard?.widgets ?? state.selectedWidgetIds;
  const widgets = widgetIds.map(id => ALL_WIDGETS.find(w => w.id === id)).filter(Boolean) as Widget[];

  // ── ALL HOOKS MUST BE BEFORE ANY EARLY RETURNS ─────────────

  const [drag, setDrag] = useState<DragState | null>(null);
  // KPI whose trend modal is open.
  const [trendWidget, setTrendWidget] = useState<Widget | null>(null);
  // Where a widget dragged out of the library would land, or null when none is over the canvas.
  const [libDropIndex, setLibDropIndex] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [extraHeights, setExtraHeights] = useState<Record<string, number>>({});
  const resizingRef = useRef<{ id: string; startY: number; startH: number } | null>(null);
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const prevDragRef = useRef(drag);

  useEffect(() => {
    if (!isEditMode) {
      setExtraHeights({});
      setDrag(null);
    }
  }, [isEditMode]);

  useEffect(() => {
    function onMouseMove(e: MouseEvent) {
      if (!resizingRef.current) return;
      const { id, startY, startH } = resizingRef.current;
      const delta = e.clientY - startY;
      const newH = Math.max(0, startH + delta);
      setExtraHeights(prev => ({ ...prev, [id]: newH }));
    }
    function onMouseUp() {
      resizingRef.current = null;
    }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const handleResizeStart = useCallback((widgetId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resizingRef.current = {
      id: widgetId,
      startY: e.clientY,
      startH: extraHeights[widgetId] ?? 0,
    };
  }, [extraHeights]);

  const handleDragStart = useCallback((widgetId: string, e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('[title="Drag to resize"]')) return;

    e.preventDefault();
    const draggedWidget = widgets.find(w => w.id === widgetId);
    if (!draggedWidget) return;

    const widgetEl = (e.currentTarget as HTMLElement);
    const sourceRect = widgetEl.getBoundingClientRect();
    const offsetX = e.clientX - sourceRect.left;
    const offsetY = e.clientY - sourceRect.top;

    const originalIndex = widgets.indexOf(draggedWidget);
    setDrag({
      widgetId,
      dropIndex: originalIndex,
      mouseX: e.clientX,
      mouseY: e.clientY,
      offsetX,
      offsetY,
      sourceRect,
    });

    function onPointerMove(ev: PointerEvent) {
      if (!gridRef.current) return;

      const otherWidgets = widgets.filter(w => w.id !== widgetId);
      const draggedW = widgets.find(w => w.id === widgetId);
      if (!draggedW) return;

      const newDropIndex = computeDropIndex(
        ev.clientX,
        ev.clientY,
        gridRef.current,
        otherWidgets,
        getColSpan(draggedW),
      );

      setDrag(prev => prev ? { ...prev, dropIndex: newDropIndex, mouseX: ev.clientX, mouseY: ev.clientY } : null);
    }

    function onPointerUp() {
      setDrag(currentDrag => {
        if (currentDrag) {
          const currentIds = activeDashboard?.widgets ?? state.selectedWidgetIds;
          const otherIds = currentIds.filter(id => id !== currentDrag.widgetId);
          const newOrder = [...otherIds];
          newOrder.splice(currentDrag.dropIndex, 0, currentDrag.widgetId);
          dispatch({ type: 'REORDER_WIDGETS', payload: newOrder });
        }
        return null;
      });
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    }

    function onKeyDown(ev: KeyboardEvent) {
      if (ev.key === 'Escape') {
        setDrag(null);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
      }
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
  }, [widgets, activeDashboard, state.selectedWidgetIds, dispatch]);

  // FLIP: capture positions before drag state changes trigger re-render
  const flipPendingRef = useRef(false);
  if (prevDragRef.current !== drag && gridRef.current) {
    const map = new Map<string, DOMRect>();
    const children = gridRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const el = children[i] as HTMLElement;
      const key = el.dataset.flipKey;
      if (key) map.set(key, el.getBoundingClientRect());
    }
    prevRectsRef.current = map;
    prevDragRef.current = drag;
    flipPendingRef.current = true;
  }

  // FLIP: after DOM update, animate from old to new positions (only when drag changed)
  useLayoutEffect(() => {
    if (!flipPendingRef.current || !gridRef.current || !isEditMode) return;
    flipPendingRef.current = false;
    const prevRects = prevRectsRef.current;
    if (prevRects.size === 0) return;

    const children = gridRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const el = children[i] as HTMLElement;
      const key = el.dataset.flipKey;
      if (!key || key === '__placeholder__') continue;
      const prev = prevRects.get(key);
      if (!prev) continue;
      const curr = el.getBoundingClientRect();
      const dx = prev.left - curr.left;
      const dy = prev.top - curr.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      el.style.transition = 'none';
      el.offsetHeight; // force reflow
      el.style.transform = '';
      el.style.transition = 'transform 200ms ease';
    }
  });

  // ── END HOOKS ──────────────────────────────────────────────

  const handleRemove = (widgetId: string) => {
    if (activeDashboard) {
      dispatch({ type: 'REMOVE_WIDGET_FROM_DASHBOARD', payload: { dashboardId: activeDashboard.id, widgetId } });
    }
  };

  // Widget being dragged in from the library — the store carries it because
  // dataTransfer can only be read on drop, not while dragging over.
  const libWidget = state.draggingWidgetId
    ? ALL_WIDGETS.find(w => w.id === state.draggingWidgetId) ?? null
    : null;

  // While editing, the whole canvas takes drops from the widget library, and the
  // insertion point follows the cursor exactly as it does when reordering.
  const dropProps = isEditMode
    ? {
        onDragOver: (e: React.DragEvent) => {
          if (!e.dataTransfer.types.includes(WIDGET_DRAG_TYPE)) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy' as const;
          const grid = gridRef.current;
          const index = grid && libWidget
            ? computeDropIndex(e.clientX, e.clientY, grid, widgets, getColSpan(libWidget))
            : widgets.length;
          setLibDropIndex(index);
        },
        onDragLeave: (e: React.DragEvent) => {
          // Ignore the leave events fired when crossing a child element.
          if (e.currentTarget.contains(e.relatedTarget as Node)) return;
          setLibDropIndex(null);
        },
        onDrop: (e: React.DragEvent) => {
          const id = e.dataTransfer.getData(WIDGET_DRAG_TYPE);
          const index = libDropIndex;
          setLibDropIndex(null);
          dispatch({ type: 'SET_DRAGGING_WIDGET', payload: null });
          if (!id) return;
          e.preventDefault();
          dispatch({ type: 'ADD_WIDGET_TO_DASHBOARD', payload: { id, index: index ?? undefined } });
        },
      }
    : {};

  if (widgets.length === 0) {
    const over = libDropIndex !== null;
    return (
      <div
        className={`flex-1 flex flex-col m-6 rounded-xl transition-colors ${
          over ? 'bg-[#d1fae5]/50 border-2 border-dashed border-[#34d399]' : ''
        }`}
        {...dropProps}
      >
        <EmptyState empty={!!activeDashboard} />
      </div>
    );
  }

  // How many KPIs open the dashboard: an odd one out goes full width while the
  // grid is two across.
  const leadingKpis = widgets.findIndex(w => w.type !== 'KPI') === -1
    ? widgets.length
    : widgets.findIndex(w => w.type !== 'KPI');

  // On a pre-built dashboard the KPI row never shares its line with a chart or
  // table: the first widget after them starts a new row, whatever the
  // breakpoint. Dashboards people build themselves are left to their own order.
  const prebuilt = !!fixedWidgetIds || !!activeDashboard?.isSystem;

  // View mode — declared order, no remove buttons, no edit controls
  if (!isEditMode) {
    const cell = (w: Widget, i: number, count: number) => (
      <div
        key={w.id}
        className={colSpanClass(
          layout?.[w.id] ?? getColSpan(w),
          w.type === 'KPI' && i === count - 1 && count % 2 === 1,
        )}
      >
        {/* A shared snapshot has neither: the export is the account's paid
            action, and the trend it drills into carries one of its own. */}
        <WidgetRenderer
          widget={w}
          onOpenTrend={w.type === 'KPI' && !readOnly ? () => setTrendWidget(w) : undefined}
          exportable={!readOnly}
        />
      </div>
    );

    // A pre-built dashboard gives its KPIs a grid of their own, so a chart or
    // table can never slide up beside them. Custom dashboards stay one grid and
    // flow however their owner arranged them.
    const kpiGroup = prebuilt ? widgets.slice(0, leadingKpis) : [];
    const rest = prebuilt ? widgets.slice(leadingKpis) : widgets;

    return (
      <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
        {kpiGroup.length > 0 && (
          <div className="grid grid-cols-12 gap-4">
            {kpiGroup.map((w, i) => cell(w, i, kpiGroup.length))}
          </div>
        )}
        {rest.length > 0 && (
          <div className="grid grid-cols-12 gap-4">
            {rest.map((w, i) => cell(w, i, prebuilt ? rest.length : leadingKpis))}
          </div>
        )}
        <KpiTrendModal widget={trendWidget} onClose={() => setTrendWidget(null)} />
      </div>
    );
  }

  // ── EDIT MODE ──────────────────────────────────────────────

  const draggedWidget = drag ? widgets.find(w => w.id === drag.widgetId) : null;
  const otherWidgets = drag ? widgets.filter(w => w.id !== drag.widgetId) : widgets;

  // Build the grid display list: other widgets + placeholder at drop index
  type DisplayItem = { kind: 'widget'; widget: Widget } | { kind: 'placeholder'; colSpan: number };
  const displayList: DisplayItem[] = otherWidgets.map(w => ({ kind: 'widget' as const, widget: w }));

  // The widget whose slot the placeholder stands in: the one being reordered, or
  // the one being dragged in from the library.
  const incoming = libDropIndex !== null && libWidget && !widgets.some(w => w.id === libWidget.id)
    ? libWidget
    : null;
  const ghost = draggedWidget ?? incoming;

  if (drag && draggedWidget) {
    const insertAt = Math.min(drag.dropIndex, displayList.length);
    displayList.splice(insertAt, 0, { kind: 'placeholder', colSpan: getColSpan(draggedWidget) });
  } else if (incoming && libDropIndex !== null) {
    const insertAt = Math.min(libDropIndex, displayList.length);
    displayList.splice(insertAt, 0, { kind: 'placeholder', colSpan: getColSpan(incoming) });
  }

  const placeholderHeight = ghost?.type === 'TABLE' ? '120px' : ghost?.type === 'CHART' ? '180px' : '140px';

  // Floating overlay position
  const floatingStyle = drag ? {
    position: 'fixed' as const,
    left: drag.mouseX - drag.offsetX,
    top: drag.mouseY - drag.offsetY,
    width: drag.sourceRect.width,
    zIndex: 9999,
    pointerEvents: 'none' as const,
    cursor: 'grabbing',
  } : undefined;

  // Render the floating dragged widget
  function renderWidget(w: Widget, extraH: number, isDragging: boolean) {
    const commonProps = {
      widget: w,
      onRemove: isDragging ? undefined : () => handleRemove(w.id),
      isEditMode: true,
      extraHeight: extraH,
      onResizeStart: isDragging ? undefined : (e: React.MouseEvent) => handleResizeStart(w.id, e),
      isDragging,
    };
    if (w.type === 'KPI') return <KpiCard {...commonProps} />;
    if (w.type === 'CHART') return <ChartPlaceholder {...commonProps} />;
    return <TableWidget {...commonProps} range={state.dateRange} grain={state.grain} />;
  }

  return (
    <div className="px-6 pt-4 pb-6 min-h-full" {...dropProps}>
      <div ref={gridRef} className="grid grid-cols-12 gap-4">
        {displayList.map((item, idx) => {
          if (item.kind === 'placeholder') {
            return (
              <div
                key="__placeholder__"
                data-flip-key="__placeholder__"
                className={`${colSpanClass(item.colSpan)} rounded-xl bg-[#d1fae5]/50`}
                style={{ minHeight: placeholderHeight }}
              />
            );
          }

          const w = item.widget;
          const extraH = extraHeights[w.id] ?? 0;

          return (
            <div
              key={w.id}
              data-flip-key={w.id}
              className={`${getColSpanClass(w)}`}
              onMouseDown={e => handleDragStart(w.id, e)}
              style={{ cursor: 'grab' }}
            >
              {renderWidget(w, extraH, false)}
            </div>
          );
        })}
      </div>

      {/* Floating dragged widget overlay */}
      {drag && draggedWidget && (
        <div style={floatingStyle}>
          {renderWidget(draggedWidget, extraHeights[draggedWidget.id] ?? 0, true)}
        </div>
      )}
    </div>
  );
}
