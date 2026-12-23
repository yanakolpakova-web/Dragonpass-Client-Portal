import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, TONES, type BadgeTone } from './Badge';

/**
 * A badge names the state of a record, and there are five tones — no more.
 * Every pair is <scale>-100 behind <scale>-800, so a new state has nowhere to
 * drift to, and every label is upper case, done in the component rather than
 * at the call sites so the same state cannot read ACTIVE on one page and
 * Active on another.
 */
const meta = {
  title: 'Status/Badge',
  component: Badge,
  args: { tone: 'success', children: 'Confirmed' },
  argTypes: {
    tone: { control: 'inline-radio', options: Object.keys(TONES) },
    children: { control: 'text', name: 'label' },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Switch the tone, type a different label. */
export const Playground: Story = {};

export const Success: Story = { args: { tone: 'success', children: 'Confirmed' } };
export const Warning: Story = { args: { tone: 'warning', children: 'Pending' } };
export const Info: Story = { args: { tone: 'info', children: 'Unlimited' } };
export const Neutral: Story = { args: { tone: 'neutral', children: 'Inactive' } };
export const Error: Story = { args: { tone: 'error', children: 'Cancelled' } };

/** The whole vocabulary, with the states each tone is for. */
export const EveryTone: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const examples: Record<BadgeTone, string[]> = {
      success: ['Active', 'Confirmed', 'Completed', 'Live'],
      warning: ['Pending', 'Low', 'Requested'],
      info: ['Unlimited'],
      neutral: ['Inactive', 'Available', 'Default'],
      error: ['Cancelled', 'Exhausted'],
    };
    return (
      <div className="flex flex-col gap-3">
        {(Object.keys(examples) as BadgeTone[]).map(tone => (
          <div key={tone} className="flex items-center gap-2">
            <span className="w-20 text-[12px] text-[color:var(--text-tertiary)]">{tone}</span>
            {examples[tone].map(label => (
              <Badge key={label} tone={tone}>{label}</Badge>
            ))}
          </div>
        ))}
      </div>
    );
  },
};
