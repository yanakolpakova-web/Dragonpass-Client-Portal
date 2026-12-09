import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Select } from '../shared/Select';
import { useTeam } from './TeamContext';
import type { TeamMember } from './mockTeam';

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
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent
        onOpenAutoFocus={e => e.preventDefault()}
        className="sm:max-w-[520px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden"
      >
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333]">
            Manage {member.name}
          </DialogTitle>
          <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            {member.email}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pt-5 flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333]">Role</span>
            <Select
              value={role}
              onChange={setRole}
              options={roles.map(r => ({ value: String(r.name), label: String(r.name) }))}
              className="h-10 rounded-lg px-3 text-[14px]"
            />
          </label>

          <div className="rounded-lg border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider mb-2">
              {role} permissions
            </p>
            <ul className="flex flex-col gap-1">
              {(ROLE_PERMISSIONS[role] ?? [roles.find(r => String(r.name) === role)?.description ?? 'Custom role']).map(p => (
                <li key={p} className="font-['Cabin',sans-serif] text-[13px] text-[#45556c]">
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <label className="flex items-start justify-between gap-4">
            <span className="flex flex-col">
              <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333]">
                Can invite team members
              </span>
              <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
                Lets this person send invitations to the tenant
              </span>
            </span>
            <button
              type="button"
              onClick={() => setCanInvite(v => !v)}
              className={`shrink-0 relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${canInvite ? 'bg-[#0a2333]' : 'bg-[#d1d5db]'}`}
            >
              <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${canInvite ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </label>
        </div>

        <div className="flex justify-end gap-3 px-6 py-5 mt-5 border-t border-[#e5e7eb]">
          <button
            onClick={onClose}
            className="cursor-pointer h-9 rounded-lg border border-[#d1d5dc] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333] hover:bg-[#f9fafb] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(member.id, { role, canInvite });
              onClose();
            }}
            className="cursor-pointer h-9 rounded-lg bg-[#0a2333] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-white hover:bg-[#152c3c] transition-colors"
          >
            Save changes
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
