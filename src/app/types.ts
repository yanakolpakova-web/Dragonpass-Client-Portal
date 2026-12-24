// ============================================================
// Dashboard Builder - Type Definitions
// ============================================================

export type WidgetType = 'KPI' | 'CHART' | 'TABLE';

export interface Widget {
  id: string;
  name: string;
  description: string;
  type: WidgetType;
  category: string;
  /** Mock data for rendering preview */
  mockValue?: string;
  mockSubtext?: string;
  mockTrend?: number; // percentage, positive = up, negative = down
  /** A cost, a wait or a loss: a fall is good news and reads green. */
  lowerIsBetter?: boolean;
  /** Columns the widget occupies on the 12-column canvas; defaults by type */
  colSpan?: 3 | 4 | 6 | 12;
}

export interface WidgetCategory {
  id: string;
  name: string;
  widgets: Widget[];
  isExpanded: boolean;
}

export interface Dashboard {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  widgets: string[]; // widget IDs
  createdAt: string;
  updatedAt: string;
  isDirty: boolean; // unsaved changes
  hidden?: boolean; // kept in the data but not listed in the Analytics sidebar
  /** Per-dashboard width overrides, keyed by widget id. */
  layout?: Record<string, 3 | 4 | 6 | 12>;
}

/** How the selected period is bucketed. The user picks it; the range doesn't. */
export type Grain = 'daily' | 'weekly' | 'monthly';

export interface DateRange {
  label: string;
  value: string;
  /** Custom range bounds, yyyy-mm-dd, only set when value === 'custom'. */
  from?: string;
  to?: string;
}

export type SidebarView = 'navigation' | 'widget-library';

export type DashboardState = 'empty' | 'building' | 'populated';

export interface AppState {
  // Navigation
  sidebarView: SidebarView;
  activeDashboardId: string | null;
  
  // Edit Mode
  isEditMode: boolean;
  
  // Dashboards
  dashboards: Dashboard[];
  
  // Widget Library
  widgetLibraryOpen: boolean;
  widgetCategories: WidgetCategory[];
  selectedWidgetIds: string[];
  previewWidgetId: string | null;
  /** Widget being dragged out of the library, so the canvas can size its drop placeholder. */
  draggingWidgetId: string | null;
  widgetSearchQuery: string;
  
  // Dashboard config
  dashboardSearchQuery: string;
  globalSearchQuery: string;
  /** The range the open dashboard is filtered by — what every widget reads. */
  dateRange: DateRange;
  /** Daily, weekly or monthly buckets — the user's choice, not the range's. */
  grain: Grain;
  /** Each dashboard keeps its own range and grain, so filtering one tab leaves the rest alone. */
  dateRanges: Record<string, DateRange>;
  grains: Record<string, Grain>;
  /** Which dashboard the filters above currently belong to. */
  filterScope: string | null;
  
  // UI states
  isLoading: boolean;
  isSaving: boolean;
  isExporting: boolean;
  hasUnsavedChanges: boolean;
  showDeleteConfirm: string | null; // dashboard id to delete
  showUnsavedWarning: boolean;
  pendingNavigationId: string | null;
  /** The dashboard as it was when editing started, so changes can be discarded. */
  editSnapshot: Dashboard | null;
  toastMessage: string | null;
  toastType: 'success' | 'error' | 'info';
}
