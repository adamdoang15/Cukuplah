-- ==========================================
-- 1. PERFORMANCE INDEXES
-- ==========================================
DROP INDEX IF EXISTS idx_transactions_family_date;

CREATE INDEX IF NOT EXISTS idx_transactions_family_date_created
  ON transactions(family_id, transaction_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_family_type_date
  ON transactions(family_id, type, transaction_date DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_family_savings_date
  ON transactions(family_id, savings_goal_id, transaction_date DESC, created_at DESC)
  WHERE savings_goal_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_recurring_date_uniq
  ON transactions(recurring_id, transaction_date)
  WHERE recurring_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_family_members_user_id
  ON family_members(user_id);

-- ==========================================
-- 2. RLS INITPLAN OPTIMIZATION
-- ==========================================
CREATE OR REPLACE FUNCTION public.is_family_member(target_family_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.family_members
    WHERE family_id = target_family_id
      AND user_id = (SELECT auth.uid())
  );
$$;

DROP POLICY IF EXISTS "Users can view profiles in same family or self" ON profiles;
CREATE POLICY "Users can view profiles in same family or self"
  ON profiles FOR SELECT
  USING (
    id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM family_members fm1
      JOIN family_members fm2 ON fm1.family_id = fm2.family_id
      WHERE fm1.user_id = (SELECT auth.uid()) AND fm2.user_id = profiles.id
    )
  );

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- ==========================================
-- 3. AGGREGATION RPCs (SECURITY INVOKER)
-- ==========================================
CREATE OR REPLACE FUNCTION public.get_dashboard_cashflow(
  p_family_id UUID,
  p_start DATE,
  p_end DATE
)
RETURNS TABLE(cash_in BIGINT, cash_out BIGINT)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT
    COALESCE(SUM(amount) FILTER (WHERE type = 'CASH_IN'), 0)::BIGINT AS cash_in,
    COALESCE(SUM(amount) FILTER (WHERE type = 'CASH_OUT'), 0)::BIGINT AS cash_out
  FROM transactions
  WHERE family_id = p_family_id
    AND transaction_date BETWEEN p_start AND p_end
    AND type IN ('CASH_IN', 'CASH_OUT');
$$;

CREATE OR REPLACE FUNCTION public.get_budget_spent_by_category(
  p_family_id UUID,
  p_start DATE,
  p_end DATE
)
RETURNS TABLE(category_id UUID, spent BIGINT)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT
    category_id,
    COALESCE(SUM(amount), 0)::BIGINT AS spent
  FROM transactions
  WHERE family_id = p_family_id
    AND type = 'CASH_OUT'
    AND category_id IS NOT NULL
    AND transaction_date BETWEEN p_start AND p_end
  GROUP BY category_id;
$$;

CREATE OR REPLACE FUNCTION public.get_analytics_summary(
  p_family_id UUID,
  p_start DATE,
  p_end DATE,
  p_trend_start DATE,
  p_trend_end DATE
)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  WITH period_tx AS (
    SELECT t.type, t.amount, t.category_id, t.created_by
    FROM transactions t
    WHERE t.family_id = p_family_id
      AND t.transaction_date BETWEEN p_start AND p_end
  ),
  totals AS (
    SELECT
      COALESCE(SUM(amount) FILTER (WHERE type = 'CASH_IN'), 0)::BIGINT AS cash_in,
      COALESCE(SUM(amount) FILTER (WHERE type = 'CASH_OUT'), 0)::BIGINT AS cash_out,
      COALESCE(SUM(amount) FILTER (WHERE type = 'SAVINGS_DEPOSIT'), 0)::BIGINT AS savings_deposit
    FROM period_tx
  ),
  breakdown AS (
    SELECT
      CASE
        WHEN pt.type = 'SAVINGS_EXPENSE' THEN 'savings_realization'
        ELSE COALESCE(pt.category_id::TEXT, 'other')
      END AS id,
      CASE
        WHEN pt.type = 'SAVINGS_EXPENSE' THEN 'Pemakaian Tabungan'
        ELSE COALESCE(c.name, 'Lainnya')
      END AS name,
      CASE
        WHEN pt.type = 'SAVINGS_EXPENSE' THEN '#D97706'
        ELSE COALESCE(c.color, '#64748B')
      END AS color,
      SUM(pt.amount)::BIGINT AS amount
    FROM period_tx pt
    LEFT JOIN categories c ON c.id = pt.category_id
    WHERE pt.type IN ('CASH_OUT', 'SAVINGS_EXPENSE')
    GROUP BY 1, 2, 3
    ORDER BY amount DESC
  ),
  members_agg AS (
    SELECT
      created_by AS user_id,
      COUNT(*)::INT AS count,
      COALESCE(SUM(amount), 0)::BIGINT AS total
    FROM period_tx
    GROUP BY created_by
  ),
  trend_agg AS (
    SELECT
      to_char(transaction_date, 'YYYY-MM') AS month_key,
      COALESCE(SUM(amount) FILTER (WHERE type = 'CASH_IN'), 0)::BIGINT AS cash_in,
      COALESCE(SUM(amount) FILTER (WHERE type = 'CASH_OUT'), 0)::BIGINT AS cash_out
    FROM transactions
    WHERE family_id = p_family_id
      AND transaction_date BETWEEN p_trend_start AND p_trend_end
      AND type IN ('CASH_IN', 'CASH_OUT')
    GROUP BY 1
  )
  SELECT jsonb_build_object(
    'cashIn', (SELECT cash_in FROM totals),
    'cashOut', (SELECT cash_out FROM totals),
    'savingsDeposit', (SELECT savings_deposit FROM totals),
    'breakdown', COALESCE((SELECT jsonb_agg(b) FROM breakdown b), '[]'::jsonb),
    'members', COALESCE((SELECT jsonb_agg(m) FROM members_agg m), '[]'::jsonb),
    'trend', COALESCE((SELECT jsonb_agg(tr) FROM trend_agg tr), '[]'::jsonb)
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_dashboard_cashflow(UUID, DATE, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_budget_spent_by_category(UUID, DATE, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_analytics_summary(UUID, DATE, DATE, DATE, DATE) TO authenticated;
