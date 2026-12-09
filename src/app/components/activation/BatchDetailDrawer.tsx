import { useEffect, useState } from 'react';
import { Check, Loader2, AlertTriangle, Info, Download, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Button } from '../shared/Button';
import { SearchInput } from '../shared/SearchInput';
import { CONTROL_BASE } from '../shared/fieldStyles';
import { StatusPill } from './StatusPill';
import {
  STEPS,
  RESULT_COLUMNS,
  RESULT_TABLE_WIDTH,
  DRAWER_PAGE_SIZE,
  formatUploadTime,
  type ActivationBatch,
  type ActivationRow,
  type StepKey,
} from './activationData';

type StepState = 'done' | 'active' | 'failed' | 'pending';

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

function StepMarker({ state }: { state: StepState }) {
  if (state === 'done') {
    return (
      <span className="w-6 h-6 rounded-full bg-[#dcfce7] flex items-center justify-center shrink-0">
        <Check size={13} className="text-[#166534]" />
      </span>
    );
  }
  if (state === 'active') {
    return (
      <span className="w-6 h-6 rounded-full bg-[#dbeafe] flex items-center justify-center shrink-0">
        <Loader2 size={13} className="text-[#1e40af] animate-spin" />
      </span>
    );
  }
  if (state === 'failed') {
    return (
      <span className="w-6 h-6 rounded-full bg-[#fee2e2] flex items-center justify-center shrink-0">
        <AlertTriangle size={12} className="text-[#991b1b]" />
      </span>
    );
  }
  return <span className="w-6 h-6 rounded-full bg-[#f3f4f6] border border-[#e5e7eb] shrink-0" />;
}

function Stepper({ batch }: { batch: ActivationBatch }) {
  const states = stepStates(batch);
  return (
    <div className="flex items-start">
      {STEPS.map((step, i) => {
        const state = states[step.key];
        return (
          <div key={step.key} className="flex-1 flex items-start gap-2 min-w-0">
            <div className="flex flex-col items-center shrink-0">
              <StepMarker state={state} />
            </div>
            <div className="min-w-0 flex-1">
              <div
                className={`font-['Cabin',sans-serif] text-[12px] leading-tight ${
                  state === 'pending' ? 'text-[#9ca3af]' : state === 'failed' ? 'text-[#991b1b] font-medium' : 'text-[#0a2333] font-medium'
                }`}
              >
                {step.label}
              </div>
            </div>
            {i < STEPS.length - 1 && <div className="h-px flex-1 bg-[#e5e7eb] mt-3 mx-1 min-w-[12px]" />}
          </div>
        );
      })}
    </div>
  );
}

function RowStatusCell({ row }: { row: ActivationRow }) {
  return row.rowStatus === 'valid' ? (
    <span className="inline-flex items-center gap-1 font-['Cabin',sans-serif] text-[12px] text-[#166534]">
      <CheckCircle2 size={12} />
      Valid
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 font-['Cabin',sans-serif] text-[12px] text-[#991b1b]">
      <XCircle size={12} />
      Failed
    </span>
  );
}

function EmailTriggeredCell({ row }: { row: ActivationRow }) {
  if (row.emailTriggered === 'none') return <span className="text-[#9ca3af] text-[12px]">—</span>;
  const triggered = row.emailTriggered === 'triggered';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-['Cabin',sans-serif] ${
        triggered ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#fee2e2] text-[#991b1b]'
      }`}
    >
      {triggered ? 'Triggered' : 'Trigger Failed'}
    </span>
  );
}

function cell(row: ActivationRow, key: keyof ActivationRow) {
  if (key === 'rowStatus') return <RowStatusCell row={row} />;
  if (key === 'emailTriggered') return <EmailTriggeredCell row={row} />;
  const value = row[key];
  if (!value) return <span className="text-[#9ca3af] text-[12px]">—</span>;
  return (
    <span
      className={`font-['Cabin',sans-serif] text-[12px] truncate block ${
        key === 'failureReason' ? 'text-[#dc2626]' : 'text-[#0a2333]'
      }`}
      title={String(value)}
    >
      {value}
    </span>
  );
}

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
  const rows = search.trim()
    ? batch.failedSample.filter(r => r.email.toLowerCase().includes(search.toLowerCase().trim()))
    : batch.failedSample;
  const pageCount = Math.max(1, Math.ceil(rows.length / DRAWER_PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const visible = rows.slice(current * DRAWER_PAGE_SIZE, (current + 1) * DRAWER_PAGE_SIZE);

  return (
    <Sheet open={batch !== null} onOpenChange={o => !o && onClose()}>
      <SheetContent side="right" className="w-[920px] sm:max-w-[920px] p-0 overflow-y-auto">
        <SheetHeader className="p-5 border-b border-[#e5e7eb]">
          <div className="flex items-center gap-3">
            <SheetTitle className="font-['Cabin',sans-serif] font-bold text-[16px] text-[#0a2333] truncate">
              {batch.fileName}
            </SheetTitle>
            <StatusPill status={batch.status} />
          </div>
          <SheetDescription className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
            Uploaded by {batch.createdBy} · {formatUploadTime(batch.uploadedAt)} ·{' '}
            {batch.totalRows.toLocaleString('en-GB')} rows
          </SheetDescription>
        </SheetHeader>

        <div className="p-5">
          <Stepper batch={batch} />

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#eff6ff] border border-[#bedbff] px-4 py-3">
            <Info size={14} className="text-[#1447e6] shrink-0 mt-0.5" />
            <p className="font-['Cabin',sans-serif] text-[12px] text-[#1e40af] leading-relaxed">
              Once the membership activation credential is generated, the system will automatically send the
              activation email to users who have passed verification.
            </p>
          </div>

          {!processing && (
            <div className="mt-6">
              <div className="flex items-end justify-between gap-4 mb-3">
                <div>
                  <h3 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333]">Failed details</h3>
                  <p className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282] mt-0.5">
                    Showing failed rows. Download the result file to view details for all users.
                  </p>
                </div>
                <Button variant="ghost" className="h-9 shrink-0" onClick={() => onDownload(batch)}>
                  <Download size={14} />
                  Download result file
                </Button>
              </div>

              {batch.failedSample.length === 0 ? (
                <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] py-12 text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-[#dcfce7] flex items-center justify-center mb-3">
                    <CheckCircle2 size={20} className="text-[#166534]" />
                  </div>
                  <p className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">No failed rows in this batch.</p>
                </div>
              ) : (
                <>
                  <SearchInput
                    value={search}
                    onChange={v => { setSearch(v); setPage(0); }}
                    placeholder="Search failed rows by email..."
                    className="max-w-[280px] mb-3"
                  />

                  <div className="rounded-xl border border-[#e5e7eb] overflow-x-auto">
                    <div style={{ minWidth: RESULT_TABLE_WIDTH }}>
                      <div className="flex items-center px-4 py-2.5 bg-[#f9fafb] border-b border-[#e5e7eb]">
                        {RESULT_COLUMNS.map(col => (
                          <div key={col.key} style={{ width: col.px }} className="shrink-0 pr-3">
                            <span className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider">
                              {col.label}
                            </span>
                          </div>
                        ))}
                      </div>
                      {visible.length === 0 ? (
                        <div className="px-4 py-10 text-center font-['Cabin',sans-serif] text-[13px] text-[#9ca3af]">
                          No failed rows match your search.
                        </div>
                      ) : (
                        visible.map(row => (
                          <div
                            key={row.id}
                            className="flex items-center px-4 py-2.5 border-b border-[#e5e7eb] last:border-b-0 hover:bg-[#f9fafb] transition-colors"
                          >
                            {RESULT_COLUMNS.map(col => (
                              <div key={col.key} style={{ width: col.px }} className="shrink-0 pr-3 min-w-0">
                                {cell(row, col.key)}
                              </div>
                            ))}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-['Cabin',sans-serif] text-[12px] text-[#9ca3af]">
                      {rows.length.toLocaleString('en-GB')} failed row{rows.length !== 1 ? 's' : ''}
                    </span>
                    {pageCount > 1 && (
                      <div className="flex items-center gap-2">
                        <button
                          disabled={current === 0}
                          onClick={() => setPage(current - 1)}
                          className={`${CONTROL_BASE} cursor-pointer w-8 h-8 flex items-center justify-center rounded-md disabled:opacity-40`}
                        >
                          <ChevronLeft size={14} className="text-[#45556c]" />
                        </button>
                        <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
                          Page {current + 1} of {pageCount.toLocaleString('en-GB')}
                        </span>
                        <button
                          disabled={current >= pageCount - 1}
                          onClick={() => setPage(current + 1)}
                          className={`${CONTROL_BASE} cursor-pointer w-8 h-8 flex items-center justify-center rounded-md disabled:opacity-40`}
                        >
                          <ChevronRight size={14} className="text-[#45556c]" />
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
