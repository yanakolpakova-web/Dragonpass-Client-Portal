import type { KeyboardEvent, ReactNode } from 'react';
import { Card as AntCard } from 'antd';
import { cn } from './cn';

interface CardProps {
  children: ReactNode;
  /**
   * Makes the card respond to a click, with the keyboard as well, and gives
   * its surface and border the states below.
   */
  onClick?: () => void;
  /**
   * How the card sits in its parent — `h-full` in a dashboard cell, a width
   * in a grid. Never for its contents: those are a layer of their own,
   * inside.
   */
  className?: string;
  'aria-label'?: string;
}

// The card is a shape, not a container with opinions about what is in it
// (Yana, 16 Dec — D81). It says four things and no more:
//
//   the surface        white
//   the border         1px, border.default
//   the corner         12px, and the card clips, so whatever sits against the
//                      edge follows the curve instead of squaring it off
//   the states         only when it can be clicked
//
// Everything else — padding, a header row, where the actions go, a table, a
// chart, a pagination bar — is a layer inside it. A table is not a card: a
// card can hold one, the same way it holds a chart.
//
// All four come from the Card section of the theme. A clickable card is a div
// with `role="button"`, never a `<button>`: a widget holds its own remove and
// export buttons, and a button cannot contain one.
//
// These cards carry their own content rather than Ant's `title`, so they
// render head-less. That is why the head/body spacing rule in antd-overrides
// is scoped to a body that follows a head — without that it would put this
// card's contents 4px from its top edge.
const INTERACTIVE =
  'cursor-pointer transition-colors ' +
  'hover:border-[color:var(--border-pressed)]/30 hover:bg-[color:var(--surface-hover)] ' +
  'active:border-[color:var(--border-pressed)] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--border-pressed)]';

export function Card({ children, onClick, className = '', 'aria-label': ariaLabel }: CardProps) {
  const handleKeyDown = onClick
    ? (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }
    : undefined;

  return (
    <AntCard
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      className={cn('overflow-hidden', onClick && INTERACTIVE, className)}
      classNames={{ body: 'p-0' }}
    >
      {children}
    </AntCard>
  );
}
