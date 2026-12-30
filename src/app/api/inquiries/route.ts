import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

const InquirySchema = z.object({
  fullName: z.string().trim().max(120).optional().default(""),
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  subject: z.string().trim().min(1).max(150).optional().default("General Inquiry"),
  message: z.string().trim().min(5, "Message must be at least 5 characters.").max(3000),
  pageSource: z.string().trim().max(80).optional().default("contact_page"),
});

export async function POST(req: Request) {
  try {
    // 1. Per-IP rate limit for public contact form (5 requests / 15 minutes)
    const ip = getClientIp(req);
    const limit = checkRateLimit(`inquiries:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many inquiries submitted. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    // 2. Validate payload with Zod
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = InquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid inquiry details." },
        { status: 400 }
      );
    }

    const { fullName, email, subject, message, pageSource } = parsed.data;

    // 3. Insert using server-side client (never browser client)
    try {
      const supabase = createAdminClient() ?? (await createServerClient());
      const { error } = await supabase
        .from("contact_inquiries")
        .insert({
          full_name: fullName,
          email: email.toLowerCase(),
          subject,
          message,
          page_source: pageSource,
        });

      if (error) {
        console.error("[inquiries] DB error:", error.message);
        return NextResponse.json(
          { error: "Failed to save inquiry. Please try again later." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Inquiry saved successfully.",
      });
    } catch (supabaseErr: unknown) {
      console.error("[inquiries] Client error:", supabaseErr instanceof Error ? supabaseErr.message : "unknown");
      return NextResponse.json(
        { error: "Database service unavailable. Please try again." },
        { status: 503 }
      );
    }
  } catch (err: unknown) {
    console.error("[inquiries] Unhandled error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
