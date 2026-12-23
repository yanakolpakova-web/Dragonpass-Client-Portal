import type { ReactNode } from 'react';
import { Checkbox as AntCheckbox } from 'antd';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** The text beside the box. Clicking it toggles, which is most of the point. */
  label?: ReactNode;
  disabled?: boolean;
  /**
   * Some of the things under this one are checked and some are not — a
   * permission group where two of five are on. Drawn as a bar, not a tick.
   */
  indeterminate?: boolean;
  /** The surface around it, where the whole panel is what you click. Never the box itself. */
  className?: string;
}

/**
 * One thing in a set, where any number may be chosen — a permission on a role.
 * Where exactly one must be chosen and the set is small, that is a
 * `SegmentedToggle`; where it is long, a `DropdownButton`.
 *
 * Ant's underneath. The one it replaced drew its own box and its own tick as
 * an inline SVG, and had two faults that only an `<input>` fixes: the label
 * was dead to the mouse (the click sat on the box alone), and the whole
 * control was dead to the keyboard — no input, no `tabIndex`, so Tab walked
 * straight past every permission in the role editor (D128).
 */
export function Checkbox({ checked, onChange, label, disabled, indeterminate, className }: CheckboxProps) {
  return (
    <AntCheckbox
      checked={checked}
      disabled={disabled}
      indeterminate={indeterminate}
      className={className}
      onChange={e => onChange(e.target.checked)}
    >
      {label}
    </AntCheckbox>
  );
}
