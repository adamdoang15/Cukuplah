# Cukuplah

**cukup hari ini, tenang masa depan** — aplikasi manajemen keuangan keluarga (*mobile-first* & responsif) berbasis Next.js App Router, Tailwind CSS, dan Supabase.

## Fitur Utama
- **Dompet Bersama Keluarga:** Pencatatan uang masuk & keluar dengan jejak penginput, akses tertutup khusus akun yang ditambahkan oleh Kepala Keluarga.
- **Target Tabungan (*Sinking Funds*):** Alokasi dana dari saldo utama ke target kebutuhan, penarikan kembali, dan pemakaian langsung.
- **Anggaran Bulanan & Transaksi Rutin:** Batas belanja per kategori dengan indikator status (*Aman*, *Waspada*, *Melebihi Batas*) serta jadwal rutin otomatis (`AUTO`) dan pengingat (`REMINDER`).
- **Laporan & Grafik:** Tren arus kas 6 bulan, proporsi pengeluaran per kategori, porsi ditabung, dan kontribusi anggota.

## Setup Lokal

1. **Install dependencies:**
   ```bash
   bun install
   ```

2. **Siapkan environment variables:**
   Salin `.env.example` menjadi `.env.local` dan isi kredensial proyek Supabase Anda:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `CRON_SECRET`
   - *(Opsional)* `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` untuk rate limiting, cron lock, dan cache Redis (semua key otomatis memakai prefix `cukuplah:` sehingga aman berbagi instance Redis dengan aplikasi lain)
   - *(Opsional)* `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, & `VAPID_SUBJECT` untuk Web Push Notification keluarga (generate gratis dengan `bun x web-push generate-vapid-keys`)

3. **Jalankan migrasi database di Supabase SQL Editor secara berurutan:**
   1. `supabase/migrations/0001_initial_schema.sql`
   2. `supabase/migrations/0002_ledger_rpcs.sql`
   3. `supabase/migrations/0003_fix_public_grants.sql`
   4. `supabase/migrations/0004_security_hardening.sql`
   5. `supabase/migrations/0005_performance_indexes_and_rpcs.sql`
   6. `supabase/migrations/0006_push_subscriptions.sql`
   7. `supabase/migrations/0007_delete_savings_goal_rpc.sql`
   8. `supabase/migrations/0008_update_expense_categories.sql`
   9. `supabase/migrations/0009_family_assets.sql`

4. **Jalankan server development:**
   ```bash
   bun run dev
   ```

## Tips Deploy Produksi (Vercel)
- Samakan region **Vercel Functions** (mis. Singapore `sin1`), **Supabase**, dan **Upstash Redis** agar latensi di Indonesia tetap rendah.
- Untuk mengetes kecepatan asli di HP secara lokal, jalankan `bun run build && bun run start` (bukan `bun run dev`).

## Verifikasi Build
```bash
bun x tsc --noEmit
bun run lint
bun x next build --webpack
```
