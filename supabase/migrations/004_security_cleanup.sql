-- ============================================================
-- MIGRATION 004: Security Cleanup & Atomic Quota Enforcement
-- Run this in the Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Remove legacy custom signup RPC that wrote directly to auth.users
DROP FUNCTION IF EXISTS public.register_user(TEXT, TEXT, TEXT);

-- 2. Lock down legacy public.user_credentials table (no longer used by frontend)
--    If table exists, revoke anon/authenticated access so password hashes cannot be read.
DO $$
BEGIN
  IF to_regclass('public.user_credentials') IS NOT NULL THEN
    REVOKE ALL ON TABLE public.user_credentials FROM anon, authenticated;
    ALTER TABLE public.user_credentials ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

-- Optional: after verifying all users exist in auth.users and taking a backup:
-- DROP TABLE IF EXISTS public.user_credentials;

-- 3. Fix existing onboarding_submissions row(s) with NULL user_id by linking via auth.users email
DO $$
BEGIN
  IF to_regclass('public.onboarding_submissions') IS NOT NULL THEN
    UPDATE public.onboarding_submissions os
    SET user_id = u.id
    FROM auth.users u
    WHERE os.user_id IS NULL
      AND os.email IS NOT NULL
      AND LOWER(os.email) = LOWER(u.email);
  END IF;
END $$;

-- 4. Atomic per-user daily assessment quota RPC (prevents concurrent race conditions)
CREATE OR REPLACE FUNCTION public.consume_user_assessment_quota(
  p_user_id UUID,
  p_daily_limit INTEGER DEFAULT 3
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INTEGER;
BEGIN
  -- Reset stale counter first if date rolled over
  UPDATE public.profiles
  SET
    assessment_count_today = 0,
    guide_count_today = 0,
    last_usage_reset = CURRENT_DATE
  WHERE id = p_user_id
    AND last_usage_reset < CURRENT_DATE;

  -- Atomically increment ONLY if still below daily limit
  UPDATE public.profiles
  SET assessment_count_today = assessment_count_today + 1
  WHERE id = p_user_id
    AND assessment_count_today < p_daily_limit;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_user_assessment_quota(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_user_assessment_quota(UUID, INTEGER) TO service_role;

-- 5. Atomic per-user daily guide quota RPC (prevents concurrent race conditions)
CREATE OR REPLACE FUNCTION public.consume_user_guide_quota(
  p_user_id UUID,
  p_daily_limit INTEGER DEFAULT 10
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INTEGER;
BEGIN
  UPDATE public.profiles
  SET
    assessment_count_today = 0,
    guide_count_today = 0,
    last_usage_reset = CURRENT_DATE
  WHERE id = p_user_id
    AND last_usage_reset < CURRENT_DATE;

  UPDATE public.profiles
  SET guide_count_today = guide_count_today + 1
  WHERE id = p_user_id
    AND guide_count_today < p_daily_limit;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_user_guide_quota(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_user_guide_quota(UUID, INTEGER) TO service_role;

-- 6. Ensure assessment_cache & question_bank exist with proper RLS
CREATE TABLE IF NOT EXISTS public.assessment_cache (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  skill_slug   TEXT NOT NULL,
  self_level   TEXT NOT NULL,
  goal         TEXT NOT NULL,
  competencies JSONB NOT NULL DEFAULT '[]'::jsonb,
  questions    JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at   TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
  CONSTRAINT uq_assessment_cache_key UNIQUE (skill_slug, self_level, goal)
);

ALTER TABLE public.assessment_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Assessment cache readable by authenticated users" ON public.assessment_cache;
CREATE POLICY "Assessment cache readable by authenticated users"
  ON public.assessment_cache FOR SELECT
  USING (auth.role() IN ('authenticated', 'service_role'));

DROP POLICY IF EXISTS "Service role manages assessment cache" ON public.assessment_cache;
CREATE POLICY "Service role manages assessment cache"
  ON public.assessment_cache FOR ALL
  USING (auth.role() = 'service_role');

CREATE TABLE IF NOT EXISTS public.question_bank (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  skill_slug    TEXT NOT NULL,
  competency_id TEXT,
  difficulty    TEXT NOT NULL DEFAULT 'Intermediate'
                CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  prompt        TEXT NOT NULL,
  code_snippet  TEXT,
  options       JSONB NOT NULL,
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  explanation   TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.question_bank ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Question bank readable by authenticated users" ON public.question_bank;
CREATE POLICY "Question bank readable by authenticated users"
  ON public.question_bank FOR SELECT
  USING (auth.role() IN ('authenticated', 'service_role'));

DROP POLICY IF EXISTS "Service role manages question bank" ON public.question_bank;
CREATE POLICY "Service role manages question bank"
  ON public.question_bank FOR ALL
  USING (auth.role() = 'service_role');

-- 7. Tighten flagged_items / contact_inquiries RLS if tables exist
DO $$
BEGIN
  IF to_regclass('public.flagged_items') IS NOT NULL THEN
    ALTER TABLE public.flagged_items ENABLE ROW LEVEL SECURITY;
  END IF;
  IF to_regclass('public.contact_inquiries') IS NOT NULL THEN
    ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;
