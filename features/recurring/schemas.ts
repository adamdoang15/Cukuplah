import { z } from "zod";

export const createRecurringSchema = z.object({
  title: z.string().trim().min(2, "Nama jadwal minimal 2 karakter").max(60),
  type: z.enum(["CASH_IN", "CASH_OUT", "SAVINGS_DEPOSIT"]),
  amount: z.coerce
    .number()
    .int("Nominal harus bilangan bulat")
    .positive("Nominal harus lebih dari Rp 0"),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  savingsGoalId: z.string().uuid().optional().or(z.literal("")),
  frequency: z.enum(["WEEKLY", "MONTHLY", "YEARLY"]),
  executionMode: z.enum(["AUTO", "REMINDER"]),
  nextRunDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid"),
});

export const confirmRecurringSchema = z.object({
  recurringId: z.string().uuid(),
  actualAmount: z.coerce
    .number()
    .int("Nominal harus bilangan bulat")
    .positive("Nominal harus lebih dari Rp 0"),
});
