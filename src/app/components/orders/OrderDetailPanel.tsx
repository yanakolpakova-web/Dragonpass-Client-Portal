import { AirplaneTilt, Buildings, Car, Couch, SimCard, Ticket, Lightning, Heart, Info, Calendar, User, CreditCard, MapPin } from '@phosphor-icons/react';
import { ORDER_STATUS } from './orderStatus';
import type { Order, OrderType } from './orderData';
import { PanelSection, PanelSectionHeader, DetailRow } from '../shared/PanelSection';
import { Badge } from '../shared/Badge';
import { Modal, MODAL_SM } from '../shared/Modal';
import { BODY_STRONG } from '../shared/typeStyles';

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
  'flight': AirplaneTilt,
  'hotel': Buildings,
  'airport-transfer': Car,
  'airport-lounge': Couch,
  'esim': SimCard,
  'event-ticket': Ticket,
  'fast-track': Lightning,
  'health-wellness': Heart,
};

export function OrderDetailPanel({ order, onClose }: OrderDetailPanelProps) {
  const TypeIcon = typeIcons[order.type];
  const typeLabel = typeLabels[order.type];

  const fmt = (amount: number | null) =>
    amount === null ? '—' : `£${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <Modal open onClose={onClose} width={MODAL_SM} label={`${typeLabel} detail`}>
      <div className="max-h-[85vh] flex flex-col">
        {/* The right padding clears the close button, which the dialog draws
            in the corner itself (D44). */}
        <div className="px-5 py-4 pr-14 border-b border-[color:var(--border-default)] shrink-0">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <TypeIcon size={16} className="text-[color:var(--text-primary)]" />
              <span className="font-bold text-[20px] text-[color:var(--text-primary)]">
                {typeLabel}
              </span>
            </div>
            <Badge tone={ORDER_STATUS[order.status].tone} className="text-[12px]">
              {ORDER_STATUS[order.status].label}
            </Badge>
          </div>

          {/* Sub-header */}
          {order.serviceDescription && (
            <p className="text-[12px] text-[color:var(--text-secondary)] mb-3">
              {order.serviceDescription}
            </p>
          )}

          {/* Price summary */}
          <div className="flex justify-between items-center">
            <div>
              <div className="text-[12px] text-[color:var(--text-tertiary)] uppercase tracking-wider">Total Price</div>
              <div className="font-bold text-[16px] text-[color:var(--text-primary)]">{fmt(order.total)}</div>
            </div>
            <div className="text-right">
              <div className="text-[12px] text-[color:var(--text-tertiary)] uppercase tracking-wider">Customer Purchase</div>
              <div className="font-bold text-[16px] text-[color:var(--text-primary)]">{fmt(order.paid)}</div>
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
              <Badge tone={ORDER_STATUS[order.status].tone} className="text-[12px]">
                {ORDER_STATUS[order.status].label}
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
            <div className="px-5 py-4 border-t border-[color:var(--border-default)]">
              <PanelSectionHeader icon={MapPin} title="Itinerary" />
              {order.outboundSegment && (
                <div className="mb-4">
                  <div className="font-semibold text-[12px] text-[color:var(--text-primary)] uppercase mb-2">Outbound</div>
                  <div className="bg-[color:var(--surface-subtle)] rounded-lg p-3 space-y-1.5">
                    <div className="flex justify-between">
                      <span className={BODY_STRONG}>
                        {order.outboundSegment.fromCode} → {order.outboundSegment.toCode}
                      </span>
                      <span className="text-[12px] text-[color:var(--text-secondary)]">{order.outboundSegment.duration}</span>
                    </div>
                    <div className="text-[12px] text-[color:var(--text-secondary)]">
                      {order.outboundSegment.airline} · {order.outboundSegment.flightNumber}
                    </div>
                    <div className="flex justify-between text-[12px] text-[color:var(--text-primary)]">
                      <span>{order.outboundSegment.departure}</span>
                      <span>{order.outboundSegment.arrival}</span>
                    </div>
                    <div className="text-[12px] text-[color:var(--text-tertiary)]">
                      Class: {order.outboundSegment.class}
                    </div>
                  </div>
                </div>
              )}
              {order.inboundSegment && (
                <div>
                  <div className="font-semibold text-[12px] text-[color:var(--text-primary)] uppercase mb-2">Inbound</div>
                  <div className="bg-[color:var(--surface-subtle)] rounded-lg p-3 space-y-1.5">
                    <div className="flex justify-between">
                      <span className={BODY_STRONG}>
                        {order.inboundSegment.fromCode} → {order.inboundSegment.toCode}
                      </span>
                      <span className="text-[12px] text-[color:var(--text-secondary)]">{order.inboundSegment.duration}</span>
                    </div>
                    <div className="text-[12px] text-[color:var(--text-secondary)]">
                      {order.inboundSegment.airline} · {order.inboundSegment.flightNumber}
                    </div>
                    <div className="flex justify-between text-[12px] text-[color:var(--text-primary)]">
                      <span>{order.inboundSegment.departure}</span>
                      <span>{order.inboundSegment.arrival}</span>
                    </div>
                    <div className="text-[12px] text-[color:var(--text-tertiary)]">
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
        <div className="shrink-0 border-t border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] rounded-b-xl px-5 py-3 flex items-center justify-between">
          <div>
            <div className="font-semibold text-[10px] text-[color:var(--text-tertiary)] uppercase tracking-wider">Benefit Funded</div>
            <div className={BODY_STRONG}>{fmt(order.funded)}</div>
          </div>
          <div className="text-right">
            <div className="font-semibold text-[10px] text-[color:var(--text-tertiary)] uppercase tracking-wider">Customer Pays</div>
            <div className={BODY_STRONG}>{fmt(order.paid)}</div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
