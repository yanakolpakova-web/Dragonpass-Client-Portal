import type { ReactNode, DragEvent } from 'react';

interface DropZoneProps {
  /** True while a dragged thing is over this surface. */
  over: boolean;
  children?: ReactNode;
  className?: string;
  onDragOver?: (e: DragEvent) => void;
  onDragLeave?: (e: DragEvent) => void;
  onDrop?: (e: DragEvent) => void;
}

/**
 * A surface that accepts a drop, and says so while something is over it: the
 * brand teal at half strength behind a 2px dashed teal line.
 *
 * **It owns the look, not the behaviour** (D142). Where a thing may be
 * dropped, what index it lands at and what happens then belong to the screen —
 * the dashboard canvas works out an insertion point from the cursor and the
 * grid, and no other surface would want that. What every drop target does
 * share is the two states, and those were written out by hand in two places
 * before this existed.
 *
 * **Teal, not navy.** A drop target is the one place the brand accent means
 * "here", rather than naming a channel or a series. Dashed, because the
 * surface is a promise rather than a thing: nothing is there yet.
 */
export function DropZone({
  over, children, className = '', onDragOver, onDragLeave, onDrop,
}: DropZoneProps) {
  return (
    <div
      className={`rounded-xl transition-colors ${
        over ? 'bg-[color:var(--surface-drop)] border-2 border-dashed border-[color:var(--brand-accent)]' : ''
      } ${className}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {children}
    </div>
  );
}

/**
 * The gap that opens where the dragged thing would land. It carries the drop
 * target's fill without its border: a line around an empty slot reads as a
 * thing of its own, and this is a space.
 */
export function DropPlaceholder({
  minHeight, className = '', ...rest
}: {
  minHeight?: number | string;
  className?: string;
  /** The canvas tags it for the FLIP animation, so pass through what is left. */
  [key: `data-${string}`]: string | undefined;
}) {
  return (
    <div
      aria-hidden
      className={`rounded-xl bg-[color:var(--surface-drop)] ${className}`}
      style={{ minHeight }}
      {...rest}
    />
  );
}
