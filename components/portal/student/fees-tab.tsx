"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { saveFeesAction } from "@/actions/fees";
import { Field, inputClass } from "@/components/portal/field";
import { FormMessage } from "@/components/portal/form-message";
import { StatusPill } from "@/components/portal/status-pill";
import { feeSummary } from "@/lib/fees";
import { YES_NO_OPTIONS, label } from "@/lib/labels";
import { successButtonClass } from "@/lib/utils";
import { feesSchema, type FeesInput } from "@/lib/validators/fees";

const rupeeOpt = {
  setValueAs: (v: unknown) => (v === "" || v === undefined || v === null ? 0 : Number(v)),
};
const inr = (n: number) => `\u20B9${n.toLocaleString("en-IN")}`;

export function FeesTab({ registerNo, initial }: { registerNo: string; initial?: FeesInput }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [formOk, setFormOk] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FeesInput>({
    resolver: zodResolver(feesSchema),
    defaultValues: initial ?? {
      tuition: 0,
      hostel: 0,
      breakage: 0,
      scholarship: 0,
      amountPaid: 0,
      busFee: 0,
      busRoute: "",
      boardingPoint: "",
      busPaid: "NO",
    },
  });

  const v = useWatch({ control });
  const summary = feeSummary({
    tuition: Number(v.tuition) || 0,
    bus: Number(v.busFee) || 0,
    breakage: Number(v.breakage) || 0,
    hostel: Number(v.hostel) || 0,
    scholarship: Number(v.scholarship) || 0,
    paid: Number(v.amountPaid) || 0,
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setFormOk(null);
    const result = await saveFeesAction(registerNo, values);
    if (result.fieldErrors) {
      for (const [name, message] of Object.entries(result.fieldErrors)) setError(name as keyof FeesInput, { message });
    }
    if (result.error) setFormError(result.error);
    if (result.success) {
      setFormOk(result.success);
      router.refresh();
    }
  });

  const err = (n: keyof FeesInput) => errors[n]?.message;
  const money = (n: keyof FeesInput, text: string) => (
    <Field label={text} htmlFor={n} error={err(n)}>
      <input
        id={n}
        type="number"
        min={0}
        step={1}
        inputMode="numeric"
        aria-invalid={!!errors[n]}
        className={inputClass}
        {...register(n, rupeeOpt)}
      />
    </Field>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormMessage error={formError} success={formOk} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {money("tuition", label("tuition"))}
        {money("hostel", label("hostel"))}
        {money("breakage", label("breakage"))}
        {money("scholarship", label("scholarship"))}
        {money("amountPaid", label("amountPaid"))}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-navy">Transport</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={label("busRoute")} htmlFor="busRoute" optional error={err("busRoute")}>
            <input id="busRoute" className={inputClass} {...register("busRoute")} />
          </Field>
          <Field label={label("boardingPoint")} htmlFor="boardingPoint" optional error={err("boardingPoint")}>
            <input id="boardingPoint" className={inputClass} {...register("boardingPoint")} />
          </Field>
          {money("busFee", label("busFee"))}
          <Field label={label("busPaid")} htmlFor="busPaid" error={err("busPaid")}>
            <select id="busPaid" className={inputClass} {...register("busPaid")}>
              {YES_NO_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <dl className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
        <div>
          <dt className="text-xs font-medium text-slate-600">{label("totalFee")}</dt>
          <dd className="text-xl font-bold text-navy">{inr(summary.total)}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-600">{label("balance")}</dt>
          <dd className="text-xl font-bold text-navy">{inr(summary.balance)}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-600">{label("feeStatus")}</dt>
          <dd className="pt-1">
            <StatusPill tone={summary.status === "Cleared" ? "green" : "yellow"}>{summary.status}</StatusPill>
          </dd>
        </div>
      </dl>
      <p className="text-xs text-slate-500">
        Total = Tuition + Bus + Breakage + Hostel - Scholarship. Totals are calculated, never stored.
      </p>

      <button type="submit" disabled={isSubmitting} className={successButtonClass}>
        {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {isSubmitting ? "Saving..." : "Save fee details"}
      </button>
    </form>
  );
}