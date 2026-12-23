import React, { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker, DateRangeFields } from './DatePicker';

/** One day, from a calendar that looks the same in every browser. */
const meta = {
  title: 'Controls/DatePicker',
  component: DatePicker,
  args: { value: '2026-12-15', onChange: () => {}, label: 'Start date' },
  argTypes: { onChange: { control: false } },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = (args: React.ComponentProps<typeof DatePicker>) => {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return <div className="w-[240px]"><DatePicker {...args} value={value} onChange={setValue} /></div>;
};

export const Playground: Story = { render: args => <Controlled {...args} /> };

/** Empty, chosen, wrong, switched off. */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-4">
      <Controlled label="Empty" value="" onChange={() => {}} />
      <Controlled label="Chosen" value="2026-12-15" onChange={() => {}} />
      <Controlled label="Error" value="2026-12-15" onChange={() => {}} status="error" helper="This date has passed" />
      <Controlled label="Disabled" value="2026-12-15" onChange={() => {}} disabled />
    </div>
  ),
};

/** Only 7 to 18 December can be chosen. */
export const Limits: Story = {
  parameters: { controls: { disable: true } },
  render: () => <Controlled value="2026-12-15" min="2026-12-07" max="2026-12-18" onChange={() => {}} label="Delivery" />,
};

/** A pair. Choosing one narrows the other. */
export const FromAndTo: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [range, setRange] = useState({ from: '2026-12-07', to: '' });
    return <DateRangeFields {...range} onChange={setRange} className="grid w-[420px] grid-cols-2 gap-3" />;
  },
};
