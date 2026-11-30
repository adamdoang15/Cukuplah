import { z } from "zod";

export const assetSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Nama aset minimal 2 karakter").max(60),
  category: z.enum(["GOLD", "VEHICLE", "PROPERTY", "ELECTRONIC", "INVESTMENT", "OTHER"]),
  purchasePrice: z.coerce
    .number()
    .int("Harga beli harus bilangan bulat")
    .positive("Harga beli harus lebih dari Rp 0"),
  purchaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid"),
  annualDepreciationPct: z.coerce
    .number()
    .min(0, "Penyusutan minimal 0%")
    .max(100, "Penyusutan maksimal 100%"),
  marketValue: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(String(v).replace(/\D/g, ""))),
    z.number().int().min(0, "Nilai pasar tidak boleh negatif").nullable(),
  ),
  note: z.string().trim().max(120).optional().or(z.literal("")),
});
