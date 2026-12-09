import { useState } from 'react';
import { Select } from '../../shared/Select';
import { FIELD_BASE, FIELD_READONLY } from '../../shared/fieldStyles';
import { useTeam } from '../TeamContext';
import { CURRENT_USER_ID } from '../mockTeam';

const TIME_ZONES = [
  'London (UTC+00:00)',
  'Dublin (UTC+00:00)',
  'Paris (UTC+01:00)',
  'Dubai (UTC+04:00)',
  'Singapore (UTC+08:00)',
  'Hong Kong (UTC+08:00)',
  'New York (UTC-05:00)',
  'São Paulo (UTC-03:00)',
];

const fieldClass = `${FIELD_BASE} h-11 w-full sm:flex-1 rounded-lg px-3 text-[14px]`;
const readOnlyClass = `${FIELD_READONLY} h-11 w-full sm:flex-1 rounded-lg px-3 text-[14px]`;

// Labels sit in a fixed column so every field starts at the same x.
const labelClass =
  "font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333] sm:w-[200px] sm:shrink-0";

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  readOnly = false,
  hint,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  type?: string;
  readOnly?: boolean;
  hint?: string;
}) {
  if (readOnly) {
    return (
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6" title={hint}>
        <span className={labelClass}>{label}</span>
        <div className={readOnlyClass}>{value}</div>
      </div>
    );
  }

  return (
    <label className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
      <span className={labelClass}>{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange?.(e.target.value)}
        className={fieldClass}
      />
    </label>
  );
}

export function SettingsGeneralTab() {
  const [org, setOrg] = useState('UAT Test');
  const [email, setEmail] = useState('alex.morgan@dragonpass.com');
  const [phone, setPhone] = useState('');
  const [userName, setUserName] = useState('alex.morgan');
  const [timeZone, setTimeZone] = useState(TIME_ZONES[0]);

  // Read-only, and read from the same place the Team tab writes to, so the
  // two can never disagree about what the signed-in person is.
  const { members } = useTeam();
  const role = members.find(m => m.id === CURRENT_USER_ID)?.role ?? '';

  return (
    <div className="py-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">General Settings</h2>
          <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            Customize your branding and client account profile.
          </p>
        </div>
        <button className="cursor-pointer shrink-0 h-9 rounded-lg bg-[#0a2333] px-4 font-['Cabin',sans-serif] font-medium text-[14px] text-white hover:bg-[#152c3c] transition-colors">
          Save changes
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#e5e7eb] p-6">
        <div className="flex flex-col gap-5">
          <Field
            label="Organization Name"
            value={org}
            onChange={setOrg}
            placeholder="Add your organization name"
          />
          <Field
            label="Primary Contact Email"
            value={email}
            onChange={setEmail}
            placeholder="Add a contact email"
            type="email"
          />
          <Field
            label="Telephone"
            value={phone}
            onChange={setPhone}
            placeholder="Add a contact number"
            type="tel"
          />
          <Field
            label="User Name"
            value={userName}
            onChange={setUserName}
            placeholder="Add a user name"
          />
          <Field
            label="Role"
            value={role}
            readOnly
            hint="Your role is set by an admin on the Team tab"
          />

          <label className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
            <span className={labelClass}>Default Time Zone</span>
            <div className="w-full sm:flex-1">
              <Select
                value={timeZone}
                onChange={setTimeZone}
                options={TIME_ZONES.map(tz => ({ value: tz, label: tz }))}
                className="h-11 rounded-lg px-3 text-[14px]"
              />
            </div>
          </label>
        </div>

      </div>
    </div>
  );
}
