import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { FIELD_BASE } from '../shared/fieldStyles';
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
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent
        onOpenAutoFocus={e => e.preventDefault()}
        className="sm:max-w-[520px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden"
      >
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333]">
            Invite a team member
          </DialogTitle>
          <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            They'll get an email invitation and appear in the table as Invited until they accept.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={e => { e.preventDefault(); if (looksLikeEmail && !alreadyHere) send(); }}
          className="px-6 pt-5 flex flex-col gap-5"
        >
          <label className="flex flex-col gap-2">
            <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333]">
              Email address
            </span>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="name@company.com"
              className={`${FIELD_BASE} h-10 w-full rounded-lg px-3 text-[14px]`}
            />
            {error && (
              <span className="font-['Cabin',sans-serif] text-[12px] text-[#dc2626]">{error}</span>
            )}
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333]">Role</span>
            <Select
              value={role}
              onChange={setRole}
              options={roles.map(r => ({ value: String(r.name), label: String(r.name) }))}
              className="h-10 rounded-lg px-3 text-[14px]"
            />
            {selectedRole && (
              <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
                {selectedRole.description}
              </span>
            )}
          </label>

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

          <div className="flex justify-end gap-3 -mx-6 px-6 py-5 mt-0 border-t border-[#e5e7eb]">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer h-9 rounded-lg border border-[#d1d5dc] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333] hover:bg-[#f9fafb] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!looksLikeEmail || alreadyHere}
              className="cursor-pointer h-9 rounded-lg bg-[#0a2333] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-white hover:bg-[#152c3c] transition-colors disabled:cursor-not-allowed disabled:bg-[#e5e7eb] disabled:text-[#9ca3af]"
            >
              Send invitation
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
