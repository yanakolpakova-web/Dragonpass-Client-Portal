import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DropZone, DropPlaceholder } from './DropZone';
import { Card } from './Card';

const meta = {
  title: 'Surfaces/DropZone',
  component: DropZone,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof DropZone>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Both states side by side, with nothing to drag. */
export const States: Story = {
  args: { over: false },
  render: () => (
    <div className="flex gap-4">
      {[false, true].map(over => (
        <div key={String(over)} className="flex-1">
          <DropZone over={over} className="h-[140px] flex items-center justify-center">
            <span className="text-[12px] text-[color:var(--text-tertiary)]">{over ? 'Over' : 'At rest'}</span>
          </DropZone>
        </div>
      ))}
    </div>
  ),
};

/** Drag the card onto the surface below. */
export const Playground: Story = {
  args: { over: false },
  render: () => {
    const [over, setOver] = useState(false);
    const [dropped, setDropped] = useState(false);
    return (
      <div className="flex flex-col gap-4 w-[420px]">
        <div
          draggable
          onDragStart={e => e.dataTransfer.setData('text/plain', 'widget')}
          className="w-fit cursor-grab active:cursor-grabbing"
        >
          <Card>
            <div className="px-4 py-3 text-[14px] text-[color:var(--text-primary)]">Total orders</div>
          </Card>
        </div>

        <DropZone
          over={over}
          className="h-[160px] flex items-center justify-center"
          onDragOver={e => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={() => { setOver(false); setDropped(true); }}
        >
          <span className="text-[12px] text-[color:var(--text-tertiary)]">
            {dropped ? 'Total orders' : 'Drop a widget here'}
          </span>
        </DropZone>
      </div>
    );
  },
};

/**
 * The slot that opens where the dragged thing would land. It carries the fill
 * without the dashed line: a border around an empty gap reads as a thing, and
 * this is a space.
 */
export const Placeholder: Story = {
  args: { over: false },
  render: () => (
    <div className="flex gap-4 items-stretch">
      <Card className="flex-1"><div className="px-4 py-6 text-[14px] text-[color:var(--text-primary)]">A widget</div></Card>
      <DropPlaceholder className="flex-1" minHeight={92} />
      <Card className="flex-1"><div className="px-4 py-6 text-[14px] text-[color:var(--text-primary)]">Another</div></Card>
    </div>
  ),
};
