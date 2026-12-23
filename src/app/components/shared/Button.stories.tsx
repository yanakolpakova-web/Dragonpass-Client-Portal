import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DownloadSimple, CaretDown, Trash } from '@phosphor-icons/react';
import { Button } from './Button';
import { iconArgType } from './phosphorCatalog';

const meta = {
  title: 'Controls/Button',
  component: Button,
  args: {
    variant: 'primary',
    children: 'Export',
    icon: DownloadSimple,
    iconLeft: true,
    iconRight: false,
    loading: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'outlined', 'text', 'destructive', 'destructiveText'],
    },
    icon: iconArgType,
    iconLeft: { control: 'boolean' },
    iconRight: { control: 'boolean' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    children: { control: 'text', name: 'label' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Change the label, switch the variant, turn the icons on and off, and pick
 * any glyph in the Phosphor library — every prop is a control.
 *
 * The icons are booleans, so there is no page for "icon on the left" and
 * another for "icon on both sides": flip them here instead. The label cannot
 * be switched off — a button with no label is an `IconButton`, which is its
 * own component (D59).
 */
export const Playground: Story = {};

export const Primary: Story = { args: { variant: 'primary' } };

export const Outlined: Story = { args: { variant: 'outlined', children: 'Cancel' } };

/** No border and no surface — for the one action in a row that is not a control. */
export const Text: Story = {
  args: { variant: 'text', children: 'Clear all', iconLeft: false },
};

/**
 * Red fill, white label — a dialog's Delete, and nothing smaller. Its red is
 * the theme's `colorError` (red-700), the same one the error tokens use, so
 * nothing in the component names a colour.
 */
export const Destructive: Story = {
  args: { variant: 'destructive', children: 'Delete dashboard', iconLeft: false },
};

/**
 * The same thing without the fill — a destructive line in a menu, a Remove
 * beside a row. There is no outlined destructive: a red border around a
 * neutral label says less than a red label does.
 */
export const DestructiveText: Story = {
  args: { variant: 'destructiveText', icon: Trash, children: 'Remove member' },
};

/**
 * Working. The button keeps its label and its width — it does not shrink to a
 * spinner and move everything beside it. A left icon steps aside for the
 * spinner. Ant fades it to 65% while it spins.
 */
export const Loading: Story = { args: { loading: true } };

/**
 * Disabled is the theme's, not a class here. A text button greys to `text.disabled`,
 * which is why Clear all can sit in a filter row permanently rather than
 * appearing once something is filtered.
 */
export const Disabled: Story = {
  args: { variant: 'text', children: 'Clear all', iconLeft: false, disabled: true },
};

/** The five side by side, which is how a dialog's footer reads. */
export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="text">Clear all</Button>
      <Button variant="outlined">Cancel</Button>
      <Button variant="primary" icon={DownloadSimple} iconLeft>Export</Button>
      <Button variant="destructiveText" icon={Trash} iconLeft>Remove</Button>
      <Button variant="destructive">Delete</Button>
    </div>
  ),
};

/**
 * Every variant against every state — a specimen sheet, not a demo.
 *
 * **Nothing here responds.** The buttons take `pointer-events: none` and are
 * out of the tab order, so hovering the Default cell leaves it on Default and
 * the sheet always shows what it says it shows. A grid that changed under the
 * cursor could not be read: you would never see Default and Hover at once.
 *
 * Each cell pins the properties that state actually moves, and takes the value
 * from the same custom property the live button reads — so a cell cannot drift
 * from the real thing, only from the mapping, which is one line each.
 *
 * Three states are real rather than pinned: Disabled is the `disabled`
 * attribute, Loading is the `loading` prop and genuinely spins, and the focus
 * ring is drawn because `:focus-visible` has no custom property to borrow —
 * its colour still comes from the token, and only the geometry is written
 * out (D49).
 */
export const EveryState: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => {
    const VARIANTS = ['primary', 'outlined', 'text', 'destructive', 'destructiveText'] as const;
    const STATES = ['Default', 'Hover', 'Press', 'Focus', 'Disabled', 'Loading'] as const;

    type Variant = (typeof VARIANTS)[number];
    type State = (typeof STATES)[number];

    type Row = { label: string; variant: Variant };

    const LABELS: Record<Variant, string> = {
      primary: 'primary',
      outlined: 'outlined',
      text: 'text',
      destructive: 'destructive',
      destructiveText: 'destructive text',
    };

    const ROWS: Row[] = VARIANTS.map(variant => ({ variant, label: LABELS[variant] }));

    const PINNED: Record<Variant, Partial<Record<State, React.CSSProperties>>> = {
      primary: {
        Hover: { background: 'var(--ant-color-primary-hover)' },
        Press: { background: 'var(--ant-color-primary-active)' },
      },
      outlined: {
        Hover: {
          borderColor: 'var(--ant-button-default-hover-border-color)',
          color: 'var(--ant-button-default-hover-color)',
        },
        Press: {
          borderColor: 'var(--ant-button-default-active-border-color)',
          color: 'var(--ant-button-default-active-color)',
        },
      },
      text: {
        Hover: { color: 'var(--ant-color-link-hover)' },
        Press: { color: 'var(--ant-color-link-active)' },
      },
      destructive: {
        Hover: { background: 'var(--ant-color-error-hover)' },
        Press: { background: 'var(--ant-color-error-active)' },
      },
      destructiveText: {
        Hover: { color: 'var(--ant-color-error-text-hover)' },
        Press: { color: 'var(--ant-color-error-text-active)' },
      },
    };

    const UNFILLED: Variant[] = ['text', 'destructiveText'];

    const ring = (variant: Variant): React.CSSProperties => ({
      outline: '2px solid var(--ant-color-primary-border)',
      // an unfilled button has no padding of its own for the ring to clear (D49)
      outlineOffset: UNFILLED.includes(variant) ? '3px' : '1px',
    });

    const inert: React.CSSProperties = { pointerEvents: 'none' };

    return (
      <div
        className="inline-grid items-center gap-x-6 gap-y-4"
        style={{ gridTemplateColumns: `128px repeat(${STATES.length}, max-content)` }}
      >
        <div />
        {STATES.map(state => (
          <div
            key={state}
            className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]"
          >
            {state}
          </div>
        ))}

        {ROWS.map(row => (
          <React.Fragment key={row.label}>
            <div className="text-[14px] text-[color:var(--text-primary)]">{row.label}</div>
            {STATES.map(state => {
              const style = {
                ...inert,
                ...(PINNED[row.variant][state] ?? {}),
                ...(state === 'Focus' ? ring(row.variant) : {}),
              };
              const shared = {
                disabled: state === 'Disabled',
                loading: state === 'Loading',
                tabIndex: -1,
                'aria-hidden': true,
                style,
              };
              return (
                <Button key={state} variant={row.variant} icon={DownloadSimple} iconLeft {...shared}>
                  Export
                </Button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    );
  },
};

// ---------------------------------------------------------------------------
// Below here: stories the documentation page shows and the sidebar does not.
// `!dev` keeps them out of the nav. An icon's position is a boolean, so it
// does not deserve a page of its own — the Playground has the toggles — but
// the docs page still needs something to point a <Canvas> at.
//
// The tag is written out on each one: Storybook indexes stories by reading
// the file, not by running it, so a spread of a shared const is invisible to
// it and the stories quietly stay in the sidebar.
// ---------------------------------------------------------------------------

export const IconLeft: Story = {
  tags: ['!dev'],
  args: { variant: 'primary', icon: DownloadSimple, iconLeft: true, children: 'Export' },
};

export const IconRight: Story = {
  tags: ['!dev'],
  args: {
    variant: 'outlined',
    icon: CaretDown,
    iconLeft: false,
    iconRight: true,
    children: 'All projects',
  },
};

export const LongLabel: Story = {
  tags: ['!dev'],
  args: {
    variant: 'outlined',
    icon: DownloadSimple,
    iconLeft: true,
    children: 'Download the full redemption report for this period',
  },
};
