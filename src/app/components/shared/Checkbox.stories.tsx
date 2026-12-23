import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';

/**
 * One thing in a set, where any number may be chosen — a permission on a role.
 * Where exactly one must be chosen and the set is small, that is a
 * `SegmentedToggle`; where it is long, a `DropdownButton`.
 */
const meta = {
  title: 'Controls/Checkbox',
  component: Checkbox,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof Checkbox>;

function Demo({
  initial = false,
  label = 'View dashboards',
  disabled,
  indeterminate,
}: {
  initial?: boolean;
  label?: string;
  disabled?: boolean;
  indeterminate?: boolean;
}) {
  const [on, setOn] = useState(initial);
  return (
    <Checkbox
      checked={on}
      onChange={setOn}
      label={label}
      disabled={disabled}
      indeterminate={indeterminate}
    />
  );
}

export const Playground: Story = {
  args: { checked: false, label: 'View dashboards', disabled: false, indeterminate: false },
  argTypes: { onChange: { control: false } },
  render: args => (
    <Demo
      initial={args.checked}
      label={typeof args.label === 'string' ? args.label : undefined}
      disabled={args.disabled}
      indeterminate={args.indeterminate}
    />
  ),
};

/**
 * The label is part of the control: clicking the text toggles it, and Tab
 * reaches it. The one this replaced did neither — its click sat on the box
 * alone and it held no `<input>`, so the keyboard walked past every
 * permission in the role editor (D128).
 */
export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Demo label="Unchecked" />
      <Demo label="Checked" initial />
      <Demo label="Some of the group" indeterminate />
      <Demo label="Switched off" disabled />
      <Demo label="Switched off, checked" initial disabled />
      <Demo label="Switched off, some of the group" indeterminate disabled />
    </div>
  ),
};

/**
 * A group, as the role editor draws it. `indeterminate` goes on the heading
 * when some of the set is chosen and some is not.
 */
export const Group: Story = {
  render: () => {
    const items = ['View dashboards', 'Create and edit dashboards', 'Share dashboards'];
    const [on, setOn] = useState<string[]>([items[0]]);
    const all = on.length === items.length;
    return (
      <div className="w-[320px] rounded-xl bg-[color:var(--surface-subtle)] p-4">
        <div className="mb-2">
          <Checkbox
            checked={all}
            indeterminate={on.length > 0 && !all}
            onChange={v => setOn(v ? items : [])}
            label={<span className="font-semibold text-[14px] text-[color:var(--text-primary)]">Dashboards</span>}
          />
        </div>
        <div className="flex flex-col gap-1 pl-6">
          {items.map(i => (
            <Checkbox
              key={i}
              checked={on.includes(i)}
              onChange={v => setOn(p => (v ? [...p, i] : p.filter(x => x !== i)))}
              label={i}
            />
          ))}
        </div>
      </div>
    );
  },
};
