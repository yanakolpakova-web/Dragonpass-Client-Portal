import { useApp } from '../../store';
import { DATE_RANGES } from '../../data';
import { DateRangeSelector } from '../shared/DateRangeSelector';

/** One per dashboard: it sets the range every widget on the page reads. */
export function DashboardDateRange() {
  const { state, dispatch } = useApp();
  return (
    <DateRangeSelector
      value={state.dateRange}
      onChange={payload => dispatch({ type: 'SET_DATE_RANGE', payload })}
      options={DATE_RANGES}
      align="right"
    />
  );
}
