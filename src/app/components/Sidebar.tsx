import { LayoutDashboard, Plus } from 'lucide-react';
import { useApp } from '../store';
import { SearchInput } from './shared/SearchInput';
import { CONTROL_BASE } from './shared/fieldStyles';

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
    <div className="bg-white w-[280px] flex flex-col border-r border-[rgba(0,0,0,0.04)] shrink-0 px-4 pb-6 pt-5 gap-4 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 shrink-0">
          <div className="flex flex-col gap-1">
            <h1 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333]">
              Dashboards
            </h1>
            <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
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
            <div className="w-12 h-12 rounded-full bg-[#f1f5f9] flex items-center justify-center">
              <LayoutDashboard size={22} className="text-[#62748e]" />
            </div>
            <p className="font-['Cabin',sans-serif] font-bold text-[14px] text-[#0a2333]">
              No dashboards yet
            </p>
            <p className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
              Create your first dashboard to start tracking what matters to you.
            </p>
          </div>
        ) : filteredDashboards.saved.length === 0 ? (
          <p className="text-[13px] text-[#6a7282] font-['Cabin',sans-serif] pl-3 py-2 italic">
            No dashboards match "{state.dashboardSearchQuery}"
          </p>
        ) : (
          filteredDashboards.saved.map(d => (
            <button
              key={d.id}
              onClick={() => handleDashboardClick(d.id)}
              className={`cursor-pointer h-9 rounded-md w-full text-left px-3 py-2 transition-colors font-['Cabin',sans-serif] font-medium text-[14px] leading-5 flex items-center justify-between ${
                state.activeDashboardId === d.id
                  ? 'bg-[#f1f5f9] text-[#0a2333]'
                  : 'text-[#6a7282] hover:bg-[#f9fafb] hover:text-[#0a2333]'
              }`}
            >
              <span>{d.name}</span>
              {d.isDirty && (
                <span className="w-2 h-2 rounded-full bg-[#f59e0b]" title="Unsaved changes" />
              )}
            </button>
          ))
        )}
      </div>

      {/* Pinned below the list */}
      <button
        onClick={handleNewDashboard}
        className={`${CONTROL_BASE} cursor-pointer shrink-0 h-9 rounded-lg w-full flex items-center justify-center gap-1.5 text-[14px] font-medium text-[#0a2333]`}
      >
        <Plus size={14} />
        New dashboard
      </button>
    </div>
  );
}
