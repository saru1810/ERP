export function FormMessage({ error, success }: { error?: string | null; success?: string | null }) {
  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-crimson/30 bg-red-50 px-3 py-2 text-sm text-crimson">
        {error}
      </div>
    );
  }
  if (success) {
    return (
      <div role="status" className="rounded-lg border border-emerald-strong/30 bg-emerald-50 px-3 py-2 text-sm text-emerald-stronger">
        {success}
      </div>
    );
  }
  return null;
}