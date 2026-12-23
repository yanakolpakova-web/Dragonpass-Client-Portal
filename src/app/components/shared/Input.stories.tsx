import React, { useState, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Envelope } from '@phosphor-icons/react';
import { Input } from './Input';

/**
 * A text field, with its label and its helper line. It is a wrapper for the
 * same reason `Modal` and `Drawer` are: so the product names one thing and
 * gets the same field everywhere, instead of a dozen files each importing
 * Ant's directly (D67).
 *
 * Nothing about the look lives in the wrapper. The border, its hover, the
 * focus ring and the disabled fill come from the Input section of the theme —
 * which is why a field and the outline button beside it move together.
 */
const meta = {
  title: 'Controls/Input',
  component: Input,
  args: {
    value: '',
    onChange: () => {},
    label: 'Work email',
    placeholder: 'name@company.com',
    type: 'text',
    layout: 'vertical',
    helper: '',
    status: 'neutral',
    disabled: false,
    size: 'middle',
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['text', 'email', 'tel', 'number', 'date', 'password'] },
    layout: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    status: { control: 'inline-radio', options: ['neutral', 'success', 'error'] },
    size: { control: 'inline-radio', options: ['small', 'middle'] },
    prefix: {
      name: 'icon',
      control: 'boolean',
      mapping: { true: <Envelope size={14} />, false: undefined },
    },
    onChange: { control: false },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

function Controlled(args: React.ComponentProps<typeof Input>) {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return <Input {...args} value={value} onChange={setValue} />;
}

const Box = ({ children }: { children: React.ReactNode }) => (
  <div className="w-[280px]">{children}</div>
);

/** Type in it, switch the type, turn the helper on, give it an icon. */
export const Playground: Story = {
  render: args => <Box><Controlled {...args} /></Box>,
};

/** The ordinary one: a label, a field, nothing else. */
export const Text: Story = {
  tags: ['!dev'],
  parameters: { controls: { disable: true } },
  render: () => <Box><Controlled value="" onChange={() => {}} label="Benefit name" placeholder="Lounge access" /></Box>,
};

/**
 * **Vertical** is the dialog shape — the label sits over the field and the
 * whole thing is one column. **Horizontal** puts the label in a fixed 160px
 * column on the left, which is how a settings page reads as a list of named
 * values rather than a form to fill in.
 *
 * The helper line belongs to the control, so in the horizontal layout it sits
 * under the field, not under the label.
 */
export const Layouts: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-[460px] flex-col gap-8">
      <Controlled value="" onChange={() => {}} label="Work email" placeholder="name@company.com" helper="We only use this for alerts" />
      <Controlled value="" onChange={() => {}} label="Work email" layout="horizontal" placeholder="name@company.com" helper="We only use this for alerts" />
    </div>
  ),
};

/**
 * Three helper lines, each with its own glyph: **info** for a hint that is
 * always there, a **tick** for a field that came back right, an
 * **exclamation** for one that did not.
 *
 * Only `error` touches the field itself — the border goes red because the form
 * cannot go on. `success` colours the line and nothing else: a green outline
 * on a field that is simply correct is noise, and it would leave a finished
 * form covered in green boxes.
 */
export const Helper: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-[280px] flex-col gap-6">
      <Controlled value="" onChange={() => {}} label="Work email" placeholder="name@company.com" helper="We only use this for alerts" />
      <Controlled value="ops@dragonpass.com" onChange={() => {}} label="Work email" helper="Address confirmed" status="success" />
      <Controlled value="not-an-address" onChange={() => {}} label="Work email" helper="Not a valid email address" status="error" />
    </div>
  ),
};

/**
 * A glyph before the text, 14px like every inline icon, in the field's own
 * grey. It names what the field is for at a glance; it is not a button and
 * nothing happens when it is clicked.
 */
export const WithIcon: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Box>
      <Controlled value="" onChange={() => {}} label="Work email" prefix={<Envelope size={14} />} placeholder="name@company.com" />
    </Box>
  ),
};

/**
 * `type="password"` gets Ant's eye in the corner, which shows what was typed
 * while it is held. Nothing else may sit in that corner, so a password field
 * takes no `suffix`.
 */
export const Password: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Box>
      <Controlled value="correct-horse" onChange={() => {}} type="password" label="Password" helper="At least 12 characters" />
    </Box>
  ),
};

/**
 * `number` exists so the browser helps — a numeric keypad on a phone. Anything
 * more specialised than these five belongs in its own component: a day is a
 * `DatePicker`.
 */
export const Types: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-[280px] flex-col gap-4">
      <Controlled value="" onChange={() => {}} type="text" placeholder="Benefit name" />
      <Controlled value="" onChange={() => {}} type="email" placeholder="name@company.com" />
      <Controlled value="" onChange={() => {}} type="tel" placeholder="+44 20 7946 0000" />
      <Controlled value="" onChange={() => {}} type="number" min={0} placeholder="0" />
      <Controlled value="correct-horse" onChange={() => {}} type="password" />
    </div>
  ),
};

/** 28px, for a field inside a table row or a dense panel. */
export const Small: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[180px]">
      <Controlled value="" onChange={() => {}} size="small" placeholder="Quantity" />
    </div>
  ),
};

/**
 * Every state as a specimen sheet, not a demo. Nothing responds to the cursor:
 * each cell pins the properties that state moves, read from the same custom
 * properties the live field uses.
 */
export const EveryState: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => {
    // An errored field does not move to navy under the cursor — it stays on
    // the error scale — so each state carries the colour for both rows rather
    // than one pin that would make the error row lie.
    const STATES = [
      { name: 'Default', cls: '', errorCls: '', disabled: false },
      {
        name: 'Hover',
        cls: 'border-[color:var(--ant-input-hover-border-color)]',
        errorCls: 'border-[color:var(--ant-color-error-border-hover)]',
        disabled: false,
      },
      {
        name: 'Focus',
        cls: 'border-[color:var(--ant-input-active-border-color)] ring-2 ring-[color:var(--effect-focus-ring)]',
        errorCls: 'border-[color:var(--ant-color-error)] ring-2 ring-[color:var(--effect-focus-ring)]',
        disabled: false,
      },
      { name: 'Disabled', cls: '', errorCls: '', disabled: true },
    ];
    const ROWS = [
      { name: 'empty', value: '', error: false },
      { name: 'filled', value: 'Heathrow lounge', error: false },
      { name: 'error', value: 'not-an-address', error: true },
    ];

    return (
      <div
        className="inline-grid items-center gap-x-6 gap-y-4"
        style={{ gridTemplateColumns: `72px repeat(${STATES.length}, max-content)` }}
      >
        <div />
        {STATES.map(st => (
          <div key={st.name} className="text-[12px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
            {st.name}
          </div>
        ))}
        {ROWS.map(row => (
          <React.Fragment key={row.name}>
            <div className="text-[14px] text-[color:var(--text-primary)]">{row.name}</div>
            {STATES.map(st => (
              <div key={st.name} className="pointer-events-none w-[190px]">
                <Input
                  value={row.value}
                  onChange={() => {}}
                  status={row.error ? 'error' : 'neutral'}
                  disabled={st.disabled}
                  placeholder="Benefit name"
                  className={row.error ? st.errorCls : st.cls}
                />
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    );
  },
};
