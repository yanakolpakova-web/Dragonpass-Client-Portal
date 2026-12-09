import { useEffect, useRef, useState } from 'react';
import { Users, ShieldCheck, UserPlus, MoreVertical, Settings2, Mail, Copy, Trash2 } from 'lucide-react';
import { SearchInput } from '../../shared/SearchInput';
import { Badge } from '../../shared/Badge';
import { ManageMemberModal } from '../ManageMemberModal';
import { RemoveMemberDialog } from '../RemoveMemberDialog';
import { InviteMemberModal } from '../InviteMemberModal';
import { CURRENT_USER_ID, CURRENT_ROLE } from '../mockTeam';
import { useTeam } from '../TeamContext';
import { toast } from '../../shared/Toasts';
import { copyToClipboard } from '../../shared/copyToClipboard';
import type { TeamMember } from '../mockTeam';

const COLUMNS = 'grid grid-cols-[2fr_1fr_1fr_1fr_1fr_48px] gap-4 px-4';

// Each role reads as a badge, in the product's badge palette.
const ROLE_VARIANT: Record<string, 'entitlement' | 'discount' | 'inactive'> = {
  Admin: 'entitlement',
  Manager: 'discount',
  Viewer: 'inactive',
};
// Custom roles fall back to the discount tint.
const roleVariant = (role: string) => ROLE_VARIANT[role] ?? 'discount';

function StatCard({ icon, label, description, value }: { icon: React.ReactNode; label: string; description: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border border-[#e5e7eb] p-4 flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-['Cabin',sans-serif] text-[13px] text-[#62748e]">{label}</span>
      </div>
      <span className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333] leading-tight">
        {value}
      </span>
      <p className="font-['Cabin',sans-serif] text-[12px] text-[#62748e]">{description}</p>
    </div>
  );
}

// Roughly the tallest the menu gets: four items plus a divider.
const MENU_HEIGHT = 190;

function RowMenu({
  member,
  onManage,
  onResend,
  onRemove,
}: {
  member: TeamMember;
  onManage: () => void;
  onResend: () => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  // The last rows sit near the bottom of the window, so the menu opens upward
  // when there isn't room for it below the button.
  const toggle = () => {
    if (!open && ref.current) {
      const { bottom } = ref.current.getBoundingClientRect();
      setDropUp(window.innerHeight - bottom < MENU_HEIGHT);
    }
    setOpen(v => !v);
  };

  const item = "cursor-pointer w-full flex items-center gap-2 px-3 py-2 text-left text-[13px] font-['Cabin',sans-serif] hover:bg-[#f9fafb] transition-colors";

  return (
    <div ref={ref} className="relative flex justify-end">
      <button
        onClick={toggle}
        title="More actions"
        className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center hover:bg-gray-100 transition-colors"
      >
        <MoreVertical size={16} className="text-[#62748e]" />
      </button>

      {open && (
        <div className={`absolute right-0 bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50 min-w-[200px] ${dropUp ? 'bottom-full mb-1' : 'top-full mt-1'}`}>
          <button onClick={() => { setOpen(false); onManage(); }} className={`${item} text-[#0a2333]`}>
            <Settings2 size={14} className="text-[#62748e]" />
            Manage
          </button>

          {member.status === 'Invited' && (
            <button onClick={() => { setOpen(false); onResend(); }} className={`${item} text-[#0a2333]`}>
              <Mail size={14} className="text-[#62748e]" />
              Resend invitation
            </button>
          )}

          <button
            onClick={() => { setOpen(false); copyToClipboard(member.email, 'Email address copied', member.email); }}
            className={`${item} text-[#0a2333]`}
          >
            <Copy size={14} className="text-[#62748e]" />
            Copy email address
          </button>

          <div className="my-1 border-t border-[#e5e7eb]" />

          <button onClick={() => { setOpen(false); onRemove(); }} className={`${item} text-[#dc2626]`}>
            <Trash2 size={14} className="text-[#dc2626]" />
            Remove from team
          </button>
        </div>
      )}
    </div>
  );
}

export function SettingsTeamTab() {
  const { members: team, updateMember, removeMember, resendInvitation } = useTeam();
  const [search, setSearch] = useState('');
  const [managing, setManaging] = useState<TeamMember | null>(null);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [inviting, setInviting] = useState(false);

  const canManage = CURRENT_ROLE === 'Admin';

  const query = search.trim().toLowerCase();
  const members = query
    ? team.filter(m => [m.name, m.email, m.role].some(field => field.toLowerCase().includes(query)))
    : team;


  return (
    <div className="py-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">Team Management</h2>
          <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            Control who can access the platform, manage roles, and invite new team members.
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setInviting(true)}
            className="cursor-pointer shrink-0 flex items-center gap-2 h-9 rounded-lg bg-[#0a2333] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-white hover:bg-[#152c3c] transition-colors">
            <UserPlus size={14} />
            Invite member
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={<Users size={16} className="text-[#62748e]" />}
          label="Team members"
          description="Active users in your team"
          value={team.filter(m => m.status === 'Active').length}
        />
        <StatCard
          icon={<ShieldCheck size={16} className="text-[#62748e]" />}
          label="Admins"
          description="Users with admin privileges"
          value={team.filter(m => m.role === 'Admin').length}
        />
        <StatCard
          icon={<UserPlus size={16} className="text-[#62748e]" />}
          label="Invite rights"
          description="Team members who can invite"
          value={team.filter(m => m.canInvite).length}
        />
      </div>

      <div className="flex items-center justify-between gap-4 mb-3">
        <h3 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333]">Team members</h3>
        <div className="w-full max-w-xs">
          <SearchInput value={search} onChange={setSearch} placeholder="Search team members..." />
        </div>
      </div>

      {/* overflow-visible so a row menu can escape the card */}
      <div className="bg-white rounded-xl border border-[#e5e7eb]">
        <div className={`${COLUMNS} py-3 border-b border-[#e5e7eb] bg-[#f9fafb] rounded-t-xl`}>
          {['Member', 'Role', 'Invite rights', 'Status', 'Last active', ''].map((h, i) => (
            <span key={i} className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider">
              {h}
            </span>
          ))}
        </div>

        {members.map(m => (
          <div key={m.id} className={`${COLUMNS} py-3 border-b border-[#e5e7eb] last:border-b-0 items-center hover:bg-[#f9fafb] transition-colors`}>
            <div className="min-w-0">
              <span className="block font-['Cabin',sans-serif] font-medium text-[13px] text-[#0a2333] truncate">
                {m.name}
                {m.id === CURRENT_USER_ID && (
                  <span className="font-['Cabin',sans-serif] font-normal text-[12px] text-[#9ca3af]"> (you)</span>
                )}
              </span>
              <span className="block font-['Cabin',sans-serif] text-[12px] text-[#6a7282] truncate">
                {m.email}
              </span>
              {m.status === 'Invited' && m.invitedAt && (
                <span className="block font-['Cabin',sans-serif] text-[11px] text-[#9ca3af] truncate">
                  Invitation sent {m.invitedAt}
                </span>
              )}
            </div>

            <span>
              <Badge variant={roleVariant(m.role)}>{m.role.toUpperCase()}</Badge>
            </span>

            <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">
              {m.canInvite ? 'Yes' : 'No'}
            </span>

            <span>
              <Badge variant={m.status === 'Active' ? 'active' : 'pending'}>
                {m.status.toUpperCase()}
              </Badge>
            </span>

            <span className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">{m.lastActive}</span>

            {canManage ? (
              <RowMenu
                member={m}
                onManage={() => setManaging(m)}
                onResend={() => {
                  resendInvitation(m.id);
                  toast.success('Invitation resent', { description: m.email });
                }}
                onRemove={() => setRemoving(m)}
              />
            ) : (
              <span />
            )}
          </div>
        ))}

        {members.length === 0 && (
          <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] px-4 py-6 text-center">
            No team members match "{search}"
          </p>
        )}
      </div>

      <InviteMemberModal open={inviting} onClose={() => setInviting(false)} />
      <ManageMemberModal member={managing} onClose={() => setManaging(null)} onSave={updateMember} />
      <RemoveMemberDialog
        member={removing}
        onClose={() => setRemoving(null)}
        onConfirm={removeMember}
      />
    </div>
  );
}
