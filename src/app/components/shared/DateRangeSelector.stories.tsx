import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateRangeSelector } from './DateRangeSelector';
import { DATE_RANGES, DEFAULT_DATE_RANGE } from '../../data';

/** The period a chart or a dashboard is read over. */
const meta = {
  title: 'Controls/DateRangeSelector',
  component: DateRangeSelector,
  args: { value: DEFAULT_DATE_RANGE, options: DATE_RANGES, onChange: () => {} },
  argTypes: { onChange: { control: false }, value: { control: false }, options: { control: false } },
} satisfies Meta<typeof DateRangeSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

const Controlled = (args: React.ComponentProps<typeof DateRangeSelector>) => {
  const [value, setValue] = useState(args.value);
  return <DateRangeSelector {...args} value={value} onChange={setValue} />;
};

export const Playground: Story = { render: args => <Controlled {...args} /> };

/** A range of its own. The trigger shows the dates once both are chosen. */
export const Custom: Story = {
  args: { value: { label: 'Custom Range', value: 'custom', from: '2026-12-01', to: '2026-12-15' } },
  render: args => <Controlled {...args} />,
};
