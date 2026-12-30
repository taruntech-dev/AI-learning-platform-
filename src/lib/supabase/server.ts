import { createClient, SupabaseClient, User } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Extract a Supabase access token from an Authorization header or auth cookie.
 */
function extractBearerToken(request?: Request): string | null {
  if (!request) return null;
  const authHeader = request.headers.get("authorization") ?? request.headers.get("Authorization");
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

/**
 * Best-effort extraction of access_token from a Supabase JS auth cookie.
 * Supports standard single-cookie JSON/base64 formats without trusting unverified claims —
 * the token is ALWAYS verified with supabase.auth.getUser(token).
 */
async function extractTokenFromCookies(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const all = cookieStore.getAll();
    const authCookie = all.find(
      (c) => /^sb-.*-auth-token$/.test(c.name) && c.value
    );
    if (!authCookie?.value) return null;

    let raw = authCookie.value;
    if (raw.startsWith("base64-")) {
      raw = Buffer.from(raw.slice(7), "base64").toString("utf-8");
    }

    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && typeof parsed.access_token === "string") {
      return parsed.access_token;
    }
    if (Array.isArray(parsed) && typeof parsed[0] === "string") {
      return parsed[0];
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Supabase Server Client (Server-Side Only)
 * Attaches the verified request access token when provided so RLS applies to the user.
 */
export async function createServerClient(accessToken?: string | null): Promise<SupabaseClient> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      : undefined,
  });
}

/**
 * Verify and return the authenticated user from a Route Handler request
 * (checks Authorization: Bearer <token>, then Supabase auth cookies).
 * Returns null if missing, expired, or invalid.
 */
export async function getAuthenticatedUser(request: Request): Promise<{
  user: User;
  supabase: SupabaseClient;
  accessToken: string;
} | null> {
  const token = extractBearerToken(request) ?? (await extractTokenFromCookies());
  if (!token) return null;

  try {
    const supabase = await createServerClient(token);
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) return null;
    return { user, supabase, accessToken: token };
  } catch {
    return null;
  }
}

/**
 * Get the currently authenticated user from a server context (cookies).
 * Returns null if not authenticated.
 */
export async function getServerUser(): Promise<User | null> {
  const token = await extractTokenFromCookies();
  if (!token) return null;

  try {
    const supabase = await createServerClient(token);
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
}
