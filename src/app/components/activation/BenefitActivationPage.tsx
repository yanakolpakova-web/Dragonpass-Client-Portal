import { useState } from 'react';
import { UploadSimple, CloudArrowUp } from '@phosphor-icons/react';
import { DownloadIcon } from '../shared/actionIcons';
import { PageShell } from '../shared/PageShell';
import { TestModeBadge } from '../shared/TestModeBadge';
import { SearchInput } from '../shared/SearchInput';
import { FilterBar } from '../shared/FilterBar';
import { Button } from '../shared/Button';
import { IconButton } from '../shared/IconButton';
import { Pagination } from '../shared/Pagination';
import { DropdownButton } from '../shared/DropdownButton';
import { EmptyState } from '../shared/EmptyState';
import { StatusPill } from './StatusPill';
import { UploadUserListModal } from './UploadUserListModal';
import { DataProcessingModal } from './DataProcessingModal';
import { BatchDetailDrawer } from './BatchDetailDrawer';
import { toast } from '../shared/Toasts';
import { downloadUserListTemplate } from './userListTemplate';
import {
  MOCK_BATCHES,
  LIST_PAGE_SIZE,
  formatUploadTime,
  type ActivationBatch,
  type BatchStatus,
} from './activationData';
import { BODY_STRONG } from '../shared/typeStyles';
import { RowCaret, Table, type Column } from '../shared/Table';

const STATUS_OPTIONS = [
  { value: 'processing', label: 'Processing' },
  { value: 'success', label: 'Success' },
  { value: 'partial-failed', label: 'Partial Failed' },
  { value: 'failed', label: 'Failed' },
];

const DATE_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

const num = (n: number) => n.toLocaleString('en-GB');

const NONE = <span className="text-[color:var(--text-tertiary)]">—</span>;

// Sized from what each column holds, measured on 17 Dec at 14px: the longest
// timestamp is 111px, the widest status pill 85, the longest name 82, the
// longest file name 171 (D95).
const COLUMNS: Column<ActivationBatch>[] = [
  {
    title: 'File name',
    width: 260,
    pinned: 'left',
    cell: batch => <div className={`${BODY_STRONG} truncate`}>{batch.fileName}</div>,
  },
  // 16 more than the numbers beside it: it follows the pinned name's divider.
  { title: 'Total rows', width: 116, cell: batch => num(batch.totalRows) },
  {
    title: 'Valid rows',
    width: 100,
    cell: batch => (batch.status === 'processing' ? NONE : num(batch.validRows)),
  },
  {
    title: 'Failed rows',
    width: 100,
    // The red says something went wrong; the weight said it a second time, and
    // a cell value carries no weight of its own (Yana, 21 Dec).
    cell: batch => {
      if (batch.status === 'processing') return NONE;
      return batch.failedRows > 0
        ? <span className="text-[color:var(--status-error-text)]">{num(batch.failedRows)}</span>
        : num(batch.failedRows);
    },
  },
  { title: 'Status', width: 116, cell: batch => <StatusPill status={batch.status} /> },
  { title: 'Created by', width: 112, cell: batch => <div className="truncate pr-3">{batch.createdBy}</div> },
  // A value of fixed length does not grow: every pixel added to it is empty.
  { title: 'Upload time', width: 140, grow: 0, cell: batch => formatUploadTime(batch.uploadedAt) },
];

interface BenefitActivationPageProps {
  activeView: string;
  onNavigate: (id: string) => void;
}

export function BenefitActivationPage({ activeView, onNavigate }: BenefitActivationPageProps) {
  const [batches, setBatches] = useState<ActivationBatch[]>(MOCK_BATCHES);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [page, setPage] = useState(0);
  const [consentOpen, setConsentOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [openBatch, setOpenBatch] = useState<ActivationBatch | null>(null);

  const filtersActive = search.trim() !== '' || status !== '' || dateRange !== '';

  const clearAll = () => {
    setSearch('');
    setStatus('');
    setDateRange('');
    setPage(0);
  };

  const filtered = batches.filter(b => {
    if (status && b.status !== (status as BatchStatus)) return false;
    if (dateRange) {
      const cutoff = Date.now() - Number(dateRange) * 86400000;
      if (new Date(b.uploadedAt).getTime() < cutoff) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!b.fileName.toLowerCase().includes(q) && !b.createdBy.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / LIST_PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const visible = filtered.slice(current * LIST_PAGE_SIZE, (current + 1) * LIST_PAGE_SIZE);

  const handleSubmit = (batch: ActivationBatch) => {
    setBatches(prev => [batch, ...prev]);
    setUploadOpen(false);
    setPage(0);
    toast.success('Upload submitted. Processing in progress.');
  };

  const handleDownload = (batch: ActivationBatch) => {
    toast.success(`Preparing result file for ${batch.fileName}`);
  };

  // 1px divider + 16 + 36px button + 12 + 16px chevron + 16. The 12 is the
  // point: at 4 the chevron sat against the button's hover square and the two
  // read as a pair of controls, which is exactly what the chevron is not
  // (Yana, 18 Dec).
  const columns: Column<ActivationBatch>[] = [
    ...COLUMNS,
    {
      title: 'Actions',
      width: 97,
      grow: 0,
      pinned: 'right',
      cell: batch => {
        const processing = batch.status === 'processing';
        return (
          <div className="flex items-center justify-end gap-3">
            {/* Disabled rather than hidden: the row keeps its shape while the
                batch is still processing, and the title says why. */}
            <span onClick={e => e.stopPropagation()}>
              <IconButton
                variant="text"
                icon={DownloadIcon}
                aria-label={`Download ${batch.fileName}`}
                disabled={processing}
                title={processing ? 'Available after processing completes' : undefined}
                onClick={() => handleDownload(batch)}
              />
            </span>
            <RowCaret />
          </div>
        );
      },
    },
  ];

  // Uploading starts at the privacy agreement; the dropzone only opens once it
  // has been accepted.
  const startUpload = () => setConsentOpen(true);

  const handleAgree = () => {
    setConsentOpen(false);
    setUploadOpen(true);
  };

  const handleDownloadTemplate = async () => {
    await downloadUserListTemplate();
    toast.success('Template downloaded');
  };

  return (
    <PageShell activeView={activeView} onNavigate={onNavigate}>
      <div className="flex flex-col flex-1 overflow-auto w-full max-w-[1440px] mx-auto">
        <div className="px-6 pt-5 pb-1 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-0.5">
                <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">Benefit Activation</h1>
                <TestModeBadge />
              </div>
              <p className="text-[14px] text-[color:var(--text-tertiary)]">
                Upload the end-user list to guide users to activate their Dragonpass membership benefits. Emails containing activation instructions will be sent automatically.
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <Button variant="outlined" onClick={handleDownloadTemplate}>
                <DownloadIcon size={14} />
                Download Template
              </Button>
              <Button onClick={startUpload}>
                <UploadSimple size={16} />
                Upload User List
              </Button>
            </div>
          </div>
        </div>

        {batches.length === 0 ? (
          <EmptyState
            icon={<CloudArrowUp size={28} className="text-[color:var(--text-tertiary)]" />}
            title="No uploads yet"
            description="Upload your first end-user list to start DP App membership activation"
          >
            <Button onClick={startUpload}>
              <UploadSimple size={16} />
              Upload User List
            </Button>
          </EmptyState>
        ) : (
          <>
            {/* Filter bar */}
            <div className="px-6 py-3 shrink-0">
              <FilterBar
                search={
                  <SearchInput
                    value={search}
                    onChange={v => { setSearch(v); setPage(0); }}
                    placeholder="Search by file name or creator..."
                    className="w-[260px]"
                  />
                }
                filters={<>
                  <DropdownButton
                    label="Status"
                    value={status}
                    onChange={v => { setStatus(v); setPage(0); }}
                    options={STATUS_OPTIONS}
                  />
                  <DropdownButton
                    label="Date"
                    value={dateRange}
                    onChange={v => { setDateRange(v); setPage(0); }}
                    options={DATE_OPTIONS}
                  />
                  <Button
                    variant="text"
                    className="px-3"
                    disabled={!filtersActive}
                    onClick={clearAll}
                  >
                    Clear all
                  </Button>
                </>}
              />
            </div>

            {/* Table */}
            {/* pb-20, not pb-6: the fixed Dev Docs button sits over the
                bottom-right corner, which is where the pager lives. */}
            <div className="px-6 pb-20">
              <Table
                columns={columns}
                rows={visible}
                rowKey={batch => batch.id}
                onOpen={setOpenBatch}
                openLabel={batch => `Open ${batch.fileName}`}
                empty="No uploads match your filters."
              />

              <div className="mt-3">
                <Pagination
                  page={current + 1}
                  pageSize={LIST_PAGE_SIZE}
                  total={filtered.length}
                  onChange={p => setPage(p - 1)}
                  noun={filtered.length === 1 ? 'upload' : 'uploads'}
                />
              </div>
            </div>
          </>
        )}
      </div>

      <DataProcessingModal
        open={consentOpen}
        onClose={() => setConsentOpen(false)}
        onAgree={handleAgree}
      />
      <UploadUserListModal open={uploadOpen} onClose={() => setUploadOpen(false)} onSubmit={handleSubmit} />
      <BatchDetailDrawer
        batch={openBatch}
        onClose={() => setOpenBatch(null)}
        onDownload={handleDownload}
      />
    </PageShell>
  );
}
