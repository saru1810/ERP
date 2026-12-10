"use server";

import { writeAudit } from "@/lib/audit";
import { authorize } from "@/lib/auth/guard";
import { fieldErrorsFrom } from "@/lib/form-errors";
import { prisma } from "@/lib/prisma";
import { resolveStudent } from "@/lib/student-access";
import { makeAcademicSchema } from "@/lib/validators/academic";
import type { FormState } from "@/types";

export async function saveAcademicAction(registerNo: string, input: unknown): Promise<FormState> {
  const auth = await authorize(["ADMIN", "USER"]);
  if (!auth.ok) return { error: auth.error };

  const target = await resolveStudent(registerNo);
  if (!target.ok) return { error: target.error };
  const { student } = target;

  const parsed = makeAcademicSchema(student.programme).safeParse(input);
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }
  const d = parsed.data;
  const isPG = student.programme === "PG";

  const values = {
    academicYear: d.academicYear,
    currentSemester: d.currentSemester,
    regulation: d.regulation,
    admissionType: d.admissionType,
    firstGraduate: d.firstGraduate === "YES",
    currentStatus: d.currentStatus,
    totalWorkingDays: d.totalWorkingDays,
    daysPresent: d.daysPresent,
    school10Name: d.school10Name,
    school10Pct: d.school10Pct,
    school12Name: d.school12Name,
    school12Pct: d.school12Pct,
    ugCollegeName: isPG ? (d.ugCollegeName ?? null) : null,
    ugPct: isPG ? (d.ugPct ?? null) : null,
  };

  const existing = await prisma.academicInfo.findUnique({ where: { studentId: student.id } });
  const keys = Object.keys(values) as (keyof typeof values)[];
  const changed = existing ? keys.filter((k) => existing[k] !== values[k]) : keys;
  if (existing && changed.length === 0) return { success: "No changes to save." };

  await prisma.academicInfo.upsert({
    where: { studentId: student.id },
    update: values,
    create: { studentId: student.id, ...values },
  });
  await writeAudit({
    action: existing ? "STUDENT_UPDATED" : "STUDENT_CREATED",
    entity: "AcademicInfo",
    entityId: student.id,
    actorId: auth.session.user.id,
    details: { tab: "academic", fields: changed }, // field names only, never values
  });
  return { success: "Academic information saved." };
}