/**
 * POST /api/guide/generate
 *
 * Protected Learning Guide generator (Free Tier Only).
 * - Requires authenticated Supabase session
 * - Checks 90-day Supabase cache BEFORE consuming quota or calling AI
 * - Enforces per-user burst rate limit and daily guide quota
 * - Validates AI output strictly with Zod
 * - Never exposes API keys or internal errors
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { callAI } from "@/lib/ai/callAI";
import { buildGuidePrompt } from "@/lib/ai/prompts";
import { LearningGuideAISchema } from "@/lib/ai/schemas";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { consumeUserDailyQuota } from "@/lib/supabase/admin";
import { acquireInFlightLock, checkRateLimit } from "@/lib/security/rateLimit";

const RequestSchema = z.object({
  skillSlug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  skillName: z.string().min(1).max(200),
  competencySlug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  competencyName: z.string().min(1).max(200),
  competencyDescription: z.string().min(1).max(500),
  level: z.enum(["Strong", "Developing", "Needs Improvement", "Critical"]),
  whyThisContext: z.string().max(500).optional(),
});

export async function POST(request: NextRequest) {
  let releaseLock: (() => void) | null = null;

  try {
    // 1. Require authenticated user
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required. Please sign in to generate learning guides." },
        { status: 401 }
      );
    }

    const { user } = auth;

    // 2. Burst rate limit per user
    const burst = checkRateLimit(`guide-burst:${user.id}`, 15, 10 * 60 * 1000);
    if (!burst.allowed) {
      return NextResponse.json(
        { error: "Too many guide requests. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(burst.retryAfterSeconds) } }
      );
    }

    // 3. Parse & validate input
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request parameters.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      skillSlug,
      skillName,
      competencySlug,
      competencyName,
      competencyDescription,
      level,
      whyThisContext,
    } = parsed.data;

    // 4. Check Supabase cache FIRST (cache hits do not burn quota)
    const cached = await getCachedGuide(skillSlug, competencySlug, level);
    if (cached) {
      return NextResponse.json({ success: true, guide: cached, fromCache: true });
    }

    // 5. Prevent concurrent duplicate calls from same user bypassing daily quota
    releaseLock = acquireInFlightLock(`guide:${user.id}`);
    if (!releaseLock) {
      return NextResponse.json(
        { error: "A guide generation request is already in progress. Please wait." },
        { status: 429 }
      );
    }

    // 6. Atomically enforce per-user daily guide limit
    const quota = await consumeUserDailyQuota(user.id, "guide");
    if (!quota.allowed) {
      return NextResponse.json(
        {
          success: false,
          guide: getDegradedGuide(competencyName, level),
          fromCache: false,
          degraded: true,
          notice: `Daily AI guide limit reached (${quota.limit}/day). Showing a foundational study outline.`,
        },
        { status: 429 }
      );
    }

    // 7. Generate from Gemini Free Tier
    const { systemPrompt, userPrompt } = buildGuidePrompt(
      skillName,
      competencyName,
      competencyDescription,
      level,
      whyThisContext ?? "Identified as a primary gap in assessment results"
    );

    const result = await callAI<unknown>({
      systemPrompt,
      userPrompt,
      temperature: 0.2,
      maxOutputTokens: 2500,
      expectJSON: true,
    });

    if (!result.success || !result.data) {
      return NextResponse.json({
        success: false,
        guide: getDegradedGuide(competencyName, level),
        fromCache: false,
        degraded: true,
        notice: "AI generation is temporarily unavailable. Showing a foundational study outline.",
      });
    }

    // 8. Validate strict schema
    const validated = LearningGuideAISchema.safeParse(result.data);
    if (!validated.success) {
      console.error("[guide/generate] Schema validation failed:", validated.error.message);
      return NextResponse.json({
        success: false,
        guide: getDegradedGuide(competencyName, level),
        fromCache: false,
        degraded: true,
        notice: "AI output did not meet quality standards. Showing a foundational study outline.",
      });
    }

    const guide = validated.data;

    // 9. Cache to Supabase (async, non-blocking)
    cacheGuide(skillSlug, competencySlug, level, guide, result.provider).catch(() => {});

    return NextResponse.json({
      success: true,
      guide,
      fromCache: false,
      provider: result.provider,
      remainingQuota: quota.remaining,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[guide/generate] Error:", msg);
    return NextResponse.json(
      { error: "Guide generation failed. Please try again." },
      { status: 500 }
    );
  } finally {
    if (releaseLock) releaseLock();
  }
}

// ─── Cache helpers ───────────────────────────────────────────

async function getCachedGuide(skillSlug: string, competencySlug: string, level: string) {
  try {
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const admin = createAdminClient();
    if (!admin) return null;

    const { data } = await admin
      .from("learning_guide_cache")
      .select("content")
      .eq("skill_slug", skillSlug)
      .eq("competency_slug", competencySlug)
      .eq("level", level)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (!data?.content) return null;
    try {
      return typeof data.content === "string" ? JSON.parse(data.content) : data.content;
    } catch {
      return null;
    }
  } catch {
    return null;
  }
}

async function cacheGuide(
  skillSlug: string,
  competencySlug: string,
  level: string,
  guide: unknown,
  aiModel: string
) {
  try {
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const admin = createAdminClient();
    if (!admin) return;

    await admin.from("learning_guide_cache").upsert(
      {
        skill_slug: skillSlug,
        competency_slug: competencySlug,
        level,
        content: JSON.stringify(guide),
        generated_by: aiModel,
        expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      },
      { onConflict: "skill_slug,competency_slug,level" }
    );
  } catch (err) {
    console.error("[guide/generate] Cache write failed:", err instanceof Error ? err.message : "unknown");
  }
}

// Minimal degraded guide when AI is unavailable
function getDegradedGuide(competencyName: string, level: string) {
  return {
    topic_title: competencyName,
    why_this: `Your assessment identified ${competencyName} as a ${level} area. Strengthening this competency will have a direct impact on your proficiency.`,
    key_concepts: [
      { concept: "Core Principles", explanation: "The foundational rules that govern this competency area." },
      { concept: "Common Applications", explanation: "How this competency is applied in practical, real-world scenarios." },
      { concept: "Typical Mistakes", explanation: "Patterns that beginners commonly get wrong in this area." },
      { concept: "Best Practices", explanation: "Established standards followed by experienced practitioners." },
    ],
    study_steps: [
      { order: "First", title: "Build Conceptual Understanding", description: "Search for introductory explanations of the core concepts listed above. Focus on understanding the 'why' before the 'how'." },
      { order: "Next", title: "Practice with Real Examples", description: "Find worked examples and practice problems. Try to replicate solutions independently before checking answers." },
      { order: "Last", title: "Apply to a Small Project", description: "Create a small, self-contained project that specifically exercises this competency. Review what you built critically." },
    ],
    suggested_resource_types: ["official documentation", "beginner tutorials", "practice exercises", "worked examples"],
    search_queries: [
      `${competencyName} beginner guide`,
      `${competencyName} common mistakes`,
      `${competencyName} practice exercises`,
      `how to improve ${competencyName}`,
    ],
    practice_tasks: [
      { id: "pt-1", title: "Teach it back", description: "Write a 3-paragraph explanation of this competency as if teaching someone with no background." },
      { id: "pt-2", title: "Find 3 examples", description: "Find 3 real-world examples of this competency applied well and identify what makes each one effective." },
      { id: "pt-3", title: "Identify your specific gap", description: "Write down the 3 specific sub-topics within this competency where you felt most uncertain during the assessment." },
    ],
    estimated_time: "4 to 8 hours",
    mini_quiz: [
      { id: "mq-1", question: `What is the most important foundational concept in ${competencyName}?`, options: ["Understanding the core principles", "Memorizing formulas", "Copying existing solutions", "Avoiding difficult problems"], correctIndex: 0, explanation: "Strong foundational understanding enables flexible application in novel situations." },
      { id: "mq-2", question: "Which learning approach is most effective for skill gaps?", options: ["Reading passively", "Watching videos only", "Active practice with feedback", "Theoretical study alone"], correctIndex: 2, explanation: "Active practice with feedback (deliberate practice) is the most evidence-backed method for skill acquisition." },
      { id: "mq-3", question: "How often should you revisit material when closing a skill gap?", options: ["Once, at the beginning", "Only when it feels comfortable", "Spaced repetition over multiple sessions", "Never — one deep session is enough"], correctIndex: 2, explanation: "Spaced repetition significantly improves long-term retention compared to massed practice." },
    ],
  };
}
