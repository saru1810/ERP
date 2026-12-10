import { StatusPill } from "@/components/portal/status-pill";
import { semesterArrears } from "@/lib/grades";
import { label } from "@/lib/labels";

export type SemesterData = {
  semester: number;
  gpa: number | null;
  cgpa: number | null;
  subjects: { code: string; name: string; monthYear: string; grade: string }[];
};

export function PerformanceView({ semesters }: { semesters: SemesterData[] }) {
  const bySem = new Map(semesters.map((s) => [s.semester, s]));

  return (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
        const s = bySem.get(n);
        const arrears = s ? semesterArrears(s.subjects) : 0;
        return (
          <details key={n} className="group overflow-hidden rounded-xl border border-slate-200" open={n === 1 && !!s}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-slate-50 px-4 py-3 text-sm font-semibold text-navy hover:bg-slate-100">
              <span>Semester {n}</span>
              <span className="flex items-center gap-3">
                {s ? (
                  <>
                    <span className="text-xs font-normal text-slate-600">
                      {s.subjects.length} subjects
                      {s.gpa !== null ? ` · GPA ${s.gpa.toFixed(2)}` : ""}
                      {s.cgpa !== null ? ` · CGPA ${s.cgpa.toFixed(2)}` : ""}
                    </span>
                    <StatusPill tone={arrears === 0 ? "green" : "red"}>
                      {arrears === 0 ? "Pass" : `${arrears} arrear${arrears > 1 ? "s" : ""}`}
                    </StatusPill>
                  </>
                ) : (
                  <StatusPill tone="grey">Not entered</StatusPill>
                )}
              </span>
            </summary>

            {s && (
              <div className="overflow-x-auto p-4">
                {s.subjects.length === 0 ? (
                  <p className="text-sm text-slate-500">No subjects recorded.</p>
                ) : (
                  <table className="w-full min-w-[480px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <th className="py-2 pr-3">{label("subjectCode")}</th>
                        <th className="py-2 pr-3">{label("subjectName")}</th>
                        <th className="py-2 pr-3">{label("monthYear")}</th>
                        <th className="py-2">{label("grade")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.subjects.map((sub) => (
                        <tr key={sub.code} className="border-b border-slate-100 last:border-0">
                          <td className="py-2 pr-3 font-medium">{sub.code}</td>
                          <td className="py-2 pr-3">{sub.name}</td>
                          <td className="py-2 pr-3">{sub.monthYear}</td>
                          <td className="py-2 font-semibold">{sub.grade}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </details>
        );
      })}
    </div>
  );
}