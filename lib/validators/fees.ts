import { z } from "zod";
import { YES_NO } from "@/lib/enums";

const rupees = z
  .number({ message: "Enter an amount in whole rupees" })
  .int("Whole rupees only")
  .min(0, "Cannot be negative")
  .max(10_000_000, "Amount is too large");

export const feesSchema = z.object({
  tuition: rupees,
  hostel: rupees,
  breakage: rupees,
  scholarship: rupees,
  amountPaid: rupees,
  busRoute: z.string().trim().max(100, "Too long"),
  boardingPoint: z.string().trim().max(100, "Too long"),
  busFee: rupees,
  busPaid: z.enum(YES_NO, { message: "Select Yes or No" }),
});

export type FeesInput = z.infer<typeof feesSchema>;