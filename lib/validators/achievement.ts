import { z } from "zod";
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENT_RESULTS } from "@/lib/enums";

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value && Number(value.slice(0, 4)) >= 1990;
}

export const achievementSchema = z
  .object({
    category: z.enum(ACHIEVEMENT_CATEGORIES, { message: "Select a category" }),
    title: z.string().trim().min(1, "Title is required").max(150, "Use at most 150 characters"),
    result: z.enum(ACHIEVEMENT_RESULTS).optional(),
    eventDate: z.string().refine((v) => v === "" || isRealDate(v), "Enter a valid date"),
  })
  .superRefine((d, ctx) => {
    // "Projects Done" needs only a title. Every other category also needs a result.
    if (d.category !== "PROJECT" && !d.result) {
      ctx.addIssue({ code: "custom", path: ["result"], message: "Select a result" });
    }
  });

export type AchievementInput = z.infer<typeof achievementSchema>;