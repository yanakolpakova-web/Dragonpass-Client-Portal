import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { FIELD_BASE } from '../shared/fieldStyles';
import { Badge } from '../shared/Badge';
import { PERMISSION_GROUPS, ALL_PERMISSION_IDS } from './mockTeam';
import type { RoleDefinition } from './mockTeam';

interface EditRoleModalProps {
  role: RoleDefinition | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<RoleDefinition>) => void;
}

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer py-1">
      <span
        onClick={() => onChange(!checked)}
        className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center transition-colors ${
          checked ? 'bg-[#0a2333] border-[#0a2333]' : 'bg-white border-[#e5e7eb]'
        }`}
      >
        {checked && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4l2.5 2.5L9 1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">{label}</span>
    </label>
  );
}

export function EditRoleModal({ role, onClose, onSave }: EditRoleModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (role) {
      setName(String(role.name));
      setDescription(role.description);
      setPermissions(role.permissions);
    }
  }, [role]);

  if (!role) return null;

  const isNew = !role.id;

  const toggle = (id: string) =>
    setPermissions(prev => (prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]));

  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent
        onOpenAutoFocus={e => e.preventDefault()}
        className="sm:max-w-[620px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        <DialogHeader className="px-6 pt-6 pb-0 shrink-0">
          <DialogTitle className="flex items-center gap-2 font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333]">
            {isNew ? 'Create role' : 'Edit role'}
            <Badge variant={role.type === 'Custom' ? 'discount' : 'inactive'}>
              {role.type.toUpperCase()}
            </Badge>
          </DialogTitle>
          <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            {permissions.length} of {ALL_PERMISSION_IDS.length} permissions selected
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pt-5 pb-6 flex flex-col gap-5 overflow-y-auto">
          <label className="flex flex-col gap-2">
            <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333]">Role name</span>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={isNew ? 'e.g. Finance' : undefined}
              className={`${FIELD_BASE} h-10 w-full rounded-lg px-3 text-[14px]`}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333]">Description</span>
            <input
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={isNew ? 'What this role is for' : undefined}
              className={`${FIELD_BASE} h-10 w-full rounded-lg px-3 text-[14px]`}
            />
          </label>

          <div className="flex flex-col gap-4">
            <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333]">Permissions</span>
            {PERMISSION_GROUPS.map(group => {
              const ids = group.permissions.map(p => p.id);
              const all = ids.every(id => permissions.includes(id));
              return (
                <div key={group.group} className="rounded-lg border border-[#e5e7eb] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider">
                      {group.group}
                    </span>
                    <button
                      onClick={() =>
                        setPermissions(prev =>
                          all ? prev.filter(id => !ids.includes(id)) : [...new Set([...prev, ...ids])],
                        )
                      }
                      className="cursor-pointer font-['Cabin',sans-serif] text-[12px] text-[#45556c] hover:text-[#0a2333] transition-colors"
                    >
                      {all ? 'Clear all' : 'Select all'}
                    </button>
                  </div>
                  {group.permissions.map(p => (
                    <Checkbox
                      key={p.id}
                      label={p.label}
                      checked={permissions.includes(p.id)}
                      onChange={() => toggle(p.id)}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-5 border-t border-[#e5e7eb] shrink-0">
          <button
            onClick={onClose}
            className="cursor-pointer h-9 rounded-lg border border-[#d1d5dc] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333] hover:bg-[#f9fafb] transition-colors"
          >
            Cancel
          </button>
          <button
            disabled={!name.trim()}
            onClick={() => {
              onSave(role.id, { name: name.trim(), description, permissions });
              onClose();
            }}
            className="cursor-pointer h-9 rounded-lg bg-[#0a2333] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-white hover:bg-[#152c3c] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isNew ? 'Create role' : 'Save changes'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
