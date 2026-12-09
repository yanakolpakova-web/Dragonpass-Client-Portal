import { useEffect, useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, Download, HelpCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../shared/Button';
import { toast } from '../shared/Toasts';
import { FILE_RULES, type ActivationBatch } from './activationData';
import { downloadUserListTemplate } from './userListTemplate';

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
    default: 'text-[#0a2333]',
    good: 'text-[#166534]',
    bad: 'text-[#dc2626]',
  };
  return (
    <div className="flex-1 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3">
      <div className="font-['Cabin',sans-serif] text-[11px] text-[#6a7282] uppercase tracking-wider">{label}</div>
      <div className={`font-['Cabin',sans-serif] font-bold text-[18px] ${colors[tone]}`}>{num(value)}</div>
    </div>
  );
}

function RulesTooltip() {
  return (
    <span className="group relative inline-flex">
      <HelpCircle size={13} className="text-[#9ca3af] cursor-help" />
      <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-50 w-[280px] px-3 py-2 rounded-lg bg-[#0a2333] font-['Cabin',sans-serif] text-[11px] leading-relaxed text-white shadow-md opacity-0 invisible transition-opacity group-hover:opacity-100 group-hover:visible">
        <strong className="block mb-1">Column rules</strong>
        Email — required, valid format, max 254 characters.<br />
        Client Name — optional, max 100 characters. Must match your membership template name.<br />
        Member Tier — optional, max 50 characters. Must be within your entitled tiers.
      </span>
    </span>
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
  const [dragging, setDragging] = useState(false);
  const [submitValidOnly, setSubmitValidOnly] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setStage('select');
    setFile(null);
    setResult(null);
    setDragging(false);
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
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="sm:max-w-[620px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333]">
            Upload User List
          </DialogTitle>
          <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            End users on this list receive a DPID, an activation code and an activation guide email.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-6 pt-4">
          {stage === 'select' && (
            <>
              <div
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); accept(e.dataTransfer.files[0]); }}
                onClick={() => inputRef.current?.click()}
                className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragging ? 'border-[#0a2333] bg-[#f9fafb]' : 'border-[#e5e7eb] hover:border-[#cad5e2] bg-[#f9fafb]'
                }`}
              >
                <UploadCloud size={28} className="mx-auto text-[#45556c] mb-3" />
                <div className="font-['Cabin',sans-serif] font-semibold text-[14px] text-[#0a2333]">
                  Drop your file here, or browse
                </div>
                <div className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282] mt-1">
                  Supports .xlsx / .csv · max {FILE_RULES.maxSizeLabel}
                </div>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.csv"
                className="hidden"
                onChange={e => accept(e.target.files?.[0])}
              />

              <div className="mt-4 flex items-start gap-2">
                <RulesTooltip />
                <p className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282] leading-relaxed">
                  Email (required); Client Name, Member Tier (optional, used only for SaaS verification).{' '}
                  <button
                    onClick={async () => {
                      await downloadUserListTemplate();
                      toast.success('Template downloaded');
                    }}
                    className="cursor-pointer text-[#1447e6] hover:underline font-medium"
                  >
                    Download template
                  </button>
                </p>
              </div>
            </>
          )}

          {stage === 'validating' && (
            <div className="py-12 text-center">
              <div className="mx-auto w-10 h-10 rounded-full border-2 border-[#e5e7eb] border-t-[#0a2333] animate-spin mb-4" />
              <div className="font-['Cabin',sans-serif] font-semibold text-[14px] text-[#0a2333]">
                Checking your file…
              </div>
              <div className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282] mt-1 truncate">
                {file?.name}
              </div>
            </div>
          )}

          {stage === 'result' && result && (
            <>
              <div className="flex items-center gap-2 mb-4">
                <FileSpreadsheet size={15} className="text-[#45556c] shrink-0" />
                <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333] truncate">{file?.name}</span>
              </div>

              <div className="flex gap-3">
                <StatTile label="Total rows" value={result.totalRows} />
                <StatTile label="Valid rows" value={result.validRows} tone="good" />
                <StatTile label="Invalid rows" value={result.invalidCount} tone="bad" />
              </div>

              <div className="mt-4 rounded-xl border border-[#e5e7eb] overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-[#fffbeb] border-b border-[#e5e7eb]">
                  <AlertTriangle size={14} className="text-[#854d0e] shrink-0" />
                  <span className="font-['Cabin',sans-serif] text-[12px] text-[#854d0e]">
                    {result.invalidCount > PREVIEW_LIMIT
                      ? `Showing the first ${PREVIEW_LIMIT} of ${num(result.invalidCount)} invalid rows — download the full list to fix them all.`
                      : `${num(result.invalidCount)} row${result.invalidCount !== 1 ? 's' : ''} could not be read.`}
                  </span>
                </div>
                <div className="max-h-[180px] overflow-y-auto">
                  {result.invalidRows.map(row => (
                    <div
                      key={row.line}
                      className="flex items-center justify-between px-4 py-2 border-b border-[#e5e7eb] last:border-b-0"
                    >
                      <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">Row {num(row.line)}</span>
                      <span className="font-['Cabin',sans-serif] text-[12px] text-[#dc2626]">{row.reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Button variant="ghost" onClick={() => toast.success('Invalid rows downloaded')}>
                  <Download size={14} />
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
              <div className="rounded-xl border border-[#e5e7eb] overflow-hidden">
                {[
                  { label: 'Client', value: 'Acme Corporate' },
                  { label: 'Channel', value: 'DP App' },
                  { label: 'File name', value: file?.name ?? '' },
                  { label: 'Rows to submit', value: num(submitValidOnly ? result.validRows : result.totalRows) },
                ].map(item => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between px-4 py-3 border-b border-[#e5e7eb] last:border-b-0"
                  >
                    <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">{item.label}</span>
                    <span className="font-['Cabin',sans-serif] text-[13px] text-[#0a2333] font-medium truncate max-w-[320px]">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] px-4 py-3">
                <CheckCircle2 size={14} className="text-[#166534] shrink-0 mt-0.5" />
                <p className="font-['Cabin',sans-serif] text-[12px] text-[#166534] leading-relaxed">
                  Once the membership activation credential is generated, the system automatically sends the
                  activation email to users who have passed verification.
                </p>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Button variant="ghost" onClick={() => setStage('select')}>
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
      </DialogContent>
    </Dialog>
  );
}
