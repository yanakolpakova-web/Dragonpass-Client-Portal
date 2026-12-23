import { ArrowUpRight, ArrowDownRight } from '@phosphor-icons/react';
import { Modal, MODAL_LG } from '../shared/Modal';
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
    <Modal open onClose={() => onClose()} width={MODAL_LG} label="Metric trend">
        <div className="px-6 pt-6 pb-0">
          <h2 className="flex items-center gap-2 font-bold text-[20px] text-[color:var(--text-primary)]">
            <KpiIcon widgetId={widget.id} />
            {widget.name}
          </h2>
          <p className="text-[14px] text-[color:var(--text-tertiary)]">
            {widget.description}
          </p>
        </div>

        {/* The export rides with the value rather than the title: the header's
            right-hand corner belongs to Radix's close button, and crowding a
            paid control against the one way out of the modal is the last place
            it should go. Same metric, same entry, same mark as the card that
            opened this. */}
        <div className="px-6 pt-4 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-3 min-w-0">
            <span className="font-bold text-[28px] text-[color:var(--text-primary)] leading-none">
              {widget.mockValue ?? '—'}
            </span>
            {trend !== undefined && (
              <span
                className={`flex items-center gap-0.5 text-[14px] ${
                  trend >= 0 ? 'text-[color:var(--status-success-text)]' : 'text-[color:var(--status-error-text)]'
                }`}
              >
                {trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {Math.abs(trend)}%
              </span>
            )}
            <span className="text-[12px] text-[color:var(--text-tertiary)]">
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
    </Modal>
  );
}
