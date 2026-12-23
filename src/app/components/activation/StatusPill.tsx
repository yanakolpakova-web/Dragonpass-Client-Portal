import { CircleNotch } from '@phosphor-icons/react';
import { Badge, type BadgeTone } from '../shared/Badge';
import { STATUS_LABELS, type BatchStatus } from './activationData';

// These four were a second copy of the badge palette, in the same hexes the
// thirteen variants used. They are the same five states as everywhere else, so
// they read through the same component now.
const TONES: Record<BatchStatus, BadgeTone> = {
  processing: 'info',
  success: 'success',
  'partial-failed': 'warning',
  failed: 'error',
};

export function StatusPill({ status }: { status: BatchStatus }) {
  return (
    <Badge tone={TONES[status]} className="gap-1">
      {status === 'processing' && <CircleNotch size={10} className="animate-spin" />}
      {STATUS_LABELS[status]}
    </Badge>
  );
}
