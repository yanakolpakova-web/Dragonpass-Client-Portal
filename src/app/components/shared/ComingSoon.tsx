import type { ReactNode } from 'react';

interface ComingSoonProps {
  icon: ReactNode;
  message: string;
  className?: string;
}

export function ComingSoon({ icon, message, className = '' }: ComingSoonProps) {
  return (
    <div className={`bg-[color:var(--surface-subtle)] border border-[color:var(--border-default)] border-dashed rounded-xl p-12 flex items-center justify-center ${className}`}>
      <div className="text-center">
        {icon}
        <p className="text-[14px] text-[color:var(--text-tertiary)]">{message}</p>
      </div>
    </div>
  );
}
