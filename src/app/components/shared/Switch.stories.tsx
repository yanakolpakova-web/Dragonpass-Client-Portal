import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Switch } from './Switch';
import { PaidMark } from './PaidMark';

/**
 * A setting that is on or off and takes effect at once. It is not a choice
 * between two things — that is `SegmentedToggle`, which names both sides.
 */
const meta = {
  title: 'Controls/Switch',
  component: Switch,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof Switch>;

function Demo({ initial = false, disabled }: { initial?: boolean; disabled?: boolean }) {
  const [on, setOn] = useState(initial);
  return <Switch checked={on} onChange={setOn} disabled={disabled} aria-label="A setting" />;
}

export const Playground: Story = {
  args: { checked: false, disabled: false },
  argTypes: { onChange: { control: false } },
  render: args => <Demo initial={args.checked} disabled={args.disabled} />,
};

/** Off, on, and switched off entirely. */
export const States: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <Demo />
      <Demo initial />
      <Demo disabled />
      <Demo initial disabled />
    </div>
  ),
};

/**
 * **A paid switch carries no crown of its own.** There is no label beside it
 * for a pill to sit against, so the mark goes on the **section heading** and
 * the switch itself calls `runPaid` (D101). Usage alerts are the case: one
 * mark on the heading, four switches under it. Four crowns in one card would
 * read as four separate paid things.
 */
export const PaidSection: Story = {
  render: () => (
    <div className="w-[360px] rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-default)] p-4">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">Usage alerts</h3>
        <PaidMark />
      </div>
      {['At 80% of the allocation', 'At 90% of the allocation', 'On an unusual spike'].map(l => (
        <div key={l} className="flex items-center justify-between py-2">
          <span className="text-[14px] text-[color:var(--text-primary)]">{l}</span>
          <Demo />
        </div>
      ))}
    </div>
  ),
};
