import { FileText, ArrowSquareOut } from '@phosphor-icons/react';
import { Card } from '../../shared/Card';
import { IconBox } from '../../shared/IconBox';

export function ApiDocsCard() {
  return (
    <Card>
      <div className="p-5 flex items-start justify-between">
      <div className="flex items-start gap-3">
        <IconBox icon={FileText} />
        <div>
          <h3 className="font-bold text-[16px] text-[color:var(--text-primary)]">
            API Documentation
          </h3>
          <p className="text-[14px] text-[color:var(--text-tertiary)] mt-0.5">
            Complete reference for the Dragonpass API including endpoints, authentication, and code examples.
          </p>
        </div>
      </div>
      <button
        onClick={() => window.open('https://docs.dragonpass.com', '_blank')}
        className="inline-flex items-center gap-1.5 shrink-0 font-medium text-[14px] text-[color:var(--text-primary)] hover:text-[color:var(--interactive-hover)] transition-colors"
      >
        View Documentation
        <ArrowSquareOut size={14} />
      </button>
      </div>
    </Card>
  );
}
