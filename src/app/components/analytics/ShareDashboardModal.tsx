import { useState } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../shared/Button';
import { Select } from '../shared/Select';
import { FIELD_BASE, FIELD_READONLY } from '../shared/fieldStyles';
import { copyToClipboard } from '../shared/copyToClipboard';
import { useTestScope } from '../../contexts/TestScopeContext';
import { dateRangeLabel } from '../../timeSeries';
import { DATE_RANGES } from '../../data';
import { useApp } from '../../store';
import { buildShareHash, expiryDate, expiryLabel } from '../share/sharedLink';
import type { ExpiryOption } from '../share/sharedLink';
import type { Dashboard, DateRange } from '../../types';

export const SHARE_SUBTITLE = 'Create a public, view-only snapshot link for external viewers.';
export const shareTitle = (name: string) => `Share ${name} dashboard`;

const EXPIRY_OPTIONS = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: 'never', label: 'Never' },
];

interface ShareDashboardModalProps {
  dashboard: Dashboard;
  onClose: () => void;
  /** The docs deck draws this modal; it does not run it. */
  preview?: boolean;
}

/**
 * Everything below the title, so the Dev Docs frame can show the real control
 * rather than a drawing of it.
 *
 * The range is the modal's own, seeded from the dashboard but never written
 * back: a link is a snapshot someone else will read, and narrowing it to a
 * week for them is no reason to re-filter the page the sharer is looking at.
 */
export function ShareDashboardFields({ dashboard, onClose, preview }: ShareDashboardModalProps) {
  const { state } = useApp();
  const { inTest } = useTestScope();
  const [range, setRange] = useState<DateRange>(state.dateRange);
  const [expiry, setExpiry] = useState<ExpiryOption>('30d');

  const { origin, pathname } = window.location;
  // The link carries the day it stops working, not the window the sharer
  // picked: "30 days" only means something against the day it was issued.
  const expiresOn = expiryDate(expiry);
  const link = `${origin}${pathname}${buildShareHash(dashboard.id, range, expiresOn)}`;

  const selectRange = (value: string) => {
    const picked = DATE_RANGES.find(dr => dr.value === value)!;
    setRange(
      value === 'custom'
        ? { ...picked, from: range.from ?? '', to: range.to ?? '' }
        : { ...picked },
    );
  };

  const setBound = (key: 'from' | 'to', v: string) => setRange({ ...range, [key]: v });

  // A custom range with an end missing would make a link to no period at all.
  const incomplete = range.value === 'custom' && !(range.from && range.to);

  // The terms, not the link: a share URL is the capability itself, and the
  // toast lingers on screen after the modal that framed it has gone.
  const handleCopy = () => {
    if (preview) return;
    const terms = expiresOn ? `expires ${expiryLabel(expiresOn)}` : 'does not expire';
    copyToClipboard(link, 'Share link copied', `${dateRangeLabel(range)} · ${terms}`);
  };

  // Opening it is how the sharer checks what the other side will see, so it
  // goes to a tab of its own and leaves this one where it was.
  const handleOpen = () => {
    if (preview) return;
    // A new tab is a way out of the session: the participant lands on a page
    // with no nav and has to find their way back. Copy link still works —
    // that is the share they are being asked to make.
    if (inTest) return;
    window.open(link, '_blank', 'noopener');
    onClose();
  };

  return (
    <div className="flex flex-col gap-4 min-w-0 font-['Cabin',sans-serif]">
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
          Date range
          <Select
            value={range.value}
            onChange={selectRange}
            options={DATE_RANGES}
            className="h-9 rounded-lg pl-3 text-[13px]"
          />
        </label>

        <label className="flex flex-col gap-1.5 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
          Link expiration
          <Select
            value={expiry}
            onChange={v => setExpiry(v as ExpiryOption)}
            options={EXPIRY_OPTIONS}
            className="h-9 rounded-lg pl-3 text-[13px]"
          />
        </label>
      </div>

      {/* Both ends, the same way the dashboard's own selector asks for them. */}
      {range.value === 'custom' && (
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
            From
            <input
              type="date"
              value={range.from ?? ''}
              max={range.to || undefined}
              onChange={e => setBound('from', e.target.value)}
              className={`${FIELD_BASE} h-9 w-full rounded-lg px-3 text-[13px]`}
            />
          </label>
          <label className="flex flex-col gap-1.5 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
            To
            <input
              type="date"
              value={range.to ?? ''}
              min={range.from || undefined}
              onChange={e => setBound('to', e.target.value)}
              className={`${FIELD_BASE} h-9 w-full rounded-lg px-3 text-[13px]`}
            />
          </label>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <span className="font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">Link</span>
        {/* Copy belongs beside the thing it copies, not in the footer: it acts
            on the link, while the footer acts on the modal. */}
        <div className="flex items-center gap-2">
          <div className={`${FIELD_READONLY} h-9 flex-1 min-w-0 rounded-lg px-3 text-[13px]`}>
            {/* A flex child only ellipsises once it is allowed to shrink;
                without this the URL sets the modal's width. */}
            <span className="min-w-0 truncate">{link}</span>
          </div>
          <Button
            variant="ghost"
            onClick={handleCopy}
            disabled={incomplete}
            aria-label="Copy link"
            className="shrink-0"
          >
            <Copy size={14} />
            Copy
          </Button>
        </div>
        <span className="font-['Cabin',sans-serif] text-[11px] text-[#9ca3af]">
          Anyone with the link can see this snapshot without signing in.
        </span>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleOpen} disabled={incomplete}>
          <ExternalLink size={14} />
          Open shared link
        </Button>
      </div>
    </div>
  );
}

/**
 * Sharing is a paid entry, so this is only ever reached through `runPaid` — a
 * tenant without entitlement gets the paywall instead, and starting a trial
 * opens this modal as the held action. Nothing here branches on paid state.
 */
export function ShareDashboardModal({ dashboard, onClose }: ShareDashboardModalProps) {
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className="sm:max-w-[480px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333]">
            {shareTitle(dashboard.name)}
          </DialogTitle>
          <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#586e7d] pt-1">
            {SHARE_SUBTITLE}
          </DialogDescription>
        </DialogHeader>

        {/* The dialog is a grid, so this item keeps its automatic minimum width
            unless told otherwise — and the link inside, one unbreakable string,
            would set that minimum and push the modal past its 480. */}
        <div className="px-6 pb-6 pt-4 min-w-0">
          <ShareDashboardFields dashboard={dashboard} onClose={onClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
