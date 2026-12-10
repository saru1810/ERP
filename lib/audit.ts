import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

type AuditInput = {
  action: string;
  entity: string;
  entityId?: string | null;
  actorId?: string | null;
  /** Field NAMES and non-PII facts only. Never put names, Aadhaar, phones or passwords here. */
  details?: Prisma.InputJsonValue;
};

export async function writeAudit(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        actorId: input.actorId ?? null,
        details: input.details,
      },
    });
  } catch {
    // A failed audit write must not block the user, but it must be visible to operators.
    console.error(`audit write failed for action ${input.action}`);
  }
}
