import { cloneElement, useState } from 'react';
import type { ReactElement } from 'react';
import { CalendarDots, CaretDown } from '@phosphor-icons/react';
import { Dropdown } from 'antd';
import { Button } from './Button';
import { DateRangeFields } from './DatePicker';
import { CONTROL_OPEN, MENU_SURFACE } from './fieldStyles';
import { cn } from './cn';
import type { DateRange } from '../../types';
import { dateRangeLabel } from '../../timeSeries';

interface DateRangeSelectorProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** The presets. One whose value is `custom` opens a pair of dates under the list. */
  options: DateRange[];
  align?: 'left' | 'right';
}

/**
 * The period a chart or a dashboard is read over. There is always one, so
 * unlike a `DateRangeFilter` it cannot be cleared.
 */
export function DateRangeSelector({ value, onChange, options, align = 'left' }: DateRangeSelectorProps) {
  const [open, setOpen] = useState(false);
  const from = value.from ?? '';
  const to = value.to ?? '';

  const select = (key: string) => {
    const option = options.find(o => o.value === key)!;
    onChange(key === 'custom' ? { ...option, from, to } : option);
    // The custom range stays open so its dates can be filled in.
    if (key !== 'custom') setOpen(false);
  };

  return (
    <Dropdown
      open={open}
      onOpenChange={(next, info) => {
        if (info.source === 'trigger') setOpen(next);
      }}
      trigger={['click']}
      placement={align === 'right' ? 'bottomRight' : 'bottomLeft'}
      menu={{
        selectedKeys: [value.value],
        items: options.map(o => ({ key: o.value, label: o.label })),
        onClick: ({ key }) => select(key),
      }}
      popupRender={menu => (
        <div className={`${MENU_SURFACE} min-w-[220px]`}>
          {cloneElement(menu as ReactElement<{ style: object }>, { style: { boxShadow: 'none' } })}
          {value.value === 'custom' && (
            <DateRangeFields
              from={from}
              to={to}
              onChange={next => onChange({ ...value, ...next })}
              className="flex flex-col gap-3 border-t border-[color:var(--border-default)] p-3"
            />
          )}
        </div>
      )}
    >
      <Button
        variant="outlined"
        icon={CalendarDots}
        iconLeft
        className={cn('whitespace-nowrap font-medium', open && CONTROL_OPEN)}
      >
        {dateRangeLabel(value)}
        <CaretDown size={14} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </Button>
    </Dropdown>
  );
}
