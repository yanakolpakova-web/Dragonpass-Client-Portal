import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DotsThreeVertical, ShareNetwork, Trash, PencilSimple } from '@phosphor-icons/react';
import { IconButton } from './IconButton';
import { PaidCornerMark } from './PaidMark';
import { iconArgType } from './phosphorCatalog';

/**
 * A button that is only an icon — its own component, not a Button variant
 * (D59). The square is fixed at 36×36, so it carries none of the Button's
 * horizontal padding, and it has no booleans: there is nothing to switch on
 * or off, only which glyph it holds.
 */
const meta = {
  title: 'Controls/IconButton',
  component: IconButton,
  args: {
    icon: DotsThreeVertical,
    variant: 'outlined',
    'aria-label': 'More actions',
    loading: false,
    disabled: false,
  },
  argTypes: {
    icon: iconArgType,
    variant: {
      control: 'inline-radio',
      options: ['outlined', 'text', 'destructiveOutlined', 'destructiveText'],
    },
    'aria-label': { control: 'text' },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Pick any glyph in the Phosphor library and switch between the two variants.
 * There is no label control — an icon button has no label, which is the whole
 * reason it is a separate component.
 */
export const Playground: Story = {};

/** The bordered square — the dashboard's Share, Export, Edit and Delete. */
export const Outlined: Story = { args: { variant: 'outlined', icon: ShareNetwork, 'aria-label': 'Share' } };

/**
 * The borderless one, for a white surface: the rail, the top bar, a row's own
 * actions. It takes a surface on hover rather than only a colour — 16px of
 * glyph is too little ink for a colour change on its own to register.
 */
export const Text: Story = { args: { variant: 'text', icon: DotsThreeVertical, 'aria-label': 'More actions' } };

/**
 * The bordered square in red. Border and glyph are both red and move
 * together, the way the neutral outlined button's border and label do.
 */
export const DestructiveOutlined: Story = {
  args: { variant: 'destructiveOutlined', icon: Trash, 'aria-label': 'Delete dashboard' },
};

/**
 * The borderless one in red — a destructive action in a row or a card corner.
 * Its hover surface is red-50 rather than the neutral slate: each shape takes
 * the tint of its own family.
 */
export const DestructiveText: Story = {
  args: { variant: 'destructiveText', icon: Trash, 'aria-label': 'Delete' },
};

/**
 * A paid action. `mark` places the crown in the corner, inside the button, so
 * a click on the crown is a click on the control it marks.
 */
export const WithMark: Story = {
  args: { icon: ShareNetwork, 'aria-label': 'Share', mark: <PaidCornerMark /> },
  argTypes: { mark: { control: false } },
};

/**
 * How they read side by side. The bordered pair belong to a row of controls —
 * the dashboard's own Share, Edit, Delete. The borderless pair belong to a row
 * that has no borders of its own, a table row's actions, where a bordered
 * square would be the only box on the line.
 *
 * Each row carries its own destructive one, so the red sits next to the
 * neutral it has to be told apart from.
 */
export const InARow: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="inline-flex flex-col items-start gap-6">
      <div className="flex flex-col gap-2">
        <div className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
          Bordered — outlined + destructiveOutlined
        </div>
        <div className="flex items-center gap-2">
          <IconButton icon={ShareNetwork} aria-label="Share dashboard" />
          <IconButton icon={PencilSimple} aria-label="Edit dashboard" />
          <IconButton
            icon={Trash}
            variant="destructiveOutlined"
            aria-label="Delete dashboard"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
          Borderless — text + destructiveText
        </div>
        <div className="flex items-center gap-2">
          <IconButton icon={PencilSimple} variant="text" aria-label="Edit role" />
          <IconButton icon={DotsThreeVertical} variant="text" aria-label="More actions" />
          <IconButton icon={Trash} variant="destructiveText" aria-label="Delete role" />
        </div>
      </div>
    </div>
  ),
};

/**
 * Both variants against every state — a specimen sheet, not a demo, built the
 * same way the Button's is: nothing responds to the cursor, each cell pins the
 * properties that state moves, and the values come from the same custom
 * properties the live button reads.
 */
export const EveryState: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => {
    const VARIANTS = ['outlined', 'text', 'destructiveOutlined', 'destructiveText'] as const;
    const STATES = ['Default', 'Hover', 'Press', 'Focus', 'Disabled', 'Loading'] as const;

    type Variant = (typeof VARIANTS)[number];
    type State = (typeof STATES)[number];

    const PINNED: Record<Variant, Partial<Record<State, React.CSSProperties>>> = {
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
        Hover: {
          background: 'var(--ant-button-text-hover-bg)',
          color: 'var(--ant-button-text-text-hover-color)',
        },
        Press: {
          background: 'var(--ant-button-text-hover-bg)',
          color: 'var(--ant-button-text-text-active-color)',
        },
      },
      // The bordered destructive moves its border exactly as the neutral
      // outlined one does, and its glyph down the error scale (D61): the
      // border is the shape the row shares, the glyph is what this one does.
      destructiveOutlined: {
        Hover: {
          borderColor: 'var(--ant-button-default-hover-border-color)',
          color: 'var(--ant-color-error-hover)',
        },
        Press: {
          borderColor: 'var(--ant-button-default-active-border-color)',
          color: 'var(--ant-color-error-active)',
        },
      },
      destructiveText: {
        Hover: {
          background: 'var(--ant-color-error-bg)',
          color: 'var(--ant-color-error-hover)',
        },
        Press: {
          background: 'var(--ant-color-error-bg)',
          color: 'var(--ant-color-error-active)',
        },
      },
    };

    const inert: React.CSSProperties = { pointerEvents: 'none' };

    return (
      <div
        className="inline-grid items-center gap-x-6 gap-y-4"
        style={{ gridTemplateColumns: `150px repeat(${STATES.length}, max-content)` }}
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

        {VARIANTS.map(variant => (
          <React.Fragment key={variant}>
            <div className="text-[14px] text-[color:var(--text-primary)]">{variant}</div>
            {STATES.map(state => (
              <IconButton
                key={state}
                variant={variant}
                icon={variant.startsWith('destructive') ? Trash : ShareNetwork}
                aria-label={variant.startsWith('destructive') ? 'Delete' : 'Share'}
                disabled={state === 'Disabled'}
                loading={state === 'Loading'}
                tabIndex={-1}
                aria-hidden
                style={{
                  ...inert,
                  ...(PINNED[variant][state] ?? {}),
                  ...(state === 'Focus'
                    ? {
                        outline: '2px solid var(--ant-color-primary-border)',
                        outlineOffset: '1px',
                      }
                    : {}),
                }}
              />
            ))}
          </React.Fragment>
        ))}
      </div>
    );
  },
};
