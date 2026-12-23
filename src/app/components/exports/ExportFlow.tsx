import { useState } from 'react';
import { FileText, X } from '@phosphor-icons/react';
import { Modal, MODAL_SM } from '../shared/Modal';
import { Button } from '../shared/Button';
import { Checkbox } from '../shared/Checkbox';
import { IconButton } from '../shared/IconButton';
import { IconBox } from '../shared/IconBox';
import { SegmentedToggle } from '../shared/SegmentedToggle';
import type { Segment } from '../shared/SegmentedToggle';
import { ExportIcon } from '../shared/actionIcons';
import { ExportStatusBadge } from '../settings/ExportStatusBadge';
import { useExports } from '../../contexts/ExportsContext';
import type { ExportFormat, ExportRequest } from '../../contexts/ExportsContext';
import { BODY_STRONG } from '../shared/typeStyles';

const FORMATS: Segment<ExportFormat>[] = [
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
    <Modal open onClose={() => cancelRequest()} width={MODAL_SM} label="Export">
        <div className="px-6 pt-6 pb-0">
          <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">
            {request.title}
          </h2>
          <p className="text-[14px] text-[color:var(--text-secondary)] pt-1">
            {EXPORT_SUBTITLE}
          </p>
        </div>

        <div className="px-6 pb-6 pt-4 min-w-0">
          <ExportOptionsBody onCancel={cancelRequest} onConfirm={confirmExport} />
        </div>
    </Modal>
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
        <div className="flex flex-col gap-4 min-w-0">
          <label className="flex flex-col gap-1.5 text-[12px] text-[color:var(--text-tertiary)]">
            File type
            {/* self-start, or the column stretches it to the modal's width:
                every other toggle in the product hugs its segments. */}
            <span className="self-start">
              {/* The type argument is written out: inferring it from
                  `onChange` would widen T to `string`, since a setState
                  accepts an updater function as well as a value (D75). */}
              <SegmentedToggle<ExportFormat>
                options={FORMATS}
                value={format}
                onChange={setFormat}
                ariaLabel="File type"
              />
            </span>
          </label>

          <Checkbox
            checked={formatted}
            onChange={setFormatted}
            label={
              <>
                <span className="block text-[14px] text-[color:var(--text-primary)]">Keep the data formatted</span>
                <span className="block text-[12px] text-[color:var(--text-tertiary)] mt-0.5">
                  E.g. 8 December 2026 or £187.50, as they read on screen. Unticked, dates and
                  amounts come out raw for a spreadsheet to work on.
                </span>
              </>
            }
          />

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outlined" onClick={onCancel}>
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
      className={`${className} w-[320px] rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-default)] shadow-[var(--effect-shadow-overlay)]`}
    >
      <div className="flex items-start gap-3 px-4 pt-4">
        <IconBox icon={FileText} />
        <div className="min-w-0 flex-1">
          <p className={BODY_STRONG}>
            {done ? 'Export ready' : 'Preparing your export'}
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)] truncate" title={`${tray.name}.${tray.format}`}>
            {tray.name}.{tray.format}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <ExportStatusBadge status={tray.status} />
            <span className="text-[12px] text-[color:var(--text-tertiary)]">
              {done ? tray.fileSize : 'This can take a moment'}
            </span>
          </div>
        </div>
        {/* -m-1.5: the 36px button in the 24px the cross always took, so the
            glyph and the text beside it stay where they were. */}
        <IconButton icon={X} variant="text" onClick={dismissTray} aria-label="Dismiss" className="-m-1.5" />
      </div>

      <div className="px-4 pb-4 pt-3">
        <Button
          variant="outlined"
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
