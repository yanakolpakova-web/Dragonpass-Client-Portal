import type { Meta, StoryObj } from '@storybook/react-vite';
import { TableSkeleton } from './Skeleton';

/**
 * What a table shows while its rows are on the way. The columns are the point:
 * every row has the same number of them, at the same widths, so the shape of
 * the table is readable before the data lands.
 */
const meta = {
  title: 'Loading/TableSkeleton',
  component: TableSkeleton,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof TableSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change how many rows and how many columns. */
export const Playground: Story = { args: { rows: 6, cols: 7 } };

export const Default: Story = { args: { rows: 6, cols: 7 } };

export const Short: Story = {
  tags: ['!dev'], args: { rows: 3, cols: 4 } };
