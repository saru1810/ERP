import { Suspense } from "react";
import { redirect } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { EnterPortal } from "@/components/auth/enter-portal";
import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import { SectionCard } from "@/components/portal/section-card";
import { getSession } from "@/lib/auth/session";

// Reads the session cookie, so it must live inside <Suspense> (it is request-time work).
// It renders nothing: signed-in users are sent to the portal.
async function RedirectIfSignedIn() {
  const session = await getSession();
  if (session) redirect("/portal");
  return null;
}

export default function HomePage() {
  return (
    <>
      <AppHeader />
      <main className="container mx-auto w-full max-w-[1180px] flex-1 px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-xl">
          <SectionCard title="Student Records" icon={GraduationCap}>
            <p className="mb-6 text-slate-700">
              For authorised office staff only. Sign in to look up and manage student records.
            </p>
            <EnterPortal />
          </SectionCard>
        </div>
      </main>
      <AppFooter />
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
    </>
  );
}
