import { useEffect, useRef, useState } from 'react';
import { Edit2, MoreVertical, Share2, Trash2 } from 'lucide-react';
import { ExportIcon } from '../shared/actionIcons';
import { PaidCornerMark, PaidCrownMark, PaidMark } from '../shared/PaidMark';
import { markFor } from '../shared/paidState';
import type { PaidMarkKind } from '../shared/paidState';
import { usePaid } from '../../contexts/PaidContext';
import { useExports } from '../../contexts/ExportsContext';
import { useActionsVariant } from '../../contexts/ActionsVariantContext';
import { useTestScope } from '../../contexts/TestScopeContext';
import type { Dashboard } from '../../types';
import { useApp } from '../../store';
import { CONTROL_BASE, CONTROL_OPEN } from '../shared/fieldStyles';
import { DateRangeSelector } from '../shared/DateRangeSelector';
import { GrainToggle } from '../shared/GrainToggle';
import { ShareDashboardModal } from './ShareDashboardModal';
import { cn } from '../ui/utils';

interface DashboardActionsProps {
  /** The dashboard the open tab stands for. */
  dashboard: Dashboard;
  /** The system five are permanent: they share and export, but can't be edited or deleted. */
  editable: boolean;
  onEdit: () => void;
}

const MENU_ROW =
  "cursor-pointer w-full flex items-center gap-2.5 px-3 h-9 text-left text-[13px] font-['Cabin',sans-serif] whitespace-nowrap hover:bg-[#f9fafb] transition-colors";

const ICON_BUTTON =
  'cursor-pointer w-9 h-9 flex items-center justify-center rounded-lg';

// Everything here acts on the open tab's dashboard alone — the grain and date
// range included — so it sits beside that dashboard's title, under the tab strip.
export function DashboardActions({ dashboard, editable, onEdit }: DashboardActionsProps) {
  const { dispatch } = useApp();
  const { state: paidState, runPaid } = usePaid();
  const { requestExport } = useExports();
  const { layout, glyph, lockAfterExpiry } = useActionsVariant();
  // Editing and deleting a dashboard are their own module. In a test they stay
  // in the row and in the menu — taking them out would leave two actions where
  // the design has four — and do nothing when clicked.
  const { inTest } = useTestScope();
  // The mark goes on the rows, never on the ⋮. The same menu holds Edit and
  // Delete, which are free, so one badge on the button would claim the whole
  // menu costs money.
  //
  // Where the badge carries a glyph of its own, a lapsed tenant keeps it: the
  // lock would be a second glyph saying what the modal already says in words.
  const raw = markFor(paidState);
  const mark: PaidMarkKind = !lockAfterExpiry && raw === 'lock' ? 'badge' : raw;
  const [open, setOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    window.addEventListener('keydown', handleKey, true);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleKey, true);
    };
  }, [open]);

  // Picking an action always closes the menu — the result shows on the page or
  // in a toast, never behind an open menu.
  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };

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

  // The word rides with a labelled control; an icon-only one has no room for
  // it, so the badge shrinks to its glyph and sits in the button's corner.
  const RowMark = glyph === 'crown' ? PaidCrownMark : PaidMark;

  const gatedIcon = (
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
  ) => (
    // The mark goes *inside* the button, not beside it: it overlaps the
    // button's own corner, and as a sibling it would swallow every click that
    // landed on it — the one click most worth catching, since a participant
    // reaching for the badge is reaching for what it means.
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(CONTROL_BASE, ICON_BUTTON, 'relative shrink-0')}
    >
      {icon}
      {mark !== 'none' && <PaidCornerMark locked={mark === 'lock'} />}
    </button>
  );

  return (
    <div className="flex items-center gap-2 shrink-0">
      <GrainToggle />
      <DateRangeSelector />

      {layout === 'icons' ? (
        <>
          {/* The same divider the tab strip uses to separate the custom
              dashboards: past this point the controls act rather than filter. */}
          <div className="mx-1 h-4 w-px bg-[#e5e7eb] shrink-0" />
          {gatedIcon('Share', <Share2 size={16} className="text-[#45556c]" />, handleShare)}
          {gatedIcon('Export', <ExportIcon size={16} className="text-[#45556c]" />, () =>
            runPaid('page', handleExport),
          )}
          {editable && (
            <>
              <button
                type="button"
                onClick={handleEdit}
                title="Edit dashboard"
                aria-label="Edit dashboard"
                className={cn(CONTROL_BASE, ICON_BUTTON)}
              >
                <Edit2 size={16} className="text-[#45556c]" />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                title="Delete dashboard"
                aria-label="Delete dashboard"
                className={cn(CONTROL_BASE, ICON_BUTTON)}
              >
                <Trash2 size={16} className="text-[#dc2626]" />
              </button>
            </>
          )}
        </>
      ) : (
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setOpen(v => !v)}
            title="More actions"
            aria-label="More actions"
            aria-expanded={open}
            className={cn(
              CONTROL_BASE,
              'cursor-pointer w-9 h-9 flex items-center justify-center rounded-lg',
              open && CONTROL_OPEN,
            )}
          >
            <MoreVertical size={16} className="text-[#45556c]" />
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-1 w-max min-w-[180px] bg-white rounded-lg border border-[#e5e7eb] shadow-lg py-1 z-50">
              <button
                type="button"
                onClick={run(handleShare)}
                className={`${MENU_ROW} text-[#0a2333]`}
              >
                <Share2 size={14} className="text-[#45556c]" />
                Share
                {mark !== 'none' && <RowMark locked={mark === 'lock'} className="ml-auto" />}
              </button>

              <button
                type="button"
                onClick={run(() => runPaid('page', handleExport))}
                className={`${MENU_ROW} text-[#0a2333]`}
              >
                <ExportIcon size={14} className="text-[#45556c]" />
                Export
                {mark !== 'none' && <RowMark locked={mark === 'lock'} className="ml-auto" />}
              </button>

              {editable && (
                <>
                  <button type="button" onClick={run(handleEdit)} className={`${MENU_ROW} text-[#0a2333]`}>
                    <Edit2 size={14} className="text-[#45556c]" />
                    Edit dashboard
                  </button>

                  {/* Destructive, so it sits last behind a divider. */}
                  <div className="my-1 border-t border-[#e5e7eb]" />
                  <button
                    type="button"
                    onClick={run(handleDelete)}
                    className={`${MENU_ROW} text-[#dc2626]`}
                  >
                    <Trash2 size={14} />
                    Delete dashboard
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {sharing && (
        <ShareDashboardModal dashboard={dashboard} onClose={() => setSharing(false)} />
      )}
    </div>
  );
}
