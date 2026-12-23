import type { Widget } from '../../types';
import { ExportIcon } from '../shared/actionIcons';
import { IconButton } from '../shared/IconButton';
import { PaidCornerMark } from '../shared/PaidMark';
import { markFor } from '../shared/paidState';
import { usePaid } from '../../contexts/PaidContext';
import { useExports } from '../../contexts/ExportsContext';

// Every widget exports, so every widget carries this — a KPI card, a chart and
// a table alike. §5.1: "any card that exposes a download icon is a paid entry",
// and the count is therefore whatever the open dashboard holds rather than a
// number the design chose.
//
// Always visible, never hover-only. The badge is how a free tenant sees the
// page is gated without touching anything; behind a hover it would tell them
// nothing. §4.2 also rules out the alternatives — the control is annotated,
// never disabled, faded or hidden.
/**
 * The gated control itself, with no position of its own.
 *
 * Separate from WidgetExport because the same metric is exportable from two
 * places — the card on the dashboard and the trend modal that card opens — and
 * they place it differently. One component would have meant one of them
 * fighting the other's `absolute`, or the gating logic written twice.
 */
export function MetricExport({ widget }: { widget: Widget }) {
  const { state, runPaid } = usePaid();
  const { requestExport } = useExports();

  const handleClick = (e: React.MouseEvent) => {
    // The KPI card is clickable as a whole — it opens the metric's trend — so
    // this click has to stop there, or exporting would also open a modal
    // behind the paywall.
    e.stopPropagation();
    runPaid('metric', () =>
      requestExport({
        title: `Export ${widget.name}`,
        taskLabel: `${widget.name} Metric`,
      }),
    );
  };

  // The badge shrinks to its crown and takes the control's corner, so an
  // icon-only entry stops carrying a pill half as wide again as the button.
  return (
    <IconButton
      icon={ExportIcon}
      variant="text"
      mark={markFor(state) !== 'none' ? <PaidCornerMark /> : undefined}
      aria-label={`Export ${widget.name}`}
      title={`Export ${widget.name}`}
      onClick={handleClick}
    />
  );
}

/**
 * The same control on a dashboard card, in the slot the builder's remove X
 * uses. That costs nothing, because the two are never on screen together:
 * removing a widget belongs to editing a dashboard and exporting one belongs
 * to reading it.
 */
export function WidgetExport({ widget }: { widget: Widget }) {
  return (
    <div className="absolute top-2 right-2 z-10">
      <MetricExport widget={widget} />
    </div>
  );
}
