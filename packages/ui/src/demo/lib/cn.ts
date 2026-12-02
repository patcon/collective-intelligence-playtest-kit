import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Joins class names, letting later Tailwind classes override earlier ones (shadcn's `cn`). */
export function cn(...inputs: Array<ClassValue>): string {
  return twMerge(clsx(inputs));
}
