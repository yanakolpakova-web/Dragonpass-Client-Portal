import { useState } from 'react';
import { Dropdown } from 'antd';
import { IconButton } from './shared/IconButton';
import { Input } from './shared/Input';
import { Checkbox } from './shared/Checkbox';
import { MagnifyingGlass, Bell, CaretDown, Stack, Broadcast, Globe, Translate, DeviceMobile, Plugs, ChatCircle } from '@phosphor-icons/react';
import { Badge } from './shared/Badge';
import { useApp } from '../store';
import { CONTROL_OPEN } from './shared/fieldStyles';
import { DropdownButton } from './shared/DropdownButton';
import { Button } from './shared/Button';
import { cn } from './shared/cn';

import { useEnvironment } from '../contexts/EnvironmentContext';
import { useScope } from '../contexts/ScopeContext';
import { useTestScope } from '../contexts/TestScopeContext';
import { PROJECTS, CHANNELS, LANGUAGES } from '../data';
import { DragonpassLogo } from './brand/DragonpassLogo';

// During a usability test the scope selectors stay on screen — taking them
// away would change the header the participant is reading — but they do not
// open. Picking a project or a channel is not what the session is for.
function useMenuOpen() {
  const [open, setOpen] = useState(false);
  const { inTest } = useTestScope();
  return { open, toggle: () => setOpen(v => (inTest ? false : !v)), close: () => setOpen(false) };
}

// The scope pickers are the same outline button a filter uses, so every
// bordered control in the bar sits at one height.
const triggerClass = 'gap-2 text-[color:var(--text-primary)] whitespace-nowrap';

const projectLabel = (checked: boolean) =>
  checked ? 'text-[color:var(--text-primary)] font-medium' : 'text-[color:var(--text-tertiary)]';

function ProjectSelector() {
  const { open, toggle, close } = useMenuOpen();
  const { selectedProjectIds, allProjectsSelected, toggleProject, selectAllProjects } = useScope();

  const label = allProjectsSelected
    ? 'All projects'
    : selectedProjectIds.length === 1
      ? (PROJECTS.find(p => p.id === selectedProjectIds[0])?.name ?? '1 project')
      : `${selectedProjectIds.length} projects`;

  // The row is what takes the click, by mouse and keyboard alike, so the box
  // inside it only shows the answer.
  const row = (name: string, checked: boolean, indeterminate = false) => (
    <Checkbox
      checked={checked}
      indeterminate={indeterminate}
      onChange={() => {}}
      className="pointer-events-none"
      label={<span className={projectLabel(checked)}>{name}</span>}
    />
  );

  return (
    <Dropdown
      open={open}
      // Several projects may be ticked in one visit, so a row does not close it.
      onOpenChange={(next, info) => {
        if (info.source === 'trigger') (next ? toggle : close)();
      }}
      trigger={['click']}
      menu={{
        items: [
          // One project always stays selected, so not all means some.
          { key: 'all', label: row('All projects', allProjectsSelected, !allProjectsSelected) },
          { type: 'divider' },
          ...PROJECTS.map(p => ({ key: p.id, label: row(p.name, selectedProjectIds.includes(p.id)) })),
        ],
        onClick: ({ key }) => (key === 'all' ? selectAllProjects() : toggleProject(key)),
      }}
    >
      <Button variant="outlined" className={cn(triggerClass, open && CONTROL_OPEN)} title="Select projects">
        <Stack size={14} className="shrink-0" />
        <span className="font-medium max-w-[140px] truncate">{label}</span>
        <CaretDown size={14} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </Button>
    </Dropdown>
  );
}

// Channel types, with the icon each one is shown with.
const CHANNEL_ICONS: Record<string, typeof Broadcast> = {
  app: DeviceMobile,
  web: Globe,
  api: Plugs,
  chat: ChatCircle,
};

function ChannelIcon({ type, className }: { type?: string; className?: string }) {
  const Icon = CHANNEL_ICONS[type ?? ''] ?? Broadcast;
  return <Icon size={14} className={className} />;
}

function ChannelSelector() {
  const { open, toggle, close } = useMenuOpen();
  const { selectedChannelId, setChannel } = useScope();

  const selected = CHANNELS.find(c => c.id === selectedChannelId);

  return (
    <DropdownButton
      label="Channel"
      value={selectedChannelId}
      onChange={setChannel}
      clearable={false}
      title="Select channel"
      className={triggerClass}
      icon={<ChannelIcon type={selected?.type} className="shrink-0" />}
      open={open}
      onOpenChange={v => (v ? toggle() : close())}
      options={CHANNELS.map(c => ({
        value: c.id,
        label: c.name,
        menuLabel: (
          <span className="flex items-center gap-2">
            <ChannelIcon type={c.type} className="shrink-0" />
            <span className="flex-1 whitespace-nowrap">{c.name}</span>
            {c.isDefault && (
              <Badge tone="neutral">DEFAULT</Badge>
            )}
          </span>
        ),
      }))}
    />
  );
}

function LanguageSelector() {
  const { open, toggle, close } = useMenuOpen();
  const { selectedLanguageId, setLanguage } = useScope();

  return (
    <DropdownButton
      label="Language"
      value={selectedLanguageId}
      onChange={setLanguage}
      clearable={false}
      align="right"
      title="Change language"
      className={triggerClass}
      icon={<Translate size={14} className="shrink-0" />}
      open={open}
      onOpenChange={v => (v ? toggle() : close())}
      options={LANGUAGES.map(l => ({ value: l.id, label: l.name, trigger: l.code }))}
    />
  );
}

function EnvironmentToggle() {
  const { environment, setEnvironment } = useEnvironment();

  return (
    <div className="flex items-center h-[var(--control-height)] rounded-lg border border-[color:var(--border-default)]">
      <button
        onClick={() => setEnvironment('production')}
        className={`cursor-pointer h-full px-3 rounded-l-md font-normal text-[12px] transition-colors relative focus-visible:z-10 ${
          environment === 'production'
            ? 'bg-[color:var(--primary-default)] text-[color:var(--text-inverse)]'
            : 'bg-[color:var(--surface-default)] text-[color:var(--text-tertiary)] hover:bg-[color:var(--surface-hover)]'
        }`}
      >
        Production
      </button>
      <button
        onClick={() => setEnvironment('test')}
        className={`cursor-pointer h-full px-3 rounded-r-md font-normal text-[12px] transition-colors relative focus-visible:z-10 ${
          environment === 'test'
            ? 'bg-[color:var(--status-warning-bg-default)] text-[color:var(--status-warning-action-hover)] border-l border-[color:var(--border-default)]'
            : 'bg-[color:var(--surface-default)] text-[color:var(--text-tertiary)] hover:bg-[color:var(--surface-hover)] border-l border-[color:var(--border-default)]'
        }`}
      >
        Test
      </button>
    </div>
  );
}

// Off for now: there is no global search in the product, and a field that
// searches nothing is worse than no field (Yana, 18 Dec). The state and the
// action stay — SET_GLOBAL_SEARCH is still in the store — so this comes back
// by flipping the flag, the same way the Dashboards nav item waits in IconNav.
const GLOBAL_SEARCH = false;

export function TopBar() {
  const { state, dispatch } = useApp();
  // Taken off the header entirely for the test, not made inert: Test versus
  // Production is a second, louder thing to work out about the account, and a
  // participant reading it would be answering the wrong question.
  const { inTest } = useTestScope();

  return (
    <div className="bg-[color:var(--surface-default)] flex h-16 items-center justify-between px-6 py-3.5 border-b border-[color:var(--border-default)] shrink-0 z-20">
      {/* Left: Logo + Scope selectors */}
      {/* Not `flex-1`: that was there to stretch the search field, and with the
          field hidden it only ate the room the stats on the right need — on a
          narrow window they were pushed under the selectors. `justify-between`
          on the row already puts this block left. */}
      <div className="flex gap-4 items-center min-w-0">
        <div className="w-[164px] shrink-0">
          <DragonpassLogo className="h-[22px] w-auto" />
        </div>
        <ProjectSelector />
        <ChannelSelector />
        {GLOBAL_SEARCH && (
          <Input
            type="text"
            placeholder="Search by name, ID, location..."
            value={state.globalSearchQuery}
            onChange={value => dispatch({ type: 'SET_GLOBAL_SEARCH', payload: value })}
            prefix={<MagnifyingGlass size={16} className="text-[color:var(--text-primary)]" />}
            className="flex-1 min-w-[140px] max-w-[448px]"
          />
        )}
      </div>

      {/* Right: Stats + Environment Toggle + Notification */}
      <div className="flex gap-4 items-center shrink-0 pl-4">
        <div className="flex gap-4 items-center">
          <div className="flex gap-2 items-center">
            <span className="font-bold text-[16px] text-[color:var(--text-primary)]">42</span>
            <span className="text-[14px] text-[color:var(--text-tertiary)]">Requests today</span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="font-bold text-[16px] text-[color:var(--text-primary)]">12m</span>
            <span className="text-[14px] text-[color:var(--text-tertiary)]">Avg. resolution time</span>
          </div>
        </div>
        <LanguageSelector />
        {!inTest && <EnvironmentToggle />}
        <IconButton icon={Bell} variant="text" aria-label="Notifications" />
      </div>
    </div>
  );
}
