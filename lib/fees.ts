export type FeeSummaryInput = {
  tuition: number;
  bus: number;
  breakage: number;
  hostel: number;
  scholarship: number;
  paid: number;
};

export type FeeSummary = { total: number; balance: number; status: "Cleared" | "Not cleared" };

/** Computed on demand and never stored. Whole rupees. */
export function feeSummary(i: FeeSummaryInput): FeeSummary {
  const total = Math.max(0, i.tuition + i.bus + i.breakage + i.hostel - i.scholarship);
  const balance = Math.max(0, total - i.paid);
  return { total, balance, status: balance === 0 ? "Cleared" : "Not cleared" };
}