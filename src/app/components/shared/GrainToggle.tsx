import { useApp } from '../../store';
import { GRAINS } from '../../timeSeries';
import { SegmentedToggle } from './SegmentedToggle';
import { useTestScope } from '../../contexts/TestScopeContext';

// How the selected period is bucketed. It is the user's choice, not the range's:
// 90 days can be read day by day, and a week can be read as one monthly point.
// Sits beside the date range because the two together make one reading of the data.
export function GrainToggle() {
  const { state, dispatch } = useApp();
  // In a test the toggle is part of the row being read, so it stays — but the
  // dashboard is only ever shown daily. Which grain a participant prefers is a
  // different study.
  const { inTest } = useTestScope();

  return (
    <SegmentedToggle
      ariaLabel="Data grain"
      options={GRAINS}
      value={state.grain}
      onChange={inTest ? undefined : grain => dispatch({ type: 'SET_GRAIN', payload: grain })}
    />
  );
}
