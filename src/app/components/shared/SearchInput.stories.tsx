import React, { useState, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchInput } from './SearchInput';

/** First in every filter row, at a fixed 260px so the row's left edge is steady. */
const meta = {
  title: 'Controls/SearchInput',
  component: SearchInput,
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof SearchInput>;

// The component is controlled, so the Playground holds the value itself and
// follows the control when it changes - without the effect, typing in the
// `value` control would do nothing after the first render.
const Controlled = (args: React.ComponentProps<typeof SearchInput>) => {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return <SearchInput {...args} value={value} onChange={setValue} />;
};

/** Type into it, change the placeholder. The clear button appears on its own. */
export const Playground: Story = {
  args: {
    value: '',
    placeholder: 'Search by name, ID, location…',
    className: 'w-[260px]',
  },
  argTypes: { onChange: { control: false } },
  render: args => <Controlled {...args} />,
};

export const Empty: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <SearchInput
        value={value}
        onChange={setValue}
        placeholder="Search by name, ID, location…"
        className="w-[260px]"
      />
    );
  },
};

/** With text in it the clear button appears, which is Ant's `allowClear`. */
export const Filled: Story = {
  tags: ['!dev'],
  render: () => {
    const [value, setValue] = useState('Acme Corporate');
    return <SearchInput value={value} onChange={setValue} className="w-[260px]" />;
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
      { name: 'Hover', cls: 'border-[color:var(--ant-input-hover-border-color)]', disabled: false },
      {
        name: 'Focus',
        cls: 'border-[color:var(--ant-input-active-border-color)] ring-2 ring-[color:var(--effect-focus-ring)]',
        disabled: false,
      },
      { name: 'Disabled', cls: '', disabled: true },
    ];
    const ROWS = [
      { name: 'empty', value: '' },
      { name: 'typed in', value: 'Heathrow' },
    ];

    return (
      <div
        className="inline-grid items-center gap-x-6 gap-y-4"
        style={{ gridTemplateColumns: `80px repeat(${STATES.length}, max-content)` }}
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
              <div key={st.name} className="pointer-events-none w-[200px]">
                <SearchInput
                  value={row.value}
                  onChange={() => {}}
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
