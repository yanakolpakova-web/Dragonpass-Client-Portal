import { useId } from 'react';
import { DatePicker as AntDatePicker } from 'antd';
import enGB from 'antd/es/date-picker/locale/en_GB';
import dayjs from 'dayjs';
import 'dayjs/locale/en-gb';
import {
  CalendarDots, CaretDoubleLeft, CaretDoubleRight, CaretLeft, CaretRight, XCircle,
} from '@phosphor-icons/react';
import { cn } from './cn';
import { Field } from './Field';
import type { FieldStatus } from './Field';

const ISO = 'YYYY-MM-DD';
// The first is how the date reads, the rest are what else may be typed.
const FORMATS = ['D MMM YYYY', 'DD/MM/YYYY', ISO];

interface DatePickerProps {
  /** `yyyy-mm-dd`, or `''` while nothing is chosen. */
  value: string;
  onChange: (value: string) => void;
  /** The first and last day that may be chosen, `yyyy-mm-dd`. */
  min?: string;
  max?: string;
  placeholder?: string;
  label?: string;
  layout?: 'vertical' | 'horizontal';
  helper?: string;
  status?: FieldStatus;
  disabled?: boolean;
  size?: 'small' | 'middle';
  className?: string;
  'aria-label'?: string;
}

/**
 * One day. Ant's calendar in the product's colours, type and icons, so a date
 * is chosen the same way in every browser (Yana, 23 Dec, D191). Never
 * `<input type="date">`: that calendar is the browser's own and takes none of
 * our styles.
 *
 * The week starts on Monday and the field reads `7 Dec 2026`, as every date in
 * the product does. The value stays an ISO string, so nothing outside this
 * file knows which date library is underneath.
 */
export function DatePicker({
  value,
  onChange,
  min,
  max,
  placeholder = 'Select date',
  label,
  layout,
  helper,
  status = 'neutral',
  disabled = false,
  size = 'middle',
  className = '',
  ...aria
}: DatePickerProps) {
  const id = useId();
  const helperId = helper ? `${id}-helper` : undefined;

  return (
    <Field htmlFor={id} label={label} layout={layout} helper={helper} status={status} helperId={helperId}>
      <AntDatePicker
        id={id}
        locale={enGB}
        value={value ? dayjs(value) : null}
        onChange={(date: dayjs.Dayjs | null) => onChange(date ? date.format(ISO) : '')}
        format={FORMATS}
        minDate={min ? dayjs(min) : undefined}
        maxDate={max ? dayjs(max) : undefined}
        placeholder={placeholder}
        status={status === 'error' ? 'error' : undefined}
        disabled={disabled}
        size={size}
        suffix={<CalendarDots size={14} />}
        prevIcon={<CaretLeft size={14} />}
        nextIcon={<CaretRight size={14} />}
        superPrevIcon={<CaretDoubleLeft size={14} />}
        superNextIcon={<CaretDoubleRight size={14} />}
        allowClear={{ clearIcon: <XCircle size={14} weight="fill" /> }}
        aria-describedby={helperId}
        className={cn('w-full', className)}
        {...aria}
      />
    </Field>
  );
}

interface DateRangeFieldsProps {
  from: string;
  to: string;
  onChange: (range: { from: string; to: string }) => void;
  className?: string;
}

/** From and To. Each keeps the other honest: To cannot come before From. */
export function DateRangeFields({ from, to, onChange, className = 'flex flex-col gap-3' }: DateRangeFieldsProps) {
  return (
    <div className={className}>
      <DatePicker label="From" value={from} max={to || undefined} onChange={next => onChange({ from: next, to })} />
      <DatePicker label="To" value={to} min={from || undefined} onChange={next => onChange({ from, to: next })} />
    </div>
  );
}
