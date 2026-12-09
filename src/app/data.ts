// ============================================================
// Dashboard Builder - Mock Data & Initial State
// ============================================================

import { Widget, WidgetCategory, Dashboard, DateRange } from './types';

// ── Widget Definitions ──────────────────────────────────────

export const ALL_WIDGETS: Widget[] = [
  // Overview Category
  { id: 'w-eligible-members', name: 'Eligible Members', description: 'Total number of members who are eligible to participate in the program', type: 'KPI', category: 'overview', mockValue: '12.4K', mockSubtext: 'Total number of members who are eligible to participate in the program', mockTrend: 2.3 },
  { id: 'w-total-orders', name: 'Total Orders', description: 'Total number of orders placed through the program', type: 'KPI', category: 'overview', mockValue: '5.2K', mockSubtext: 'Total number of orders placed through the program', mockTrend: 5.1 },
  { id: 'w-active-members', name: 'Active Members', description: 'Number of members who have engaged with the program in the selected period', type: 'KPI', category: 'overview', mockValue: '8.9K', mockSubtext: 'Number of members who have engaged with the program in the selected period', mockTrend: -1.5 },
  { id: 'w-fcr', name: 'FCR', description: 'First contact resolution rate for support tickets', type: 'KPI', category: 'overview', mockValue: '87.3%', mockSubtext: 'Resolution rate', mockTrend: 1.2 },
  { id: 'w-dau', name: 'DAU', description: 'Daily active users across all platform touchpoints', type: 'KPI', category: 'overview', mockValue: '3.1K', mockSubtext: 'Daily active users', mockTrend: -0.8 },
  { id: 'w-order-breakdown', name: 'Order Breakdown', description: 'Entitlement redemptions vs purchased orders', type: 'CHART', category: 'overview', colSpan: 12 },
  { id: 'w-orders-by-category', name: 'Orders by Category', description: 'Order distribution across product and service categories', type: 'CHART', category: 'overview' },
  { id: 'w-program-reach', name: 'Program Reach & Adoption', description: 'Member growth trends over time', type: 'CHART', category: 'overview', colSpan: 12 },
  { id: 'w-user-activity', name: 'Member Activity Breakdown', description: 'Daily comparison', type: 'CHART', category: 'overview', colSpan: 12 },
  { id: 'w-channel-distribution', name: 'Channel Distribution', description: 'How members access the program', type: 'CHART', category: 'overview' },

  // Financial Category
  { id: 'w-gmv', name: 'GMV', description: 'Gross Merchandise Value - total value of all transactions', type: 'KPI', category: 'financial', mockValue: '£2.4M', mockSubtext: 'Gross Merchandise Value - total value of all transactions', mockTrend: 8.2 },
  { id: 'w-revenue', name: 'Revenue', description: 'Total revenue from all sources', type: 'KPI', category: 'financial', mockValue: '£1.8M', mockSubtext: 'Total revenue', mockTrend: 6.5 },
  { id: 'w-arpu', name: 'ARPU', description: 'Average revenue per user per month', type: 'KPI', category: 'financial', mockValue: '£24.50', mockSubtext: 'Avg revenue per user', mockTrend: 3.1 },
  { id: 'w-ltv', name: 'LTV', description: 'Customer lifetime value estimate', type: 'KPI', category: 'financial', mockValue: '£340', mockSubtext: 'Lifetime value', mockTrend: 4.7 },
  { id: 'w-cac', name: 'CAC', description: 'Customer acquisition cost', type: 'KPI', category: 'financial', mockValue: '£18.20', mockSubtext: 'Acquisition cost', mockTrend: -2.1 },
  { id: 'w-margin', name: 'Margin', description: 'Gross profit margin percentage', type: 'KPI', category: 'financial', mockValue: '34.2%', mockSubtext: 'Gross margin', mockTrend: 1.8 },
  { id: 'w-refund-rate', name: 'Refund Rate', description: 'Percentage of orders refunded', type: 'KPI', category: 'financial', mockValue: '2.1%', mockSubtext: 'Refund rate', mockTrend: -0.3 },
  // ── Financial tab ────────────────────────────────────────
  { id: 'w-transaction-revenue', name: 'Transaction Revenue', description: 'Total revenue generated from transactions', type: 'KPI', category: 'financial', mockValue: '£1.82M', mockSubtext: 'Total revenue generated from transactions', mockTrend: 6.4 },
  { id: 'w-revenue-mix', name: 'Revenue Mix', description: 'Share of revenue from entitlement redemptions', type: 'KPI', category: 'financial', mockValue: '62.4%', mockSubtext: 'Share of revenue from entitlement redemptions', mockTrend: 1.8 },
  { id: 'w-conversion-rate-fin', name: 'Conversion Rate', description: 'Percentage of users who completed a transaction after browsing', type: 'KPI', category: 'financial', mockValue: '18.6%', mockSubtext: 'Percentage of users who completed a transaction after browsing', mockTrend: 0.9 },
  { id: 'w-transaction-revenue-trend', name: 'Transaction Revenue Trends', description: 'Entitlement redemptions vs purchased orders', type: 'CHART', category: 'financial', colSpan: 12 },
  { id: 'w-revenue-trend', name: 'Revenue Trend', description: 'Monthly revenue over time', type: 'CHART', category: 'financial' },
  { id: 'w-revenue-by-channel', name: 'Revenue by Channel', description: 'Revenue breakdown by sales channel', type: 'CHART', category: 'financial' },
  { id: 'w-cost-breakdown', name: 'Cost Breakdown', description: 'Operational cost distribution', type: 'CHART', category: 'financial' },
  { id: 'w-profit-loss', name: 'Profit & Loss', description: 'Monthly profit and loss statement', type: 'TABLE', category: 'financial' },
  { id: 'w-transaction-log', name: 'Transaction Log', description: 'Recent transactions with details', type: 'TABLE', category: 'financial' },

  // Member Engagement Category
  { id: 'w-engagement-rate', name: 'Engagement Rate', description: 'Percentage of eligible members who are actively using the program', type: 'KPI', category: 'member-engagement', mockValue: '71.6%', mockSubtext: 'Percentage of eligible members who are actively using the program', mockTrend: 2.4 },
  { id: 'w-session-duration', name: 'Avg Session Duration', description: 'Average time users spend per session', type: 'KPI', category: 'member-engagement', mockValue: '8m 42s', mockSubtext: 'Avg session time', mockTrend: 1.1 },
  { id: 'w-retention', name: 'Retention Rate', description: '30-day user retention rate', type: 'KPI', category: 'member-engagement', mockValue: '68.4%', mockSubtext: '30-day retention', mockTrend: 0.7 },
  { id: 'w-churn', name: 'Churn Rate', description: 'Monthly user churn percentage', type: 'KPI', category: 'member-engagement', mockValue: '4.2%', mockSubtext: 'Monthly churn', mockTrend: -0.5 },
  { id: 'w-nps', name: 'NPS Score', description: 'Net Promoter Score', type: 'KPI', category: 'member-engagement', mockValue: '72', mockSubtext: 'Net promoter score', mockTrend: 3.0 },
  { id: 'w-entitlement-util', name: 'Entitlement Utilization', description: 'Percentage of allocated entitlements that have been used', type: 'KPI', category: 'member-engagement', mockValue: '67.3%', mockSubtext: 'Percentage of allocated entitlements that have been used', mockTrend: 1.9 },
  { id: 'w-satisfaction', name: 'Customer Satisfaction', description: 'Average satisfaction score', type: 'KPI', category: 'member-engagement', mockValue: '4.5/5', mockSubtext: 'Average satisfaction score', mockTrend: 0.2 },
  // ── User Engagement tab ──────────────────────────────────
  { id: 'w-mau', name: 'MAU', description: 'Monthly Active Users - unique users who engaged within the last 30 days', type: 'KPI', category: 'member-engagement', mockValue: '58', mockSubtext: 'Monthly Active Users - unique users who engaged within the last 30 days', mockTrend: 4.2, colSpan: 3 },
  { id: 'w-dau-engagement', name: 'DAU', description: 'Daily Active Users - unique users who engaged within the last 24 hours', type: 'KPI', category: 'member-engagement', mockValue: '10', mockSubtext: 'Daily Active Users - unique users who engaged within the last 24 hours', mockTrend: -1.4, colSpan: 3 },
  { id: 'w-mac-orders', name: 'MAC (orders)', description: 'Monthly Active Customers - users who placed orders within the last 30 days', type: 'KPI', category: 'member-engagement', mockValue: '35', mockSubtext: 'Monthly Active Customers - users who placed orders within the last 30 days', mockTrend: 2.8, colSpan: 3 },
  { id: 'w-total-requests', name: 'Total Requests', description: 'Total number of service requests submitted', type: 'KPI', category: 'member-engagement', mockValue: '3.13K', mockSubtext: 'Total number of service requests submitted', mockTrend: 5.6, colSpan: 3 },
  { id: 'w-request-rate', name: 'Request Rate', description: 'Percentage of users who submitted at least one request', type: 'KPI', category: 'member-engagement', mockValue: '33.33%', mockSubtext: 'Percentage of users who submitted at least one request', mockTrend: 1.2 },
  { id: 'w-repeat-users', name: 'Repeat Users', description: 'Users who have placed more than one order', type: 'KPI', category: 'member-engagement', mockValue: '29', mockSubtext: 'Users who have placed more than one order', mockTrend: 3.4 },
  { id: 'w-user-segments', name: 'User Segments', description: 'Member segmentation analysis', type: 'TABLE', category: 'member-engagement', colSpan: 6 },
  { id: 'w-dau-trend', name: 'Daily Active Users', description: 'Trend of unique active users per day', type: 'CHART', category: 'member-engagement' },
  // ── Program Performance tab ──────────────────────────────
  { id: 'w-order-confirmation', name: 'Order Confirmation (%)', description: 'Percentage of orders that were successfully confirmed', type: 'KPI', category: 'program-performance', mockValue: '1.84%', mockSubtext: 'Percentage of orders that were successfully confirmed', mockTrend: 0.4 },
  { id: 'w-automation-rate', name: 'Automation Rate (%)', description: 'Percentage of orders processed automatically without manual intervention', type: 'KPI', category: 'program-performance', mockValue: '19.52%', mockSubtext: 'Percentage of orders processed automatically without manual intervention', mockTrend: 3.1 },
  { id: 'w-response-time', name: 'Response Time (min)', description: 'Average time to respond to customer inquiries (in minutes)', type: 'KPI', category: 'program-performance', mockValue: '2 min', mockSubtext: 'Average time to respond to customer inquiries (in minutes)', mockTrend: -0.6 },
  { id: 'w-channel-comparison', name: 'Channel Comparison', description: 'Volume vs Quality metrics', type: 'CHART', category: 'program-performance' },
  { id: 'w-sla-by-channel', name: 'SLA Performance by Channel', description: 'Service level compliance', type: 'CHART', category: 'program-performance' },
  { id: 'w-channel-performance', name: 'Channel Performance Summary', description: 'Volume, service level and response time by channel', type: 'TABLE', category: 'program-performance', colSpan: 12 },
  { id: 'w-engagement-funnel', name: 'User Engagement Funnel', description: 'Conversion rates through user journey stages', type: 'CHART', category: 'member-engagement' },
  { id: 'w-cohort-analysis', name: 'Cohort Analysis', description: 'User cohort retention over time', type: 'TABLE', category: 'member-engagement' },
  { id: 'w-activity-summary', name: 'Monthly Activity Summary', description: 'Comprehensive monthly activity metrics', type: 'TABLE', category: 'member-engagement', colSpan: 12 },

  // Program Performance
  { id: 'w-program-roi', name: 'Program ROI', description: 'Return on investment for loyalty programs', type: 'KPI', category: 'program-performance', mockValue: '312%', mockSubtext: 'Program ROI', mockTrend: 12.5 },
  { id: 'w-redemption-rate', name: 'Redemption Rate', description: 'Points/rewards redemption percentage', type: 'KPI', category: 'program-performance', mockValue: '54.8%', mockSubtext: 'Redemption rate', mockTrend: 3.2 },
  { id: 'w-tier-distribution', name: 'Tier Distribution', description: 'Member distribution across program tiers', type: 'CHART', category: 'program-performance' },
  { id: 'w-points-economy', name: 'Points Economy', description: 'Points earned vs redeemed over time', type: 'CHART', category: 'program-performance' },
  { id: 'w-partner-performance', name: 'Partner Performance', description: 'Performance metrics by partner', type: 'TABLE', category: 'program-performance' },
  { id: 'w-conversion-rate', name: 'Conversion Rate', description: 'Program signup conversion rate', type: 'KPI', category: 'program-performance', mockValue: '19.5%', mockSubtext: 'Conversion rate', mockTrend: 1.8 },
  { id: 'w-points-balance', name: 'Points Balance', description: 'Total outstanding points liability', type: 'KPI', category: 'program-performance', mockValue: '£890K', mockSubtext: 'Points liability', mockTrend: 5.4 },
  { id: 'w-program-cost', name: 'Program Cost', description: 'Total program operational cost', type: 'KPI', category: 'program-performance', mockValue: '£125K', mockSubtext: 'Operational cost', mockTrend: -1.2 },
  { id: 'w-benefit-usage', name: 'Entitlement Utilization by Benefit Type', description: 'Distribution of benefit usage', type: 'CHART', category: 'program-performance' },

  // Supply
  { id: 'w-inventory', name: 'Inventory Level', description: 'Current inventory status', type: 'KPI', category: 'supply', mockValue: '94.2%', mockSubtext: 'Stock level', mockTrend: -0.8 },
  { id: 'w-fulfillment', name: 'Fulfillment Rate', description: 'Order fulfillment success rate', type: 'KPI', category: 'supply', mockValue: '97.8%', mockSubtext: 'Fulfillment rate', mockTrend: 0.3 },
  { id: 'w-supplier-perf', name: 'Supplier Performance', description: 'Supplier delivery metrics', type: 'TABLE', category: 'supply' },
  { id: 'w-stock-alerts', name: 'Stock Alerts', description: 'Low stock and reorder notifications', type: 'TABLE', category: 'supply' },
  // ── Supply tab ───────────────────────────────────────────
  { id: 'w-top-destinations', name: 'Top Destinations', description: 'Spend (GMV)', type: 'CHART', category: 'supply' },
  { id: 'w-top-suppliers', name: 'Top Suppliers', description: 'Spend (GMV)', type: 'CHART', category: 'supply' },
  { id: 'w-category-mix-orders', name: 'Category Mix by Orders', description: 'Ranked by order volume', type: 'CHART', category: 'supply' },
  { id: 'w-category-mix-spend', name: 'Category Mix by Spend', description: 'Ranked by Spend (GMV)', type: 'CHART', category: 'supply' },
  { id: 'w-origin-cities', name: 'Origin Cities', description: 'Order count by city', type: 'CHART', category: 'supply', colSpan: 12 },
  { id: 'w-supplier-rankings', name: 'Supplier Rankings', description: 'Orders, spend and share by supplier', type: 'TABLE', category: 'supply', colSpan: 12 },
  { id: 'w-supply-chain', name: 'Supply Chain Overview', description: 'End-to-end supply chain visualization', type: 'CHART', category: 'supply' },
];

export const INITIAL_CATEGORIES: WidgetCategory[] = [
  { id: 'overview', name: 'Overview', widgets: ALL_WIDGETS.filter(w => w.category === 'overview'), isExpanded: true },
  { id: 'financial', name: 'Financial', widgets: ALL_WIDGETS.filter(w => w.category === 'financial'), isExpanded: false },
  { id: 'member-engagement', name: 'Member Engagement', widgets: ALL_WIDGETS.filter(w => w.category === 'member-engagement'), isExpanded: false },
  { id: 'program-performance', name: 'Program Performance', widgets: ALL_WIDGETS.filter(w => w.category === 'program-performance'), isExpanded: false },
  { id: 'supply', name: 'Supply', widgets: ALL_WIDGETS.filter(w => w.category === 'supply'), isExpanded: false },
];

// ── System Dashboards ───────────────────────────────────────

export const SYSTEM_DASHBOARDS: Dashboard[] = [
  { id: 'sys-overview', name: 'Overview', description: 'High-level business overview', isSystem: true, widgets: ['w-eligible-members', 'w-active-members', 'w-engagement-rate', 'w-gmv', 'w-total-orders', 'w-entitlement-util', 'w-activity-summary', 'w-order-breakdown', 'w-program-reach', 'w-user-activity', 'w-channel-distribution', 'w-orders-by-category'], createdAt: '2025-01-01', updatedAt: '2025-03-01', isDirty: false, hidden: true },
  { id: 'sys-financial', name: 'Financial', description: 'Financial metrics and reports', isSystem: true, widgets: ['w-transaction-revenue', 'w-gmv', 'w-revenue-mix', 'w-conversion-rate-fin', 'w-transaction-revenue-trend'], layout: { 'w-transaction-revenue': 3, 'w-gmv': 3, 'w-revenue-mix': 3, 'w-conversion-rate-fin': 3 }, createdAt: '2025-01-01', updatedAt: '2025-03-01', isDirty: false },
  { id: 'sys-engagement', name: 'User Engagement', description: 'User engagement analytics', isSystem: true, widgets: ['w-mau', 'w-dau-engagement', 'w-mac-orders', 'w-total-requests', 'w-request-rate', 'w-repeat-users', 'w-entitlement-util', 'w-user-segments', 'w-engagement-funnel', 'w-dau-trend', 'w-benefit-usage'], createdAt: '2025-01-01', updatedAt: '2025-03-01', isDirty: false },
  { id: 'sys-program', name: 'Program Performance', description: 'Loyalty program metrics', isSystem: true, widgets: ['w-order-confirmation', 'w-automation-rate', 'w-response-time', 'w-channel-comparison', 'w-sla-by-channel', 'w-channel-performance'], createdAt: '2025-01-01', updatedAt: '2025-03-01', isDirty: false },
  { id: 'sys-supply', name: 'Supply', description: 'Supply chain overview', isSystem: true, widgets: ['w-top-destinations', 'w-top-suppliers', 'w-category-mix-orders', 'w-category-mix-spend', 'w-origin-cities', 'w-supplier-rankings'], createdAt: '2025-01-01', updatedAt: '2025-03-01', isDirty: false },
];

// A fresh account has no dashboards of its own — Dashboards opens on its empty
// state until one is built. Custom dashboards are listed in creation order.
export const SAVED_DASHBOARDS: Dashboard[] = [];

export const DATE_RANGES: DateRange[] = [
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'Last 90 Days', value: '90d' },
  { label: 'Custom Range', value: 'custom' },
];

export const DEFAULT_DATE_RANGE: DateRange = { label: 'Last 30 Days', value: '30d' };

// ── Table Mock Data ─────────────────────────────────────────

export const MONTHLY_ACTIVITY_DATA = [
  { month: '2025-02', newUsers: 1240, activeUsers: 8120, totalUsers: 12360, totalOrders: 420, entitlement: 1100, purchased: 780, value: '£180k', utilization: '70.9%', conversionRate: '18.2%' },
  { month: '2025-03', newUsers: 1310, activeUsers: 8430, totalUsers: 12740, totalOrders: 450, entitlement: 1150, purchased: 820, value: '£195k', utilization: '71.3%', conversionRate: '19.1%' },
  { month: '2025-04', newUsers: 1280, activeUsers: 8710, totalUsers: 13000, totalOrders: 480, entitlement: 1200, purchased: 860, value: '£210k', utilization: '71.7%', conversionRate: '19.5%' },
  { month: '2025-05', newUsers: 1350, activeUsers: 8980, totalUsers: 13330, totalOrders: 500, entitlement: 1250, purchased: 900, value: '£225k', utilization: '72.0%', conversionRate: '20.1%' },
  { month: '2025-06', newUsers: 1410, activeUsers: 9240, totalUsers: 13650, totalOrders: 520, entitlement: 1300, purchased: 940, value: '£240k', utilization: '72.3%', conversionRate: '20.6%' },
  { month: '2025-07', newUsers: 1480, activeUsers: 9500, totalUsers: 13980, totalOrders: 540, entitlement: 1350, purchased: 980, value: '£255k', utilization: '72.6%', conversionRate: '21.1%' },
];

// ── Template Definitions ────────────────────────────────────

export interface DashboardTemplate {
  id: string;
  name: string;
  description: string;
  color: string;
  bgColor: string;
  widgetIds: string[];
}

export const DASHBOARD_TEMPLATES: DashboardTemplate[] = [
  {
    id: 'tmpl-executive',
    name: 'Executive Overview',
    description: 'High-level KPIs and trends',
    color: '#008236',
    bgColor: '#f0fdf4',
    widgetIds: ['w-eligible-members', 'w-active-members', 'w-engagement-rate', 'w-gmv', 'w-total-orders', 'w-entitlement-util', 'w-satisfaction'],
  },
  {
    id: 'tmpl-growth',
    name: 'Growth Tracking',
    description: 'User acquisition and retention',
    color: '#8200DB',
    bgColor: '#faf5ff',
    widgetIds: ['w-active-members', 'w-dau', 'w-retention', 'w-churn', 'w-engagement-funnel'],
  },
];

// ── Projects & Channels ─────────────────────────────────────

export interface Project {
  id: string;
  name: string;
}

export interface Channel {
  id: string;
  name: string;
  isDefault?: boolean;
  /** Channel type, which picks the icon shown next to it. */
  type?: 'app' | 'web' | 'api' | 'chat';
}

export const PROJECTS: Project[] = [
  { id: 'prj-visa', name: 'Visa Infinite' },
  { id: 'prj-investec', name: 'Investec Private' },
  { id: 'prj-premier', name: 'DP Premier' },
  { id: 'prj-diners', name: 'Diners Club International' },
  { id: 'prj-mastercard', name: 'Mastercard World Elite' },
];

// The default channel leads the list.
export const CHANNELS: Channel[] = [
  { id: 'ch-web', name: 'Web portal', isDefault: true, type: 'web' },
  { id: 'ch-mobile', name: 'Mobile app', type: 'app' },
  { id: 'ch-partner', name: 'Partner API', type: 'api' },
  { id: 'ch-eleva', name: 'Eleva Beyond', type: 'chat' },
];

export interface Language {
  id: string;
  name: string;
  code: string;
}

export const LANGUAGES: Language[] = [
  { id: 'en', name: 'English', code: 'EN' },
  { id: 'es', name: 'Español', code: 'ES' },
  { id: 'pt-BR', name: 'Português (Brasil)', code: 'PT' },
  { id: 'zh', name: '中文', code: '中' },
];
