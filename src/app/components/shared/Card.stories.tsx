import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { BODY_STRONG, TABLE_HEADER } from './typeStyles';

/**
 * The white surface content sits on. It is a shape, not a container with
 * opinions about what is in it (D81), and it says four things:
 *
 * - the **surface** — white
 * - the **border** — 1px, `border.default`
 * - the **corner** — 12px, and the card clips, so whatever sits against the
 *   edge follows the curve instead of squaring it off
 * - the **states** — only when it can be clicked
 *
 * Everything else is a layer inside it: the padding, a header row, where the
 * actions go, the table or the chart, a pagination bar. **A table is not a
 * card.** A card can hold one, the same way it holds a chart or a KPI.
 *
 * Whether a title belongs inside the card or above it is the other question
 * worth asking: inside only when the card *is* the thing being named — a
 * widget, or a card standing for one record. Otherwise the title is a section
 * heading above it.
 */
const meta = {
  title: 'Surfaces/Card',
  component: Card,
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ name, role, last = false }: { name: string; role: string; last?: boolean }) => (
  <div
    className={`flex items-center justify-between px-4 py-3 text-[14px] text-[color:var(--text-primary)] ${
      last ? '' : 'border-b border-[color:var(--border-default)]'
    }`}
  >
    <span>{name}</span>
    <span className="text-[color:var(--text-tertiary)]">{role}</span>
  </div>
);

/** The card on its own. The padding below belongs to the content, not to it. */
export const Default: Story = {
  args: {
    children: (
      <div className="w-[420px] p-5">
        <div className={BODY_STRONG}>
          Production Access
        </div>
        <div className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
          Request production access when you’re ready to go live.
        </div>
      </div>
    ),
  },
};

/**
 * `onClick` is the one thing that changes the card itself. The surface and the
 * border take their states — hover, press, and the focus ring for the
 * keyboard — and the card answers Enter and Space.
 *
 * It is a `div` with `role="button"`, never a `<button>`: a card often holds
 * its own buttons, and a button cannot contain one.
 */
export const Clickable: Story = {
  args: {
    onClick: () => {},
    'aria-label': 'Open Airport Lounge',
    children: (
      <div className="w-[420px] p-5 flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[color:var(--surface-tile)] shrink-0" />
        <div>
          <div className={BODY_STRONG}>
            Airport Lounge
          </div>
          <div className="text-[14px] text-[color:var(--text-tertiary)] mt-0.5">
            Premium airport lounge access
          </div>
        </div>
      </div>
    ),
  },
};

/**
 * A card holding a table. The rows draw their own padding, so the card has
 * none — and because the card clips, the header's fill follows the corner.
 */
export const HoldingATable: Story = {
  args: {
    children: (
      <div className="w-[420px]">
        <div className={`${TABLE_HEADER} flex items-center justify-between px-4 py-3 bg-[color:var(--surface-table-header)] border-b border-[color:var(--border-default)]`}>
          <span>Name</span>
          <span>Role</span>
        </div>
        <Row name="Alex Morgan" role="Admin" />
        <Row name="Sam Lee" role="Viewer" last />
      </div>
    ),
  },
};

/**
 * The same card as a dashboard widget: a title, a description, the table and a
 * pagination bar, all laid out by the layer inside. The card itself is told
 * nothing about any of them — only `h-full`, so it fills the cell the canvas
 * gives it.
 */
export const HoldingAWidget: Story = {
  args: {
    className: 'h-full',
    children: (
      <div className="w-[420px] p-4">
        <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">
          Monthly Activity Summary
        </h3>
        <p className="text-[12px] text-[color:var(--text-tertiary)] mb-3">
          Comprehensive monthly activity metrics
        </p>
        <div className="border-t border-[color:var(--border-default)]">
          <Row name="16 Nov" role="11,600" />
          <Row name="17 Nov" role="11,628" last />
        </div>
        <div className="flex items-center justify-between pt-3 mt-3 border-t border-[color:var(--border-default)] text-[12px] text-[color:var(--text-tertiary)]">
          <span>Rows per page 10</span>
          <span>1–10 of 30</span>
        </div>
      </div>
    ),
  },
};
