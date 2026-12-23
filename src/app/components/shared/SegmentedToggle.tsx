import type { ReactNode } from 'react';
import { Segmented } from 'antd';

export interface Segment<T extends string> {
  value: T;
  label: string;
  /** A count shown after the label, as plain text. */
  count?: ReactNode;
}

interface SegmentedToggleProps<T extends string> {
  options: Segment<T>[];
  value: T;
  /** Left out while a toggle is still a placeholder: the segments then don't respond. */
  onChange?: (value: T) => void;
  ariaLabel: string;
}

// One of a short, fixed set - two or three ways of reading the same screen,
// not a filter with an off state. Size, surface, the selected segment and the
// text colours all come from the Segmented section of the theme, so a label
// here is the same size as a button's beside it.
//
// The border is the one thing set here, because Ant draws a segmented control
// without one. It is a plain rule, not CONTROL_BASE: the container must not
// light up on hover, press or focus - only a segment responds, and Ant
// already handles that. The value is the interactive border, #cad5e2 (D11),
// the same one the date trigger and the buttons beside it wear: it does not
// react, but it is still a control, and a lighter edge made it the odd one
// out in the row (D64).
export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedToggleProps<T>) {
  return (
    <Segmented<T>
      aria-label={ariaLabel}
      value={value}
      onChange={onChange}
      className={`shrink-0 rounded-lg border border-[color:var(--border-interactive)]`}
      options={options.map(option => ({
        value: option.value,
        label: (
          <span className="flex items-center gap-1.5 whitespace-nowrap font-medium">
            {option.label}
            {/* Yana, 14 Dec: a count is a number, not a badge. As a pill it
                did not fit the segment - the segment is 30px tall and a badge
                with its own padding leaves nothing around it. */}
            {option.count !== undefined && (
              <span className="text-[color:var(--text-tertiary)] tabular-nums">{option.count}</span>
            )}
          </span>
        ),
      }))}
    />
  );
}
