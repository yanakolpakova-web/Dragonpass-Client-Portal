import { useEffect, useState } from 'react';
import { AirplaneTilt, Buildings, Car, Couch, SimCard, Ticket, Lightning, Heart } from '@phosphor-icons/react';
import { ExportIcon } from '../shared/actionIcons';
import { PaidControl } from '../shared/PaidMark';
import { usePaid } from '../../contexts/PaidContext';
import { useExports } from '../../contexts/ExportsContext';
import { PageShell } from '../shared/PageShell';
import { TestModeBadge } from '../shared/TestModeBadge';
import { PageHeader } from '../shared/PageHeader';
import { Badge } from '../shared/Badge';
import { Button } from '../shared/Button';
import { SearchInput } from '../shared/SearchInput';
import { FilterBar } from '../shared/FilterBar';
import { DropdownButton } from '../shared/DropdownButton';
import { DateRangeFilter, EMPTY_RANGE, isRangeSet } from '../shared/DateRangeFilter';
import type { DateRange } from '../shared/DateRangeFilter';
import { OrdersEmptyState } from './OrdersEmptyState';
import { orders } from './orderData';
import { useApp } from '../../store';
import { OrderDetailPanel } from './OrderDetailPanel';
import { OrdersSkeleton } from '../shared/Skeleton';
import type { Order, OrderType } from './orderData';
import { ORDER_STATUS, STATUS_OPTIONS } from './orderStatus';
import { BODY_STRONG, CAPTION } from '../shared/typeStyles';
import { RowCaret, Table, type Column } from '../shared/Table';

interface OrderManagementPageProps {
  activeView: string;
  onNavigate: (id: string) => void;
}

const typeIcons: Record<OrderType, React.ElementType> = {
  'flight': AirplaneTilt,
  'hotel': Buildings,
  'airport-transfer': Car,
  'airport-lounge': Couch,
  'esim': SimCard,
  'event-ticket': Ticket,
  'fast-track': Lightning,
  'health-wellness': Heart,
};

const typeLabels: Record<OrderType, string> = {
  'flight': 'Flight',
  'hotel': 'Hotel',
  'airport-transfer': 'Airport Transfer',
  'airport-lounge': 'Airport Lounge',
  'esim': 'eSIM',
  'event-ticket': 'Event Ticket',
  'fast-track': 'Fast Track',
  'health-wellness': 'Health & Wellness',
};

// Yana, 11 Dec: a benefit is not a state, so it is not a badge. It reads as the
// cell's own text, like every other fact in the row (D113).
function Benefit({ benefit }: { benefit: Order['benefit'] }) {
  if (!benefit) return <span className="text-[color:var(--text-tertiary)]">—</span>;
  return <>{BENEFIT_LABEL[benefit]}</>;
}

function StatusBadge({ status }: { status: Order['status'] }) {
  const { label, tone } = ORDER_STATUS[status];
  return <Badge tone={tone}>{label}</Badge>;
}

function fmt(amount: number | null) {
  if (amount === null) return <span className="text-[color:var(--text-tertiary)]">—</span>;
  return `£${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Every width is measured from the longest thing in the column, in pixels, and
// is a floor the columns grow from equally (D95): AFTERMARKET COMPLETION is a
// 146px badge where CANCELLED is 86. The two pinned ones hold their divider and
// 16px either side of it (D109, D188).
const COLUMNS: Column<Order>[] = [
  {
    title: 'Order ref',
    width: 117,
    pinned: 'left',
    cell: order => (
      <>
        <div className={BODY_STRONG}>{order.orderRef}</div>
        <div className={CAPTION}>{order.bookingRef}</div>
      </>
    ),
  },
  {
    title: 'Product type',
    width: 166,
    cell: order => {
      const TypeIcon = typeIcons[order.type];
      return (
        <div className="flex items-center gap-2">
          <TypeIcon size={14} className="text-[color:var(--text-secondary)] shrink-0" />
          {typeLabels[order.type]}
        </div>
      );
    },
  },
  { title: 'Booking date', width: 104, cell: order => order.bookingDate },
  { title: 'Service date', width: 104, cell: order => order.serviceDate },
  { title: 'Benefit', width: 88, cell: order => <Benefit benefit={order.benefit} /> },
  { title: 'Total', width: 76, cell: order => fmt(order.total) },
  { title: 'Paid', width: 76, cell: order => fmt(order.paid) },
  { title: 'Funded', width: 76, cell: order => fmt(order.funded) },
  { title: 'Status', width: 158, cell: order => <StatusBadge status={order.status} /> },
  { title: '', width: 49, grow: 0, pinned: 'right', cell: () => <RowCaret /> },
];

const PRODUCT_TYPE_OPTIONS = (Object.keys(typeLabels) as OrderType[]).map(type => ({
  value: type,
  label: typeLabels[type],
}));

// The code is the data, the label is what the tenant reads - the same split
// `orderStatus.ts` makes. The cell used to print the code itself, which read
// as an overline rather than as the row's own text, and disagreed with this
// very filter (Yana, 21 Dec).
const BENEFIT_LABEL: Record<'ENTITLEMENT' | 'DISCOUNT', string> = {
  ENTITLEMENT: 'Entitlement',
  DISCOUNT: 'Discount',
};

const BENEFIT_OPTIONS = [
  { value: 'ENTITLEMENT', label: BENEFIT_LABEL.ENTITLEMENT },
  { value: 'DISCOUNT', label: BENEFIT_LABEL.DISCOUNT },
  { value: 'none', label: 'No benefit' },
];

// Orders carry their dates as '15 Mar 2024'; the filters hand back yyyy-mm-dd.
function withinRange(orderDate: string, range: DateRange) {
  if (!isRangeSet(range)) return true;
  const value = new Date(orderDate);
  if (Number.isNaN(value.getTime())) return true;
  if (range.from && value < new Date(`${range.from}T00:00:00`)) return false;
  if (range.to && value > new Date(`${range.to}T23:59:59`)) return false;
  return true;
}

export function OrderManagementPage({ activeView, onNavigate }: OrderManagementPageProps) {
  const { dispatch } = useApp();
  const { state: paidState, runPaid } = usePaid();
  const { requestExport } = useExports();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState('');
  const [productType, setProductType] = useState('');
  const [benefitType, setBenefitType] = useState('');
  const [bookingRange, setBookingRange] = useState<DateRange>(EMPTY_RANGE);
  const [serviceRange, setServiceRange] = useState<DateRange>(EMPTY_RANGE);

  const clearAll = () => {
    setSearchQuery('');
    setStatus('');
    setProductType('');
    setBenefitType('');
    setBookingRange(EMPTY_RANGE);
    setServiceRange(EMPTY_RANGE);
  };

  // Export creates a task and the file lands in Export Management; it no
  // longer writes a CSV straight to the browser, which is what Download does.
  const exportOrders = () =>
    requestExport({ title: 'Export orders', taskLabel: 'Order Management' });


  const filterCount =
    (status ? 1 : 0) + (productType ? 1 : 0) + (benefitType ? 1 : 0) +
    (isRangeSet(bookingRange) ? 1 : 0) + (isRangeSet(serviceRange) ? 1 : 0);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <PageShell activeView={activeView} onNavigate={onNavigate}>
        <OrdersSkeleton />
      </PageShell>
    );
  }

  const filtered = orders.filter(o => {
    if (status && o.status !== status) return false;
    if (productType && o.type !== productType) return false;
    if (benefitType && (benefitType === 'none' ? o.benefit !== null : o.benefit !== benefitType)) return false;
    if (!withinRange(o.bookingDate, bookingRange)) return false;
    if (!withinRange(o.serviceDate, serviceRange)) return false;

    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      o.orderRef.toLowerCase().includes(q) ||
      o.bookingRef.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      typeLabels[o.type].toLowerCase().includes(q)
    );
  });

  return (
    <PageShell activeView={activeView} onNavigate={onNavigate}>
      <div className="flex flex-col flex-1 overflow-auto w-full">
      <PageHeader title="Orders" description="View and manage all customer orders across all product types">
        <TestModeBadge />
      </PageHeader>

      {/* Search + filters, one row: the filters are the page, not a panel to
          open, so they sit beside the search and wrap when the window is narrow. */}
      <div className="px-6 py-3 shrink-0">
        <FilterBar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search orders, booking refs, customers..."
              className="w-[260px]"
            />
          }
          filters={
            <>
              <DropdownButton label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
              <DateRangeFilter label="Booking date" value={bookingRange} onChange={setBookingRange} />
              <DateRangeFilter label="Service date" value={serviceRange} onChange={setServiceRange} />
              <DropdownButton label="Product type" value={productType} onChange={setProductType} options={PRODUCT_TYPE_OPTIONS} />
              <DropdownButton label="Benefit type" value={benefitType} onChange={setBenefitType} options={BENEFIT_OPTIONS} />
              <Button
                variant="text"
                className="px-3"
                disabled={filterCount === 0 && !searchQuery}
                onClick={clearAll}
              >
                Clear all
              </Button>
            </>
          }
          action={
            /* Annotated, never switched off (§4.2): the disabled state here is
               about having no rows to export, not about the plan. An unentitled
               tenant's click opens the paywall and the export runs the moment a
               trial starts. */
            <Button
              variant="outlined"
              onClick={() => runPaid('order', exportOrders)}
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

      {/* Table area */}
      <div className="px-6 pb-6">
        {orders.length === 0 ? (
          <OrdersEmptyState />
        ) : (
          <>
            <Table
              columns={COLUMNS}
              rows={filtered}
              rowKey={order => order.id}
              onOpen={setSelectedOrder}
              openLabel={order => `Open order ${order.orderRef}`}
              empty="No orders match the current filters."
            />

            <div className="mt-3 flex items-center justify-between">
              <span className="text-[12px] text-[color:var(--text-tertiary)]">
                {filtered.length} order{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </>
        )}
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
