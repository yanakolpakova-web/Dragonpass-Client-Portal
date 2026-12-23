import type { ReactNode } from 'react';
import { Tooltip as AntTooltip } from 'antd';

interface TooltipProps {
  /** What it says. Left out or empty, no tooltip opens at all. */
  content?: ReactNode;
  placement?: 'top' | 'right' | 'bottom' | 'left';
  /** One element that takes a ref and the pointer's events — a button, a span. */
  children: ReactNode;
}

/**
 * A few words about the thing under the cursor. Never the only place something
 * is said: it does not exist on a touch screen.
 *
 * Ant's underneath (D190). The fill, the text and the 280px width come from
 * the Tooltip section of the theme.
 */
export function Tooltip({ content, placement = 'top', children }: TooltipProps) {
  return (
    <AntTooltip title={content} placement={placement}>
      {children}
    </AntTooltip>
  );
}
