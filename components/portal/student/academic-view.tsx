import { ReadField, ReadGrid, optionLabel } from "@/components/portal/read-field";
import { StatusPill } from "@/components/portal/status-pill";
import { yearLabel } from "@/lib/academic";
import { attendancePct, hallTicket } from "@/lib/attendance";
import { ATTENDANCE_THRESHOLD } from "@/lib/constants";
import { ADMISSION_TYPE_OPTIONS, STATUS_OPTIONS, label } from "@/lib/labels";

export type AcademicData = {
  academicYear: string;
  currentSemester: number;
  regulation: string;
  admissionType: string;
  firstGraduate: boolean;
  currentStatus: string;
  totalWorkingDays: number;
  daysPresent: number;
  school10Name: string;
  school10Pct: number;
  school12Name: string;
  school12Pct: number;
  ugCollegeName: string | null;
  ugPct: number | null;
};

type Props = {
  programme: "UG" | "PG";
  department: { name: string; degree: string; branch: string };
  batch: string;
  data: AcademicData | null;
};

export function AcademicView({ programme, department, batch, data }: Props) {
  if (!data) return <p className="text-sm text-slate-500">No academic information recorded for this student.</p>;

  const pct = attendancePct(data.totalWorkingDays, data.daysPresent);
  const eligible = hallTicket(pct) === "Eligible";

  return (
    <div className="space-y-6">
      <ReadGrid>
        <ReadField label={label("department")}>{department.name}</ReadField>
        <ReadField label={label("programme")}>{programme}</ReadField>
        <ReadField label={label("degree")}>{department.degree}</ReadField>
        <ReadField label={label("branch")}>{department.branch}</ReadField>
        <ReadField label={label("batch")}>{batch}</ReadField>
        <ReadField label={label("academicYear")}>{data.academicYear}</ReadField>
        <ReadField label={label("currentSemester")}>{data.currentSemester}</ReadField>
        <ReadField label={label("yearOfStudy")}>{yearLabel(data.currentSemester)}</ReadField>
        <ReadField label={label("regulation")}>{data.regulation}</ReadField>
        <ReadField label={label("admissionType")}>{optionLabel(ADMISSION_TYPE_OPTIONS, data.admissionType)}</ReadField>
        <ReadField label={label("firstGraduate")}>{data.firstGraduate ? "Yes" : "No"}</ReadField>
        <ReadField label={label("currentStatus")}>{optionLabel(STATUS_OPTIONS, data.currentStatus)}</ReadField>
      </ReadGrid>

      <ReadGrid className="sm:grid-cols-2 lg:grid-cols-4">
        <ReadField label={label("totalWorkingDays")}>{data.totalWorkingDays}</ReadField>
        <ReadField label={label("daysPresent")}>{data.daysPresent}</ReadField>
        <ReadField label={label("attendancePct")}>{`${pct.toFixed(2)} %`}</ReadField>
        <div className="space-y-1">
          <span className="block text-sm font-medium text-slate-600">{label("hallTicket")}</span>
          <div className="flex min-h-[42px] items-center gap-2">
            <StatusPill tone={eligible ? "green" : "red"}>{eligible ? "Eligible" : "Not Eligible"}</StatusPill>
            <span className="text-xs text-slate-500">needs {ATTENDANCE_THRESHOLD}%</span>
          </div>
        </div>
      </ReadGrid>

      <ReadGrid className="sm:grid-cols-2">
        <ReadField label={label("school10Name")}>{data.school10Name}</ReadField>
        <ReadField label={label("school10Pct")}>{`${data.school10Pct} %`}</ReadField>
        <ReadField label={label("school12Name")}>{data.school12Name}</ReadField>
        <ReadField label={label("school12Pct")}>{`${data.school12Pct} %`}</ReadField>
        {programme === "PG" && (
          <>
            <ReadField label={label("ugCollegeName")}>{data.ugCollegeName}</ReadField>
            <ReadField label={label("ugPct")}>{data.ugPct === null ? "" : `${data.ugPct} %`}</ReadField>
          </>
        )}
      </ReadGrid>
    </div>
  );
}