import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

/**
 * Storybook reads the project's own vite.config.ts, so Tailwind, the aliases
 * and the React plugin are whatever the app uses. Nothing about the build is
 * restated here.
 */
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  // The .mdx glob comes first so a component's Docs page is the first entry
  // under it in the sidebar, the way you read it: what this is, then the
  // Playground, then the individual stories.
  stories: ['../src/**/*.mdx', '../src/**/*.stories.tsx'],

  addons: [
    {
      name: '@storybook/addon-docs',
      // MDX ships without tables: the plain Markdown spec has none, and GFM
      // is the extension that adds them. Every documentation page here leans
      // on one, and without this the pipes render as pipes.
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: { remarkPlugins: [remarkGfm] },
        },
      },
    },
  ],

  // The rail's own logic: the things a screen is built from first, the things
  // that stand for state after them. In Storybook 11 this lives here, not in
  // preview's `options.storySort` — that is where every older example puts it,
  // and there it is read by nothing and fails silently.
  storySorts: [
    {
      order: [
        // The theme first, and inside it the order the pages are read in:
        // Colours before anything that uses a colour (D87).
        'Foundations',
        ['Colours', 'Typography', 'Icons', 'Spacing', 'Radius', 'Shadows and effects'],
        'Controls', 'Navigation', 'Surfaces', 'Status', 'Commercial', 'Overlays',
        'Feedback', 'Loading',
      ],
    },
  ],
};

export default config;
