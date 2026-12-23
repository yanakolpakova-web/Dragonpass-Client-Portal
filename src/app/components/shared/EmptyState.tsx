import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, children, className = '' }: EmptyStateProps) {
  return (
    <div className={`flex items-center justify-center py-20 ${className}`}>
      <div className="text-center max-w-[400px]">
        <div className="mx-auto w-16 h-16 rounded-full bg-[color:var(--surface-tile)] flex items-center justify-center mb-4">
          {icon}
        </div>
        <h2 className="font-bold text-[20px] text-[color:var(--text-primary)] mb-2">{title}</h2>
        <p className="text-[14px] text-[color:var(--text-tertiary)] mb-6">{description}</p>
        {children}
      </div>
    </div>
  );
}
