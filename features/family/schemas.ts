import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter").max(128, "Password maksimal 128 karakter"),
});

export const createFamilySchema = z.object({
  familyName: z.string().trim().min(2, "Nama keluarga minimal 2 karakter").max(60),
});
