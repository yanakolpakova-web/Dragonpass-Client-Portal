import { useEffect, useState } from 'react';
import { Dropdown } from 'antd';
import { TEAM, CURRENT_USER_ID, CURRENT_ROLE } from './settings/mockTeam';
import { SETTINGS_SECTIONS } from './settings/settingsSections';
import { useTestScope } from '../contexts/TestScopeContext';
import { ActionMenu } from './shared/ActionMenu';
import { Tooltip } from './shared/Tooltip';
import { CONTROL_BASE } from './shared/fieldStyles';
import { SquaresFour, ShoppingCart, ChartBar, Gift, Users, Gear, CaretLeft, CaretRight, CaretDown, SignOut } from '@phosphor-icons/react';
import { BODY_STRONG } from './shared/typeStyles';

interface NavChild {
  label: string;
  view: string;
  /** Each child owns a different slice of the parent's view ids, so matching
      on a prefix alone would light up both. */
  active: (activeView: string) => boolean;
}

interface NavItem {
  icon: typeof SquaresFour;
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
  { icon: ChartBar, label: 'Analytics', id: 'analytics' },
  { icon: ShoppingCart, label: 'Orders', id: 'orders' },
  // Hidden for now: dashboards are reached through the tabs on Analytics, and
  // the standalone module is scope for a later release.
  { icon: SquaresFour, label: 'Dashboards', id: 'dashboards', hidden: true },
  { icon: Gift, label: 'Benefits', id: 'entitlements', children: BENEFITS_CHILDREN },
  { icon: Gear, label: 'Settings', id: 'settings', children: SETTINGS_CHILDREN },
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

interface NavButtonProps {
  icon: typeof SquaresFour;
  label: string;
  active: boolean;
  expanded: boolean;
  onClick: () => void;
  /** Omitted on a leaf item; a boolean renders the disclosure chevron. */
  open?: boolean;
  /** A group's pages, listed beside the icon while the rail is collapsed. */
  pages?: { label: string; active: boolean; onClick: () => void }[];
}

function NavButton({ icon: Icon, label, active, expanded, onClick, open, pages }: NavButtonProps) {
  const [pagesOpen, setPagesOpen] = useState(false);

  const button = (
    <button
      onClick={() => {
        setPagesOpen(false);
        onClick();
      }}
      aria-label={expanded ? undefined : label}
      className={`cursor-pointer h-10 rounded-md flex items-center transition-colors ${
        expanded ? 'w-full gap-3 px-4 justify-start' : 'w-[52px] justify-center'
      } ${active ? 'bg-[color:var(--surface-selected)]' : 'hover:bg-[color:var(--surface-hover)]'}`}
    >
      <Icon size={16} className={`shrink-0 ${active ? 'text-[color:var(--text-primary)]' : 'text-[color:var(--icon-primary)]'}`} />
      {expanded && (
        <span
          className={`text-[14px] whitespace-nowrap text-[color:var(--text-primary)] ${
            active ? 'font-semibold' : 'font-medium'
          }`}
        >
          {label}
        </span>
      )}
      {expanded && open !== undefined && (
        <>
          <span className="flex-1" />
          <CaretDown
            size={14}
            className={`shrink-0 text-[color:var(--text-secondary)] transition-transform ${open ? '' : '-rotate-90'}`}
          />
        </>
      )}
    </button>
  );

  // The collapsed rail hides the labels, so hovering an item names it.
  if (!pages) {
    return (
      <Tooltip content={expanded ? undefined : label} placement="right">
        {button}
      </Tooltip>
    );
  }

  // A group lists its pages instead: their names already say what it is.
  // The Dropdown stays mounted in the open rail too, so a click that opens the
  // rail does not replace the button and drop the keyboard's focus.
  return (
    <Dropdown
      trigger={['hover']}
      open={!expanded && pagesOpen}
      onOpenChange={setPagesOpen}
      align={{ points: ['tl', 'tr'], offset: [12, 0], overflow: { adjustY: true, shiftY: true } }}
      menu={{
        selectedKeys: pages.filter(page => page.active).map(page => page.label),
        items: pages.map(page => ({ key: page.label, label: page.label, onClick: page.onClick })),
      }}
    >
      {button}
    </Dropdown>
  );
}

function SubNavButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer h-10 rounded-md flex items-center px-3 transition-colors ${
        active ? 'bg-[color:var(--surface-selected)]' : 'hover:bg-[color:var(--surface-hover)]'
      }`}
    >
      <span
        className={`text-[14px] whitespace-nowrap text-[color:var(--text-primary)] ${
          active ? 'font-semibold' : 'font-medium'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function AccountSection({ expanded }: { expanded: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className={`absolute bottom-0 left-0 right-0 z-10 bg-[color:var(--surface-default)] pb-3 ${
        expanded ? 'px-2' : 'flex justify-center'
      }`}
    >
      <Tooltip
        content={expanded || menuOpen ? undefined : `${currentUser.name} — ${currentUser.role}`}
        placement="right"
      >
        {/* The span is what the tooltip hangs off: the button already belongs
            to the menu. */}
        <span className={expanded ? 'block' : 'inline-block'}>
          <ActionMenu
            placement="topLeft"
            open={menuOpen}
            onOpenChange={setMenuOpen}
            items={[{ label: 'Log out', icon: SignOut, onClick: () => {} }]}
          >
            <button
              aria-label={expanded ? undefined : currentUser.name}
              className={`cursor-pointer h-[52px] rounded-md flex items-center transition-colors hover:bg-[color:var(--surface-hover)] ${
                expanded ? 'w-full gap-3 px-2' : 'w-[52px] justify-center'
              }`}
            >
              <span className="w-8 h-8 shrink-0 rounded-full bg-[color:var(--primary-default)] flex items-center justify-center font-semibold text-[12px] text-[color:var(--text-inverse)]">
                {currentUser.initials}
              </span>
              {expanded && (
                <>
                  <span className="flex-1 min-w-0 text-left">
                    <span className={`${BODY_STRONG} block truncate`}>
                      {currentUser.name}
                    </span>
                    <span className="block font-normal text-[12px] text-[color:var(--text-tertiary)] truncate">
                      {currentUser.role}
                    </span>
                  </span>
                  <CaretDown
                    size={14}
                    className={`text-[color:var(--text-secondary)] shrink-0 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                  />
                </>
              )}
            </button>
          </ActionMenu>
        </span>
      </Tooltip>
    </div>
  );
}

interface IconNavProps {
  activeView?: string;
  onNavigate?: (id: string) => void;
}

const groupOf = (activeView: string) => primaryNav.find(i => i.children?.some(c => c.active(activeView)));

export function IconNav({ activeView = 'analytics', onNavigate }: IconNavProps) {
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
      className={`relative bg-[color:var(--surface-default)] flex flex-col border-r border-[color:var(--border-default)] shrink-0 transition-[width] duration-200 ease-in-out ${
        expanded ? 'w-[216px]' : 'w-[73px]'
      }`}
    >
      <button
        onClick={toggleExpanded}
        className={`${CONTROL_BASE} cursor-pointer absolute top-5 -right-[13px] z-10 w-[26px] h-[26px] rounded-full shadow-[var(--effect-shadow-subtle)] flex items-center justify-center`}
        title={expanded ? 'Collapse' : 'Expand'}
      >
        {expanded ? (
          <CaretLeft size={14} className="text-[color:var(--text-secondary)]" />
        ) : (
          <CaretRight size={14} className="text-[color:var(--text-secondary)]" />
        )}
      </button>
      {/* Main nav group. The account block is pinned over the bottom of this
          area, so the list scrolls under it and reserves its height below. */}
      <div className={`${groupClass} gap-0.5 flex-1 min-h-0 overflow-y-auto pt-3 pb-16`}>
        {visible(primaryNav).map(item => {
          // A collapsed rail has no room for sub-items: hovering a group lists
          // them in a menu, and a click opens the rail with the group unfolded.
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
                pages={
                  allows(item.id)
                    ? item.children?.map(child => ({
                        label: child.label,
                        active: child.active(activeView),
                        onClick: () => handleClick(child.view),
                      }))
                    : undefined
                }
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
                <div className="ml-[26px] pl-2 border-l border-[color:var(--border-default)] flex flex-col gap-0.5">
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
