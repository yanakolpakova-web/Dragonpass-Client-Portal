import { Warning } from '@phosphor-icons/react';
import { Button } from '../shared/Button';
import { Modal, MODAL_SM } from '../shared/Modal';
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
    <Modal open onClose={onClose} width={MODAL_SM} label={`Remove ${member.name} from the team?`}>
      <div className="px-6 pt-6 pb-0">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[color:var(--status-error-bg-default)] flex items-center justify-center shrink-0">
              <Warning size={20} className="text-[color:var(--status-error-text)]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">
                Remove {member.name} from the team?
              </h2>
              <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
                {invited
                  ? `Their invitation will be cancelled and ${member.email} will no longer be able to join this space.`
                  : `${member.name} will immediately lose access to this space, including every dashboard, benefit and order in it. You can invite them again later.`}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-5 mt-5">
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm(member.id);
              onClose();
            }}
          >
            {invited ? 'Cancel invitation' : 'Remove from team'}
          </Button>
        </div>
    </Modal>
  );
}
