import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(40),
  type: z.enum(["INCOME", "EXPENSE"]),
  icon: z.string().min(1).default("tag"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#1C4D8D"),
});

export const updateCategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(40),
  icon: z.string().min(1).default("tag"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#1C4D8D"),
});

export const createMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(60),
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(60),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, "Kata sandi saat ini minimal 6 karakter"),
    newPassword: z.string().min(6, "Kata sandi baru minimal 6 karakter"),
    confirmPassword: z.string().min(6, "Konfirmasi kata sandi minimal 6 karakter"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

export const updateFamilyNameSchema = z.object({
  familyName: z.string().trim().min(2, "Nama keluarga minimal 2 karakter").max(60),
});

export const resetMemberPasswordSchema = z.object({
  memberId: z.string().uuid("ID anggota tidak valid"),
  newPassword: z.string().min(6, "Password minimal 6 karakter").max(100),
});
