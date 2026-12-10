import { KeyRound } from "lucide-react";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { SectionCard } from "@/components/portal/section-card";
import { requirePage } from "@/lib/auth/guard";

export default async function AccountPage() {
  const session = await requirePage("/portal/account"); // the one page open during a forced change

  return (
    <div className="space-y-6">
      {session.user.mustChangePassword && (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          You are using a temporary password. Choose a new one to continue.
        </div>
      )}
      <SectionCard title="Change password" icon={KeyRound}>
        <p className="mb-4 text-sm text-slate-600">
          Signed in as <strong>{session.user.username}</strong> ({session.user.role}).
        </p>
        <ChangePasswordForm />
      </SectionCard>
    </div>
  );
}
