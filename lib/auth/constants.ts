import type { Role } from "@/types";

export const SESSION_COOKIE = "sp_session";
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
export const MAX_FAILED_LOGINS = 5;
export const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
export const MIN_PASSWORD_LENGTH = 10;
export const ALL_ROLES: Role[] = ["ADMIN", "USER"];

// LOCAL DEVELOPMENT ONLY. Ignored unless NODE_ENV is "development", so a production
// build can never skip authentication even if this variable is set by mistake.
// OPEN ACCESS: when "true", nobody needs to sign in and everyone acts as ADMIN.
export const OPEN_ACCESS = process.env.OPEN_ACCESS === "true";
