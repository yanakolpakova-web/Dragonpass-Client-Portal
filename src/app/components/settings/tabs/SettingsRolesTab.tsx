import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { SearchInput } from '../../shared/SearchInput';
import { CURRENT_ROLE, ALL_PERMISSION_IDS } from '../mockTeam';
import { useTeam } from '../TeamContext';
import { CONTROL_BASE } from '../../shared/fieldStyles';
import type { RoleDefinition } from '../mockTeam';
import { EditRoleModal } from '../EditRoleModal';
import { DeleteRoleDialog } from '../DeleteRoleDialog';

const COLUMNS = 'grid grid-cols-[1.2fr_2fr_1fr_1.2fr_1fr_110px] gap-4 px-4';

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

  return (
    <div className="py-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">Role Management</h2>
          <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            Manage roles within your tenant, configure role permissions and access control.
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setEditing(BLANK)}
            className="cursor-pointer shrink-0 flex items-center gap-2 h-9 rounded-lg bg-[#0a2333] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-white hover:bg-[#152c3c] transition-colors"
          >
            <Plus size={14} />
            Create role
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 mb-3">
        <h3 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333]">All roles</h3>
        <div className="w-full max-w-xs">
          <SearchInput value={search} onChange={setSearch} placeholder="Search roles..." />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
        <div className={`${COLUMNS} py-3 border-b border-[#e5e7eb] bg-[#f9fafb]`}>
          {['Role', 'Description', 'Members', 'Permissions', 'Type', ''].map((h, i) => (
            <span key={i} className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider">
              {h}
            </span>
          ))}
        </div>

        {roles.map(role => (
          <div
            key={role.id}
            className={`${COLUMNS} py-3.5 border-b border-[#e5e7eb] last:border-b-0 items-center hover:bg-[#f9fafb] transition-colors group`}
          >
            <span className="font-['Cabin',sans-serif] font-medium text-[13px] text-[#0a2333]">
              {role.name}
            </span>

            <span className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
              {role.description}
            </span>

            <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">
              {memberCount(role.name)}
            </span>

            <span className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
              {role.permissions.length === ALL_PERMISSION_IDS.length
                ? 'All permissions'
                : `${role.permissions.length} of ${ALL_PERMISSION_IDS.length} permissions`}
            </span>

            <span
              className={`inline-flex w-fit items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-['Cabin',sans-serif] ${
                role.type === 'Custom' ? 'bg-[#ccfbf1] text-[#134e4a]' : 'bg-[#f1f5f9] text-[#62748e]'
              }`}
            >
              {role.type.toUpperCase()}
            </span>

            {canManage ? (
              <div className="flex items-center justify-end gap-1">
                <button
                  onClick={() => setEditing(role)}
                  className={`${CONTROL_BASE} cursor-pointer h-8 rounded-lg px-3 text-[13px] text-[#45556c] opacity-0 group-hover:opacity-100`}
                >
                  Edit
                </button>
                {role.type === 'Custom' && (
                  <button
                    onClick={() => setDeleting(role)}
                    title={`Delete the ${String(role.name)} role`}
                    className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-gray-100 transition-all"
                  >
                    <Trash2 size={14} className="text-[#dc2626]" />
                  </button>
                )}
              </div>
            ) : (
              <span />
            )}
          </div>
        ))}

        {roles.length === 0 && (
          <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] px-4 py-6 text-center">
            No roles match "{search}"
          </p>
        )}
      </div>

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
