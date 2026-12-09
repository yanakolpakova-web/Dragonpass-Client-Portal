import { usePaid } from '../../contexts/PaidContext';
import { TrialBanner } from './TrialBanner';

// TrialBanner wired to the tenant record, for the running app.
//
// It lives in both shells — PageShell, which every page uses, and the builder's
// own shell in App.tsx — because the banner belongs to the tenant rather than
// to a view, and a tenant does not stop being on a trial because they opened
// the dashboard builder. TrialBanner returns null for free and subscribed, so
// placing it unconditionally is the whole rule.
export function AppTrialBanner() {
  const { state, daysLeft, date, bannerDismissed, dismissBanner } = usePaid();
  return (
    <TrialBanner
      state={state}
      daysLeft={daysLeft}
      date={date}
      dismissed={bannerDismissed}
      onDismiss={dismissBanner}
    />
  );
}
