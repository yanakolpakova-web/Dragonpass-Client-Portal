import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconNav } from './IconNav';

/**
 * The rail — the second level of navigation, below the top bar. It holds the
 * product's sections, the ones with sub-pages opening in place, and the
 * account block pinned to the bottom.
 */
const meta = {
  title: 'Navigation/Rail',
  component: IconNav,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof IconNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The rail needs a height to pin its account block against. */
function Frame({ view }: { view: string }) {
  const [activeView, setActiveView] = useState(view);
  return (
    <div className="flex h-[640px] bg-[color:var(--surface-page)]">
      <IconNav activeView={activeView} onNavigate={setActiveView} />
      <div className="flex-1" />
    </div>
  );
}

/**
 * Click through it: an item with sub-pages opens its group, and the collapse
 * toggle on the rail's right edge switches to the icon-only rail.
 */
export const Playground: Story = {
  render: () => <Frame view="orders" />,
};

/**
 * A sub-page selected. Arriving at one from elsewhere — a card, a link, a
 * toast — opens its group, so the rail always agrees with the page on screen.
 */
export const InsideAGroup: Story = {
  render: () => <Frame view="settings:team" />,
};
