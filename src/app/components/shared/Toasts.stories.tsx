import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { toast, ToastHolder, type ToastTone } from './Toasts';

/**
 * A sentence the product says back after you did something — saved, failed,
 * copied. It goes away on its own after three seconds.
 *
 * It is a call rather than an element, `toast.success('…')`, so these stories
 * raise one with a button, the way a screen does.
 */
interface ToastArgs {
  tone: ToastTone;
  message: string;
  description?: string;
}

const meta = {
  title: 'Feedback/Toast',
  parameters: { layout: 'centered', docs: { story: { inline: false, height: '220px' } } },
  args: { tone: 'success', message: 'Dashboard saved', description: '' },
  argTypes: { tone: { control: 'select', options: ['success', 'error', 'info'] } },
  decorators: [Story => <><ToastHolder /><Story /></>],
  render: ({ tone, message, description }) => (
    <Button variant="outlined" onClick={() => toast[tone](message, { description: description || undefined })}>
      Show the toast
    </Button>
  ),
} satisfies Meta<ToastArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The three tones. There is no warning toast: a warning waits to be read. */
export const Tones: Story = {
  render: () => (
    <div className="flex gap-3">
      <Button variant="outlined" onClick={() => toast.success('Dashboard saved')}>Success</Button>
      <Button variant="outlined" onClick={() => toast.error('Could not reach the server')}>Error</Button>
      <Button variant="outlined" onClick={() => toast.info('Export queued — we will email you')}>Info</Button>
    </div>
  ),
};

/** A second line, for what the first one is about. */
export const WithDescription: Story = {
  args: { message: 'Invitation resent', description: 'maria.lopez@example.com' },
};
