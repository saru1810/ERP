import { Suspense } from "react";
import { redirect } from "next/navigation";
import { logoutAction } from "@/actions/auth";
import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import { getSession } from "@/lib/auth/session";

const mainClass = "container mx-auto w-full max-w-[1180px] flex-1 px-4 py-8 sm:px-8";

// Layouts do NOT re-run on client navigation, so this only renders the header.
// Every page below still calls requirePage() itself.
async function PortalShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/");

  return (
    <>
      <AppHeader
        user={{ username: session.user.username, role: session.user.role }}
        logoutAction={logoutAction}
      />
      <main className={mainClass}>{children}</main>
      <AppFooter />
    </>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <>
          <AppHeader />
          <main className={mainClass}>
            <p role="status" className="text-sm text-slate-500">
              Loading...
            </p>
          </main>
          <AppFooter />
        </>
      }
    >
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}
