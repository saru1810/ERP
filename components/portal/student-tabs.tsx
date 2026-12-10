import Link from "next/link";
import { cn } from "@/lib/utils";

export const STUDENT_TABS = [
  { key: "basic", label: "Basic Information", adminOnly: false },
  { key: "academic", label: "Academic Information", adminOnly: false },
  { key: "performance", label: "Academic Performance", adminOnly: false },
  { key: "fees", label: "Fee Payment", adminOnly: true },
  { key: "documents", label: "Documents", adminOnly: false },
  { key: "activities", label: "Activities & Achievements", adminOnly: false },
  { key: "report", label: "Cumulative Report", adminOnly: false },
] as const;

export type TabKey = (typeof STUDENT_TABS)[number]["key"];

export function parseTab(value: string | undefined): TabKey {
  return STUDENT_TABS.find((t) => t.key === value)?.key ?? "basic";
}

export function StudentTabs({ registerNo, active, isAdmin }: { registerNo: string; active: TabKey; isAdmin: boolean }) {
  const tabs = STUDENT_TABS.filter((t) => isAdmin || !t.adminOnly);

  return (
    <nav aria-label="Student sections" className="overflow-x-auto">
      <ul className="flex min-w-max gap-1 border-b border-slate-200">
        {tabs.map((tab) => (
          <li key={tab.key}>
            <Link
              href={`/portal/students/${registerNo}?tab=${tab.key}`}
              aria-current={tab.key === active ? "page" : undefined}
              className={cn(
                "block rounded-t-lg px-4 py-2.5 text-sm font-medium",
                tab.key === active ? "bg-navy text-white" : "text-slate-700 hover:bg-slate-100",
              )}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
