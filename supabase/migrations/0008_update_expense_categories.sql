-- ==========================================
-- 1. MIGRATE EXISTING FAMILIES' EXPENSE CATEGORIES
-- ==========================================
DO $$
DECLARE
  v_fam RECORD;
  v_cat RECORD;
BEGIN
  FOR v_fam IN SELECT id FROM families LOOP
    -- Rename kategori lama secara aman (menjaga ID transaksi & budget lama)
    UPDATE categories
    SET name = 'Makan & Minum', icon = 'utensils', color = '#EA580C'
    WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Makanan & Dapur'
      AND NOT EXISTS (SELECT 1 FROM categories WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Makan & Minum');

    UPDATE categories
    SET icon = 'receipt', color = '#D97706'
    WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Tagihan & Utilitas';

    UPDATE categories
    SET icon = 'car', color = '#2563EB'
    WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Transportasi';

    UPDATE categories
    SET icon = 'heart-pulse', color = '#E11D48'
    WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Kesehatan';

    UPDATE categories
    SET name = 'Pendidikan & Anak', icon = 'graduation-cap', color = '#4F46E5'
    WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Pendidikan'
      AND NOT EXISTS (SELECT 1 FROM categories WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Pendidikan & Anak');

    UPDATE categories
    SET name = 'Belanja & Gaya Hidup', icon = 'shopping-bag', color = '#9333EA'
    WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Belanja Rumah Tangga'
      AND NOT EXISTS (SELECT 1 FROM categories WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Belanja & Gaya Hidup');

    UPDATE categories
    SET icon = 'hand-heart', color = '#0D9488'
    WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Sosial & Sedekah';

    UPDATE categories
    SET icon = 'more-horizontal', color = '#64748B'
    WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = 'Lainnya';

    -- Tambahkan kategori baru yang belum ada
    FOR v_cat IN
      SELECT * FROM (VALUES
        ('Makan & Minum', 'utensils', '#EA580C'),
        ('Tagihan & Utilitas', 'receipt', '#D97706'),
        ('Transportasi', 'car', '#2563EB'),
        ('Kebutuhan Rumah', 'home', '#0F766E'),
        ('Kesehatan', 'heart-pulse', '#E11D48'),
        ('Pendidikan & Anak', 'graduation-cap', '#4F46E5'),
        ('Belanja & Gaya Hidup', 'shopping-bag', '#9333EA'),
        ('Sosial & Sedekah', 'hand-heart', '#0D9488'),
        ('Cicilan', 'credit-card', '#475569'),
        ('Lainnya', 'more-horizontal', '#64748B')
      ) AS t(name, icon, color)
    LOOP
      INSERT INTO categories (family_id, name, type, icon, color)
      SELECT v_fam.id, v_cat.name, 'EXPENSE', v_cat.icon, v_cat.color
      WHERE NOT EXISTS (
        SELECT 1 FROM categories
        WHERE family_id = v_fam.id AND type = 'EXPENSE' AND name = v_cat.name
      );
    END LOOP;
  END LOOP;
END $$;

-- ==========================================
-- 2. UPDATE DEFAULT CATEGORIES FOR NEW FAMILIES
-- ==========================================
CREATE OR REPLACE FUNCTION public.create_family_with_defaults(p_family_name TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_family_id UUID;
  v_code TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF NULLIF(TRIM(p_family_name), '') IS NULL THEN
    RAISE EXCEPTION 'Nama keluarga wajib diisi';
  END IF;

  LOOP
    v_code := 'FAM-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 4));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM families WHERE invite_code = v_code);
  END LOOP;

  INSERT INTO families (name, invite_code, main_balance, created_by)
  VALUES (TRIM(p_family_name), v_code, 0, v_user_id)
  RETURNING id INTO v_family_id;

  INSERT INTO family_members (family_id, user_id)
  VALUES (v_family_id, v_user_id);

  INSERT INTO categories (family_id, name, type, icon, color) VALUES
    (v_family_id, 'Gaji', 'INCOME', 'briefcase', '#059669'),
    (v_family_id, 'Bisnis / Tambahan', 'INCOME', 'trending-up', '#0284C7'),
    (v_family_id, 'Hadiah / Lainnya', 'INCOME', 'gift', '#7C3AED'),
    (v_family_id, 'Makan & Minum', 'EXPENSE', 'utensils', '#EA580C'),
    (v_family_id, 'Tagihan & Utilitas', 'EXPENSE', 'receipt', '#D97706'),
    (v_family_id, 'Transportasi', 'EXPENSE', 'car', '#2563EB'),
    (v_family_id, 'Kebutuhan Rumah', 'EXPENSE', 'home', '#0F766E'),
    (v_family_id, 'Kesehatan', 'EXPENSE', 'heart-pulse', '#E11D48'),
    (v_family_id, 'Pendidikan & Anak', 'EXPENSE', 'graduation-cap', '#4F46E5'),
    (v_family_id, 'Belanja & Gaya Hidup', 'EXPENSE', 'shopping-bag', '#9333EA'),
    (v_family_id, 'Sosial & Sedekah', 'EXPENSE', 'hand-heart', '#0D9488'),
    (v_family_id, 'Cicilan', 'EXPENSE', 'credit-card', '#475569'),
    (v_family_id, 'Lainnya', 'EXPENSE', 'more-horizontal', '#64748B');

  RETURN v_family_id;
END;
$$;
