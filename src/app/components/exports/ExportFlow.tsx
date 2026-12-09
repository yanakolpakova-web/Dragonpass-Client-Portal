import { useState } from 'react';
import { Check, FileText, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../shared/Button';
import { SegmentedToggle } from '../shared/SegmentedToggle';
import { ExportIcon } from '../shared/actionIcons';
import { ExportStatusBadge } from '../settings/ExportStatusBadge';
import { useExports } from '../../contexts/ExportsContext';
import type { ExportFormat, ExportRequest } from '../../contexts/ExportsContext';

const FORMATS: { value: ExportFormat; label: string }[] = [
  { value: 'csv', label: '.csv' },
  { value: 'xls', label: '.xls' },
];

/**
 * One modal for every export entry, the way one paywall serves every blocked
 * click: the metric, the dashboard, the order list and a benefit's two exports
 * all ask the same two questions, and asking them differently per screen would
 * be five answers to maintain.
 */
function ExportOptionsModal() {
  const { request } = useExports();
  // Mounted per request, so a second export does not open on the first one's
  // answers.
  return request ? <ExportOptions key={request.taskLabel} request={request} /> : null;
}

function ExportOptions({ request }: { request: ExportRequest }) {
  const { cancelRequest, confirmExport } = useExports();
  return (
    <Dialog open onOpenChange={o => !o && cancelRequest()}>
      <DialogContent className="sm:max-w-[440px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333]">
            {request.title}
          </DialogTitle>
          <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#586e7d] pt-1">
            {EXPORT_SUBTITLE}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-6 pt-4 min-w-0">
          <ExportOptionsBody onCancel={cancelRequest} onConfirm={confirmExport} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const EXPORT_SUBTITLE = 'The file is prepared for you and appears in Export Management.';

/** The two questions, so the docs deck can show the real control. */
export function ExportOptionsBody({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: (options: { format: ExportFormat; formatted: boolean }) => void;
}) {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [formatted, setFormatted] = useState(true);

  return (
        <div className="flex flex-col gap-4 min-w-0 font-['Cabin',sans-serif]">
          <label className="flex flex-col gap-1.5 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
            File type
            {/* self-start, or the column stretches it to the modal's width:
                every other toggle in the product hugs its segments. */}
            <span className="self-start">
              <SegmentedToggle
                options={FORMATS}
                value={format}
                onChange={setFormat}
                ariaLabel="File type"
              />
            </span>
          </label>

          {/* The box is hand-rolled, as it is in the project selector: the
              shadcn checkbox is drawn from a CSS-variable palette this product
              does not define. */}
          <button
            type="button"
            role="checkbox"
            aria-checked={formatted}
            onClick={() => setFormatted(v => !v)}
            className="flex items-start gap-2.5 text-left cursor-pointer"
          >
            <span
              className={`mt-0.5 w-4 h-4 shrink-0 rounded border flex items-center justify-center transition-colors ${
                formatted ? 'bg-[#0a2333] border-[#0a2333]' : 'bg-white border-[#e5e7eb]'
              }`}
            >
              {formatted && <Check size={12} className="text-white" />}
            </span>
            <span className="font-['Cabin',sans-serif]">
              <span className="block text-[13px] text-[#0a2333]">Keep the data formatted</span>
              <span className="block text-[12px] text-[#6a7282] mt-0.5">
                E.g. 8 December 2026 or £187.50, as they read on screen. Unticked, dates and
                amounts come out raw for a spreadsheet to work on.
              </span>
            </span>
          </button>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
            <Button onClick={() => onConfirm({ format, formatted })}>
              <ExportIcon size={14} />
              Export
            </Button>
          </div>
        </div>
  );
}

/**
 * Where an export ends up, reported where the tenant can leave it alone.
 *
 * A toast says the thing happened and takes the fact away with it a few
 * seconds later; an export is a file that outlives the sentence about it. So
 * the result sits in the corner until it is dismissed, naming the file and
 * offering the one place it can be fetched from.
 */
export function ExportReadyTray({
  onOpenExports,
  // In the product the corner is free; in the prototype the Dev Docs launcher
  // sits in it, so the tray stacks above it. The docs frame passes its own.
  className = 'fixed bottom-[76px] right-6 z-40',
}: { onOpenExports?: () => void; className?: string }) {
  const { tray, dismissTray } = useExports();
  if (!tray) return null;

  const done = tray.status === 'success';

  return (
    <div
      className={`${className} w-[320px] rounded-xl border border-[#e5e7eb] bg-white shadow-lg font-['Cabin',sans-serif]`}
    >
      <div className="flex items-start gap-3 px-4 pt-4">
        <span className="mt-0.5 w-8 h-8 shrink-0 rounded-lg bg-[#f3f4f6] flex items-center justify-center">
          <FileText size={16} className="text-[#45556c]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[13px] text-[#0a2333]">
            {done ? 'Export ready' : 'Preparing your export'}
          </p>
          <p className="text-[12px] text-[#6a7282] truncate" title={`${tray.name}.${tray.format}`}>
            {tray.name}.{tray.format}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <ExportStatusBadge status={tray.status} />
            <span className="text-[11px] text-[#9ca3af]">
              {done ? tray.fileSize : 'This can take a moment'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissTray}
          aria-label="Dismiss"
          className="cursor-pointer w-6 h-6 shrink-0 flex items-center justify-center rounded-md text-[#6a7282] hover:bg-gray-100 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <div className="px-4 pb-4 pt-3">
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            dismissTray();
            onOpenExports?.();
          }}
        >
          Go to Export Management
        </Button>
      </div>
    </div>
  );
}

/** Mounted once at the root, like the paywall: one modal, one tray. */
export function ExportFlow({ onOpenExports }: { onOpenExports: () => void }) {
  return (
    <>
      <ExportOptionsModal />
      <ExportReadyTray onOpenExports={onOpenExports} />
    </>
  );
}
