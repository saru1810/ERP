import type { ReactNode } from "react";
import { AcademicView, type AcademicData } from "@/components/portal/student/academic-view";
import { ActivitiesView, type ActivityRecord } from "@/components/portal/student/activities-view";
import { BasicView, type BasicData } from "@/components/portal/student/basic-view";
import { FeesView, type FeesData } from "@/components/portal/student/fees-view";
import { PerformanceView, type SemesterData } from "@/components/portal/student/performance-view";

type Props = {
  registerNo: string;
  departmentName: string;
  programme: "UG" | "PG";
  degree: string;
  branch: string;
  batch: string;
  basic: BasicData;
  academic: AcademicData | null;
  semesters: SemesterData[];
  hasPhoto?: boolean;
  /** undefined = hide the section (USER role). null = ADMIN, but no record. */
  fees: FeesData | null | undefined;
  activities: ActivityRecord[];
};

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="border-b border-slate-200 pb-1 text-sm font-bold uppercase tracking-wide text-navy">{title}</h3>
      {children}
    </section>
  );
}

export function ReportView(p: Props) {
  return (
    <div className="space-y-8">
      <Part title="1. Basic Information">
        <BasicView registerNo={p.registerNo} departmentName={p.departmentName} batch={p.batch} data={p.basic} hasPhoto={p.hasPhoto} />
      </Part>
      <Part title="2. Academic Information">
        <AcademicView
          programme={p.programme}
          department={{ name: p.departmentName, degree: p.degree, branch: p.branch }}
          batch={p.batch}
          data={p.academic}
        />
      </Part>
      <Part title="3. Academic Performance">
        <PerformanceView semesters={p.semesters} />
      </Part>
      {p.fees !== undefined && (
        <Part title="4. Fee Payment Information">
          <FeesView data={p.fees} />
        </Part>
      )}
      <Part title="5. Activities and Achievements">
        <ActivitiesView records={p.activities} />
      </Part>
    </div>
  );
}