import { useEffect, useRef, useState } from 'react';
import { Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { ExportIcon } from '../../shared/actionIcons';
import { SearchInput } from '../../shared/SearchInput';
import { EmptyState } from '../../shared/EmptyState';
import { ExportStatusBadge } from '../ExportStatusBadge';
import { CONTROL_BASE } from '../../shared/fieldStyles';
import { useExports } from '../../../contexts/ExportsContext';
import { useTestScope } from '../../../contexts/TestScopeContext';
import { toast } from '../../shared/Toasts';
import { hasExpired } from '../exportTasks';
import type { ExportTask } from '../exportTasks';

// Every column but the name is sized to its longest value so nothing wraps;
// the name takes whatever is left and never drops below its floor, which is
// what makes the table wider than the panel and sets the scroll going.
const COLUMNS =
  'grid grid-cols-[minmax(240px,1fr)_100px_92px_76px_128px_128px_124px_112px_60px] gap-3 min-w-[1160px]';

const HEADERS = [
  'Task name',
  'Export status',
  'Export rows',
  'File size',
  'Submission time',
  'Completion time',
  'Download expires',
  'Operator',
  // The action column is named by its icon; a header over one button is noise.
  '',
];

const PAGE_SIZE = 10;

// Times read the same as everywhere else in the portal: 8 Dec 2026, 12:15.
function formatMoment(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${date}, ${time}`;
}

function formatDay(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * The extension is the one part of the name that has to survive the column
 * being too narrow, so the tail is pinned and the head is what truncates:
 * "Eligible Members Metric Export 2026…205.csv".
 */
const TAIL = 7;

function TaskName({ task }: { task: ExportTask }) {
  const full = `${task.name}.${task.format}`;
  return (
    <span
      title={full}
      className="flex min-w-0 font-['Cabin',sans-serif] font-medium text-[13px] text-[#0a2333]"
    >
      <span className="truncate">{full.slice(0, -TAIL)}</span>
      <span className="shrink-0">{full.slice(-TAIL)}</span>
    </span>
  );
}

export function SettingsExportsTab() {
  return (
    <div className="py-6">
      <h2 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">Export Management</h2>
      <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] mb-4">
        Track and download data export tasks generated across the portal.
      </p>
      <ExportTasksPanel />
    </div>
  );
}

/** The section on its own, so the docs deck can frame it in both its states. */
export function ExportTasksPanel() {
  const { tasks } = useExports();
  const { inTest } = useTestScope();

  // Nothing is ever written to the participant's machine. The file is the one
  // thing that would outlive a session, so in a test the click reports what
  // would have happened and stops there. Outside a test the button is left as
  // it was — the prototype has no file to hand over either way.
  const handleDownload = (task: ExportTask) => {
    if (!inTest) return;
    toast.success('File downloaded', {
      description: `${task.name}.${task.format}${task.fileSize ? ` · ${task.fileSize}` : ''}`,
    });
  };
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const term = search.trim().toLowerCase();
  const results = term ? tasks.filter(t => t.name.toLowerCase().includes(term)) : tasks;

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = results.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  // The pinned columns only cast a shadow while there is something hidden
  // behind them; with the whole table in view they are ordinary cells.
  const scroller = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState({ left: false, right: false });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () =>
      setCut({
        left: el.scrollLeft > 0,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [rows.length]);

  const pinLeft = `sticky left-0 z-10 bg-inherit pl-4 ${cut.left ? 'shadow-[6px_0_8px_-6px_rgba(10,35,51,0.18)]' : ''}`;
  const pinRight = `sticky right-0 z-10 bg-inherit pr-4 ${cut.right ? 'shadow-[-6px_0_8px_-6px_rgba(10,35,51,0.18)]' : ''}`;

  // Nothing has ever been exported: there is nothing to search and nothing to
  // page through either, so the controls for both go with the rows.
  if (tasks.length === 0) {
    return (
      <>
        <h3 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333] mb-3">Export tasks</h3>
        <div className="bg-white rounded-xl border border-[#e5e7eb]">
          <EmptyState
            icon={<ExportIcon size={28} className="text-[#6a7282]" />}
            title="No exports yet"
            description="Anything you export — a dashboard, a metric, orders, benefit activity — is prepared here, and stays available to download for seven days."
          />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4 mb-3">
        <h3 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333]">Export tasks</h3>
        <div className="w-full max-w-xs">
          <SearchInput
            value={search}
            onChange={value => { setSearch(value); setPage(1); }}
            placeholder="Search export tasks..."
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
        <div
          ref={scroller}
          onScroll={e =>
            setCut({
              left: e.currentTarget.scrollLeft > 0,
              right:
                e.currentTarget.scrollLeft + e.currentTarget.clientWidth <
                e.currentTarget.scrollWidth - 1,
            })
          }
          className="overflow-x-auto"
        >
          <div className={`${COLUMNS} py-3 border-b border-[#e5e7eb] bg-[#f9fafb]`}>
            {HEADERS.map((h, i) => (
              <span
                key={h || 'operate'}
                className={`font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider whitespace-nowrap ${
                  i === 0 ? pinLeft : i === HEADERS.length - 1 ? pinRight : ''
                }`}
              >
                {h}
              </span>
            ))}
          </div>

          {rows.map(task => {
            const expired = hasExpired(task.expiresAt);
            const downloadable = task.status === 'success' && !expired;
            return (
              <div
                key={task.id}
                className={`${COLUMNS} py-3.5 border-b border-[#e5e7eb] items-center bg-white hover:bg-[#f9fafb] transition-colors`}
              >
                <span className={pinLeft}>
                  <TaskName task={task} />
                </span>

                <span>
                  <ExportStatusBadge status={task.status} />
                </span>

                <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333] whitespace-nowrap">
                  {task.rows === null ? '—' : task.rows.toLocaleString('en-GB')}
                </span>

                <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333] whitespace-nowrap">
                  {task.fileSize ?? '—'}
                </span>

                <span className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] whitespace-nowrap">
                  {formatMoment(task.submittedAt)}
                </span>

                <span className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] whitespace-nowrap">
                  {formatMoment(task.completedAt)}
                </span>

                <span
                  className={`font-['Cabin',sans-serif] text-[13px] whitespace-nowrap ${
                    expired ? 'text-[#9ca3af]' : 'text-[#6a7282]'
                  }`}
                  title={expired && task.expiresAt ? `Expired on ${formatDay(task.expiresAt)}` : undefined}
                >
                  {!task.expiresAt ? '—' : expired ? 'Expired' : formatDay(task.expiresAt)}
                </span>

                <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333] truncate">
                  {task.operator}
                </span>

                <span className={pinRight}>
                  <button
                    disabled={!downloadable}
                    aria-label="Download"
                    onClick={() => handleDownload(task)}
                    title={
                      downloadable
                        ? 'Download the export file'
                        : expired
                          ? 'The file is no longer available'
                          : 'Available once the export succeeds'
                    }
                    className="cursor-pointer w-9 h-9 -my-1.5 flex items-center justify-center rounded-md text-[#45556c] hover:bg-gray-100 transition-colors disabled:cursor-not-allowed disabled:text-[#9ca3af] disabled:hover:bg-transparent"
                  >
                    <Download size={16} />
                  </button>
                </span>
              </div>
            );
          })}
        </div>

        {rows.length === 0 && (
          <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] px-4 py-6 text-center">
            No export tasks match "{search}"
          </p>
        )}

        <div className="flex items-center justify-end gap-3 px-4 py-3">
          <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>
          <div className="flex items-center gap-1">
            <PageButton disabled={current === 1} onClick={() => setPage(current - 1)}>
              <ChevronLeft size={14} />
            </PageButton>
            <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333] w-8 text-center">
              {current}
            </span>
            <PageButton disabled={current === pageCount} onClick={() => setPage(current + 1)}>
              <ChevronRight size={14} />
            </PageButton>
          </div>
        </div>
      </div>
    </>
  );
}

function PageButton({ children, disabled, onClick }: { children: React.ReactNode; disabled: boolean; onClick: () => void }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`${CONTROL_BASE} cursor-pointer w-8 h-8 flex items-center justify-center rounded-md text-[#45556c]`}
    >
      {children}
    </button>
  );
}
