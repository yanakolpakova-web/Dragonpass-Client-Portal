import type { CSSProperties, ReactNode } from 'react';
import { Alert as AntAlert } from 'antd';
import { CheckCircle, Warning, WarningCircle, Info } from '@phosphor-icons/react';

export type AlertTone = 'success' | 'info' | 'warning' | 'error';

const GLYPH = {
  success: CheckCircle,
  info: Info,
  warning: Warning,
  error: WarningCircle,
} as const;

interface AlertProps {
  tone?: AlertTone;
  children: ReactNode;
  /** A second line under the first, for an alert that needs more than a sentence. */
  description?: ReactNode;
  /** A button or link on the right. */
  action?: ReactNode;
  onClose?: () => void;
  /**
   * A strip across the whole window, square-cornered, with a rule under it
   * rather than a border around it. For a condition of the whole product - test
   * data is on screen - and not of one block (D184).
   */
  banner?: boolean;
  className?: string;
}

/**
 * A message that stays on screen beside the thing it is about (D144).
 *
 * **It is not a toast.** A toast reports what just happened and removes itself;
 * an alert states a condition and stays until the condition does — usage data
 * lags by a day, these are test credentials, the batch will email users when
 * it finishes. If missing it would cost the reader something, it is an alert.
 *
 * It takes the **panel** fill, a step lighter than a badge, with the tone's
 * border and text. The three hand-rolled strips this replaced had drifted
 * apart on every one of those: two radii, two text sizes, and blue-200 against
 * blue-300 on the border.
 */
export function Alert({
  tone = 'info', children, description, action, onClose, banner, className,
}: AlertProps) {
  const Glyph = GLYPH[tone];
  return (
    <AntAlert
      type={tone}
      banner={banner}
      className={className}
      style={banner ? ({ '--dp-banner-line': `var(--status-${tone}-border-default)` } as CSSProperties) : undefined}
      title={children}
      description={description}
      action={action}
      showIcon
      icon={<Glyph size={16} />}
      closable={onClose ? { closeIcon: true } : false}
      onClose={onClose}
    />
  );
}
