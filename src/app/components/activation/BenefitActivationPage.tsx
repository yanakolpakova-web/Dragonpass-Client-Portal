import { useState } from 'react';
import { Upload, ChevronLeft, ChevronRight, UploadCloud } from 'lucide-react';
import { DownloadIcon } from '../shared/actionIcons';
import { PageShell } from '../shared/PageShell';
import { TestModeBadge } from '../shared/TestModeBadge';
import { SearchInput } from '../shared/SearchInput';
import { Button } from '../shared/Button';
import { FilterSelect } from '../shared/FilterSelect';
import { CONTROL_BASE } from '../shared/fieldStyles';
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

const columns = [
  { key: 'fileName', label: 'FILE NAME', width: 'w-[24%]' },
  { key: 'totalRows', label: 'TOTAL ROWS', width: 'w-[10%]' },
  { key: 'validRows', label: 'VALID ROWS', width: 'w-[10%]' },
  { key: 'failedRows', label: 'FAILED ROWS', width: 'w-[10%]' },
  { key: 'status', label: 'STATUS', width: 'w-[12%]' },
  { key: 'createdBy', label: 'CREATED BY', width: 'w-[13%]' },
  { key: 'uploadTime', label: 'UPLOAD TIME', width: 'flex-1' },
  { key: 'actions', label: 'ACTIONS', width: 'w-[130px]' },
];

const num = (n: number) => n.toLocaleString('en-GB');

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
                <h1 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">Benefit Activation</h1>
                <TestModeBadge />
              </div>
              <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
                Upload the end-user list to guide users to activate their Dragonpass membership benefits. Emails containing activation instructions will be sent automatically.
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <Button variant="ghost" onClick={handleDownloadTemplate}>
                <DownloadIcon size={14} />
                Download Template
              </Button>
              <Button onClick={startUpload}>
                <Upload size={16} />
                Upload User List
              </Button>
            </div>
          </div>
        </div>

        {batches.length === 0 ? (
          <EmptyState
            icon={<UploadCloud size={28} className="text-[#6a7282]" />}
            title="No uploads yet"
            description="Upload your first end-user list to start DP App membership activation"
          >
            <Button onClick={startUpload}>
              <Upload size={16} />
              Upload User List
            </Button>
          </EmptyState>
        ) : (
          <>
            {/* Filter bar */}
            <div className="px-6 py-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput
                  value={search}
                  onChange={v => { setSearch(v); setPage(0); }}
                  placeholder="Search by file name or creator..."
                  className="w-[260px] shrink-0"
                />
                <FilterSelect
                  label="Status"
                  value={status}
                  onChange={v => { setStatus(v); setPage(0); }}
                  options={STATUS_OPTIONS}
                />
                <FilterSelect
                  label="Date"
                  value={dateRange}
                  onChange={v => { setDateRange(v); setPage(0); }}
                  options={DATE_OPTIONS}
                />
                <Button
                  variant="text"
                  className="h-9 px-3 text-[12px]"
                  disabled={!filtersActive}
                  onClick={clearAll}
                >
                  Clear all
                </Button>
              </div>
            </div>

            {/* Table */}
            {/* pb-20, not pb-6: the fixed Dev Docs button sits over the
                bottom-right corner, which is where the pager lives. */}
            <div className="px-6 pb-20">
              <div className="bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
                <div className="border-b border-[#e5e7eb] bg-[#f9fafb]">
                  <div className="flex items-center px-4 py-3">
                    {columns.map(col => (
                      <div key={col.key} className={`${col.width} shrink-0`}>
                        <span className="font-['Cabin',sans-serif] font-semibold text-[11px] text-[#6a7282] uppercase tracking-wider">
                          {col.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {visible.length === 0 ? (
                  <div className="px-4 py-12 text-center font-['Cabin',sans-serif] text-[14px] text-[#9ca3af]">
                    No uploads match your filters.
                  </div>
                ) : (
                  visible.map(batch => {
                    const processing = batch.status === 'processing';
                    return (
                      <div
                        key={batch.id}
                        className="flex items-center px-4 py-3.5 border-b border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors cursor-pointer"
                        onClick={() => setOpenBatch(batch)}
                      >
                        <div className="w-[24%] shrink-0 pr-3">
                          <div className="font-['Cabin',sans-serif] font-semibold text-[13px] text-[#0a2333] truncate">
                            {batch.fileName}
                          </div>
                        </div>
                        <div className="w-[10%] shrink-0 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">
                          {num(batch.totalRows)}
                        </div>
                        <div className="w-[10%] shrink-0 font-['Cabin',sans-serif] text-[13px] text-[#0a2333]">
                          {processing ? <span className="text-[#9ca3af]">—</span> : num(batch.validRows)}
                        </div>
                        <div className="w-[10%] shrink-0 font-['Cabin',sans-serif] text-[13px]">
                          {processing ? (
                            <span className="text-[#9ca3af]">—</span>
                          ) : (
                            <span className={batch.failedRows > 0 ? 'text-[#dc2626] font-semibold' : 'text-[#0a2333]'}>
                              {num(batch.failedRows)}
                            </span>
                          )}
                        </div>
                        <div className="w-[12%] shrink-0">
                          <StatusPill status={batch.status} />
                        </div>
                        <div className="w-[13%] shrink-0 font-['Cabin',sans-serif] text-[13px] text-[#0a2333] truncate pr-3">
                          {batch.createdBy}
                        </div>
                        <div className="flex-1 shrink-0 font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
                          {formatUploadTime(batch.uploadedAt)}
                        </div>
                        <div className="w-[130px] shrink-0 flex items-center gap-3" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => setOpenBatch(batch)}
                            className="cursor-pointer font-['Cabin',sans-serif] text-[13px] text-[#0a2333] font-medium hover:underline"
                          >
                            View
                          </button>
                          {processing ? (
                            <span
                              title="Available after processing completes"
                              className="inline-flex items-center gap-1 font-['Cabin',sans-serif] text-[13px] text-[#9ca3af] cursor-not-allowed"
                            >
                              <DownloadIcon size={13} />
                              Download
                            </span>
                          ) : (
                            <button
                              onClick={() => handleDownload(batch)}
                              className="cursor-pointer inline-flex items-center gap-1 font-['Cabin',sans-serif] text-[13px] text-[#1447e6] hover:underline"
                            >
                              <DownloadIcon size={13} />
                              Download
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="font-['Cabin',sans-serif] text-[12px] text-[#9ca3af]">
                  {filtered.length} upload{filtered.length !== 1 ? 's' : ''}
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
                      Page {current + 1} of {pageCount}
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
