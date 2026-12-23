import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, DotsThreeVertical, Envelope, SlidersHorizontal, Trash } from '@phosphor-icons/react';
import { ActionMenu } from './ActionMenu';
import { IconButton } from './IconButton';

const noop = () => {};

/** Things to do with one record, or with the account. */
const meta = {
  title: 'Controls/ActionMenu',
  component: ActionMenu,
  args: {
    items: [
      { label: 'Manage', icon: SlidersHorizontal, onClick: noop },
      { label: 'Resend invitation', icon: Envelope, onClick: noop },
      { label: 'Copy email address', icon: Copy, onClick: noop },
      { label: 'Remove from team', icon: Trash, onClick: noop, danger: true },
    ],
    children: <IconButton icon={DotsThreeVertical} variant="text" aria-label="More actions" />,
  },
  argTypes: { items: { control: false }, children: { control: false } },
} satisfies Meta<typeof ActionMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Held open, so the rows can be read. */
export const Open: Story = {
  args: { open: true, placement: 'bottomLeft' },
  decorators: [Story => <div className="h-[220px] w-[240px]"><Story /></div>],
};
