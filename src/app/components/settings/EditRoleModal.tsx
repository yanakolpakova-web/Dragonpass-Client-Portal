import { useEffect, useState } from 'react';
import { Input } from '../shared/Input';
import { Button } from '../shared/Button';
import { Checkbox } from '../shared/Checkbox';
import { Modal, MODAL_LG } from '../shared/Modal';

import { Badge } from '../shared/Badge';
import { PERMISSION_GROUPS, ALL_PERMISSION_IDS } from './mockTeam';
import type { RoleDefinition } from './mockTeam';
import { TABLE_HEADER } from '../shared/typeStyles';

interface EditRoleModalProps {
  role: RoleDefinition | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<RoleDefinition>) => void;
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
    <Modal open onClose={() => onClose()} width={MODAL_LG} label="Edit role">
        <div className="px-6 pt-6 pb-0 shrink-0">
          <h2 className="flex items-center gap-2 font-bold text-[20px] text-[color:var(--text-primary)]">
            {isNew ? 'Create role' : 'Edit role'}
            <Badge tone="neutral">
              {role.type.toUpperCase()}
            </Badge>
          </h2>
          <p className="text-[14px] text-[color:var(--text-tertiary)]">
            {permissions.length} of {ALL_PERMISSION_IDS.length} permissions selected
          </p>
        </div>

        <div className="px-6 pt-5 pb-6 flex flex-col gap-5 overflow-y-auto">
          <label className="flex flex-col gap-2">
            <span className="font-medium text-[14px] text-[color:var(--text-primary)]">Role name</span>
            <Input
              value={name}
              onChange={setName}
              placeholder={isNew ? 'e.g. Finance' : undefined}
              className="w-full"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-medium text-[14px] text-[color:var(--text-primary)]">Description</span>
            <Input
              value={description}
              onChange={setDescription}
              placeholder={isNew ? 'What this role is for' : undefined}
              className="w-full"
            />
          </label>

          <div className="flex flex-col gap-4">
            <span className="font-medium text-[14px] text-[color:var(--text-primary)]">Permissions</span>
            {PERMISSION_GROUPS.map(group => {
              const ids = group.permissions.map(p => p.id);
              const all = ids.every(id => permissions.includes(id));
              return (
                <div key={group.group} className="rounded-lg border border-[color:var(--border-default)] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className={TABLE_HEADER}>
                      {group.group}
                    </span>
                    <button
                      onClick={() =>
                        setPermissions(prev =>
                          all ? prev.filter(id => !ids.includes(id)) : [...new Set([...prev, ...ids])],
                        )
                      }
                      className="cursor-pointer text-[12px] text-[color:var(--text-secondary)] hover:text-[color:var(--text-primary)] transition-colors"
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

        <div className="flex justify-end gap-3 px-6 py-5 border-t border-[color:var(--border-default)] shrink-0">
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!name.trim()}
            onClick={() => {
              onSave(role.id, { name: name.trim(), description, permissions });
              onClose();
            }}
          >
            {isNew ? 'Create role' : 'Save changes'}
          </Button>
        </div>
    </Modal>
  );
}
