import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { OtpInput } from './OtpInput';

/**
 * A one-time code, one box per character (D68). Paste fills every box at once.
 *
 * It is not a password: a code is read off another screen and typed once, so
 * there is nothing to hide and no eye.
 */
const meta = {
  title: 'Controls/OtpInput',
  component: OtpInput,
  args: {
    value: '',
    onChange: () => {},
    label: 'Verification code',
    length: 6,
    layout: 'vertical',
    helper: '',
    status: 'neutral',
    disabled: false,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    status: { control: 'inline-radio', options: ['neutral', 'success', 'error'] },
    length: { control: { type: 'range', min: 4, max: 8, step: 1 } },
    onChange: { control: false },
    onComplete: { control: false },
  },
} satisfies Meta<typeof OtpInput>;

export default meta;
type Story = StoryObj<typeof meta>;

function Controlled(args: React.ComponentProps<typeof OtpInput>) {
  const [value, setValue] = useState(args.value);
  return <OtpInput {...args} value={value} onChange={setValue} />;
}

export const Playground: Story = {
  render: args => <Controlled {...args} />,
};

/** Six boxes, the length of the code the product sends. */
export const Default: Story = {
  tags: ['!dev'],
  parameters: { controls: { disable: true } },
  render: () => <Controlled value="" onChange={() => {}} label="Verification code" helper="Sent to the address on the account" />,
};

/** Filled, and the two answers it can come back with. */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-6">
      <OtpInput value="" onChange={() => {}} label="Empty" />
      <OtpInput value="418290" onChange={() => {}} label="Filled" />
      <OtpInput value="418290" onChange={() => {}} label="Checked" helper="Code accepted" status="success" />
      <OtpInput value="000000" onChange={() => {}} label="Wrong" helper="That code has expired" status="error" />
      <OtpInput value="4182" onChange={() => {}} label="Disabled" disabled />
    </div>
  ),
};
