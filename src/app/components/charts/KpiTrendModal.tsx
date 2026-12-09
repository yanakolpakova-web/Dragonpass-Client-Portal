import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { SimpleAreaChart } from './ChartPrimitives';
import { KpiIcon } from '../DashboardCanvas';
import { useApp } from '../../store';
import { dateRangeLabel, formatKpiValue, kpiTrendSeries, parseKpiValue } from '../../timeSeries';
import type { Widget } from '../../types';
import { MetricExport } from '../paid/WidgetExport';

interface KpiTrendModalProps {
  widget: Widget | null;
  onClose: () => void;
}

export function KpiTrendModal({ widget, onClose }: KpiTrendModalProps) {
  const { state } = useApp();

  if (!widget) return null;

  const range = state.dateRange;
  const parsed = parseKpiValue(widget.mockValue);
  const data = kpiTrendSeries(widget, range, state.grain);
  const format = (n: number) => (parsed ? formatKpiValue(n, parsed) : String(n));
  const trend = widget.mockTrend;

  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent
        // Radix focuses the close button on open, which draws its focus ring
        // before the user has touched anything.
        onOpenAutoFocus={e => e.preventDefault()}
        className="sm:max-w-[680px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden"
      >
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="flex items-center gap-2 font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333]">
            <KpiIcon widgetId={widget.id} />
            {widget.name}
          </DialogTitle>
          <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
            {widget.description}
          </DialogDescription>
        </DialogHeader>

        {/* The export rides with the value rather than the title: the header's
            right-hand corner belongs to Radix's close button, and crowding a
            paid control against the one way out of the modal is the last place
            it should go. Same metric, same entry, same mark as the card that
            opened this. */}
        <div className="px-6 pt-4 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-3 min-w-0">
            <span className="font-['Cabin',sans-serif] font-bold text-[32px] text-[#0a2333] leading-none">
              {widget.mockValue ?? '—'}
            </span>
            {trend !== undefined && (
              <span
                className={`flex items-center gap-0.5 font-['Cabin',sans-serif] text-[13px] ${
                  trend >= 0 ? 'text-[#008236]' : 'text-[#d4183d]'
                }`}
              >
                {trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {Math.abs(trend)}%
              </span>
            )}
            <span className="font-['Cabin',sans-serif] text-[12px] text-[#9ca3af]">
              {dateRangeLabel(range)}
            </span>
          </div>
          <div className="shrink-0">
            <MetricExport widget={widget} />
          </div>
        </div>

        <div className="px-6 pt-4 pb-6">
          <SimpleAreaChart
            data={data}
            xKey="label"
            dataKey="value"
            name={widget.name}
            height={260}
            yFormatter={format}
            valueFormatter={format}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
