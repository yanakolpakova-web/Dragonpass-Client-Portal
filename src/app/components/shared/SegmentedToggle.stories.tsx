import React, { useState, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SegmentedToggle } from './SegmentedToggle';

/**
 * Two or three ways of reading the same screen — never a row of pills. It is
 * for a fixed set with one always chosen, not for a filter that can be off.
 * The selected segment takes the nav's active surface, so a selection reads
 * the same here as it does in the rail.
 */
const meta = {
  title: 'Controls/SegmentedToggle',
  component: SegmentedToggle,
} satisfies Meta<typeof SegmentedToggle>;

export default meta;
type Story = StoryObj<typeof SegmentedToggle>;

// The component is controlled, so the Playground holds the value itself and
// follows the control when it changes - without the effect, typing in the
// `value` control would do nothing after the first render.
const OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

const Controlled = (args: React.ComponentProps<typeof SegmentedToggle>) => {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return <SegmentedToggle {...args} value={value} onChange={setValue} />;
};

/** Switch segments. Drop `onChange` and the toggle stops responding. */
export const Playground: Story = {
  args: { ariaLabel: 'Data grain', value: 'daily', options: OPTIONS },
  argTypes: { options: { control: false }, onChange: { control: false } },
  render: args => <Controlled {...args} />,
};

/** The grain on a dashboard. Any range can be read daily, weekly or monthly. */
export const Grain: Story = {
  render: () => {
    const [value, setValue] = useState<'daily' | 'weekly' | 'monthly'>('daily');
    return (
      <SegmentedToggle
        ariaLabel="Data grain"
        value={value}
        onChange={setValue}
        options={[
          { value: 'daily', label: 'Daily' },
          { value: 'weekly', label: 'Weekly' },
          { value: 'monthly', label: 'Monthly' },
        ]}
      />
    );
  },
};

/**
 * A segment may carry a count, as plain text after the label — never a badge.
 * A pill with its own padding does not fit a 30px segment, and a count is a
 * number, not a state (Yana, 14 Dec).
 */
export const WithCounts: Story = {
  render: () => {
    const [value, setValue] = useState<'all' | 'mine'>('all');
    return (
      <SegmentedToggle
        ariaLabel="Scope"
        value={value}
        onChange={setValue}
        options={[
          { value: 'all', label: 'All', count: 24 },
          { value: 'mine', label: 'Mine', count: 3 },
        ]}
      />
    );
  },
};

/**
 * With no `onChange` the segments do not respond. That is for a toggle still
 * standing in for behaviour that is not built — and a toggle in that state
 * should come off the page until it does something.
 */
export const Placeholder: Story = {
  render: () => (
    <SegmentedToggle
      ariaLabel="Period"
      value="today"
      options={[
        { value: 'today', label: 'Today' },
        { value: 'week', label: 'Upcoming 7 days' },
      ]}
    />
  ),
};

/**
 * The states of a segmented toggle are the **segments'**, not the container's.
 * The container is a bordered white control that deliberately does not light
 * up: it has no hover, no press and no focus of its own. Only a segment
 * responds, and the selected one takes the nav's active surface.
 *
 * Each cell pins the state onto the **second** segment, so the selected one
 * on its left stays visible for comparison. The values are read from the same
 * custom properties the live control uses.
 */
export const EveryState: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => {
    const STATES = [
      { name: 'Default', cls: '' },
      {
        name: 'Segment hover',
        cls: '[&_.ant-segmented-item:nth-child(2)]:text-[color:var(--ant-segmented-item-hover-color)]',
      },
      {
        // The press has its own colour, navy-800, the same one every other
        // control presses to (D65) — not the hover colour repeated.
        name: 'Segment press',
        cls: '[&_.ant-segmented-item:nth-child(2)]:bg-[color:var(--ant-segmented-item-active-bg)] [&_.ant-segmented-item:nth-child(2)]:text-[color:var(--ant-color-primary-active)]',
      },
    ];

    return (
      <div className="inline-flex flex-col items-start gap-4">
        {STATES.map(st => (
          <div key={st.name} className="flex flex-col gap-2">
            <div className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
              {st.name}
            </div>
            <div className={`pointer-events-none ${st.cls}`}>
              <SegmentedToggle
                ariaLabel="Grain"
                value="daily"
                options={[
                  { value: 'daily', label: 'Daily' },
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'monthly', label: 'Monthly' },
                ]}
              />
            </div>
          </div>
        ))}
      </div>
    );
  },
};
