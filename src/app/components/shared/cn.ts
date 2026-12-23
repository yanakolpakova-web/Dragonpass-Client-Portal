import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge class names, last one winning per CSS property.
 *
 * It came in with shadcn but is none of it: clsx and tailwind-merge are two
 * small libraries of their own, and the merge is what lets a usage override a
 * component's own utility — `<Button className="h-9 py-0">` wins only because
 * of this. Plain concatenation would leave both utilities standing and let the
 * stylesheet's order decide.
 *
 * It belongs to Tailwind, so it goes when Tailwind does.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
