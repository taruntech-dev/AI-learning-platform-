"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Play, BookOpen, ChevronRight, Clock, CheckCircle2, Loader2 } from "lucide-react";

interface LearningTrack {
  id: string;
  title: string;
  category: string;
  progress: number;
  totalLessons: number;
  completedLessons: number;
  lastStudied: string;
  color: string;
}

const GRADIENTS = [
  "from-[#f97316] to-[#fb923c]",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-violet-500 to-purple-600",
  "from-blue-500 to-cyan-600",
];

export default function MyLearningPage() {
  const [items, setItems] = useState<LearningTrack[]>([]);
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

        let query = supabase.from("quiz_sessions").select("*").order("created_at", { ascending: false });
        if (userId) {
          query = query.or(`user_id.eq.${userId},user_email.eq.${userEmail || ""}`);
        } else if (userEmail) {
          query = query.eq("user_email", userEmail);
        }

        const { data: sessions } = await query;

        // Also fetch onboarding selected skill if exists
        let onboardingSkill = "";
        try {
          const { data: onb } = await supabase
            .from("onboarding_submissions")
            .select("selected_skill_slug, custom_skill, role")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (onb) {
            onboardingSkill = onb.custom_skill || onb.selected_skill_slug;
          }
        } catch {}

        if (sessions && sessions.length > 0) {
          const map: Record<string, { latestScore: number; attempts: number; lastDate: string }> = {};
          sessions.forEach((s: any) => {
            const name = s.skill_name || "General";
            if (!map[name]) {
              map[name] = { latestScore: Number(s.score_percent || 0), attempts: 1, lastDate: s.created_at };
            } else {
              map[name].attempts += 1;
            }
          });

          const tracks: LearningTrack[] = Object.entries(map).map(([name, data], idx) => {
            const dateStr = new Date(data.lastDate).toLocaleDateString(undefined, { month: "short", day: "numeric" });
            const progress = Math.min(100, Math.round(data.latestScore));
            const total = 10;
            const completed = Math.min(total, Math.round((progress / 100) * total));
            return {
              id: `track-${idx}`,
              title: name,
              category: "Engineering Track",
              progress,
              totalLessons: total,
              completedLessons: completed,
              lastStudied: dateStr,
              color: GRADIENTS[idx % GRADIENTS.length],
            };
          });
          setItems(tracks);
        } else if (onboardingSkill) {
          const formatted = onboardingSkill.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase());
          setItems([
            {
              id: "onb-1",
              title: formatted,
              category: "Primary Goal Track",
              progress: 0,
              totalLessons: 10,
              completedLessons: 0,
              lastStudied: "Not started",
              color: "from-[#f97316] to-[#fb923c]",
            },
          ]);
        } else {
          setItems([]);
        }
      } catch (err) {
        console.warn("Learning tracks fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">My Learning</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Your active learning paths and progress</p>
        </div>
        <Link href="/dashboard/quiz" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-sm font-bold shadow-md shadow-orange-500/20 hover:from-[#ea580c] hover:to-[#f97316] hover:-translate-y-0.5 transition-all">
          + Start New Topic
        </Link>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center text-slate-400 gap-2">
          <Loader2 size={18} className="animate-spin" />
          <span className="text-sm">Loading learning paths…</span>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-8 text-center space-y-3 shadow-sm">
          <BookOpen size={32} className="mx-auto text-[#f97316] opacity-60" />
          <p className="font-semibold text-slate-900 dark:text-white">No active learning paths yet</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            Take a diagnostic quiz to generate your tailored learning trajectory.
          </p>
          <Link
            href="/dashboard/quiz"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-xs font-bold shadow-sm"
          >
            <Play size={12} fill="currentColor" /> Start First Path
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {items.map(item => (
            <div key={item.id} className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 group space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{item.category}</span>
                  <h3 className="font-bold text-slate-900 dark:text-white mt-0.5">{item.title}</h3>
                </div>
                <span className="text-sm font-black text-[#f97316]">{item.progress}%</span>
              </div>
              <div className="space-y-1.5">
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all`} style={{ width: `${item.progress}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500">
                  <span className="flex items-center gap-1"><CheckCircle2 size={11} className="text-emerald-500" /> {item.completedLessons}/{item.totalLessons} lessons</span>
                  <span className="flex items-center gap-1"><Clock size={11} /> Last: {item.lastStudied}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard/quiz"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-xs font-bold shadow-sm hover:from-[#ea580c] hover:to-[#f97316] transition-all cursor-pointer"
                >
                  <Play size={12} fill="currentColor" /> Continue
                </Link>
                <Link href="/dashboard/quiz" className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#f97316] dark:hover:text-[#f97316] transition-colors flex items-center gap-1">
                  Take Quiz <ChevronRight size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 text-center space-y-3 shadow-sm">
        <BookOpen size={28} className="mx-auto text-[#f97316]" />
        <h3 className="font-bold text-slate-900 dark:text-white">Explore More Topics</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">20+ curated frameworks and unlimited AI-generated topics await.</p>
        <Link href="/dashboard/recommendations" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-sm font-bold shadow-md shadow-orange-500/20 hover:from-[#ea580c] hover:to-[#f97316] transition-all">
          Get Recommendations <ChevronRight size={14} />
        </Link>
      </div>
    </div>
  );
}

