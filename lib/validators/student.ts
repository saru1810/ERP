import { z } from "zod";
import { BLOOD_GROUPS, COMMUNITIES, GENDERS, RELIGIONS } from "@/lib/enums";

// One schema, used by the form in the browser AND re-checked in the server action.

const NAME_REGEX = /^[\p{L}\p{M}\s.'-]+$/u;
const MOBILE_REGEX = /^[6-9]\d{9}$/;

const nameField = (what: string) =>
  z
    .string()
    .trim()
    .min(1, `${what} is required`)
    .max(100, "Use at most 100 characters")
    .regex(NAME_REGEX, "Use letters, spaces and . ' - only");

const mobileField = z
  .string()
  .trim()
  .regex(MOBILE_REGEX, "Enter a 10-digit mobile number starting with 6, 7, 8 or 9");

function isRealPastDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false; // e.g. 2020-02-31
  if (Number(value.slice(0, 4)) < 1950) return false;
  return value <= new Date().toISOString().slice(0, 10); // not in the future
}

export const studentBasicSchema = z.object({
  name: nameField("Student name"),
  dob: z.string().refine(isRealPastDate, "Enter a valid date of birth that is not in the future"),
  gender: z.enum(GENDERS, { message: "Select a gender" }),
  bloodGroup: z.enum(BLOOD_GROUPS, { message: "Select a blood group" }),
  fatherName: nameField("Father name"),
  motherName: nameField("Mother name"),
  address: z.string().trim().min(5, "Enter the full address").max(300, "Use at most 300 characters"),
  mobileStudent: mobileField,
  mobileParent: mobileField,
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address").max(120)]),
  community: z.enum(COMMUNITIES, { message: "Select a community" }),
  religion: z.enum(RELIGIONS, { message: "Select a religion" }),
});

export type StudentBasicInput = z.infer<typeof studentBasicSchema>;
