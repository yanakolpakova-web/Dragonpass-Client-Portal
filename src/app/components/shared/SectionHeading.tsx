import type { ReactNode } from 'react';

interface SectionHeadingProps {
  children: ReactNode;
  className?: string;
}

export function SectionHeading({ children, className = '' }: SectionHeadingProps) {
  return (
    <h3 className={`font-bold text-[16px] text-[color:var(--text-primary)] mb-1 ${className}`}>
      {children}
    </h3>
  );
}
