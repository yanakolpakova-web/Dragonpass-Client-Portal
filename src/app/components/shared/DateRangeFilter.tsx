import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CONTROL_BASE, CONTROL_OPEN, FIELD_BASE } from './fieldStyles';
import { cn } from '../ui/utils';

export interface DateRange {
  /** yyyy-mm-dd, the value a native date input holds. Empty means open-ended. */
  from: string;
  to: string;
}

export const EMPTY_RANGE: DateRange = { from: '', to: '' };

export function isRangeSet(range: DateRange) {
  return Boolean(range.from || range.to);
}

const short = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function summarise(range: DateRange) {
  if (range.from && range.to) return `${short(range.from)} – ${short(range.to)}`;
  if (range.from) return `From ${short(range.from)}`;
  return `Until ${short(range.to)}`;
}

interface DateRangeFilterProps {
  /** Shown on the trigger until a range is chosen. */
  label: string;
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
}

// Either end can stand alone: a from with no to reads as "everything after",
// which is what people reach for when they want recent orders.
export function DateRangeFilter({ label, value, onChange, className = '' }: DateRangeFilterProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    window.addEventListener('keydown', handleKey, true);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleKey, true);
    };
  }, [open]);

  const set = isRangeSet(value);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={cn(
          CONTROL_BASE,
          "h-9 rounded-lg pl-3 pr-2.5 flex items-center gap-1.5 text-[13px] font-['Cabin',sans-serif] cursor-pointer whitespace-nowrap",
          set ? 'text-[#0a2333] font-medium' : 'text-[#45556c]',
          open && CONTROL_OPEN,
        )}
      >
        {set ? `${label}: ${summarise(value)}` : label}
        <ChevronDown
          size={12}
          className={`shrink-0 text-[#9ca3af] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 w-[260px] bg-white rounded-lg border border-[#e5e7eb] shadow-lg p-3 z-50 flex flex-col gap-3">
          <label className="flex flex-col gap-1 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
            From
            <input
              type="date"
              value={value.from}
              max={value.to || undefined}
              onChange={e => onChange({ ...value, from: e.target.value })}
              className={`${FIELD_BASE} h-9 px-2 rounded-lg text-[13px]`}
            />
          </label>
          <label className="flex flex-col gap-1 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
            To
            <input
              type="date"
              value={value.to}
              min={value.from || undefined}
              onChange={e => onChange({ ...value, to: e.target.value })}
              className={`${FIELD_BASE} h-9 px-2 rounded-lg text-[13px]`}
            />
          </label>
          <div className="flex justify-between items-center pt-1 border-t border-[#e5e7eb]">
            <button
              type="button"
              onClick={() => onChange(EMPTY_RANGE)}
              disabled={!set}
              className="cursor-pointer font-['Cabin',sans-serif] text-[12px] text-[#6a7282] hover:text-[#0a2333] transition-colors disabled:cursor-not-allowed disabled:text-[#9ca3af] disabled:hover:text-[#9ca3af]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer font-['Cabin',sans-serif] font-medium text-[12px] text-[#0a2333]"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
