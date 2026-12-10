import { Suspense } from "react";
import { Search } from "lucide-react";
import { RegisterLookup } from "@/components/portal/register-lookup";
import { SectionCard } from "@/components/portal/section-card";
import { requirePage } from "@/lib/auth/guard";

async function StudentsContent() {
  await requirePage("/portal/students");
  return (
    <SectionCard title="Student lookup" icon={Search}>
      <RegisterLookup />
    </SectionCard>
  );
}

export default function StudentsPage() {
  return (
    <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-slate-200" aria-busy="true" />}>
      <StudentsContent />
    </Suspense>
  );
}