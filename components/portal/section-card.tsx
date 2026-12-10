import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type Props = {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
};

export function SectionCard({ title, icon: Icon, action, children }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex items-center justify-between gap-3 bg-navy px-6 py-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white">
          {Icon && <Icon className="size-5 text-emerald" aria-hidden />}
          {title}
        </h2>
        {action}
      </div>
      <div className="p-6">{children}</div>
    </section>
  );
}