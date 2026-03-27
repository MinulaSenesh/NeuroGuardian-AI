import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard utility for merging Tailwind CSS classes with clsx and tailwind-merge.
 * This is the Single Source of Truth for class merging across NeuroGuardian AI.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Parses a timestamp string from the backend as UTC.
 * Backend sends UTC timestamps without "Z" suffix, so browsers
 * misinterpret them as local time. This ensures correct local display.
 */
export function parseUTC(timestamp: string): Date {
  if (!timestamp) return new Date();
  const s = timestamp.trim();
  // If already has timezone info, parse directly
  if (s.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(s)) return new Date(s);
  // Otherwise append Z to treat as UTC
  return new Date(s + "Z");
}
