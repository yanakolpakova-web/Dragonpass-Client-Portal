import { useState } from 'react';
import { IconButton } from '../../shared/IconButton';
import { Button } from '../../shared/Button';
import { Plus, Trash } from '@phosphor-icons/react';
import { SearchInput } from '../../shared/SearchInput';
import { Badge } from '../../shared/Badge';
import { CURRENT_ROLE, ALL_PERMISSION_IDS } from '../mockTeam';
import { useTeam } from '../TeamContext';
import type { RoleDefinition } from '../mockTeam';
import { EditRoleModal } from '../EditRoleModal';
import { DeleteRoleDialog } from '../DeleteRoleDialog';
import { BODY_STRONG } from '../../shared/typeStyles';
import { Table, type Column } from '../../shared/Table';

export function SettingsRolesTab() {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<RoleDefinition | null>(null);
  const [deleting, setDeleting] = useState<RoleDefinition | null>(null);
  const { members, roles: definitions, saveRole, deleteRole } = useTeam();

  const canManage = CURRENT_ROLE === 'Admin';
  const query = search.trim().toLowerCase();
  const roles = query
    ? definitions.filter(r =>
        [String(r.name), r.description, r.type].some(field => field.toLowerCase().includes(query)),
      )
    : definitions;

  // An id-less role comes from Create; the provider appends it instead.
  const BLANK: RoleDefinition = {
    id: '', name: '', description: '', permissions: [], type: 'Custom', createdAt: '',
  };

  // Members per role come from the team list, so the two tabs always agree.
  const memberCount = (role: string) => members.filter(m => m.role === role).length;

  const columns: Column<RoleDefinition>[] = [
    {
      title: 'Role',
      width: 136,
      grow: 1.2,
      pinned: 'left',
      cell: role => <span className={BODY_STRONG}>{role.name}</span>,
    },
    { title: 'Description', width: 232, grow: 2, cell: role => <div className="pr-4">{role.description}</div> },
    { title: 'Members', width: 116, cell: role => memberCount(role.name) },
    {
      title: 'Permissions',
      width: 136,
      grow: 1.2,
      cell: role => (
        <div className="pr-4">
          {role.permissions.length === ALL_PERMISSION_IDS.length
            ? 'All permissions'
            : `${role.permissions.length} of ${ALL_PERMISSION_IDS.length} permissions`}
        </div>
      ),
    },
    // A role's type is a classification, not a state, so both sides are neutral
    // and the word carries the difference (D137).
    { title: 'Type', width: 116, cell: role => <Badge tone="neutral">{role.type}</Badge> },
    ...(canManage
      ? [{
          title: '',
          width: 126,
          grow: 0,
          pinned: 'right' as const,
          cell: (role: RoleDefinition) => (
            <div className="flex items-center justify-end gap-1">
              <Button
                variant="outlined"
                onClick={() => setEditing(role)}
                // -my-0.5: 36px of button in a row built around 32, so the row keeps its height.
                className="-my-0.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              >
                Edit
              </Button>
              {role.type === 'Custom' && (
                <IconButton
                  icon={Trash}
                  variant="destructiveText"
                  onClick={() => setDeleting(role)}
                  title={`Delete the ${String(role.name)} role`}
                  aria-label={`Delete the ${String(role.name)} role`}
                  className="-my-0.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                />
              )}
            </div>
          ),
        }]
      : []),
  ];

  return (
    <div className="py-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">Role Management</h1>
          <p className="text-[14px] text-[color:var(--text-tertiary)]">
            Manage roles within your tenant, configure role permissions and access control.
          </p>
        </div>
        {canManage && (
          <Button icon={Plus} iconLeft onClick={() => setEditing(BLANK)} className="shrink-0">
            Create role
          </Button>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 mb-3">
        <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">All roles</h3>
        <div className="w-full max-w-xs">
          <SearchInput value={search} onChange={setSearch} placeholder="Search roles..." />
        </div>
      </div>

      <Table
        columns={columns}
        rows={roles}
        rowKey={role => role.id}
        empty={`No roles match "${search}"`}
      />

      <EditRoleModal role={editing} onClose={() => setEditing(null)} onSave={saveRole} />
      <DeleteRoleDialog
        role={deleting}
        targets={definitions.filter(r => r.id !== deleting?.id)}
        memberCount={deleting ? memberCount(String(deleting.name)) : 0}
        onClose={() => setDeleting(null)}
        onConfirm={deleteRole}
      />
    </div>
  );
}
