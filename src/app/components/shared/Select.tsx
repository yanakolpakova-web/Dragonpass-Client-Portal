import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { CONTROL_OPEN, FIELD_BASE } from './fieldStyles';
import { cn } from '../ui/utils';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  /** Size, radius and text, the way the field styles are applied elsewhere. */
  className?: string;
}

// A native <select> hands its menu to the operating system, which draws it
// over the field in its own position and ignores our styling. This is the
// same menu the date range and channel selectors use: anchored to the field,
// the same width, with a check against the current choice.
export function Select({ value, onChange, options, placeholder = 'Select…', className = '' }: SelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    // Escape closes the menu and stops there. Radix's dialog listens for it on
    // document in the capture phase, so this has to catch it earlier still —
    // window capture runs first — or the whole dialog closes under the menu.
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

  const selected = options.find(o => o.value === value);

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={cn(FIELD_BASE, className, 'w-full flex items-center justify-between gap-2 pr-3 text-left cursor-pointer', open && CONTROL_OPEN)}
      >
        <span className={`truncate ${selected ? 'text-[#0a2333]' : 'text-[#9ca3af]'}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[#62748e] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 max-h-64 overflow-y-auto bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50">
          {options.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => { onChange(option.value); setOpen(false); }}
              className={`cursor-pointer w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-[13px] font-['Cabin',sans-serif] hover:bg-[#f9fafb] transition-colors ${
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
