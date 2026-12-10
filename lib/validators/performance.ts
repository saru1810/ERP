import { z } from "zod";
import { GRADES } from "@/lib/grades";

const gpaField = z
  .number({ message: "Enter a number from 0 to 10" })
  .min(0, "Minimum is 0")
  .max(10, "Maximum is 10")
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, "Use at most 2 decimals");

export const subjectSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Code is required")
    .max(20, "Too long")
    .regex(/^[A-Za-z0-9-]+$/, "Letters, digits and - only"),
  name: z.string().trim().min(1, "Name is required").max(100, "Too long"),
  monthYear: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Pick the month and year"),
  grade: z.enum(GRADES, { message: "Select a grade" }),
});

export const semesterSchema = z
  .object({
    semester: z.number().int().min(1).max(8),
    gpa: gpaField.optional(),
    cgpa: gpaField.optional(),
    subjects: z.array(subjectSchema).max(30, "At most 30 subjects per semester"),
  })
  .superRefine((d, ctx) => {
    const seen = new Set<string>();
    d.subjects.forEach((s, i) => {
      const key = s.code.toLowerCase();
      if (seen.has(key)) {
        ctx.addIssue({ code: "custom", path: ["subjects", i, "code"], message: "Duplicate subject code" });
      }
      seen.add(key);
    });
  });

export type SemesterInput = z.infer<typeof semesterSchema>;