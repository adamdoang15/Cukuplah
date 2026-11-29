-- ==========================================
-- DELETE / ARCHIVE SAVINGS GOAL (ATOMIC)
-- ==========================================
CREATE OR REPLACE FUNCTION public.delete_savings_goal(p_goal_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_goal savings_goals%ROWTYPE;
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_goal FROM savings_goals WHERE id = p_goal_id FOR UPDATE;
  IF v_goal.id IS NULL OR NOT public.is_family_member(v_goal.family_id) THEN
    RAISE EXCEPTION 'Target tabungan tidak ditemukan atau akses ditolak';
  END IF;

  IF v_goal.status = 'ARCHIVED' THEN
    RETURN;
  END IF;

  -- Kembalikan sisa saldo tabungan ke Saldo Utama secara atomik
  IF v_goal.current_amount > 0 THEN
    PERFORM public._apply_ledger_delta(
      v_goal.family_id,
      'SAVINGS_WITHDRAW',
      v_goal.current_amount,
      v_goal.id,
      1
    );

    INSERT INTO transactions (
      family_id, type, amount, savings_goal_id, transaction_date, note, created_by
    ) VALUES (
      v_goal.family_id,
      'SAVINGS_WITHDRAW',
      v_goal.current_amount,
      v_goal.id,
      (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE,
      'Pengembalian saldo (hapus target ' || v_goal.name || ')',
      v_caller
    );
  END IF;

  -- Nonaktifkan jadwal rutin yang terhubung ke target ini
  UPDATE recurring_transactions
  SET is_active = FALSE
  WHERE family_id = v_goal.family_id
    AND savings_goal_id = v_goal.id
    AND is_active = TRUE;

  -- Soft-archive jika sudah punya riwayat transaksi, hard-delete jika masih kosong
  IF EXISTS (SELECT 1 FROM transactions WHERE savings_goal_id = v_goal.id) THEN
    UPDATE savings_goals
    SET status = 'ARCHIVED',
        updated_at = NOW()
    WHERE id = v_goal.id;
  ELSE
    DELETE FROM savings_goals WHERE id = v_goal.id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_savings_goal(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_savings_goal(UUID) TO authenticated;
