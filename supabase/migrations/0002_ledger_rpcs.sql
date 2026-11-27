-- ==========================================
-- 1. CREATE FAMILY WITH DEFAULT CATEGORIES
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
    (v_family_id, 'Makanan & Dapur', 'EXPENSE', 'utensils', '#EA580C'),
    (v_family_id, 'Tagihan & Utilitas', 'EXPENSE', 'zap', '#D97706'),
    (v_family_id, 'Transportasi', 'EXPENSE', 'car', '#2563EB'),
    (v_family_id, 'Pendidikan', 'EXPENSE', 'graduation-cap', '#4F46E5'),
    (v_family_id, 'Kesehatan', 'EXPENSE', 'heart-pulse', '#E11D48'),
    (v_family_id, 'Belanja Rumah Tangga', 'EXPENSE', 'shopping-bag', '#9333EA'),
    (v_family_id, 'Sosial & Sedekah', 'EXPENSE', 'hand-heart', '#0D9488'),
    (v_family_id, 'Lainnya', 'EXPENSE', 'tag', '#64748B');

  RETURN v_family_id;
END;
$$;

-- ==========================================
-- 2. JOIN FAMILY BY INVITE CODE
-- ==========================================
CREATE OR REPLACE FUNCTION public.join_family_by_code(p_invite_code TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_family_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT id INTO v_family_id
  FROM families
  WHERE UPPER(invite_code) = UPPER(TRIM(p_invite_code));

  IF v_family_id IS NULL THEN
    RAISE EXCEPTION 'Kode undangan keluarga tidak ditemukan';
  END IF;

  INSERT INTO family_members (family_id, user_id)
  VALUES (v_family_id, v_user_id)
  ON CONFLICT (family_id, user_id) DO NOTHING;

  RETURN v_family_id;
END;
$$;

-- ==========================================
-- 3. INTERNAL ATOMIC LEDGER HELPER
-- ==========================================
CREATE OR REPLACE FUNCTION public._apply_ledger_delta(
  p_family_id UUID,
  p_type transaction_type,
  p_amount BIGINT,
  p_savings_goal_id UUID,
  p_sign INT -- +1 apply, -1 revert
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_main_balance BIGINT;
  v_goal_current BIGINT;
  v_goal_target BIGINT;
  v_delta BIGINT := p_amount * p_sign;
BEGIN
  SELECT main_balance INTO v_main_balance
  FROM families WHERE id = p_family_id FOR UPDATE;

  IF v_main_balance IS NULL THEN
    RAISE EXCEPTION 'Workspace keluarga tidak ditemukan';
  END IF;

  IF p_type = 'CASH_IN' THEN
    IF v_main_balance + v_delta < 0 THEN
      RAISE EXCEPTION 'Saldo Utama tidak mencukupi untuk operasi ini';
    END IF;
    UPDATE families SET main_balance = main_balance + v_delta WHERE id = p_family_id;

  ELSIF p_type = 'CASH_OUT' THEN
    IF v_main_balance - v_delta < 0 THEN
      RAISE EXCEPTION 'Saldo Utama tidak mencukupi untuk pengeluaran ini';
    END IF;
    UPDATE families SET main_balance = main_balance - v_delta WHERE id = p_family_id;

  ELSIF p_type = 'SAVINGS_DEPOSIT' THEN
    SELECT current_amount, target_amount INTO v_goal_current, v_goal_target
    FROM savings_goals WHERE id = p_savings_goal_id AND family_id = p_family_id FOR UPDATE;
    IF v_goal_current IS NULL THEN
      RAISE EXCEPTION 'Pos tabungan tidak ditemukan';
    END IF;
    IF v_main_balance - v_delta < 0 OR v_goal_current + v_delta < 0 THEN
      RAISE EXCEPTION 'Saldo tidak mencukupi untuk setoran tabungan';
    END IF;
    UPDATE families SET main_balance = main_balance - v_delta WHERE id = p_family_id;
    UPDATE savings_goals
    SET current_amount = current_amount + v_delta,
        status = CASE
          WHEN status = 'ARCHIVED' THEN 'ARCHIVED'::goal_status
          WHEN current_amount + v_delta >= v_goal_target THEN 'COMPLETED'::goal_status
          ELSE 'ACTIVE'::goal_status
        END,
        updated_at = NOW()
    WHERE id = p_savings_goal_id;

  ELSIF p_type = 'SAVINGS_WITHDRAW' THEN
    SELECT current_amount, target_amount INTO v_goal_current, v_goal_target
    FROM savings_goals WHERE id = p_savings_goal_id AND family_id = p_family_id FOR UPDATE;
    IF v_goal_current IS NULL THEN
      RAISE EXCEPTION 'Pos tabungan tidak ditemukan';
    END IF;
    IF v_goal_current - v_delta < 0 OR v_main_balance + v_delta < 0 THEN
      RAISE EXCEPTION 'Saldo pos tabungan atau kas utama tidak mencukupi';
    END IF;
    UPDATE families SET main_balance = main_balance + v_delta WHERE id = p_family_id;
    UPDATE savings_goals
    SET current_amount = current_amount - v_delta,
        status = CASE
          WHEN status = 'ARCHIVED' THEN 'ARCHIVED'::goal_status
          WHEN current_amount - v_delta >= v_goal_target THEN 'COMPLETED'::goal_status
          ELSE 'ACTIVE'::goal_status
        END,
        updated_at = NOW()
    WHERE id = p_savings_goal_id;

  ELSIF p_type = 'SAVINGS_EXPENSE' THEN
    SELECT current_amount, target_amount INTO v_goal_current, v_goal_target
    FROM savings_goals WHERE id = p_savings_goal_id AND family_id = p_family_id FOR UPDATE;
    IF v_goal_current IS NULL THEN
      RAISE EXCEPTION 'Pos tabungan tidak ditemukan';
    END IF;
    IF v_goal_current - v_delta < 0 THEN
      RAISE EXCEPTION 'Saldo pos tabungan tidak mencukupi untuk belanja pos';
    END IF;
    UPDATE savings_goals
    SET current_amount = current_amount - v_delta,
        status = CASE
          WHEN status = 'ARCHIVED' THEN 'ARCHIVED'::goal_status
          WHEN current_amount - v_delta >= v_goal_target THEN 'COMPLETED'::goal_status
          ELSE 'ACTIVE'::goal_status
        END,
        updated_at = NOW()
    WHERE id = p_savings_goal_id;
  END IF;
END;
$$;

-- ==========================================
-- 4. PUBLIC ATOMIC LEDGER RPCs
-- ==========================================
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
  v_actor UUID := COALESCE(v_caller, p_actor_id);
  v_tx_id UUID;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Nominal harus lebih dari 0';
  END IF;

  IF v_caller IS NOT NULL AND NOT public.is_family_member(p_family_id) THEN
    RAISE EXCEPTION 'Akses ditolak';
  END IF;

  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Actor wajib diisi';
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

CREATE OR REPLACE FUNCTION public.delete_ledger_transaction(p_tx_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_old transactions%ROWTYPE;
BEGIN
  SELECT * INTO v_old FROM transactions WHERE id = p_tx_id FOR UPDATE;
  IF v_old.id IS NULL OR NOT public.is_family_member(v_old.family_id) THEN
    RAISE EXCEPTION 'Transaksi tidak ditemukan atau akses ditolak';
  END IF;

  PERFORM public._apply_ledger_delta(v_old.family_id, v_old.type, v_old.amount, v_old.savings_goal_id, -1);
  DELETE FROM transactions WHERE id = p_tx_id;
END;
$$;
