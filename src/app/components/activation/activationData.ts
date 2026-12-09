export type BatchStatus = 'processing' | 'success' | 'partial-failed' | 'failed';
export type RowStatus = 'valid' | 'failed';
export type EmailTrigger = 'triggered' | 'trigger-failed' | 'none';

export interface ActivationRow {
  id: string;
  email: string;
  clientName: string;
  memberTier: string;
  dpid: string;
  activationCode: string;
  deeplink: string;
  rowStatus: RowStatus;
  failureReason: string;
  emailTriggered: EmailTrigger;
}

export interface ActivationBatch {
  id: string;
  fileName: string;
  totalRows: number;
  validRows: number;
  failedRows: number;
  status: BatchStatus;
  createdBy: string;
  uploadedAt: string;
  /** Which step the batch is on while processing, or the step that wiped out every row. */
  stoppedAt?: StepKey;
  failedSample: ActivationRow[];
}

export type StepKey = 'received' | 'validating' | 'generating' | 'triggering';

export const STEPS: { key: StepKey; label: string }[] = [
  { key: 'received', label: 'Upload received' },
  { key: 'validating', label: 'Validating users' },
  { key: 'generating', label: 'Generating activation info' },
  { key: 'triggering', label: 'Triggering emails' },
];

// Phase 2 (PRD AC-11 still generates a per-user deeplink, but the PM moved deep
// links out of the MVP). Flipping this back on restores the 9th column across
// the drawer table and the export without touching either layout.
export const SHOW_DEEPLINK = false;

export interface ResultColumn {
  key: keyof ActivationRow;
  label: string;
  /** Fixed px rather than a Tailwind class: the table scrolls sideways, so its
      min-width has to be the exact sum, with or without the deeplink column. */
  px: number;
}

export const RESULT_COLUMNS: ResultColumn[] = [
  { key: 'email', label: 'Email', px: 220 },
  { key: 'clientName', label: 'Client Name', px: 150 },
  { key: 'memberTier', label: 'Member Tier', px: 110 },
  { key: 'dpid', label: 'DPID', px: 130 },
  { key: 'activationCode', label: 'Activation Code', px: 140 },
  ...(SHOW_DEEPLINK ? [{ key: 'deeplink' as const, label: 'Deeplink', px: 220 }] : []),
  { key: 'rowStatus', label: 'Row Status', px: 110 },
  { key: 'failureReason', label: 'Failure Reason', px: 180 },
  { key: 'emailTriggered', label: 'Email Triggered', px: 140 },
];

export const RESULT_TABLE_WIDTH = RESULT_COLUMNS.reduce((sum, c) => sum + c.px, 0) + 32;

export const FILE_RULES = {
  maxBytes: 5 * 1024 * 1024,
  maxSizeLabel: '5MB',
  extensions: ['.xlsx', '.csv'],
};

export const DRAWER_PAGE_SIZE = 20;
export const LIST_PAGE_SIZE = 10;

const REASONS = [
  'Invalid email format',
  'Email is required',
  'Client Name not found',
  'Member Tier not allowed',
  'Email trigger failed',
];

function row(i: number, reason: string): ActivationRow {
  const triggerFailed = reason === 'Email trigger failed';
  return {
    id: `row-${i}-${reason.length}`,
    email: reason === 'Email is required' ? '' : `user${i}@acme-corporate.com`,
    clientName: reason === 'Client Name not found' ? 'Acme Corp Ltd' : 'Acme Corporate',
    memberTier: reason === 'Member Tier not allowed' ? 'Titanium' : 'Gold',
    dpid: triggerFailed ? `DP${(74210000 + i).toString()}` : '',
    activationCode: triggerFailed ? `AC-${(i * 7919).toString(36).toUpperCase().padStart(6, '0')}` : '',
    deeplink: triggerFailed ? `https://app.dragonpass.com/activate?dpid=DP${74210000 + i}` : '',
    rowStatus: triggerFailed ? 'valid' : 'failed',
    failureReason: reason,
    emailTriggered: triggerFailed ? 'trigger-failed' : 'none',
  };
}

function sample(count: number, reasons: string[]): ActivationRow[] {
  return Array.from({ length: count }, (_, i) => row(i + 1, reasons[i % reasons.length]));
}

export const MOCK_BATCHES: ActivationBatch[] = [
  {
    id: 'batch-01',
    fileName: 'q4-gold-tier-wave-3.xlsx',
    totalRows: 48210,
    validRows: 0,
    failedRows: 0,
    status: 'processing',
    createdBy: 'Alex Morgan',
    uploadedAt: '2026-11-27T09:42:00Z',
    stoppedAt: 'generating',
    failedSample: [],
  },
  {
    id: 'batch-02',
    fileName: 'emea-corporate-nov.csv',
    totalRows: 12480,
    validRows: 11904,
    failedRows: 576,
    status: 'partial-failed',
    createdBy: 'Alex Morgan',
    uploadedAt: '2026-11-26T15:08:00Z',
    failedSample: sample(576, REASONS),
  },
  {
    id: 'batch-03',
    fileName: 'platinum-launch-list.xlsx',
    totalRows: 3200,
    validRows: 3200,
    failedRows: 0,
    status: 'success',
    createdBy: 'Priya Raman',
    uploadedAt: '2026-11-25T11:20:00Z',
    failedSample: [],
  },
  {
    id: 'batch-04',
    fileName: 'apac-tier-upgrade.csv',
    totalRows: 890,
    validRows: 0,
    failedRows: 890,
    status: 'failed',
    createdBy: 'Priya Raman',
    uploadedAt: '2026-11-24T08:55:00Z',
    stoppedAt: 'validating',
    failedSample: sample(890, ['Invalid email format', 'Email is required']),
  },
  {
    id: 'batch-05',
    fileName: 'retail-partners-batch-7.xlsx',
    totalRows: 25600,
    validRows: 25600,
    failedRows: 0,
    status: 'success',
    createdBy: 'Alex Morgan',
    uploadedAt: '2026-11-21T14:02:00Z',
    failedSample: [],
  },
  {
    id: 'batch-06',
    fileName: 'test-upload-small.csv',
    totalRows: 120,
    validRows: 0,
    failedRows: 120,
    status: 'failed',
    createdBy: 'Daniel Okafor',
    uploadedAt: '2026-11-19T16:47:00Z',
    stoppedAt: 'triggering',
    failedSample: sample(120, ['Email trigger failed']),
  },
  {
    id: 'batch-07',
    fileName: 'uk-gold-renewals.xlsx',
    totalRows: 7430,
    validRows: 7102,
    failedRows: 328,
    status: 'partial-failed',
    createdBy: 'Daniel Okafor',
    uploadedAt: '2026-11-17T10:12:00Z',
    failedSample: sample(328, ['Client Name not found', 'Member Tier not allowed', 'Email trigger failed']),
  },
  {
    id: 'batch-08',
    fileName: 'pilot-cohort.csv',
    totalRows: 50,
    validRows: 50,
    failedRows: 0,
    status: 'success',
    createdBy: 'Alex Morgan',
    uploadedAt: '2026-11-14T09:30:00Z',
    failedSample: [],
  },
  {
    id: 'batch-09',
    fileName: 'loyalty-reactivation-oct.xlsx',
    totalRows: 18750,
    validRows: 18402,
    failedRows: 348,
    status: 'partial-failed',
    createdBy: 'Daniel Okafor',
    uploadedAt: '2026-11-11T13:25:00Z',
    failedSample: sample(348, ['Invalid email format', 'Email trigger failed']),
  },
  {
    id: 'batch-10',
    fileName: 'enterprise-tier-migration.csv',
    totalRows: 64200,
    validRows: 64200,
    failedRows: 0,
    status: 'success',
    createdBy: 'Priya Raman',
    uploadedAt: '2026-11-06T09:14:00Z',
    failedSample: [],
  },
  {
    id: 'batch-11',
    fileName: 'nordics-pilot.csv',
    totalRows: 410,
    validRows: 0,
    failedRows: 410,
    status: 'failed',
    createdBy: 'Alex Morgan',
    uploadedAt: '2026-11-03T17:40:00Z',
    stoppedAt: 'generating',
    failedSample: sample(410, ['Client Name not found', 'Member Tier not allowed']),
  },
  {
    id: 'batch-12',
    fileName: 'gold-tier-wave-2.xlsx',
    totalRows: 9820,
    validRows: 9644,
    failedRows: 176,
    status: 'partial-failed',
    createdBy: 'Alex Morgan',
    uploadedAt: '2026-10-29T11:05:00Z',
    failedSample: sample(176, ['Invalid email format', 'Client Name not found', 'Email trigger failed']),
  },
];

export const STATUS_LABELS: Record<BatchStatus, string> = {
  processing: 'Processing',
  success: 'Success',
  'partial-failed': 'Partial Failed',
  failed: 'Failed',
};

export function formatUploadTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
