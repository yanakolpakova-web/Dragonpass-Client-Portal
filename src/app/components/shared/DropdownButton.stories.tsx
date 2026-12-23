import React, { useState, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DropdownButton } from './DropdownButton';
import { CONTROL_OPEN } from './fieldStyles';

const STATUSES = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
];

/**
 * A filter, not a field. It sits in a row of its own, hugs its label rather
 * than taking a fixed width, keeps its name on the trigger until it is set,
 * and carries its own way back to "any" as the first row of the menu.
 *
 * Unset is `''`, never an `all` option: that is what Clear all restores and
 * what the "is anything filtered" check reads.
 */
const meta = {
  title: 'Controls/DropdownButton',
  component: DropdownButton,
} satisfies Meta<typeof DropdownButton>;

export default meta;
type Story = StoryObj<typeof DropdownButton>;

// The component is controlled, so the Playground holds the value itself and
// follows the control when it changes - without the effect, typing in the
// `value` control would do nothing after the first render.
const Controlled = (args: React.ComponentProps<typeof DropdownButton>) => {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return <DropdownButton {...args} value={value} onChange={setValue} />;
};

/** Change the filter's name, set and clear it, add options. */
export const Playground: Story = {
  args: { label: 'Status', value: '', options: STATUSES },
  argTypes: { options: { control: false }, onChange: { control: false } },
  render: args => <Controlled {...args} />,
};

/** Unset: the trigger shows the filter's name alone. */
export const Unset: Story = {
  tags: ['!dev'],
  render: () => {
    const [value, setValue] = useState('');
    return <DropdownButton label="Status" value={value} onChange={setValue} options={STATUSES} />;
  },
};

/** Set: the trigger becomes `Status: Failed`, so a filled filter is readable at a glance. */
export const Set: Story = {
  tags: ['!dev'],
  render: () => {
    const [value, setValue] = useState('failed');
    return <DropdownButton label="Status" value={value} onChange={setValue} options={STATUSES} />;
  },
};

/** How a filter row actually reads — each trigger only as wide as its own label. */
export const InARow: Story = {
  render: () => {
    const [status, setStatus] = useState('failed');
    const [channel, setChannel] = useState('');
    return (
      <div className="flex flex-wrap items-center gap-2">
        <DropdownButton label="Status" value={status} onChange={setStatus} options={STATUSES} />
        <DropdownButton
          label="Channel"
          value={channel}
          onChange={setChannel}
          options={[{ value: 'web', label: 'Web portal' }, { value: 'app', label: 'Mobile app' }]}
        />
      </div>
    );
  },
};

/**
 * Unset and set against every state — a specimen sheet, not a demo. Nothing
 * here responds to the cursor: each cell pins the properties that state moves,
 * reading them from the same custom properties the live control does.
 *
 * The point of the sheet is the pair in each cell. **The chevron carries no
 * colour of its own** (D63), so it has to read the same as the label in every
 * one of these — and being *set* is said with weight alone, never a colour,
 * or the label stops moving while the border still does.
 *
 * The open cell shows the border and ring the menu brings; the chevron's
 * half-turn is live behaviour and only happens with a real menu.
 */
export const EveryState: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => {
    const STATES = [
      { name: 'Default', cls: '' },
      {
        name: 'Hover',
        cls: 'border-[color:var(--ant-button-default-hover-border-color)] text-[color:var(--ant-button-default-hover-color)]',
      },
      {
        name: 'Press',
        cls: 'border-[color:var(--ant-button-default-active-border-color)] text-[color:var(--ant-button-default-active-color)]',
      },
      { name: 'Open', cls: CONTROL_OPEN },
    ];
    const ROWS = [
      { name: 'unset', value: '' },
      { name: 'set', value: 'failed' },
    ];

    return (
      <div
        className="inline-grid items-center gap-x-6 gap-y-4"
        style={{ gridTemplateColumns: `72px repeat(${STATES.length}, max-content)` }}
      >
        <div />
        {STATES.map(s => (
          <div
            key={s.name}
            className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]"
          >
            {s.name}
          </div>
        ))}

        {ROWS.map(row => (
          <React.Fragment key={row.name}>
            <div className="text-[14px] text-[color:var(--text-primary)]">{row.name}</div>
            {STATES.map(s => (
              <div key={s.name} className="pointer-events-none">
                <DropdownButton
                  label="Status"
                  value={row.value}
                  onChange={() => {}}
                  options={STATUSES}
                  className={s.cls}
                />
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    );
  },
};

// The twenty-three order statuses, which is what forced the cap (D106).
const MANY = [
  'Completed', 'In Service', 'Order closed', 'Aftermarket Completion',
  'Pending', 'Processing', 'Deliver', 'To be distributed', 'Wait hand',
  'Wait settle', 'Wait pay', 'Wait service', 'Wait sending', 'Wait audit',
  'Wait deliver', 'Wait receive', 'Refunds after the sale',
  'Cancelled', 'Canceling', 'Cancel failed', 'Appointment failed',
  'Expired', 'Invalid',
].map(label => ({ value: label.toLowerCase().replace(/ /g, '-'), label }));

/**
 * A long list stops at 320px and scrolls — eight rows and two thirds of a
 * ninth, so the cut row says there is more. Open it: the menu is the same
 * height here as on any other filter in the product, whatever the option
 * count (D106).
 */
export const LongList: Story = {
  args: { label: 'Status', value: '', options: MANY },
  argTypes: { options: { control: false }, onChange: { control: false } },
  render: args => <Controlled {...args} />,
};

/** Below the cap nothing is clipped: four rows draw at their own height. */
export const ShortList: Story = {
  args: {
    label: 'Benefit type',
    value: '',
    options: [
      { value: 'entitlement', label: 'Entitlement' },
      { value: 'discount', label: 'Discount' },
      { value: 'none', label: 'No benefit' },
    ],
  },
  argTypes: { options: { control: false }, onChange: { control: false } },
  render: args => <Controlled {...args} />,
};
