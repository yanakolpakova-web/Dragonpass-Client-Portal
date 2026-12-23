import { Warning } from '@phosphor-icons/react';
import { useApp } from '../store';
import { Button } from './shared/Button';
import { Modal, MODAL_SM } from './shared/Modal';

export function UnsavedChangesDialog() {
  const { state, dispatch } = useApp();

  if (!state.showUnsavedWarning) return null;

  return (
    <Modal
      open
      onClose={() => dispatch({ type: 'SHOW_UNSAVED_WARNING', payload: false })}
      width={MODAL_SM}
      label="Unsaved changes"
    >
      <div className="p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[color:var(--status-warning-bg-default)] flex items-center justify-center shrink-0">
            <Warning size={20} className="text-[color:var(--status-warning-action-hover)]" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-[20px] text-[color:var(--text-primary)] mb-1">
              Unsaved Changes
            </h3>
            <p className="text-[14px] text-[color:var(--text-tertiary)]">
              You have unsaved changes to your dashboard. Would you like to save before leaving?
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outlined" onClick={() => dispatch({ type: 'DISCARD_CHANGES_AND_NAVIGATE' })}>
            Discard
          </Button>
          <Button
            onClick={() => {
              dispatch({ type: 'SAVE_DASHBOARD' });
              setTimeout(() => {
                dispatch({ type: 'SAVE_COMPLETE' });
                dispatch({ type: 'EXIT_EDITOR' });
              }, 500);
            }}
          >
            Save & Continue
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function DeleteConfirmDialog() {
  const { state, dispatch } = useApp();
  const dashboardToDelete = state.dashboards.find(d => d.id === state.showDeleteConfirm);

  if (!state.showDeleteConfirm || !dashboardToDelete) return null;

  return (
    <Modal
      open
      onClose={() => dispatch({ type: 'SHOW_DELETE_CONFIRM', payload: null })}
      width={MODAL_SM}
      label="Delete dashboard"
    >
      <div className="p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[color:var(--status-error-bg-default)] flex items-center justify-center shrink-0">
            <Warning size={20} className="text-[color:var(--status-error-text)]" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-[20px] text-[color:var(--text-primary)] mb-1">
              Delete Dashboard
            </h3>
            <p className="text-[14px] text-[color:var(--text-tertiary)]">
              Are you sure you want to delete "{dashboardToDelete.name}"? This action cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outlined" onClick={() => dispatch({ type: 'SHOW_DELETE_CONFIRM', payload: null })}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => dispatch({ type: 'DELETE_DASHBOARD', payload: state.showDeleteConfirm! })}
          >
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}
