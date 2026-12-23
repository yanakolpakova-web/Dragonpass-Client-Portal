import { useEffect, useState } from 'react';
import { Button } from '../shared/Button';
import { Switch } from '../shared/Switch';
import { Input } from '../shared/Input';
import { Modal, MODAL_LG } from '../shared/Modal';

import { Select } from '../shared/Select';
import { useTeam } from './TeamContext';

interface InviteMemberModalProps {
  open: boolean;
  onClose: () => void;
}

export function InviteMemberModal({ open, onClose }: InviteMemberModalProps) {
  const { roles, members, inviteMember } = useTeam();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [canInvite, setCanInvite] = useState(false);

  // Start from the least privileged role each time the dialog is opened.
  useEffect(() => {
    if (open) {
      setEmail('');
      setCanInvite(false);
      setRole(String(roles[roles.length - 1]?.name ?? ''));
    }
  }, [open, roles]);

  if (!open) return null;

  const trimmed = email.trim();
  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  const alreadyHere = members.some(m => m.email.toLowerCase() === trimmed.toLowerCase());
  const error = trimmed && !looksLikeEmail
    ? 'Enter a valid email address'
    : alreadyHere
      ? 'Someone with this address is already on the team'
      : '';

  const selectedRole = roles.find(r => String(r.name) === role);

  const send = () => {
    inviteMember({ email: trimmed, role, canInvite });
    onClose();
  };

  return (
    <Modal open onClose={() => onClose()} width={MODAL_LG} label="Invite member">
        <div className="px-6 pt-6 pb-0">
          <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">
            Invite a team member
          </h2>
          <p className="text-[14px] text-[color:var(--text-tertiary)]">
            They'll get an email invitation and appear in the table as Invited until they accept.
          </p>
        </div>

        <form
          onSubmit={e => { e.preventDefault(); if (looksLikeEmail && !alreadyHere) send(); }}
          className="px-6 pt-5 flex flex-col gap-5"
        >
          <label className="flex flex-col gap-2">
            <span className="font-medium text-[14px] text-[color:var(--text-primary)]">
              Email address
            </span>
            <Input
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="name@company.com"
              helper={error || undefined}
              status={error ? 'error' : 'neutral'}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-medium text-[14px] text-[color:var(--text-primary)]">Role</span>
            <Select
              value={role}
              onChange={setRole}
              options={roles.map(r => ({ value: String(r.name), label: String(r.name) }))}
            />
            {selectedRole && (
              <span className="text-[12px] text-[color:var(--text-tertiary)]">
                {selectedRole.description}
              </span>
            )}
          </label>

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

          <div className="flex justify-end gap-3 -mx-6 px-6 py-5 mt-0 border-t border-[color:var(--border-default)]">
            <Button variant="outlined" onClick={onClose}>
              Cancel
            </Button>
            <Button htmlType="submit" disabled={!looksLikeEmail || alreadyHere}>
              Send invitation
            </Button>
          </div>
        </form>
    </Modal>
  );
}
