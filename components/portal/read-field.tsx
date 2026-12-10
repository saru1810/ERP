import type { ReactNode } from "react";

/** Wraps a set of ReadField items in a responsive grid. Pass a className to change the columns. */
export function ReadGrid({
  children,
  className = "sm:grid-cols-2 lg:grid-cols-3",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <dl className={`grid gap-4 ${className}`}>{children}</dl>;
}

/** One read-only label and value pair. Empty values show a dash so the layout never collapses. */
export function ReadField({ label, children }: { label: string; children?: ReactNode }) {
  const empty = children === undefined || children === null || children === "";
  return (
    <div className="space-y-1">
      <dt className="text-sm font-medium text-slate-600">{label}</dt>
      <dd className="min-h-[42px] whitespace-pre-line break-words rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900">
        {empty ? <span className="text-slate-400">-</span> : children}
      </dd>
    </div>
  );
}

/** Turns a stored enum value (e.g. "A_POS") into its display label (e.g. "A+"). */
export function optionLabel<T extends string>(
  options: readonly { value: T; label: string }[],
  value: string | null | undefined,
): string {
  if (!value) return "";
  return options.find((o) => o.value === value)?.label ?? value;
}