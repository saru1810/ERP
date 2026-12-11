import { User } from "lucide-react";
import { ReadField, ReadGrid, optionLabel } from "@/components/portal/read-field";
import { BLOOD_GROUP_OPTIONS, COMMUNITY_OPTIONS, GENDER_OPTIONS, RELIGION_OPTIONS, label } from "@/lib/labels";

export type BasicData = {
  name: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  fatherName: string;
  motherName: string;
  address: string;
  mobileStudent: string;
  mobileParent: string;
  email: string | null;
  community: string;
  religion: string;
};

type Props = { registerNo: string; departmentName: string; batch: string; data: BasicData; hasPhoto?: boolean };

export function BasicView({ registerNo, departmentName, batch, data, hasPhoto = false }: Props) {
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <div className="shrink-0">
        {hasPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/students/${registerNo}/documents/PHOTO?inline=1`}
            alt={`Photograph of ${data.name}`}
            className="h-52 w-40 rounded-lg border border-slate-200 object-cover"
          />
        ) : (
          <div className="flex h-52 w-40 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
            <User className="size-12" aria-label="No photo uploaded" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <ReadGrid className="lg:grid-cols-1">
          <ReadField label={label("registerNo")}>{registerNo}</ReadField>
          <ReadField label={label("studentName")}>{data.name}</ReadField>
          <ReadField label={label("department")}>{departmentName}</ReadField>
          <ReadField label={label("batch")}>{batch}</ReadField>
          <ReadField label={label("dob")}>{data.dob}</ReadField>
          <ReadField label={label("gender")}>{optionLabel(GENDER_OPTIONS, data.gender)}</ReadField>
          <ReadField label={label("bloodGroup")}>{optionLabel(BLOOD_GROUP_OPTIONS, data.bloodGroup)}</ReadField>
          <ReadField label={label("community")}>{optionLabel(COMMUNITY_OPTIONS, data.community)}</ReadField>
          <ReadField label={label("religion")}>{optionLabel(RELIGION_OPTIONS, data.religion)}</ReadField>
          <ReadField label={label("fatherName")}>{data.fatherName}</ReadField>
          <ReadField label={label("motherName")}>{data.motherName}</ReadField>
          <ReadField label={label("mobileStudent")}>{data.mobileStudent}</ReadField>
          <ReadField label={label("mobileParent")}>{data.mobileParent}</ReadField>
          <ReadField label={label("email")}>{data.email}</ReadField>
          <ReadField label={label("address")}>{data.address}</ReadField>
        </ReadGrid>
      </div>
    </div>
  );
}