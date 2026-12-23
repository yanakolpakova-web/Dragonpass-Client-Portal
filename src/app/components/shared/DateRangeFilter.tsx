import { useState } from 'react';
import { CaretDown } from '@phosphor-icons/react';
import { Dropdown } from 'antd';
import { Button } from './Button';
import { DateRangeFields } from './DatePicker';
import { CONTROL_OPEN, MENU_SURFACE } from './fieldStyles';
import { cn } from './cn';

export interface DateRange {
  /** yyyy-mm-dd. Empty means open-ended. */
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
//
// The dates are kept here until the panel closes. A set filter's trigger is
// wider than an unset one, so applying each date as it is picked would re-flow
// the filter row under the open panel and leave it hanging away from its button.
export function DateRangeFilter({ label, value, onChange, className = '' }: DateRangeFilterProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const set = isRangeSet(value);

  const toggle = (next: boolean) => {
    if (next) setDraft(value);
    else onChange(draft);
    setOpen(next);
  };

  return (
    <Dropdown
      open={open}
      onOpenChange={toggle}
      trigger={['click']}
      placement="bottomLeft"
      menu={{ items: [] }}
      popupRender={() => (
        <div className={`${MENU_SURFACE} w-[260px] p-3 flex flex-col gap-3`}>
          <DateRangeFields from={draft.from} to={draft.to} onChange={setDraft} />
          <div className="flex justify-between items-center pt-1 border-t border-[color:var(--border-default)]">
            <Button variant="text" onClick={() => setDraft(EMPTY_RANGE)} disabled={!isRangeSet(draft)}>
              Clear
            </Button>
            <Button variant="text" onClick={() => toggle(false)}>
              Apply
            </Button>
          </div>
        </div>
      )}
    >
      <Button
        variant="outlined"
        className={cn('whitespace-nowrap', set && 'font-medium', open && CONTROL_OPEN, className)}
      >
        {set ? `${label}: ${summarise(value)}` : label}
        <CaretDown size={14} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </Button>
    </Dropdown>
  );
}
