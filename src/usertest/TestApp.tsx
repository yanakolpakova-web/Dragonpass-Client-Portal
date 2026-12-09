import { useState } from 'react';
import { AppProvider } from '../app/store';
import { AppShell, PaidPaywall } from '../app/App';
import { EnvironmentProvider } from '../app/contexts/EnvironmentContext';
import { PaidProvider } from '../app/contexts/PaidContext';
import { ScopeProvider } from '../app/contexts/ScopeContext';
import { ExportsProvider } from '../app/contexts/ExportsContext';
import { ActionsVariantProvider } from '../app/contexts/ActionsVariantContext';
import { TestScopeProvider, useTestScope } from '../app/contexts/TestScopeContext';
import { ExportFlow } from '../app/components/exports/ExportFlow';
import { Toasts } from '../app/components/shared/Toasts';
import { readConfig } from './config';
import { IntroScreen } from './IntroScreen';
import { TEST_DASHBOARD } from './testDashboard';

// The build a usability-test participant opens.
//
// It is the product, not a copy of it: every screen below comes from
// src/app/, so a fix made for the test lands in the prototype and a fix made
// in the prototype shows up in the next session. What this file does is only
// take things away and pin things down —
//
//   · no Dev Docs button, so nobody wanders into the frame deck mid-session
//   · no share-link route, which is a page opened from outside the product
//   · the plan state fixed by the link rather than switchable on screen
//   · the variant under test fixed by the link
//   · Export Management starts empty, so the first task listed is theirs
//   · everything outside the test's scope made inert — see TestScopeContext
//
// Inside that scope the portal behaves exactly as the prototype does, which is
// the point: a click the design did not anticipate gets the product's own
// answer rather than a dead hotspot.
export default function TestApp() {
  const [cfg] = useState(readConfig);
  const [started, setStarted] = useState(!cfg.intro);
  if (!started) return <IntroScreen onStart={() => setStarted(true)} />;

  return (
    <TestScopeProvider>
      <EnvironmentProvider>
        <PaidProvider initial={cfg.plan}>
          <ActionsVariantProvider
            layout={cfg.layout}
            glyph={cfg.glyph}
            lockAfterExpiry={cfg.lockAfterExpiry}
          >
            {/* Export Management starts empty. A tenant who has never exported
                has no tasks, and the first row a participant sees should be
                the one they made. */}
            <ExportsProvider initialTasks={[]}>
              <AppProvider extraDashboards={[TEST_DASHBOARD]}>
                <ScopeProvider>
                  <ScopedShell />
                </ScopeProvider>
              </AppProvider>
            </ExportsProvider>
          </ActionsVariantProvider>
        </PaidProvider>
      </EnvironmentProvider>
    </TestScopeProvider>
  );
}

/**
 * The portal, with every route out of the test's scope refused.
 *
 * The guard sits on navigation rather than on each control, because that is
 * where the out-of-scope paths meet: the rail's Orders and Benefits, the
 * Settings pages that aren't Plan or Export Management, the + that starts a
 * dashboard and the Edit that opens one in the builder all end up calling
 * this. A refused click leaves the participant exactly where they were.
 */
function ScopedShell() {
  const { allows } = useTestScope();
  // Lands on the Analytics tabs page — view id `dashboard`, per the rename
  // still outstanding — on the Overview tab, which is where a tenant opening
  // the portal actually arrives. Partner Performance is still a tab, so the
  // four-action row can be reached; it just isn't the first screen.
  const [activeView, setActiveView] = useState('dashboard');

  const navigate = (id: string) => {
    if (!allows(id)) return;
    setActiveView(id);
  };

  return (
    <>
      <AppShell activeView={activeView} onNavigate={navigate} />
      <Toasts />
      <PaidPaywall onNavigate={navigate} />
      {/* The tray the export lands in, and its way through to Export
          Management — both in scope. */}
      <ExportFlow onOpenExports={() => navigate('settings:exports')} />
    </>
  );
}
