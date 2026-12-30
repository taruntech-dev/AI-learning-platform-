import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase Admin Client (Server-Side Only — DANGER ZONE)
 * Uses the SERVICE ROLE KEY which bypasses RLS.
 * Only use for:
 * - Incrementing AI usage counters
 * - Checking active user count vs MAX_ACTIVE_USERS
 * - Adding users to waitlist
 * - Admin-level flagged item resolution
 *
 * NEVER expose this client or the service role key to client-side code.
 */
export function createAdminClient(): SupabaseClient | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    // Non-fatal: admin client is optional in dev without Supabase
    return null;
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Check if new sign-ups are allowed or should be routed to the waitlist.
 * Returns true if under the MAX_ACTIVE_USERS limit.
 */
export async function canSignUp(): Promise<boolean> {
  const maxUsers = parseInt(process.env.MAX_ACTIVE_USERS ?? "500", 10);
  const admin = createAdminClient();

  if (!admin) return true; // Default to allowing sign-ups if DB not configured

  const { count, error } = await admin
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("is_waitlisted", false);

  if (error || count === null) return true;

  return count < maxUsers;
}

/**
 * Add email to waitlist
 */
export async function addToWaitlist(email: string, fullName?: string): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) return false;

  const { error } = await admin
    .from("waitlist")
    .upsert({ email, full_name: fullName ?? "" }, { onConflict: "email" });

  return !error;
}

/**
 * Check if a user has exceeded their per-user daily limits.
 * Returns { allowedAssessment, allowedGuide, assessmentCount, guideCount, assessmentLimit, guideLimit }
 */
export async function checkUserDailyLimits(userId: string): Promise<{
  allowedAssessment: boolean;
  allowedGuide: boolean;
  assessmentCount: number;
  guideCount: number;
  assessmentLimit: number;
  guideLimit: number;
}> {
  const assessmentLimit = parseInt(process.env.PER_USER_DAILY_ASSESSMENTS ?? "3", 10);
  const guideLimit = parseInt(process.env.PER_USER_DAILY_GUIDES ?? "10", 10);

  const admin = createAdminClient();
  if (!admin) {
    return {
      allowedAssessment: true,
      allowedGuide: true,
      assessmentCount: 0,
      guideCount: 0,
      assessmentLimit,
      guideLimit,
    };
  }

  const { data, error } = await admin
    .from("profiles")
    .select("assessment_count_today, guide_count_today, last_usage_reset")
    .eq("id", userId)
    .single();

  if (error || !data) {
    return {
      allowedAssessment: true,
      allowedGuide: true,
      assessmentCount: 0,
      guideCount: 0,
      assessmentLimit,
      guideLimit,
    };
  }

  // Reset counters if last reset was before today
  const today = new Date().toISOString().slice(0, 10);
  if (data.last_usage_reset !== today) {
    await admin
      .from("profiles")
      .update({
        assessment_count_today: 0,
        guide_count_today: 0,
        last_usage_reset: today,
      })
      .eq("id", userId);

    return {
      allowedAssessment: true,
      allowedGuide: true,
      assessmentCount: 0,
      guideCount: 0,
      assessmentLimit,
      guideLimit,
    };
  }

  return {
    allowedAssessment: data.assessment_count_today < assessmentLimit,
    allowedGuide: data.guide_count_today < guideLimit,
    assessmentCount: data.assessment_count_today,
    guideCount: data.guide_count_today,
    assessmentLimit,
    guideLimit,
  };
}

/**
 * Atomically consume one assessment or guide quota unit for a user.
 * Uses a Postgres RPC when available to prevent concurrent requests bypassing limits.
 */
export async function consumeUserDailyQuota(
  userId: string,
  kind: "assessment" | "guide"
): Promise<{ allowed: boolean; remaining: number; limit: number }> {
  const limit =
    kind === "assessment"
      ? parseInt(process.env.PER_USER_DAILY_ASSESSMENTS ?? "3", 10)
      : parseInt(process.env.PER_USER_DAILY_GUIDES ?? "10", 10);

  const admin = createAdminClient();
  if (!admin) {
    return { allowed: true, remaining: limit, limit };
  }

  // Prefer atomic RPC if present (created in migration 004)
  const rpcName =
    kind === "assessment" ? "consume_user_assessment_quota" : "consume_user_guide_quota";
  const { data: rpcData, error: rpcError } = await admin.rpc(rpcName, {
    p_user_id: userId,
    p_daily_limit: limit,
  });

  if (!rpcError && typeof rpcData === "boolean") {
    return { allowed: rpcData, remaining: rpcData ? Math.max(0, limit - 1) : 0, limit };
  }

  // Fallback check-and-increment when RPC is not yet deployed
  const limits = await checkUserDailyLimits(userId);
  if (kind === "assessment") {
    if (!limits.allowedAssessment) return { allowed: false, remaining: 0, limit };
    const next = limits.assessmentCount + 1;
    await admin
      .from("profiles")
      .update({ assessment_count_today: next })
      .eq("id", userId);
    return { allowed: true, remaining: Math.max(0, limit - next), limit };
  }

  if (!limits.allowedGuide) return { allowed: false, remaining: 0, limit };
  const next = limits.guideCount + 1;
  await admin
    .from("profiles")
    .update({ guide_count_today: next })
    .eq("id", userId);
  return { allowed: true, remaining: Math.max(0, limit - next), limit };
}
