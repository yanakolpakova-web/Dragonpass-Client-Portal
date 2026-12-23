import { DownloadSimple, FloppyDisk, Plus, PencilSimple, ShareNetwork, DotsThreeVertical, X } from '@phosphor-icons/react';
import { Input } from './shared/Input';
import { Button } from './shared/Button';
import { IconButton } from './shared/IconButton';
import { useApp } from '../store';
import { DashboardDateRange } from './analytics/DashboardDateRange';
import { PageHeader } from './shared/PageHeader';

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
            <Button
              variant="outlined"
              icon={PencilSimple}
              iconLeft
              onClick={() => {
                if (!activeDashboard.isSystem) dispatch({ type: 'ENTER_EDIT_MODE' });
              }}
              disabled={activeDashboard.isSystem}
              title={activeDashboard?.isSystem ? 'System dashboards cannot be edited' : 'Edit Dashboard'}
            >
              Edit Dashboard
            </Button>

            {/* Share */}
            <Button variant="outlined" icon={ShareNetwork} iconLeft>
              Share
            </Button>

            {/* Export */}
            <Button
              variant="outlined"
              icon={DownloadSimple}
              iconLeft
              loading={state.isExporting}
              onClick={handleExport}
            >
              Export
            </Button>

            {/* More */}
            <IconButton variant="outlined" icon={DotsThreeVertical} aria-label="More actions" />
          </div>
        }
      />
    );
  }

  // ── EDIT MODE TOOLBAR ─────────────────────────────────────
  const isEmpty = (activeDashboard?.widgets.length ?? 0) === 0;

  return (
    <div className="flex items-center gap-4 px-6 py-3 shrink-0 border-b border-[color:var(--border-default)]">
      {/* Dashboard Name + Description */}
      <div className="flex flex-1 min-w-0 gap-3 items-center">
        {/* The width goes around the name, so the description takes the rest. */}
        <div className="w-[203px] shrink-0">
          <Input
            type="text"
            value={activeDashboard?.name ?? 'New Dashboard'}
            onChange={value => {
              if (activeDashboard) {
                dispatch({ type: 'UPDATE_DASHBOARD_NAME', payload: { id: activeDashboard.id, name: value } });
              }
            }}
            placeholder="Dashboard name"
            maxLength={50}
          />
        </div>
        <Input
          type="text"
          value={activeDashboard?.description ?? ''}
          onChange={value => {
            if (activeDashboard) {
              dispatch({ type: 'UPDATE_DASHBOARD_DESCRIPTION', payload: { id: activeDashboard.id, description: value } });
            }
          }}
          placeholder="Dashboard description"
          maxLength={200}
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 items-center shrink-0">
        {/* Same selector the dashboards use, so custom ranges work here too */}
        <DashboardDateRange />

        {/* Save — an empty dashboard is nothing to save, and it would reach the
            Analytics tabs with no content to show. */}
        <Button
          variant="primary"
          icon={FloppyDisk}
          iconLeft
          loading={state.isSaving}
          onClick={handleSave}
          disabled={!activeDashboard || isEmpty}
          title={isEmpty ? 'Add at least one widget to save this dashboard' : undefined}
        >
          Save
        </Button>

        {/* Close the builder — asks what to do with unsaved changes */}
        <IconButton
          variant="outlined"
          icon={X}
          aria-label="Close"
          title="Close"
          onClick={() => dispatch({ type: 'REQUEST_CLOSE_EDITOR' })}
        />
      </div>
    </div>
  );
}
