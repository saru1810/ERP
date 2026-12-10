import "server-only";
import { prisma } from "@/lib/prisma";
import { LOCKOUT_MS, MAX_FAILED_LOGINS } from "./constants";

// DB-backed lockout. In-memory counters do not work across serverless instances.

export function isLocked(user: { lockedUntil: Date | null }, now = new Date()): boolean {
  return user.lockedUntil !== null && user.lockedUntil > now;
}

export async function recordFailedLogin(userId: string): Promise<{ locked: boolean }> {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { failedLogins: { increment: 1 } }, // atomic increment
    select: { failedLogins: true },
  });
  if (updated.failedLogins >= MAX_FAILED_LOGINS) {
    await prisma.user.update({
      where: { id: userId },
      data: { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCKOUT_MS) },
    });
    return { locked: true };
  }
  return { locked: false };
}
