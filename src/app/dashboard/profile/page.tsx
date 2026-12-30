"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  UserCircle,
  Save,
  CheckCircle2,
  Shield,
  Moon,
  Sun,
  Flame,
  Award,
  Trash2,
  ExternalLink,
  Sparkles,
  Camera,
  X
} from "lucide-react";
import { useTheme } from "@/lib/themeContext";

function GithubIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function LinkedinIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  );
}

// Values that should never appear in a real user's profile
const BANNED_SUBSTRINGS = [
  "taruntech", "bolla-tarun", "bollatarun",
  "tarun@skillgap.ai", "tarun@",
];

function isBanned(val: string): boolean {
  if (!val) return false;
  const lower = val.toLowerCase();
  return BANNED_SUBSTRINGS.some((s) => lower.includes(s));
}

export default function ProfileSettingsPage() {
  const { resolvedTheme, setTheme } = useTheme();

  // All fields start blank — populated dynamically from the logged-in user
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  // Preferences
  const [dailyGoal, setDailyGoal] = useState("45");
  const [quizDifficulty, setQuizDifficulty] = useState("Intermediate");
  const [emailDigest, setEmailDigest] = useState(true);
  const [streakAlerts, setStreakAlerts] = useState(true);

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Hidden file input ref for avatar upload
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Image upload handler ────────────────────────────────────
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate: image only, max 5 MB
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file (JPG, PNG, GIF, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be under 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) setAvatarUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAvatarUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Load user data ──────────────────────────────────────────
  useEffect(() => {
    (async () => {
      // 1. Try Supabase auth (async)
      try {
        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          // Pull profile row
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

          if (profile) {
            if (!isBanned(profile.full_name)) setName(profile.full_name || "");
            const resolvedEmail = !isBanned(profile.email)
              ? profile.email
              : !isBanned(user.email ?? "")
              ? user.email ?? ""
              : "";
            setEmail(resolvedEmail);
            if (!isBanned(profile.headline ?? "")) setHeadline(profile.headline || "");
            if (!isBanned(profile.bio ?? "")) setBio(profile.bio || "");
            if (!isBanned(profile.github_url ?? "")) setGithub(profile.github_url || "");
            if (!isBanned(profile.linkedin_url ?? "")) setLinkedin(profile.linkedin_url || "");
            if (!isBanned(profile.portfolio_url ?? "")) setPortfolio(profile.portfolio_url || "");
            if (profile.avatar_url) setAvatarUrl(profile.avatar_url);
            if (profile.daily_goal) setDailyGoal(profile.daily_goal);
            if (profile.quiz_difficulty) setQuizDifficulty(profile.quiz_difficulty);
            if (typeof profile.email_digest === "boolean") setEmailDigest(profile.email_digest);
            if (typeof profile.streak_alerts === "boolean") setStreakAlerts(profile.streak_alerts);
            return; // Supabase data loaded — skip localStorage
          }

          // Profile row missing — seed from auth metadata only
          if (!isBanned(user.email ?? "")) setEmail(user.email ?? "");
          const metaName = user.user_metadata?.full_name as string | undefined;
          if (metaName && !isBanned(metaName)) setName(metaName);
          return;
        }
      } catch {
        // Supabase not configured or unauthenticated — fall through
      }

      // 2. Fallback: localStorage (never inject banned founder values)
      try {
        const stored = localStorage.getItem("skillgap_user");
        if (stored) {
          const u = JSON.parse(stored) as Record<string, string | boolean>;
          const str = (k: string) => (typeof u[k] === "string" ? (u[k] as string) : "");
          if (!isBanned(str("name"))) setName(str("name"));
          if (!isBanned(str("email"))) setEmail(str("email"));
          if (!isBanned(str("role"))) setHeadline(str("role"));
          if (!isBanned(str("bio"))) setBio(str("bio"));
          if (!isBanned(str("github"))) setGithub(str("github"));
          if (!isBanned(str("linkedin"))) setLinkedin(str("linkedin"));
          if (!isBanned(str("portfolio"))) setPortfolio(str("portfolio"));
          if (str("avatarUrl")) setAvatarUrl(str("avatarUrl"));
          if (str("dailyGoal")) setDailyGoal(str("dailyGoal"));
          if (str("quizDifficulty")) setQuizDifficulty(str("quizDifficulty"));
          if (typeof u.emailDigest === "boolean") setEmailDigest(u.emailDigest);
          if (typeof u.streakAlerts === "boolean") setStreakAlerts(u.streakAlerts);
        }
      } catch {}
    })();
  }, []);

  // ── Save ────────────────────────────────────────────────────
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // Always sync to localStorage immediately (sidebar / header pick this up)
    const updated = {
      name,
      email,
      role: headline,
      bio,
      github,
      linkedin,
      portfolio,
      avatarUrl,
      dailyGoal,
      quizDifficulty,
      emailDigest,
      streakAlerts,
      isAuth: true,
      onboardingDone: true,
    };
    localStorage.setItem("skillgap_user", JSON.stringify(updated));

    // Also persist to Supabase when authenticated
    try {
      const { createBrowserClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const localUser = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("skillgap_user") || "{}") : null;
      const targetUserId = user?.id || localUser?.id;

      if (targetUserId) {
        await supabase.from("profiles").upsert(
          {
            id: targetUserId,
            full_name: name,
            email,
            headline,
            bio,
            github_url: github,
            linkedin_url: linkedin,
            portfolio_url: portfolio,
            avatar_url: avatarUrl || null,
            daily_goal: dailyGoal,
            quiz_difficulty: quizDifficulty,
            email_digest: emailDigest,
            streak_alerts: streakAlerts,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );
      }
    } catch {
      // Supabase unavailable — localStorage save is sufficient
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetData = () => {
    if (
      confirm(
        "Are you sure you want to reset your quiz results and learning progress? This cannot be undone."
      )
    ) {
      localStorage.removeItem("skillgap_bookmarks");
      sessionStorage.removeItem("quiz_results");
      alert("Local learning caches reset successfully.");
    }
  };

  // Avatar: use uploaded image, else gradient initials badge
  const initials = name
    ? name
        .trim()
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : email
    ? email[0].toUpperCase()
    : "?";

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 animate-fade-up">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[#f97316] text-xs font-semibold mb-2">
            <UserCircle className="w-3.5 h-3.5" />
            <span>Account &amp; Identity</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Profile &amp; Settings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your personal profile, verified credentials, learning preferences, and security settings.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold animate-fadeIn">
            <CheckCircle2 size={16} />
            <span>Preferences Saved Successfully!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* ── Profile Showcase Card ─────────────────────────── */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d111a] border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100 dark:border-slate-800/80">
            {/* Avatar — click to upload */}
            <div className="relative shrink-0 group">
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />

              {/* Avatar display — clickable */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Click to change profile photo"
                className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden ring-4 ring-orange-400/20 shadow-md shadow-orange-500/10 cursor-pointer focus:outline-none focus:ring-4 focus:ring-orange-400/40 transition-all"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name || "Profile"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#f97316] to-[#fb923c] flex items-center justify-center">
                    <span className="text-white text-3xl font-extrabold select-none">
                      {initials}
                    </span>
                  </div>
                )}

                {/* Hover overlay — camera icon */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 rounded-2xl">
                  <Camera size={20} className="text-white" />
                  <span className="text-white text-[10px] font-semibold">Change</span>
                </div>
              </button>

              {/* Remove button — only when an image is set */}
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  title="Remove photo"
                  className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white ring-2 ring-white dark:ring-slate-900 shadow-sm hover:bg-rose-600 transition-colors z-10"
                >
                  <X size={10} />
                </button>
              )}

              {/* Verified badge */}
              <span className="absolute -bottom-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-slate-900 text-xs font-bold shadow-sm">
                ✓
              </span>
            </div>

            {/* Upload hint text below avatar on mobile */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="sm:hidden text-[11px] font-semibold text-[#f97316] flex items-center gap-1 mt-1 hover:underline"
            >
              <Camera size={12} />
              {avatarUrl ? "Change photo" : "Upload photo"}
            </button>

            {/* Profile Brief */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
                    <span>{name || "Your Name"}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 dark:bg-orange-950/40 text-[#f97316] border border-orange-200/70 dark:border-orange-800/70">
                      Verified Member
                    </span>
                  </h2>
                  <p className="text-xs font-semibold text-[#f97316] mt-0.5">
                    {headline || "Add your professional title"}
                  </p>
                </div>

                {portfolio && (
                  <div className="flex items-center justify-center sm:justify-end gap-2">
                    <a
                      href={portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#f97316] dark:hover:text-[#f97316] transition-colors"
                    >
                      <span>View Portfolio</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>

              {bio && (
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed max-w-2xl italic">
                  &ldquo;{bio}&rdquo;
                </p>
              )}

              {/* Quick stats chips */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1 font-semibold text-[#f97316]">
                  <Flame size={14} className="text-[#f97316]" /> 7-Day Streak
                </span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                  <Award size={14} className="text-[#f97316]" /> 12 Quizzes Passed
                </span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  81.4% Avg Score
                </span>
              </div>
            </div>
          </div>

          {/* Form Fields: Personal Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] focus:ring-2 focus:ring-orange-500/10 transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] focus:ring-2 focus:ring-orange-500/10 transition-all"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Headline / Professional Title
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Full Stack Developer | AI Enthusiast"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] focus:ring-2 focus:ring-orange-500/10 transition-all"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Bio &amp; Mission
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell the world about yourself and your learning mission…"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] focus:ring-2 focus:ring-orange-500/10 leading-relaxed transition-all"
              />
            </div>
          </div>
        </div>

        {/* ── Social Profiles & Portfolio ────────────────────── */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d111a] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Social Profiles &amp; Portfolio Links
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Link your development profiles for competency verification and portfolio showcasing.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <GithubIcon className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                <span>GitHub Profile</span>
              </label>
              <input
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="https://github.com/your-username"
                className="w-full px-3 py-2 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] font-mono transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <LinkedinIcon className="w-3.5 h-3.5 text-[#0a66c2]" />
                <span>LinkedIn Profile</span>
              </label>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/your-profile"
                className="w-full px-3 py-2 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] font-mono transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <svg className="w-3.5 h-3.5 text-[#f97316]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>Personal Portfolio</span>
              </label>
              <input
                type="url"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://your-portfolio.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] font-mono transition-all"
              />
            </div>
          </div>
        </div>

        {/* ── Learning Preferences ──────────────────────────── */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d111a] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            AI Learning &amp; Study Preferences
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tailor how SkillGap AI generates your personalized study roadmap and diagnostic quizzes.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Daily Learning Commitment
              </label>
              <select
                value={dailyGoal}
                onChange={(e) => setDailyGoal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] transition-all"
              >
                <option value="15">15 minutes / day (Casual)</option>
                <option value="30">30 minutes / day (Steady)</option>
                <option value="45">45 minutes / day (Accelerated)</option>
                <option value="60">60+ minutes / day (Intensive)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Default Quiz Challenge Level
              </label>
              <select
                value={quizDifficulty}
                onChange={(e) => setQuizDifficulty(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#f97316] transition-all"
              >
                <option value="Beginner">Beginner (Foundations &amp; Syntax)</option>
                <option value="Intermediate">Intermediate (Real-world scenarios &amp; patterns)</option>
                <option value="Advanced">Advanced (Edge cases &amp; distributed architecture)</option>
              </select>
            </div>
          </div>

          {/* Theme Mode Selector */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Appearance &amp; Theme Mode
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "light", label: "Light", icon: Sun },
                { id: "dark", label: "Dark", icon: Moon },
                { id: "system", label: "System", icon: Sparkles },
              ].map(({ id, label, icon: ModeIcon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id as "light" | "dark" | "system")}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    resolvedTheme === id ||
                    (id === "system" && !localStorage.getItem("skillgap_theme"))
                      ? "border-[#f97316] bg-orange-50/80 dark:bg-orange-950/40 text-[#f97316] shadow-xs"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <ModeIcon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 cursor-pointer hover:bg-orange-50/40 dark:hover:bg-slate-800/40 transition-colors">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Weekly Progress Digest
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Receive weekly competency updates and study recommendations
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailDigest}
                onChange={(e) => setEmailDigest(e.target.checked)}
                className="w-4 h-4 rounded text-[#f97316] focus:ring-[#f97316] accent-[#f97316]"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 cursor-pointer hover:bg-orange-50/40 dark:hover:bg-slate-800/40 transition-colors">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Daily Streak Reminders
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Alert me before midnight if my daily learning streak is at risk
                </span>
              </div>
              <input
                type="checkbox"
                checked={streakAlerts}
                onChange={(e) => setStreakAlerts(e.target.checked)}
                className="w-4 h-4 rounded text-[#f97316] focus:ring-[#f97316] accent-[#f97316]"
              />
            </label>
          </div>
        </div>

        {/* ── Privacy & Zero-PII Compliance ─────────────────── */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d111a] border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-[#f97316] flex items-center justify-center shrink-0">
              <Shield size={20} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Zero-PII &amp; Privacy Protection
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed max-w-xl">
                SkillGap AI never sends your private credentials or personal data to public LLM models. All quiz
                evaluations and radar diagrams are processed with encrypted metadata.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetData}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0 cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Clear Local Cache</span>
          </button>
        </div>

        {/* ── Submit Button ──────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-sm font-bold shadow-md shadow-orange-500/20 hover:from-[#ea580c] hover:to-[#f97316] hover:-translate-y-0.5 transition-all"
          >
            <Save size={16} />
            <span>Save Profile &amp; Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
}
