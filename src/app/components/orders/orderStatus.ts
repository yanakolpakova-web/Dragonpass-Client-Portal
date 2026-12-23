import type { BadgeTone } from '../shared/Badge';

/**
 * Every state an order can be in, with its label and its badge colour.
 *
 * One map, one place. The twenty-three codes come from the backend; the label
 * is what the tenant reads and the tone is what they see before they read it.
 *
 * The colour follows one rule (Yana, 20 Dec): **green means the customer has
 * or is getting the thing they ordered, amber means not yet, red means never —
 * the order is over.** That is the test for the twenty-fourth status, whenever
 * one arrives.
 *
 * Two things are parked rather than settled, and are in
 * `tasks/UEP-5378-questions-orders-statuses.md`:
 *
 * - **The amber group is one colour on purpose, for now.** Thirteen of
 *   twenty-three share it, which means the colour separates the three
 *   outcomes and the word carries everything else. Splitting it — amber for
 *   "waiting on a person", `info` blue for "the system is working", the way
 *   Export tasks already uses blue — is a decision for the PM, not for us
 * - **`CANCELING` is red, and I would have made it amber.** Nothing has ended:
 *   it is to `CANCELLED` what `PROCESSING` is to `COMPLETED`, and if it fails
 *   there is already a `CANCEL_FAILED` to say so. Red also makes CANCELING and
 *   CANCELLED hard to tell apart in a column of fifty rows, which is exactly
 *   when someone needs to
 *
 * `AFTERMARKET_COMPLETION` **is** green: the word says the after-sales case
 * closed, and by the rule above a closed case is green (Yana, 20 Dec).
 */
export type OrderStatus =
  // Got what they ordered
  | 'COMPLETED'
  | 'IN_SERVICE'
  | 'ORDER_CLOSED'
  | 'AFTERMARKET_COMPLETION'
  // Not yet
  | 'PENDING'
  | 'PROCESSING'
  | 'DELIVER'
  | 'TO_BE_DISTRIBUTED'
  | 'WAIT_HAND'
  | 'WAIT_SETTLE'
  | 'WAIT_PAY'
  | 'WAIT_SERVICE'
  | 'WAIT_SENDING'
  | 'WAIT_AUDIT'
  | 'WAIT_DELIVER'
  | 'WAIT_RECEIVE'
  | 'REFUNDS_AFTER_SALE'
  // Over
  | 'CANCELLED'
  | 'CANCELING'
  | 'CANCEL_FAILED'
  | 'APPOINTMENT_FAILED'
  | 'EXPIRED'
  | 'INVALID';

interface StatusMeta {
  label: string;
  tone: BadgeTone;
}

// The order here is the order the filter lists them in: the three outcomes in
// blocks, so a twenty-three-row dropdown can at least be scanned.
export const ORDER_STATUS: Record<OrderStatus, StatusMeta> = {
  COMPLETED:              { label: 'Completed',              tone: 'success' },
  IN_SERVICE:             { label: 'In Service',             tone: 'success' },
  ORDER_CLOSED:           { label: 'Order closed',           tone: 'success' },
  AFTERMARKET_COMPLETION: { label: 'Aftermarket Completion', tone: 'success' },

  PENDING:                { label: 'Pending',                tone: 'warning' },
  PROCESSING:             { label: 'Processing',             tone: 'warning' },
  DELIVER:                { label: 'Deliver',                tone: 'warning' },
  TO_BE_DISTRIBUTED:      { label: 'To be distributed',      tone: 'warning' },
  WAIT_HAND:              { label: 'Wait hand',              tone: 'warning' },
  WAIT_SETTLE:            { label: 'Wait settle',            tone: 'warning' },
  WAIT_PAY:               { label: 'Wait pay',               tone: 'warning' },
  WAIT_SERVICE:           { label: 'Wait service',           tone: 'warning' },
  WAIT_SENDING:           { label: 'Wait sending',           tone: 'warning' },
  WAIT_AUDIT:             { label: 'Wait audit',             tone: 'warning' },
  WAIT_DELIVER:           { label: 'Wait deliver',           tone: 'warning' },
  WAIT_RECEIVE:           { label: 'Wait receive',           tone: 'warning' },
  REFUNDS_AFTER_SALE:     { label: 'Refunds after the sale', tone: 'warning' },

  CANCELLED:              { label: 'Cancelled',              tone: 'error' },
  CANCELING:              { label: 'Canceling',              tone: 'error' },
  CANCEL_FAILED:          { label: 'Cancel failed',          tone: 'error' },
  APPOINTMENT_FAILED:     { label: 'Appointment failed',     tone: 'error' },
  EXPIRED:                { label: 'Expired',                tone: 'error' },
  INVALID:                { label: 'Invalid',                tone: 'error' },
};

export const ORDER_STATUS_CODES = Object.keys(ORDER_STATUS) as OrderStatus[];

export const STATUS_OPTIONS = ORDER_STATUS_CODES.map(code => ({
  value: code,
  label: ORDER_STATUS[code].label,
}));
