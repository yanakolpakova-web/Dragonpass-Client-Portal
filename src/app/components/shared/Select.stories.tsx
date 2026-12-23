import React, { useState, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './Select';

const STATUSES = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'pending', label: 'Pending' },
  { value: 'cancelled', label: 'Cancelled' },
];

/**
 * A form field, not a filter. Never a bare `<select>`: the browser draws that
 * menu itself, in its own position and its own styling, differently on every
 * platform.
 */
const meta = {
  title: 'Controls/Select',
  component: Select,
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof Select>;

// The component is controlled, so the Playground holds the value itself and
// follows the control when it changes - without the effect, typing in the
// `value` control would do nothing after the first render.
const Controlled = (args: React.ComponentProps<typeof Select>) => {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return <Select {...args} value={value} onChange={setValue} />;
};

/** Pick a value, change the placeholder, change the width. */
export const Playground: Story = {
  args: { value: '', options: STATUSES, placeholder: 'Select…', className: 'w-[220px]' },
  argTypes: { options: { control: false }, onChange: { control: false } },
  render: args => <Controlled {...args} />,
};

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return <Select value={value} onChange={setValue} options={STATUSES} className="w-[220px]" />;
  },
};

/** With a choice made — the chevron turns over while the menu is open. */
export const Chosen: Story = {
  tags: ['!dev'],
  render: () => {
    const [value, setValue] = useState('confirmed');
    return <Select value={value} onChange={setValue} options={STATUSES} className="w-[220px]" />;
  },
};

export const CustomPlaceholder: Story = {
  tags: ['!dev'],
  render: () => {
    const [value, setValue] = useState('');
    return (
      <Select
        value={value}
        onChange={setValue}
        options={STATUSES}
        placeholder="Any status"
        className="w-[220px]"
      />
    );
  },
};
/**
 * Every state as a specimen sheet, not a demo. Nothing here responds to the
 * cursor: each cell pins the properties that state moves, read from the same
 * custom properties the live control does, so the sheet cannot drift away
 * from the theme without the theme changing first.
 */
export const EveryState: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => {
    const STATES = [
      { name: 'Default', cls: '', disabled: false },
      { name: 'Hover', cls: 'border-[color:var(--ant-select-hover-border-color)]', disabled: false },
      {
        name: 'Press',
        cls: 'border-[color:var(--ant-select-active-border-color)] ring-2 ring-[color:var(--ant-select-active-outline-color)]',
        disabled: false,
      },
      {
        name: 'Focus',
        cls: 'border-[color:var(--ant-select-active-border-color)] ring-2 ring-[color:var(--ant-select-active-outline-color)]',
        disabled: false,
      },
      { name: 'Disabled', cls: '', disabled: true },
    ];
    const ROWS = [
      { name: 'placeholder', value: '' },
      { name: 'chosen', value: 'confirmed' },
    ];

    return (
      <div
        className="inline-grid items-center gap-x-6 gap-y-4"
        style={{ gridTemplateColumns: `96px repeat(${STATES.length}, max-content)` }}
      >
        <div />
        {STATES.map(st => (
          <div key={st.name} className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
            {st.name}
          </div>
        ))}
        {ROWS.map(row => (
          <React.Fragment key={row.name}>
            <div className="text-[14px] text-[color:var(--text-primary)]">{row.name}</div>
            {STATES.map(st => (
              <div key={st.name} className="pointer-events-none w-[180px]">
                <Select
                  value={row.value}
                  onChange={() => {}}
                  options={STATUSES}
                  disabled={st.disabled}
                  className={st.cls}
                />
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    );
  },
};
