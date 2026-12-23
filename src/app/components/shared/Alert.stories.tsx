import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert } from './Alert';
import { Button } from './Button';

const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { tone: 'info', children: 'These are your test credentials.' },
  argTypes: { tone: { control: 'select', options: ['success', 'info', 'warning', 'error'] } },
};

/** Four tones, each on its panel fill with its own border and glyph. */
export const Tones: Story = {
  args: { children: '' },
  render: () => (
    <div className="flex flex-col gap-3">
      <Alert tone="info">These are your test credentials — swap them before going live.</Alert>
      <Alert tone="success">Your production access request has been approved.</Alert>
      <Alert tone="warning">Usage data is reported with a one-day delay (T+1).</Alert>
      <Alert tone="error">Three rows could not be processed. Download the file to see which.</Alert>
    </div>
  ),
};

/** A second line, for an alert that needs more than a sentence. */
export const WithDescription: Story = {
  args: {
    tone: 'warning',
    children: 'Your trial ends on 4 January',
    description: 'Share and Export stop working on that date. Everything you have saved stays.',
  },
};

/** Dismissible, and with something to do about it. */
export const WithActions: Story = {
  args: { children: '' },
  render: () => (
    <div className="flex flex-col gap-3">
      <Alert tone="info" onClose={() => {}}>
        These are your test credentials.
      </Alert>
      <Alert tone="warning" action={<Button variant="outlined">Request access</Button>}>
        You are on the test environment.
      </Alert>
    </div>
  ),
};

/** The strip under the top bar while the tenant is looking at test data. */
export const Banner: Story = {
  args: { children: '' },
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Alert banner tone="warning" onClose={() => {}} className="px-6 py-2.5">
      You are viewing test data
    </Alert>
  ),
};
