-- Family assets & depreciation tracking
CREATE TABLE IF NOT EXISTS family_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('GOLD', 'VEHICLE', 'PROPERTY', 'ELECTRONIC', 'INVESTMENT', 'OTHER')),
  purchase_price BIGINT NOT NULL CHECK (purchase_price > 0),
  purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
  annual_depreciation_pct NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (annual_depreciation_pct >= 0 AND annual_depreciation_pct <= 100),
  market_value BIGINT CHECK (market_value IS NULL OR market_value >= 0),
  note TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_family_assets_family_created
  ON family_assets(family_id, created_at DESC);

ALTER TABLE family_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Family members manage family_assets"
  ON family_assets FOR ALL
  USING (public.is_family_member(family_id))
  WITH CHECK (public.is_family_member(family_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE family_assets TO authenticated, service_role;
