import { ReadField, ReadGrid } from "@/components/portal/read-field";
import { StatusPill } from "@/components/portal/status-pill";
import { feeSummary } from "@/lib/fees";
import { label } from "@/lib/labels";

export type FeesData = {
  tuition: number;
  hostel: number;
  breakage: number;
  scholarship: number;
  amountPaid: number;
  busFee: number;
  busRoute: string | null;
  boardingPoint: string | null;
  busPaid: boolean;
};

const inr = (n: number) => `\u20B9${n.toLocaleString("en-IN")}`;

export function FeesView({ data }: { data: FeesData | null }) {
  if (!data) return <p className="text-sm text-slate-500">No fee details recorded for this student.</p>;

  const summary = feeSummary({
    tuition: data.tuition,
    bus: data.busFee,
    breakage: data.breakage,
    hostel: data.hostel,
    scholarship: data.scholarship,
    paid: data.amountPaid,
  });

  return (
    <div className="space-y-6">
      <ReadGrid>
        <ReadField label={label("tuition")}>{inr(data.tuition)}</ReadField>
        <ReadField label={label("hostel")}>{inr(data.hostel)}</ReadField>
        <ReadField label={label("breakage")}>{inr(data.breakage)}</ReadField>
        <ReadField label={label("scholarship")}>{inr(data.scholarship)}</ReadField>
        <ReadField label={label("amountPaid")}>{inr(data.amountPaid)}</ReadField>
      </ReadGrid>

      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-navy">Transport</h3>
        <ReadGrid className="sm:grid-cols-2 lg:grid-cols-4">
          <ReadField label={label("busRoute")}>{data.busRoute}</ReadField>
          <ReadField label={label("boardingPoint")}>{data.boardingPoint}</ReadField>
          <ReadField label={label("busFee")}>{inr(data.busFee)}</ReadField>
          <ReadField label={label("busPaid")}>{data.busPaid ? "Yes" : "No"}</ReadField>
        </ReadGrid>
      </div>
<dl className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
  <div className="flex items-center gap-3 border-b border-slate-200 py-2.5">
    <dt className="w-40 shrink-0 text-sm font-medium text-slate-600 sm:w-48">{label("totalFee")} :</dt>
    <dd className="text-lg font-bold text-navy">{inr(summary.total)}</dd>
  </div>
  <div className="flex items-center gap-3 border-b border-slate-200 py-2.5">
    <dt className="w-40 shrink-0 text-sm font-medium text-slate-600 sm:w-48">{label("balance")} :</dt>
    <dd className="text-lg font-bold text-navy">{inr(summary.balance)}</dd>
  </div>
  <div className="flex items-center gap-3 py-2.5">
    <dt className="w-40 shrink-0 text-sm font-medium text-slate-600 sm:w-48">{label("feeStatus")} :</dt>
    <dd>
      <StatusPill tone={summary.status === "Cleared" ? "green" : "yellow"}>{summary.status}</StatusPill>
    </dd>
  </div>
</dl>
    </div>
  );
}