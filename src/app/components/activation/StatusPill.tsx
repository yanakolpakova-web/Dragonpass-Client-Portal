import { Loader2 } from 'lucide-react';
import { STATUS_LABELS, type BatchStatus } from './activationData';

const STYLES: Record<BatchStatus, string> = {
  processing: 'bg-[#dbeafe] text-[#1e40af]',
  success: 'bg-[#dcfce7] text-[#166534]',
  'partial-failed': 'bg-[#fef9c3] text-[#854d0e]',
  failed: 'bg-[#fee2e2] text-[#991b1b]',
};

export function StatusPill({ status }: { status: BatchStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold font-['Cabin',sans-serif] ${STYLES[status]}`}
    >
      {status === 'processing' && <Loader2 size={10} className="animate-spin" />}
      {STATUS_LABELS[status]}
    </span>
  );
}
