import { z } from "zod";

export const upsertBudgetSchema = z.object({
  categoryId: z.string().uuid("Pilih kategori pengeluaran"),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2024),
  limitAmount: z.coerce
    .number()
    .int("Nominal harus bilangan bulat")
    .positive("Pagu harus lebih dari Rp 0"),
});
