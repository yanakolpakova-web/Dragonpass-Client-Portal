import { createContext, useContext, useState, type ReactNode } from 'react';
import { TEAM, ROLE_DEFINITIONS } from './mockTeam';
import type { RoleDefinition, TeamMember } from './mockTeam';

// Team and Roles edit the same people and the same roles, so the state sits
// above both tabs: a role deleted in one is gone from the other, and members
// moved off it keep their new role when you switch back.
interface TeamContextValue {
  members: TeamMember[];
  roles: RoleDefinition[];
  inviteMember: (invite: { email: string; role: string; canInvite: boolean }) => void;
  resendInvitation: (id: string) => void;
  updateMember: (id: string, patch: Partial<TeamMember>) => void;
  removeMember: (id: string) => void;
  saveRole: (id: string, patch: Partial<RoleDefinition>) => void;
  deleteRole: (id: string, moveMembersTo: string | null) => void;
}

const TeamContext = createContext<TeamContextValue | null>(null);

export function TeamProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState(TEAM);
  const [roles, setRoles] = useState(ROLE_DEFINITIONS);

  // Until the invite is accepted there is no name to show, so the one in the
  // table is read off the address: j.harrison@… reads as "J Harrison".
  const nameFromEmail = (email: string) =>
    email
      .split('@')[0]
      .split(/[._-]+/)
      .filter(Boolean)
      .map(part => part[0].toUpperCase() + part.slice(1))
      .join(' ');

  const today = () =>
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const inviteMember = ({ email, role, canInvite }: { email: string; role: string; canInvite: boolean }) =>
    setMembers(prev => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        name: nameFromEmail(email),
        email,
        role,
        canInvite,
        status: 'Invited',
        lastActive: '—',
        invitedAt: today(),
      },
    ]);

  // Resending does not change anything but the date the invitation was sent.
  const resendInvitation = (id: string) =>
    setMembers(prev => prev.map(m => (m.id === id ? { ...m, invitedAt: today() } : m)));

  const updateMember = (id: string, patch: Partial<TeamMember>) =>
    setMembers(prev => prev.map(m => (m.id === id ? { ...m, ...patch } : m)));

  const removeMember = (id: string) => setMembers(prev => prev.filter(m => m.id !== id));

  const saveRole = (id: string, patch: Partial<RoleDefinition>) => {
    if (id) {
      setRoles(prev => prev.map(r => (r.id === id ? { ...r, ...patch } : r)));
      return;
    }
    setRoles(prev => [
      ...prev,
      {
        id: `r-${Date.now()}`,
        name: '',
        description: '',
        permissions: [],
        type: 'Custom',
        ...patch,
        createdAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      } as RoleDefinition,
    ]);
  };

  const deleteRole = (id: string, moveMembersTo: string | null) => {
    const role = roles.find(r => r.id === id);
    if (!role || role.type === 'Built-in') return;
    if (moveMembersTo) {
      setMembers(prev => prev.map(m => (m.role === role.name ? { ...m, role: moveMembersTo } : m)));
    }
    setRoles(prev => prev.filter(r => r.id !== id));
  };

  return (
    <TeamContext.Provider value={{ members, roles, inviteMember, resendInvitation, updateMember, removeMember, saveRole, deleteRole }}>
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error('useTeam must be used within TeamProvider');
  return ctx;
}
