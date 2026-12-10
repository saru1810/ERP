import type { Role } from "@/types";

// Tabs 1, 2, 3, 5 and 6 are open to every signed-in role, so they are not listed here.
export type Capability =
  | "fees.access" // Tab 4
  | "aadhaar.reveal"
  | "documents.delete"
  | "students.delete"
  | "accounts.manage";

const GRANTS: Record<Role, readonly Capability[]> = {
  ADMIN: ["fees.access", "aadhaar.reveal", "documents.delete", "students.delete", "accounts.manage"],
  USER: [],
};

/** For deciding what to SHOW. Enforcement is still authorize()/requirePage() on the server. */
export function can(role: Role, capability: Capability): boolean {
  return GRANTS[role].includes(capability);
}
