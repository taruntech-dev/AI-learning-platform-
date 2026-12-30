"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Mail,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Compass,
  Lock,
  Sparkles,
  Check
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // If user is already logged in, redirect them straight to the dashboard
  useEffect(() => {
    try {
      const stored = localStorage.getItem("skillgap_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u && u.email) {
          router.replace("/dashboard");
        }
      }
    } catch {}
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    // Form validation
    if (mode === "signup") {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        setIsLoading(false);
        return;
      }
      if (!ageConfirmed) {
        setError("You must confirm you are 18 years or older to use SkillGap AI.");
        setIsLoading(false);
        return;
      }
      if (!termsAccepted) {
        setError("You must accept the Terms of Service and Privacy Policy to continue.");
        setIsLoading(false);
        return;
      }
    }

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setIsLoading(false);
      return;
    }

    if (mode === "signup") {
      if (!/[A-Z]/.test(password)) {
        setError("Password must contain at least one capital letter (A-Z).");
        setIsLoading(false);
        return;
      }
      if (!/[a-z]/.test(password)) {
        setError("Password must contain at least one lowercase letter (a-z).");
        setIsLoading(false);
        return;
      }
      if (!/[0-9]/.test(password)) {
        setError("Password must contain at least one number (0-9).");
        setIsLoading(false);
        return;
      }
    }

    // Process authentication via official Supabase Auth ONLY
    try {
      const emailKey = email.trim().toLowerCase();
      const { createBrowserClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserClient();

      if (mode === "signup") {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: emailKey,
          password,
          options: {
            data: {
              full_name: fullName.trim() || emailKey.split("@")[0],
            },
          },
        });

        if (authError) {
          const errMsg = authError.message.toLowerCase();
          if (errMsg.includes("already registered") || errMsg.includes("already exists") || errMsg.includes("user already")) {
            setError("An account with this email already exists. Please sign in instead.");
          } else if (errMsg.includes("rate limit") || errMsg.includes("429") || errMsg.includes("email rate")) {
            setError("Too many signup attempts right now. Please wait a few minutes and try again.");
          } else {
            setError(authError.message);
          }
          setIsLoading(false);
          return;
        }

        if (!authData?.user) {
          setError("Could not create account. Please try again.");
          setIsLoading(false);
          return;
        }

        // If email confirmation is enabled, Supabase returns no session until confirmed
        if (!authData.session) {
          setSuccess("Account created! Please check your email to confirm your address before signing in.");
          setIsLoading(false);
          return;
        }

        const displayName = fullName.trim() || emailKey.split("@")[0];

        // Sync basic profile metadata (never stores passwords)
        try {
          await supabase.from("profiles").upsert({
            id: authData.user.id,
            email: emailKey,
            full_name: displayName,
            age_confirmed: ageConfirmed,
          });
        } catch (profileErr) {
          console.warn("Profile sync notice:", profileErr);
        }

        // Store non-sensitive UX profile metadata only (NO passwords or hashes)
        if (typeof window !== "undefined") {
          const sessionUser = {
            id: authData.user.id,
            name: displayName,
            email: emailKey,
            role: "Developer",
            isAuth: true,
            onboardingDone: false,
          };
          localStorage.setItem("skillgap_user", JSON.stringify(sessionUser));
        }

        setSuccess("Account created! Redirecting to setup…");
        setTimeout(() => {
          router.push("/onboarding");
        }, 700);
      } else {
        // Official Supabase Auth sign-in — no localStorage or legacy credential fallback
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: emailKey,
          password,
        });

        if (authError || !authData?.user || !authData.session) {
          const msg = authError?.message?.toLowerCase() ?? "";
          if (msg.includes("email not confirmed")) {
            setError("Please confirm your email address before signing in.");
          } else if (msg.includes("invalid login credentials")) {
            setError("Incorrect email or password. Please try again.");
          } else {
            setError(authError?.message || "Unable to sign in. Please try again.");
          }
          setIsLoading(false);
          return;
        }

        // Fetch profile & onboarding completion state from Supabase
        let displayName =
          (authData.user.user_metadata?.full_name as string | undefined) ||
          emailKey.split("@")[0];
        let onboardingDone = true;

        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", authData.user.id)
            .maybeSingle();

          if (profile?.full_name) {
            displayName = profile.full_name;
          }

          const { data: onboardingRow } = await supabase
            .from("onboarding_submissions")
            .select("id")
            .eq("user_id", authData.user.id)
            .limit(1)
            .maybeSingle();

          onboardingDone = Boolean(onboardingRow?.id);
        } catch {
          onboardingDone = true;
        }

        // Store non-sensitive UX metadata only (Supabase manages the real JWT session)
        if (typeof window !== "undefined") {
          const sessionUser = {
            id: authData.user.id,
            name: displayName,
            email: authData.user.email || emailKey,
            role: "Developer",
            isAuth: true,
            onboardingDone,
          };
          localStorage.setItem("skillgap_user", JSON.stringify(sessionUser));
        }

        const destination = onboardingDone ? "/dashboard" : "/onboarding";
        setSuccess("Signed in! Redirecting…");
        setTimeout(() => {
          router.push(destination);
        }, 700);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "";
      if (message.includes("Missing Supabase environment variables")) {
        setError("Supabase is not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY and redeploy.");
      } else if (message.toLowerCase().includes("failed to fetch") || message.toLowerCase().includes("network")) {
        setError("Cannot reach the authentication server. Your Supabase project may be paused or offline.");
      } else {
        setError(message || "Authentication error. Please try again.");
      }
      console.error("[Auth] Error:", message || err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setSuccess(null);
    const emailKey = email.trim().toLowerCase();
    if (!emailKey || !emailKey.includes("@")) {
      setError("Enter your email address above first to receive a password reset link.");
      return;
    }

    setIsLoading(true);
    try {
      const { createBrowserClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(emailKey, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (resetError) {
        setError(resetError.message);
      } else {
        setSuccess("If an account exists for that email, a password reset link has been sent.");
      }
    } catch {
      setError("Unable to send reset email right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleOAuth = async () => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const { createBrowserClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (oauthError) {
        setError(oauthError.message || "Google sign-in is not enabled yet.");
        setIsLoading(false);
      }
    } catch {
      setError("Google sign-in failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 lg:pt-32 pb-16 flex items-center justify-center px-4 sm:px-6">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Side: Editorial Branding & Guarantees */}
        <div className="lg:col-span-6 space-y-6 lg:pr-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-500/30 text-orange-700 dark:text-orange-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            <span>Personal Competency OS</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.12]">
            Know what you know. <br />
            Discover what you&apos;re{" "}
            <span className="font-serif-display italic font-normal text-gradient-brand">
              missing.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed max-w-md">
            Create an account to run your diagnostic skill assessment, unlock your personalized competency radar, and get zero-hallucination study plans.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                <Check className="w-3.5 h-3.5" />
              </span>
              <span><strong>Zero PII</strong> transmitted to external AI providers (DPDP Act compliant).</span>
            </div>

            <div className="flex items-center gap-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                <Check className="w-3.5 h-3.5" />
              </span>
              <span><strong>Two-Pass AI verification</strong> on every test question.</span>
            </div>

            <div className="flex items-center gap-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
                <Check className="w-3.5 h-3.5" />
              </span>
              <span><strong>100% Free</strong> tier supported with no credit card required.</span>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Card */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 sm:p-8 shadow-lift-4 space-y-6">
            {/* Mode Switcher Tabs */}
            <div className="flex rounded-2xl bg-stone-100 dark:bg-stone-800 p-1">
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setSuccess(null);
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  mode === "login"
                    ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs"
                    : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setMode("signup");
                  setError(null);
                  setSuccess(null);
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  mode === "signup"
                    ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs"
                    : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Title Header */}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                {mode === "login" ? "Welcome back" : "Get started free"}
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                {mode === "login"
                  ? "Sign in to access your competency dashboard & learning path"
                  : "Create an account to start your first diagnostic skill assessment"}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
                <span>{success}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5 uppercase tracking-wider"
                  >
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    suppressHydrationWarning
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alex Chen"
                    required={mode === "signup"}
                    className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/60 dark:bg-stone-800/60 text-stone-900 dark:text-white placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5 uppercase tracking-wider"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                  <input
                    id="email"
                    type="email"
                    suppressHydrationWarning
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/60 dark:bg-stone-800/60 text-stone-900 dark:text-white placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider"
                  >
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={handleForgotPassword}
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    suppressHydrationWarning
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "Must include capital letter & number" : "Enter your password"}
                    required
                    className="w-full px-4 pr-11 py-3 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/60 dark:bg-stone-800/60 text-stone-900 dark:text-white placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  />
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Live Password Requirements for Sign Up */}
                {mode === "signup" && password.length > 0 && (
                  <div className="mt-2.5 p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-700/60 space-y-1.5 animate-in fade-in duration-150">
                    <p className="text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                      Password Requirements:
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      <div className={`flex items-center gap-1.5 ${password.length >= 6 ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-stone-400 dark:text-stone-500"}`}>
                        <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${password.length >= 6 ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400" : "bg-stone-200 dark:bg-stone-700 text-stone-500"}`}>
                          {password.length >= 6 ? "✓" : "•"}
                        </span>
                        <span>6+ characters</span>
                      </div>
                      <div className={`flex items-center gap-1.5 ${/[A-Z]/.test(password) ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-stone-400 dark:text-stone-500"}`}>
                        <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${/[A-Z]/.test(password) ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400" : "bg-stone-200 dark:bg-stone-700 text-stone-500"}`}>
                          {/[A-Z]/.test(password) ? "✓" : "•"}
                        </span>
                        <span>1 Capital letter (A-Z)</span>
                      </div>
                      <div className={`flex items-center gap-1.5 ${/[a-z]/.test(password) ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-stone-400 dark:text-stone-500"}`}>
                        <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${/[a-z]/.test(password) ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400" : "bg-stone-200 dark:bg-stone-700 text-stone-500"}`}>
                          {/[a-z]/.test(password) ? "✓" : "•"}
                        </span>
                        <span>1 Lowercase (a-z)</span>
                      </div>
                      <div className={`flex items-center gap-1.5 ${/[0-9]/.test(password) ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-stone-400 dark:text-stone-500"}`}>
                        <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${/[0-9]/.test(password) ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400" : "bg-stone-200 dark:bg-stone-700 text-stone-500"}`}>
                          {/[0-9]/.test(password) ? "✓" : "•"}
                        </span>
                        <span>1 Number (0-9)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Age Gate & DPDP Terms for Sign Up */}
              {mode === "signup" && (
                <div className="space-y-3 pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-stone-600 dark:text-stone-400">
                    <input
                      type="checkbox"
                      checked={ageConfirmed}
                      onChange={(e) => setAgeConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-stone-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>
                      I confirm I am <strong className="text-stone-900 dark:text-white">18 years of age or older</strong>. SkillGap AI is not intended for use by minors.
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-stone-600 dark:text-stone-400">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-stone-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>
                      I accept the{" "}
                      <Link href="/terms" className="text-indigo-600 dark:text-indigo-400 font-semibold underline">Terms</Link>
                      {" "}and{" "}
                      <Link href="/privacy" className="text-indigo-600 dark:text-indigo-400 font-semibold underline">Privacy Policy</Link>
                      , compliant with the DPDP Act 2023.
                    </span>
                  </label>
                </div>
              )}

              {/* PROMINENT SUBMIT BUTTON */}
              <button
                type="submit"
                suppressHydrationWarning
                disabled={isLoading}
                id="auth-submit-button"
                className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/25 hover:shadow-lg hover:shadow-indigo-600/35 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{mode === "login" ? "Sign In to Competency OS" : "Create Free Account"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-stone-200 dark:bg-stone-800" />
              <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">or continue with</span>
              <div className="flex-1 h-px bg-stone-200 dark:bg-stone-800" />
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              suppressHydrationWarning
              onClick={handleGoogleOAuth}
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-750 text-stone-800 dark:text-stone-200 font-semibold text-xs sm:text-sm flex items-center justify-center gap-3 transition-all shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
