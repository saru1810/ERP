"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { createAchievementAction, deleteAchievementAction, updateAchievementAction } from "@/actions/achievements";
import { Field, inputClass } from "@/components/portal/field";
import { FormMessage } from "@/components/portal/form-message";
import { StatusPill } from "@/components/portal/status-pill";
import { CATEGORY_OPTIONS, RESULT_OPTIONS, label } from "@/lib/labels";
import { outlineButtonClass, successButtonClass } from "@/lib/utils";
import { achievementSchema, type AchievementInput } from "@/lib/validators/achievement";

export type ActivityRecord = {
  id: string;
  category: AchievementInput["category"];
  title: string;
  result: "PARTICIPATION" | "WINNER";
  eventDate: string; // "" when not set
};

const resultOpt = { setValueAs: (v: unknown) => (v === "" ? undefined : v) };

function ActivityForm({
  registerNo,
  record,
  onDone,
}: {
  registerNo: string;
  record: ActivityRecord | null;
  onDone: () => void;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AchievementInput>({
    resolver: zodResolver(achievementSchema),
    defaultValues: record
      ? { category: record.category, title: record.title, result: record.result, eventDate: record.eventDate }
      : { eventDate: "" },
  });
  const category = useWatch({ control, name: "category" });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const response = record
      ? await updateAchievementAction(registerNo, record.id, values)
      : await createAchievementAction(registerNo, values);
    if (response.fieldErrors) {
      for (const [name, message] of Object.entries(response.fieldErrors)) setError(name as keyof AchievementInput, { message });
    }
    if (response.error) setFormError(response.error);
    if (response.success) {
      router.refresh();
      onDone();
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <FormMessage error={formError} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={label("category")} htmlFor="category" required error={errors.category?.message}>
          <select id="category" className={inputClass} {...register("category")}>
            <option value="">Select</option>
            {CATEGORY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label={label("title")} htmlFor="title" required error={errors.title?.message}>
          <input id="title" autoComplete="off" className={inputClass} {...register("title")} />
        </Field>
        {category !== "PROJECT" && (
          <Field label={label("result")} htmlFor="result" required error={errors.result?.message}>
            <select id="result" className={inputClass} {...register("result", resultOpt)}>
              <option value="">Select</option>
              {RESULT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label={label("eventDate")} htmlFor="eventDate" optional error={errors.eventDate?.message}>
          <input id="eventDate" type="date" className={inputClass} {...register("eventDate")} />
        </Field>
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={isSubmitting} className={successButtonClass}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {record ? "Update record" : "Add record"}
        </button>
        <button type="button" onClick={onDone} className={outlineButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function ActivitiesTab({ registerNo, records }: { registerNo: string; records: ActivityRecord[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<"new" | ActivityRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function remove(record: ActivityRecord) {
    if (!window.confirm(`Delete "${record.title}"?`)) return;
    setError(null);
    startTransition(async () => {
      const response = await deleteAchievementAction(registerNo, record.id);
      if (response.error) setError(response.error);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <FormMessage error={error} />

      {editing ? (
        <ActivityForm
          key={editing === "new" ? "new" : editing.id}
          registerNo={registerNo}
          record={editing === "new" ? null : editing}
          onDone={() => setEditing(null)}
        />
      ) : (
        <button type="button" onClick={() => setEditing("new")} className={outlineButtonClass}>
          <Plus className="size-4" aria-hidden /> Add record
        </button>
      )}

      {records.length === 0 && <p className="text-sm text-slate-500">No activities or achievements recorded yet.</p>}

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
                  <div className="flex items-center gap-2">
                    {r.category !== "PROJECT" && (
                      <StatusPill tone={r.result === "WINNER" ? "green" : "grey"}>
                        {r.result === "WINNER" ? "Winner" : "Participation"}
                      </StatusPill>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditing(r)}
                      aria-label={`Edit ${r.title}`}
                      className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50"
                    >
                      <Pencil className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => remove(r)}
                      aria-label={`Delete ${r.title}`}
                      className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-red-50 hover:text-crimson disabled:opacity-60"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <p className="text-xs text-slate-500">Certificate upload arrives with the Documents storage step.</p>
    </div>
  );
}