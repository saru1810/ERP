import { StatusPill } from "@/components/portal/status-pill";
import { CATEGORY_OPTIONS } from "@/lib/labels";

export type ActivityRecord = {
  id: string;
  category: string;
  title: string;
  result: string;
  eventDate: string; // "" when not set
};

export function ActivitiesView({ records }: { records: ActivityRecord[] }) {
  if (records.length === 0) {
    return <p className="text-sm text-slate-500">No activities or achievements recorded.</p>;
  }

  return (
    <div className="space-y-5">
      {CATEGORY_OPTIONS.map((cat) => {
        const items = records.filter((r) => r.category === cat.value);
        if (items.length === 0) return null;
        return (
          <section key={cat.value}>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-navy">{cat.label}</h3>
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {items.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{r.title}</p>
                    <p className="text-xs text-slate-500">{r.eventDate || "No date"}</p>
                  </div>
                  {r.category !== "PROJECT" && (
                    <StatusPill tone={r.result === "WINNER" ? "green" : "grey"}>
                      {r.result === "WINNER" ? "Winner" : "Participation"}
                    </StatusPill>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}