"use server";

import { redirect } from "next/navigation";
import { authorize } from "@/lib/auth/guard";
import { getDepartmentByCode } from "@/lib/data/students";
import { parseRegisterNumber } from "@/lib/register-number";
import type { LookupState } from "@/types";

/** Validates the register number, then opens the student's page. */
export async function lookupStudentAction(_prev: LookupState, formData: FormData): Promise<LookupState> {
  const auth = await authorize(["ADMIN", "USER"]);
  if (!auth.ok) return { error: auth.error };

  const raw = formData.get("registerNo");
  if (typeof raw !== "string") return { error: "Enter a register number." };

  const parsed = parseRegisterNumber(raw);
  if (!parsed.ok) return { error: parsed.error, registerNo: raw.slice(0, 12) };

  const department = await getDepartmentByCode(parsed.value.deptCode);
  if (!department) {
    return { error: `Department code ${parsed.value.deptCode} is not registered.`, registerNo: parsed.value.registerNo };
  }

  redirect(`/portal/students/${parsed.value.registerNo}`);
}