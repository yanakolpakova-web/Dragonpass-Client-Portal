import { Download, Save, Plus, Loader2, Edit2, Share2, MoreVertical, X } from 'lucide-react';
import { useApp } from '../store';
import { DateRangeSelector } from './shared/DateRangeSelector';
import { PageHeader } from './shared/PageHeader';
import { CONTROL_BASE, FIELD_BASE } from './shared/fieldStyles';

interface DashboardToolbarProps {
  /** Called with the saved dashboard's id, so the host can go show it. */
  onSaved?: (dashboardId: string) => void;
}

export function DashboardToolbar({ onSaved }: DashboardToolbarProps = {}) {
  const { state, dispatch, activeDashboard } = useApp();

  const handleSave = () => {
    const savedId = activeDashboard?.id;
    dispatch({ type: 'SAVE_DASHBOARD' });
    setTimeout(() => {
      dispatch({ type: 'SAVE_COMPLETE' });
      dispatch({ type: 'EXIT_EDITOR' });
      if (savedId) onSaved?.(savedId);
    }, 800);
  };

  const handleExport = () => {
    dispatch({ type: 'EXPORT_DASHBOARD' });
    setTimeout(() => dispatch({ type: 'EXPORT_COMPLETE' }), 800);
  };

  // ── VIEW MODE TOOLBAR ─────────────────────────────────────
  if (!state.isEditMode) {
    // With nothing selected there is nothing to title or act on, so the header
    // does not appear at all — the canvas's empty state carries the page.
    if (!activeDashboard) return null;

    return (
      /* Same header as every other page, so the title and description match. */
      <PageHeader
        title={activeDashboard.name}
        description={activeDashboard.description}
        actions={
          <div className="flex items-center gap-3">
            {/* Edit Dashboard */}
            <button
              onClick={() => {
                if (!activeDashboard.isSystem) dispatch({ type: 'ENTER_EDIT_MODE' });
              }}
              disabled={activeDashboard.isSystem}
              className="cursor-pointer flex items-center gap-2 h-9 rounded-lg border border-[#d1d5dc] px-4 bg-white hover:bg-[#f9fafb] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title={activeDashboard?.isSystem ? 'System dashboards cannot be edited' : 'Edit Dashboard'}
            >
              <Edit2 size={14} className="text-[#0a0a0a]" />
              <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a0a0a]">Edit Dashboard</span>
            </button>

            {/* Share */}
            <button className="cursor-pointer flex items-center gap-2 h-9 rounded-lg border border-[#d1d5dc] px-4 bg-white hover:bg-[#f9fafb] transition-colors">
              <Share2 size={14} className="text-[#0a0a0a]" />
              <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a0a0a]">Share</span>
            </button>

            {/* Export */}
            <button
              onClick={handleExport}
              disabled={state.isExporting}
              className="cursor-pointer flex items-center gap-2 h-9 rounded-lg border border-[#d1d5dc] px-4 bg-white hover:bg-[#f9fafb] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {state.isExporting
                ? <Loader2 size={14} className="text-[#0a0a0a] animate-spin" />
                : <Download size={14} className="text-[#0a0a0a]" />}
              <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a0a0a]">Export</span>
            </button>

            {/* More */}
            <button className="cursor-pointer w-9 h-9 rounded-lg border border-[#d1d5dc] bg-white flex items-center justify-center hover:bg-[#f9fafb] transition-colors">
              <MoreVertical size={16} className="text-[#62748e]" />
            </button>
          </div>
        }
      />
    );
  }

  // ── EDIT MODE TOOLBAR ─────────────────────────────────────
  const isEmpty = (activeDashboard?.widgets.length ?? 0) === 0;

  return (
    <div className="flex items-center gap-4 px-6 py-3 shrink-0 border-b border-[#e2e8f0]">
      {/* Dashboard Name + Description */}
      <div className="flex flex-1 min-w-0 gap-3 items-center">
        <input
          type="text"
          value={activeDashboard?.name ?? 'New Dashboard'}
          onChange={e => {
            if (activeDashboard) {
              dispatch({ type: 'UPDATE_DASHBOARD_NAME', payload: { id: activeDashboard.id, name: e.target.value } });
            }
          }}
          className={`${FIELD_BASE} h-9 w-[203px] min-w-0 rounded-lg px-3 text-[14px] font-bold`}
          placeholder="Dashboard name"
          maxLength={50}
        />
        <input
          type="text"
          value={activeDashboard?.description ?? ''}
          onChange={e => {
            if (activeDashboard) {
              dispatch({ type: 'UPDATE_DASHBOARD_DESCRIPTION', payload: { id: activeDashboard.id, description: e.target.value } });
            }
          }}
          className={`${FIELD_BASE} h-9 flex-1 min-w-0 rounded-lg px-3 text-[14px]`}
          placeholder="Dashboard description"
          maxLength={200}
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 items-center shrink-0">
        {/* Same selector the dashboards use, so custom ranges work here too */}
        <DateRangeSelector />

        {/* Save — an empty dashboard is nothing to save, and it would reach the
            Analytics tabs with no content to show. */}
        <button
          onClick={handleSave}
          disabled={state.isSaving || !activeDashboard || isEmpty}
          title={isEmpty ? 'Add at least one widget to save this dashboard' : undefined}
          className="cursor-pointer flex items-center gap-2 h-9 rounded-lg bg-[#0a2333] px-4 hover:bg-[#152c3c] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {state.isSaving ? <Loader2 size={16} className="text-white animate-spin" /> : <Save size={16} className="text-white" />}
          <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-white">Save</span>
        </button>

        {/* Close the builder — asks what to do with unsaved changes */}
        <button
          onClick={() => dispatch({ type: 'REQUEST_CLOSE_EDITOR' })}
          className={`${CONTROL_BASE} cursor-pointer w-9 h-9 rounded-lg flex items-center justify-center`}
          title="Close"
        >
          <X size={16} className="text-[#45556c]" />
        </button>
      </div>
    </div>
  );
}
