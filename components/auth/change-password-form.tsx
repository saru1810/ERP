"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { changePasswordAction } from "@/actions/auth";
import { Field, inputClass } from "@/components/portal/field";
import { primaryButtonClass } from "@/lib/utils";
import type { FormState } from "@/types";

const initialState: FormState = {};

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, initialState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="max-w-md space-y-4">
      {state.error && (
        <div role="alert" className="rounded-lg border border-crimson/30 bg-red-50 px-3 py-2 text-sm text-crimson">
          {state.error}
        </div>
      )}
      {state.success && (
        <div role="status" className="rounded-lg border border-emerald-strong/30 bg-emerald-50 px-3 py-2 text-sm text-emerald-stronger">
          {state.success}
        </div>
      )}

      <Field label="Current password" htmlFor="currentPassword" required error={errors.currentPassword}>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          aria-invalid={!!errors.currentPassword}
          className={inputClass}
        />
      </Field>

      <Field
        label="New password"
        htmlFor="newPassword"
        required
        error={errors.newPassword}
        hint="At least 10 characters, with letters and digits."
      >
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={128}
          aria-invalid={!!errors.newPassword}
          className={inputClass}
        />
      </Field>

      <Field label="Confirm new password" htmlFor="confirmPassword" required error={errors.confirmPassword}>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          maxLength={128}
          aria-invalid={!!errors.confirmPassword}
          className={inputClass}
        />
      </Field>

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        {pending ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}
