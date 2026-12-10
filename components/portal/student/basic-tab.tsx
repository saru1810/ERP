"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserRound } from "lucide-react";
import { saveStudentBasicAction } from "@/actions/student";
import { Field, inputClass } from "@/components/portal/field";
import {
  BLOOD_GROUP_OPTIONS,
  COMMUNITY_OPTIONS,
  GENDER_OPTIONS,
  RELIGION_OPTIONS,
  label,
} from "@/lib/labels";
import { successButtonClass } from "@/lib/utils";
import { studentBasicSchema, type StudentBasicInput } from "@/lib/validators/student";

const textareaClass =
  "min-h-[84px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/30 aria-[invalid=true]:border-crimson";
const readOnlyClass = `${inputClass} bg-slate-50 text-slate-700`;

type Props = {
  registerNo: string;
  mode: "create" | "edit";
  departmentName: string;
  batch: string;
  initial?: Partial<StudentBasicInput>;
};

export function BasicTab({ registerNo, mode, departmentName, batch, initial }: Props) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [formOk, setFormOk] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StudentBasicInput>({
    resolver: zodResolver(studentBasicSchema),
    defaultValues: initial,
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setFormOk(null);
    const result = await saveStudentBasicAction(registerNo, values);

    if (result.fieldErrors) {
      for (const [name, message] of Object.entries(result.fieldErrors)) {
        setError(name as keyof StudentBasicInput, { message });
      }
    }
    if (result.error) setFormError(result.error);
    if (result.success) {
      setFormOk(result.success);
      router.refresh(); // a new student turns into the tabbed view
    }
  });

  const err = (name: keyof StudentBasicInput) => errors[name]?.message;
  const invalid = (name: keyof StudentBasicInput) => !!errors[name];

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_220px]">
      <div className="space-y-4">
        {formError && (
          <div role="alert" className="rounded-lg border border-crimson/30 bg-red-50 px-3 py-2 text-sm text-crimson">
            {formError}
          </div>
        )}
        {formOk && (
          <div role="status" className="rounded-lg border border-emerald-strong/30 bg-emerald-50 px-3 py-2 text-sm text-emerald-stronger">
            {formOk}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={label("registerNo")} htmlFor="registerNo-ro">
            <input id="registerNo-ro" value={registerNo} readOnly className={readOnlyClass} />
          </Field>
          <Field label={label("studentName")} htmlFor="name" required error={err("name")}>
            <input id="name" autoComplete="off" aria-invalid={invalid("name")} className={inputClass} {...register("name")} />
          </Field>

          <Field label={label("department")} htmlFor="department-ro">
            <input id="department-ro" value={departmentName} readOnly className={readOnlyClass} />
          </Field>
          <Field label={label("batch")} htmlFor="batch-ro">
            <input id="batch-ro" value={batch} readOnly className={readOnlyClass} />
          </Field>

          <Field label={label("dob")} htmlFor="dob" required error={err("dob")}>
            <input id="dob" type="date" aria-invalid={invalid("dob")} className={inputClass} {...register("dob")} />
          </Field>
          <Field label={label("gender")} htmlFor="gender" required error={err("gender")}>
            <select id="gender" aria-invalid={invalid("gender")} className={inputClass} {...register("gender")}>
              <option value="">Select</option>
              {GENDER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>

          <Field label={label("bloodGroup")} htmlFor="bloodGroup" required error={err("bloodGroup")}>
            <select id="bloodGroup" aria-invalid={invalid("bloodGroup")} className={inputClass} {...register("bloodGroup")}>
              <option value="">Select</option>
              {BLOOD_GROUP_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label={label("community")} htmlFor="community" required error={err("community")}>
            <select id="community" aria-invalid={invalid("community")} className={inputClass} {...register("community")}>
              <option value="">Select</option>
              {COMMUNITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>

          <Field label={label("fatherName")} htmlFor="fatherName" required error={err("fatherName")}>
            <input id="fatherName" autoComplete="off" aria-invalid={invalid("fatherName")} className={inputClass} {...register("fatherName")} />
          </Field>
          <Field label={label("motherName")} htmlFor="motherName" required error={err("motherName")}>
            <input id="motherName" autoComplete="off" aria-invalid={invalid("motherName")} className={inputClass} {...register("motherName")} />
          </Field>

          <Field label={label("mobileStudent")} htmlFor="mobileStudent" required error={err("mobileStudent")}>
            <input id="mobileStudent" inputMode="numeric" maxLength={10} autoComplete="off" aria-invalid={invalid("mobileStudent")} className={inputClass} {...register("mobileStudent")} />
          </Field>
          <Field label={label("mobileParent")} htmlFor="mobileParent" required error={err("mobileParent")}>
            <input id="mobileParent" inputMode="numeric" maxLength={10} autoComplete="off" aria-invalid={invalid("mobileParent")} className={inputClass} {...register("mobileParent")} />
          </Field>

          <Field label={label("email")} htmlFor="email" optional error={err("email")}>
            <input id="email" type="email" autoComplete="off" aria-invalid={invalid("email")} className={inputClass} {...register("email")} />
          </Field>
          <Field label={label("religion")} htmlFor="religion" required error={err("religion")}>
            <select id="religion" aria-invalid={invalid("religion")} className={inputClass} {...register("religion")}>
              <option value="">Select</option>
              {RELIGION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label={label("address")} htmlFor="address" required error={err("address")}>
          <textarea id="address" rows={3} aria-invalid={invalid("address")} className={textareaClass} {...register("address")} />
        </Field>

        <button type="submit" disabled={isSubmitting} className={successButtonClass}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {isSubmitting ? "Saving..." : mode === "create" ? "Create student" : "Save changes"}
        </button>
      </div>

      <aside className="order-first lg:order-none">
        <div className="flex aspect-[3/4] w-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-500 lg:w-full">
          <UserRound className="mb-2 size-10 text-slate-400" aria-hidden />
          No photograph
          <span className="mt-1 px-2">Upload comes with the Documents tab.</span>
        </div>
      </aside>
    </form>
  );
}
