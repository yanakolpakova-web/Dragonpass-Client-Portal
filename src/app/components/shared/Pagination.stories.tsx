import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from './Pagination';

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  parameters: { layout: 'padded' },
  args: { page: 1, pageSize: 10, total: 48, noun: 'uploads', onChange: () => {} },
  argTypes: { onChange: { control: false }, onPageSizeChange: { control: false } },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

function Live({ total, noun, start = 1, sizes }: { total: number; noun?: string; start?: number; sizes?: number[] }) {
  const [page, setPage] = useState(start);
  const [size, setSize] = useState(10);
  return (
    <Pagination
      page={page}
      pageSize={size}
      total={total}
      noun={noun}
      onChange={setPage}
      pageSizes={sizes}
      onPageSizeChange={sizes && (n => { setSize(n); setPage(1); })}
    />
  );
}

export const Playground: Story = {};

/** Click through it: the arrows switch off at either end. */
export const FewPages: Story = {
  render: () => <Live total={48} noun="uploads" />,
};

/** Past a handful of pages the middle folds, and the ends stay in reach. */
export const ManyPages: Story = {
  render: () => <Live total={1284} noun="failed rows" start={12} />,
};

/** Under a table whose reader picks how much of it to see. */
export const WithPageSize: Story = {
  render: () => <Live total={90} sizes={[10, 20, 50, 100]} />,
};

/** Everything fits: the count stays and the pages go. */
export const OnePage: Story = {
  render: () => <Live total={6} noun="results" />,
};
