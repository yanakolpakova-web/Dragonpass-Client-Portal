import { createContext, useContext, useState, useRef, useCallback, type ReactNode } from 'react';
import type { PaidState } from '../components/shared/paidState';
import { isEntitled as entitledFor } from '../components/shared/paidState';
import type { PaidEntry } from '../components/paid/paywallCopy';
import type { PaywallPhase } from '../components/paid/PaywallModal';

// The tenant's commercial state, for the running prototype. §7.6 — "the client
// keeps no feature list of its own" — so this is the one record, and every
// gated control reads it rather than deciding for itself.
//
// Separate from EnvironmentContext on purpose. Test and Production say whether
// the data is real; this says what the account may do. A tenant on Free is Free
// in both environments, and binding the two would make entitlement look like a
// property of the environment to anyone reading the prototype literally.

// One coherent set of dates for the prototype: a trial started today runs
// 7 December to 7 March, and the lapsed states look back at 14 November. The
// real product computes these from the start date.
const TRIAL_DAYS = 90;
const TRIAL_STARTED = '7 December';
const TRIAL_ENDS = '7 March';
const ENDED_ON = '14 November';

interface PaywallRequest {
  entry: PaidEntry;
  phase: PaywallPhase;
}

interface PaidContextValue {
  state: PaidState;
  setState: (s: PaidState) => void;
  entitled: boolean;
  daysLeft: number;
  startedOn: string;
  /** Trial end date while running; the date access lapsed once it has. */
  date: string;
  trialEnd: string;
  bannerDismissed: boolean;
  dismissBanner: () => void;
  paywall: PaywallRequest | null;
  closePaywall: () => void;
  startTrial: () => void;
  /**
   * The whole mechanism, in one call. An entitled tenant's click runs the
   * action; anyone else's opens the paywall, which remembers the action and
   * runs it the moment the trial starts (§6.3). No caller branches on state.
   */
  runPaid: (entry: PaidEntry, action: () => void) => void;
}

const PaidContext = createContext<PaidContextValue | null>(null);

export function PaidProvider({
  children,
  initial = 'free',
}: { children: ReactNode; initial?: PaidState }) {
  const [state, setStateRaw] = useState<PaidState>(initial);
  const [paywall, setPaywall] = useState<PaywallRequest | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [daysLeft, setDaysLeft] = useState(TRIAL_DAYS);

  // Held in a ref rather than in state: it is a callback waiting to be run, not
  // something the interface renders, and putting it in state would re-render
  // every consumer each time a control was clicked.
  const pending = useRef<(() => void) | null>(null);

  const entitled = entitledFor(state);

  const setState = useCallback((s: PaidState) => {
    setStateRaw(s);
    setPaywall(null);
    pending.current = null;
    // A banner dismissal belongs to the state that was running. Jumping from
    // trial to trial-expired has to bring the strip back, or the expired
    // tenant is told nothing at all.
    setBannerDismissed(false);
    if (s === 'trial') setDaysLeft(TRIAL_DAYS);
  }, []);

  const runPaid = useCallback(
    (entry: PaidEntry, action: () => void) => {
      if (entitledFor(state)) {
        action();
        return;
      }
      pending.current = action;
      setPaywall({ entry, phase: 'offer' });
    },
    [state],
  );

  const startTrial = useCallback(() => {
    setPaywall(p => (p ? { ...p, phase: 'confirming' } : p));
    // §6.4 step 2: the modal stays open with the spinner on the primary button
    // while the trial is set up. The delay is the prototype standing in for
    // that, so the confirming phase is something a reviewer can actually see.
    setTimeout(() => {
      setStateRaw('trial');
      setDaysLeft(TRIAL_DAYS);
      setBannerDismissed(false);
      setPaywall(null);
      // The action the tenant was trying to take, run now that it can be.
      const action = pending.current;
      pending.current = null;
      action?.();
    }, 900);
  }, []);

  const closePaywall = useCallback(() => {
    setPaywall(null);
    pending.current = null;
  }, []);

  return (
    <PaidContext.Provider
      value={{
        state,
        setState,
        entitled,
        daysLeft,
        startedOn: TRIAL_STARTED,
        date: state === 'trial' ? TRIAL_ENDS : ENDED_ON,
        trialEnd: TRIAL_ENDS,
        bannerDismissed,
        dismissBanner: () => setBannerDismissed(true),
        paywall,
        closePaywall,
        startTrial,
        runPaid,
      }}
    >
      {children}
    </PaidContext.Provider>
  );
}

export function usePaid() {
  const context = useContext(PaidContext);
  if (!context) {
    throw new Error('usePaid must be used within PaidProvider');
  }
  return context;
}

export { TRIAL_DAYS };
