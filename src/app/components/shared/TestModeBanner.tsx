import { useEnvironment } from '../../contexts/EnvironmentContext';
import { Alert } from './Alert';

// The warning alert, drawn as a strip (D184). px-6 because it is top-bar
// family: TopBar and the trial strip inset by the same 24px.
export function TestModeBanner() {
  const { isTestMode, bannerDismissed, dismissBanner } = useEnvironment();

  if (!isTestMode || bannerDismissed) return null;

  return (
    <Alert banner tone="warning" onClose={dismissBanner} className="shrink-0 z-10 px-6 py-2.5">
      You are viewing test data
    </Alert>
  );
}
