import React, { useState, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './Textarea';

/**
 * More than a line of text — a note on an order, a description, a reason.
 * `Input`'s taller twin: the same label, the same helper line, the same
 * border out of the theme (D68).
 */
const meta = {
  title: 'Controls/Textarea',
  component: Textarea,
  args: {
    value: '',
    onChange: () => {},
    label: 'Note',
    placeholder: 'What should the team know?',
    rows: 4,
    layout: 'vertical',
    helper: '',
    status: 'neutral',
    showCount: false,
    disabled: false,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    status: { control: 'inline-radio', options: ['neutral', 'success', 'error'] },
    onChange: { control: false },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

function Controlled(args: React.ComponentProps<typeof Textarea>) {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return <Textarea {...args} value={value} onChange={setValue} />;
}

export const Playground: Story = {
  render: args => <div className="w-[360px]"><Controlled {...args} /></div>,
};

/** Four rows by default, and it stays four — a form should not reflow as it is typed in. */
export const Default: Story = {
  tags: ['!dev'],
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[360px]">
      <Controlled value="" onChange={() => {}} label="Note" placeholder="What should the team know?" />
    </div>
  ),
};

/** With a limit, `showCount` puts the count under the corner. Only where the limit is real. */
export const WithCount: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[360px]">
      <Controlled
        value="Lounge access for the Gold tier, excluding Heathrow T5."
        onChange={() => {}}
        label="Description"
        maxLength={200}
        showCount
        helper="Shown to members on the benefit card"
      />
    </div>
  ),
};

/** The same three helper lines a field has. */
export const Helper: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-[360px] flex-col gap-6">
      <Controlled value="" onChange={() => {}} label="Note" helper="Optional" rows={3} />
      <Controlled value="Approved by Finance on 12 Dec." onChange={() => {}} label="Note" helper="Saved" status="success" rows={3} />
      <Controlled value="" onChange={() => {}} label="Note" helper="A reason is required to cancel" status="error" rows={3} />
    </div>
  ),
};

/** Default, focus and disabled, pinned rather than hovered. */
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
    return (
      <div className="inline-flex items-start gap-6">
        {STATES.map(st => (
          <div key={st.name} className="pointer-events-none flex w-[200px] flex-col gap-2">
            <div className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">{st.name}</div>
            <Textarea
              value="Approved by Finance"
              onChange={() => {}}
              rows={3}
              disabled={st.disabled}
              className={st.cls}
            />
          </div>
        ))}
      </div>
    );
  },
};
