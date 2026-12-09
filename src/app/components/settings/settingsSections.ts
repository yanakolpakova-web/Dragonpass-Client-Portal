// Shared by the nav rail and the Settings page, in a module of its own so the
// two do not import each other.
export const SETTINGS_SECTIONS = [
  { view: 'settings:general', label: 'General Settings' },
  { view: 'settings:plan', label: 'Plan' },
  { view: 'settings:team', label: 'Team Management' },
  { view: 'settings:roles', label: 'Role Management' },
  { view: 'settings:channels', label: 'Channels' },
  { view: 'settings:modules', label: 'Product Modules' },
  { view: 'settings:developers', label: 'Developers' },
  { view: 'settings:exports', label: 'Export Management' },
] as const;

export const SETTINGS_SECTION_IDS = SETTINGS_SECTIONS.map(s => s.view.split(':')[1]);
