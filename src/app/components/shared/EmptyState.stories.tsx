import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tray } from '@phosphor-icons/react';
import { EmptyState } from './EmptyState';
import { iconNodeArgType } from './phosphorCatalog';
import { Button } from './Button';

const meta = {
  title: 'Surfaces/EmptyState',
  component: EmptyState,
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change the title and the line under it. */
export const Playground: Story = {
  args: {
    icon: <Tray size={28} className="text-[color:var(--text-tertiary)]" />,
    title: 'No uploads yet',
    description: 'Upload a user list and the batches you send will appear here.',
  },
  argTypes: { icon: iconNodeArgType(20), children: { control: false } },
};

export const Default: Story = {
  args: {
    icon: <Tray size={28} className="text-[color:var(--text-tertiary)]" />,
    title: 'No uploads yet',
    description: 'Upload a user list and the batches you send will appear here.',
  },
};

/** With the one action that would fill it. */
export const WithAction: Story = {
  args: {
    ...Default.args,
    children: <Button variant="primary">Upload user list</Button>,
  },
};
