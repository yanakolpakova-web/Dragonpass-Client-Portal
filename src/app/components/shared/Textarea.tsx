import { useId } from 'react';
import { Input as AntInput } from 'antd';
import { cn } from './cn';
import { Field } from './Field';
import type { FieldStatus } from './Field';

interface TextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** How tall it starts. It does not grow on its own — a form should not reflow as it is typed in. */
  rows?: number;
  maxLength?: number;
  /** `n / 200` at the right-hand end of the helper row. Only where a limit is real. */
  showCount?: boolean;
  label?: string;
  layout?: 'vertical' | 'horizontal';
  helper?: string;
  status?: FieldStatus;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

/**
 * More than a line of text — a note on an order, a description, a reason. It
 * is `Input`'s taller twin and wears the same label and helper (D68).
 *
 * Use it when the answer is prose. A name, an address or a number is an
 * `Input`, however long the value gets.
 */
export function Textarea({
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength,
  showCount = false,
  label,
  layout,
  helper,
  status = 'neutral',
  disabled = false,
  className = '',
  ...aria
}: TextareaProps) {
  const id = useId();
  const helperId = helper ? `${id}-helper` : undefined;

  return (
    <Field
      htmlFor={id}
      label={label}
      layout={layout}
      helper={helper}
      status={status}
      helperId={helperId}
      aside={showCount && maxLength ? `${value.length} / ${maxLength}` : undefined}
    >
      <AntInput.TextArea
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        status={status === 'error' ? 'error' : undefined}
        disabled={disabled}
        aria-describedby={helperId}
        className={cn('w-full', className)}
        {...aria}
      />
    </Field>
  );
}
