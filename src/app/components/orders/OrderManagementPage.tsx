import { useState, useEffect } from 'react';
import { ChevronRight, Plane, Building2, Car, Sofa, Smartphone, Ticket, Zap, Heart } from 'lucide-react';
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
import { FilterSelect } from '../shared/FilterSelect';
import { DateRangeFilter, EMPTY_RANGE, isRangeSet } from '../shared/DateRangeFilter';
import type { DateRange } from '../shared/DateRangeFilter';
import { OrdersEmptyState } from './OrdersEmptyState';
import { orders } from './orderData';
import { useApp } from '../../store';
import { OrderDetailPanel } from './OrderDetailPanel';
import { OrdersSkeleton } from '../shared/Skeleton';
import type { Order, OrderType } from './orderData';

interface OrderManagementPageProps {
  activeView: string;
  onNavigate: (id: string) => void;
}

const typeIcons: Record<OrderType, React.ElementType> = {
  'flight': Plane,
  'hotel': Building2,
  'airport-transfer': Car,
  'airport-lounge': Sofa,
  'esim': Smartphone,
  'event-ticket': Ticket,
  'fast-track': Zap,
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

function BenefitBadge({ benefit }: { benefit: Order['benefit'] }) {
  if (!benefit) return <span className="text-[#9ca3af] text-[12px] font-['Cabin',sans-serif]">—</span>;
  return <Badge variant={benefit === 'ENTITLEMENT' ? 'entitlement' : 'discount'}>{benefit}</Badge>;
}

const statusVariants: Record<Order['status'], 'confirmed' | 'pending' | 'cancelled'> = {
  CONFIRMED: 'confirmed',
  PENDING: 'pending',
  CANCELLED: 'cancelled',
};

function StatusBadge({ status }: { status: Order['status'] }) {
  return <Badge variant={statusVariants[status]}>{status}</Badge>;
}

function fmt(amount: number | null) {
  if (amount === null) return <span className="text-[#9ca3af]">—</span>;
  return `£${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const columns = [
  { key: 'orderRef', label: 'ORDER REF', width: 'w-[13%]' },
  { key: 'type', label: 'PRODUCT TYPE', width: 'w-[14%]' },
  { key: 'bookingDate', label: 'BOOKING DATE', width: 'w-[11%]' },
  { key: 'serviceDate', label: 'SERVICE DATE', width: 'w-[11%]' },
  { key: 'benefit', label: 'BENEFIT', width: 'w-[11%]' },
  { key: 'total', label: 'TOTAL', width: 'w-[9%]' },
  { key: 'paid', label: 'PAID', width: 'w-[9%]' },
  { key: 'funded', label: 'FUNDED', width: 'w-[9%]' },
  { key: 'status', label: 'STATUS', width: 'flex-1' },
  { key: 'action', label: '', width: 'w-[48px]' },
];

const STATUS_OPTIONS = [
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const PRODUCT_TYPE_OPTIONS = (Object.keys(typeLabels) as OrderType[]).map(type => ({
  value: type,
  label: typeLabels[type],
}));

const BENEFIT_OPTIONS = [
  { value: 'ENTITLEMENT', label: 'Entitlement' },
  { value: 'DISCOUNT', label: 'Discount' },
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
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search orders, booking refs, customers..."
            className="w-[260px] shrink-0"
          />

          <FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
          <DateRangeFilter label="Booking date" value={bookingRange} onChange={setBookingRange} />
          <DateRangeFilter label="Service date" value={serviceRange} onChange={setServiceRange} />
          <FilterSelect label="Product type" value={productType} onChange={setProductType} options={PRODUCT_TYPE_OPTIONS} />
          <FilterSelect label="Benefit type" value={benefitType} onChange={setBenefitType} options={BENEFIT_OPTIONS} />

          <Button
            variant="text"
            className="h-9 px-3 text-[12px]"
            disabled={filterCount === 0 && !searchQuery}
            onClick={clearAll}
          >
            Clear all
          </Button>

          {/* Annotated, never switched off (§4.2): the disabled state here is
              about having no rows to export, not about the plan. An unentitled
              tenant's click opens the paywall and the export runs the moment a
              trial starts. */}
          <Button
            variant="ghost"
            onClick={() => runPaid('order', exportOrders)}
            disabled={filtered.length === 0}
            className="ml-auto shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PaidControl state={paidState}>
              <ExportIcon size={13} />
              <span>Export</span>
            </PaidControl>
          </Button>
        </div>
      </div>

      {/* Table area */}
      <div className="px-6 pb-6">
        {orders.length === 0 ? (
          <OrdersEmptyState />
        ) : (
          <>
            <div className="bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
              <div className="border-b border-[#e5e7eb] bg-[#f9fafb]">
                <div className="flex items-center px-4 py-3">
                  {columns.map(col => (
                    <div key={col.key} className={`${col.width} shrink-0`}>
                      <span className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider">
                        {col.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="px-4 py-12 text-center font-['Cabin',sans-serif] text-[14px] text-[#9ca3af]">
                  No orders match the current filters.
                </div>
              ) : (
                filtered.map(order => {
                  const TypeIcon = typeIcons[order.type];
                  return (
                    <div
                      key={order.id}
                      className="flex items-center px-4 py-3.5 border-b border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors cursor-pointer group"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <div className="w-[13%] shrink-0">
                        <div className="font-['Cabin',sans-serif] font-semibold text-[13px] text-[#0a2333]">{order.orderRef}</div>
                        <div className="font-['Cabin',sans-serif] text-[11px] text-[#9ca3af]">{order.bookingRef}</div>
                      </div>
                      <div className="w-[14%] shrink-0 flex items-center gap-2">
                        <TypeIcon size={14} className="text-[#45556c] shrink-0" />
                        <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{typeLabels[order.type]}</span>
                      </div>
                      <div className="w-[11%] shrink-0">
                        <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{order.bookingDate}</span>
                      </div>
                      <div className="w-[11%] shrink-0">
                        <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{order.serviceDate}</span>
                      </div>
                      <div className="w-[11%] shrink-0">
                        <BenefitBadge benefit={order.benefit} />
                      </div>
                      <div className="w-[9%] shrink-0">
                        <span className="font-['Cabin',sans-serif] font-semibold text-[13px] text-[#0a2333]">{fmt(order.total)}</span>
                      </div>
                      <div className="w-[9%] shrink-0">
                        <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{fmt(order.paid)}</span>
                      </div>
                      <div className="w-[9%] shrink-0">
                        <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{fmt(order.funded)}</span>
                      </div>
                      <div className="flex-1 shrink-0">
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="w-[48px] shrink-0 flex justify-end">
                        <ChevronRight size={16} className="text-[#9ca3af] group-hover:text-[#45556c] transition-colors" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="font-['Cabin',sans-serif] text-[12px] text-[#9ca3af]">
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
