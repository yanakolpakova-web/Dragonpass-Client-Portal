import type { Meta, StoryObj } from '@storybook/react-vite';
import { DownloadSimple } from '@phosphor-icons/react';
import { Badge } from './Badge';
import { Card } from './Card';
import { IconButton } from './IconButton';
import { Pagination } from './Pagination';
import { RowCaret, Table, type Column } from './Table';
import { BODY_STRONG, CAPTION } from './typeStyles';

interface Order {
  id: string;
  customer: string;
  product: string;
  created: string;
  total: string | null;
  status: 'Completed' | 'Pending' | 'Cancelled';
}

const ORDERS: Order[] = [
  { id: 'SL20261220BHKRW3T', customer: 'j.harrison@example.com', product: 'Airport Lounge', created: '20 Dec 2026, 09:14', total: '£45.00', status: 'Completed' },
  { id: 'SL20261219BHNQX7D', customer: 's.mitchell@example.com', product: 'Fast Track', created: '19 Dec 2026, 14:20', total: '£25.00', status: 'Pending' },
  { id: 'SL20261218BHTGV5M', customer: 'd.chen@example.com', product: 'Hotel', created: '18 Dec 2026, 08:05', total: null, status: 'Cancelled' },
];

const TONE = { Completed: 'success', Pending: 'warning', Cancelled: 'error' } as const;

const DATA: Column<Order>[] = [
  {
    title: 'Order',
    width: 200,
    pinned: 'left',
    cell: o => (
      <>
        <div className={BODY_STRONG}>{o.id}</div>
        <div className={`${CAPTION} truncate`}>{o.customer}</div>
      </>
    ),
  },
  { title: 'Product', width: 132, cell: o => o.product },
  { title: 'Created', width: 144, cell: o => o.created },
  {
    title: 'Total',
    width: 80,
    cell: o => o.total ?? <span className="text-[color:var(--text-tertiary)]">—</span>,
  },
  { title: 'Status', width: 108, cell: o => <Badge tone={TONE[o.status]}>{o.status}</Badge> },
];

const OPENS: Column<Order>[] = [
  ...DATA,
  { title: '', width: 49, grow: 0, pinned: 'right', cell: () => <RowCaret /> },
];

const ACTS: Column<Order>[] = [
  ...DATA,
  {
    title: '',
    width: 69,
    grow: 0,
    pinned: 'right',
    cell: o => (
      <IconButton
        icon={DownloadSimple}
        variant="text"
        aria-label={`Download ${o.id}`}
        disabled={o.status === 'Pending'}
        className="flex"
      />
    ),
  },
];

const meta = {
  title: 'Surfaces/Table',
  component: Table<Order>,
  parameters: { layout: 'padded' },
  args: { columns: DATA, rows: ORDERS, rowKey: (o: Order) => o.id },
  argTypes: {
    columns: { control: false },
    rows: { control: false },
    footer: { control: false },
    empty: { control: 'text' },
  },
} satisfies Meta<typeof Table<Order>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The row is the control and the caret only says so. Tab to it, then Enter. */
export const RowsThatOpen: Story = {
  args: { columns: OPENS, onOpen: () => {}, openLabel: o => `Open order ${o.id}` },
};

/** An action that is not available yet is switched off, not hidden. */
export const WithAnAction: Story = {
  args: { columns: ACTS },
};

/** Scroll it sideways: the name and the action stay. */
export const Narrow: Story = {
  args: { columns: ACTS },
  decorators: [Story => <div className="w-[480px]"><Story /></div>],
};

/** The pages belong to the list, so they sit on its surface. */
export const WithAFooter: Story = {
  args: {
    footer: <Pagination page={1} pageSize={3} total={48} noun="orders" onChange={() => {}} />,
  },
};

export const Empty: Story = {
  args: { rows: [], empty: 'No orders match the current filters.' },
};

/** 10px above and below instead of 14, for a table inside a panel. */
export const Small: Story = {
  args: { size: 'small', columns: DATA.slice(1) },
};

/** On a dashboard the card is the surface, so the table draws none. */
export const InsideACard: Story = {
  args: { bare: true, size: 'small', columns: DATA.slice(1).map(({ title, cell }) => ({ title, cell })) },
  decorators: [Story => <Card><div className="p-4"><Story /></div></Card>],
};
