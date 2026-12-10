import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requirePage } from "@/lib/auth/guard";

// Without async (simplest if not awaiting anything)
// OR if it uses await before redirect()
async function GoToStudents(): Promise<never> {
  // await ...
  redirect("/portal/students");
}

export default function PortalIndexPage() {
  return (
    <Suspense fallback={null}>
      <GoToStudents />
    </Suspense>
  );
}