import { useEffect, useState } from 'react';
import { DownloadSimple } from '@phosphor-icons/react';
import { ExportIcon } from '../../shared/actionIcons';
import { SearchInput } from '../../shared/SearchInput';
import { EmptyState } from '../../shared/EmptyState';
import { ExportStatusBadge } from '../ExportStatusBadge';
import { IconButton } from '../../shared/IconButton';
import { Pagination } from '../../shared/Pagination';
import { useExports } from '../../../contexts/ExportsContext';
import { useTestScope } from '../../../contexts/TestScopeContext';
import { toast } from '../../shared/Toasts';
import { hasExpired } from '../exportTasks';
import type { ExportTask } from '../exportTasks';
import { BODY_STRONG } from '../../shared/typeStyles';
import { Table, type Column } from '../../shared/Table';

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
      className={`${BODY_STRONG} flex min-w-0`}
    >
      <span className="truncate">{full.slice(0, -TAIL)}</span>
      <span className="shrink-0">{full.slice(-TAIL)}</span>
    </span>
  );
}

const isDownloadable = (task: ExportTask) => task.status === 'success' && !hasExpired(task.expiresAt);

// Every column but the name is sized to its longest value so nothing wraps;
// the name takes whatever is left.
const COLUMNS: Column<ExportTask>[] = [
  { title: 'Task name', width: 240, pinned: 'left', cell: task => <TaskName task={task} /> },
  { title: 'Export status', width: 128, grow: 0, cell: task => <ExportStatusBadge status={task.status} /> },
  { title: 'Export rows', width: 104, grow: 0, cell: task => (task.rows === null ? '—' : task.rows.toLocaleString('en-GB')) },
  { title: 'File size', width: 88, grow: 0, cell: task => task.fileSize ?? '—' },
  { title: 'Submission time', width: 140, grow: 0, cell: task => formatMoment(task.submittedAt) },
  { title: 'Completion time', width: 140, grow: 0, cell: task => formatMoment(task.completedAt) },
  {
    title: 'Download expires',
    width: 136,
    grow: 0,
    cell: task => {
      if (!task.expiresAt) return '—';
      if (!hasExpired(task.expiresAt)) return formatDay(task.expiresAt);
      return (
        <span className="text-[color:var(--text-tertiary)]" title={`Expired on ${formatDay(task.expiresAt)}`}>
          Expired
        </span>
      );
    },
  },
  { title: 'Operator', width: 124, grow: 0, cell: task => <div className="truncate pr-3">{task.operator}</div> },
];

export function SettingsExportsTab() {
  // The tray points here, so arriving answers it, by its own button or by the
  // rail. Left up, it covers the pager.
  const { dismissTray } = useExports();
  useEffect(() => dismissTray(), []);

  return (
    <div className="py-6">
      <h2 className="font-bold text-[24px] text-[color:var(--text-primary)]">Export Management</h2>
      <p className="text-[14px] text-[color:var(--text-tertiary)] mb-4">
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

  const columns: Column<ExportTask>[] = [
    ...COLUMNS,
    {
      // Named by its icon; a header over one button is noise.
      title: '',
      width: 69,
      grow: 0,
      pinned: 'right',
      cell: task => {
        const downloadable = isDownloadable(task);
        return (
          <IconButton
            icon={DownloadSimple}
            variant="text"
            disabled={!downloadable}
            aria-label="Download"
            onClick={() => handleDownload(task)}
            title={
              downloadable
                ? 'Download the export file'
                : hasExpired(task.expiresAt)
                  ? 'The file is no longer available'
                  : 'Available once the export succeeds'
            }
            // flex, not the default inline-flex: inline, it sits on a text
            // baseline and the line box adds height to the row.
            className="flex -my-1.5"
          />
        );
      },
    },
  ];

  // Nothing has ever been exported: there is nothing to search and nothing to
  // page through either, so the controls for both go with the rows.
  if (tasks.length === 0) {
    return (
      <>
        <h3 className="font-bold text-[16px] text-[color:var(--text-primary)] mb-3">Export tasks</h3>
        <div className="bg-[color:var(--surface-default)] rounded-xl border border-[color:var(--border-default)]">
          <EmptyState
            icon={<ExportIcon size={28} className="text-[color:var(--text-tertiary)]" />}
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
        <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">Export tasks</h3>
        <div className="w-full max-w-xs">
          <SearchInput
            value={search}
            onChange={value => { setSearch(value); setPage(1); }}
            placeholder="Search export tasks..."
          />
        </div>
      </div>

      <Table
        columns={columns}
        rows={rows}
        rowKey={task => task.id}
        empty={`No export tasks match "${search}"`}
        footer={
          <Pagination
            page={current}
            pageSize={PAGE_SIZE}
            total={results.length}
            onChange={setPage}
            noun={results.length === 1 ? 'result' : 'results'}
          />
        }
      />
    </>
  );
}
