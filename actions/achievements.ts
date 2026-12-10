"use server";

import { writeAudit } from "@/lib/audit";
import { authorize } from "@/lib/auth/guard";
import { fieldErrorsFrom } from "@/lib/form-errors";
import { prisma } from "@/lib/prisma";
import { resolveStudent } from "@/lib/student-access";
import { achievementSchema } from "@/lib/validators/achievement";
import type { FormState } from "@/types";

function toDbData(d: ReturnType<typeof achievementSchema.parse>) {
  return {
    category: d.category,
    title: d.title,
    result: d.result ?? ("PARTICIPATION" as const), // Projects Done has no result
    eventDate: d.eventDate === "" ? null : new Date(`${d.eventDate}T00:00:00.000Z`),
  };
}

export async function createAchievementAction(registerNo: string, input: unknown): Promise<FormState> {
  const auth = await authorize(["ADMIN", "USER"]);
  if (!auth.ok) return { error: auth.error };
  const target = await resolveStudent(registerNo);
  if (!target.ok) return { error: target.error };

  const parsed = achievementSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const created = await prisma.achievement.create({
    data: { studentId: target.student.id, ...toDbData(parsed.data) },
    select: { id: true },
  });
  await writeAudit({
    action: "ACHIEVEMENT_CREATED",
    entity: "Achievement",
    entityId: created.id,
    actorId: auth.session.user.id,
    details: { category: parsed.data.category },
  });
  return { success: "Record added." };
}

export async function updateAchievementAction(registerNo: string, id: string, input: unknown): Promise<FormState> {
  const auth = await authorize(["ADMIN", "USER"]);
  if (!auth.ok) return { error: auth.error };
  const target = await resolveStudent(registerNo);
  if (!target.ok) return { error: target.error };

  const parsed = achievementSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  // The record must belong to THIS student, so an id from another student cannot be edited.
  const result = await prisma.achievement.updateMany({
    where: { id: String(id), studentId: target.student.id },
    data: toDbData(parsed.data),
  });
  if (result.count === 0) return { error: "Record not found." };

  await writeAudit({
    action: "ACHIEVEMENT_UPDATED",
    entity: "Achievement",
    entityId: String(id),
    actorId: auth.session.user.id,
    details: { category: parsed.data.category },
  });
  return { success: "Record updated." };
}

export async function deleteAchievementAction(registerNo: string, id: string): Promise<FormState> {
  const auth = await authorize(["ADMIN", "USER"]);
  if (!auth.ok) return { error: auth.error };
  const target = await resolveStudent(registerNo);
  if (!target.ok) return { error: target.error };

  const result = await prisma.achievement.deleteMany({ where: { id: String(id), studentId: target.student.id } });
  if (result.count === 0) return { error: "Record not found." };

  await writeAudit({
    action: "ACHIEVEMENT_DELETED",
    entity: "Achievement",
    entityId: String(id),
    actorId: auth.session.user.id,
  });
  return { success: "Record deleted." };
}