import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/types";
import { DEV_SKIP_AUTH, SESSION_COOKIE, SESSION_TTL_MS } from "./constants";

export type AuthSession = {
  sessionId: string;
  user: {
    id: string;
    username: string;
    role: Role;
    mustChangePassword: boolean;
    departmentId: string | null;
  };
};

/** Only this hash is stored in the DB. The raw token exists only in the browser cookie. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Call only from a server action or route handler (it sets a cookie). */
export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const h = await headers();
  const ipAddress = h.get("x-forwarded-for")?.split(",")[0]?.trim().slice(0, 45) ?? null;
  const userAgent = h.get("user-agent")?.slice(0, 255) ?? null;

  await prisma.session.create({
    data: { userId, tokenHash: hashToken(token), expiresAt, ipAddress, userAgent },
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/**
 * Looks the session up on every request and re-checks isActive, so disabling a user
 * takes effect immediately. Cached per request so several guards cost one query.
 */
export const getSession = cache(async (): Promise<AuthSession | null> => {
  if (DEV_SKIP_AUTH) {
    // Local development only: behave as a signed-in admin.
    return {
      sessionId: "dev-session",
      user: {
        id: "dev-admin",
        username: "dev-admin",
        role: "ADMIN",
        mustChangePassword: false,
        departmentId: null,
      },
    };
  }

  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 128) return null;

  const row = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      id: true,
      expiresAt: true,
      user: {
        select: {
          id: true,
          username: true,
          role: true,
          isActive: true,
          mustChangePassword: true,
          departmentId: true,
        },
      },
    },
  });
  if (!row) return null;

  if (row.expiresAt <= new Date()) {
    await prisma.session.delete({ where: { id: row.id } }).catch(() => {});
    return null;
  }
  if (!row.user.isActive) return null;

  return {
    sessionId: row.id,
    user: {
      id: row.user.id,
      username: row.user.username,
      role: row.user.role,
      mustChangePassword: row.user.mustChangePassword,
      departmentId: row.user.departmentId,
    },
  };
});

export async function destroyCurrentSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(SESSION_COOKIE);
}

/** Used after a password change: every other device is signed out. */
export async function destroyOtherSessions(userId: string, keepSessionId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId, id: { not: keepSessionId } } });
}

/** Used when disabling a user or resetting a password. */
export async function destroyAllSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}
