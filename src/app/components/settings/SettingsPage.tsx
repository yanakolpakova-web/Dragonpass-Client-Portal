import { useEffect } from 'react';
import { PageShell } from '../shared/PageShell';
import { SettingsChannelsTab } from './tabs/SettingsChannelsTab';
import { SettingsModulesTab } from './tabs/SettingsModulesTab';
import { SettingsTeamTab } from './tabs/SettingsTeamTab';
import { SettingsRolesTab } from './tabs/SettingsRolesTab';
import { TeamProvider } from './TeamContext';
import { DevelopersTab } from './tabs/DevelopersTab';
import { SettingsGeneralTab } from './tabs/SettingsGeneralTab';
import { SettingsPlanTab } from './tabs/SettingsPlanTab';
import { SettingsExportsTab } from './tabs/SettingsExportsTab';
import { SETTINGS_SECTION_IDS } from './settingsSections';

interface SettingsPageProps {
  activeView: string;
  onNavigate: (id: string) => void;
}

export function SettingsPage({ activeView, onNavigate }: SettingsPageProps) {
  // The rail carries the sections now, so the view id is the only source of
  // truth for which one is open. A bare 'settings' lands on the first.
  const sub = activeView.split(':')[1];
  const activeTab = SETTINGS_SECTION_IDS.includes(sub) ? sub : 'general';

  // Mark onboarding step 1 complete when Developers is viewed
  useEffect(() => {
    if (activeTab === 'developers') {
      try {
        const steps = JSON.parse(localStorage.getItem('dp_checklist_steps') || '[]') as string[];
        if (!steps.includes('review-keys')) {
          steps.push('review-keys');
          localStorage.setItem('dp_checklist_steps', JSON.stringify(steps));
        }
      } catch { /* ignore */ }
    }
  }, [activeTab]);

  // Mark onboarding step 3 complete when Product Modules is viewed
  useEffect(() => {
    if (activeTab === 'modules') {
      try {
        const steps = JSON.parse(localStorage.getItem('dp_checklist_steps') || '[]') as string[];
        if (!steps.includes('browse-catalog')) {
          steps.push('browse-catalog');
          localStorage.setItem('dp_checklist_steps', JSON.stringify(steps));
        }
      } catch { /* ignore */ }
    }
  }, [activeTab]);

  return (
    <PageShell activeView={activeView} onNavigate={onNavigate}>
      <TeamProvider>
        <div className="flex-1 overflow-auto px-6">
          {activeTab === 'general' && <SettingsGeneralTab />}
          {activeTab === 'plan' && <SettingsPlanTab />}
          {activeTab === 'team' && <SettingsTeamTab />}
          {activeTab === 'roles' && <SettingsRolesTab />}
          {activeTab === 'channels' && <SettingsChannelsTab />}
          {activeTab === 'modules' && <SettingsModulesTab />}
          {activeTab === 'developers' && <DevelopersTab />}
          {activeTab === 'exports' && <SettingsExportsTab />}
        </div>
      </TeamProvider>
    </PageShell>
  );
}
