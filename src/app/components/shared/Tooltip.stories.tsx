import type { Meta, StoryObj } from '@storybook/react-vite';
import { Question, ShoppingCart } from '@phosphor-icons/react';
import { Tooltip } from './Tooltip';
import { IconButton } from './IconButton';

/** A few words about the thing under the cursor. */
const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    content: 'Orders',
    placement: 'right',
    children: <IconButton icon={ShoppingCart} aria-label="Orders" />,
  },
  argTypes: { children: { control: false } },
};

/** More than a name: it wraps at 280px. */
export const LongText: Story = {
  args: {
    content: 'Email is required and takes up to 254 characters. Client Name and Member Tier are optional.',
    children: (
      <span className="inline-flex">
        <Question size={16} className="cursor-help text-[color:var(--icon-secondary)]" />
      </span>
    ),
  },
};
