import { Download, UserRound } from "lucide-react";
import { outlineButtonClass } from "@/lib/utils";

export function PhotoCard({ registerNo, name, hasPhoto }: { registerNo: string; name: string; hasPhoto: boolean }) {
  const base = `/api/students/${registerNo}/documents/PHOTO`;
  return (
    <div className="w-40 shrink-0 space-y-2">
      {hasPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`${base}?inline=1`}
          alt={`Photograph of ${name}`}
          className="h-48 w-40 rounded-xl border border-slate-200 object-cover"
        />
      ) : (
        <div className="flex h-48 w-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
          <UserRound className="size-12" aria-hidden />
          <span className="text-xs">No photo</span>
        </div>
      )}
      {hasPhoto && (
        <a href={base} download className={`${outlineButtonClass} w-full`}>
          <Download className="size-4" aria-hidden /> Download photo
        </a>
      )}
    </div>
  );
}