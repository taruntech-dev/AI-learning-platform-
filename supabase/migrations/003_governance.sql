-- ============================================================
-- MIGRATION 003: Governance Tables
-- ai_usage, flagged_items, consent_logs
-- ============================================================

-- ============================================================
-- AI USAGE
-- Daily request counters per provider (for circuit breaker)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_usage (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider        TEXT NOT NULL CHECK (provider IN ('gemini', 'groq', 'cached', 'degraded')),
  usage_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  request_count   INTEGER NOT NULL DEFAULT 0,
  error_count     INTEGER NOT NULL DEFAULT 0,
  last_error      TEXT,
  last_error_at   TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_ai_usage_provider_date UNIQUE (provider, usage_date)
);

ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

-- Only service role can write to ai_usage
CREATE POLICY "Service role manages AI usage"
  ON public.ai_usage FOR ALL
  USING (auth.role() = 'service_role');

-- Admins can read AI usage for the /admin dashboard
CREATE POLICY "Admins can read AI usage"
  ON public.ai_usage FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND is_admin = TRUE
    )
  );

-- ============================================================
-- FLAGGED ITEMS
-- User-reported problems with questions, scores, and guides
-- ============================================================
CREATE TABLE IF NOT EXISTS public.flagged_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  item_type     TEXT NOT NULL CHECK (item_type IN ('question', 'score', 'guide', 'framework')),
  item_id       TEXT NOT NULL,           -- UUID or cache key of the flagged item
  flag_reason   TEXT NOT NULL DEFAULT 'Inaccurate or misleading',
  details       TEXT,
  is_dispute    BOOLEAN NOT NULL DEFAULT FALSE,  -- "Dispute this score" requests
  original_score  NUMERIC(5,2),
  dispute_score   NUMERIC(5,2),
  resolution    TEXT,
  resolved_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.flagged_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create flag reports"
  ON public.flagged_items FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Admins manage all flagged items"
  ON public.flagged_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND is_admin = TRUE
    )
  );

-- ============================================================
-- CONSENT LOGS
-- Tracks every consent event (signup, policy updates)
-- Required by DPDP Act, 2023
-- ============================================================
CREATE TABLE IF NOT EXISTS public.consent_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type      TEXT NOT NULL CHECK (event_type IN ('signup', 'policy_update', 'age_confirmed')),
  terms_version   TEXT NOT NULL,
  privacy_version TEXT NOT NULL,
  ip_hash         TEXT,                 -- Hashed IP for audit trail (not PII)
  user_agent_hash TEXT,                 -- Hashed user agent
  consented_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.consent_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own consent logs"
  ON public.consent_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role manages consent logs"
  ON public.consent_logs FOR ALL
  USING (auth.role() = 'service_role');

-- Index for GDPR/DPDP audit queries
CREATE INDEX IF NOT EXISTS idx_consent_logs_user
  ON public.consent_logs(user_id, consented_at DESC);

-- ============================================================
-- HELPER FUNCTION: Increment AI usage counter
-- Called by server-side AI route handlers
-- ============================================================
CREATE OR REPLACE FUNCTION public.increment_ai_usage(
  p_provider TEXT,
  p_is_error BOOLEAN DEFAULT FALSE,
  p_error_msg TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.ai_usage (provider, usage_date, request_count, error_count)
  VALUES (p_provider, CURRENT_DATE, 1, CASE WHEN p_is_error THEN 1 ELSE 0 END)
  ON CONFLICT (provider, usage_date)
  DO UPDATE SET
    request_count = public.ai_usage.request_count + 1,
    error_count = public.ai_usage.error_count + CASE WHEN p_is_error THEN 1 ELSE 0 END,
    last_error = CASE WHEN p_is_error THEN p_error_msg ELSE public.ai_usage.last_error END,
    last_error_at = CASE WHEN p_is_error THEN NOW() ELSE public.ai_usage.last_error_at END,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- HELPER FUNCTION: Reset daily assessment/guide quotas
-- Run daily via cron or Supabase scheduled function
-- ============================================================
CREATE OR REPLACE FUNCTION public.reset_daily_quotas()
RETURNS VOID AS $$
BEGIN
  UPDATE public.profiles
  SET
    assessment_count_today = 0,
    guide_count_today = 0,
    last_usage_reset = CURRENT_DATE
  WHERE last_usage_reset < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
