/**
 * POST /api/assessment/start
 *
 * Protected assessment generator (Free Tier Only).
 * - Requires authenticated Supabase session (Bearer token or auth cookie)
 * - Enforces per-user concurrency lock, burst rate limit, and daily quota
 * - Checks 24-hour Supabase `assessment_cache` before calling Gemini
 * - Validates AI output strictly with Zod
 * - Falls back to Supabase `question_bank` if AI is unavailable or quota-limited
 * - Never exposes API keys or internal provider errors
 */

import { NextRequest, NextResponse } from "next/server";
import {
  StartAssessmentInputSchema,
  AssessmentResponseSchema,
  CompetencyFrameworkSchema,
} from "@/lib/ai/schemas";
import { callAI } from "@/lib/ai/callAI";
import { buildFrameworkPrompt, buildAssessmentPrompt } from "@/lib/ai/prompts";
import { verifyQuestions } from "@/lib/ai/verifier";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { createAdminClient, consumeUserDailyQuota } from "@/lib/supabase/admin";
import { acquireInFlightLock, checkRateLimit } from "@/lib/security/rateLimit";

type Competency = { id: string; name: string; description: string; weight: number };

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export async function POST(request: NextRequest) {
  let releaseLock: (() => void) | null = null;

  try {
    // 1. Require authenticated user
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required. Please sign in to start an assessment." },
        { status: 401 }
      );
    }

    const { user } = auth;

    // 2. Burst rate limit per user (prevent rapid spam)
    const burst = checkRateLimit(`assessment-burst:${user.id}`, 10, 10 * 60 * 1000);
    if (!burst.allowed) {
      return NextResponse.json(
        { error: "Too many assessment requests. Please wait a few minutes and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(burst.retryAfterSeconds) },
        }
      );
    }

    // 3. Parse & validate request body
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = StartAssessmentInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request parameters.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { skillSlug, goal, selfLevel, customSkillName } = parsed.data;
    const skillName = (customSkillName?.trim() || skillSlug.replace(/-/g, " ")).slice(0, 120);

    // 4. Prevent simultaneous requests from the same user bypassing daily quota
    releaseLock = acquireInFlightLock(`assessment:${user.id}`);
    if (!releaseLock) {
      return NextResponse.json(
        { error: "An assessment request is already in progress. Please wait for it to finish." },
        { status: 429 }
      );
    }

    // 5. Check 24h Supabase cache FIRST (does not consume Gemini quota)
    const cached = await getCachedAssessment(skillSlug, selfLevel, goal);
    if (cached) {
      return NextResponse.json({
        success: true,
        provider: "cached",
        fromCache: true,
        fallback: false,
        competencies: cached.competencies,
        questions: cached.questions,
        totalQuestions: cached.questions.length,
      });
    }

    // 6. Atomically enforce per-user daily AI assessment limit
    const quota = await consumeUserDailyQuota(user.id, "assessment");
    if (!quota.allowed) {
      // Allow user to continue using predefined question bank when daily AI quota is exhausted
      const bankFallback = await getQuestionBankFallback(skillSlug, skillName, selfLevel);
      if (bankFallback) {
        return NextResponse.json({
          success: true,
          provider: "question_bank",
          fromCache: false,
          fallback: true,
          notice: `Daily AI generation limit reached (${quota.limit}/day). Serving questions from the verified question bank.`,
          competencies: bankFallback.competencies,
          questions: bankFallback.questions,
          totalQuestions: bankFallback.questions.length,
        });
      }

      return NextResponse.json(
        {
          error: `You have reached your daily AI assessment limit (${quota.limit}/day). Please try again tomorrow.`,
        },
        { status: 429 }
      );
    }

    // 7. Generate competency framework via Gemini Free Tier
    const { systemPrompt: fwSystem, userPrompt: fwUser } = buildFrameworkPrompt(
      skillName,
      goal
    );

    const frameworkResult = await callAI<unknown[]>({
      systemPrompt: fwSystem,
      userPrompt: fwUser,
      temperature: 0.2,
      maxOutputTokens: 1024,
      expectJSON: true,
    });

    let competencies: Competency[] = [];
    if (frameworkResult.success && frameworkResult.data) {
      const fwValidation = CompetencyFrameworkSchema.safeParse(frameworkResult.data);
      if (fwValidation.success) {
        competencies = fwValidation.data;
      }
    }

    if (competencies.length === 0) {
      competencies = getGenericCompetencies(skillName);
    }

    // 8. Generate assessment questions via Gemini Free Tier
    const { systemPrompt: qSystem, userPrompt: qUser } = buildAssessmentPrompt(
      skillName,
      goal,
      selfLevel,
      competencies
    );

    const questionResult = await callAI<{ questions: unknown[] }>({
      systemPrompt: qSystem,
      userPrompt: qUser,
      temperature: 0.2,
      maxOutputTokens: 3000,
      expectJSON: true,
    });

    let questions: unknown[] = [];

    if (questionResult.success && questionResult.data) {
      const qValidation = AssessmentResponseSchema.safeParse(questionResult.data);
      if (qValidation.success) {
        // Optional two-pass verification (disabled by default to preserve free-tier 15 RPM limit)
        if (process.env.ENABLE_TWO_PASS_VERIFIER === "true") {
          const { verified } = await verifyQuestions(
            qValidation.data.questions,
            async () => []
          );
          questions = verified.length > 0 ? verified : qValidation.data.questions;
        } else {
          questions = qValidation.data.questions;
        }
      }
    }

    // 9. If AI failed / rate-limited / returned invalid JSON -> fall back to Supabase question_bank
    if (questions.length === 0) {
      const bankFallback = await getQuestionBankFallback(skillSlug, skillName, selfLevel);
      if (bankFallback) {
        return NextResponse.json({
          success: true,
          provider: "question_bank",
          fromCache: false,
          fallback: true,
          notice: "AI generation is temporarily unavailable. Using the predefined question bank.",
          competencies: bankFallback.competencies,
          questions: bankFallback.questions,
          totalQuestions: bankFallback.questions.length,
        });
      }

      return NextResponse.json(
        {
          error:
            "AI generation is temporarily unavailable and no fallback questions exist for this skill yet. Please try again later.",
        },
        { status: 503 }
      );
    }

    // 10. Cache validated AI assessment in Supabase (non-blocking)
    cacheAssessment(skillSlug, selfLevel, goal, competencies, questions).catch(() => {});

    return NextResponse.json({
      success: true,
      provider: questionResult.provider,
      fromCache: false,
      fallback: false,
      remainingQuota: quota.remaining,
      competencies,
      questions,
      totalQuestions: questions.length,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[assessment/start] Error:", msg);
    return NextResponse.json(
      { error: "Failed to start assessment. Please try again." },
      { status: 500 }
    );
  } finally {
    if (releaseLock) releaseLock();
  }
}

// ─── Supabase cache helpers ──────────────────────────────────────────────────

async function getCachedAssessment(
  skillSlug: string,
  selfLevel: string,
  goal: string
): Promise<{ competencies: Competency[]; questions: unknown[] } | null> {
  try {
    const admin = createAdminClient();
    if (!admin) return null;

    const cacheKey = `${skillSlug}:${selfLevel}:${goal}`;
    const { data, error } = await admin
      .from("assessment_cache")
      .select("competencies, questions, expires_at")
      .eq("cache_key", cacheKey)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    if (!Array.isArray(data.questions) || data.questions.length === 0) return null;

    return {
      competencies: Array.isArray(data.competencies) ? (data.competencies as Competency[]) : [],
      questions: data.questions,
    };
  } catch {
    return null;
  }
}

async function cacheAssessment(
  skillSlug: string,
  selfLevel: string,
  goal: string,
  competencies: Competency[],
  questions: unknown[]
): Promise<void> {
  try {
    const admin = createAdminClient();
    if (!admin) return;

    const cacheKey = `${skillSlug}:${selfLevel}:${goal}`;
    await admin.from("assessment_cache").upsert(
      {
        cache_key: cacheKey,
        provider: "gemini",
        competencies,
        questions,
        expires_at: new Date(Date.now() + CACHE_TTL_MS).toISOString(),
      },
      { onConflict: "cache_key" }
    );
  } catch (err) {
    console.warn("[assessment/start] Cache write skipped:", err instanceof Error ? err.message : "unknown");
  }
}

// ─── Question bank fallback helper ───────────────────────────────────────────

async function getQuestionBankFallback(
  skillSlug: string,
  skillName: string,
  selfLevel: string
): Promise<{ competencies: Competency[]; questions: unknown[] } | null> {
  try {
    const admin = createAdminClient();
    if (!admin) return null;

    let query = admin
      .from("question_bank")
      .select("*")
      .eq("skill_slug", skillSlug)
      .limit(15);

    if (selfLevel === "Beginner" || selfLevel === "Intermediate" || selfLevel === "Advanced") {
      query = query.eq("difficulty", selfLevel);
    }

    let { data, error } = await query;

    // Retry without difficulty filter if no difficulty-specific items exist
    if (!error && (!data || data.length === 0)) {
      const retry = await admin
        .from("question_bank")
        .select("*")
        .eq("skill_slug", skillSlug)
        .limit(15);
      data = retry.data;
      error = retry.error;
    }

    if (error || !data || data.length === 0) return null;

    const competencies = getGenericCompetencies(skillName);
    const questions = data.map((row: Record<string, unknown>, idx: number) => {
      const difficulty =
        row.difficulty === "Beginner" || row.difficulty === "Intermediate" || row.difficulty === "Advanced"
          ? row.difficulty
          : "Intermediate";

      return {
        competency_id:
          typeof row.competency_id === "string" && row.competency_id.length > 0
            ? row.competency_id
            : typeof row.competency === "string" && row.competency.length > 0
            ? row.competency
            : competencies[idx % competencies.length].id,
        question_type: "mcq",
        difficulty,
        prompt: String(row.prompt ?? row.question ?? ""),
        code_snippet: typeof row.code_snippet === "string" ? row.code_snippet : null,
        options: Array.isArray(row.options) ? row.options.slice(0, 4).map(String) : [],
        correct_index: typeof row.correct_index === "number" ? row.correct_index : 0,
        explanation: String(row.explanation ?? "Review the core concept for this question."),
      };
    }).filter((q) => q.prompt.length >= 5 && q.options.length === 4);

    if (questions.length === 0) return null;

    return { competencies, questions };
  } catch {
    return null;
  }
}

// Generic fallback competency framework
function getGenericCompetencies(skillName: string): Competency[] {
  return [
    { id: "comp-1", name: "Foundational Concepts", description: `Core principles and theoretical foundations of ${skillName}`, weight: 7 },
    { id: "comp-2", name: "Applied Practice", description: `Practical application and hands-on execution of ${skillName} tasks`, weight: 9 },
    { id: "comp-3", name: "Problem Solving", description: `Diagnosing and resolving complex challenges using ${skillName}`, weight: 8 },
    { id: "comp-4", name: "Critical Evaluation", description: `Assessing quality, accuracy, and effectiveness within ${skillName}`, weight: 7 },
    { id: "comp-5", name: "Communication & Collaboration", description: `Communicating ${skillName} ideas clearly to diverse audiences`, weight: 6 },
    { id: "comp-6", name: "Continuous Improvement", description: `Self-directed growth and keeping current in ${skillName}`, weight: 5 },
  ];
}
