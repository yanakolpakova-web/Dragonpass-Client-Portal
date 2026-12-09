import { useEffect, useRef, useState } from 'react';
import { TEAM, CURRENT_USER_ID, CURRENT_ROLE } from './settings/mockTeam';
import { SETTINGS_SECTIONS } from './settings/settingsSections';
import { useTestScope } from '../contexts/TestScopeContext';
import { CONTROL_BASE } from './shared/fieldStyles';
import {
  LayoutDashboard,
  ShoppingCart,
  BarChart3,
  Gift,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
} from 'lucide-react';

interface NavChild {
  label: string;
  view: string;
  /** Each child owns a different slice of the parent's view ids, so matching
      on a prefix alone would light up both. */
  active: (activeView: string) => boolean;
}

interface NavItem {
  icon: typeof LayoutDashboard;
  label: string;
  id: string;
  hidden?: boolean;
  children?: NavChild[];
}

const BENEFITS_CHILDREN: NavChild[] = [
  {
    label: 'Benefits Usage',
    view: 'entitlements',
    active: v => v === 'entitlements' || v.startsWith('entitlements:product'),
  },
  {
    label: 'Benefit Activation',
    view: 'entitlements:activation',
    active: v => v === 'entitlements:activation',
  },
];

const SETTINGS_CHILDREN: NavChild[] = SETTINGS_SECTIONS.map(section => ({
  label: section.label,
  view: section.view,
  // A bare 'settings' lands on the first section, so that id lights it too.
  active: v => v === section.view || (section.view.endsWith(':general') && v === 'settings'),
}));

const primaryNav: NavItem[] = [
  // The ids predate the renames: 'dashboard' is the Analytics page, 'analytics'
  // is the Dashboards page.
  { icon: BarChart3, label: 'Analytics', id: 'dashboard' },
  { icon: ShoppingCart, label: 'Orders', id: 'orders' },
  // Hidden for now: dashboards are reached through the tabs on Analytics, and
  // the standalone module is scope for a later release.
  { icon: LayoutDashboard, label: 'Dashboards', id: 'analytics', hidden: true },
  { icon: Gift, label: 'Benefits', id: 'entitlements', children: BENEFITS_CHILDREN },
  { icon: Settings, label: 'Settings', id: 'settings', children: SETTINGS_CHILDREN },
  { icon: Users, label: 'Members', id: 'members', hidden: true },
];

const visible = (items: NavItem[]) => items.filter(item => !item.hidden);

// Taken from the team data, so the rail and Settings > Team always agree.
const signedIn = TEAM.find(m => m.id === CURRENT_USER_ID);

const currentUser = {
  name: signedIn?.name ?? 'Alex Morgan',
  role: signedIn?.role ?? CURRENT_ROLE,
  initials: (signedIn?.name ?? 'Alex Morgan').split(' ').map(w => w[0]).join('').slice(0, 2),
};

const STORAGE_KEY = 'dp-nav-expanded';

function readStoredExpanded() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? true : stored === 'true';
  } catch {
    return true;
  }
}

// The collapsed rail hides the labels, so hovering an item names it. Offset to
// clear the rail's right edge rather than the button's.
function NavTooltip({ label }: { label: string }) {
  return (
    <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-5 z-50 px-2 py-1 rounded-md bg-[#0a2333] font-['Cabin',sans-serif] text-[12px] text-white whitespace-nowrap shadow-md opacity-0 invisible transition-opacity group-hover:opacity-100 group-hover:visible">
      {label}
    </span>
  );
}

interface NavButtonProps {
  icon: typeof LayoutDashboard;
  label: string;
  active: boolean;
  expanded: boolean;
  onClick: () => void;
  /** Omitted on a leaf item; a boolean renders the disclosure chevron. */
  open?: boolean;
}

function NavButton({ icon: Icon, label, active, expanded, onClick, open }: NavButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`group relative cursor-pointer h-10 rounded-md flex items-center transition-colors ${
        expanded ? 'w-full gap-3 px-4 justify-start' : 'w-[52px] justify-center'
      } ${active ? 'bg-gray-100' : 'hover:bg-gray-100'}`}
    >
      <Icon size={16} className={`shrink-0 ${active ? 'text-[#0a2333]' : 'text-[#45556C]'}`} />
      {expanded && (
        <span
          className={`text-[13px] font-['Cabin',sans-serif] whitespace-nowrap text-[#0a2333] ${
            active ? 'font-semibold' : ''
          }`}
        >
          {label}
        </span>
      )}
      {expanded && open !== undefined && (
        <>
          <span className="flex-1" />
          <ChevronDown
            size={14}
            className={`shrink-0 text-[#45556c] transition-transform ${open ? '' : '-rotate-90'}`}
          />
        </>
      )}
      {!expanded && <NavTooltip label={label} />}
    </button>
  );
}

function SubNavButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer h-10 rounded-md flex items-center px-3 transition-colors ${
        active ? 'bg-gray-100' : 'hover:bg-gray-100'
      }`}
    >
      <span
        className={`text-[13px] font-['Cabin',sans-serif] whitespace-nowrap text-[#0a2333] ${
          active ? 'font-semibold' : ''
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function AccountSection({ expanded }: { expanded: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div
      ref={accountRef}
      className={`absolute bottom-0 left-0 right-0 z-10 bg-white pb-3 ${
        expanded ? 'px-2' : 'flex justify-center'
      }`}
    >
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className={`group relative cursor-pointer h-[52px] rounded-md flex items-center transition-colors hover:bg-gray-100 ${
          expanded ? 'w-full gap-3 px-2' : 'w-[52px] justify-center'
        }`}
      >
        <span className="relative shrink-0">
          <span className="w-8 h-8 rounded-full bg-[#0a2333] flex items-center justify-center font-['Cabin',sans-serif] font-semibold text-[11px] text-white">
            {currentUser.initials}
          </span>
          <span className="absolute bottom-0 right-0 w-[10px] h-[10px] rounded-full bg-[#34d399] border-2 border-white" />
        </span>
        {expanded && (
          <>
            <span className="flex-1 min-w-0 text-left">
              <span className="block font-['Cabin',sans-serif] font-bold text-[13px] text-[#0a2333] truncate">
                {currentUser.name}
              </span>
              <span className="block font-['Cabin',sans-serif] text-[11px] text-[#6a7282] truncate">
                {currentUser.role}
              </span>
            </span>
            <ChevronDown
              size={14}
              className={`text-[#45556c] shrink-0 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
            />
          </>
        )}
        {!expanded && <NavTooltip label={`${currentUser.name} — ${currentUser.role}`} />}
      </button>
      {menuOpen && (
        <div className="absolute left-2 right-2 bottom-full mb-1 bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50 min-w-[180px]">
          <button
            onClick={() => setMenuOpen(false)}
            className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-2 text-[14px] font-['Cabin',sans-serif] text-[#0a2333] hover:bg-[#f9fafb] transition-colors"
          >
            <LogOut size={14} className="text-[#45556c]" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

interface IconNavProps {
  activeView?: string;
  onNavigate?: (id: string) => void;
}

const groupOf = (activeView: string) => primaryNav.find(i => i.children?.some(c => c.active(activeView)));

export function IconNav({ activeView = 'dashboard', onNavigate }: IconNavProps) {
  // Out of a test's scope, a rail item is inert rather than hidden or
  // disabled: the rail a participant sees is the rail the product has.
  const { allows } = useTestScope();
  const [expanded, setExpanded] = useState(readStoredExpanded);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const group = groupOf(activeView);
    return group ? { [group.id]: true } : {};
  });

  // Arriving at a sub-page from somewhere else — a card, a link, a toast —
  // opens its group so the rail agrees with the page on screen.
  useEffect(() => {
    const group = groupOf(activeView);
    if (group) setOpenGroups(prev => (prev[group.id] ? prev : { ...prev, [group.id]: true }));
  }, [activeView]);

  const setRailExpanded = (next: boolean) => {
    setExpanded(next);
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // ignore storage failures — the rail still toggles for this session
    }
  };

  const toggleExpanded = () => setRailExpanded(!expanded);

  const handleClick = (id: string) => {
    if (!allows(id)) return;
    if (onNavigate) {
      onNavigate(id);
    }
  };

  const isActive = (id: string) => activeView === id || activeView.startsWith(id + ':');

  const groupClass = expanded
    ? 'flex flex-col items-stretch px-2'
    : 'flex flex-col items-center';

  return (
    <div
      className={`relative bg-white flex flex-col border-r border-[rgba(0,0,0,0.04)] shrink-0 transition-[width] duration-200 ease-in-out ${
        expanded ? 'w-[216px]' : 'w-[73px]'
      }`}
    >
      <button
        onClick={toggleExpanded}
        className={`${CONTROL_BASE} cursor-pointer absolute top-5 -right-[13px] z-10 w-[26px] h-[26px] rounded-full shadow-sm flex items-center justify-center`}
        title={expanded ? 'Collapse' : 'Expand'}
      >
        {expanded ? (
          <ChevronLeft size={14} className="text-[#45556c]" />
        ) : (
          <ChevronRight size={14} className="text-[#45556c]" />
        )}
      </button>
      {/* Main nav group. The account block is pinned over the bottom of this
          area, so the list scrolls under it and reserves its height below. */}
      <div className={`${groupClass} gap-0.5 flex-1 min-h-0 overflow-y-auto pt-3 pb-16`}>
        {visible(primaryNav).map(item => {
          // A collapsed rail has no room for sub-items, so a group opens the
          // rail first and lists them there.
          const asGroup = expanded && !!item.children;
          const open = !!openGroups[item.id];
          const inGroup = !!item.children?.some(c => c.active(activeView));
          return (
            <div key={item.id} className="flex flex-col gap-0.5">
              <NavButton
                icon={item.icon}
                label={item.label}
                // An open group lets the active child carry the highlight;
                // closed, the parent stands in for the page you are on.
                active={item.children ? (!asGroup || !open) && inGroup : isActive(item.id)}
                expanded={expanded}
                open={asGroup ? open : undefined}
                onClick={() => {
                  if (!item.children) {
                    handleClick(item.id);
                    return;
                  }
                  // Unfolding a group whose pages are all out of scope would
                  // just lay out more dead ends, so the group stays shut.
                  if (!allows(item.id)) return;
                  // A parent is a disclosure, never a link: it reveals its
                  // sub-pages and leaves you on the page you were reading.
                  if (!expanded) setRailExpanded(true);
                  setOpenGroups(prev => ({ ...prev, [item.id]: asGroup ? !prev[item.id] : true }));
                }}
              />
              {asGroup && open && item.children && (
                <div className="ml-[26px] pl-2 border-l border-[#e5e7eb] flex flex-col gap-0.5">
                  {item.children.map(child => (
                    <SubNavButton
                      key={child.view}
                      label={child.label}
                      active={child.active(activeView)}
                      onClick={() => handleClick(child.view)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* Account */}
      <AccountSection expanded={expanded} />
    </div>
  );
}
