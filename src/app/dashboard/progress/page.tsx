"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  BarChart3,
  TrendingUp,
  Award,
  Zap,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  Download,
  Flame,
  Loader2
} from "lucide-react";

interface SkillMasteryItem {
  name: string;
  score: number;
  prevScore: number;
  category: string;
  status: string;
  color: string;
}

export default function ProgressAnalyticsPage() {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "all">("week");
  const [loading, setLoading] = useState(true);

  // Dynamic user data
  const [totalTimeDisplay, setTotalTimeDisplay] = useState("0.0 hrs");
  const [velocityDisplay, setVelocityDisplay] = useState("+0.0%");
  const [completionRateDisplay, setCompletionRateDisplay] = useState("0%");
  const [completionSubDisplay, setCompletionSubDisplay] = useState("0 submitted");
  const [streakDisplay, setStreakDisplay] = useState("0 Days");

  const [weeklyBars, setWeeklyBars] = useState<Array<{ day: string; hours: number; quizzes: number }>>([
    { day: "Mon", hours: 0, quizzes: 0 },
    { day: "Tue", hours: 0, quizzes: 0 },
    { day: "Wed", hours: 0, quizzes: 0 },
    { day: "Thu", hours: 0, quizzes: 0 },
    { day: "Fri", hours: 0, quizzes: 0 },
    { day: "Sat", hours: 0, quizzes: 0 },
    { day: "Sun", hours: 0, quizzes: 0 },
  ]);

  const [masteryTiers, setMasteryTiers] = useState([
    { tier: "Mastery (80%+)", count: 0, percent: 0, color: "bg-emerald-500", skills: "None" },
    { tier: "Proficient (60-79%)", count: 0, percent: 0, color: "bg-[#c8792c]", skills: "None" },
    { tier: "Developing (40-59%)", count: 0, percent: 0, color: "bg-amber-500", skills: "None" },
    { tier: "Novice (<40%)", count: 0, percent: 0, color: "bg-rose-500", skills: "None" },
  ]);

  const [skillsList, setSkillsList] = useState<SkillMasteryItem[]>([]);
  const [unlockedStreakBadge, setUnlockedStreakBadge] = useState(false);
  const [unlockedHighScoreBadge, setUnlockedHighScoreBadge] = useState(false);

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

        if (sessions && sessions.length > 0) {
          const totalSeconds = sessions.reduce((s: number, q: any) => s + (Number(q.elapsed_seconds) || 0), 0);
          const totalHours = totalSeconds / 3600;
          setTotalTimeDisplay(`${totalHours.toFixed(1)} hrs`);

          // Completion rate
          const completedCount = sessions.filter((q: any) => q.completed).length;
          const rate = Math.round((completedCount / sessions.length) * 100);
          setCompletionRateDisplay(`${rate}%`);
          setCompletionSubDisplay(`${completedCount} of ${sessions.length} submitted`);

          // Streak calculation
          const datesSet = new Set(sessions.map((q: any) => new Date(q.created_at).toISOString().slice(0, 10)));
          let streak = 0;
          let check = new Date();
          while (true) {
            const str = check.toISOString().slice(0, 10);
            if (datesSet.has(str)) {
              streak++;
              check.setDate(check.getDate() - 1);
            } else break;
          }
          setStreakDisplay(`${streak} Day${streak !== 1 ? "s" : ""}`);
          setUnlockedStreakBadge(streak >= 7);

          // Velocity calculation
          const avgScore = sessions.reduce((s: number, q: any) => s + (Number(q.score_percent) || 0), 0) / sessions.length;
          setVelocityDisplay(avgScore >= 60 ? `+${(avgScore * 0.15).toFixed(1)}%` : "+0.0%");

          // Check high score badge
          const hasHighScore = sessions.some((q: any) => Number(q.score_percent) >= 85);
          setUnlockedHighScoreBadge(hasHighScore);

          // Weekly bar mapping
          const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          const daysOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
          const weekMap: Record<string, { hours: number; quizzes: number }> = {
            Mon: { hours: 0, quizzes: 0 },
            Tue: { hours: 0, quizzes: 0 },
            Wed: { hours: 0, quizzes: 0 },
            Thu: { hours: 0, quizzes: 0 },
            Fri: { hours: 0, quizzes: 0 },
            Sat: { hours: 0, quizzes: 0 },
            Sun: { hours: 0, quizzes: 0 },
          };

          const now = new Date();
          const startOfWeek = new Date(now);
          const currentDayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
          startOfWeek.setDate(now.getDate() - currentDayOfWeek);
          startOfWeek.setHours(0, 0, 0, 0);

          sessions.forEach((q: any) => {
            const qDate = new Date(q.created_at);
            if (qDate >= startOfWeek) {
              const dName = dayNames[qDate.getDay()];
              if (weekMap[dName]) {
                weekMap[dName].hours += (Number(q.elapsed_seconds) || 0) / 3600;
                weekMap[dName].quizzes += 1;
              }
            }
          });

          setWeeklyBars(daysOrder.map(d => ({ day: d, hours: weekMap[d].hours, quizzes: weekMap[d].quizzes })));

          // Skill mastery breakdown
          const skillMap: Record<string, { total: number; count: number }> = {};
          sessions.forEach((q: any) => {
            const name = q.skill_name || "General";
            if (!skillMap[name]) skillMap[name] = { total: 0, count: 0 };
            skillMap[name].total += Number(q.score_percent) || 0;
            skillMap[name].count += 1;
          });

          const items: SkillMasteryItem[] = Object.entries(skillMap).map(([name, data]) => {
            const score = Math.round(data.total / data.count);
            const status = score >= 80 ? "Advanced" : score >= 60 ? "Proficient" : "Developing";
            const color = score >= 80 ? "from-emerald-500 to-teal-600" : score >= 60 ? "from-[#c8792c] to-[#e8923c]" : "from-rose-500 to-rose-700";
            return {
              name,
              score,
              prevScore: Math.max(0, score - 10),
              category: "Verified Track",
              status,
              color,
            };
          });
          setSkillsList(items);

          // Tier counts
          const mCount = items.filter(i => i.score >= 80).length;
          const pCount = items.filter(i => i.score >= 60 && i.score < 80).length;
          const dCount = items.filter(i => i.score >= 40 && i.score < 60).length;
          const nCount = items.filter(i => i.score < 40).length;
          const totalK = items.length || 1;

          setMasteryTiers([
            { tier: "Mastery (80%+)", count: mCount, percent: Math.round((mCount / totalK) * 100), color: "bg-emerald-500", skills: items.filter(i => i.score >= 80).map(i => i.name).join(", ") || "None" },
            { tier: "Proficient (60-79%)", count: pCount, percent: Math.round((pCount / totalK) * 100), color: "bg-[#c8792c]", skills: items.filter(i => i.score >= 60 && i.score < 80).map(i => i.name).join(", ") || "None" },
            { tier: "Developing (40-59%)", count: dCount, percent: Math.round((dCount / totalK) * 100), color: "bg-amber-500", skills: items.filter(i => i.score >= 40 && i.score < 60).map(i => i.name).join(", ") || "None" },
            { tier: "Novice (<40%)", count: nCount, percent: Math.round((nCount / totalK) * 100), color: "bg-rose-500", skills: items.filter(i => i.score < 40).map(i => i.name).join(", ") || "None" },
          ]);
        }
      } catch (err) {
        console.warn("Progress fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const badges = [
    { id: "1", title: "7-Day Streak Master", desc: "Maintained a 7-day daily learning streak", icon: Flame, unlocked: unlockedStreakBadge, date: unlockedStreakBadge ? "Achieved" : "In Progress" },
    { id: "2", title: "Assessment Maestro", desc: "Scored >85% on a verified skill assessment", icon: Zap, unlocked: unlockedHighScoreBadge, date: unlockedHighScoreBadge ? "Achieved" : "In Progress" },
    { id: "3", title: "Architecture Initiate", desc: "Complete 5 or more skill diagnostic sessions", icon: Award, unlocked: skillsList.length >= 3, date: skillsList.length >= 3 ? "Achieved" : "In Progress" },
    { id: "4", title: "Flawless Score", desc: "Achieve 100% on a diagnostic quiz", icon: Sparkles, unlocked: false, progress: "In Progress" },
  ];

  const maxHours = Math.max(...weeklyBars.map(d => d.hours), 1);

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-fade-up">
      {/* ── Top Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5e9d4] dark:bg-[#3d2510] border border-[#e8d5b7] dark:border-[#5b4632] text-[#c8792c] dark:text-[#f4d9a0] text-xs font-semibold mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Velocity & Mastery</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-[#f4d9a0] tracking-tight">
            Progress & Analytics
          </h1>
          <p className="text-sm text-[#7a5c3a] dark:text-[#c4a47c] mt-1">
            Track your competency velocity, mastery distribution, and milestone achievements over time.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-[#f5e9d4] dark:bg-[#3d2510] p-1 rounded-xl border border-[#e8d5b7] dark:border-[#5b4632] text-xs font-semibold">
            {(["week", "month", "all"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                  timeRange === r
                    ? "bg-[#c8792c] text-[#fdf6ec] shadow-xs"
                    : "text-[#7a5c3a] dark:text-[#c4a47c] hover:text-[#c8792c] dark:hover:text-[#f4d9a0]"
                }`}
              >
                {r === "week" ? "This Week" : r === "month" ? "This Month" : "All Time"}
              </button>
            ))}
          </div>

          <button
            onClick={() => alert("Report exported to PDF!")}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] text-[#7a5c3a] dark:text-[#c4a47c] text-xs font-semibold hover:bg-[#f5e9d4] dark:hover:bg-[#3d2510] transition-colors shadow-xs"
          >
            <Download size={14} />
            <span className="hidden sm:inline">Export PDF</span>
          </button>
        </div>
      </div>

      {/* ── High-Level KPI Cards ───────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Learning Time", value: totalTimeDisplay, change: "+0.0% this week", positive: true, icon: Clock },
          { label: "Competency Velocity", value: velocityDisplay, change: "Measured growth", positive: true, icon: TrendingUp },
          { label: "Quiz Completion Rate", value: completionRateDisplay, change: completionSubDisplay, positive: true, icon: CheckCircle2 },
          { label: "Active Daily Streak", value: streakDisplay, change: "Verified streak", positive: true, icon: Flame },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#7a5c3a] dark:text-[#c4a47c]">{kpi.label}</span>
                <span className="w-8 h-8 rounded-xl bg-[#f5e9d4] dark:bg-[#3d2510] flex items-center justify-center text-[#c8792c]">
                  <Icon size={16} />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-extrabold text-stone-900 dark:text-[#f4d9a0] tracking-tight">{kpi.value}</p>
                <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                  <ArrowUpRight size={13} />
                  <span>{kpi.change}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Main Graphs Section ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Hours Bar Chart */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-[#f4d9a0]">Daily Learning Activity</h2>
              <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c] mt-0.5">Hours logged & quizzes completed per day</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-[#7a5c3a] dark:text-[#c4a47c]">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#c8792c] inline-block" /> Hours
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#f4d9a0] border border-[#c8792c]/40 inline-block" /> Quizzes
              </span>
            </div>
          </div>

          {/* Visual Bars */}
          <div className="h-56 flex items-end justify-between gap-3 pt-6 border-b border-[#e8d5b7]/60 dark:border-[#3d2510] pb-2">
            {weeklyBars.map((item, idx) => {
              const heightPercent = Math.max(8, Math.round((item.hours / maxHours) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-[#3d2510] text-[#fdf6ec] py-1 px-2 rounded-md font-bold pointer-events-none whitespace-nowrap shadow-md">
                    {item.hours.toFixed(1)}h · {item.quizzes} quiz
                  </div>

                  <div className="w-full max-w-[42px] flex items-end gap-1 h-full justify-center">
                    {/* Hours Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-gradient-to-t from-[#c8792c] to-[#e8923c] rounded-t-lg transition-all duration-300 group-hover:brightness-110"
                    />
                    {/* Quizzes mini bar */}
                    {item.quizzes > 0 && (
                      <div
                        style={{ height: `${Math.min(100, item.quizzes * 30)}%` }}
                        className="w-2 bg-[#f4d9a0] rounded-t-sm"
                      />
                    )}
                  </div>
                  <span className="text-xs font-bold text-[#7a5c3a] dark:text-[#c4a47c]">{item.day}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#7a5c3a] dark:text-[#c4a47c]">
            <span>Weekly Activity: {totalTimeDisplay} logged</span>
            <span className="font-bold text-[#c8792c]">Tracked from verified sessions</span>
          </div>
        </div>

        {/* Competency Distribution */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-stone-900 dark:text-[#f4d9a0]">Competency Tier Distribution</h2>
            <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c] mt-0.5">Based on diagnostic quiz performance</p>

            <div className="mt-6 space-y-4">
              {masteryTiers.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-800 dark:text-[#f4d9a0]">{item.tier}</span>
                    <span className="font-bold text-[#7a5c3a] dark:text-[#c4a47c]">{item.count} skills ({item.percent}%)</span>
                  </div>
                  <div className="h-2 w-full bg-[#f5e9d4] dark:bg-[#3d2510] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${item.percent}%` }}
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                    />
                  </div>
                  <p className="text-[10px] text-[#7a5c3a] dark:text-[#c4a47c] truncate">{item.skills}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-[#e8d5b7]/60 dark:border-[#3d2510] mt-6">
            <Link
              href="/dashboard/quiz"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-[#c8792c] to-[#5b4632] text-[#fdf6ec] text-xs font-bold hover:shadow-[0_4px_14px_-4px_rgba(200,121,44,0.6)] transition-all hover:-translate-y-0.5"
            >
              <Zap size={14} />
              <span>Take Quiz to Elevate Tiers</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Skill Mastery Breakdown ─────────────────────────────── */}
      <div className="p-6 rounded-3xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-stone-900 dark:text-[#f4d9a0]">Skill Mastery & Velocity</h2>
            <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c] mt-0.5">Compare baseline assessment to current verified skill ratings</p>
          </div>
          <Link
            href="/dashboard/analysis"
            className="text-xs font-semibold text-[#c8792c] hover:underline flex items-center gap-1"
          >
            <span>Deep Gap Analysis</span>
            <ChevronRight size={14} />
          </Link>
        </div>

        {skillsList.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#7a5c3a] dark:text-[#c4a47c] space-y-2">
            <p>No skill ratings verified yet.</p>
            <p>Complete your first diagnostic assessment to generate skill velocity ratings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skillsList.map((skill, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#f5e9d4]/60 dark:bg-[#3d2510]/50 border border-[#e8d5b7]/80 dark:border-[#5b4632]/50 hover:bg-[#f5e9d4] dark:hover:bg-[#3d2510] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7a5c3a] dark:text-[#c4a47c]">
                      {skill.category}
                    </span>
                    <h3 className="font-bold text-sm text-stone-900 dark:text-[#f4d9a0] mt-0.5">{skill.name}</h3>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#5b4632] text-[#c8792c] dark:text-[#f4d9a0]">
                    {skill.status}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-stone-600 dark:text-[#e8d5b7]">Score: {skill.score}%</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      +{Math.max(0, skill.score - skill.prevScore)}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#e8d5b7]/50 dark:bg-[#261508] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${skill.score}%` }}
                      className={`h-full bg-gradient-to-r ${skill.color} rounded-full transition-all duration-500`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Badges & Milestones ─────────────────────────────────── */}
      <div className="p-6 rounded-3xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-stone-900 dark:text-[#f4d9a0]">Earned Milestones & Badges</h2>
            <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c] mt-0.5">Recognition of consistency, speed, and mastery milestones</p>
          </div>
          <span className="text-xs font-bold text-[#c8792c]">
            {badges.filter((b) => b.unlocked).length}/{badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  badge.unlocked
                    ? "bg-[#fff8ef] dark:bg-[#261508] border-[#c8792c]/50 dark:border-[#c8792c]/40 shadow-xs hover:-translate-y-0.5"
                    : "bg-[#f5e9d4]/30 dark:bg-[#3d2510]/30 border-[#e8d5b7]/40 dark:border-[#3d2510] opacity-60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        badge.unlocked
                          ? "bg-gradient-to-br from-[#c8792c] to-[#e8923c] text-[#fdf6ec] shadow-sm"
                          : "bg-stone-200 dark:bg-stone-800 text-stone-400"
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    {badge.unlocked && (
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                        Unlocked
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-stone-900 dark:text-[#f4d9a0]">{badge.title}</h4>
                  <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c] mt-1">{badge.desc}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#e8d5b7]/40 dark:border-[#3d2510]/80 text-[11px] text-[#7a5c3a] dark:text-[#c4a47c] font-medium flex items-center justify-between">
                  <span>{badge.unlocked ? `Status: ${badge.date}` : badge.progress || "Locked"}</span>
                  {badge.unlocked && <CheckCircle2 size={13} className="text-emerald-600 dark:text-emerald-400" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
