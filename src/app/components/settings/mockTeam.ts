// Shared by the Team and Roles tabs so member counts can't disagree.

export type Role = 'Admin' | 'Manager' | 'Viewer';

export const ROLES: Role[] = ['Admin', 'Manager', 'Viewer'];

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  /** A built-in Role or the name of a custom one. */
  role: string;
  canInvite: boolean;
  status: 'Active' | 'Invited';
  lastActive: string;
  /** When the invitation was last sent. Only set while status is Invited. */
  invitedAt?: string;
}

export const TEAM: TeamMember[] = [
  { id: 'u-1', name: 'Alex Morgan', email: 'alex.morgan@dragonpass.com', role: 'Admin', canInvite: true, status: 'Active', lastActive: 'Today, 09:14' },
  { id: 'u-2', name: 'Priya Raman', email: 'priya.raman@dragonpass.com', role: 'Admin', canInvite: true, status: 'Active', lastActive: 'Today, 08:02' },
  { id: 'u-3', name: 'Daniel Chen', email: 'daniel.chen@dragonpass.com', role: 'Manager', canInvite: true, status: 'Active', lastActive: 'Yesterday, 17:40' },
  { id: 'u-4', name: 'Sofia Mitchell', email: 'sofia.mitchell@dragonpass.com', role: 'Manager', canInvite: false, status: 'Active', lastActive: '21 Nov 2026' },
  { id: 'u-5', name: 'Tom Whitfield', email: 'tom.whitfield@dragonpass.com', role: 'Viewer', canInvite: false, status: 'Active', lastActive: '19 Nov 2026' },
  { id: 'u-6', name: 'Amara Okafor', email: 'amara.okafor@dragonpass.com', role: 'Viewer', canInvite: false, status: 'Active', lastActive: '18 Nov 2026' },
  { id: 'u-7', name: 'Lena Fischer', email: 'lena.fischer@dragonpass.com', role: 'Viewer', canInvite: false, status: 'Invited', lastActive: '—', invitedAt: '18 Nov 2026' },
];

// The signed-in person. Anything gated on an Admin check is the full view;
// other roles see the same screens read-only.
export const CURRENT_USER_ID = 'u-1';
export const CURRENT_ROLE: Role = 'Admin';

// Permissions a role can hold, grouped the way the product is organised.
export const PERMISSION_GROUPS: { group: string; permissions: { id: string; label: string }[] }[] = [
  {
    group: 'Dashboards',
    permissions: [
      { id: 'dash.view', label: 'View dashboards' },
      { id: 'dash.edit', label: 'Create and edit dashboards' },
      { id: 'dash.share', label: 'Share dashboards' },
    ],
  },
  {
    group: 'Benefits',
    permissions: [
      { id: 'ben.view', label: 'View benefits' },
      { id: 'ben.manage', label: 'Manage allocations' },
      { id: 'ben.topup', label: 'Top up entitlements' },
      { id: 'ben.alerts', label: 'Configure usage alerts' },
    ],
  },
  {
    group: 'Orders',
    permissions: [
      { id: 'ord.view', label: 'View orders' },
      { id: 'ord.manage', label: 'Manage and refund orders' },
      { id: 'ord.export', label: 'Export order data' },
    ],
  },
  {
    group: 'Team',
    permissions: [
      { id: 'team.view', label: 'View team members' },
      { id: 'team.invite', label: 'Invite team members' },
      { id: 'team.roles', label: 'Manage roles and permissions' },
    ],
  },
  {
    group: 'Billing & API',
    permissions: [
      { id: 'bill.view', label: 'View invoices' },
      { id: 'bill.manage', label: 'Manage billing details' },
      { id: 'api.keys', label: 'Manage API keys' },
    ],
  },
];

export const ALL_PERMISSION_IDS = PERMISSION_GROUPS.flatMap(g => g.permissions.map(p => p.id));

export interface RoleDefinition {
  id: string;
  name: Role | string;
  description: string;
  permissions: string[];
  type: 'Built-in' | 'Custom';
  createdAt: string;
}

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    id: 'r-1', name: 'Admin', description: 'Full access, including team and billing',
    permissions: ALL_PERMISSION_IDS, type: 'Built-in', createdAt: '12 Mar 2026',
  },
  {
    id: 'r-2', name: 'Manager', description: 'Manage benefits, orders and dashboards',
    permissions: ['dash.view', 'dash.edit', 'dash.share', 'ben.view', 'ben.manage', 'ben.topup', 'ben.alerts', 'ord.view', 'ord.manage', 'ord.export', 'team.view', 'team.invite'],
    type: 'Built-in', createdAt: '12 Mar 2026',
  },
  {
    id: 'r-3', name: 'Viewer', description: 'Read-only access to reports and dashboards',
    permissions: ['dash.view', 'ben.view', 'ord.view'],
    type: 'Built-in', createdAt: '12 Mar 2026',
  },
];
