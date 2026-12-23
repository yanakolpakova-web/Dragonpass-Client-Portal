import { useState } from 'react';
import { PencilSimple, ShareNetwork, Trash } from '@phosphor-icons/react';
import { ExportIcon } from '../shared/actionIcons';
import { PaidCornerMark } from '../shared/PaidMark';
import { markFor } from '../shared/paidState';
import { usePaid } from '../../contexts/PaidContext';
import { useExports } from '../../contexts/ExportsContext';
import { useTestScope } from '../../contexts/TestScopeContext';
import type { Dashboard } from '../../types';
import { useApp } from '../../store';
import { IconButton } from '../shared/IconButton';
import { DashboardDateRange } from './DashboardDateRange';
import { GrainToggle } from '../shared/GrainToggle';
import { ShareDashboardModal } from './ShareDashboardModal';

interface DashboardActionsProps {
  /** The dashboard the open tab stands for. */
  dashboard: Dashboard;
  /** The system five are permanent: they share and export, but can't be edited or deleted. */
  editable: boolean;
  onEdit: () => void;
}

// Everything here acts on the open tab's dashboard alone — the grain and date
// range included — so it sits beside that dashboard's title, under the tab strip.
//
// Four icon buttons past a divider, not a ⋮ menu (Yasin, 10 Dec): the row shows
// every action and its mark at a glance, where the menu hid both behind a click
// and left one badge on the ⋮ to speak for four rows, two of which are free.
export function DashboardActions({ dashboard, editable, onEdit }: DashboardActionsProps) {
  const { dispatch } = useApp();
  const { state: paidState, runPaid } = usePaid();
  const { requestExport } = useExports();
  // Editing and deleting a dashboard are their own module. In a test they stay
  // in the row — taking them out would leave two actions where the design has
  // four — and do nothing when clicked.
  const { inTest } = useTestScope();
  const marked = markFor(paidState) !== 'none';
  const [sharing, setSharing] = useState(false);

  const handleExport = () =>
    requestExport({
      title: `Export ${dashboard.name} dashboard`,
      taskLabel: `${dashboard.name} Dashboard`,
    });

  const handleShare = () => runPaid('share', () => setSharing(true));
  const handleDelete = () => {
    if (inTest) return;
    dispatch({ type: 'SHOW_DELETE_CONFIRM', payload: dashboard.id });
  };
  const handleEdit = () => {
    if (inTest) return;
    onEdit();
  };

  const mark = marked ? <PaidCornerMark /> : undefined;

  return (
    <div className="flex items-center gap-2 shrink-0">
      <GrainToggle />
      <DashboardDateRange />

      {/* The same divider the tab strip uses to separate the custom
          dashboards: past this point the controls act rather than filter. */}
      <div className="mx-1 h-4 w-px bg-[color:var(--border-default)] shrink-0" />
      <IconButton icon={ShareNetwork} mark={mark} aria-label="Share" title="Share" onClick={handleShare} />
      <IconButton
        icon={ExportIcon}
        mark={mark}
        aria-label="Export"
        title="Export"
        onClick={() => runPaid('page', handleExport)}
      />
      {editable && (
        <>
          <IconButton icon={PencilSimple} aria-label="Edit dashboard" title="Edit dashboard" onClick={handleEdit} />
          <IconButton
            icon={Trash}
            variant="destructiveOutlined"
            aria-label="Delete dashboard"
            title="Delete dashboard"
            onClick={handleDelete}
          />
        </>
      )}

      {sharing && <ShareDashboardModal dashboard={dashboard} onClose={() => setSharing(false)} />}
    </div>
  );
}
