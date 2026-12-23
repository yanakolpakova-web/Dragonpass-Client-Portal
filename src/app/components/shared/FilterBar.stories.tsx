import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterBar } from './FilterBar';
import { SearchInput } from './SearchInput';
import { DropdownButton } from './DropdownButton';
import { Button } from './Button';
import { ExportIcon } from './actionIcons';

/**
 * The search, the filters and the action that acts on the result.
 *
 * One line while everything fits. Once it does not, the filters go to the
 * second line **all together**, and the top line keeps the search on the left
 * and the action on the right.
 *
 * Resize the canvas to watch it change over. The switch is measured, not a
 * breakpoint: it happens at the width where the three stop fitting, whatever
 * that width is for the filters this page happens to have.
 */
const meta = {
  title: 'Controls/FilterBar',
  component: FilterBar,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FilterBar>;

export default meta;
type Story = StoryObj<typeof meta>;

const STATUS = [
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
  { value: 'cancelled', label: 'Cancelled' },
];
const PRODUCT = [
  { value: 'flight', label: 'Flight' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'lounge', label: 'Airport Lounge' },
];

const Demo = ({ count = 5, action = true }: { count?: number; action?: boolean }) => {
  const [q, setQ] = useState('');
  const [values, setValues] = useState<string[]>(Array(count).fill(''));
  const labels = ['Status', 'Booking date', 'Service date', 'Product type', 'Benefit type'];
  const set = (i: number, v: string) =>
    setValues(prev => prev.map((p, n) => (n === i ? v : p)));

  return (
    <FilterBar
      search={
        <SearchInput
          value={q}
          onChange={setQ}
          placeholder="Search orders, booking refs, customers..."
          className="w-[260px]"
        />
      }
      filters={
        <>
          {Array.from({ length: count }, (_, i) => (
            <DropdownButton
              key={i}
              label={labels[i % labels.length]}
              value={values[i]}
              onChange={v => set(i, v)}
              options={i % 2 ? PRODUCT : STATUS}
            />
          ))}
          <Button
            variant="text"
            className="px-3"
            disabled={!q && values.every(v => !v)}
            onClick={() => { setQ(''); setValues(Array(count).fill('')); }}
          >
            Clear all
          </Button>
        </>
      }
      action={
        action ? (
          <Button variant="outlined">
            <ExportIcon size={13} />
            <span>Export</span>
          </Button>
        ) : undefined
      }
    />
  );
};

/** Five filters and an Export — narrow the canvas to see them move as a block. */
export const Playground: Story = {
  args: { search: null, filters: null },
  argTypes: {
    search: { control: false },
    filters: { control: false },
    action: { control: false },
  },
  render: () => <Demo />,
};

/** Two filters: there is room, so they sit to the right of the search. */
export const OneLine: Story = {
  args: { search: null, filters: null },
  render: () => <Demo count={2} />,
};

/**
 * The same bar in a 900px window. The filters take the second line together;
 * the search and Export keep the first one.
 */
export const Stacked: Story = {
  args: { search: null, filters: null },
  render: () => (
    <div className="w-[900px] max-w-full border border-dashed border-[color:var(--border-interactive)] p-3 rounded-lg">
      <Demo />
    </div>
  ),
};

/** Without an action the search simply keeps the line to itself. */
export const NoAction: Story = {
  args: { search: null, filters: null },
  render: () => (
    <div className="w-[700px] max-w-full border border-dashed border-[color:var(--border-interactive)] p-3 rounded-lg">
      <Demo count={4} action={false} />
    </div>
  ),
};
