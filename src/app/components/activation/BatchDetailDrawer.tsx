import { useEffect, useState } from 'react';
import { Pagination } from '../shared/Pagination';
import { Badge } from '../shared/Badge';
import { Info, DownloadSimple, CheckCircle, XCircle } from '@phosphor-icons/react';
import { Drawer } from '../shared/Drawer';
import { Alert } from '../shared/Alert';
import { Steps, type StepState } from '../shared/Steps';
import { Button } from '../shared/Button';
import { SearchInput } from '../shared/SearchInput';
import { StatusPill } from './StatusPill';
import {
  STEPS,
  RESULT_COLUMNS,
  DRAWER_PAGE_SIZE,
  formatUploadTime,
  type ActivationBatch,
  type ActivationRow,
  type StepKey,
} from './activationData';
import { Table, type Column } from '../shared/Table';

// AC-26 replaced the old "everything turns green at the end" rule, but AC-25's
// sentence saying so is still in the PRD. A step that wiped out every row shows
// red; one the batch never reached stays grey; a step some rows survived counts
// as done, which is the reading the PM has not confirmed yet.
function stepStates(batch: ActivationBatch): Record<StepKey, StepState> {
  const order: StepKey[] = ['received', 'validating', 'generating', 'triggering'];

  if (batch.status === 'processing') {
    const at = order.indexOf(batch.stoppedAt ?? 'validating');
    return order.reduce((acc, key, i) => {
      acc[key] = i < at ? 'done' : i === at ? 'active' : 'pending';
      return acc;
    }, {} as Record<StepKey, StepState>);
  }

  if (batch.status === 'failed') {
    const at = order.indexOf(batch.stoppedAt ?? 'validating');
    return order.reduce((acc, key, i) => {
      acc[key] = i < at ? 'done' : i === at ? 'failed' : 'pending';
      return acc;
    }, {} as Record<StepKey, StepState>);
  }

  return order.reduce((acc, key) => {
    acc[key] = 'done';
    return acc;
  }, {} as Record<StepKey, StepState>);
}

function RowStatusCell({ row }: { row: ActivationRow }) {
  return row.rowStatus === 'valid' ? (
    <span className="flex items-center gap-1.5 text-[color:var(--status-success-text)]">
      <CheckCircle size={14} />
      Valid
    </span>
  ) : (
    <span className="flex items-center gap-1.5 text-[color:var(--status-error-text)]">
      <XCircle size={14} />
      Failed
    </span>
  );
}

function EmailTriggeredCell({ row }: { row: ActivationRow }) {
  if (row.emailTriggered === 'none') return <span className="text-[color:var(--text-tertiary)]">—</span>;
  const triggered = row.emailTriggered === 'triggered';
  return (
    <Badge tone={triggered ? 'success' : 'error'}>
      {triggered ? 'Triggered' : 'Trigger Failed'}
    </Badge>
  );
}

function cell(row: ActivationRow, key: keyof ActivationRow) {
  if (key === 'rowStatus') return <RowStatusCell row={row} />;
  if (key === 'emailTriggered') return <EmailTriggeredCell row={row} />;
  const value = row[key];
  if (!value) return <span className="text-[color:var(--text-tertiary)]">—</span>;
  return (
    <span
      className={`truncate block ${key === 'failureReason' ? 'text-[color:var(--status-error-text)]' : ''}`}
      title={String(value)}
    >
      {value}
    </span>
  );
}

// The first and the last carry the row's own 16px, on top of their width.
const COLUMNS: Column<ActivationRow>[] = RESULT_COLUMNS.map((col, i) => ({
  title: col.label,
  width: col.px + (i === 0 || i === RESULT_COLUMNS.length - 1 ? 16 : 0),
  cell: row => <div className="pr-3">{cell(row, col.key)}</div>,
}));

interface BatchDetailDrawerProps {
  batch: ActivationBatch | null;
  onClose: () => void;
  onDownload: (batch: ActivationBatch) => void;
}

export function BatchDetailDrawer({ batch, onClose, onDownload }: BatchDetailDrawerProps) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setPage(0);
    setSearch('');
  }, [batch?.id]);

  if (!batch) return null;

  const processing = batch.status === 'processing';
  const states = stepStates(batch);
  const rows = search.trim()
    ? batch.failedSample.filter(r => r.email.toLowerCase().includes(search.toLowerCase().trim()))
    : batch.failedSample;
  const pageCount = Math.max(1, Math.ceil(rows.length / DRAWER_PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const visible = rows.slice(current * DRAWER_PAGE_SIZE, (current + 1) * DRAWER_PAGE_SIZE);

  return (
    <Drawer
      open={batch !== null}
      onClose={onClose}
      width={920}
      header={
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <span className="font-bold text-[16px] text-[color:var(--text-primary)] truncate">
              {batch.fileName}
            </span>
            <StatusPill status={batch.status} />
          </div>
          <div className="font-normal text-[12px] text-[color:var(--text-tertiary)]">
            Uploaded by {batch.createdBy} · {formatUploadTime(batch.uploadedAt)} ·{' '}
            {batch.totalRows.toLocaleString('en-GB')} rows
          </div>
        </div>
      }
    >

        <div className="p-5">
          <Steps items={STEPS.map(step => ({ title: step.label, state: states[step.key] }))} />

          <Alert tone="info" className="mt-5">
            Once the membership activation credential is generated, the system will automatically send the
            activation email to users who have passed verification.
          </Alert>

          {!processing && (
            <div className="mt-6">
              <div className="flex items-end justify-between gap-4 mb-3">
                <div>
                  <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">Failed details</h3>
                  <p className="text-[12px] text-[color:var(--text-tertiary)] mt-0.5">
                    Showing failed rows. Download the result file to view details for all users.
                  </p>
                </div>
                <Button variant="outlined" className="shrink-0" onClick={() => onDownload(batch)}>
                  <DownloadSimple size={14} />
                  Download result file
                </Button>
              </div>

              {batch.failedSample.length === 0 ? (
                <div className="rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] py-12 text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-[color:var(--status-success-bg-default)] flex items-center justify-center mb-3">
                    <CheckCircle size={20} className="text-[color:var(--status-success-text)]" />
                  </div>
                  <p className="text-[14px] text-[color:var(--text-primary)]">No failed rows in this batch.</p>
                </div>
              ) : (
                <>
                  <SearchInput
                    value={search}
                    onChange={v => { setSearch(v); setPage(0); }}
                    placeholder="Search failed rows by email..."
                    className="max-w-[280px] mb-3"
                  />

                  <Table
                    size="small"
                    columns={COLUMNS}
                    rows={visible}
                    rowKey={row => row.id}
                    empty="No failed rows match your search."
                  />

                  <div className="mt-3">
                    <Pagination
                      page={current + 1}
                      pageSize={DRAWER_PAGE_SIZE}
                      total={rows.length}
                      onChange={p => setPage(p - 1)}
                      noun={rows.length === 1 ? 'failed row' : 'failed rows'}
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
    </Drawer>
  );
}
