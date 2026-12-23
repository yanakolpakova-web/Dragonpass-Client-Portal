import type { Meta, StoryObj } from '@storybook/react-vite';
import { ShareNetwork } from '@phosphor-icons/react';
import { PaidMark, PaidCornerMark, PaidControl } from './PaidMark';
import { Button } from './Button';
import { IconButton } from './IconButton';

/**
 * The commercial mark, in one violet, everywhere. Violet is reserved for it:
 * every other hue in the badge vocabulary already names a record's state, so a
 * commercial mark borrowing one would read as a fact about the data.
 *
 * **There is no lock, in any state.** The crown is the tier's mark, not the
 * state's, so an expired tenant wears the same badge a never-entitled one
 * does, and the paywall's words carry the difference.
 */
const meta = {
  title: 'Commercial/PaidMark',
  component: PaidMark,
} satisfies Meta<typeof PaidMark>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Switch the tier. PRO carries the crown; ADD-ON is the word alone. */
export const Playground: Story = {
  args: { level: 'pro' },
  argTypes: { level: { control: 'inline-radio', options: ['pro', 'addon'] } },
};

/** Crown then the word, wherever there is room for a label. */
export const Pro: Story = { args: { level: 'pro' } };

/**
 * ADD-ON keeps the word alone — it is a separate tier, not a louder PRO, and a
 * second crown would make the two hard to tell apart at 10px.
 */
export const AddOn: Story = { args: { level: 'addon' } };

/**
 * The crown alone, in a 17px circle, for an icon-only control. It sits
 * *inside* the button, so the mark is part of what the click hits.
 */
export const CornerMark: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <IconButton icon={ShareNetwork} mark={<PaidCornerMark />} aria-label="Share" />
  ),
};

/**
 * `PaidControl` wraps a gated control and places the mark. There is
 * deliberately no `disabled` prop: a paid entry is annotated, never switched
 * off, and the click opens the paywall.
 */
export const GatedControl: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <PaidControl state="free">
      <Button variant="outlined">Export</Button>
    </PaidControl>
  ),
};
