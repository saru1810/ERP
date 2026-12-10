export type Role = "ADMIN" | "USER";

/** The minimum a UI component needs to know about the signed-in user. */
export type SessionUser = {
  username: string;
  role: Role;
};
/** Return value of server actions used with useActionState. */
export type FormState = {
  error?: string;
  success?: string;
  /** First message per field name. */
  fieldErrors?: Record<string, string>;
  /** Echoed back so a failed login does not clear the username box. */
  username?: string;
};

/** Return value of the register-number lookup action. */
export type LookupState = FormState & { registerNo?: string };
