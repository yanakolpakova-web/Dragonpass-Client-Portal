export interface ExportTask {
  id: string;
  name: string;
  status: 'success' | 'processing' | 'failed';
  /** Null while the task is still running or after it failed. */
  fileSize: string | null;
  /** Rows in the file. Null until it exists. */
  rows: number | null;
  submittedAt: string;
  completedAt: string | null;
  /** The day the file stops being downloadable. Null while there is no file. */
  expiresAt: string | null;
  operator: string;
  /** The two answers the export modal asks for. */
  format: 'csv' | 'xls';
  formatted?: boolean;
}

/**
 * A finished export is kept for a week. The file is a copy of data the portal
 * still holds, so keeping it forever costs storage to re-serve something the
 * tenant can export again in two clicks.
 */
export const DOWNLOAD_WINDOW_DAYS = 7;

export function expiryFrom(completedAt: string): string {
  const d = new Date(completedAt);
  d.setDate(d.getDate() + DOWNLOAD_WINDOW_DAYS);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function hasExpired(expiresAt: string | null, today = new Date()): boolean {
  if (!expiresAt) return false;
  const end = new Date(`${expiresAt}T23:59:59`);
  return today.getTime() > end.getTime();
}

export const EXPORT_TASKS: ExportTask[] = [
  {
    id: 'exp-20261207121502',
    name: 'Order Management Export 20261207121502',
    status: 'success',
    fileSize: '48.12 KB',
    rows: 1284,
    submittedAt: '2026-12-07T12:15:02',
    completedAt: '2026-12-07T12:15:24',
    expiresAt: '2026-12-14',
    operator: 'Daniel Chen',
    format: 'csv',
  },
  {
    id: 'exp-20261205104734',
    name: 'Sending SendDetails Export 20261205104734',
    status: 'success',
    fileSize: '23.66 KB',
    rows: 412,
    submittedAt: '2026-12-05T10:47:34',
    completedAt: '2026-12-05T10:48:00',
    expiresAt: '2026-12-12',
    operator: 'Sofia Mitchell',
    format: 'xls',
  },
  {
    id: 'exp-20261208091210',
    name: 'Redemption Report Export 20261208091210',
    status: 'processing',
    fileSize: null,
    rows: null,
    submittedAt: '2026-12-08T09:12:10',
    completedAt: null,
    expiresAt: null,
    operator: 'Sofia Mitchell',
    format: 'csv',
  },
  {
    id: 'exp-20261128154623',
    name: 'Template Export 20261128154623',
    status: 'success',
    fileSize: '7.90 KB',
    rows: 96,
    submittedAt: '2026-11-28T15:46:23',
    completedAt: '2026-11-28T15:47:00',
    expiresAt: '2026-12-05',
    operator: 'Alex Morgan',
    format: 'csv',
  },
  {
    id: 'exp-20261124163902',
    name: 'Eligible Members Metric Export 20261124163902',
    status: 'success',
    fileSize: '112.40 KB',
    rows: 3908,
    submittedAt: '2026-11-24T16:39:02',
    completedAt: '2026-11-24T16:39:41',
    expiresAt: '2026-12-01',
    operator: 'Daniel Chen',
    format: 'xls',
  },
  {
    id: 'exp-20261120113344',
    name: 'Passenger Eligibility Members Export 20261120113344',
    status: 'failed',
    fileSize: null,
    rows: null,
    submittedAt: '2026-11-20T11:33:44',
    completedAt: '2026-11-20T11:34:02',
    expiresAt: null,
    operator: 'Sofia Mitchell',
    format: 'xls',
  },
];
