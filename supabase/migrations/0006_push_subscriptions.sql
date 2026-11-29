-- ==========================================
-- PUSH SUBSCRIPTIONS (PRIVATE PER USER)
-- ==========================================
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_family_user
  ON push_subscriptions(family_id, user_id);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- User hanya boleh melihat/mengelola subscription miliknya sendiri.
-- Pengiriman ke anggota keluarga dilakukan server-side via service_role.
CREATE POLICY "Users manage own push subscriptions"
  ON push_subscriptions FOR ALL
  USING (
    user_id = (SELECT auth.uid())
    AND public.is_family_member(family_id)
  )
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND public.is_family_member(family_id)
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE push_subscriptions TO authenticated, service_role;
