import Image from "next/image";
import Link from "next/link";
import { LogOut, User } from "lucide-react";
import type { ReactNode } from "react";
import { APP_TITLE, DEFAULT_ACADEMIC_YEAR } from "@/lib/constants";
import { navButtonClass } from "@/lib/utils";
import type { SessionUser } from "@/types";

type Props = {
  /** null on the public landing page. */
  user?: SessionUser | null;
  /** Server action from actions/auth.ts (step 2). */
  logoutAction?: () => Promise<void>;
  /** The "Create New Account" button, injected in step 3 (AccountsModal). */
  createAccountSlot?: ReactNode;
  academicYear?: string;
};

export function AppHeader({
  user = null,
  logoutAction,
  createAccountSlot,
  academicYear = DEFAULT_ACADEMIC_YEAR,
}: Props) {
  // UI only. Real authorization happens in every action/route/page (lib/auth/guard.ts).
  const isAdmin = user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-card">
      <div className="container mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link href="/" aria-label="Home" className="shrink-0">
          <Image
            src="/logo.png"
            alt="College logo"
            width={600}
            height={400}
            priority
            className="h-14 w-auto"
          />
        </Link>

        <div className="min-w-0 flex-1 text-center">
          <h1 className="text-sm font-extrabold tracking-wide text-crimson sm:text-xl">
            {APP_TITLE}
          </h1>
          <p className="text-sm font-semibold text-slate-700">Academic Year {academicYear}</p>
        </div>

        {user && (
          <nav className="flex shrink-0 items-center gap-2" aria-label="Account">
            {isAdmin && createAccountSlot}
            <Link href="/portal/account" className={navButtonClass}>
              <User className="size-4" aria-hidden />
              <span className="hidden sm:inline">{user.username}</span>
              {isAdmin && (
                <span className="rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold text-white">
                  ADMIN
                </span>
              )}
            </Link>
            {logoutAction && (
              <form action={logoutAction}>
                <button type="submit" className={navButtonClass}>
                  <LogOut className="size-4" aria-hidden />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </form>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}