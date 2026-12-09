import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { CONTROL_BASE, CONTROL_OPEN } from './fieldStyles';
import { cn } from '../ui/utils';
import type { SelectOption } from './Select';

interface FilterSelectProps {
  /** Shown on the trigger until something is chosen. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
}

// A filter is not a field: it sits in a row of its own, keeps its name on the
// trigger until it is set, and carries its own way back to "any". Picking the
// first row clears it.
export function FilterSelect({ label, value, onChange, options, className = '' }: FilterSelectProps) {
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

  const selected = options.find(o => o.value === value && o.value !== '');
  const rows: SelectOption[] = [{ value: '', label: `Any ${label.toLowerCase()}` }, ...options];

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={cn(
          CONTROL_BASE,
          "h-9 rounded-lg pl-3 pr-2.5 flex items-center gap-1.5 text-[13px] font-['Cabin',sans-serif] cursor-pointer whitespace-nowrap",
          selected ? 'text-[#0a2333] font-medium' : 'text-[#45556c]',
          open && CONTROL_OPEN,
        )}
      >
        {selected ? `${label}: ${selected.label}` : label}
        <ChevronDown
          size={12}
          className={`shrink-0 text-[#9ca3af] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 min-w-full w-max max-h-64 overflow-y-auto bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50">
          {rows.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => { onChange(option.value); setOpen(false); }}
              className={`cursor-pointer w-full flex items-center justify-between gap-6 px-3 py-2 text-left text-[13px] font-['Cabin',sans-serif] whitespace-nowrap hover:bg-[#f9fafb] transition-colors ${
                option.value === value ? 'text-[#0a2333] font-medium' : 'text-[#62748e]'
              }`}
            >
              {option.label}
              {option.value === value && <Check size={14} className="text-[#0a2333] shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
