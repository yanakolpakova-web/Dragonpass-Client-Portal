import { Loader2 } from 'lucide-react';
import { Badge } from '../shared/Badge';
import type { ExportTask } from './exportTasks';

/**
 * One badge for an export's state, so the tray and Export Management say the
 * same word about the same task.
 */
export function ExportStatusBadge({ status }: { status: ExportTask['status'] }) {
  if (status === 'processing') {
    return (
      <Badge variant="unlimited" className="gap-1">
        <Loader2 size={10} className="animate-spin" />
        Processing
      </Badge>
    );
  }
  return (
    <Badge variant={status === 'success' ? 'confirmed' : 'cancelled'}>
      {status === 'success' ? 'Success' : 'Failed'}
    </Badge>
  );
}
