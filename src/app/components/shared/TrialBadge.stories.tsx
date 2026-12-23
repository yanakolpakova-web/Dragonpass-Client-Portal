import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrialBadge } from './TrialBadge';

const meta = {
  title: 'Commercial/TrialBadge',
  component: TrialBadge,
} satisfies Meta<typeof TrialBadge>;

export default meta;
type Story = StoryObj<typeof TrialBadge>;

/** Drag the days down and watch the wording and the colour change. */
export const Playground: Story = {
  args: { daysLeft: 12 },
  argTypes: { daysLeft: { control: { type: 'range', min: 0, max: 30, step: 1 } } },
};

/** Every stage of a trial, in the order a tenant meets them. */
export const EveryStage: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-start gap-3">
      {[12, 2, 1, 0].map(days => (
        <div key={days} className="flex items-center gap-3">
          <span className="w-24 text-[12px] text-[color:var(--text-tertiary)]">
            {days === 0 ? 'last day' : `${days} day${days === 1 ? '' : 's'} left`}
          </span>
          <TrialBadge daysLeft={days} />
        </div>
      ))}
    </div>
  ),
};

export const PlentyOfTime: Story = {
  tags: ['!dev'], args: { daysLeft: 12 } };
export const LastDays: Story = {
  tags: ['!dev'], args: { daysLeft: 2 } };
export const EndsTomorrow: Story = {
  tags: ['!dev'], args: { daysLeft: 1 } };
export const EndsToday: Story = {
  tags: ['!dev'], args: { daysLeft: 0 } };
