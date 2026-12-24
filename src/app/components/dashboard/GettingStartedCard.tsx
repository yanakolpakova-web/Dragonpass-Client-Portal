import { useState, useCallback } from 'react';
import { Rocket, X, CaretRight, CheckCircle, Circle, ArrowSquareOut } from '@phosphor-icons/react';
import { useEnvironment } from '../../contexts/EnvironmentContext';
import { ONBOARDING_STEPS } from './onboardingData';
import { Card } from '../shared/Card';
import { IconBox } from '../shared/IconBox';
import { IconButton } from '../shared/IconButton';

interface GettingStartedCardProps {
  onNavigate: (view: string) => void;
}

// Real implementation: a user who dismisses the checklist never sees it again,
// so the flag belongs in localStorage. The prototype keeps dismissal to the
// current visit instead, so the card can be reviewed and demoed repeatedly —
// nothing in the UI reopens it, and a stored flag would hide it for good.
// Set this to true when building the production version.
const PERSIST_DISMISSAL = false;

const DISMISSED_KEY = 'dp_checklist_dismissed';

function isDismissed(): boolean {
  return PERSIST_DISMISSAL && localStorage.getItem(DISMISSED_KEY) === 'true';
}

function getCompletedSteps(): string[] {
  try {
    return JSON.parse(localStorage.getItem('dp_checklist_steps') || '[]');
  } catch {
    return [];
  }
}

export function GettingStartedCard({ onNavigate }: GettingStartedCardProps) {
  const { isTestMode } = useEnvironment();
  const [dismissed, setDismissed] = useState(isDismissed);
  const [completedSteps] = useState(getCompletedSteps);

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    if (PERSIST_DISMISSAL) localStorage.setItem(DISMISSED_KEY, 'true');
  }, []);

  if (!isTestMode || dismissed) return null;

  const completedCount = ONBOARDING_STEPS.filter(s => completedSteps.includes(s.id)).length;
  const progressPct = (completedCount / ONBOARDING_STEPS.length) * 100;

  return (
    <Card className="mb-6">
      <div className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <IconBox icon={Rocket} />
          <div>
            <h2 className="font-bold text-[16px] text-[color:var(--text-primary)]">
              Getting Started with Dragonpass API
            </h2>
            <p className="text-[12px] text-[color:var(--text-tertiary)]">
              {completedCount} of {ONBOARDING_STEPS.length} complete
            </p>
          </div>
        </div>
        <IconButton icon={X} variant="text" onClick={handleDismiss} aria-label="Dismiss" className="-m-1.5" />
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-[color:var(--surface-tile)] rounded-full overflow-hidden mb-5">
        <div
          className="h-full bg-[color:var(--primary-default)] rounded-full transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Steps */}
      <div className="space-y-1">
        {ONBOARDING_STEPS.map((step, i) => {
          const isComplete = completedSteps.includes(step.id);
          const handleClick = () => {
            if (step.linkTo === 'external-docs') {
              window.open('https://docs.dragonpass.com', '_blank');
            } else {
              onNavigate(step.linkTo);
            }
          };

          return (
            <div
              key={step.id}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-[color:var(--surface-hover)] transition-colors cursor-pointer"
              onClick={handleClick}
            >
              {isComplete ? (
                <CheckCircle size={18} className="text-[color:var(--status-success-text)] mt-0.5 shrink-0" />
              ) : (
                <Circle size={18} className="text-[color:var(--icon-secondary)] mt-0.5 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] text-[color:var(--text-tertiary)]">{i + 1}.</span>
                  <span className={`text-[14px] font-medium ${isComplete ? 'text-[color:var(--text-tertiary)] line-through' : 'text-[color:var(--text-primary)]'}`}>
                    {step.title}
                  </span>
                </div>
                <p className="text-[12px] text-[color:var(--text-tertiary)] mt-0.5 ml-5">
                  {step.description}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[12px] text-[color:var(--text-primary)]">
                  {step.linkLabel}
                </span>
                {step.linkTo === 'external-docs' ? (
                  <ArrowSquareOut size={14} className="text-[color:var(--text-tertiary)]" />
                ) : (
                  <CaretRight size={14} className="text-[color:var(--text-tertiary)]" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </Card>
  );
}
