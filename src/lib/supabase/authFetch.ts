"use client";

/**
 * Client-side fetch wrapper that attaches the active Supabase Auth
 * access token as a Bearer token for protected Next.js API routes.
 */
export async function authFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);

  if (!headers.has("Authorization")) {
    try {
      const { createBrowserClient } = await import("./client");
      const supabase = createBrowserClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.access_token) {
        headers.set("Authorization", `Bearer ${session.access_token}`);
      }
    } catch {
      // Let the server return 401 cleanly if no valid session exists
    }
  }

  return fetch(input, {
    ...init,
    headers,
  });
}
