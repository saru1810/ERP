import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Shared look for header nav buttons (brief section 3). */
export const navButtonClass =
  "inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50";
/** Primary: navy, h-10 (brief section 3). */
export const primaryButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60";

/** Outline: white with a slate border. */
export const outlineButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60";

/** Success: emerald-strong, h-11 (white text on plain emerald fails contrast). */
export const successButtonClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-emerald-strong px-5 text-sm font-semibold text-white hover:bg-emerald-stronger disabled:cursor-not-allowed disabled:opacity-60";
