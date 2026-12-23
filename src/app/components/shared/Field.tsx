import type { ReactNode } from 'react';
import { Info, CheckCircle, WarningCircle } from '@phosphor-icons/react';

/**
 * What the helper line is saying. `neutral` is a hint that is always there;
 * the other two are the field answering back after it has been filled in.
 */
export type FieldStatus = 'neutral' | 'success' | 'error';

/** Icon, text colour. The glyph is `currentColor`, so it follows the words. */
const HELPER: Record<FieldStatus, [typeof Info, string]> = {
  // Grey, not blue: a hint is not a status. Blue here would read as one.
  neutral: [Info, 'text-[color:var(--text-tertiary)]'],
  success: [CheckCircle, 'text-[color:var(--status-success-text)]'],
  error: [WarningCircle, 'text-[color:var(--status-error-text)]'],
};

interface FieldProps {
  /** The control's id, so the label actually points at it. */
  htmlFor: string;
  label?: string;
  /**
   * `vertical` stacks the label over the control — the shape a dialog uses.
   * `horizontal` puts it to the left in a fixed 160px column, which is how a
   * settings page reads as a list of named values rather than a form.
   */
  layout?: 'vertical' | 'horizontal';
  helper?: string;
  status?: FieldStatus;
  /** The id the helper line carries, for the control's `aria-describedby`. */
  helperId?: string;
  /**
   * The right-hand end of the helper row — a character count, and nothing
   * else. Ant's own count is positioned absolutely and lands on top of the
   * helper, so it is drawn here instead, in the flow (D68).
   */
  aside?: ReactNode;
  children: ReactNode;
}

/**
 * The label and the helper line around a control. `Input`, `Textarea` and
 * `OtpInput` all wear it, so a field looks the same whatever is in the middle
 * of it (D68).
 */
export function Field({
  htmlFor,
  label,
  layout = 'vertical',
  helper,
  status = 'neutral',
  helperId,
  aside,
  children,
}: FieldProps) {
  const [Icon, color] = HELPER[status];

  const body = (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      {children}
      {(helper || aside) && (
        <div className="flex items-start gap-3">
          {helper && (
            <span
              id={helperId}
              // Only the two answers are announced; a hint that was always
              // there is not news.
              role={status === 'error' ? 'alert' : undefined}
              className={`flex items-start gap-1.5 text-[12px] ${color}`}
            >
              <Icon size={14} className="mt-px shrink-0" />
              {helper}
            </span>
          )}
          {aside && (
            <span className="ml-auto shrink-0 text-[12px] tabular-nums text-[color:var(--text-tertiary)]">
              {aside}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (!label) return body;

  const labelEl = (
    <label
      htmlFor={htmlFor}
      className={
        layout === 'horizontal'
          ? // Body size, not the small one. Standing on its own beside the
            // field, the label is the row's name rather than a note above a
            // control, and `pt-2` lines it up with the middle of a 36px
            // control without centring it, so a textarea's label still sits
            // at the top (D69).
            "w-[160px] shrink-0 pt-2 text-[14px] text-[color:var(--text-tertiary)]"
          : "text-[12px] text-[color:var(--text-tertiary)]"
      }
    >
      {label}
    </label>
  );

  return layout === 'horizontal' ? (
    <div className="flex items-start gap-6">
      {labelEl}
      {body}
    </div>
  ) : (
    <div className="flex flex-col gap-1.5">
      {labelEl}
      {body}
    </div>
  );
}
