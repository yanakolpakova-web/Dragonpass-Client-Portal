import { createContext, useContext, type ReactNode } from 'react';

// What a usability-test participant may reach.
//
// A usability test has one subject — here, whether a commercial mark is
// noticed and understood — and every control that leads somewhere else is a
// minute of a session spent on something nobody is measuring. So the modules
// outside the test are made inert rather than hidden: the portal still looks
// like the portal, and a participant who reaches for Orders simply finds
// nothing happens, instead of forming a theory about a screen that isn't
// under test.
//
// Inert, never disabled or removed. A greyed-out rail would tell the
// participant what the study is about by elimination.
//
// Default is the product: `inTest` false and everything allowed, so nothing
// outside src/usertest/ behaves differently for this file existing.

interface TestScopeValue {
  inTest: boolean;
  /** Whether a view id may be navigated to, and a nav group opened. */
  allows: (id: string) => boolean;
}

const DEFAULT: TestScopeValue = { inTest: false, allows: () => true };

// Analytics (`dashboard`) is where the test happens. Settings opens so its two
// in-scope pages can be reached — Plan, because it is where PRO is explained,
// and Export Management, because an export the participant starts has to have
// somewhere to land.
//
// `analytics:new` and `analytics:edit:<id>` are deliberately absent: building
// and editing dashboards is a module of its own, and the + and Edit are two of
// the controls that have to stay visible but do nothing.
const ALLOWED = new Set(['settings', 'settings:plan', 'settings:exports']);

function allowsInTest(id: string) {
  return id === 'dashboard' || id.startsWith('dashboard:') || ALLOWED.has(id);
}

const TestScopeContext = createContext<TestScopeValue>(DEFAULT);

export function TestScopeProvider({ children }: { children: ReactNode }) {
  return (
    <TestScopeContext.Provider value={{ inTest: true, allows: allowsInTest }}>
      {children}
    </TestScopeContext.Provider>
  );
}

export function useTestScope() {
  return useContext(TestScopeContext);
}
