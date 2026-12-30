"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Lightbulb, ChevronRight, Zap, Clock, Loader2 } from "lucide-react";

interface RecommendationItem {
  id: string;
  title: string;
  category: string;
  reason: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedTime: string;
  match: number;
}

const COLORS: Record<string, string> = {
  Frontend: "from-[#c8792c] to-[#e8923c]",
  Database: "from-[#8c501e] to-[#5b4632]",
  DevOps: "from-emerald-600 to-teal-700",
  "AI Engineering": "from-[#5b4632] to-[#261508]",
  General: "from-[#c8792c] to-[#5b4632]",
};

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        const { data: authData } = await supabase.auth.getUser();
        const localUser = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("skillgap_user") || "{}") : null;
        const userId = authData?.user?.id || localUser?.id;
        const userEmail = authData?.user?.email || localUser?.email;

        // Fetch user's gaps from competency_scores
        let query = supabase.from("competency_scores").select("*").order("score", { ascending: true });
        if (userId) {
          query = query.or(`user_id.eq.${userId},user_email.eq.${userEmail || ""}`);
        } else if (userEmail) {
          query = query.eq("user_email", userEmail);
        }

        const { data: gaps } = await query;

        // Fetch onboarding submission for context
        let onboardingSkill = "";
        let onboardingRole = "";
        try {
          const { data: onb } = await supabase
            .from("onboarding_submissions")
            .select("selected_skill_slug, custom_skill, role")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (onb) {
            onboardingSkill = onb.custom_skill || onb.selected_skill_slug || "";
            onboardingRole = onb.role || "";
          }
        } catch {}

        if (gaps && gaps.length > 0) {
          const recs: RecommendationItem[] = gaps.slice(0, 4).map((g: any, i: number) => {
            const score = Number(g.score || 0);
            const diff: RecommendationItem["difficulty"] = score < 50 ? "Beginner" : score < 75 ? "Intermediate" : "Advanced";
            const match = Math.min(99, Math.max(78, 100 - score + 15));
            return {
              id: `rec-${i}`,
              title: `${g.skill_name || "Engineering"}: ${g.competency_name || "Core Practice"}`,
              category: g.skill_slug ? g.skill_slug.replace(/-/g, " ").toUpperCase() : "Frontend",
              reason: `Your measured score is ${score}% (benchmark: 80%). Focused practice closes your ${80 - score}% competency delta.`,
              difficulty: diff,
              estimatedTime: score < 50 ? "4–5 hours" : "2–3 hours",
              match,
            };
          });
          setRecommendations(recs);
        } else if (onboardingSkill) {
          const formatted = onboardingSkill.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase());
          setRecommendations([
            {
              id: "onb-rec-1",
              title: `${formatted} Core Competencies`,
              category: "Frontend",
              reason: `Recommended based on your primary target role as a ${onboardingRole || "Developer"}.`,
              difficulty: "Intermediate",
              estimatedTime: "3–4 hours",
              match: 96,
            },
            {
              id: "onb-rec-2",
              title: "System Architecture & API Design",
              category: "Database",
              reason: "High correlation skill required for senior technical evaluation.",
              difficulty: "Intermediate",
              estimatedTime: "5–6 hours",
              match: 91,
            },
          ]);
        } else {
          setRecommendations([]);
        }
      } catch (err) {
        console.warn("Recommendations fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#c8792c] to-[#5b4632] flex items-center justify-center shadow-lg shrink-0">
          <Lightbulb size={22} className="text-[#f4d9a0]" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-[#f4d9a0]">Personalized Learning Recommendations</h2>
          <p className="text-sm text-[#7a5c3a] dark:text-[#c4a47c] mt-0.5">AI-curated based on your gaps, goals, and learning history</p>
        </div>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center text-stone-600 dark:text-[#c4a47c] gap-2">
          <Loader2 size={18} className="animate-spin" />
          <span className="text-sm">Curating recommendations…</span>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="bg-[#fff8ef] dark:bg-[#261508] rounded-2xl border border-[#e8d5b7] dark:border-[#3d2510] p-8 text-center space-y-3 shadow-sm">
          <Lightbulb size={32} className="mx-auto text-[#c8792c] opacity-60" />
          <p className="font-semibold text-stone-900 dark:text-[#f4d9a0]">No recommendations yet</p>
          <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c] max-w-sm mx-auto">
            Complete a diagnostic quiz or set your onboarding goals to receive personalized curriculum recommendations.
          </p>
          <Link
            href="/dashboard/quiz"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c8792c] to-[#5b4632] text-white text-xs font-bold shadow-sm"
          >
            <Zap size={12} /> Take a Quiz
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {recommendations.map(rec => (
            <div key={rec.id} className="bg-[#fff8ef] dark:bg-[#261508] rounded-2xl border border-[#e8d5b7] dark:border-[#3d2510] p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 space-y-4 group">
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${COLORS[rec.category] || COLORS.General} text-[#fdf6ec] shadow-sm`}>
                  <Lightbulb size={18} />
                </span>
                <span className="text-sm font-black text-[#c8792c] dark:text-[#f4d9a0] bg-[#f5e9d4] dark:bg-[#3d2510] px-2.5 py-1 rounded-full border border-[#e8d5b7]/50 dark:border-[#5b4632]">{rec.match}% match</span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#7a5c3a] dark:text-[#c4a47c] uppercase tracking-wider">{rec.category}</p>
                <h3 className="font-bold text-stone-900 dark:text-[#f4d9a0] mt-0.5">{rec.title}</h3>
                <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c] mt-1">{rec.reason}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-[#7a5c3a] dark:text-[#c4a47c]">
                <span className="flex items-center gap-1"><Clock size={11} /> {rec.estimatedTime}</span>
                <span className={`px-2 py-0.5 rounded-full font-semibold ${
                  rec.difficulty === "Beginner" ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300" :
                  rec.difficulty === "Intermediate" ? "bg-[#f5e9d4] dark:bg-[#3d2510] text-[#c8792c] dark:text-[#f4d9a0]" :
                  "bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300"
                }`}>{rec.difficulty}</span>
              </div>
              <Link href="/dashboard/quiz" className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#c8792c] to-[#5b4632] text-[#fdf6ec] text-xs font-bold hover:shadow-[0_4px_14px_-4px_rgba(200,121,44,0.6)] justify-center transition-all hover:-translate-y-0.5">
                <Zap size={12} /> Start Learning <ChevronRight size={12} />
              </Link>
            </div>
          ))}
        </div>
      )}

      <div className="bg-gradient-to-br from-[#5b4632] via-[#3d2510] to-[#261508] border border-[#c8792c]/30 rounded-2xl p-6 text-white text-center space-y-3 shadow-lg">
        <Lightbulb size={28} className="mx-auto text-[#f4d9a0]" />
        <h3 className="font-bold text-lg text-[#f4d9a0]">Want Deeper Analysis?</h3>
        <p className="text-sm text-[#e8d5b7]">Run a competency gap analysis to get even more targeted recommendations.</p>
        <Link href="/dashboard/analysis" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f4d9a0] text-[#3d2510] text-sm font-bold hover:bg-[#ebd095] shadow-md transition-colors">
          Analyze My Gaps <ChevronRight size={14} />
        </Link>
      </div>
    </div>
  );
}
