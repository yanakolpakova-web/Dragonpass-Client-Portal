import {
  ResponsiveContainer, FunnelChart, Funnel, LabelList, Tooltip,
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Legend,
  PieChart, Pie, Cell,
} from 'recharts';
import {
  CHART_COLORS, CHART_FONT, TOOLTIP_STYLE, LEGEND_STYLE,
  SimpleBarChart, SimpleLineChart, SimpleAreaChart, DonutChart, HorizontalBars,
} from './ChartPrimitives';
import { useApp } from '../../store';
import {
  orderBreakdownSeries, programReachSeries, userActivitySeries, revenueTrendSeries, kpiTrendSeries,
  transactionRevenueSeries,
} from '../../timeSeries';
import { ALL_WIDGETS } from '../../data';
import { BODY_STRONG } from '../shared/typeStyles';

/** The dashboard-wide range and grain every time-based chart is built from. */
function useDateRange() {
  return useApp().state.dateRange;
}

function useGrain() {
  return useApp().state.grain;
}

// Re-export primitives for convenience
export { CHART_COLORS, SimpleBarChart, SimpleLineChart, SimpleAreaChart, DonutChart, HorizontalBars } from './ChartPrimitives';

// ── Order Breakdown (Stacked Bar) ────────────────────────
export function OrderBreakdownChart() {
  const range = useDateRange();
  const grain = useGrain();
  return (
    <SimpleBarChart
      data={orderBreakdownSeries(range, grain)}
      xKey="label"
      bars={[
        { dataKey: 'entitlement', name: 'Entitlement Orders', fill: CHART_COLORS.series2, stackId: 'a' },
        { dataKey: 'purchased', name: 'Purchased Orders', fill: CHART_COLORS.series1, stackId: 'a' },
      ]}
    />
  );
}

// ── Program Reach & Adoption (Multi-line) ────────────────
export function ProgramReachChart() {
  const range = useDateRange();
  const grain = useGrain();
  return (
    <SimpleLineChart
      data={programReachSeries(range, grain)}
      xKey="label"
      lines={[
        { dataKey: 'eligible', name: 'Eligible', stroke: CHART_COLORS.baseline },
        { dataKey: 'active', name: 'Active', stroke: CHART_COLORS.series1 },
        { dataKey: 'new', name: 'New', stroke: CHART_COLORS.series2 },
      ]}
    />
  );
}

// ── User Activity Breakdown (Grouped Bar) ────────────────
export function UserActivityChart() {
  const range = useDateRange();
  const grain = useGrain();
  return (
    <SimpleBarChart
      data={userActivitySeries(range, grain)}
      xKey="label"
      barSize={16}
      barGap={4}
      bars={[
        { dataKey: 'newUsers', name: 'New Members', fill: CHART_COLORS.series2 },
        { dataKey: 'activeUsers', name: 'Active Members', fill: CHART_COLORS.series1 },
      ]}
    />
  );
}

// ── User Engagement Funnel ───────────────────────────────
// Each stage steps clearly lighter, so neighbouring bands stay apart.
const funnelData = [
  { name: 'Eligible Users', value: 100, fill: CHART_COLORS.series1 },
  { name: 'Active Users', value: 42, fill: CHART_COLORS.series4 },
  { name: 'With Orders', value: 28, fill: CHART_COLORS.series2 },
  { name: 'Repeat Users', value: 15, fill: CHART_COLORS.series3 },
];

export function EngagementFunnelChart() {
  return (
    <div className="flex items-center gap-6 h-[200px]">
      <div className="flex-1 h-full">
        <ResponsiveContainer width="100%" height="100%">
          <FunnelChart>
            <Tooltip {...TOOLTIP_STYLE} />
            <Funnel dataKey="value" data={funnelData} stroke="var(--surface-default)" isAnimationActive>
              <LabelList position="right" fill={CHART_COLORS.axis} stroke="none" style={{ fontSize: 12 }} />
            </Funnel>
          </FunnelChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-col gap-2 shrink-0 pr-2">
        {/* The stage colour sits in a swatch: the greens fail contrast as text. */}
        {funnelData.map(d => (
          <div key={d.name} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.fill }} />
            <span className={BODY_STRONG}>{d.value}%</span>
            <span className="text-[12px] text-[color:var(--text-tertiary)]">{d.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Budget vs Actual (Grouped Bar) ───────────────────────
const budgetData = [
  { month: 'Jan', forecast: 2500, actual: 3000 },
  { month: 'Feb', forecast: 3000, actual: 3500 },
  { month: 'Mar', forecast: 5000, actual: 8500 },
  { month: 'Apr', forecast: 4000, actual: 3500 },
  { month: 'May', forecast: 6000, actual: 5500 },
  { month: 'Jun', forecast: 5500, actual: 4500 },
];

export function BudgetVsActualChart() {
  return (
    <SimpleBarChart
      data={budgetData}
      xKey="month"
      barSize={20}
      barGap={4}
      bars={[
        { dataKey: 'forecast', name: 'Forecast', fill: CHART_COLORS.series3 },
        { dataKey: 'actual', name: 'Actual', fill: CHART_COLORS.series1 },
      ]}
      yFormatter={v => `$${(v / 1000).toFixed(1)}k`}
      valueFormatter={v => `$${v.toLocaleString()}`}
    />
  );
}

// ── Channel Distribution (Donut) ─────────────────────────
const channelData = [
  { name: 'WhatsApp', value: 45, color: CHART_COLORS.series1 },
  { name: 'Phone', value: 25, color: CHART_COLORS.series2 },
  { name: 'Email', value: 20, color: CHART_COLORS.series3 },
  { name: 'Chat', value: 10, color: CHART_COLORS.series4 },
];

export function ChannelDistributionChart() {
  return <DonutChart data={channelData} />;
}

// ── Orders & GMV by Category (Bar + Line Combo) ──────────
const categoryData = [
  { category: 'Lounge', orders: 1200, gmv: 45000 },
  { category: 'Hotel', orders: 3800, gmv: 125000 },
  { category: 'Flight', orders: 2200, gmv: 95000 },
  { category: 'Insurance', orders: 800, gmv: 35000 },
  { category: 'Car', orders: 600, gmv: 28000 },
];

export function OrdersGMVChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <ComposedChart data={categoryData}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        <XAxis dataKey="category" tick={CHART_FONT} axisLine={false} tickLine={false} />
        <YAxis yAxisId="left" tick={CHART_FONT} axisLine={false} tickLine={false} />
        <YAxis yAxisId="right" orientation="right" tick={CHART_FONT} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
        <Tooltip {...TOOLTIP_STYLE} />
        <Legend {...LEGEND_STYLE} />
        <Bar yAxisId="left" dataKey="orders" name="Orders" fill={CHART_COLORS.series1} radius={[4, 4, 0, 0]} barSize={32} />
        <Line yAxisId="right" type="monotone" dataKey="gmv" name="GMV" stroke={CHART_COLORS.series2} strokeWidth={2} dot={{ r: 4, fill: 'var(--surface-default)', stroke: CHART_COLORS.series2, strokeWidth: 2 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

// ── Entitlement Utilization (Horizontal Bars) ────────────
const utilizationData = [
  { name: 'Fitness', value: 7.7, color: CHART_COLORS.series2 },
  { name: 'Esim', value: 0, color: CHART_COLORS.series2 },
  { name: 'Hotel', value: 0, color: CHART_COLORS.series2 },
  { name: 'Limo', value: 0, color: CHART_COLORS.series2 },
  { name: 'Local Offer', value: 0, color: CHART_COLORS.series2 },
  { name: 'Lounge', value: 0, color: CHART_COLORS.series2 },
  { name: 'Unknown', value: 0, color: CHART_COLORS.series2 },
];

export function EntitlementUtilizationChart() {
  return <HorizontalBars data={utilizationData} />;
}

// ── Entitlement Value Utilization (Gauge/Donut) ──────────
export function EntitlementValueChart() {
  const used = 1800;
  const total = 2700;
  const pct = ((used / total) * 100).toFixed(1);
  const gaugeData = [
    { name: 'Used', value: used, color: CHART_COLORS.series2 },
    { name: 'Remaining', value: total - used, color: CHART_COLORS.rest },
  ];

  return (
    <DonutChart
      data={gaugeData}
      innerRadius={55}
      outerRadius={72}
      showLegend={false}
      centerLabel={
        <span className="font-bold text-[28px] text-[color:var(--brand-accent)]">{pct}%</span>
      }
    />
  );
}

// ── Revenue Trend (Area Chart) ───────────────────────────
export function RevenueTrendChart() {
  const range = useDateRange();
  const grain = useGrain();
  return (
    <SimpleAreaChart
      data={revenueTrendSeries(range, grain)}
      xKey="label"
      dataKey="revenue"
      name="Revenue"
      yFormatter={v => `$${(v / 1000).toFixed(0)}k`}
      valueFormatter={v => `$${v.toLocaleString()}`}
    />
  );
}

// ── Chart Resolver ───────────────────────────────────────
// Daily Active Users — the line ends on the figure the DAU card shows.
export function DailyActiveUsersChart() {
  const range = useDateRange();
  const grain = useGrain();
  const dau = ALL_WIDGETS.find(w => w.id === 'w-dau-engagement');
  const data = dau ? kpiTrendSeries(dau, range, grain) : [];
  return (
    <SimpleLineChart
      data={data}
      xKey="label"
      lines={[{ dataKey: 'value', name: 'DAU', stroke: CHART_COLORS.series1 }]}
      showLegend
    />
  );
}

// Transaction revenue, split the way the orders chart splits volume.
export function TransactionRevenueChart() {
  const range = useDateRange();
  const grain = useGrain();
  const money = (v: number) => (v >= 1000 ? `£${(v / 1000).toFixed(0)}k` : `£${v}`);
  return (
    <SimpleBarChart
      data={transactionRevenueSeries(range, grain)}
      xKey="label"
      bars={[
        { dataKey: 'entitlement', name: 'Entitlement Redemptions', fill: CHART_COLORS.series2, stackId: 'revenue' },
        { dataKey: 'purchased', name: 'Purchased Orders', fill: CHART_COLORS.series1, stackId: 'revenue' },
      ]}
      height={260}
      yFormatter={money}
      valueFormatter={money}
    />
  );
}

// ── Supply ───────────────────────────────────────────────
// Spend figures are shared by the charts and the rankings table below them.
const money = (v: number) => `£${v.toLocaleString()}`;

const TOP_DESTINATIONS = [
  { name: 'São Paulo', value: 184_200 },
  { name: 'London', value: 142_800 },
  { name: 'Hong Kong', value: 119_400 },
  { name: 'Madrid', value: 96_300 },
  { name: 'Rio de Janeiro', value: 88_700 },
  { name: 'Singapore', value: 74_500 },
  { name: 'Porto Alegre', value: 61_200 },
  { name: 'Curitiba', value: 54_800 },
  { name: 'Florianópolis', value: 41_300 },
  { name: 'Recife', value: 32_900 },
];

export const TOP_SUPPLIERS = [
  { name: 'Bounce Inc.', orders: 199, value: 212_400 },
  { name: 'Mundi Executive Transfers', orders: 114, value: 168_900 },
  { name: 'Agoda', orders: 114, value: 141_600 },
  { name: 'Movida Participações S/A', orders: 62, value: 97_300 },
  { name: 'Esim-go', orders: 56, value: 64_800 },
  { name: 'Hubconn Inovação', orders: 48, value: 52_100 },
  { name: 'Boddy', orders: 41, value: 44_700 },
  { name: 'Fit America Bar', orders: 33, value: 31_500 },
  { name: 'Tiqets International B.V.', orders: 27, value: 26_300 },
  { name: 'Proxy Media Comunicação', orders: 21, value: 18_900 },
];

const ORIGIN_CITIES = [
  { name: 'São Paulo', value: 216 },
  { name: 'Singapore', value: 19 },
  { name: 'Rio de Janeiro', value: 17 },
  { name: 'Manaus', value: 8 },
  { name: 'London', value: 6 },
  { name: 'Paris', value: 6 },
  { name: 'Porto Alegre', value: 3 },
  { name: 'San Juan', value: 3 },
  { name: 'Bangkok', value: 2 },
  { name: 'Belém', value: 2 },
  { name: 'Buenos Aires', value: 2 },
  { name: 'Curitiba', value: 2 },
];

const CATEGORY_MIX = [
  { name: 'Airport Lounge', orders: 1240, spend: 486_000, color: CHART_COLORS.series1 },
  { name: 'Airport Transfer', orders: 860, spend: 312_400, color: CHART_COLORS.series4 },
  { name: 'Fast Track', orders: 540, spend: 168_900, color: CHART_COLORS.series2 },
  { name: 'Dining', orders: 410, spend: 96_200, color: CHART_COLORS.series5 },
  { name: 'eSIM', orders: 280, spend: 42_800, color: CHART_COLORS.series3 },
];

export function TopDestinationsChart() {
  const max = Math.max(...TOP_DESTINATIONS.map(d => d.value));
  return (
    <HorizontalBars
      data={TOP_DESTINATIONS.map(d => ({ ...d, color: CHART_COLORS.series2 }))}
      max={max}
      format={money}
      valueWidth={64}
    />
  );
}

export function TopSuppliersChart() {
  const max = Math.max(...TOP_SUPPLIERS.map(d => d.value));
  return (
    <HorizontalBars
      data={TOP_SUPPLIERS.map(d => ({ name: d.name, value: d.value, color: CHART_COLORS.series2 }))}
      max={max}
      format={money}
      labelWidth={150}
      valueWidth={64}
    />
  );
}

export function OriginCitiesChart() {
  const max = Math.max(...ORIGIN_CITIES.map(d => d.value));
  return (
    <HorizontalBars
      data={ORIGIN_CITIES.map(d => ({ ...d, color: CHART_COLORS.series2 }))}
      max={max}
      format={v => String(v)}
      valueWidth={48}
    />
  );
}

export function CategoryMixByOrdersChart() {
  return <DonutChart data={CATEGORY_MIX.map(c => ({ name: c.name, value: c.orders, color: c.color }))} />;
}

export function CategoryMixBySpendChart() {
  return <DonutChart data={CATEGORY_MIX.map(c => ({ name: c.name, value: c.spend, color: c.color }))} />;
}

// ── Channel performance ──────────────────────────────────
// Volume and SLA live on very different scales, so each gets its own axis —
// otherwise the SLA bars are invisible next to order volume.
export const CHANNEL_PERFORMANCE = [
  { channel: 'Web portal', volume: 1490, sla: 99.39, responseTime: '2 min' },
  { channel: 'Mobile app', volume: 1120, sla: 98.10, responseTime: '3 min' },
  { channel: 'Partner API', volume: 860, sla: 94.20, responseTime: '4 min' },
  { channel: 'Eleva Beyond', volume: 76, sla: 47.37, responseTime: '2 min' },
];

export function ChannelComparisonChart() {
  return (
    <ResponsiveContainer width="100%" height={230}>
      <ComposedChart data={CHANNEL_PERFORMANCE}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        {/* interval 0 keeps every channel labelled; the slight angle stops the
            four names colliding in a half-width widget. */}
        <XAxis
          dataKey="channel"
          interval={0}
          angle={-20}
          textAnchor="end"
          height={48}
          tick={{ ...CHART_FONT, fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis yAxisId="volume" tick={CHART_FONT} axisLine={false} tickLine={false} />
        <YAxis yAxisId="sla" orientation="right" domain={[0, 100]} unit="%" tick={CHART_FONT} axisLine={false} tickLine={false} />
        <Tooltip {...TOOLTIP_STYLE} />
        <Legend {...LEGEND_STYLE} />
        <Bar yAxisId="volume" dataKey="volume" name="Volume" fill={CHART_COLORS.series1} barSize={24} radius={[4, 4, 0, 0]} />
        <Bar yAxisId="sla" dataKey="sla" name="SLA %" fill={CHART_COLORS.series2} barSize={24} radius={[4, 4, 0, 0]} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function SlaByChannelChart() {
  return (
    <HorizontalBars
      data={CHANNEL_PERFORMANCE.map(c => ({
        name: c.channel,
        value: c.sla,
        color: c.sla >= 95 ? CHART_COLORS.series2 : c.sla >= 85 ? 'var(--status-warning-accent)' : 'var(--status-error-accent)',
      }))}
    />
  );
}

export function getChartForWidget(widgetId: string): React.ReactNode | null {
  switch (widgetId) {
    case 'w-order-breakdown': return <OrderBreakdownChart />;
    case 'w-program-reach': return <ProgramReachChart />;
    case 'w-user-activity': return <UserActivityChart />;
    case 'w-channel-distribution': return <ChannelDistributionChart />;
    case 'w-orders-by-category': return <OrdersGMVChart />;
    case 'w-engagement-funnel': return <EngagementFunnelChart />;
    case 'w-dau-trend': return <DailyActiveUsersChart />;
    case 'w-transaction-revenue-trend': return <TransactionRevenueChart />;
    case 'w-top-destinations': return <TopDestinationsChart />;
    case 'w-top-suppliers': return <TopSuppliersChart />;
    case 'w-category-mix-orders': return <CategoryMixByOrdersChart />;
    case 'w-category-mix-spend': return <CategoryMixBySpendChart />;
    case 'w-origin-cities': return <OriginCitiesChart />;
    case 'w-channel-comparison': return <ChannelComparisonChart />;
    case 'w-sla-by-channel': return <SlaByChannelChart />;
    case 'w-revenue-trend': return <RevenueTrendChart />;
    case 'w-revenue-by-channel': return <ChannelDistributionChart />;
    case 'w-cost-breakdown': return <BudgetVsActualChart />;
    case 'w-tier-distribution': return <EntitlementValueChart />;
    case 'w-benefit-usage': return <EntitlementUtilizationChart />;
    case 'w-points-economy': return <ProgramReachChart />;
    case 'w-supply-chain': return <ProgramReachChart />;
    default: return null;
  }
}
