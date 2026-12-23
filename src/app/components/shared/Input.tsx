import { useId } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Input as AntInput } from 'antd';
import { cn } from './cn';
import { Field } from './Field';
import type { FieldStatus } from './Field';

interface InputProps {
  /** A number field holds a number; everything else holds a string. */
  value: string | number;
  /** The value, not the event — the same shape `Select` and `SearchInput` use. */
  onChange: (value: string) => void;
  placeholder?: string;
  /**
   * `text` unless the browser should help: `email` for an address, `tel` for
   * a phone number, `number` for a quantity, `password` for a secret — each
   * one changes the keyboard a phone offers, and `password` also gets the eye
   * that shows what was typed. Anything more specialised belongs in its own
   * component: a day is a `DatePicker`, never the browser's calendar (D191).
   */
  type?: 'text' | 'email' | 'tel' | 'number' | 'password';
  /** The range the browser enforces on a `number`. */
  min?: number | string;
  max?: number | string;
  /** The most characters the field will take, where a name has to fit a column. */
  maxLength?: number;
  label?: string;
  /** Label above the control, or to its left in a 160px column. */
  layout?: 'vertical' | 'horizontal';
  /** The line under the field: a hint, or what the field made of what it got. */
  helper?: string;
  /**
   * `error` turns the border red as well, because the form cannot go on.
   * `success` colours the helper line and nothing else — a green outline on a
   * field that is simply correct is noise (D68).
   */
  status?: FieldStatus;
  disabled?: boolean;
  /** Enter inside the field, where the form acts on it rather than submitting. */
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  /** A glyph inside the field, before the text. 14px, like every inline icon. */
  prefix?: ReactNode;
  /** A unit after the text — `%`, `items`. A word, not a control. */
  suffix?: ReactNode;
  /**
   * `small` is 28px, for a field inside a table row or a dense panel. The
   * default is the 36px every other control is.
   */
  size?: 'small' | 'middle';
  className?: string;
  'aria-label'?: string;
}

/**
 * A text field, with its label and its helper line. The wrapper exists for the
 * same reason `Modal` and `Drawer` do: so the product names one thing and gets
 * the same field everywhere, rather than twelve files each importing Ant's
 * directly (D67).
 *
 * Nothing about the look lives here. The border, its hover, the focus ring and
 * the disabled fill all come from the Input section of the theme, which is why
 * a field and the outline button beside it move together.
 */
export function Input({
  value,
  onChange,
  placeholder,
  type = 'text',
  min,
  max,
  maxLength,
  label,
  layout,
  helper,
  status = 'neutral',
  disabled = false,
  onKeyDown,
  prefix,
  suffix,
  size = 'middle',
  className = '',
  ...aria
}: InputProps) {
  const id = useId();
  const helperId = helper ? `${id}-helper` : undefined;
  // Ant knows error and warning; success is ours and lives in the helper line.
  const Control = type === 'password' ? AntInput.Password : AntInput;

  return (
    <Field htmlFor={id} label={label} layout={layout} helper={helper} status={status} helperId={helperId}>
      <Control
        id={id}
        type={type === 'password' ? undefined : type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        min={min}
        max={max}
        maxLength={maxLength}
        status={status === 'error' ? 'error' : undefined}
        disabled={disabled}
        onKeyDown={onKeyDown}
        prefix={prefix}
        // A password field's own suffix is the eye that shows what was typed,
        // so nothing else may sit there.
        suffix={type === 'password' ? undefined : suffix}
        size={size}
        aria-describedby={helperId}
        className={cn('w-full', className)}
        {...aria}
      />
    </Field>
  );
}
