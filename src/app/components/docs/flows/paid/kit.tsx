import { useEffect, useRef, type ReactNode } from 'react';
import { ShareNetwork, X, WarningCircle } from '@phosphor-icons/react';
import type { PaidState } from '../../../shared/paidState';
import { markFor } from '../../../shared/paidState';
import { PaidControl, PaidCornerMark } from '../../../shared/PaidMark';
import { IconButton } from '../../../shared/IconButton';
import { Button } from '../../../shared/Button';
import { ExportIcon } from '../../../shared/actionIcons';
import { MODAL_SM } from '../../../shared/Modal';
import { PaidPaywall } from '../../../../App';
import { ExportFlow } from '../../../exports/ExportFlow';
import { PaidProvider } from '../../../../contexts/PaidContext';
import { ExportsProvider } from '../../../../contexts/ExportsContext';
import { DocFrame } from '../../DocFrame';

// What every Paid & Free frame is laid out with. A frame shows the product's
// own components; only the words around them are drawn here (D200).

export const noop = () => {};

/** The dates the running prototype shows, so a frame and a screen agree. */
export const TRIAL = { daysLeft: 67, date: '7 March', startedOn: '7 December' };
export const ENDED_ON = '14 November';
export const AM = { name: 'Daniel Okafor', email: 'daniel.okafor@dragonpass.com' };

export const STATES: { value: PaidState; label: string }[] = [
  { value: 'free', label: 'Free' },
  { value: 'trial', label: 'Trial' },
  { value: 'trial-expired', label: 'Trial expired' },
  { value: 'subscribed', label: 'Subscribed' },
  { value: 'subscription-expired', label: 'Subscription expired' },
];

// ---- the page ----

export function Sheet({ title, note, tag, children }: { title: string; note?: string; tag?: ReactNode; children: ReactNode }) {
  return (
    <div style={{ width: 1440, height: 900 }} className="bg-[color:var(--surface-default)] flex flex-col overflow-hidden">
      <div className="shrink-0 px-10 pt-8 pb-5 border-b border-[color:var(--border-default)]">
        <div className="flex items-center gap-3">
          <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">{title}</h1>
          {tag}
        </div>
        {note && <p className="mt-1 text-[14px] text-[color:var(--text-secondary)] max-w-[1120px]">{note}</p>}
      </div>
      <div className="flex-1 overflow-hidden px-10 py-7">{children}</div>
    </div>
  );
}

export function Heading({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-bold text-[16px] text-[color:var(--text-primary)] ${className}`}>{children}</h2>;
}

/** A paragraph of explanation, with an optional run-in lead. */
export function Text({ lead, children, className = '' }: { lead?: string; children: ReactNode; className?: string }) {
  return (
    <p className={`text-[14px] leading-relaxed text-[color:var(--text-secondary)] ${className}`}>
      {lead && <span className="font-semibold text-[color:var(--text-primary)]">{lead} </span>}
      {children}
    </p>
  );
}

/** What a specimen is of, above it. */
export function Overline({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <p className="mb-2 flex items-baseline gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--text-tertiary)]">{children}</span>
      {note && <span className="text-[12px] text-[color:var(--text-tertiary)]">{note}</span>}
    </p>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-5 py-4 ${className}`}>
      {children}
    </div>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="text-[12px] text-[color:var(--text-primary)]">{children}</code>;
}

// ---- the paid controls ----

/** An icon-only paid entry: the crown sits in the button's own corner. */
export function MarkedIcon({
  state,
  icon = ExportIcon,
  label,
  variant = 'outlined',
}: { state: PaidState; icon?: typeof ShareNetwork; label: string; variant?: 'outlined' | 'text' }) {
  return (
    <IconButton
      icon={icon}
      variant={variant}
      aria-label={label}
      mark={markFor(state) !== 'none' ? <PaidCornerMark /> : undefined}
    />
  );
}

/** A labelled paid entry: the badge sits inside the border, after the label. */
export function MarkedExport({ state }: { state: PaidState }) {
  return (
    <Button variant="outlined">
      <PaidControl state={state}>
        <ExportIcon size={13} />
        <span>Export</span>
      </PaidControl>
    </Button>
  );
}

// ---- a dialog, without the portal ----

/**
 * The real Modal mounts on <body> and escapes the scaled frame, so a specimen
 * wears the same shell in place: 480 wide, a 12px corner, a 36px close button
 * 16px from the corner, and the body the product puts inside.
 */
export function ModalSpecimen({
  title,
  subtitle,
  mark,
  failed = false,
  width = MODAL_SM,
  children,
}: { title: string; subtitle?: string; mark?: ReactNode; failed?: boolean; width?: number; children: ReactNode }) {
  return (
    <div
      style={{ width }}
      className="relative shrink-0 rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-default)] shadow-[var(--effect-shadow-panel)]"
    >
      <span
        aria-hidden
        className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center text-[color:var(--icon-secondary)]"
      >
        <X size={16} />
      </span>
      <div className="px-6 pt-6 pr-14">
        <h2 className="flex items-center gap-2 font-bold text-[20px] text-[color:var(--text-primary)]">
          {failed && <WarningCircle size={18} className="shrink-0 text-[color:var(--status-error-text)]" />}
          {title}
          {mark}
        </h2>
        {subtitle && <p className="pt-1 text-[14px] text-[color:var(--text-secondary)]">{subtitle}</p>}
      </div>
      <div className={`px-6 pb-6 ${subtitle ? 'pt-4' : 'pt-3'}`}>{children}</div>
    </div>
  );
}

// ---- the product, live, inside a frame ----

/** Everything a live piece of the product reads, with the tenant's state set. */
export function Tenant({ state, children }: { state: PaidState; children: ReactNode }) {
  return (
    <PaidProvider initial={state}>
      <ExportsProvider>
        <DocFrame>{children}</DocFrame>
      </ExportsProvider>
    </PaidProvider>
  );
}

/**
 * A whole screen of the prototype at 1440x900. A page is sized to the window,
 * and here the window is the frame. The paywall and the export dialog come with
 * it, so a click on a paid control does here what it does in the product.
 */
export function LiveScreen({
  state, scrollTo, onNavigate = noop, children,
}: { state: PaidState; scrollTo?: string; onNavigate?: (id: string) => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollTo) return;
    const heading = [...(ref.current?.querySelectorAll('h3') ?? [])].find(h => h.textContent?.startsWith(scrollTo));
    const scroller = heading?.closest<HTMLElement>('.overflow-auto');
    if (!heading || !scroller) return;
    const box = scroller.getBoundingClientRect();
    const scale = box.height / scroller.offsetHeight || 1;
    scroller.scrollTop += (heading.getBoundingClientRect().top - box.top) / scale - 16;
  }, [scrollTo]);

  return (
    <Tenant state={state}>
      <div
        ref={ref}
        style={{ width: 1440, height: 900 }}
        className="overflow-hidden [&_.h-screen]:h-[900px] [&_.w-screen]:w-[1440px]"
      >
        {children}
      </div>
      <PaidPaywall onNavigate={onNavigate} />
      <ExportFlow onOpenExports={() => onNavigate('settings:exports')} />
    </Tenant>
  );
}
