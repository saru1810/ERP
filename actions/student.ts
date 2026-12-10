"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { authorize } from "@/lib/auth/guard";
import { getDepartmentByCode } from "@/lib/data/students";
import { fieldErrorsFrom } from "@/lib/form-errors";
import { prisma } from "@/lib/prisma";
import { parseRegisterNumber } from "@/lib/register-number";
import { studentBasicSchema, type StudentBasicInput } from "@/lib/validators/student";
import type { FormState, LookupState } from "@/types";

/** Validates the register number, then opens the student's page (or the "create" form). */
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

function toDbData(data: StudentBasicInput) {
  return {
    name: data.name,
    dob: new Date(`${data.dob}T00:00:00.000Z`),
    gender: data.gender,
    bloodGroup: data.bloodGroup,
    fatherName: data.fatherName,
    motherName: data.motherName,
    address: data.address,
    mobileStudent: data.mobileStudent,
    mobileParent: data.mobileParent,
    email: data.email === "" ? null : data.email,
    community: data.community,
    religion: data.religion,
  };
}

/** Creates the student if the register number is new, otherwise updates Tab 1. */
export async function saveStudentBasicAction(registerNo: string, input: unknown): Promise<FormState> {
  const auth = await authorize(["ADMIN", "USER"]);
  if (!auth.ok) return { error: auth.error };
  const { session } = auth;

  const reg = parseRegisterNumber(String(registerNo));
  if (!reg.ok) return { error: reg.error };

  const parsed = studentBasicSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }
  const data = parsed.data;

  const department = await getDepartmentByCode(reg.value.deptCode);
  if (!department) return { error: `Department code ${reg.value.deptCode} is not registered.` };

  const existing = await prisma.student.findUnique({ where: { registerNo: reg.value.registerNo } });
  if (existing?.deletedAt) return { error: "This record has been removed. Ask an administrator." };

  if (!existing) {
    try {
      const created = await prisma.student.create({
        data: {
          registerNo: reg.value.registerNo,
          departmentId: department.id,
          joiningYear: reg.value.joiningYear,
          ...toDbData(data),
        },
        select: { id: true },
      });
      await writeAudit({
        action: "STUDENT_CREATED",
        entity: "Student",
        entityId: created.id,
        actorId: session.user.id,
      });
      return { success: "Student created." };
    } catch (e) {
      if (typeof e === "object" && e !== null && "code" in e && e.code === "P2002") {
        return { error: "A record for this register number already exists. Refresh the page." };
      }
      throw e;
    }
  }

  // Update: work out which fields changed. Only field NAMES go into the audit log, never values.
  const current = {
    name: existing.name,
    dob: existing.dob.toISOString().slice(0, 10),
    gender: existing.gender,
    bloodGroup: existing.bloodGroup,
    fatherName: existing.fatherName,
    motherName: existing.motherName,
    address: existing.address,
    mobileStudent: existing.mobileStudent,
    mobileParent: existing.mobileParent,
    email: existing.email ?? "",
    community: existing.community,
    religion: existing.religion,
  };
  const changed = (Object.keys(current) as (keyof typeof current)[]).filter((key) => current[key] !== data[key]);

  if (changed.length === 0) return { success: "No changes to save." };

  await prisma.student.update({ where: { id: existing.id }, data: toDbData(data) });
  await writeAudit({
    action: "STUDENT_UPDATED",
    entity: "Student",
    entityId: existing.id,
    actorId: session.user.id,
    details: { tab: "basic", fields: changed },
  });
  return { success: "Changes saved." };
}
