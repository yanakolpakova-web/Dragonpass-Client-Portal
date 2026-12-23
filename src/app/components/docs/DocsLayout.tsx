import { useState } from 'react';
import { ArrowLeft, Package, Key, ToggleLeft, SquaresFour, Tag } from '@phosphor-icons/react';
import type { FlowTab } from './types';
import { FlowViewer } from './FlowViewer';
import { CONTROL_BASE } from '../shared/fieldStyles';
import { benefitsFrames } from './flows/BenefitsFlow';
import { apiKeysFrames } from './flows/ApiKeysFlow';
import { environmentFrames } from './flows/EnvironmentFlow';
import { dashboardFrames } from './flows/DashboardFlow';
import { paidMarksFrames } from './flows/PaidMarksFlow';

export const docTabs: FlowTab[] = [
  { id: 'benefits', label: 'Benefits', icon: Package, frames: benefitsFrames },
  { id: 'api-keys', label: 'API Keys', icon: Key, frames: apiKeysFrames },
  { id: 'environment', label: 'Environment', icon: ToggleLeft, frames: environmentFrames },
  { id: 'dashboard', label: 'Dashboard Builder', icon: SquaresFour, frames: dashboardFrames },
  { id: 'paid-marks', label: 'Paid & Free', icon: Tag, frames: paidMarksFrames },
];

export function DocsLayout({ onBack }: { onBack: () => void }) {
  const [activeTabId, setActiveTabId] = useState('benefits');
  const activeTab = docTabs.find(t => t.id === activeTabId) ?? docTabs[0];

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[color:var(--surface-page)]">
      {/* Header */}
      <div className="shrink-0 bg-white border-b border-[color:var(--border-default)]">
        <div className="px-6 py-4 flex items-center gap-4">
          <button
            onClick={onBack}
            className={`${CONTROL_BASE} cursor-pointer w-8 h-8 flex items-center justify-center rounded-lg`}
          >
            <ArrowLeft size={14} className="text-[color:var(--text-primary)]" />
          </button>
          <div>
            <h1 className="font-bold text-[20px] text-[color:var(--text-primary)]">
              Dragonpass — Design Handoff
            </h1>
            <p className="text-[12px] text-[color:var(--text-tertiary)]">
              Flow documentation · Component states · Visual reference
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 flex gap-0">
          {docTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`cursor-pointer flex items-center gap-1.5 px-4 py-2.5 border-b-2 transition-colors text-[14px] ${
                  isActive
                    ? 'border-[#0a2333] text-[color:var(--text-primary)] font-semibold'
                    : 'border-transparent text-[color:var(--text-tertiary)] hover:text-[color:var(--text-primary)]'
                }`}
              >
                <Icon size={14} />
                {tab.label}
                <span className={`ml-1 text-[10px] tabular-nums ${isActive ? 'text-[#0a2333]/50' : 'text-[color:var(--text-disabled)]'}`}>
                  {tab.frames.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <FlowViewer frames={activeTab.frames} />
    </div>
  );
}
