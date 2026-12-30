-- ============================================================
-- MIGRATION 002: Learning Guides & Paths
-- ============================================================

-- ============================================================
-- LEARNING PATHS
-- Ordered list of gap topics to study, per assessment
-- ============================================================
CREATE TABLE IF NOT EXISTS public.learning_paths (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_id   UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  skill_id        UUID NOT NULL REFERENCES public.skills(id),
  gap_topics      JSONB NOT NULL DEFAULT '[]',  -- Ordered array of {competency_id, priority, why_this}
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own learning paths"
  ON public.learning_paths FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- LEARNING GUIDES
-- Cached strict-JSON AI-generated study guides per competency
-- Each guide is cached per (skill_slug, competency_slug, level)
-- Expires after 90 days, versioned
-- ============================================================
CREATE TABLE IF NOT EXISTS public.learning_guides (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  skill_slug      TEXT NOT NULL,
  competency_slug TEXT NOT NULL,
  level           TEXT NOT NULL CHECK (level IN ('Strong', 'Developing', 'Needs Improvement', 'Critical')),
  guide_json      JSONB NOT NULL,       -- Full strict learning guide JSON
  version         INTEGER NOT NULL DEFAULT 1,
  ai_model        TEXT NOT NULL DEFAULT 'gemini',
  is_flagged      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '90 days'),

  -- Unique cache key per skill + competency + level
  CONSTRAINT uq_guide_cache UNIQUE (skill_slug, competency_slug, level)
);

ALTER TABLE public.learning_guides ENABLE ROW LEVEL SECURITY;

-- Guides are globally readable (cache shared across users to minimize AI calls)
CREATE POLICY "Learning guides are publicly readable"
  ON public.learning_guides FOR SELECT
  USING (TRUE);

CREATE POLICY "Service role manages learning guides"
  ON public.learning_guides FOR ALL
  USING (auth.role() = 'service_role');

-- Partial index for efficient cache lookup (non-expired, non-flagged)
CREATE INDEX IF NOT EXISTS idx_guides_cache_key
  ON public.learning_guides(skill_slug, competency_slug, level)
  WHERE is_flagged = FALSE AND expires_at > NOW();

-- ============================================================
-- COMPLETED ITEMS
-- Tracks checked study steps and practice tasks per user per guide
-- ============================================================
CREATE TABLE IF NOT EXISTS public.completed_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  guide_id    UUID NOT NULL REFERENCES public.learning_guides(id) ON DELETE CASCADE,
  item_type   TEXT NOT NULL CHECK (item_type IN ('study_step', 'practice_task', 'mini_quiz')),
  item_index  INTEGER NOT NULL,         -- Position index within guide
  item_id     TEXT,                     -- item ID from the guide JSON
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_completed_item UNIQUE (user_id, guide_id, item_type, item_index)
);

ALTER TABLE public.completed_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own completed items"
  ON public.completed_items FOR ALL
  USING (auth.uid() = user_id);
