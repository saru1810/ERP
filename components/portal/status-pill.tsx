import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  green: "bg-emerald-100 text-emerald-stronger",
  yellow: "bg-amber-100 text-amber-900",
  red: "bg-red-100 text-red-800",
  grey: "bg-slate-100 text-slate-700",
} as const;

export function StatusPill({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", TONES[tone])}>
      {children}
    </span>
  );
}