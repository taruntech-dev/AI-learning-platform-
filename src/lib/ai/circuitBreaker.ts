/**
 * Circuit Breaker & Daily Quota Guard
 *
 * Before every AI call, checks the daily request count
 * against configurable limits (set below free-tier hard limits).
 *
 * On quota exhaustion or 429 errors, falls back gracefully.
 * Uses in-memory counters as fast cache, with Supabase as persistent store.
 *
 * Server-side only.
 */

type AIProvider = "gemini" | "groq";

// In-memory cache for fast lookups (avoids a DB call on every AI request)
const memoryCache: Record<
  string,
  { count: number; errors: number; date: string }
> = {};

function getTodayKey(provider: AIProvider): string {
  return `${provider}:${new Date().toISOString().slice(0, 10)}`;
}

/**
 * Get the configured daily limit for a provider.
 * Set conservatively below the real free-tier hard limit to prevent 429s.
 */
function getDailyLimit(provider: AIProvider): number {
  if (provider === "gemini") {
    return parseInt(process.env.DAILY_AI_REQUEST_LIMIT_GEMINI ?? "1200", 10);
  }
  return parseInt(process.env.DAILY_AI_REQUEST_LIMIT_GROQ ?? "1000", 10);
}

/**
 * Check if provider has capacity left and increment counter atomically.
 * Returns true if the call is allowed, false if quota is exhausted.
 */
export async function checkAndIncrementUsage(provider: AIProvider): Promise<boolean> {
  const key = getTodayKey(provider);
  const limit = getDailyLimit(provider);

  // Initialize memory cache for today if not present
  if (!memoryCache[key]) {
    memoryCache[key] = { count: 0, errors: 0, date: key };
  }

  // Fast in-memory check
  if (memoryCache[key].count >= limit) {
    console.warn(`[CircuitBreaker] ${provider} daily quota reached (${memoryCache[key].count}/${limit})`);
    return false;
  }

  // Warn at 80% threshold
  if (memoryCache[key].count >= limit * 0.8) {
    console.warn(`[CircuitBreaker] ${provider} usage at ${Math.round((memoryCache[key].count / limit) * 100)}% of daily limit`);
  }

  // Increment
  memoryCache[key].count += 1;

  // Persist to Supabase asynchronously (fire-and-forget to not block the AI call)
  persistToSupabase(provider).catch(() => {
    // Non-critical: memory cache is the source of truth for current session
  });

  return true;
}

/**
 * Record an AI error (for /admin monitoring and circuit breaker logic)
 */
export async function recordAIError(provider: AIProvider, errorMessage: string): Promise<void> {
  const key = getTodayKey(provider);

  if (memoryCache[key]) {
    memoryCache[key].errors += 1;
  }

  console.error(`[CircuitBreaker] ${provider} error: ${errorMessage}`);

  // Persist error to Supabase asynchronously
  persistToSupabase(provider, true, errorMessage).catch(() => {});
}

/**
 * Async Supabase persistence of usage counters
 * This is fire-and-forget — never blocks the AI call path
 */
async function persistToSupabase(
  provider: AIProvider,
  isError = false,
  errorMsg?: string
): Promise<void> {
  try {
    // Dynamic import to avoid loading Supabase client in environments where it is not configured
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const supabase = createAdminClient();

    if (!supabase) return; // Admin client not available (env vars not set)

    await supabase.rpc("increment_ai_usage", {
      p_provider: provider,
      p_is_error: isError,
      p_error_msg: errorMsg ?? null,
    });
  } catch {
    // Silently fail — memory cache handles rate limiting for the current process
  }
}

/**
 * Get today's usage summary for the /admin dashboard
 */
export function getMemoryUsageSummary() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    gemini: memoryCache[`gemini:${today}`] ?? { count: 0, errors: 0 },
    groq: memoryCache[`groq:${today}`] ?? { count: 0, errors: 0 },
    limits: {
      gemini: getDailyLimit("gemini"),
      groq: getDailyLimit("groq"),
    },
  };
}
