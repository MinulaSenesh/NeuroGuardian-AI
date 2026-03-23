import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard utility for merging Tailwind CSS classes with clsx and tailwind-merge.
 * This is the Single Source of Truth for class merging across NeuroGuardian AI.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
