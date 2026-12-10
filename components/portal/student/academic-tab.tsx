"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { saveAcademicAction } from "@/actions/academic";
import { Field, inputClass } from "@/components/portal/field";
import { FormMessage } from "@/components/portal/form-message";
import { StatusPill } from "@/components/portal/status-pill";
import { yearLabel } from "@/lib/academic";
import { attendancePct, hallTicket } from "@/lib/attendance";
import { ATTENDANCE_THRESHOLD, DEFAULT_ACADEMIC_YEAR, DEFAULT_REGULATION } from "@/lib/constants";
import { ADMISSION_TYPE_OPTIONS, STATUS_OPTIONS, YES_NO_OPTIONS, label } from "@/lib/labels";
import { successButtonClass } from "@/lib/utils";
import { makeAcademicSchema, type AcademicInput } from "@/lib/validators/academic";

const readOnlyClass = `${inputClass} bg-slate-50 text-slate-700`;
const numberOpt = {
  setValueAs: (v: unknown) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
};

type Props = {
  registerNo: string;
  programme: "UG" | "PG";
  department: { name: string; degree: string; branch: string };
  batch: string;
  initial?: Partial<AcademicInput>;
};

export function AcademicTab({ registerNo, programme, department, batch, initial }: Props) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [formOk, setFormOk] = useState<string | null>(null);
  const schema = useMemo(() => makeAcademicSchema(programme), [programme]);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AcademicInput>({
    resolver: zodResolver(schema),
    defaultValues: { academicYear: DEFAULT_ACADEMIC_YEAR, regulation: DEFAULT_REGULATION, ...initial },
  });

  const total = Number(watch("totalWorkingDays")) || 0;
  const present = Number(watch("daysPresent")) || 0;
  const semester = Number(watch("currentSemester")) || 0;
  const pct = attendancePct(total, present);
  const eligible = hallTicket(pct) === "Eligible";

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setFormOk(null);
    const result = await saveAcademicAction(registerNo, values);
    if (result.fieldErrors) {
      for (const [name, message] of Object.entries(result.fieldErrors)) setError(name as keyof AcademicInput, { message });
    }
    if (result.error) setFormError(result.error);
    if (result.success) {
      setFormOk(result.success);
      router.refresh();
    }
  });

  const err = (n: keyof AcademicInput) => errors[n]?.message;
  const bad = (n: keyof AcademicInput) => !!errors[n];

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormMessage error={formError} success={formOk} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label={label("department")} htmlFor="dept-ro">
          <input id="dept-ro" readOnly value={department.name} className={readOnlyClass} />
        </Field>
        <Field label={label("programme")} htmlFor="prog-ro">
          <input id="prog-ro" readOnly value={programme} className={readOnlyClass} />
        </Field>
        <Field label={label("degree")} htmlFor="degree-ro">
          <input id="degree-ro" readOnly value={department.degree} className={readOnlyClass} />
        </Field>
        <Field label={label("branch")} htmlFor="branch-ro">
          <input id="branch-ro" readOnly value={department.branch} className={readOnlyClass} />
        </Field>
        <Field label={label("batch")} htmlFor="batch-ro2">
          <input id="batch-ro2" readOnly value={batch} className={readOnlyClass} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label={label("academicYear")} htmlFor="academicYear" required error={err("academicYear")}>
          <input id="academicYear" aria-invalid={bad("academicYear")} className={inputClass} {...register("academicYear")} />
        </Field>
        <Field label={label("currentSemester")} htmlFor="currentSemester" required error={err("currentSemester")}>
          <select
            id="currentSemester"
            aria-invalid={bad("currentSemester")}
            className={inputClass}
            {...register("currentSemester", numberOpt)}
          >
            <option value="">Select</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </Field>
        <Field label={label("yearOfStudy")} htmlFor="year-ro" hint="Worked out from the semester">
          <input id="year-ro" readOnly value={semester ? yearLabel(semester) : "-"} className={readOnlyClass} />
        </Field>
        <Field label={label("regulation")} htmlFor="regulation" required error={err("regulation")}>
          <input id="regulation" aria-invalid={bad("regulation")} className={inputClass} {...register("regulation")} />
        </Field>
        <Field label={label("admissionType")} htmlFor="admissionType" required error={err("admissionType")}>
          <select id="admissionType" aria-invalid={bad("admissionType")} className={inputClass} {...register("admissionType")}>
            <option value="">Select</option>
            {ADMISSION_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label={label("firstGraduate")} htmlFor="firstGraduate" required error={err("firstGraduate")}>
          <select id="firstGraduate" aria-invalid={bad("firstGraduate")} className={inputClass} {...register("firstGraduate")}>
            <option value="">Select</option>
            {YES_NO_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label={label("currentStatus")} htmlFor="currentStatus" required error={err("currentStatus")}>
          <select id="currentStatus" aria-invalid={bad("currentStatus")} className={inputClass} {...register("currentStatus")}>
            <option value="">Select</option>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label={label("totalWorkingDays")} htmlFor="totalWorkingDays" required error={err("totalWorkingDays")}>
          <input
            id="totalWorkingDays"
            type="number"
            min={0}
            inputMode="numeric"
            aria-invalid={bad("totalWorkingDays")}
            className={inputClass}
            {...register("totalWorkingDays", numberOpt)}
          />
        </Field>
        <Field label={label("daysPresent")} htmlFor="daysPresent" required error={err("daysPresent")}>
          <input
            id="daysPresent"
            type="number"
            min={0}
            inputMode="numeric"
            aria-invalid={bad("daysPresent")}
            className={inputClass}
            {...register("daysPresent", numberOpt)}
          />
        </Field>
        <Field label={label("attendancePct")} htmlFor="att-ro" hint="Calculated automatically">
          <input id="att-ro" readOnly value={`${pct.toFixed(2)} %`} className={readOnlyClass} />
        </Field>
        <div className="space-y-1">
          <span className="block text-sm font-medium text-slate-800">{label("hallTicket")}</span>
          <div className="flex h-[42px] items-center gap-2">
            <StatusPill tone={eligible ? "green" : "red"}>{eligible ? "Eligible" : "Not Eligible"}</StatusPill>
            <span className="text-xs text-slate-500">needs {ATTENDANCE_THRESHOLD}%</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={label("school10Name")} htmlFor="school10Name" required error={err("school10Name")}>
          <input id="school10Name" aria-invalid={bad("school10Name")} className={inputClass} {...register("school10Name")} />
        </Field>
        <Field label={label("school10Pct")} htmlFor="school10Pct" required error={err("school10Pct")}>
          <input
            id="school10Pct"
            type="number"
            step="0.01"
            min={0}
            max={100}
            aria-invalid={bad("school10Pct")}
            className={inputClass}
            {...register("school10Pct", numberOpt)}
          />
        </Field>
        <Field label={label("school12Name")} htmlFor="school12Name" required error={err("school12Name")}>
          <input id="school12Name" aria-invalid={bad("school12Name")} className={inputClass} {...register("school12Name")} />
        </Field>
        <Field label={label("school12Pct")} htmlFor="school12Pct" required error={err("school12Pct")}>
          <input
            id="school12Pct"
            type="number"
            step="0.01"
            min={0}
            max={100}
            aria-invalid={bad("school12Pct")}
            className={inputClass}
            {...register("school12Pct", numberOpt)}
          />
        </Field>
        {programme === "PG" && (
          <>
            <Field label={label("ugCollegeName")} htmlFor="ugCollegeName" required error={err("ugCollegeName")}>
              <input id="ugCollegeName" aria-invalid={bad("ugCollegeName")} className={inputClass} {...register("ugCollegeName")} />
            </Field>
            <Field label={label("ugPct")} htmlFor="ugPct" required error={err("ugPct")}>
              <input
                id="ugPct"
                type="number"
                step="0.01"
                min={0}
                max={100}
                aria-invalid={bad("ugPct")}
                className={inputClass}
                {...register("ugPct", numberOpt)}
              />
            </Field>
          </>
        )}
      </div>

      <button type="submit" disabled={isSubmitting} className={successButtonClass}>
        {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {isSubmitting ? "Saving..." : "Save academic information"}
      </button>
    </form>
  );
}