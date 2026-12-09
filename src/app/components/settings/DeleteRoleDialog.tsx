import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Select } from '../shared/Select';
import type { RoleDefinition } from './mockTeam';

interface DeleteRoleDialogProps {
  role: RoleDefinition | null;
  /** Roles the members can be moved to — everything except the one going. */
  targets: RoleDefinition[];
  memberCount: number;
  onClose: () => void;
  onConfirm: (roleId: string, moveTo: string | null) => void;
}

export function DeleteRoleDialog({ role, targets, memberCount, onClose, onConfirm }: DeleteRoleDialogProps) {
  const [moveTo, setMoveTo] = useState('');

  // Default to the least privileged role left, so nobody gains access by accident.
  useEffect(() => {
    if (role && targets.length) setMoveTo(String(targets[targets.length - 1].name));
  }, [role, targets]);

  if (!role) return null;

  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent
        onOpenAutoFocus={e => e.preventDefault()}
        className="sm:max-w-[480px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden"
      >
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#fee2e2] flex items-center justify-center shrink-0">
              <AlertTriangle size={20} className="text-[#dc2626]" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="font-['Cabin',sans-serif] font-bold text-[16px] text-[#0a2333]">
                Delete the {String(role.name)} role?
              </DialogTitle>
              <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#62748e] mt-1">
                {memberCount > 0
                  ? `${memberCount} ${memberCount === 1 ? 'person has' : 'people have'} this role. Choose the role they should get instead — their access changes as soon as you delete.`
                  : 'No one has this role, so nobody loses access. The role itself is gone for good.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {memberCount > 0 && (
          <div className="px-6 pt-5">
            <label className="flex flex-col gap-2">
              <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333]">
                Move {memberCount === 1 ? 'them' : 'them all'} to
              </span>
              <Select
                value={moveTo}
                onChange={setMoveTo}
                options={targets.map(t => ({ value: String(t.name), label: String(t.name) }))}
                className="h-10 rounded-lg px-3 text-[14px]"
              />
            </label>
          </div>
        )}

        <div className="flex justify-end gap-3 px-6 py-5 mt-5">
          <button
            onClick={onClose}
            className="cursor-pointer h-9 rounded-lg border border-[#d1d5dc] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333] hover:bg-[#f9fafb] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm(role.id, memberCount > 0 ? moveTo : null);
              onClose();
            }}
            className="cursor-pointer h-9 rounded-lg bg-[#dc2626] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-white hover:bg-[#b91c1c] transition-colors"
          >
            {memberCount > 0 ? `Move and delete` : 'Delete role'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
