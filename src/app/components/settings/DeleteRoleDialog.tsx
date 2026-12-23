import { useEffect, useState } from 'react';
import { Warning } from '@phosphor-icons/react';
import { Button } from '../shared/Button';
import { Modal, MODAL_SM } from '../shared/Modal';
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
    <Modal open onClose={() => onClose()} width={MODAL_SM} label="Delete role">
        <div className="px-6 pt-6 pb-0">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[color:var(--status-error-bg-default)] flex items-center justify-center shrink-0">
              <Warning size={20} className="text-[color:var(--status-error-text)]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">
                Delete the {String(role.name)} role?
              </h2>
              <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
                {memberCount > 0
                  ? `${memberCount} ${memberCount === 1 ? 'person has' : 'people have'} this role. Choose the role they should get instead — their access changes as soon as you delete.`
                  : 'No one has this role, so nobody loses access. The role itself is gone for good.'}
              </p>
            </div>
          </div>
        </div>

        {memberCount > 0 && (
          <div className="px-6 pt-5">
            <label className="flex flex-col gap-2">
              <span className="font-medium text-[14px] text-[color:var(--text-primary)]">
                Move {memberCount === 1 ? 'them' : 'them all'} to
              </span>
              <Select
                value={moveTo}
                onChange={setMoveTo}
                options={targets.map(t => ({ value: String(t.name), label: String(t.name) }))}
              />
            </label>
          </div>
        )}

        <div className="flex justify-end gap-3 px-6 py-5 mt-5">
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm(role.id, memberCount > 0 ? moveTo : null);
              onClose();
            }}
          >
            {memberCount > 0 ? `Move and delete` : 'Delete role'}
          </Button>
        </div>
    </Modal>
  );
}
