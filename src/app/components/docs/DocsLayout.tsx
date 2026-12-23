import { useState } from 'react';
import { ArrowLeft, Package, Key, ToggleLeft, SquaresFour, Tag } from '@phosphor-icons/react';
import type { FlowTab } from './types';
import { FlowViewer } from './FlowViewer';
import { IconButton } from '../shared/IconButton';
import { Tabs } from '../shared/Tabs';
import { benefitsFrames } from './flows/BenefitsFlow';
import { apiKeysFrames } from './flows/ApiKeysFlow';
import { environmentFrames } from './flows/EnvironmentFlow';
import { dashboardFrames } from './flows/DashboardFlow';
import { paidMarksFrames } from './flows/PaidMarksFlow';

// The four hidden ones were drawn before the move to Ant Design and no longer
// show the product (D200). The prototype itself and Storybook cover them.
export const docTabs: FlowTab[] = [
  { id: 'benefits', label: 'Benefits', icon: Package, frames: benefitsFrames, hidden: true },
  { id: 'api-keys', label: 'API Keys', icon: Key, frames: apiKeysFrames, hidden: true },
  { id: 'environment', label: 'Environment', icon: ToggleLeft, frames: environmentFrames, hidden: true },
  { id: 'dashboard', label: 'Dashboard Builder', icon: SquaresFour, frames: dashboardFrames, hidden: true },
  { id: 'paid-marks', label: 'Paid & Free', icon: Tag, frames: paidMarksFrames },
];

const visibleTabs = docTabs.filter(t => !t.hidden);

export function DocsLayout({ onBack }: { onBack: () => void }) {
  const [activeTabId, setActiveTabId] = useState(visibleTabs[0].id);
  const activeTab = visibleTabs.find(t => t.id === activeTabId) ?? visibleTabs[0];

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[color:var(--surface-page)]">
      <div className="shrink-0 bg-[color:var(--surface-default)]">
        <div className="px-6 py-4 flex items-center gap-4">
          <IconButton icon={ArrowLeft} onClick={onBack} aria-label="Back to the prototype" title="Back to the prototype" />
          <div>
            <h1 className="font-bold text-[20px] text-[color:var(--text-primary)]">
              Dragonpass — Design Handoff
            </h1>
            <p className="text-[12px] text-[color:var(--text-tertiary)]">
              Flow documentation · Component states · Visual reference
            </p>
          </div>
        </div>
        <Tabs
          tabs={visibleTabs.map(t => ({ id: t.id, label: t.label }))}
          value={activeTab.id}
          onChange={setActiveTabId}
          className="px-6"
        />
      </div>

      <FlowViewer frames={activeTab.frames} />
    </div>
  );
}
