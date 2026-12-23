import { CircleNotch } from '@phosphor-icons/react';
import { Badge } from '../shared/Badge';
import type { ExportTask } from './exportTasks';

/**
 * One badge for an export's state, so the tray and Export Management say the
 * same word about the same task.
 */
export function ExportStatusBadge({ status }: { status: ExportTask['status'] }) {
  if (status === 'processing') {
    return (
      <Badge tone="info" className="gap-1">
        <CircleNotch size={10} className="animate-spin" />
        Processing
      </Badge>
    );
  }
  return (
    <Badge tone={status === 'success' ? 'success' : 'error'}>
      {status === 'success' ? 'Success' : 'Failed'}
    </Badge>
  );
}
