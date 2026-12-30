/**
 * POST /api/report-item
 *
 * Protected endpoint for:
 * 1. "Report a problem" — flags questions, guides, or scores for review
 * 2. "Dispute this score" — logs a dispute for secondary review
 *
 * Security:
 * - Requires authenticated Supabase session (401 if missing/invalid)
 * - Rate limited per user (10 reports / hour)
 * - Input validated with Zod
 * - Sets reporter_id from verified JWT user.id (never from client body)
 * - Non-admins cannot directly invalidate shared learning_guides cache
 */

import { NextRequest, NextResponse } from "next/server";
import { FlagItemInputSchema } from "@/lib/ai/schemas";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/security/rateLimit";

export async function POST(request: NextRequest) {
  try {
    // 1. Require authenticated user
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json(
        { error: "Authentication required. Please sign in to report an item." },
        { status: 401 }
      );
    }

    const { user } = auth;

    // 2. Per-user rate limit (10 reports per hour)
    const limit = checkRateLimit(`report-item:${user.id}`, 10, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many reports submitted. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    // 3. Validate input with Zod
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = FlagItemInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request parameters.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { itemType, itemId, flagReason, details, isDispute, originalScore } = parsed.data;

    // 4. Persist report using authenticated user's ID (via admin client or RLS client)
    const admin = createAdminClient();
    const db = admin ?? auth.supabase;

    const { error } = await db.from("flagged_items").insert({
      item_type: itemType,
      item_id: itemId,
      flag_reason: flagReason,
      details: details ?? null,
      is_dispute: isDispute ?? false,
      original_score: originalScore ?? null,
      reporter_id: user.id,
    });

    if (error) {
      console.error("[report-item] DB insert error:", error.message);
      return NextResponse.json(
        { error: "Failed to save report. Please try again." },
        { status: 500 }
      );
    }

    // 5. Only admins can immediately invalidate shared cached learning guides
    if (itemType === "guide" && admin) {
      const { data: profile } = await admin
        .from("profiles")
        .select("is_admin")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.is_admin === true) {
        await admin
          .from("learning_guides")
          .update({ is_flagged: true })
          .eq("id", itemId);
      }
    }

    return NextResponse.json({
      success: true,
      message: isDispute
        ? "Score dispute registered. Secondary review has been queued."
        : "Item flagged for human review. Thank you for helping improve quality.",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[report-item] Unhandled error:", msg);

    return NextResponse.json(
      { error: "Failed to process report. Please try again." },
      { status: 500 }
    );
  }
}
