-- ============================================================
-- MIGRATION 005: Fix Remaining Live RLS Holes
-- Found by auditing live Supabase project aaxsekqfzrbcpvhmozjt
-- Run in Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Enable RLS on signups and skills (currently disabled!)
ALTER TABLE public.signups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

-- 2. Drop overly permissive legacy SELECT policies on assessment_cache & question_bank
--    (Postgres ORs permissive policies, so USING (true) bypassed the authenticated-only policy)
DROP POLICY IF EXISTS "Anyone can read assessment cache" ON public.assessment_cache;
DROP POLICY IF EXISTS "Anyone can read question bank" ON public.question_bank;

-- 3. Drop legacy public INSERT policy on deprecated user_credentials
DROP POLICY IF EXISTS "Anyone can insert credentials on registration" ON public.user_credentials;

-- 4. Lock down INSERT policies so users can only insert rows belonging to themselves
DROP POLICY IF EXISTS "Authenticated users can insert onboarding" ON public.onboarding_submissions;
CREATE POLICY "Authenticated users can insert onboarding"
  ON public.onboarding_submissions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert quiz sessions" ON public.quiz_sessions;
CREATE POLICY "Users can insert quiz sessions"
  ON public.quiz_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert quiz answers" ON public.quiz_answers;
CREATE POLICY "Users can insert quiz answers"
  ON public.quiz_answers FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.quiz_sessions qs
      WHERE qs.id = quiz_answers.session_id
        AND qs.user_id = auth.uid()
    )
  );

-- 5. Restrict custom skill inserts to authenticated users only
DROP POLICY IF EXISTS "Anyone can insert custom skill" ON public.skills;
CREATE POLICY "Authenticated users can insert custom skill"
  ON public.skills FOR INSERT
  WITH CHECK (auth.role() IN ('authenticated', 'service_role'));
