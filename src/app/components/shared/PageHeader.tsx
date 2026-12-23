import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: ReactNode;
  /** Controls aligned to the right of the title, e.g. a date range selector. */
  actions?: ReactNode;
  borderBottom?: boolean;
  className?: string;
}

export function PageHeader({ title, description, children, actions, borderBottom = false, className = '' }: PageHeaderProps) {
  return (
    <div className={`px-6 pt-5 pb-4 shrink-0 ${borderBottom ? 'border-b border-[color:var(--border-default)]' : ''} ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3 mb-0.5">
            <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">{title}</h1>
            {children}
          </div>
          {description && (
            <p className="text-[14px] text-[color:var(--text-tertiary)] mt-0.5">{description}</p>
          )}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
