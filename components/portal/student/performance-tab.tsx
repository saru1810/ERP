"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Loader2, Plus, Trash2 } from "lucide-react";
import { saveSemesterAction } from "@/actions/performance";
import { Field, inputClass } from "@/components/portal/field";
import { FormMessage } from "@/components/portal/form-message";
import { StatusPill } from "@/components/portal/status-pill";
import { GRADES, semesterArrears, semesterResult, type Grade } from "@/lib/grades";
import { label } from "@/lib/labels";
import { cn, outlineButtonClass, successButtonClass } from "@/lib/utils";
import { semesterSchema, type SemesterInput } from "@/lib/validators/performance";

export type SemesterInitial = {
  gpa?: number;
  cgpa?: number;
  subjects: { code: string; name: string; monthYear: string; grade: Grade }[];
};

const decimalOpt = {
  setValueAs: (v: unknown) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
};

function SemesterForm({
  registerNo,
  semester,
  initial,
}: {
  registerNo: string;
  semester: number;
  initial?: SemesterInitial;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [formOk, setFormOk] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SemesterInput>({
    resolver: zodResolver(semesterSchema),
    defaultValues: { semester, gpa: initial?.gpa, cgpa: initial?.cgpa, subjects: initial?.subjects ?? [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "subjects" });
  const subjects = useWatch({ control, name: "subjects" });

  const arrears = semesterArrears(subjects ?? []);
  const result = semesterResult(arrears);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setFormOk(null);
    const response = await saveSemesterAction(registerNo, { ...values, semester });
    if (response.fieldErrors) {
      for (const [name, message] of Object.entries(response.fieldErrors)) setError(name as keyof SemesterInput, { message });
    }
    if (response.error) setFormError(response.error);
    if (response.success) {
      setFormOk(response.success);
      router.refresh();
    }
  });

  const listError = errors.subjects as unknown as { message?: string; root?: { message?: string } } | undefined;
  const listMessage = listError?.root?.message ?? listError?.message;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormMessage error={formError} success={formOk} />

      <div className="hidden gap-2 text-xs font-semibold text-slate-600 sm:grid sm:grid-cols-[110px_1fr_150px_110px_40px]">
        <span>{label("subjectCode")}</span>
        <span>{label("subjectName")}</span>
        <span>{label("monthYear")}</span>
        <span>{label("grade")}</span>
        <span />
      </div>

      {fields.length === 0 && <p className="text-sm text-slate-500">No subjects yet. Add the first one.</p>}

      {fields.map((field, i) => {
        const rowErr = errors.subjects?.[i];
        const message =
          rowErr?.code?.message ?? rowErr?.name?.message ?? rowErr?.monthYear?.message ?? rowErr?.grade?.message;
        return (
          <div key={field.id}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-[110px_1fr_150px_110px_40px]">
              <input
                aria-label={`${label("subjectCode")} ${i + 1}`}
                placeholder="Code"
                className={inputClass}
                {...register(`subjects.${i}.code`)}
              />
              <input
                aria-label={`${label("subjectName")} ${i + 1}`}
                placeholder="Subject name"
                className={cn(inputClass, "col-span-2 sm:col-span-1")}
                {...register(`subjects.${i}.name`)}
              />
              <input
                aria-label={`${label("monthYear")} ${i + 1}`}
                type="month"
                className={inputClass}
                {...register(`subjects.${i}.monthYear`)}
              />
              <select aria-label={`${label("grade")} ${i + 1}`} className={inputClass} {...register(`subjects.${i}.grade`)}>
                <option value="">Grade</option>
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove subject ${i + 1}`}
                className="inline-flex h-[42px] items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-red-50 hover:text-crimson"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            {message && (
              <p role="alert" className="mt-1 text-xs text-crimson">
                {message}
              </p>
            )}
          </div>
        );
      })}

      {listMessage && (
        <p role="alert" className="text-xs text-crimson">
          {listMessage}
        </p>
      )}

      <button
        type="button"
        onClick={() => append({ code: "", name: "", monthYear: "", grade: "" as Grade })}
        className={outlineButtonClass}
      >
        <Plus className="size-4" aria-hidden /> Add subject
      </button>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label={label("gpa")} htmlFor={`gpa-${semester}`} optional error={errors.gpa?.message}>
          <input
            id={`gpa-${semester}`}
            type="number"
            step="0.01"
            min={0}
            max={10}
            className={inputClass}
            {...register("gpa", decimalOpt)}
          />
        </Field>
        <Field label={label("cgpa")} htmlFor={`cgpa-${semester}`} optional error={errors.cgpa?.message}>
          <input
            id={`cgpa-${semester}`}
            type="number"
            step="0.01"
            min={0}
            max={10}
            className={inputClass}
            {...register("cgpa", decimalOpt)}
          />
        </Field>
        <div className="space-y-1">
          <span className="block text-sm font-medium text-slate-800">{label("arrears")}</span>
          <div className="flex h-[42px] items-center">
            <span className="text-lg font-bold text-navy">{arrears}</span>
          </div>
        </div>
        <div className="space-y-1">
          <span className="block text-sm font-medium text-slate-800">{label("resultStatus")}</span>
          <div className="flex h-[42px] items-center">
            {fields.length === 0 ? (
              <StatusPill tone="grey">No subjects</StatusPill>
            ) : (
              <StatusPill tone={result === "Pass" ? "green" : "red"}>{result}</StatusPill>
            )}
          </div>
        </div>
      </div>

      <button type="submit" disabled={isSubmitting} className={successButtonClass}>
        {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {isSubmitting ? "Saving..." : `Save semester ${semester}`}
      </button>
    </form>
  );
}

export function PerformanceTab({
  registerNo,
  results,
}: {
  registerNo: string;
  results: Record<number, SemesterInitial>;
}) {
  const [open, setOpen] = useState<number | null>(1); // one semester open at a time

  return (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
        const saved = results[sem];
        const isOpen = open === sem;
        const arrears = saved ? semesterArrears(saved.subjects) : 0;
        return (
          <div key={sem} className="overflow-hidden rounded-xl border border-slate-200">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`sem-panel-${sem}`}
                onClick={() => setOpen(isOpen ? null : sem)}
                className="flex w-full items-center justify-between gap-3 bg-slate-50 px-4 py-3 text-left text-sm font-semibold text-navy hover:bg-slate-100"
              >
                <span>Semester {sem}</span>
                <span className="flex items-center gap-3">
                  {saved ? (
                    <>
                      <span className="text-xs font-normal text-slate-600">
                        {saved.subjects.length} subjects
                        {saved.gpa !== undefined ? ` · GPA ${saved.gpa.toFixed(2)}` : ""}
                      </span>
                      <StatusPill tone={arrears === 0 ? "green" : "red"}>
                        {arrears === 0 ? "Pass" : `${arrears} arrear${arrears > 1 ? "s" : ""}`}
                      </StatusPill>
                    </>
                  ) : (
                    <StatusPill tone="grey">Not entered</StatusPill>
                  )}
                  <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} aria-hidden />
                </span>
              </button>
            </h3>
            {isOpen && (
              <div id={`sem-panel-${sem}`} className="p-4">
                <SemesterForm key={sem} registerNo={registerNo} semester={sem} initial={saved} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}