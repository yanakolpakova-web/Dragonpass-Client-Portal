import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { CONTROL_BASE, FILLED_STATES } from './fieldStyles';
import { cn } from '../ui/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'pill-active' | 'pill-inactive' | 'text';
  children: ReactNode;
  className?: string;
}

export function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
  // justify-center, not the inline-flex default: a button at its natural width
  // looks centred either way, but one stretched by flex-1 or w-full packs its
  // label against the left padding unless told otherwise.
  const base = "font-['Cabin',sans-serif] transition-colors cursor-pointer focus:outline-none";

  const variants = {
    primary:      `${base} ${FILLED_STATES} inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg bg-[#0a2333] text-white font-semibold text-[13px] hover:bg-[#152c3c] disabled:opacity-50 disabled:cursor-not-allowed`,
    ghost:        `${base} ${CONTROL_BASE} inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-[13px] text-[#45556c]`,
    'pill-active':   `${base} ${FILLED_STATES} inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full bg-[#0a2333] text-white text-[13px] font-medium`,
    'pill-inactive': `${base} ${CONTROL_BASE} inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full text-[13px] text-[#45556c]`,
    text:         `${base} inline-flex items-center gap-1.5 text-[13px] text-[#0a2333] hover:text-[#152c3c] active:underline focus-visible:underline disabled:text-[#9ca3af] disabled:cursor-not-allowed disabled:hover:text-[#9ca3af] disabled:active:no-underline`,
  };

  return (
    <button className={cn(variants[variant], className)} {...props}>
      {children}
    </button>
  );
}
