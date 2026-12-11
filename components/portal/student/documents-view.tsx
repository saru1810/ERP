import { Download, FileText } from "lucide-react";
import { StatusPill } from "@/components/portal/status-pill";
import { DOCUMENT_LABELS, DOCUMENT_TYPES } from "@/lib/document-types";
import { outlineButtonClass } from "@/lib/utils";

export type DocumentRow = { type: string; fileName: string; mimeType: string; sizeBytes: number };

const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function DocumentsView({ registerNo, docs, isAdmin }: { registerNo: string; docs: DocumentRow[]; isAdmin: boolean }) {
  const byType = new Map(docs.map((d) => [d.type, d]));
  const types = DOCUMENT_TYPES.filter((t) => isAdmin || t !== "AADHAAR_DOCUMENT");

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {types.map((type) => {
        const doc = byType.get(type);
        const base = `/api/students/${registerNo}/documents/${type}`;
        return (
          <li key={type} className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-navy">{DOCUMENT_LABELS[type]}</h3>
              {!doc && <StatusPill tone="grey">Not uploaded</StatusPill>}
            </div>

            {doc && (
              <>
                {/* A glimpse only: not clickable, no controls. */}
                {doc.mimeType.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`${base}?inline=1`}
                    alt={DOCUMENT_LABELS[type]}
                    className="h-40 w-full rounded-lg border border-slate-200 bg-slate-50 object-contain"
                  />
                ) : doc.mimeType === "application/pdf" ? (
                  <iframe
                    src={`${base}?inline=1#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                    title={`${DOCUMENT_LABELS[type]} glimpse`}
                    tabIndex={-1}
                    className="pointer-events-none h-40 w-full rounded-lg border border-slate-200 bg-white"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                    <FileText className="size-10" aria-hidden />
                  </div>
                )}
                <p className="text-xs text-slate-500">
                  {doc.mimeType === "application/pdf" ? "PDF" : doc.mimeType.replace("image/", "").toUpperCase()} &middot; {size(doc.sizeBytes)}
                </p>
                <a href={base} download className={outlineButtonClass}>
                  <Download className="size-4" aria-hidden /> Download
                </a>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}