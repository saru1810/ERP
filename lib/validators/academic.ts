import { z } from "zod";
import { ADMISSION_TYPES, STUDENT_STATUSES, YES_NO } from "@/lib/enums";

const count = z
  .number({ message: "Enter a whole number" })
  .int("Enter a whole number")
  .min(0, "Cannot be negative")
  .max(400, "Too large");

const pct = (what: string) =>
  z.number({ message: `Enter ${what} (0 to 100)` }).min(0, "Minimum is 0").max(100, "Maximum is 100");

export const academicBaseSchema = z.object({
  academicYear: z.string().trim().min(1, "Required").max(20, "Too long"),
  currentSemester: z.number({ message: "Select a semester" }).int().min(1, "Select a semester").max(8, "Select a semester"),
  regulation: z.string().trim().min(1, "Required").max(10, "Too long"),
  admissionType: z.enum(ADMISSION_TYPES, { message: "Select an admission type" }),
  firstGraduate: z.enum(YES_NO, { message: "Select Yes or No" }),
  currentStatus: z.enum(STUDENT_STATUSES, { message: "Select a status" }),
  totalWorkingDays: count,
  daysPresent: count,
  school10Name: z.string().trim().min(1, "Required").max(150, "Too long"),
  school10Pct: pct("the 10th percentage"),
  school12Name: z.string().trim().min(1, "Required").max(150, "Too long"),
  school12Pct: pct("the 12th percentage"),
  ugCollegeName: z.string().trim().max(150, "Too long").optional(),
  ugPct: z.number({ message: "Enter the UG percentage (0 to 100)" }).min(0).max(100).optional(),
});

export type AcademicInput = z.infer<typeof academicBaseSchema>;

/** Same schema in the browser and on the server. PG students must give their UG college and percentage. */
export function makeAcademicSchema(programme: "UG" | "PG") {
  return academicBaseSchema.superRefine((d, ctx) => {
    if (d.daysPresent > d.totalWorkingDays) {
      ctx.addIssue({
        code: "custom",
        path: ["daysPresent"],
        message: "Days present cannot be more than total working days",
      });
    }
    if (programme === "PG") {
      if (!d.ugCollegeName) {
        ctx.addIssue({ code: "custom", path: ["ugCollegeName"], message: "UG college name is required for PG students" });
      }
      if (d.ugPct === undefined) {
        ctx.addIssue({ code: "custom", path: ["ugPct"], message: "UG percentage is required for PG students" });
      }
    }
  });
}