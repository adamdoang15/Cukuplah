import { z } from "zod";

export const savingsGoalSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Nama target minimal 2 karakter").max(60),
  targetAmount: z.coerce
    .number()
    .int("Target harus bilangan bulat")
    .positive("Target nominal harus lebih dari Rp 0"),
  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  icon: z.string().min(1).default("piggy-bank"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#1C4D8D"),
});

export const savingsTransferSchema = z.object({
  type: z.enum(["SAVINGS_DEPOSIT", "SAVINGS_WITHDRAW", "SAVINGS_EXPENSE"]),
  savingsGoalId: z.string().uuid("Pilih target tabungan terlebih dahulu"),
  amount: z.coerce
    .number()
    .int("Nominal harus bilangan bulat")
    .positive("Nominal harus lebih dari Rp 0"),
  transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().trim().max(160).optional().default(""),
});
