import { z } from "zod";

export const transactionSchema = z.object({
  id: z.string().uuid().optional(),
  type: z.enum(["CASH_IN", "CASH_OUT"]),
  amount: z.coerce
    .number()
    .int("Nominal harus bilangan bulat")
    .positive("Nominal harus lebih dari Rp 0"),
  categoryId: z.string().uuid("Pilih kategori terlebih dahulu"),
  transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid"),
  note: z.string().trim().max(160, "Catatan maksimal 160 karakter").optional().default(""),
});
