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

type Props = { registerNo: string; departmentName: string; batch: string; data: BasicData };

export function BasicView({ registerNo, departmentName, batch, data }: Props) {
  return (
    <ReadGrid className="sm:grid-cols-2">
      <ReadField label={label("registerNo")}>{registerNo}</ReadField>
      <ReadField label={label("studentName")}>{data.name}</ReadField>
      <ReadField label={label("department")}>{departmentName}</ReadField>
      <ReadField label={label("batch")}>{batch}</ReadField>
      <ReadField label={label("dob")}>{data.dob}</ReadField>
      <ReadField label={label("gender")}>{optionLabel(GENDER_OPTIONS, data.gender)}</ReadField>
      <ReadField label={label("bloodGroup")}>{optionLabel(BLOOD_GROUP_OPTIONS, data.bloodGroup)}</ReadField>
      <ReadField label={label("community")}>{optionLabel(COMMUNITY_OPTIONS, data.community)}</ReadField>
      <ReadField label={label("fatherName")}>{data.fatherName}</ReadField>
      <ReadField label={label("motherName")}>{data.motherName}</ReadField>
      <ReadField label={label("mobileStudent")}>{data.mobileStudent}</ReadField>
      <ReadField label={label("mobileParent")}>{data.mobileParent}</ReadField>
      <ReadField label={label("email")}>{data.email}</ReadField>
      <ReadField label={label("religion")}>{optionLabel(RELIGION_OPTIONS, data.religion)}</ReadField>
      <div className="sm:col-span-2">
        <ReadField label={label("address")}>{data.address}</ReadField>
      </div>
    </ReadGrid>
  );
}