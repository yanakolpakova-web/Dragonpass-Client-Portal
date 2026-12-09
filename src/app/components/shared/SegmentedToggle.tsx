import type { ReactNode } from 'react';
import { FILLED_STATES } from './fieldStyles';

export interface Segment<T extends string> {
  value: T;
  label: string;
  /** A count or other marker shown after the label. */
  badge?: ReactNode;
}

interface SegmentedToggleProps<T extends string> {
  options: Segment<T>[];
  value: T;
  /** Left out while a toggle is still a placeholder: the segments then don't respond. */
  onChange?: (value: T) => void;
  ariaLabel: string;
}

// One of a short, fixed set — two or three ways of reading the same screen,
// not a filter with an off state. The selected segment takes the nav's active
// surface, so a selection reads the same here as it does in the rail.
export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center h-9 shrink-0 rounded-lg border border-[#e5e7eb] bg-white p-[3px]"
    >
      {options.map(option => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={onChange ? () => onChange(option.value) : undefined}
            className={`${FILLED_STATES} cursor-pointer h-[28px] px-3 rounded-md flex items-center gap-1.5 font-['Cabin',sans-serif] text-[13px] whitespace-nowrap transition-colors ${
              active ? 'bg-gray-100 text-[#0a2333] font-semibold' : 'text-[#6a7282] hover:text-[#0a2333]'
            }`}
          >
            {option.label}
            {option.badge !== undefined && (
              <span
                className={`rounded-full px-1.5 text-[11px] ${
                  active ? 'bg-white text-[#0a2333]' : 'bg-[#e5e7eb] text-[#6a7282]'
                }`}
              >
                {option.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
