import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Warning, AirplaneTilt, Check } from '@phosphor-icons/react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Badge } from './Badge';
import { PaidMark } from './PaidMark';

/**
 * Every dialog in the product goes through this one wrapper. Ant gives the
 * mask, the portal, the close button, the focus trap and Escape; the header
 * stays in `children`, because these headers are rich — an icon, a title and a
 * line under it — and Ant's own `title` cannot carry them. `label` is what a
 * screen reader announces instead.
 */
const meta = {
  title: 'Overlays/Modal',
  component: Modal,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof Modal>;

/** Change the width and the announced label, then open it. */
export const Playground: Story = {
  args: { width: 460, label: 'A dialog' },
  argTypes: {
    open: { control: false },
    onClose: { control: false },
    children: { control: false },
  },
  render: args => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outlined" onClick={() => setOpen(true)}>Open dialog</Button>
        <Modal {...args} open={open} onClose={() => setOpen(false)}>
          <div className="p-6">
            <h2 className="font-bold text-[16px] text-[color:var(--text-primary)]">
              {args.label}
            </h2>
            <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
              The dialog brings no padding of its own, so this body sets it.
            </p>
          </div>
        </Modal>
      </>
    );
  },
};

/** A confirmation, which is the shape most dialogs take. */
export const Confirmation: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outlined" onClick={() => setOpen(true)}>Remove member</Button>
        <Modal open={open} onClose={() => setOpen(false)} width={460} label="Remove Priya from the team?">
          <div className="px-6 pt-6 pb-0">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[color:var(--status-error-bg-default)] flex items-center justify-center shrink-0">
                <Warning size={20} className="text-[color:var(--status-error-text)]" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-[16px] text-[color:var(--text-primary)]">
                  Remove Priya Raman from the team?
                </h2>
                <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
                  They lose access immediately. Anything they created stays where it is.
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 px-6 py-5 mt-5">
            <Button variant="outlined" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => setOpen(false)}>Remove</Button>
          </div>
        </Modal>
      </>
    );
  },
};

/**
 * The dialog brings no padding of its own: `contentPadding` is 0 in the theme,
 * so each dialog lays out its own and Ant's does not land underneath it.
 */
export const Plain: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outlined" onClick={() => setOpen(true)}>Open</Button>
        <Modal open={open} onClose={() => setOpen(false)} width={420} label="A plain dialog">
          <div className="p-6">
            <h2 className="font-bold text-[16px] text-[color:var(--text-primary)]">
              A plain dialog
            </h2>
            <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
              The close button is 36×36, 16px from the corner — the same one a side panel wears.
            </p>
          </div>
        </Modal>
      </>
    );
  },
};

/**
 * **A modal is not only a dialog.** This one asks nothing and confirms
 * nothing — it is a record opened for reading, with the row's own header, its
 * sections and a summary bar pinned at the bottom. Orders uses it, and it
 * hand-rolled its own overlay and its own 28px close button until D123.
 *
 * The header pads itself on the right so the badge clears the close button,
 * which the dialog draws in the corner itself.
 */
export const RecordDetail: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outlined" onClick={() => setOpen(true)}>Open a record</Button>
        <Modal open={open} onClose={() => setOpen(false)} width={480} label="Flight Order detail">
          <div className="max-h-[85vh] flex flex-col">
            <div className="px-5 py-4 pr-14 border-b border-[color:var(--border-default)] shrink-0">
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <AirplaneTilt size={16} className="text-[color:var(--text-primary)]" />
                  <span className="font-bold text-[16px] text-[color:var(--text-primary)]">Flight Order</span>
                </div>
                <Badge tone="success" className="text-[12px]">COMPLETED</Badge>
              </div>
              <p className="text-[14px] text-[color:var(--text-tertiary)]">Flight: LHR → JFK · Business Class</p>
            </div>
            <div className="px-5 py-4 overflow-y-auto">
              {[
                ['Order ID', 'SL20240310BHKRW3T'],
                ['Service Date', '15 Mar 2024'],
                ['Total Price', '£2,190.00'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-1.5">
                  <span className="text-[14px] text-[color:var(--text-secondary)]">{k}</span>
                  <span className="text-[14px] text-[color:var(--text-primary)]">{v}</span>
                </div>
              ))}
            </div>
            <div className="shrink-0 border-t border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-5 py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-[10px] text-[color:var(--text-tertiary)] uppercase tracking-wider">Benefit Funded</div>
                <div className="font-semibold text-[14px] text-[color:var(--text-primary)]">£0.00</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-[10px] text-[color:var(--text-tertiary)] uppercase tracking-wider">Customer Pays</div>
                <div className="font-semibold text-[14px] text-[color:var(--text-primary)]">£2,190.00</div>
              </div>
            </div>
          </div>
        </Modal>
      </>
    );
  },
};

/**
 * A paywall — the third shape. It offers rather than confirms, and the PRO
 * badge sits **after the title**, where the modal says PRO is needed: it is
 * the same mark the control wore, carried into the modal that control opened.
 */
export const Paywall: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outlined" onClick={() => setOpen(true)}>Open the paywall</Button>
        <Modal open={open} onClose={() => setOpen(false)} width={480} label="Upgrade required">
          <div className="p-6">
            <div className="flex items-center gap-2 pr-10">
              <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">Export orders</h2>
              <PaidMark />
            </div>
            <p className="text-[14px] text-[color:var(--text-secondary)] mt-3">
              Included in PRO. Start a 90-day free trial, no card required; the
              action you clicked runs as soon as it starts.
            </p>
            <div className="mt-4 rounded-xl border border-[color:var(--border-default)] p-4 flex flex-col gap-2">
              {['Analytics — export any metric', 'Orders — export the order list'].map(line => (
                <div key={line} className="flex items-start gap-2">
                  <Check size={14} className="text-[color:var(--text-primary)] mt-0.5 shrink-0" />
                  <span className="text-[14px] text-[color:var(--text-primary)]">{line}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outlined" onClick={() => setOpen(false)}>Talk to your Account Manager</Button>
              <Button variant="primary" onClick={() => setOpen(false)}>Start free trial</Button>
            </div>
          </div>
        </Modal>
      </>
    );
  },
};
