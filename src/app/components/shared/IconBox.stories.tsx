import type { Meta, StoryObj } from '@storybook/react-vite';
import { AirplaneTilt, Buildings, Car, ShieldCheck, SimCard } from '@phosphor-icons/react';
import { IconBox } from './IconBox';
import { iconArgType } from './phosphorCatalog';

const meta = {
  title: 'Surfaces/IconBox',
  component: IconBox,
  args: { icon: AirplaneTilt, disabled: false },
  argTypes: { icon: iconArgType, className: { control: false } },
} satisfies Meta<typeof IconBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** One tile, whatever it holds. */
export const Glyphs: Story = {
  render: () => (
    <div className="flex gap-3">
      {[AirplaneTilt, Buildings, Car, SimCard, ShieldCheck].map((icon, i) => <IconBox key={i} icon={icon} />)}
    </div>
  ),
};

/** The product is on, and the product is switched off. */
export const States: Story = {
  render: () => (
    <div className="flex gap-6">
      {[false, true].map(disabled => (
        <div key={String(disabled)} className="flex flex-col items-center gap-2">
          <IconBox icon={AirplaneTilt} disabled={disabled} />
          <span className="text-[12px] text-[color:var(--text-tertiary)]">{disabled ? 'Disabled' : 'Default'}</span>
        </div>
      ))}
    </div>
  ),
};

/** Where it lives: at the head of a row or a card, naming the thing. */
export const BesideAName: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <IconBox icon={AirplaneTilt} />
      <div>
        <div className="text-[14px] font-semibold text-[color:var(--text-primary)]">Airport Lounge</div>
        <div className="text-[12px] text-[color:var(--text-tertiary)]">Travel</div>
      </div>
    </div>
  ),
};
