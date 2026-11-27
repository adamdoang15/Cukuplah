-- ==========================================
-- SECURITY HARDENING FOR RPCs & FUNCTIONS
-- ==========================================

-- 1. Hapus fungsi gabung kode undangan (pendaftaran tertutup)
DROP FUNCTION IF EXISTS public.join_family_by_code(TEXT);

-- 2. Perketat create_ledger_transaction (wajib auth.uid() atau service_role + cek kepemilikan kategori)
CREATE OR REPLACE FUNCTION public.create_ledger_transaction(
  p_family_id UUID,
  p_type transaction_type,
  p_amount BIGINT,
  p_category_id UUID DEFAULT NULL,
  p_savings_goal_id UUID DEFAULT NULL,
  p_transaction_date DATE DEFAULT CURRENT_DATE,
  p_note TEXT DEFAULT NULL,
  p_recurring_id UUID DEFAULT NULL,
  p_actor_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_jwt_role TEXT := current_setting('request.jwt.claim.role', true);
  v_actor UUID := COALESCE(v_caller, p_actor_id);
  v_tx_id UUID;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Nominal harus lebih dari 0';
  END IF;

  IF v_caller IS NULL AND v_jwt_role IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF v_caller IS NOT NULL AND NOT public.is_family_member(p_family_id) THEN
    RAISE EXCEPTION 'Akses ditolak';
  END IF;

  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Actor wajib diisi';
  END IF;

  IF p_category_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.categories WHERE id = p_category_id AND family_id = p_family_id
  ) THEN
    RAISE EXCEPTION 'Kategori tidak valid';
  END IF;

  PERFORM public._apply_ledger_delta(p_family_id, p_type, p_amount, p_savings_goal_id, 1);

  INSERT INTO transactions (
    family_id, type, amount, category_id, savings_goal_id,
    recurring_id, transaction_date, note, created_by
  ) VALUES (
    p_family_id, p_type, p_amount, p_category_id, p_savings_goal_id,
    p_recurring_id, COALESCE(p_transaction_date, CURRENT_DATE), NULLIF(TRIM(p_note), ''), v_actor
  )
  RETURNING id INTO v_tx_id;

  RETURN v_tx_id;
END;
$$;

-- 3. Perketat update_ledger_transaction (cek tipe transaksi & kepemilikan kategori)
CREATE OR REPLACE FUNCTION public.update_ledger_transaction(
  p_tx_id UUID,
  p_type transaction_type,
  p_amount BIGINT,
  p_category_id UUID DEFAULT NULL,
  p_savings_goal_id UUID DEFAULT NULL,
  p_transaction_date DATE DEFAULT CURRENT_DATE,
  p_note TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_old transactions%ROWTYPE;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Nominal harus lebih dari 0';
  END IF;

  SELECT * INTO v_old FROM transactions WHERE id = p_tx_id FOR UPDATE;
  IF v_old.id IS NULL OR NOT public.is_family_member(v_old.family_id) THEN
    RAISE EXCEPTION 'Transaksi tidak ditemukan atau akses ditolak';
  END IF;

  IF v_old.type NOT IN ('CASH_IN', 'CASH_OUT') OR p_type NOT IN ('CASH_IN', 'CASH_OUT') THEN
    RAISE EXCEPTION 'Tipe transaksi tidak dapat diubah lewat aksi ini';
  END IF;

  IF p_category_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.categories WHERE id = p_category_id AND family_id = v_old.family_id
  ) THEN
    RAISE EXCEPTION 'Kategori tidak valid';
  END IF;

  PERFORM public._apply_ledger_delta(v_old.family_id, v_old.type, v_old.amount, v_old.savings_goal_id, -1);
  PERFORM public._apply_ledger_delta(v_old.family_id, p_type, p_amount, p_savings_goal_id, 1);

  UPDATE transactions
  SET type = p_type,
      amount = p_amount,
      category_id = p_category_id,
      savings_goal_id = p_savings_goal_id,
      transaction_date = COALESCE(p_transaction_date, v_old.transaction_date),
      note = NULLIF(TRIM(p_note), ''),
      updated_at = NOW()
  WHERE id = p_tx_id;

  RETURN p_tx_id;
END;
$$;

-- 4. Cabut hak eksekusi PUBLIC / anon & kunci helper internal _apply_ledger_delta
REVOKE ALL ON FUNCTION public._apply_ledger_delta(UUID, transaction_type, BIGINT, UUID, INT) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.create_family_with_defaults(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_family_with_defaults(TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.create_ledger_transaction(UUID, transaction_type, BIGINT, UUID, UUID, DATE, TEXT, UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_ledger_transaction(UUID, transaction_type, BIGINT, UUID, UUID, DATE, TEXT, UUID, UUID) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.update_ledger_transaction(UUID, transaction_type, BIGINT, UUID, UUID, DATE, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_ledger_transaction(UUID, transaction_type, BIGINT, UUID, UUID, DATE, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.delete_ledger_transaction(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_ledger_transaction(UUID) TO authenticated;
