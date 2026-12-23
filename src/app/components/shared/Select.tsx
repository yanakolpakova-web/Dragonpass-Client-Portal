import { CaretDown } from '@phosphor-icons/react';
import { Select as AntSelect } from 'antd';
import { cn } from './cn';
import { MENU_LIST_HEIGHT } from './fieldStyles';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  /** Every control in the system has a disabled state; this is Ant's. */
  disabled?: boolean;
  className?: string;
}

// The menu, the tick against the current choice and the open state all come
// from Ant now. The note this replaces said a native <select> hands its menu
// to the operating system, which draws it in its own position and ignores our
// styling - still true, and still the reason this is not one.
//
// The chevron is the one thing Ant does not supply: its own `anticon-down` is
// a different glyph from the `CaretDown` every other trigger wears,
// and it draws itself in slate-400 whatever the label does (D79). This is the
// same chevron DropdownButton passes, at the same 12px, and `antd-overrides.css`
// turns it over when the menu opens and lets it take the control's colour.
export function Select({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  disabled = false,
  className = '',
}: SelectProps) {
  return (
    <AntSelect
      value={value || undefined}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      disabled={disabled}
      suffix={<CaretDown size={14} />}
      // Ant sizes the virtual list from this, not from CSS (D106).
      listHeight={MENU_LIST_HEIGHT}
      className={cn('w-full', className)}
    />
  );
}
