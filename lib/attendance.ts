import { ATTENDANCE_THRESHOLD } from "@/lib/constants";

/** present / total * 100, rounded to 2 decimals. 0 when there are no working days. */
export function attendancePct(total: number, present: number): number {
  if (!(total > 0)) return 0;
  return Math.round((present / total) * 10000) / 100;
}

export function hallTicket(pct: number, threshold: number = ATTENDANCE_THRESHOLD): "Eligible" | "Not Eligible" {
  return pct >= threshold ? "Eligible" : "Not Eligible";
}