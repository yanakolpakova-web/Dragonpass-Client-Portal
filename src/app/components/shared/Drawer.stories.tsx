import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Drawer } from './Drawer';
import { Button } from './Button';
import { Badge } from './Badge';

/**
 * The side panel. Unlike the dialog, its header goes to Ant rather than into
 * `children`: a Drawer draws no close button outside its own header, so a
 * header left in the body would mean hand-rolling the X back.
 *
 * The X itself is the dialog's, to the pixel — one rule in the overrides sets
 * the corner, the size and the radius for both, so neither can drift.
 */
const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof Drawer>;

/** Change the width, then open it. The X is the dialog's, to the pixel. */
export const Playground: Story = {
  args: { width: 480 },
  argTypes: {
    open: { control: false },
    onClose: { control: false },
    header: { control: false },
    children: { control: false },
  },
  render: args => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outlined" onClick={() => setOpen(true)}>Open panel</Button>
        <Drawer
          {...args}
          open={open}
          onClose={() => setOpen(false)}
          header={
            <div className="font-semibold text-[16px] text-[color:var(--text-primary)]">
              A side panel
            </div>
          }
        >
          <div className="p-5 text-[14px] text-[color:var(--text-primary)]">
            The body brings its own padding — the drawer adds none.
          </div>
        </Drawer>
      </>
    );
  },
};

/** A wide panel, for a record with a table inside it. */
export const Wide: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outlined" onClick={() => setOpen(true)}>View batch</Button>
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          width={920}
          header={
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-3">
                <span className="font-bold text-[16px] text-[color:var(--text-primary)] truncate">
                  emea-corporate-nov.csv
                </span>
                <Badge tone="warning">Partial failed</Badge>
              </div>
              <div className="font-normal text-[12px] text-[color:var(--text-tertiary)]">
                Uploaded by Alex Morgan · 26 Nov 2026, 17:08 · 12,480 rows
              </div>
            </div>
          }
        >
          <div className="p-5 text-[14px] text-[color:var(--text-primary)]">
            The body brings its own padding — the drawer adds none.
          </div>
        </Drawer>
      </>
    );
  },
};

/** A narrow one, for settings on a single record. */
export const Narrow: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outlined" onClick={() => setOpen(true)}>Manage</Button>
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          width={420}
          header={
            <div className="flex flex-col gap-1.5">
              <div className="font-semibold text-[16px] text-[color:var(--text-primary)]">
                Manage Lounge Access
              </div>
              <div className="font-normal text-[14px] text-[color:var(--text-tertiary)]">
                Configure caps, alerts, and view usage.
              </div>
            </div>
          }
        >
          <div className="p-5 text-[14px] text-[color:var(--text-primary)]">
            A long title truncates rather than running under the close button: the
            header reserves 60px on its end for it.
          </div>
        </Drawer>
      </>
    );
  },
};
