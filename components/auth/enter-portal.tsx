"use client";

import { useActionState, useRef } from "react";
import { Loader2, LogIn, X } from "lucide-react";
import { loginAction } from "@/actions/auth";
import { Field, inputClass } from "@/components/portal/field";
import { primaryButtonClass } from "@/lib/utils";
import type { FormState } from "@/types";

const initialState: FormState = {};

export function EnterPortal() {
  // Native <dialog>: the browser handles the focus trap and the Escape key.
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={`${primaryButtonClass} px-6`}
      >
        <LogIn className="size-4" aria-hidden />
        Enter Portal
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="login-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close(); // click on the backdrop
        }}
        className="m-auto w-[min(92vw,26rem)] overflow-hidden rounded-2xl border border-slate-200 p-0 shadow-xl backdrop:bg-navy-dark/60"
      >
        <div className="flex items-center justify-between bg-navy px-6 py-3">
          <h2 id="login-title" className="text-sm font-bold uppercase tracking-wide text-white">
            Sign in
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="rounded p-1 text-white hover:bg-white/10"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <form action={formAction} className="space-y-4 p-6">
          {state.error && (
            <div
              role="alert"
              className="rounded-lg border border-crimson/30 bg-red-50 px-3 py-2 text-sm text-crimson"
            >
              {state.error}
            </div>
          )}

          <Field label="Username" htmlFor="login-username" required>
            <input
              id="login-username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={50}
              defaultValue={state.username}
              className={inputClass}
            />
          </Field>

          <Field label="Password" htmlFor="login-password" required>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
              className={inputClass}
            />
          </Field>

          <Field label="Role" htmlFor="login-role" required>
            <select id="login-role" name="role" defaultValue="USER" className={inputClass}>
              <option value="USER">User (office staff)</option>
              <option value="ADMIN">Admin</option>
            </select>
          </Field>

          <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {pending ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </dialog>
    </>
  );
}
