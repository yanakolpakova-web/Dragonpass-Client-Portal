import { AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import type { TeamMember } from './mockTeam';

interface RemoveMemberDialogProps {
  member: TeamMember | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

export function RemoveMemberDialog({ member, onClose, onConfirm }: RemoveMemberDialogProps) {
  if (!member) return null;

  const invited = member.status === 'Invited';

  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent
        onOpenAutoFocus={e => e.preventDefault()}
        className="sm:max-w-[460px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden"
      >
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#fee2e2] flex items-center justify-center shrink-0">
              <AlertTriangle size={20} className="text-[#dc2626]" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="font-['Cabin',sans-serif] font-bold text-[16px] text-[#0a2333]">
                Remove {member.name} from the team?
              </DialogTitle>
              <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#62748e] mt-1">
                {invited
                  ? `Their invitation will be cancelled and ${member.email} will no longer be able to join this space.`
                  : `${member.name} will immediately lose access to this space, including every dashboard, benefit and order in it. You can invite them again later.`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex justify-end gap-3 px-6 py-5 mt-5">
          <button
            onClick={onClose}
            className="cursor-pointer h-9 rounded-lg border border-[#d1d5dc] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333] hover:bg-[#f9fafb] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm(member.id);
              onClose();
            }}
            className="cursor-pointer h-9 rounded-lg bg-[#dc2626] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-white hover:bg-[#b91c1c] transition-colors"
          >
            {invited ? 'Cancel invitation' : 'Remove from team'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
