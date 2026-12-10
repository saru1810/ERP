import "server-only";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { Role } from "@/types";
import { getSession, type AuthSession } from "./session";

const ACCOUNT_PATH = "/portal/account";

/** For pages. Layouts do not re-run on client navigation, so EVERY page calls this itself. */
export async function requirePage(path: string, roles?: Role[]): Promise<AuthSession> {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.user.mustChangePassword && path !== ACCOUNT_PATH) redirect(ACCOUNT_PATH);
  if (roles && !roles.includes(session.user.role)) redirect("/portal/students");
  return session;
}

export type AuthResult = { ok: true; session: AuthSession } | { ok: false; error: string };

/** For server actions. Start every action with this. */
export async function authorize(
  roles: Role[],
  options: { allowPasswordChange?: boolean } = {},
): Promise<AuthResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Your session has expired. Please sign in again." };
  if (session.user.mustChangePassword && !options.allowPasswordChange) {
    return { ok: false, error: "You must change your temporary password first." };
  }
  if (!roles.includes(session.user.role)) {
    return { ok: false, error: "You do not have permission to do this." };
  }
  return { ok: true, session };
}

export type RouteAuthResult =
  | { ok: true; session: AuthSession }
  | { ok: false; response: NextResponse };

/** For route handlers: 401 when signed out, 403 when the role is not allowed. */
export async function authorizeRoute(roles: Role[]): Promise<RouteAuthResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (session.user.mustChangePassword || !roles.includes(session.user.role)) {
    return { ok: false, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { ok: true, session };
}
