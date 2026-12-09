import { useState, useRef, useEffect } from 'react';
import { Search, Bell, ChevronDown, Check, Layers, Radio, Globe, Smartphone, Cable, MessageCircle } from 'lucide-react';
import { useApp } from '../store';
import { CONTROL_BASE, CONTROL_OPEN } from './shared/fieldStyles';
import { cn } from './ui/utils';
import { FIELD_BASE } from './shared/fieldStyles';
import { useEnvironment } from '../contexts/EnvironmentContext';
import { useScope } from '../contexts/ScopeContext';
import { useTestScope } from '../contexts/TestScopeContext';
import { PROJECTS, CHANNELS, LANGUAGES } from '../data';
import { DragonpassLogo } from './brand/DragonpassLogo';

function useOutsideClose(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);
  return ref;
}

// During a usability test the scope selectors stay on screen — taking them
// away would change the header the participant is reading — but they do not
// open. Picking a project or a channel is not what the session is for.
function useMenuOpen() {
  const [open, setOpen] = useState(false);
  const { inTest } = useTestScope();
  return { open, toggle: () => setOpen(v => (inTest ? false : !v)), close: () => setOpen(false) };
}

const triggerClass =
  `${CONTROL_BASE} cursor-pointer flex items-center gap-2 h-9 rounded-lg px-3 text-[13px] text-[#0a2333] whitespace-nowrap`;

const menuClass =
  'absolute left-0 top-full mt-1 bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50 min-w-[220px]';

function ProjectSelector() {
  const { open, toggle, close } = useMenuOpen();
  const { selectedProjectIds, allProjectsSelected, toggleProject, selectAllProjects } = useScope();
  const ref = useOutsideClose(close);

  const label = allProjectsSelected
    ? 'All projects'
    : selectedProjectIds.length === 1
      ? (PROJECTS.find(p => p.id === selectedProjectIds[0])?.name ?? '1 project')
      : `${selectedProjectIds.length} projects`;

  return (
    <div ref={ref} className="relative">
      <button onClick={toggle} className={cn(triggerClass, open && CONTROL_OPEN)} title="Select projects">
        <Layers size={14} className="text-[#6a7282] shrink-0" />
        <span className="font-medium max-w-[140px] truncate">{label}</span>
        <ChevronDown size={14} className={`text-[#62748e] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className={menuClass}>
          <button
            onClick={selectAllProjects}
            className={`cursor-pointer w-full flex items-center gap-2 text-left px-3 py-2 text-[13px] font-['Cabin',sans-serif] hover:bg-[#f9fafb] transition-colors ${
              allProjectsSelected ? 'text-[#0a2333] font-medium' : 'text-[#62748e]'
            }`}
          >
            <span
              className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center ${
                allProjectsSelected ? 'bg-[#0a2333] border-[#0a2333]' : 'border-[#e5e7eb]'
              }`}
            >
              {allProjectsSelected && <Check size={11} className="text-white" />}
            </span>
            All projects
          </button>
          <div className="my-1 border-t border-[#e5e7eb]" />
          {PROJECTS.map(p => {
            const checked = selectedProjectIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => toggleProject(p.id)}
                className={`cursor-pointer w-full flex items-center gap-2 text-left px-3 py-2 text-[13px] font-['Cabin',sans-serif] hover:bg-[#f9fafb] transition-colors ${
                  checked ? 'text-[#0a2333] font-medium' : 'text-[#62748e]'
                }`}
              >
                <span
                  className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center ${
                    checked ? 'bg-[#0a2333] border-[#0a2333]' : 'border-[#e5e7eb]'
                  }`}
                >
                  {checked && <Check size={11} className="text-white" />}
                </span>
                {p.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Channel types, with the icon each one is shown with.
const CHANNEL_ICONS: Record<string, typeof Radio> = {
  app: Smartphone,
  web: Globe,
  api: Cable,
  chat: MessageCircle,
};

function ChannelIcon({ type, className }: { type?: string; className?: string }) {
  const Icon = CHANNEL_ICONS[type ?? ''] ?? Radio;
  return <Icon size={14} className={className} />;
}

function ChannelSelector() {
  const { open, toggle, close } = useMenuOpen();
  const { selectedChannelId, setChannel } = useScope();
  const ref = useOutsideClose(close);

  const selected = CHANNELS.find(c => c.id === selectedChannelId);

  return (
    <div ref={ref} className="relative">
      <button onClick={toggle} className={cn(triggerClass, open && CONTROL_OPEN)} title="Select channel">
        <ChannelIcon type={selected?.type} className="text-[#6a7282] shrink-0" />
        <span className="font-medium max-w-[140px] truncate">{selected?.name}</span>
        <ChevronDown size={14} className={`text-[#62748e] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className={menuClass}>
          {CHANNELS.map(c => (
            <button
              key={c.id}
              onClick={() => {
                setChannel(c.id);
                close();
              }}
              className={`cursor-pointer w-full flex items-center gap-2 text-left px-3 py-2 text-[13px] font-['Cabin',sans-serif] hover:bg-[#f9fafb] transition-colors ${
                c.id === selectedChannelId ? 'text-[#0a2333] font-medium' : 'text-[#62748e]'
              }`}
            >
              <ChannelIcon
                type={c.type}
                className={`shrink-0 ${c.id === selectedChannelId ? 'text-[#0a2333]' : 'text-[#6a7282]'}`}
              />
              <span className="flex-1 whitespace-nowrap">{c.name}</span>
              {c.isDefault && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-['Cabin',sans-serif] bg-[#f1f5f9] text-[#62748e]">
                  DEFAULT
                </span>
              )}
              {c.id === selectedChannelId && <Check size={14} className="text-[#0a2333] shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LanguageSelector() {
  const { open, toggle, close } = useMenuOpen();
  const { selectedLanguageId, setLanguage } = useScope();
  const ref = useOutsideClose(close);

  const selected = LANGUAGES.find(l => l.id === selectedLanguageId) ?? LANGUAGES[0];

  return (
    <div ref={ref} className="relative">
      <button onClick={toggle} className={cn(triggerClass, open && CONTROL_OPEN)} title="Change language">
        <Globe size={14} className="text-[#6a7282] shrink-0" />
        <span className="font-medium">{selected.code}</span>
        <ChevronDown size={14} className={`text-[#62748e] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className={`${menuClass} left-auto right-0`}>
          {LANGUAGES.map(l => (
            <button
              key={l.id}
              onClick={() => {
                setLanguage(l.id);
                close();
              }}
              className={`cursor-pointer w-full flex items-center gap-2 text-left px-3 py-2 text-[13px] font-['Cabin',sans-serif] hover:bg-[#f9fafb] transition-colors ${
                l.id === selectedLanguageId ? 'text-[#0a2333] font-medium' : 'text-[#62748e]'
              }`}
            >
              <span className="flex-1 whitespace-nowrap">{l.name}</span>
              {l.id === selectedLanguageId && <Check size={14} className="text-[#0a2333] shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function EnvironmentToggle() {
  const { environment, setEnvironment } = useEnvironment();

  return (
    <div className="flex items-center h-9 rounded-lg border border-[#e5e7eb] overflow-hidden">
      <button
        onClick={() => setEnvironment('production')}
        className={`cursor-pointer h-full px-3 text-[12px] font-['Cabin',sans-serif] font-medium transition-colors ${
          environment === 'production'
            ? 'bg-[#0a2333] text-white'
            : 'bg-white text-[#6a7282] hover:bg-[#f9fafb]'
        }`}
      >
        Production
      </button>
      <button
        onClick={() => setEnvironment('test')}
        className={`cursor-pointer h-full px-3 text-[12px] font-['Cabin',sans-serif] font-medium transition-colors ${
          environment === 'test'
            ? 'bg-[#FEF3C7] text-[#D97706] border-l border-[#F59E0B]'
            : 'bg-white text-[#6a7282] hover:bg-[#f9fafb] border-l border-[#e5e7eb]'
        }`}
      >
        Test
      </button>
    </div>
  );
}

export function TopBar() {
  const { state, dispatch } = useApp();
  // Taken off the header entirely for the test, not made inert: Test versus
  // Production is a second, louder thing to work out about the account, and a
  // participant reading it would be answering the wrong question.
  const { inTest } = useTestScope();

  return (
    <div className="bg-white flex h-16 items-center justify-between px-6 py-3.5 border-b border-[#e2e8f0] shrink-0 z-20">
      {/* Left: Logo + Scope selectors + Search */}
      <div className="flex gap-4 items-center flex-1 min-w-0">
        <div className="w-[164px] shrink-0">
          <DragonpassLogo className="h-[22px] w-auto" />
        </div>
        <ProjectSelector />
        <ChannelSelector />
        <div className="relative h-9 flex-1 min-w-[140px] max-w-[448px]">
          <div className="absolute left-2.5 top-2.5">
            <Search size={16} className="text-[#0a2333]" />
          </div>
          <input
            type="text"
            placeholder="Search by name, ID, location..."
            value={state.globalSearchQuery}
            onChange={e => dispatch({ type: 'SET_GLOBAL_SEARCH', payload: e.target.value })}
            className={`${FIELD_BASE} h-full w-full rounded-lg pl-9 pr-3 py-1 text-[14px]`}
          />
        </div>
      </div>

      {/* Right: Stats + Environment Toggle + Notification */}
      <div className="flex gap-4 items-center shrink-0 pl-4">
        <div className="flex gap-4 items-center">
          <div className="flex gap-2 items-center">
            <span className="font-['Cabin',sans-serif] font-bold text-[16px] text-[#0a2333]">42</span>
            <span className="font-['Cabin',sans-serif] text-[14px] text-[#6a7282]">Requests today</span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="font-['Cabin',sans-serif] font-bold text-[16px] text-[#0a2333]">12m</span>
            <span className="font-['Cabin',sans-serif] text-[14px] text-[#6a7282]">Avg. resolution time</span>
          </div>
        </div>
        <LanguageSelector />
        {!inTest && <EnvironmentToggle />}
        <button className="cursor-pointer relative rounded-md w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition-colors">
          <Bell size={20} className="text-[#525252]" />
        </button>
      </div>
    </div>
  );
}
