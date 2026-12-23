import type { Preview } from '@storybook/react-vite';
import { AntProvider } from '../src/app/theme/AntProvider';

/**
 * The app's own stylesheet, imported exactly as `main.tsx` imports it. It
 * carries the `@layer` statement that fixes where Ant sits in the cascade, so
 * it must be the first thing here that mentions the `antd` layer — the same
 * rule the app follows, for the same reason.
 */
import '../src/styles/index.css';

const preview: Preview = {
  // Every story is wrapped in the app's provider rather than a copy of it, so
  // a story shows what a screen shows: if the theme changes, so does the
  // story, with nothing to keep in step by hand.
  decorators: [
    Story => (
      <AntProvider>
        <Story />
      </AntProvider>
    ),
  ],
  parameters: {
    layout: 'centered',
    controls: { expanded: true },
  },
};

export default preview;
