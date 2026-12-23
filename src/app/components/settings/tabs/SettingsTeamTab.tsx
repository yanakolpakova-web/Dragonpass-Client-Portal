import { useState } from 'react';
import { ActionMenu } from '../../shared/ActionMenu';
import { IconButton } from '../../shared/IconButton';
import { Button } from '../../shared/Button';
import { Users, ShieldCheck, UserPlus, DotsThreeVertical, SlidersHorizontal, Envelope, Copy, Trash } from '@phosphor-icons/react';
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
import { Card } from '../../shared/Card';
import { BODY_STRONG, CAPTION } from '../../shared/typeStyles';
import { Table, type Column } from '../../shared/Table';

function StatCard({ icon, label, description, value }: { icon: React.ReactNode; label: string; description: string; value: number }) {
  return (
    <Card>
      <div className="p-4 flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-[14px] text-[color:var(--text-tertiary)]">{label}</span>
      </div>
      <span className="font-bold text-[24px] text-[color:var(--text-primary)] leading-tight">
        {value}
      </span>
      <p className="text-[12px] text-[color:var(--text-tertiary)]">{description}</p>
    </div>
    </Card>
  );
}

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
  return (
    <div className="flex justify-end">
      <ActionMenu
        items={[
          { label: 'Manage', icon: SlidersHorizontal, onClick: onManage },
          ...(member.status === 'Invited'
            ? [{ label: 'Resend invitation', icon: Envelope, onClick: onResend }]
            : []),
          {
            label: 'Copy email address',
            icon: Copy,
            onClick: () => copyToClipboard(member.email, 'Email address copied', member.email),
          },
          { label: 'Remove from team', icon: Trash, onClick: onRemove, danger: true },
        ]}
      >
        <IconButton
          icon={DotsThreeVertical}
          variant="text"
          title="More actions"
          aria-label="More actions"
          className="-my-0.5"
        />
      </ActionMenu>
    </div>
  );
}

const COLUMNS: Column<TeamMember>[] = [
  {
    title: 'Member',
    width: 236,
    grow: 2,
    pinned: 'left',
    cell: m => (
      <>
        <div className={`${BODY_STRONG} truncate`}>
          {m.name}
          {m.id === CURRENT_USER_ID && <span className={`${CAPTION} font-normal`}> (you)</span>}
        </div>
        <div className={`${CAPTION} truncate`}>{m.email}</div>
        {m.status === 'Invited' && m.invitedAt && (
          <div className={`${CAPTION} truncate`}>Invitation sent {m.invitedAt}</div>
        )}
      </>
    ),
  },
  // A role is a classification, not a state, and badge colour now means state
  // (Yana, 11 Dec). So every role reads in the stateless tone rather than
  // picking a hue that would claim Admin is healthier than Viewer.
  { title: 'Role', width: 142, cell: m => <Badge tone="neutral">{m.role}</Badge> },
  { title: 'Invite rights', width: 126, cell: m => (m.canInvite ? 'Yes' : 'No') },
  {
    title: 'Status',
    width: 126,
    cell: m => <Badge tone={m.status === 'Active' ? 'success' : 'warning'}>{m.status.toUpperCase()}</Badge>,
  },
  { title: 'Last active', width: 126, cell: m => m.lastActive },
];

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

  const columns: Column<TeamMember>[] = canManage
    ? [
        ...COLUMNS,
        {
          title: '',
          width: 69,
          grow: 0,
          pinned: 'right',
          cell: m => (
            <RowMenu
              member={m}
              onManage={() => setManaging(m)}
              onResend={() => {
                resendInvitation(m.id);
                toast.success('Invitation resent', { description: m.email });
              }}
              onRemove={() => setRemoving(m)}
            />
          ),
        },
      ]
    : COLUMNS;

  return (
    <div className="py-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="font-bold text-[24px] text-[color:var(--text-primary)]">Team Management</h2>
          <p className="text-[14px] text-[color:var(--text-tertiary)]">
            Control who can access the platform, manage roles, and invite new team members.
          </p>
        </div>
        {canManage && (
          <Button icon={UserPlus} iconLeft onClick={() => setInviting(true)} className="shrink-0">
            Invite member
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={<Users size={16} className="text-[color:var(--text-tertiary)]" />}
          label="Team members"
          description="Active users in your team"
          value={team.filter(m => m.status === 'Active').length}
        />
        <StatCard
          icon={<ShieldCheck size={16} className="text-[color:var(--text-tertiary)]" />}
          label="Admins"
          description="Users with admin privileges"
          value={team.filter(m => m.role === 'Admin').length}
        />
        <StatCard
          icon={<UserPlus size={16} className="text-[color:var(--text-tertiary)]" />}
          label="Invite rights"
          description="Team members who can invite"
          value={team.filter(m => m.canInvite).length}
        />
      </div>

      <div className="flex items-center justify-between gap-4 mb-3">
        <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">Team members</h3>
        <div className="w-full max-w-xs">
          <SearchInput value={search} onChange={setSearch} placeholder="Search team members..." />
        </div>
      </div>

      <Table
        columns={columns}
        rows={members}
        rowKey={m => m.id}
        empty={`No team members match "${search}"`}
      />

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
