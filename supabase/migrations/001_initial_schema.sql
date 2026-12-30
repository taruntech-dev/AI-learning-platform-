-- ============================================================
-- MIGRATION 001: Initial Schema
-- SkillGap AI - Supabase / PostgreSQL
-- ALL tables have Row Level Security (RLS) enabled
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- PROFILES
-- Extends Supabase auth.users with app-specific fields
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name         TEXT NOT NULL DEFAULT '',
  email             TEXT NOT NULL DEFAULT '',
  avatar_url        TEXT,

  -- Consent & legal compliance (DPDP Act)
  terms_version     TEXT NOT NULL DEFAULT '2.1',
  privacy_version   TEXT NOT NULL DEFAULT '2.1',
  consent_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  age_confirmed     BOOLEAN NOT NULL DEFAULT FALSE,

  -- Usage tracking
  assessment_count_today  INTEGER NOT NULL DEFAULT 0,
  guide_count_today       INTEGER NOT NULL DEFAULT 0,
  last_usage_reset        DATE NOT NULL DEFAULT CURRENT_DATE,

  -- Account state
  is_waitlisted     BOOLEAN NOT NULL DEFAULT FALSE,
  is_admin          BOOLEAN NOT NULL DEFAULT FALSE,

  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Service role can manage all profiles"
  ON public.profiles FOR ALL
  USING (auth.role() = 'service_role');

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- WAITLIST
-- Captures signups when MAX_ACTIVE_USERS is reached
-- ============================================================
CREATE TABLE IF NOT EXISTS public.waitlist (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email       TEXT NOT NULL UNIQUE,
  full_name   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages waitlist"
  ON public.waitlist FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================================
-- SKILLS
-- The 20 human-reviewed core skills + AI-generated custom ones
-- ============================================================
CREATE TABLE IF NOT EXISTS public.skills (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug              TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  category          TEXT NOT NULL,
  description       TEXT NOT NULL DEFAULT '',
  is_seeded         BOOLEAN NOT NULL DEFAULT FALSE,
  is_high_stakes    BOOLEAN NOT NULL DEFAULT FALSE,
  is_popular        BOOLEAN NOT NULL DEFAULT FALSE,
  framework_version INTEGER NOT NULL DEFAULT 1,
  cached_at         TIMESTAMPTZ,
  expires_at        TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Skills are publicly readable"
  ON public.skills FOR SELECT
  USING (TRUE);

CREATE POLICY "Service role manages skills"
  ON public.skills FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================================
-- COMPETENCIES
-- Individual competency domains within a skill
-- ============================================================
CREATE TABLE IF NOT EXISTS public.competencies (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  skill_id    UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  slug        TEXT NOT NULL,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  weight      INTEGER NOT NULL DEFAULT 5 CHECK (weight BETWEEN 1 AND 10),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.competencies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Competencies are publicly readable"
  ON public.competencies FOR SELECT
  USING (TRUE);

-- ============================================================
-- ASSESSMENTS
-- One record per assessment session
-- ============================================================
CREATE TABLE IF NOT EXISTS public.assessments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_id        UUID NOT NULL REFERENCES public.skills(id),
  goal            TEXT NOT NULL DEFAULT 'Personal Development',
  self_level      TEXT NOT NULL DEFAULT 'Not sure',
  status          TEXT NOT NULL DEFAULT 'in_progress'
                  CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  overall_score   NUMERIC(5,2),
  question_count  INTEGER NOT NULL DEFAULT 0,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own assessments"
  ON public.assessments FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- QUESTIONS
-- Generated assessment questions (cached after two-pass verification)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.questions (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id       UUID REFERENCES public.assessments(id) ON DELETE CASCADE,
  competency_id       UUID NOT NULL REFERENCES public.competencies(id),
  skill_id            UUID NOT NULL REFERENCES public.skills(id),
  question_type       TEXT NOT NULL DEFAULT 'mcq'
                      CHECK (question_type IN ('mcq', 'short_answer', 'scenario', 'coding', 'writing')),
  difficulty          TEXT NOT NULL DEFAULT 'Intermediate'
                      CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  prompt              TEXT NOT NULL,
  code_snippet        TEXT,
  options             JSONB,            -- For MCQ: array of option strings
  correct_index       INTEGER,          -- For MCQ: 0-based index
  rubric              JSONB,            -- For open-ended: AI-generated rubric
  explanation         TEXT,
  is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
  is_flagged          BOOLEAN NOT NULL DEFAULT FALSE,
  framework_version   INTEGER NOT NULL DEFAULT 1,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read questions for their assessments"
  ON public.questions FOR SELECT
  USING (
    assessment_id IN (
      SELECT id FROM public.assessments WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Service role manages questions"
  ON public.questions FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================================
-- RESPONSES
-- User's answers to assessment questions
-- ============================================================
CREATE TABLE IF NOT EXISTS public.responses (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id   UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id     UUID NOT NULL REFERENCES public.questions(id),
  competency_id   UUID NOT NULL REFERENCES public.competencies(id),
  answer_text     TEXT,                 -- For open-ended responses
  selected_index  INTEGER,              -- For MCQ responses
  is_correct      BOOLEAN,              -- For MCQ: deterministic
  score           NUMERIC(3,2),         -- 0.00 to 1.00
  rubric_matches  JSONB,                -- From AI rubric grading
  ai_explanation  TEXT,                 -- AI's grading explanation
  grading_model   TEXT,                 -- Which AI model graded this
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own responses"
  ON public.responses FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- COMPETENCY SCORES
-- Historical per-competency scores (enables tracking over time)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.competency_scores (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_id   UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  skill_id        UUID NOT NULL REFERENCES public.skills(id),
  competency_id   UUID NOT NULL REFERENCES public.competencies(id),
  score           NUMERIC(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100),
  level           TEXT NOT NULL CHECK (level IN ('Strong', 'Developing', 'Needs Improvement', 'Critical')),
  confidence      TEXT NOT NULL DEFAULT 'Normal' CHECK (confidence IN ('Low', 'Normal', 'High')),
  question_count  INTEGER NOT NULL DEFAULT 0,
  recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.competency_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own competency scores"
  ON public.competency_scores FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role manages competency scores"
  ON public.competency_scores FOR ALL
  USING (auth.role() = 'service_role');

-- Index for fast trajectory queries
CREATE INDEX IF NOT EXISTS idx_comp_scores_user_skill
  ON public.competency_scores(user_id, skill_id, recorded_at DESC);
