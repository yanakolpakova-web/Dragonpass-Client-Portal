import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from '@phosphor-icons/react';
import { Tabs } from './Tabs';

/**
 * The strip of tabs above a page's content. One tab is always open, and the
 * strip scrolls sideways once there are more than fit — an action pinned past
 * its end stays reachable however many there are.
 */
const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof Tabs>;

const SYSTEM = [
  { id: 'overview', label: 'Overview' },
  { id: 'engagement', label: 'User Engagement' },
  { id: 'performance', label: 'Program Performance' },
  { id: 'financial', label: 'Financial' },
  { id: 'supply', label: 'Supply' },
];

function Demo({
  tabs,
  dividerAfter,
  action,
}: {
  tabs: { id: string; label: string }[];
  dividerAfter?: number;
  action?: boolean;
}) {
  const [value, setValue] = useState(tabs[0].id);
  return (
    <div className="w-[760px]">
      <Tabs
        tabs={tabs}
        value={value}
        onChange={setValue}
        dividerAfter={dividerAfter}
        action={
          action ? (
            <button
              title="New dashboard"
              aria-label="New dashboard"
              className="cursor-pointer shrink-0 self-center w-9 h-9 flex items-center justify-center rounded-md hover:bg-[color:var(--surface-hover)] transition-colors"
            >
              <Plus size={16} className="text-[color:var(--icon-primary)]" />
            </button>
          ) : undefined
        }
      />
    </div>
  );
}

/** The plain strip: a few tabs, nothing pinned after them. */
export const Playground: Story = {
  render: () => <Demo tabs={SYSTEM.slice(0, 3)} />,
};

/**
 * Analytics, where the strip carries both kinds of dashboard. The divider
 * separates the five that ship with the product from the ones the tenant
 * saved, and the `+` sits outside the scrolling part.
 *
 * With few tabs the `+` still sits right after the last one rather than
 * against the far edge: the strip is the flex item that shrinks.
 */
export const WithDividerAndAction: Story = {
  render: () => (
    <Demo
      tabs={[...SYSTEM, { id: 'q4', label: 'Q4 review' }, { id: 'ops', label: 'Ops daily' }]}
      dividerAfter={5}
      action
    />
  ),
};

/**
 * Past the strip's width the tabs scroll sideways and the action stays put.
 * The rule underneath is on the wrapper around both, so it runs the full width
 * as one line rather than stopping where the scrolling part ends.
 */
export const Scrolling: Story = {
  render: () => (
    <div className="w-[420px]">
      <Demo
        tabs={[...SYSTEM, { id: 'q4', label: 'Q4 review' }, { id: 'ops', label: 'Ops daily' }]}
        dividerAfter={5}
        action
      />
    </div>
  ),
};
