import "server-only";
import { prisma } from "@/lib/prisma";
import { parseRegisterNumber } from "@/lib/register-number";

/** Resolves a register number from the client into a real, non-deleted student. Never trust the client's id. */
export async function resolveStudent(registerNo: string) {
  const parsed = parseRegisterNumber(String(registerNo));
  if (!parsed.ok) return { ok: false as const, error: parsed.error };

  const student = await prisma.student.findUnique({
    where: { registerNo: parsed.value.registerNo },
    select: { id: true, deletedAt: true, department: { select: { programme: true } } },
  });
  if (!student || student.deletedAt) {
    return { ok: false as const, error: "Student record not found. Save Basic Information first." };
  }
  return { ok: true as const, student: { id: student.id, programme: student.department.programme } };
}