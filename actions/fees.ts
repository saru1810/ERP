"use server";

import { writeAudit } from "@/lib/audit";
import { authorize } from "@/lib/auth/guard";
import { fieldErrorsFrom } from "@/lib/form-errors";
import { prisma } from "@/lib/prisma";
import { resolveStudent } from "@/lib/student-access";
import { feesSchema } from "@/lib/validators/fees";
import type { FormState } from "@/types";

export async function saveFeesAction(registerNo: string, input: unknown): Promise<FormState> {
  const auth = await authorize(["ADMIN"]); // Tab 4 is ADMIN only: the server enforces it, not the UI
  if (!auth.ok) return { error: auth.error };

  const target = await resolveStudent(registerNo);
  if (!target.ok) return { error: target.error };
  const studentId = target.student.id;

  const parsed = feesSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }
  const d = parsed.data;

  const data = {
    tuition: d.tuition,
    hostel: d.hostel,
    breakage: d.breakage,
    scholarship: d.scholarship,
    amountPaid: d.amountPaid,
    busFee: d.busFee,
    busRoute: d.busRoute === "" ? null : d.busRoute,
    boardingPoint: d.boardingPoint === "" ? null : d.boardingPoint,
    busPaid: d.busPaid === "YES",
  };
  type FeeFields = typeof data;

  const existing = await prisma.feeRecord.findUnique({ where: { studentId } });
  const before: FeeFields = existing
    ? {
        tuition: existing.tuition,
        hostel: existing.hostel,
        breakage: existing.breakage,
        scholarship: existing.scholarship,
        amountPaid: existing.amountPaid,
        busFee: existing.busFee,
        busRoute: existing.busRoute,
        boardingPoint: existing.boardingPoint,
        busPaid: existing.busPaid,
      }
    : {
        tuition: 0,
        hostel: 0,
        breakage: 0,
        scholarship: 0,
        amountPaid: 0,
        busFee: 0,
        busRoute: null,
        boardingPoint: null,
        busPaid: false,
      };

  const changed = (Object.keys(data) as (keyof FeeFields)[]).filter((k) => before[k] !== data[k]);
  if (existing && changed.length === 0) return { success: "No changes to save." };

  await prisma.feeRecord.upsert({
    where: { studentId },
    update: data,
    create: { studentId, ...data },
  });

  // The brief asks for before AND after values on every fee change (amounts only, no personal data).
  await writeAudit({
    action: "FEE_CHANGED",
    entity: "FeeRecord",
    entityId: studentId,
    actorId: auth.session.user.id,
    details: {
      before: Object.fromEntries(changed.map((k) => [k, before[k]])),
      after: Object.fromEntries(changed.map((k) => [k, data[k]])),
    },
  });
  return { success: "Fee details saved." };
}