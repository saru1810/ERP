import type { ReactNode } from "react";

/** Wraps ReadField rows. Two columns on large screens; each row is "label : value". */
export function ReadGrid({
  children,
  className = "lg:grid-cols-2",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <dl className={`grid gap-x-8 ${className}`}>{children}</dl>;
}

/** One read-only row: label on the left, value beside it. Empty values show a dash. */
export function ReadField({ label, children }: { label: string; children?: ReactNode }) {
  const empty = children === undefined || children === null || children === "";
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 py-2.5">
      <dt className="w-40 shrink-0 text-sm font-medium text-slate-600 sm:w-48">
        {label}
        <span aria-hidden="true"> :</span>
      </dt>
      <dd className="min-w-0 flex-1 whitespace-pre-line break-words text-sm font-semibold text-slate-900">
        {empty ? <span className="font-normal text-slate-400">-</span> : children}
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