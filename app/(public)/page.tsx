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
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
    </>
  );
}