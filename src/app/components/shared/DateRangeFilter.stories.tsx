import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateRangeFilter, EMPTY_RANGE } from './DateRangeFilter';

/** A filter on one of a record's dates. */
const meta = {
  title: 'Controls/DateRangeFilter',
  component: DateRangeFilter,
  args: { label: 'Booking date', value: EMPTY_RANGE, onChange: () => {} },
  argTypes: { onChange: { control: false }, value: { control: false } },
} satisfies Meta<typeof DateRangeFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = (args: React.ComponentProps<typeof DateRangeFilter>) => {
  const [value, setValue] = useState(args.value);
  return <DateRangeFilter {...args} value={value} onChange={setValue} />;
};

export const Playground: Story = { render: args => <Controlled {...args} /> };

/** Unset, both ends, one end. */
export const Trigger: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <Controlled label="Booking date" value={EMPTY_RANGE} onChange={() => {}} />
      <Controlled label="Booking date" value={{ from: '2026-12-01', to: '2026-12-15' }} onChange={() => {}} />
      <Controlled label="Booking date" value={{ from: '2026-12-01', to: '' }} onChange={() => {}} />
      <Controlled label="Booking date" value={{ from: '', to: '2026-12-15' }} onChange={() => {}} />
    </div>
  ),
};
