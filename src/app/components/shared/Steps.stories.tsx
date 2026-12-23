import type { Meta, StoryObj } from '@storybook/react-vite';
import { Steps } from './Steps';

/**
 * Where a record is in a sequence it moves through **on its own** — a batch
 * being processed, a job in a queue. Not a form the user is filling in: there
 * is nothing here to click, and no step to go back to.
 *
 * Built on Ant's `Steps`, which owns the layout — the rail between two
 * markers, the wrapping of a long title, and a title that stays centred
 * against its marker however many lines it runs to. What is ours is the
 * marker and the four states.
 *
 * Each step carries **its own** state rather than the strip carrying one
 * "current" index, because a run can stop part-way: the step it stopped on is
 * `failed` and everything after it is still `pending`.
 *
 * At least two steps, no upper bound, and prefer three or more.
 */
const meta = {
  title: 'Status/Steps',
  component: Steps,
  // A width, because the strip only reads as one with room to stretch in:
  // with none, Ant shrink-wraps every step to its title and the rails between
  // them collapse to nothing. The drawer this lives in is 920px.
  decorators: [Story => <div className="w-full max-w-[800px]"><Story /></div>],
} satisfies Meta<typeof Steps>;

export default meta;
type Story = StoryObj<typeof meta>;

// Every story spells its items out rather than sharing a constant: Storybook
// builds each snippet from the story's own source, and a reference to
// something declared outside it comes out as an "Incomplete code snippet"
// that a reader cannot copy and run.

/** Set each step's state, turn the descriptions on, and see the strip react. */
export const Playground: Story = {
  args: {
    direction: 'horizontal',
    descriptions: false,
    items: [
      { title: 'Upload received', state: 'done' },
      { title: 'Validating users', state: 'done' },
      { title: 'Generating activation info', state: 'active' },
      { title: 'Triggering emails', state: 'pending' },
    ],
  },
};

/**
 * The four states side by side, which is the whole vocabulary. A step with
 * nothing to report carries its number rather than an empty disc.
 */
export const States: Story = {
  tags: ['!dev'],
  args: {
    items: [
      { title: 'Done', state: 'done' },
      { title: 'Running', state: 'active' },
      { title: 'Stopped', state: 'failed' },
      { title: 'Not reached', state: 'pending' },
    ],
  },
};

/** A run still going: everything before the spinner is green, everything after is grey. */
export const InProgress: Story = {
  tags: ['!dev'],
  args: {
    items: [
      { title: 'Upload received', state: 'done' },
      { title: 'Validating users', state: 'active' },
      { title: 'Generating activation info', state: 'pending' },
      { title: 'Triggering emails', state: 'pending' },
    ],
  },
};

/** A run that finished: every step green, and nothing left to wait for. */
export const Finished: Story = {
  tags: ['!dev'],
  args: {
    items: [
      { title: 'Upload received', state: 'done' },
      { title: 'Validating users', state: 'done' },
      { title: 'Generating activation info', state: 'done' },
      { title: 'Triggering emails', state: 'done' },
    ],
  },
};

/**
 * A run that stopped. The step it stopped on is red; the ones after it never
 * happened and stay grey rather than turning red with it — they are not
 * failures, they are absences.
 */
export const Stopped: Story = {
  tags: ['!dev'],
  args: {
    items: [
      { title: 'Upload received', state: 'done' },
      { title: 'Validating users', state: 'failed' },
      { title: 'Generating activation info', state: 'pending' },
      { title: 'Triggering emails', state: 'pending' },
    ],
  },
};

/**
 * Descriptions on. The line under each title carries whatever the step has to
 * add — a count, a time, why it stopped. Off by default.
 */
export const WithDescriptions: Story = {
  tags: ['!dev'],
  args: {
    descriptions: true,
    items: [
      { title: 'Upload received', state: 'done', description: '48,210 rows · 11:42' },
      { title: 'Validating users', state: 'done', description: '47,980 valid · 230 failed' },
      { title: 'Generating activation info', state: 'active', description: 'About 2 minutes left' },
      { title: 'Triggering emails', state: 'pending', description: 'Sends once generation finishes' },
    ],
  },
};

/**
 * The same items with `descriptions` off, which is the default: the data is
 * still on each item, only not drawn. Turning them on is a switch, not a
 * rewrite.
 */
export const DescriptionsOff: Story = {
  tags: ['!dev'],
  args: {
    items: [
      { title: 'Upload received', state: 'done', description: '48,210 rows · 11:42' },
      { title: 'Validating users', state: 'done', description: '47,980 valid · 230 failed' },
      { title: 'Generating activation info', state: 'active', description: 'About 2 minutes left' },
      { title: 'Triggering emails', state: 'pending', description: 'Sends once generation finishes' },
    ],
  },
};

/** Two steps — the minimum. It works, and it says little a single line would not. */
export const TwoSteps: Story = {
  tags: ['!dev'],
  args: {
    items: [
      { title: 'Uploaded', state: 'done' },
      { title: 'Processing', state: 'active' },
    ],
  },
};

/** Seven. There is no upper bound; the rails give up the room. */
export const ManySteps: Story = {
  tags: ['!dev'],
  args: {
    items: [
      { title: 'Queued', state: 'done' },
      { title: 'Received', state: 'done' },
      { title: 'Validated', state: 'done' },
      { title: 'Generated', state: 'active' },
      { title: 'Sent', state: 'pending' },
      { title: 'Delivered', state: 'pending' },
      { title: 'Confirmed', state: 'pending' },
    ],
  },
};

/**
 * The title that prompted this component: `Generating activation info` wraps
 * onto two lines, and the marker stays centred against the whole title rather
 * than against its first line (Yana, 18 Dec).
 */
export const WrappingTitle: Story = {
  tags: ['!dev'],
  decorators: [Story => <div className="w-full max-w-[420px]"><Story /></div>],
  args: {
    items: [
      { title: 'Upload received', state: 'done' },
      { title: 'Validating users', state: 'done' },
      { title: 'Generating activation info', state: 'done' },
      { title: 'Triggering emails', state: 'done' },
    ],
  },
};

/** Vertical, for a panel with room down the side rather than across the top. */
export const Vertical: Story = {
  tags: ['!dev'],
  args: {
    direction: 'vertical',
    descriptions: true,
    items: [
      { title: 'Upload received', state: 'done', description: '48,210 rows · 11:42' },
      { title: 'Validating users', state: 'done', description: '47,980 valid · 230 failed' },
      { title: 'Generating activation info', state: 'active', description: 'About 2 minutes left' },
      { title: 'Triggering emails', state: 'pending', description: 'Sends once generation finishes' },
    ],
  },
};
