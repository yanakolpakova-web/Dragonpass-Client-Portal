import { X, Plane, Building2, Car, Sofa, Smartphone, Ticket, Zap, Heart, Info, Calendar, User, CreditCard, MapPin } from 'lucide-react';
import type { Order, OrderType } from './orderData';
import { PanelSection, PanelSectionHeader, DetailRow } from '../shared/PanelSection';
import { Badge } from '../shared/Badge';

interface OrderDetailPanelProps {
  order: Order;
  onClose: () => void;
}

const typeLabels: Record<OrderType, string> = {
  'flight': 'Flight Order',
  'hotel': 'Hotel Booking',
  'airport-transfer': 'Airport Transfer',
  'airport-lounge': 'Airport Lounge',
  'esim': 'eSIM',
  'event-ticket': 'Event Ticket',
  'fast-track': 'Fast Track',
  'health-wellness': 'Health & Wellness',
};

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

const STATUS_VARIANTS: Record<Order['status'], 'confirmed' | 'pending' | 'cancelled'> = {
  CONFIRMED: 'confirmed',
  PENDING: 'pending',
  CANCELLED: 'cancelled',
};

export function OrderDetailPanel({ order, onClose }: OrderDetailPanelProps) {
  const TypeIcon = typeIcons[order.type];
  const typeLabel = typeLabels[order.type];

  const fmt = (amount: number | null) =>
    amount === null ? '—' : `£${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 cursor-pointer" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-[480px] max-h-[85vh] bg-white flex flex-col shadow-2xl rounded-xl border border-[#e5e7eb]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#e5e7eb] shrink-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TypeIcon size={16} className="text-[#0a2333]" />
              <span className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333]">
                {typeLabel}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={STATUS_VARIANTS[order.status]} className="text-[11px]">
                {order.status}
              </Badge>
              <button
                onClick={onClose}
                className="cursor-pointer w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
              >
                <X size={15} className="text-[#45556c]" />
              </button>
            </div>
          </div>

          {/* Sub-header */}
          {order.serviceDescription && (
            <p className="font-['Cabin',sans-serif] text-[12px] text-[#45556c] mb-3">
              {order.serviceDescription}
            </p>
          )}

          {/* Price summary */}
          <div className="flex justify-between items-center">
            <div>
              <div className="font-['Cabin',sans-serif] text-[11px] text-[#6a7282] uppercase tracking-wider">Total Price</div>
              <div className="font-['Cabin',sans-serif] font-bold text-[16px] text-[#0a2333]">{fmt(order.total)}</div>
            </div>
            <div className="text-right">
              <div className="font-['Cabin',sans-serif] text-[11px] text-[#6a7282] uppercase tracking-wider">Customer Purchase</div>
              <div className="font-['Cabin',sans-serif] font-bold text-[16px] text-[#0a2333]">{fmt(order.paid)}</div>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">

          {/* General */}
          <PanelSection icon={Info} title="General">
            <DetailRow label="Order ID" value={order.orderRef} />
            <DetailRow label="Type" value={typeLabel} />
            <DetailRow label="Status" value={
              <Badge variant={STATUS_VARIANTS[order.status]} className="text-[11px]">
                {order.status}
              </Badge>
            } />
            <DetailRow label="Service Date" value={order.serviceDate} />
            <DetailRow label="Total Price" value={fmt(order.total)} />
            {order.paid !== null && order.paid > 0 && (
              <DetailRow label="Customer Purchase" value={fmt(order.paid)} />
            )}
          </PanelSection>

          {/* Booking Information */}
          <PanelSection icon={Calendar} title="Booking Information">
            <DetailRow label="Booking ID" value={order.bookingId} />
            <DetailRow label="Booking Ref" value={order.bookingRef} />
            <DetailRow label="Booking Date" value={order.bookingDate} />
            {order.hotelBookingRef && (
              <DetailRow label="Hotel Booking Ref" value={order.hotelBookingRef} />
            )}
            {order.chainName && (
              <DetailRow label="Chain Name" value={order.chainName} />
            )}
            {order.propertyType && (
              <DetailRow label="Property Type" value={order.propertyType} />
            )}
            {order.trafficType && (
              <DetailRow label="Traffic Type" value={order.trafficType} />
            )}
            {order.telecomProvider && (
              <DetailRow label="Telecom Provider" value={order.telecomProvider} />
            )}
          </PanelSection>

          {/* Itinerary — Flights */}
          {order.type === 'flight' && (order.outboundSegment || order.inboundSegment) && (
            <div className="px-5 py-4 border-t border-[#e5e7eb]">
              <PanelSectionHeader icon={MapPin} title="Itinerary" />
              {order.outboundSegment && (
                <div className="mb-4">
                  <div className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#0a2333] uppercase mb-2">Outbound</div>
                  <div className="bg-[#f9fafb] rounded-lg p-3 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-['Cabin',sans-serif] font-bold text-[13px] text-[#0a2333]">
                        {order.outboundSegment.fromCode} → {order.outboundSegment.toCode}
                      </span>
                      <span className="font-['Cabin',sans-serif] text-[11px] text-[#45556c]">{order.outboundSegment.duration}</span>
                    </div>
                    <div className="font-['Cabin',sans-serif] text-[11px] text-[#45556c]">
                      {order.outboundSegment.airline} · {order.outboundSegment.flightNumber}
                    </div>
                    <div className="flex justify-between font-['Cabin',sans-serif] text-[12px] text-[#0a2333]">
                      <span>{order.outboundSegment.departure}</span>
                      <span>{order.outboundSegment.arrival}</span>
                    </div>
                    <div className="font-['Cabin',sans-serif] text-[11px] text-[#6a7282]">
                      Class: {order.outboundSegment.class}
                    </div>
                  </div>
                </div>
              )}
              {order.inboundSegment && (
                <div>
                  <div className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#0a2333] uppercase mb-2">Inbound</div>
                  <div className="bg-[#f9fafb] rounded-lg p-3 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-['Cabin',sans-serif] font-bold text-[13px] text-[#0a2333]">
                        {order.inboundSegment.fromCode} → {order.inboundSegment.toCode}
                      </span>
                      <span className="font-['Cabin',sans-serif] text-[11px] text-[#45556c]">{order.inboundSegment.duration}</span>
                    </div>
                    <div className="font-['Cabin',sans-serif] text-[11px] text-[#45556c]">
                      {order.inboundSegment.airline} · {order.inboundSegment.flightNumber}
                    </div>
                    <div className="flex justify-between font-['Cabin',sans-serif] text-[12px] text-[#0a2333]">
                      <span>{order.inboundSegment.departure}</span>
                      <span>{order.inboundSegment.arrival}</span>
                    </div>
                    <div className="font-['Cabin',sans-serif] text-[11px] text-[#6a7282]">
                      Class: {order.inboundSegment.class}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Customer Information */}
          <PanelSection icon={User} title="Customer Information">
            <DetailRow label="Name" value={order.customerName} />
            <DetailRow label="Email" value={order.customerEmail} />
            <DetailRow label="Phone" value={order.customerPhone} />
          </PanelSection>

          {/* Payment Information */}
          <PanelSection icon={CreditCard} title={order.type === 'flight' || order.type === 'esim' ? 'Payment Breakdown' : 'Payment Information'}>
            <DetailRow label="Base Price" value={fmt(order.basePrice)} />
            <DetailRow label="Taxes & Fees" value={fmt(order.taxesFees)} />
            <DetailRow label="Payment Method" value={order.paymentMethod} />
          </PanelSection>

        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-[#e5e7eb] bg-[#f9fafb] rounded-b-xl px-5 py-3 flex items-center justify-between">
          <div>
            <div className="font-['Cabin',sans-serif] text-[10px] text-[#6a7282] uppercase tracking-wider">Benefit Funded</div>
            <div className="font-['Cabin',sans-serif] font-bold text-[14px] text-[#0a2333]">{fmt(order.funded)}</div>
          </div>
          <div className="text-right">
            <div className="font-['Cabin',sans-serif] text-[10px] text-[#6a7282] uppercase tracking-wider">Customer Pays</div>
            <div className="font-['Cabin',sans-serif] font-bold text-[14px] text-[#0a2333]">{fmt(order.paid)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
