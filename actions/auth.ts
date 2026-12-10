"use server";

import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { writeAudit } from "@/lib/audit";
import { authorize } from "@/lib/auth/guard";
import { hashPassword, verifyDummyPassword, verifyPassword } from "@/lib/auth/password";
import { isLocked, recordFailedLogin } from "@/lib/auth/rate-limit";
import {
  createSession,
  destroyCurrentSession,
  destroyOtherSessions,
  getSession,
} from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema, loginSchema } from "@/lib/validators/auth";
import type { FormState } from "@/types";

// One message for EVERY login failure, so it reveals nothing about which part was wrong.
const LOGIN_ERROR =
  "Login failed. Check your username, password and role. After 5 failed attempts an account is locked for 15 minutes.";

function fieldErrorsFrom(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const rawUsername = formData.get("username");
  const username = typeof rawUsername === "string" ? rawUsername.slice(0, 50) : undefined;

  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { error: LOGIN_ERROR, username };

  const { username: name, password, role } = parsed.data;
  const user = await prisma.user.findUnique({ where: { username: name } });

  if (!user) {
    await verifyDummyPassword(password); // same CPU cost as a real check
    await writeAudit({ action: "LOGIN_FAILED", entity: "User", details: { reason: "unknown_user" } });
    return { error: LOGIN_ERROR, username };
  }

  // Always verify the password first, then decide, so every failure path costs the same.
  const passwordOk = await verifyPassword(password, user.passwordHash);
  const locked = isLocked(user);
  const allowed = passwordOk && user.isActive && user.role === role && !locked;

  if (!allowed) {
    const reason = locked
      ? "locked"
      : !passwordOk
        ? "bad_password"
        : !user.isActive
          ? "inactive"
          : "role_mismatch";

    let nowLocked = false;
    if (!locked) nowLocked = (await recordFailedLogin(user.id)).locked;

    await writeAudit({
      action: locked ? "LOGIN_BLOCKED" : "LOGIN_FAILED",
      entity: "User",
      entityId: user.id,
      details: { reason },
    });
    if (nowLocked) {
      await writeAudit({ action: "ACCOUNT_LOCKED", entity: "User", entityId: user.id });
    }
    return { error: LOGIN_ERROR, username };
  }

  await prisma.session.deleteMany({ where: { userId: user.id, expiresAt: { lt: new Date() } } });
  await prisma.user.update({
    where: { id: user.id },
    data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  await createSession(user.id); // new random token on every login
  await writeAudit({
    action: "LOGIN_SUCCESS",
    entity: "User",
    entityId: user.id,
    actorId: user.id,
  });

  // redirect() throws by design, so it stays outside any try/catch.
  redirect(user.mustChangePassword ? "/portal/account" : "/portal");
}

export async function logoutAction(): Promise<void> {
  const session = await getSession();
  if (session) {
    await writeAudit({
      action: "LOGOUT",
      entity: "User",
      entityId: session.user.id,
      actorId: session.user.id,
    });
  }
  await destroyCurrentSession();
  redirect("/");
}

export async function changePasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const auth = await authorize(["ADMIN", "USER"], { allowPasswordChange: true });
  if (!auth.ok) return { error: auth.error };
  const { session } = auth;

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { passwordHash: true, mustChangePassword: true },
  });
  if (!user) return { error: "Account not found." };

  const currentOk = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!currentOk) {
    // A stolen session must not be able to guess the current password without limit.
    await recordFailedLogin(session.user.id);
    await writeAudit({
      action: "PASSWORD_CHANGE_FAILED",
      entity: "User",
      entityId: session.user.id,
      actorId: session.user.id,
    });
    return { error: "Your current password is incorrect." };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword), mustChangePassword: false },
  });
  await destroyOtherSessions(session.user.id, session.sessionId);
  await writeAudit({
    action: "PASSWORD_CHANGED",
    entity: "User",
    entityId: session.user.id,
    actorId: session.user.id,
  });

  if (user.mustChangePassword) redirect("/portal");
  return { success: "Password changed. Other devices have been signed out." };
}
