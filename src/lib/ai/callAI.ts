/**
 * callAI() — Unified AI Provider Abstraction (Free Tier Only)
 *
 * Server-side only. Never import in client components.
 *
 * Policy:
 *   - Uses Google Gemini Free Tier model ONLY by default (`gemini-1.5-flash`)
 *   - Never enables paid billing or switches silently to paid services
 *   - API key read ONLY from server env var `GEMINI_API_KEY`
 *   - User PII (name, email, user ID) is NEVER passed in prompts
 *   - Sanitizes errors so API keys are never logged or returned
 */

import { checkAndIncrementUsage, recordAIError } from "./circuitBreaker";

export interface AICallOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;        // Defaults to 0.2
  maxOutputTokens?: number;    // Defaults to 2048
  expectJSON?: boolean;        // Whether to parse the response as JSON
}

export interface AICallResult<T = string> {
  success: boolean;
  data: T | null;
  provider: "gemini" | "cached" | "degraded";
  error?: string;
  errorCode?: "missing_key" | "quota_exceeded" | "rate_limited" | "api_error" | "parse_error";
  rawText?: string;
}

const DEFAULT_FREE_GEMINI_MODEL = "gemini-1.5-flash";

// Allowlist eligible free-tier Gemini models so paid-only models cannot be selected accidentally
const ALLOWED_FREE_TIER_MODELS = new Set([
  "gemini-1.5-flash",
  "gemini-1.5-flash-8b",
  "gemini-2.0-flash-lite",
]);

function getGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (configured && ALLOWED_FREE_TIER_MODELS.has(configured)) {
    return configured;
  }
  return DEFAULT_FREE_GEMINI_MODEL;
}

/**
 * Remove any potential secret/key fragments from error strings before logging.
 */
function sanitizeErrorMessage(message: string): string {
  return message
    .replace(/key=[^&\s"']+/gi, "key=[REDACTED]")
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED_KEY]")
    .slice(0, 240);
}

/**
 * Main AI abstraction — Gemini Free Tier ONLY.
 * Never throws. Never silently falls back to another/paid provider.
 */
export async function callAI<T = string>(
  options: AICallOptions
): Promise<AICallResult<T>> {
  const geminiResult = await tryGemini<T>(options);
  if (geminiResult.success) return geminiResult;

  return {
    success: false,
    data: null,
    provider: "degraded",
    error: geminiResult.error ?? "AI generation is temporarily unavailable.",
    errorCode: geminiResult.errorCode ?? "api_error",
  };
}

/**
 * Call Google Gemini API (Free Tier Only)
 */
async function tryGemini<T>(options: AICallOptions): Promise<AICallResult<T>> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      success: false,
      data: null,
      provider: "gemini",
      error: "AI generation is temporarily unavailable (API not configured).",
      errorCode: "missing_key",
    };
  }

  // Check conservative global daily usage quota before calling Gemini
  const allowed = await checkAndIncrementUsage("gemini");
  if (!allowed) {
    return {
      success: false,
      data: null,
      provider: "gemini",
      error: "Daily free-tier AI quota reached. Please try again later.",
      errorCode: "quota_exceeded",
    };
  }

  try {
    const model = getGeminiModel();
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const body = {
      contents: [
        { role: "user", parts: [{ text: options.systemPrompt + "\n\n" + options.userPrompt }] },
      ],
      generationConfig: {
        temperature: options.temperature ?? 0.2,
        maxOutputTokens: options.maxOutputTokens ?? 2048,
        responseMimeType: options.expectJSON ? "application/json" : "text/plain",
      },
    };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Send key via header instead of URL query string so it never appears in URL/proxy logs
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });

    if (response.status === 429) {
      await recordAIError("gemini", "Rate limit or free-tier quota exceeded (429)");
      return {
        success: false,
        data: null,
        provider: "gemini",
        error: "Free-tier AI rate limit reached. Please try again shortly.",
        errorCode: "rate_limited",
      };
    }

    if (!response.ok) {
      const safeStatus = `HTTP ${response.status}`;
      await recordAIError("gemini", safeStatus);
      return {
        success: false,
        data: null,
        provider: "gemini",
        error: `AI generation is temporarily unavailable (${safeStatus}).`,
        errorCode: "api_error",
      };
    }

    const json = await response.json();
    const rawText: string = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!rawText) {
      return {
        success: false,
        data: null,
        provider: "gemini",
        error: "AI returned an empty response.",
        errorCode: "parse_error",
      };
    }

    if (options.expectJSON) {
      const parsed = safeParseJSON<T>(rawText);
      if (!parsed.success) {
        return {
          success: false,
          data: null,
          provider: "gemini",
          error: "Failed to parse AI JSON response.",
          errorCode: "parse_error",
          rawText,
        };
      }
      return { success: true, data: parsed.data, provider: "gemini" };
    }

    return { success: true, data: rawText as T, provider: "gemini" };
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : "Unknown error";
    const safeMsg = sanitizeErrorMessage(rawMsg);
    await recordAIError("gemini", safeMsg);
    return {
      success: false,
      data: null,
      provider: "gemini",
      error: "AI generation is temporarily unavailable.",
      errorCode: "api_error",
    };
  }
}

/**
 * Safely parse JSON from AI responses that may have markdown code fences
 */
function safeParseJSON<T>(text: string): { success: boolean; data: T | null } {
  try {
    const cleaned = text
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned) as T;
    return { success: true, data: parsed };
  } catch {
    try {
      const parsed = JSON.parse(text) as T;
      return { success: true, data: parsed };
    } catch {
      return { success: false, data: null };
    }
  }
}
