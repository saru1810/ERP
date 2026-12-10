"use server";

import { writeAudit } from "@/lib/audit";
import { authorize } from "@/lib/auth/guard";
import { fieldErrorsFrom } from "@/lib/form-errors";
import { prisma } from "@/lib/prisma";
import { resolveStudent } from "@/lib/student-access";
import { semesterSchema } from "@/lib/validators/performance";
import type { FormState } from "@/types";

/** Saves ONE semester (not all eight): its GPA, CGPA and its whole subject list. */
export async function saveSemesterAction(registerNo: string, input: unknown): Promise<FormState> {
  const auth = await authorize(["ADMIN", "USER"]);
  if (!auth.ok) return { error: auth.error };

  const target = await resolveStudent(registerNo);
  if (!target.ok) return { error: target.error };

  const parsed = semesterSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }
  const d = parsed.data;
  const studentId = target.student.id;

  await prisma.$transaction(async (tx) => {
    const result = await tx.semesterResult.upsert({
      where: { studentId_semester: { studentId, semester: d.semester } },
      update: { gpa: d.gpa ?? null, cgpa: d.cgpa ?? null },
      create: { studentId, semester: d.semester, gpa: d.gpa ?? null, cgpa: d.cgpa ?? null },
      select: { id: true },
    });
    await tx.subjectGrade.deleteMany({ where: { semesterResultId: result.id } });
    if (d.subjects.length > 0) {
      await tx.subjectGrade.createMany({
        data: d.subjects.map((s) => ({
          semesterResultId: result.id,
          code: s.code,
          name: s.name,
          monthYear: s.monthYear,
          grade: s.grade,
        })),
      });
    }
  });

  await writeAudit({
    action: "STUDENT_UPDATED",
    entity: "SemesterResult",
    entityId: studentId,
    actorId: auth.session.user.id,
    details: { tab: "performance", semester: d.semester, subjectCount: d.subjects.length },
  });
  return { success: `Semester ${d.semester} saved.` };
}