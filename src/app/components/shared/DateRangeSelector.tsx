import { useState, useRef, useEffect } from 'react';
import { CalendarDays, ChevronDown, Check } from 'lucide-react';
import { useApp } from '../../store';
import { CONTROL_BASE, CONTROL_OPEN } from './fieldStyles';
import { cn } from '../ui/utils';
import { DATE_RANGES } from '../../data';
import { dateRangeLabel } from '../../timeSeries';
import { FIELD_BASE } from './fieldStyles';

// One selector per dashboard: it sets the range every widget on the page reads.
// Custom range follows the Benefits filter — From/To fields inside the menu.
export function DateRangeSelector() {
  const { state, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { dateRange } = state;

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const select = (value: string, label: string) => {
    dispatch({
      type: 'SET_DATE_RANGE',
      payload: value === 'custom'
        ? { label, value, from: dateRange.from ?? '', to: dateRange.to ?? '' }
        : { label, value },
    });
    // The custom range stays open so its dates can be filled in.
    if (value !== 'custom') setOpen(false);
  };

  const setBound = (key: 'from' | 'to', v: string) => {
    dispatch({ type: 'SET_DATE_RANGE', payload: { ...dateRange, [key]: v } });
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(CONTROL_BASE, 'cursor-pointer flex items-center gap-2 h-9 rounded-lg px-3 text-[13px] whitespace-nowrap', open && CONTROL_OPEN)}
      >
        <CalendarDays size={14} className="text-[#6a7282] shrink-0" />
        <span className="font-medium text-[#0a2333]">{dateRangeLabel(dateRange)}</span>
        <ChevronDown
          size={14}
          className={`text-[#62748e] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50 min-w-[220px]">
          {DATE_RANGES.map(dr => (
            <button
              key={dr.value}
              onClick={() => select(dr.value, dr.label)}
              className={`cursor-pointer w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-[13px] font-['Cabin',sans-serif] hover:bg-[#f9fafb] transition-colors ${
                dateRange.value === dr.value ? 'text-[#0a2333] font-medium' : 'text-[#62748e]'
              }`}
            >
              {dr.label}
              {dateRange.value === dr.value && <Check size={14} className="text-[#0a2333] shrink-0" />}
            </button>
          ))}
          {dateRange.value === 'custom' && (
            <div className="flex flex-col gap-2 px-3 pt-2 pb-1 mt-1 border-t border-[#e5e7eb]">
              <label className="flex flex-col gap-1 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
                From
                <input
                  type="date"
                  value={dateRange.from ?? ''}
                  max={dateRange.to || undefined}
                  onChange={e => setBound('from', e.target.value)}
                  className={`${FIELD_BASE} h-8 px-2 rounded-lg text-[13px]`}
                />
              </label>
              <label className="flex flex-col gap-1 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
                To
                <input
                  type="date"
                  value={dateRange.to ?? ''}
                  min={dateRange.from || undefined}
                  onChange={e => setBound('to', e.target.value)}
                  className={`${FIELD_BASE} h-8 px-2 rounded-lg text-[13px]`}
                />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
