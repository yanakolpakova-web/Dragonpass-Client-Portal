import { useState, useEffect, useRef } from 'react';
import { AppProvider, useApp, firstListedDashboardId } from './store';
import { SYSTEM_DASHBOARDS } from './data';
import { EnvironmentProvider } from './contexts/EnvironmentContext';
import { PaidProvider, usePaid } from './contexts/PaidContext';
import { AppTrialBanner } from './components/paid/AppTrialBanner';
import { PaywallModal } from './components/paid/PaywallModal';
import { ScopeProvider } from './contexts/ScopeContext';
import { TopBar } from './components/TopBar';
import { IconNav } from './components/IconNav';
import { TestModeBanner } from './components/shared/TestModeBanner';
import { Toasts } from './components/shared/Toasts';
import { Sidebar } from './components/Sidebar';
import { WidgetLibrary } from './components/WidgetLibrary';
import { DashboardToolbar } from './components/DashboardToolbar';
import { DashboardCanvas } from './components/DashboardCanvas';
import { UnsavedChangesDialog, DeleteConfirmDialog } from './components/UnsavedChangesDialog';
import { Toast } from './components/Toast';
import { DocsLayout } from './components/docs/DocsLayout';
import { OrderManagementPage } from './components/orders/OrderManagementPage';
import { SettingsPage } from './components/settings/SettingsPage';
import { EntitlementsPage } from './components/entitlements/EntitlementsPage';
import { BenefitActivationPage } from './components/activation/BenefitActivationPage';
import { AnalyticsPage } from './components/analytics/AnalyticsPage';
import { GettingStartedCard } from './components/dashboard/GettingStartedCard';
import { TestModeBadge } from './components/shared/TestModeBadge';
import { PageShell } from './components/shared/PageShell';
import { PageHeader } from './components/shared/PageHeader';
import { Tabs, TabsList, TabsTrigger } from './components/ui/tabs';
import { EmptyState } from './components/shared/EmptyState';
import { BookOpen, Users, Plus } from 'lucide-react';
import { DashboardActions } from './components/analytics/DashboardActions';
import { SharedSnapshotPage } from './components/share/SharedSnapshotPage';
import { ExportsProvider } from './contexts/ExportsContext';
import { ExportFlow } from './components/exports/ExportFlow';
import { parseShareHash } from './components/share/sharedLink';
import { AnalyticsSkeleton, DashboardSkeleton } from './components/shared/Skeleton';

function DashboardBuilder({ activeView, onNavigate }: { activeView: string; onNavigate: (id: string) => void }) {
  const { state, dispatch } = useApp();
  const [loading, setLoading] = useState(true);
  const building = state.sidebarView === 'widget-library';

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  // Arriving as `analytics:new` — the + on the Analytics tab strip — starts a
  // dashboard straight away. Otherwise open the first one in the list, not
  // whichever was open when the page was last left.
  useEffect(() => {
    const [, intent, id] = activeView.split(':');
    if (intent === 'new') {
      dispatch({ type: 'CREATE_DASHBOARD' });
      return;
    }
    // `analytics:edit:<id>` — the Edit dashboard button on an Analytics tab.
    if (intent === 'edit' && id) {
      dispatch({ type: 'SET_ACTIVE_DASHBOARD', payload: id });
      dispatch({ type: 'ENTER_EDIT_MODE' });
      return;
    }
    const first = firstListedDashboardId(state.dashboards);
    if (first) dispatch({ type: 'SET_ACTIVE_DASHBOARD', payload: first });
    dispatch({ type: 'EXIT_EDIT_MODE' });
  }, []);

  // The builder's own range selector belongs to the dashboard open in it, not
  // to whichever Analytics tab was last filtered.
  useEffect(() => {
    dispatch({ type: 'SET_FILTER_SCOPE', payload: state.activeDashboardId });
  }, [state.activeDashboardId]);

  // Closing the builder — saved, discarded or just closed — goes back to
  // Analytics. The Dashboards module is hidden, so there is nothing to land on
  // here. A save gets there first with the new dashboard's id.
  const wasEditing = useRef(false);
  useEffect(() => {
    if (state.isEditMode) {
      wasEditing.current = true;
      return;
    }
    if (wasEditing.current) {
      wasEditing.current = false;
      // Back to the tab that was being edited. A discarded new dashboard has no
      // tab to return to, so that case lands on the first one instead.
      const id = state.activeDashboardId;
      const hasTab = id && state.dashboards.some(d => d.id === id && !d.isDirty);
      onNavigate(hasTab ? `dashboard:${id}` : 'dashboard');
    }
  }, [state.isEditMode]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f9fafb]">
      <TopBar />
      <TestModeBanner />
      {/* Tenant scope, so it spans the window under the top bar rather than
          sitting inside a page header. It shares this slot with the test-mode
          strip; on a test-mode trial the two stack. */}
      <AppTrialBanner />

      <div className="flex flex-1 overflow-hidden">
        {/* The builder is its own screen: the widget library takes the left, the
            dashboard the right, and the nav rail steps out of the way. */}
        {!building && <IconNav activeView={activeView} onNavigate={onNavigate} />}

        <div className="flex flex-1 overflow-hidden">
          {!loading && !building && <Sidebar />}
          {!loading && building && <WidgetLibrary />}

          <div className="flex-1 flex flex-col overflow-hidden">
            {loading ? (
              <AnalyticsSkeleton />
            ) : (
              <div className="flex flex-col flex-1 overflow-auto w-full">
                <DashboardToolbar onSaved={id => onNavigate(`dashboard:${id}`)} />
                <DashboardCanvas />
              </div>
            )}
          </div>
        </div>
      </div>

      <UnsavedChangesDialog />
      <DeleteConfirmDialog />
      <Toast />

    </div>
  );
}

// The system dashboards, as tabs on Analytics. They are permanent and read-only
// here — the date range is the only control. Custom dashboards join them after
// the divider once they are saved.
const HOME_TABS = ['sys-overview', 'sys-engagement', 'sys-program', 'sys-financial', 'sys-supply'];

const TAB_TRIGGER =
  "flex-none rounded-none border-0 border-b-2 border-b-transparent data-[state=active]:border-b-[#0a2333] data-[state=active]:bg-transparent data-[state=active]:shadow-none focus-visible:ring-0 focus-visible:outline-none px-4 py-2.5 font-['Cabin',sans-serif] text-[13px] text-[#6a7282] hover:text-[#0a2333] data-[state=active]:text-[#0a2333] data-[state=active]:font-semibold";

function HomePage({ activeView, onNavigate }: { activeView: string; onNavigate: (id: string) => void }) {
  const { state, dispatch } = useApp();
  const [loading, setLoading] = useState(true);
  const tabStripRef = useRef<HTMLDivElement>(null);

  const systemTabs = HOME_TABS
    .map(id => SYSTEM_DASHBOARDS.find(d => d.id === id))
    .filter(Boolean) as typeof SYSTEM_DASHBOARDS;
  // A dashboard still being built is dirty and has no tab yet; saving clears
  // the flag, and discarding drops it from the list entirely.
  const customTabs = state.dashboards.filter(d => !d.isSystem && !d.isDirty);
  const tabs = [...systemTabs, ...customTabs];

  // Saving in the builder returns here as `dashboard:<id>`, so the dashboard
  // that was just saved is the tab on screen.
  const requestedTab = activeView.split(':')[1];
  const [activeTab, setActiveTab] = useState(requestedTab || HOME_TABS[0]);
  useEffect(() => {
    if (requestedTab) setActiveTab(requestedTab);
  }, [requestedTab]);

  // Deleting the open dashboard takes its tab with it, so fall back to the
  // first system one rather than leaving no tab marked active.
  const tabIds = tabs.map(d => d.id).join(',');
  useEffect(() => {
    if (!tabs.some(d => d.id === activeTab)) setActiveTab(HOME_TABS[0]);
  }, [tabIds, activeTab]);

  const current = tabs.find(d => d.id === activeTab) ?? tabs[0];
  const widgets = current?.widgets ?? [];

  const handleNewDashboard = () => onNavigate('analytics:new');

  // The date range belongs to the tab it was set on, so switching tabs brings
  // back that dashboard's own range instead of carrying this one over.
  useEffect(() => {
    dispatch({ type: 'SET_FILTER_SCOPE', payload: activeTab });
  }, [activeTab]);

  // A tab arrived at from elsewhere — a dashboard just saved, the builder
  // closing — can be scrolled out of the strip, so bring it back into view.
  // The ref is on the wrapper, not the list: `scrollIntoView` scrolls the
  // nearest scrollable ancestor, which is the strip either way.
  useEffect(() => {
    tabStripRef.current
      ?.querySelector('[role="tab"][data-state="active"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeTab]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <PageShell activeView={activeView} onNavigate={onNavigate}>
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="flex flex-col flex-1 overflow-auto w-full">
          <PageHeader title="Analytics" description="Your personalized overview and insights">
            <TestModeBadge />
          </PageHeader>
          {/* empty:hidden — the card returns null outside test mode, and the
              wrapper's padding would otherwise still take up space. */}
          <div className="px-6 pb-4 shrink-0 empty:hidden">
            <GettingStartedCard onNavigate={onNavigate} />
          </div>
          <div className="px-6 shrink-0">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              {/* The strip scrolls once there are more dashboards than fit, and
                  the + stays pinned past its end — a new dashboard is one click
                  away however many are already there. The underline runs the
                  full width, so it reads as one row rather than two. */}
              <div ref={tabStripRef} className="flex items-stretch border-b border-[#e5e7eb]">
                <TabsList className="no-scrollbar bg-transparent h-auto rounded-none min-w-0 justify-start gap-0 p-0 overflow-x-auto -mb-px">
                  {systemTabs.map(tab => (
                    <TabsTrigger key={tab.id} value={tab.id} className={TAB_TRIGGER}>
                      {tab.name}
                    </TabsTrigger>
                  ))}
                  <span aria-hidden className="shrink-0 self-center mx-2 h-4 w-px bg-[#e5e7eb]" />
                  {customTabs.map(tab => (
                    <TabsTrigger key={tab.id} value={tab.id} className={TAB_TRIGGER}>
                      {tab.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <button
                  onClick={handleNewDashboard}
                  title="New dashboard"
                  aria-label="New dashboard"
                  className="cursor-pointer shrink-0 self-center w-9 h-9 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
                >
                  <Plus size={16} className="text-[#45556c]" />
                </button>
              </div>
            </Tabs>
          </div>
          {/* The open tab's dashboard: its name, and everything that acts on it
              — the date range included, since each tab filters on its own. */}
          {current && (
            <div className="px-6 pt-4 shrink-0 flex items-center justify-between gap-4">
              <h2 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333] truncate">
                {current.name}
              </h2>
              <DashboardActions
                dashboard={current}
                editable={!current.isSystem}
                onEdit={() => onNavigate(`analytics:edit:${current.id}`)}
              />
            </div>
          )}
          <DashboardCanvas key={activeTab} widgetIds={widgets} layout={current?.layout} />
          <DeleteConfirmDialog />
        </div>
      )}
    </PageShell>
  );
}

function MembersPlaceholderPage({ activeView, onNavigate }: { activeView: string; onNavigate: (id: string) => void }) {
  return (
    <PageShell activeView={activeView} onNavigate={onNavigate}>
      <div className="flex flex-col flex-1 overflow-auto w-full">
        <PageHeader title="Members" description="Manage your member base and engagement">
          <TestModeBadge />
        </PageHeader>
        <div className="flex-1">
          <EmptyState
            icon={<Users size={28} className="text-[#6a7282]" />}
            title="Members — Coming Soon"
            description="Member management and engagement tools will be available in a future release."
          />
        </div>
      </div>
    </PageShell>
  );
}

export function AppShell({ activeView, onNavigate }: { activeView: string; onNavigate: (id: string) => void }) {
  const view = activeView.split(':')[0];
  switch (view) {
    case 'orders':
      return <OrderManagementPage activeView={activeView} onNavigate={onNavigate} />;
    case 'analytics':
      return <DashboardBuilder activeView={activeView} onNavigate={onNavigate} />;
    case 'entitlements':
      return activeView.split(':')[1] === 'activation'
        ? <BenefitActivationPage activeView={activeView} onNavigate={onNavigate} />
        : <EntitlementsPage activeView={activeView} onNavigate={onNavigate} />;
    case 'settings':
      return <SettingsPage activeView={activeView} onNavigate={onNavigate} />;
    case 'members':
      return <MembersPlaceholderPage activeView={activeView} onNavigate={onNavigate} />;
    default:
      return <HomePage activeView={activeView} onNavigate={onNavigate} />;
  }
}

// Mounted once at the root: one paywall for every blocked click in the
// product, so it cannot drift per page.
export function PaidPaywall({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { state, paywall, closePaywall, startTrial, date, startedOn, trialEnd } = usePaid();
  if (!paywall) return null;
  return (
    <PaywallModal
      open
      onClose={closePaywall}
      entry={paywall.entry}
      phase={paywall.phase}
      state={state}
      trialStart={startedOn}
      trialEnd={trialEnd}
      endedOn={date}
      onStartTrial={startTrial}
      // The free way out of an expired modal: decision 1 made Export Management
      // free, so the files the tenant already has are still theirs to fetch.
      onOpenExports={() => {
        closePaywall();
        onNavigate('settings:exports');
      }}
    />
  );
}

export default function App() {
  const [showDocs, setShowDocs] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  // Read once: a share link is a page someone opened, not a route this app
  // navigates between.
  const [sharedLink] = useState(() => parseShareHash(window.location.hash));

  if (showDocs) {
    return <DocsLayout onBack={() => setShowDocs(false)} />;
  }

  // Deliberately outside the environment and paid providers: Test versus
  // Production and what the account may do are both the tenant's, and the
  // person holding a share link is not the tenant.
  if (sharedLink) {
    return (
      <AppProvider>
        <SharedSnapshotPage link={sharedLink} />
      </AppProvider>
    );
  }

  return (
    <EnvironmentProvider>
      <PaidProvider>
      <ExportsProvider>
      <AppProvider>
        <ScopeProvider>
        <AppShell
          activeView={activeView}
          onNavigate={setActiveView}
        />
        <button
          onClick={() => setShowDocs(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#0a2333] text-white rounded-xl px-4 py-3 shadow-lg hover:bg-[#152c3c] transition-colors cursor-pointer"
          title="View Developer Documentation"
        >
          <BookOpen size={16} />
          <span className="font-['Cabin',sans-serif] font-medium text-[13px]">Dev Docs</span>
        </button>
        <Toasts />
        <PaidPaywall onNavigate={setActiveView} />
        {/* One options modal and one tray for every export entry. */}
        <ExportFlow onOpenExports={() => setActiveView('settings:exports')} />
        </ScopeProvider>
      </AppProvider>
      </ExportsProvider>
      </PaidProvider>
    </EnvironmentProvider>
  );
}
