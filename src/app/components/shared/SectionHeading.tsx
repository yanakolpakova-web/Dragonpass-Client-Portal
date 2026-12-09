import type { ReactNode } from 'react';

interface SectionHeadingProps {
  children: ReactNode;
  className?: string;
}

export function SectionHeading({ children, className = '' }: SectionHeadingProps) {
  return (
    <h3 className={`font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333] mb-1 ${className}`}>
      {children}
    </h3>
  );
}
