import { MagnifyingGlass, XCircle } from '@phosphor-icons/react';
import { Input } from 'antd';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Every control in the system has a disabled state; this is Ant's. */
  disabled?: boolean;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  disabled = false,
  className = '',
}: SearchInputProps) {
  return (
    <Input
      allowClear={{
          clearIcon: (
            <XCircle
              size={14}
              weight="fill"
              className="text-[color:var(--icon-secondary)] hover:text-[color:var(--icon-primary)] transition-colors"
            />
          ),
        }}
      value={value}
      placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      prefix={<MagnifyingGlass size={14} className="text-[color:var(--text-tertiary)]" />}
      className={className}
    />
  );
}
