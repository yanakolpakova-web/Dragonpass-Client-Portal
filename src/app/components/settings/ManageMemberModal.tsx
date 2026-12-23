import { useEffect, useState } from 'react';
import { Button } from '../shared/Button';
import { Switch } from '../shared/Switch';
import { Modal, MODAL_LG } from '../shared/Modal';
import { Select } from '../shared/Select';
import { useTeam } from './TeamContext';
import type { TeamMember } from './mockTeam';
import { TABLE_HEADER } from '../shared/typeStyles';

// What each role can do, shown so the choice is informed rather than a bare list.
const ROLE_PERMISSIONS: Record<string, string[]> = {
  Admin: ['Full access to every area', 'Manage team and roles', 'Manage billing and API keys'],
  Manager: ['Manage benefits and orders', 'Build and edit dashboards', 'View all reports'],
  Viewer: ['Read-only access to dashboards', 'View reports', 'No editing'],
};

interface ManageMemberModalProps {
  member: TeamMember | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<TeamMember>) => void;
}

export function ManageMemberModal({ member, onClose, onSave }: ManageMemberModalProps) {
  const { roles } = useTeam();
  const [role, setRole] = useState<string>('Viewer');
  const [canInvite, setCanInvite] = useState(false);

  // Reset the form whenever a different member is opened.
  useEffect(() => {
    if (member) {
      setRole(member.role);
      setCanInvite(member.canInvite);
    }
  }, [member]);

  if (!member) return null;

  return (
    <Modal open onClose={() => onClose()} width={MODAL_LG} label="Manage team member">
        <div className="px-6 pt-6 pb-0">
          <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">
            Manage {member.name}
          </h2>
          <p className="text-[14px] text-[color:var(--text-tertiary)]">
            {member.email}
          </p>
        </div>

        <div className="px-6 pt-5 flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="font-medium text-[14px] text-[color:var(--text-primary)]">Role</span>
            <Select
              value={role}
              onChange={setRole}
              options={roles.map(r => ({ value: String(r.name), label: String(r.name) }))}
            />
          </label>

          <div className="rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] p-4">
            <p className={`${TABLE_HEADER} mb-2`}>
              {role} permissions
            </p>
            <ul className="flex flex-col gap-1">
              {(ROLE_PERMISSIONS[role] ?? [roles.find(r => String(r.name) === role)?.description ?? 'Custom role']).map(p => (
                <li key={p} className="text-[14px] text-[color:var(--text-secondary)]">
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <label className="flex items-start justify-between gap-4">
            <span className="flex flex-col">
              <span className="font-medium text-[14px] text-[color:var(--text-primary)]">
                Can invite team members
              </span>
              <span className="text-[12px] text-[color:var(--text-tertiary)]">
                Lets this person send invitations to the tenant
              </span>
            </span>
            <Switch checked={canInvite} onChange={setCanInvite} />
          </label>
        </div>

        <div className="flex justify-end gap-3 px-6 py-5 mt-5 border-t border-[color:var(--border-default)]">
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onSave(member.id, { role, canInvite });
              onClose();
            }}
          >
            Save changes
          </Button>
        </div>
    </Modal>
  );
}
