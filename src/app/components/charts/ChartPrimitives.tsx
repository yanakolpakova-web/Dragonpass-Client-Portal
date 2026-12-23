import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, ComposedChart,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { CAPTION } from '../shared/typeStyles';

// ── Shared constants ────────────────────────────────────────
/**
 * **Named for the job, not the hue** (D143). The keys were `teal`,
 * `tealLight`, `mint`, `dark`, so swapping the palette meant editing every
 * chart — and a value name goes stale the day the value moves, which is what
 * D91 forbids everywhere else.
 *
 * `series1..5` is the categorical ramp, in the order a chart should reach for
 * them. `baseline` is the ground a series is measured against — everyone
 * eligible, the whole behind the part — and is grey on purpose: it is not a
 * series. `rest` is the part of a whole nothing has filled. `axis` and `grid`
 * are the chart's own furniture.
 *
 * The values are the `chart` tokens themselves (D185): an SVG stroke reads a CSS
 * variable, so a chart follows the theme like everything beside it.
 *
 * `tealDark` and `dark` are gone: nothing used them.
 */
export const CHART_COLORS = {
  series1: 'var(--chart-series-1)',
  series2: 'var(--chart-series-2)',
  series3: 'var(--chart-series-3)',
  series4: 'var(--chart-series-4)',
  series5: 'var(--chart-series-5)',
  baseline: 'var(--chart-baseline)',
  rest: 'var(--chart-rest)',
  axis: 'var(--chart-axis)',
  grid: 'var(--chart-grid)',
};

export const CHART_FONT = { fontSize: 12, fill: CHART_COLORS.axis };

export const TOOLTIP_STYLE = {
  contentStyle: { fontSize: 12, borderRadius: 8, border: '1px solid var(--border-default)' },
  cursor: { fill: 'var(--surface-hover)', stroke: 'none' },
};

/**
 * **The dot carries the colour, the word does not** (Yana, 22 Dec — D136).
 * Recharts paints each legend label in its series' colour, which makes a
 * legend read as five kinds of text. The label is `caption` — 12px
 * `text.tertiary` — and the only coloured thing in the row is the 8px dot,
 * which is what the reader is matching against the chart anyway.
 *
 * The formatter lives here rather than on a usage, so no chart can be drawn
 * without it: one of the five already carried its own copy.
 */
export const LEGEND_STYLE = {
  iconType: 'circle' as const,
  iconSize: 8,
  wrapperStyle: { fontSize: 12 },
  formatter: (value: string) => <span style={{ color: CHART_COLORS.axis }}>{value}</span>,
};

// ── Simple Bar Chart ────────────────────────────────────────
interface SimpleBarChartProps {
  data: Record<string, string | number>[];
  xKey: string;
  bars: { dataKey: string; name: string; fill?: string; stackId?: string }[];
  height?: number;
  barSize?: number;
  barGap?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  yFormatter?: (v: number) => string;
  valueFormatter?: (v: number) => string;
}

export function SimpleBarChart({
  data, xKey, bars, height = 200, barSize = 24, barGap = 2,
  showLegend = true, showGrid = true, yFormatter, valueFormatter,
}: SimpleBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} barGap={barGap} barSize={barSize}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />}
        <XAxis dataKey={xKey} tick={CHART_FONT} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={16} />
        <YAxis tick={CHART_FONT} axisLine={false} tickLine={false} tickFormatter={yFormatter} />
        <Tooltip {...TOOLTIP_STYLE} formatter={valueFormatter ? ((v: number) => valueFormatter(v)) : undefined} />
        {showLegend && <Legend {...LEGEND_STYLE} />}
        {bars.map((bar, i) => (
          <Bar
            key={bar.dataKey}
            dataKey={bar.dataKey}
            name={bar.name}
            fill={bar.fill || (i === 0 ? CHART_COLORS.series2 : CHART_COLORS.series1)}
            stackId={bar.stackId}
            radius={bar.stackId && i < bars.length - 1 ? [0, 0, 0, 0] : [4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Usage Combo Chart (bars + trend line) ───────────────────
interface UsageComboChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  dataKey: string;
  name?: string;
  height?: number | string;
  barSize?: number;
  barColor?: string;
  lineColor?: string;
  labelFormatter?: (label: string) => string;
  showLegend?: boolean;
}

export function UsageComboChart({
  data, xKey, dataKey, name = 'Usage', height = 230,
  barSize = 16, barColor = CHART_COLORS.series2, lineColor = CHART_COLORS.series1,
  labelFormatter, showLegend = true,
}: UsageComboChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        <XAxis dataKey={xKey} tick={CHART_FONT} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={16} />
        <YAxis tick={CHART_FONT} axisLine={false} tickLine={false} />
        <Tooltip
          {...TOOLTIP_STYLE}
          labelFormatter={labelFormatter}
          labelStyle={{ color: 'var(--text-tertiary)' }}
          itemStyle={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}
          /* null name drops the "Usage :" prefix, leaving the amount alone. */
          formatter={((value: number) => [value, null]) as never}
        />
        {showLegend && (
          <Legend {...LEGEND_STYLE} />
        )}
        <Bar dataKey={dataKey} name={name} fill={barColor} radius={[4, 4, 0, 0]} barSize={barSize} />
        <Line type="monotone" dataKey={dataKey} name="Trend" stroke={lineColor} strokeWidth={2} dot={false} activeDot={false} legendType="plainline" tooltipType="none" />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

// ── Simple Line Chart ───────────────────────────────────────
interface SimpleLineChartProps {
  data: Record<string, string | number>[];
  xKey: string;
  lines: { dataKey: string; name: string; stroke?: string }[];
  height?: number;
  showLegend?: boolean;
}

export function SimpleLineChart({
  data, xKey, lines, height = 200, showLegend = true,
}: SimpleLineChartProps) {
  const defaultColors = [CHART_COLORS.baseline, CHART_COLORS.series1, CHART_COLORS.series2];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        <XAxis dataKey={xKey} tick={CHART_FONT} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={16} />
        <YAxis tick={CHART_FONT} axisLine={false} tickLine={false} />
        <Tooltip {...TOOLTIP_STYLE} />
        {showLegend && <Legend {...LEGEND_STYLE} />}
        {lines.map((line, i) => (
          <Line
            key={line.dataKey}
            type="monotone"
            dataKey={line.dataKey}
            name={line.name}
            stroke={line.stroke || defaultColors[i % defaultColors.length]}
            strokeWidth={2}
            dot={{ r: 4, fill: 'var(--surface-default)', stroke: line.stroke || defaultColors[i % defaultColors.length], strokeWidth: 2 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

// ── Simple Area Chart ───────────────────────────────────────
interface SimpleAreaChartProps {
  data: Record<string, string | number>[];
  xKey: string;
  dataKey: string;
  name: string;
  height?: number;
  color?: string;
  yFormatter?: (v: number) => string;
  valueFormatter?: (v: number) => string;
}

export function SimpleAreaChart({
  data, xKey, dataKey, name, height = 200,
  color = CHART_COLORS.series2, yFormatter, valueFormatter,
}: SimpleAreaChartProps) {
  const gradientId = `areaGrad-${dataKey}`;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        <XAxis dataKey={xKey} tick={CHART_FONT} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={16} />
        <YAxis tick={CHART_FONT} axisLine={false} tickLine={false} tickFormatter={yFormatter} />
        <Tooltip {...TOOLTIP_STYLE} formatter={valueFormatter ? ((v: number) => valueFormatter(v)) : undefined} />
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.2} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey={dataKey} name={name} stroke={color} strokeWidth={2} fill={`url(#${gradientId})`} dot={{ r: 4, fill: 'var(--surface-default)', stroke: color, strokeWidth: 2 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ── Donut Chart ─────────────────────────────────────────────
interface DonutChartProps {
  data: { name: string; value: number; color: string }[];
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  showLegend?: boolean;
  centerLabel?: React.ReactNode;
}

export function DonutChart({
  data, height = 200, innerRadius = 50, outerRadius = 80, showLegend = true, centerLabel,
}: DonutChartProps) {
  return (
    // The chart is as wide as its ring, so the legend stands beside it and the
    // two are centred together, however wide the card is.
    <div className="flex items-center justify-center gap-8" style={{ height }}>
      <div className="h-full shrink-0 relative" style={{ width: outerRadius * 2 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={innerRadius} outerRadius={outerRadius} paddingAngle={2} dataKey="value" stroke="none">
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip {...TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
        {centerLabel && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            {centerLabel}
          </div>
        )}
      </div>
      {showLegend && (
        <div className="flex flex-col gap-3 shrink-0">
          {data.map(d => (
            <div key={d.name} className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
              <span className={CAPTION}>{d.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Horizontal Progress Bars ────────────────────────────────
interface ProgressBarItem {
  name: string;
  icon?: string;
  value: number;
  color: string;
}

interface HorizontalBarsProps {
  data: { name: string; value: number; color: string; icon?: string }[];
  /** Largest value on the scale; omit for percentages. */
  max?: number;
  format?: (v: number) => string;
  labelWidth?: number;
  valueWidth?: number;
}

/**
 * Values are percentages by default. Pass `max` to plot counts or money, where
 * the bar is drawn relative to the largest value, and `format` for the label.
 */
export function HorizontalBars({ data, max, format, labelWidth = 120, valueWidth = 42 }: HorizontalBarsProps) {
  const ceiling = max ?? 100;
  const label = format ?? ((v: number) => `${v.toFixed(1)}%`);
  return (
    <div className="flex flex-col gap-3">
      {data.map((item, i) => (
        <div key={i} className="flex items-center gap-3">
          {item.icon && <span className="text-[14px] w-5 text-center shrink-0">{item.icon}</span>}
          <span
            className="text-[14px] text-[color:var(--text-primary)] shrink-0 truncate"
            style={{ width: labelWidth }}
            title={item.name}
          >
            {item.name}
          </span>
          <div className="flex-1 h-3 bg-[color:var(--chart-rest)] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${ceiling ? Math.min(100, (item.value / ceiling) * 100) : 0}%`, backgroundColor: item.color }}
            />
          </div>
          <span
            className="font-medium text-[14px] text-[color:var(--text-primary)] text-right shrink-0"
            style={{ width: valueWidth }}
          >
            {label(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
}
