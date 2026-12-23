import { useId } from 'react';
import { Input as AntInput } from 'antd';
import { Field } from './Field';
import type { FieldStatus } from './Field';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  /** How many boxes. Six unless the code that is being sent is a different length. */
  length?: number;
  /** Fires when the last box is filled, so the form can check the code without a button. */
  onComplete?: (value: string) => void;
  label?: string;
  layout?: 'vertical' | 'horizontal';
  helper?: string;
  status?: FieldStatus;
  disabled?: boolean;
}

/**
 * A one-time code, one box per character (D68). Paste fills every box at once
 * and the caret lands wherever it has to; that is Ant's behaviour and we keep
 * it.
 *
 * It is not a password: a code is read off another screen and typed once, so
 * there is nothing to hide and no eye.
 */
export function OtpInput({
  value,
  onChange,
  length = 6,
  onComplete,
  label,
  layout,
  helper,
  status = 'neutral',
  disabled = false,
}: OtpInputProps) {
  const id = useId();
  const helperId = helper ? `${id}-helper` : undefined;

  return (
    <Field htmlFor={id} label={label} layout={layout} helper={helper} status={status} helperId={helperId}>
      <AntInput.OTP
        value={value}
        onChange={onComplete}
        onInput={chars => onChange(chars.join(''))}
        length={length}
        status={status === 'error' ? 'error' : undefined}
        disabled={disabled}
      />
    </Field>
  );
}
