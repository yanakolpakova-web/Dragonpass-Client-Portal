import { ChartBar, ArrowSquareOut } from '@phosphor-icons/react';
import { Button } from '../shared/Button';

export function AnalyticsEmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center max-w-[400px]">
        <div className="mx-auto w-16 h-16 rounded-full bg-[color:var(--surface-tile)] flex items-center justify-center mb-4">
          <ChartBar size={28} className="text-[color:var(--text-tertiary)]" />
        </div>
        <h2 className="font-bold text-[20px] text-[color:var(--text-primary)] mb-2">
          Analytics will populate as data flows in
        </h2>
        <p className="text-[14px] text-[color:var(--text-tertiary)] mb-6">
          Make some test API calls to start seeing your metrics and trends here.
        </p>
        <Button
          icon={ArrowSquareOut}
          iconRight
          onClick={() => window.open('https://docs.dragonpass.com', '_blank')}
        >
          View API Documentation
        </Button>
      </div>
    </div>
  );
}
