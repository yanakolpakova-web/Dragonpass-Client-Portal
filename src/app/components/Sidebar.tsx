import { SquaresFour, Plus } from '@phosphor-icons/react';
import { useApp } from '../store';
import { SearchInput } from './shared/SearchInput';
import { Button } from './shared/Button';
import { BODY_STRONG } from './shared/typeStyles';

export function Sidebar() {
  const { state, dispatch, filteredDashboards, activeDashboard } = useApp();

  const handleDashboardClick = (id: string) => {
    if (state.hasUnsavedChanges && state.activeDashboardId !== id) {
      dispatch({ type: 'SET_PENDING_NAVIGATION', payload: id });
      dispatch({ type: 'SHOW_UNSAVED_WARNING', payload: true });
      return;
    }
    dispatch({ type: 'SET_ACTIVE_DASHBOARD', payload: id });
  };

  const handleNewDashboard = () => {
    dispatch({ type: 'CREATE_DASHBOARD' });
  };

  return (
    <div className="bg-[color:var(--surface-default)] w-[280px] flex flex-col border-r border-[color:var(--border-default)] shrink-0 px-4 pb-6 pt-5 gap-4 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 shrink-0">
          <div className="flex flex-col gap-1">
            <h1 className="font-bold text-[16px] text-[color:var(--text-primary)]">
              Dashboards
            </h1>
            <p className="text-[14px] text-[color:var(--text-tertiary)]">
              Build your custom comprehensive analytics dashboard for program performance
            </p>
          </div>
          {/* Search */}
          <SearchInput
            value={state.dashboardSearchQuery}
            onChange={value => dispatch({ type: 'SET_DASHBOARD_SEARCH', payload: value })}
            placeholder="Search dashboard"
          />
      </div>

      {/* No flex-1: the list is content-height while it fits, so the button sits
          right under the last dashboard. Once the list outgrows the panel it
          shrinks to the space left and scrolls, pinning the button to the bottom.
          Only custom dashboards live here now — the system ones are tabs on Home. */}
      <div className="min-h-0 overflow-y-auto flex flex-col gap-1">
        {filteredDashboards.saved.length === 0 && !state.dashboardSearchQuery ? (
          <div className="flex flex-col items-center text-center gap-2 px-4 py-10">
            <div className="w-12 h-12 rounded-full bg-[color:var(--surface-tile)] flex items-center justify-center">
              <SquaresFour size={22} className="text-[color:var(--text-tertiary)]" />
            </div>
            <p className={BODY_STRONG}>
              No dashboards yet
            </p>
            <p className="text-[12px] text-[color:var(--text-tertiary)]">
              Create your first dashboard to start tracking what matters to you.
            </p>
          </div>
        ) : filteredDashboards.saved.length === 0 ? (
          <p className="text-[14px] text-[color:var(--text-tertiary)] pl-3 py-2 italic">
            No dashboards match "{state.dashboardSearchQuery}"
          </p>
        ) : (
          filteredDashboards.saved.map(d => (
            <button
              key={d.id}
              onClick={() => handleDashboardClick(d.id)}
              className={`cursor-pointer h-9 rounded-md w-full text-left px-3 py-2 transition-colors font-medium text-[14px] leading-5 flex items-center justify-between ${
                state.activeDashboardId === d.id
                  ? 'bg-[color:var(--surface-selected)] text-[color:var(--text-primary)]'
                  : 'text-[color:var(--text-tertiary)] hover:bg-[color:var(--surface-hover)] hover:text-[color:var(--text-primary)]'
              }`}
            >
              <span>{d.name}</span>
              {d.isDirty && (
                <span className="w-2 h-2 rounded-full bg-[color:var(--status-warning-accent)]" title="Unsaved changes" />
              )}
            </button>
          ))
        )}
      </div>

      {/* Pinned below the list */}
      <Button variant="outlined" icon={Plus} iconLeft onClick={handleNewDashboard} className="w-full shrink-0">
        New dashboard
      </Button>
    </div>
  );
}
