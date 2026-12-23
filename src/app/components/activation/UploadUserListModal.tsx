import { useEffect, useState } from 'react';
// `File as FileGlyph`: Phosphor's plain-sheet icon is called `File`, and so is
// the DOM type this modal types its upload with (`useState<File | null>`). An
// unaliased import would shadow it and the compiler would check the component
// where it means the uploaded file.
import { CloudArrowUp, File as FileGlyph, DownloadSimple, Question, Warning, X } from '@phosphor-icons/react';
import { Upload } from 'antd';
import { Tooltip } from '../shared/Tooltip';
import { Alert } from '../shared/Alert';
import { Modal, MODAL_LG } from '../shared/Modal';
import { Button } from '../shared/Button';
import { toast } from '../shared/Toasts';
import { FILE_RULES, type ActivationBatch } from './activationData';
import { downloadUserListTemplate } from './userListTemplate';
import { BODY_STRONG, CAPTION } from '../shared/typeStyles';

type Stage = 'select' | 'validating' | 'result' | 'confirm';

interface InvalidRow {
  line: number;
  reason: string;
}

interface ValidationResult {
  totalRows: number;
  validRows: number;
  invalidRows: InvalidRow[];
  invalidCount: number;
}

// The uploaded file never leaves the browser in this prototype, so the row
// counts are derived from its size: roughly one record per 52 bytes, with a
// scattering of the four client-side failures the PRD lists.
const PREVIEW_LIMIT = 50;

function validateFile(file: File): ValidationResult {
  const totalRows = Math.max(1, Math.round(file.size / 52));
  const invalidCount = Math.round(totalRows * 0.048);
  const reasons = ['Invalid email format', 'Email is required', 'Invalid email format', 'Email exceeds 254 characters'];
  const invalidRows = Array.from({ length: Math.min(invalidCount, PREVIEW_LIMIT) }, (_, i) => ({
    line: 2 + i * 17 + (i % 5),
    reason: reasons[i % reasons.length],
  }));
  return { totalRows, validRows: totalRows - invalidCount, invalidRows, invalidCount };
}

function extensionOf(name: string) {
  const dot = name.lastIndexOf('.');
  return dot === -1 ? '' : name.slice(dot).toLowerCase();
}

const num = (n: number) => n.toLocaleString('en-GB');

function StatTile({ label, value, tone = 'default' }: { label: string; value: number; tone?: 'default' | 'good' | 'bad' }) {
  const colors = {
    default: 'text-[color:var(--text-primary)]',
    good: 'text-[color:var(--status-success-text)]',
    bad: 'text-[color:var(--status-error-text)]',
  };
  return (
    <div className="flex-1 rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-4 py-3">
      <div className="text-[12px] text-[color:var(--text-tertiary)] uppercase tracking-wider">{label}</div>
      <div className={`font-bold text-[20px] ${colors[tone]}`}>{num(value)}</div>
    </div>
  );
}

function RulesTooltip() {
  return (
    <Tooltip
      content={
        <>
          <strong className="block mb-1">Column rules</strong>
          Email — required, valid format, max 254 characters.<br />
          Client Name — optional, max 100 characters. Must match your membership template name.<br />
          Member Tier — optional, max 50 characters. Must be within your entitled tiers.
        </>
      }
    >
      <span className="inline-flex">
        <Question size={13} className="text-[color:var(--icon-secondary)] cursor-help" />
      </span>
    </Tooltip>
  );
}

interface UploadUserListModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (batch: ActivationBatch) => void;
}

export function UploadUserListModal({ open, onClose, onSubmit }: UploadUserListModalProps) {
  const [stage, setStage] = useState<Stage>('select');
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [submitValidOnly, setSubmitValidOnly] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStage('select');
    setFile(null);
    setResult(null);
    setSubmitValidOnly(false);
  }, [open]);

  const accept = (incoming: File | undefined) => {
    if (!incoming) return;
    if (!FILE_RULES.extensions.includes(extensionOf(incoming.name))) {
      toast.error(`Unsupported file type. Upload ${FILE_RULES.extensions.join(' or ')}.`);
      return;
    }
    if (incoming.size > FILE_RULES.maxBytes) {
      toast.error(`File is larger than ${FILE_RULES.maxSizeLabel}.`);
      return;
    }
    if (incoming.size === 0) {
      toast.error('No data rows in file.');
      return;
    }
    setFile(incoming);
    setStage('validating');
    const validation = validateFile(incoming);
    setTimeout(() => {
      setResult(validation);
      setStage(validation.invalidCount > 0 ? 'result' : 'confirm');
    }, 900);
  };

  const submit = () => {
    if (!file || !result) return;
    const rows = submitValidOnly ? result.validRows : result.totalRows;
    onSubmit({
      id: `batch-${Date.now()}`,
      fileName: file.name,
      totalRows: rows,
      validRows: 0,
      failedRows: 0,
      status: 'processing',
      createdBy: 'Alex Morgan',
      uploadedAt: new Date().toISOString(),
      stoppedAt: 'validating',
      failedSample: [],
    });
  };

  return (
    <Modal open={open} onClose={() => onClose()} width={MODAL_LG} label="Upload user list">
        <div className="px-6 pt-6 pb-0">
          <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">
            Upload User List
          </h2>
          <p className="text-[14px] text-[color:var(--text-tertiary)]">
            End users on this list receive a DPID, an activation code and an activation guide email.
          </p>
        </div>

        <div className="px-6 pb-6 pt-4">
          {stage === 'select' && (
            <>
              <Upload.Dragger
                accept={FILE_RULES.extensions.join(',')}
                multiple={false}
                showUploadList={false}
                beforeUpload={incoming => { accept(incoming); return false; }}
              >
                <CloudArrowUp size={28} className="mx-auto text-[var(--icon-primary)] mb-3" />
                <div className={BODY_STRONG}>
                  Drop your file here, or browse
                </div>
                <div className={`${CAPTION} mt-1`}>
                  Supports .xlsx / .csv · max {FILE_RULES.maxSizeLabel}
                </div>
              </Upload.Dragger>

              <div className="mt-4 flex items-start gap-2">
                <RulesTooltip />
                <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
                  Email (required); Client Name, Member Tier (optional, used only for SaaS verification).{' '}
                  <button
                    onClick={async () => {
                      await downloadUserListTemplate();
                      toast.success('Template downloaded');
                    }}
                    className="cursor-pointer text-[color:var(--status-info-text)] hover:underline font-medium"
                  >
                    Download template
                  </button>
                </p>
              </div>
            </>
          )}

          {stage === 'validating' && (
            <div className="py-12 text-center">
              <div className="mx-auto w-10 h-10 rounded-full border-2 border-[color:var(--border-default)] border-t-[color:var(--border-pressed)] animate-spin mb-4" />
              <div className={BODY_STRONG}>
                Checking your file…
              </div>
              <div className="text-[12px] text-[color:var(--text-tertiary)] mt-1 truncate">
                {file?.name}
              </div>
            </div>
          )}

          {stage === 'result' && result && (
            <>
              <div className="flex items-center gap-2 mb-4">
                <FileGlyph size={15} className="text-[color:var(--text-secondary)] shrink-0" />
                <span className="text-[14px] text-[color:var(--text-primary)] truncate">{file?.name}</span>
              </div>

              <div className="flex gap-3">
                <StatTile label="Total rows" value={result.totalRows} />
                <StatTile label="Valid rows" value={result.validRows} tone="good" />
                <StatTile label="Invalid rows" value={result.invalidCount} tone="bad" />
              </div>

              <div className="mt-4 rounded-xl border border-[color:var(--border-default)] overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-[color:var(--status-warning-panel)] border-b border-[color:var(--border-default)]">
                  <Warning size={14} className="text-[color:var(--status-warning-text)] shrink-0" />
                  <span className="text-[12px] text-[color:var(--status-warning-text)]">
                    {result.invalidCount > PREVIEW_LIMIT
                      ? `Showing the first ${PREVIEW_LIMIT} of ${num(result.invalidCount)} invalid rows — download the full list to fix them all.`
                      : `${num(result.invalidCount)} row${result.invalidCount !== 1 ? 's' : ''} could not be read.`}
                  </span>
                </div>
                <div className="max-h-[180px] overflow-y-auto">
                  {result.invalidRows.map(row => (
                    <div
                      key={row.line}
                      className="flex items-center justify-between px-4 py-2 border-b border-[color:var(--border-default)] last:border-b-0"
                    >
                      <span className="text-[12px] text-[color:var(--text-tertiary)]">Row {num(row.line)}</span>
                      <span className="text-[12px] text-[color:var(--status-error-text)]">{row.reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Button variant="outlined" onClick={() => toast.success('Invalid rows downloaded')}>
                  <DownloadSimple size={14} />
                  Download invalid rows
                </Button>
                <div className="flex-1" />
                <Button onClick={() => { setSubmitValidOnly(true); setStage('confirm'); }}>
                  Submit valid rows only
                </Button>
              </div>
            </>
          )}

          {stage === 'confirm' && result && (
            <>
              <div className="rounded-xl border border-[color:var(--border-default)] overflow-hidden">
                {[
                  { label: 'Client', value: 'Acme Corporate' },
                  { label: 'Channel', value: 'DP App' },
                  { label: 'File name', value: file?.name ?? '' },
                  { label: 'Rows to submit', value: num(submitValidOnly ? result.validRows : result.totalRows) },
                ].map(item => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between px-4 py-3 border-b border-[color:var(--border-default)] last:border-b-0"
                  >
                    <span className="text-[12px] text-[color:var(--text-tertiary)]">{item.label}</span>
                    <span className="text-[14px] text-[color:var(--text-primary)] font-medium truncate max-w-[320px]">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              <Alert tone="success" className="mt-4">
                Once the membership activation credential is generated, the system automatically sends the
                activation email to users who have passed verification.
              </Alert>

              <div className="mt-5 flex items-center gap-3">
                <Button variant="outlined" onClick={() => setStage('select')}>
                  <X size={14} />
                  Choose another file
                </Button>
                <div className="flex-1" />
                <Button onClick={submit}>
                  Confirm &amp; Submit
                </Button>
              </div>
            </>
          )}
        </div>
    </Modal>
  );
}
