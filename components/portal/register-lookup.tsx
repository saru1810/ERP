"use client";

import { useActionState } from "react";
import { Loader2, Search } from "lucide-react";
import { lookupStudentAction } from "@/actions/student";
import { Field, inputClass } from "@/components/portal/field";
import { label } from "@/lib/labels";
import { primaryButtonClass } from "@/lib/utils";
import type { LookupState } from "@/types";

const initialState: LookupState = {};

export function RegisterLookup() {
  const [state, formAction, pending] = useActionState(lookupStudentAction, initialState);

  return (
    <form action={formAction} className="max-w-xl space-y-4">
      <Field
        label={label("registerNo")}
        htmlFor="registerNo"
        required
        error={state.error}
        hint="12 digits: college code (4) + year of joining (2) + department code (3) + roll number (3). Example: 421322104001"
      >
        <input
          id="registerNo"
          name="registerNo"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          required
          maxLength={12}
          pattern="\d{12}"
          placeholder="421322104001"
          defaultValue={state.registerNo}
          aria-invalid={!!state.error}
          aria-describedby={state.error ? "registerNo-error" : undefined}
          className={inputClass}
        />
      </Field>

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Search className="size-4" aria-hidden />}
        {pending ? "Searching..." : "Search"}
      </button>
    </form>
  );
}
