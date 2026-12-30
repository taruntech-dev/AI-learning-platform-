"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Zap, TrendingUp, Clock, Target, Award, Flame,
  ArrowRight, BookOpen, BrainCircuit, Lightbulb,
  Play, BarChart3, ChevronRight, Sparkles, Loader2, CheckCircle2
} from "lucide-react";

// ─── Mini Bar Chart ────────────────────────────────────────────────────────────
function MiniBarChart({ weekly }: { weekly: Array<{ day: string; hours: number }> }) {
  const max = Math.max(...weekly.map(d => d.hours), 1);
  return (
    <div className="flex items-end gap-1.5 h-20">
      {weekly.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-1 flex-1">
          <div
            className="w-full rounded-t-md bg-gradient-to-t from-[#f97316] to-[#fdba74] transition-all duration-500 hover:from-[#ea580c] hover:to-[#f97316] cursor-default"
            style={{ height: `${Math.max(4, (d.hours / max) * 64)}px` }}
            title={`${d.hours.toFixed(1)}h`}
          />
          <span className="text-[9px] text-slate-400 dark:text-slate-500">{d.day}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Skill Score Bar ───────────────────────────────────────────────────────────
function SkillBar({ skill, score }: { skill: string; score: number }) {
  const color = score >= 80 ? "from-emerald-400 to-teal-500" : score >= 60 ? "from-[#f97316] to-[#fdba74]" : "from-rose-400 to-rose-600";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-600 dark:text-slate-300 font-medium">{skill}</span>
        <span className="font-bold text-slate-900 dark:text-white">{score}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

// ─── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string | number; sub: string; color: string;
}) {
  return (
    <div className="bg-white dark:bg-[#0d111a] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow-sm`}>
          <Icon size={18} />
        </span>
      </div>
      <p className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{value}</p>
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">{label}</p>
      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>
    </div>
  );
}

// ─── Activity Item ─────────────────────────────────────────────────────────────
interface ActivityItem {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  score?: number;
  time: string;
}

function ActivityRow({ item }: { item: ActivityItem }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800/60 last:border-0 group">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-950/40 text-base text-[#f97316]">
        {item.icon}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{item.title}</p>
        <p className="text-xs text-slate-400 dark:text-slate-500">{item.subtitle}</p>
      </div>
      {item.score !== undefined && (
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.score >= 75 ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60" : "bg-orange-50 dark:bg-orange-950/40 text-[#f97316] border border-orange-200/60 dark:border-orange-800/60"}`}>
          {item.score}%
        </span>
      )}
      <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">{item.time}</span>
    </div>
  );
}

// ─── Continue Learning Card ────────────────────────────────────────────────────
interface LearningTrack {
  id: string;
  category: string;
  title: string;
  progress: number;
  completedLessons: number;
  totalLessons: number;
  lastStudied: string;
  color: string;
}

function LearningCard({ item }: { item: LearningTrack }) {
  return (
    <div className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-3 hover:shadow-md transition-all hover:-translate-y-0.5 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{item.category}</p>
          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 mt-0.5">{item.title}</h4>
        </div>
        <span className="text-xs font-bold text-[#f97316]">{item.progress}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-500`}
          style={{ width: `${item.progress}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
        <span>{item.completedLessons}/{item.totalLessons} lessons</span>
        <span>Last: {item.lastStudied}</span>
      </div>
      <Link
        href="/dashboard/quiz"
        className="flex items-center gap-1.5 text-xs font-semibold text-[#f97316] hover:gap-2.5 transition-all"
      >
        <Play size={12} className="fill-current" />
        Continue Learning
      </Link>
    </div>
  );
}

// ─── Main Dashboard Page ───────────────────────────────────────────────────────
export default function DashboardPage() {
  const [user, setUser] = useState<{ id?: string; name: string; email: string; role: string } | null>(null);
  const [greeting, setGreeting] = useState("Good day");
  const [loading, setLoading] = useState(true);

  // Dynamic user statistics from real database records
  const [totalHours, setTotalHours] = useState("0.0h");
  const [hoursSub, setHoursSub] = useState("+0.0h this week");
  const [skillsCount, setSkillsCount] = useState(0);
  const [quizzesDone, setQuizzesDone] = useState(0);
  const [quizzesSub, setQuizzesSub] = useState("0 this month");
  const [avgScore, setAvgScore] = useState("0%");
  const [avgSub, setAvgSub] = useState("Baseline pending");
  const [streak, setStreak] = useState("0 🔥");
  const [streakSub, setStreakSub] = useState("0 days");
  const [weeklyChart, setWeeklyChart] = useState<Array<{ day: string; hours: number }>>([
    { day: "Mon", hours: 0 },
    { day: "Tue", hours: 0 },
    { day: "Wed", hours: 0 },
    { day: "Thu", hours: 0 },
    { day: "Fri", hours: 0 },
    { day: "Sat", hours: 0 },
    { day: "Sun", hours: 0 },
  ]);
  const [thisWeekHoursDisplay, setThisWeekHoursDisplay] = useState("0.0h");
  const [thisWeekQuizzesDisplay, setThisWeekQuizzesDisplay] = useState("0 quizzes");
  const [weeklyDeltaDisplay, setWeeklyDeltaDisplay] = useState("0%");
  const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);
  const [skillScores, setSkillScores] = useState<Array<{ skill: string; score: number }>>([]);
  const [learningTracks, setLearningTracks] = useState<LearningTrack[]>([]);
  const [recommendations, setRecommendations] = useState<Array<{
    id: string; title: string; category: string; reason: string; difficulty: string; estimatedTime: string; match: number;
  }>>([]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");

    (async () => {
      try {
        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        const { data: authData } = await supabase.auth.getUser();
        const stored = typeof window !== "undefined" ? localStorage.getItem("skillgap_user") : null;
        const localUser = stored ? JSON.parse(stored) : null;

        const activeUser = {
          id: authData?.user?.id || localUser?.id,
          name: authData?.user?.user_metadata?.full_name || localUser?.name || "Student",
          email: authData?.user?.email || localUser?.email || "",
          role: localUser?.role || "Developer",
        };
        setUser(activeUser);

        const userId = activeUser.id;
        const userEmail = activeUser.email;

        // 1. Fetch real quiz sessions for this authenticated user
        let sessionQuery = supabase.from("quiz_sessions").select("*").order("created_at", { ascending: false });
        if (userId) {
          sessionQuery = sessionQuery.or(`user_id.eq.${userId},user_email.eq.${userEmail || ""}`);
        } else if (userEmail) {
          sessionQuery = sessionQuery.eq("user_email", userEmail);
        }
        const { data: sessions } = await sessionQuery;

        // 2. Fetch bookmarks for activity
        let bookmarkQuery = supabase.from("bookmarks").select("*").order("created_at", { ascending: false }).limit(5);
        if (userId) {
          bookmarkQuery = bookmarkQuery.or(`user_id.eq.${userId},user_email.eq.${userEmail || ""}`);
        } else if (userEmail) {
          bookmarkQuery = bookmarkQuery.eq("user_email", userEmail);
        }
        const { data: userBookmarks } = await bookmarkQuery;

        // 3. Fetch onboarding for context
        let onbSkill = "";
        try {
          const { data: onb } = await supabase
            .from("onboarding_submissions")
            .select("selected_skill_slug, custom_skill, role")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (onb) {
            onbSkill = onb.custom_skill || onb.selected_skill_slug || "";
          }
        } catch {}

        if (sessions && sessions.length > 0) {
          // Total hours calculation from actual elapsed_seconds
          const totalSeconds = sessions.reduce((s: number, q: any) => s + (Number(q.elapsed_seconds) || 0), 0);
          const totalH = (totalSeconds / 3600);
          setTotalHours(`${totalH.toFixed(1)}h`);

          // Distinct skills
          const distinctSkills = new Set(sessions.map((q: any) => q.skill_name || q.skill_slug));
          setSkillsCount(distinctSkills.size);

          // Total completed quizzes
          setQuizzesDone(sessions.length);

          // Average score
          const avg = Math.round(sessions.reduce((s: number, q: any) => s + (Number(q.score_percent) || 0), 0) / sessions.length);
          setAvgScore(`${avg}%`);
          setAvgSub(`${sessions.length} evaluated`);

          // This month calculation
          const now = new Date();
          const thisMonthSessions = sessions.filter((q: any) => {
            const d = new Date(q.created_at);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          });
          setQuizzesSub(`${thisMonthSessions.length} this month`);

          // Weekly breakdown
          const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          const daysOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
          const weeklyMap: Record<string, number> = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
          let currentWeekSeconds = 0;
          let currentWeekQuizzes = 0;

          const startOfWeek = new Date(now);
          const currentDayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1; // Mon = 0
          startOfWeek.setDate(now.getDate() - currentDayOfWeek);
          startOfWeek.setHours(0, 0, 0, 0);

          sessions.forEach((q: any) => {
            const qDate = new Date(q.created_at);
            if (qDate >= startOfWeek) {
              const dName = dayNames[qDate.getDay()];
              if (weeklyMap[dName] !== undefined) {
                const h = (Number(q.elapsed_seconds) || 0) / 3600;
                weeklyMap[dName] += h;
              }
              currentWeekSeconds += Number(q.elapsed_seconds) || 0;
              currentWeekQuizzes += 1;
            }
          });

          const currentWeekH = (currentWeekSeconds / 3600);
          setHoursSub(`+${currentWeekH.toFixed(1)}h this week`);
          setThisWeekHoursDisplay(`${currentWeekH.toFixed(1)}h`);
          setThisWeekQuizzesDisplay(`${currentWeekQuizzes} quizzes`);
          setWeeklyDeltaDisplay(currentWeekQuizzes > 0 ? `+${currentWeekQuizzes * 10}%` : "0%");

          setWeeklyChart(daysOrder.map(d => ({ day: d, hours: weeklyMap[d] })));

          // Streak calculation from active consecutive dates
          const datesSet = new Set(sessions.map((q: any) => new Date(q.created_at).toISOString().slice(0, 10)));
          let currentStreak = 0;
          let checkDate = new Date();
          while (true) {
            const dateStr = checkDate.toISOString().slice(0, 10);
            if (datesSet.has(dateStr)) {
              currentStreak += 1;
              checkDate.setDate(checkDate.getDate() - 1);
            } else {
              break;
            }
          }
          setStreak(`${currentStreak} 🔥`);
          setStreakSub(currentStreak > 0 ? `${currentStreak} day streak` : "Start a streak today");

          // Skill scores breakdown
          const skillScoreMap: Record<string, { total: number; count: number }> = {};
          sessions.forEach((q: any) => {
            const name = q.skill_name || "General";
            if (!skillScoreMap[name]) skillScoreMap[name] = { total: 0, count: 0 };
            skillScoreMap[name].total += Number(q.score_percent) || 0;
            skillScoreMap[name].count += 1;
          });
          const computedSkills = Object.entries(skillScoreMap).map(([skill, data]) => ({
            skill,
            score: Math.round(data.total / data.count),
          }));
          setSkillScores(computedSkills);

          // Recent Activity
          const activities: ActivityItem[] = sessions.slice(0, 5).map((q: any) => ({
            id: q.id,
            icon: "⚡",
            title: `Completed ${q.skill_name || "Quiz"}`,
            subtitle: `${q.correct_answers}/${q.total_questions} correct · ${q.difficulty}`,
            score: Number(q.score_percent) || 0,
            time: new Date(q.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          }));
          setRecentActivities(activities);

          // Learning tracks
          const tracks: LearningTrack[] = computedSkills.map((s, idx) => ({
            id: `track-${idx}`,
            category: "Active Path",
            title: s.skill,
            progress: s.score,
            completedLessons: Math.min(10, Math.round((s.score / 100) * 10)),
            totalLessons: 10,
            lastStudied: "Recent",
            color: s.score >= 80 ? "from-emerald-500 to-teal-600" : "from-[#f97316] to-[#fb923c]",
          }));
          setLearningTracks(tracks);

          // Dynamic Recommendations
          const recs = computedSkills.map((s, idx) => ({
            id: `rec-${idx}`,
            title: `${s.skill} Mastery Practice`,
            category: "Target Practice",
            reason: s.score < 80 ? `Current score: ${s.score}%. Practice to reach 80% benchmark.` : "Mastery achieved! Level up with advanced problems.",
            difficulty: s.score < 60 ? "Beginner" : s.score < 80 ? "Intermediate" : "Advanced",
            estimatedTime: "2–3 hours",
            match: Math.min(99, Math.max(75, 100 - s.score + 15)),
          }));
          setRecommendations(recs);
        } else {
          // Zero State for New Accounts
          setTotalHours("0.0h");
          setHoursSub("+0.0h this week");
          setSkillsCount(0);
          setQuizzesDone(0);
          setQuizzesSub("0 this month");
          setAvgScore("0%");
          setAvgSub("No quizzes taken yet");
          setStreak("0 🔥");
          setStreakSub("Start your streak");
          setThisWeekHoursDisplay("0.0h");
          setThisWeekQuizzesDisplay("0 quizzes");
          setWeeklyDeltaDisplay("0%");
          setRecentActivities([]);
          setSkillScores([]);
          setRecommendations(onbSkill ? [
            {
              id: "onb-rec-0",
              title: `${onbSkill.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase())} Foundations`,
              category: "Recommended",
              reason: "Based on your onboarding selection.",
              difficulty: "Beginner",
              estimatedTime: "2 hours",
              match: 95,
            }
          ] : []);
          setLearningTracks(onbSkill ? [
            {
              id: "onb-track-0",
              category: "Primary Goal",
              title: onbSkill.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
              progress: 0,
              completedLessons: 0,
              totalLessons: 10,
              lastStudied: "Not started",
              color: "from-[#f97316] to-[#fb923c]",
            }
          ] : []);
        }
      } catch (err) {
        console.warn("Dashboard stats calculation note:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-up">

      {/* ── Welcome Banner ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#f97316] via-[#fb923c] to-[#fdba74] p-6 sm:p-8 text-white shadow-md shadow-orange-500/15">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.08\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
        <div className="absolute right-0 top-0 w-72 h-72 bg-white/15 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="text-white/90 text-sm font-semibold">{greeting} 👋</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">Welcome back, {firstName}!</h2>
            <p className="text-white/95 text-sm mt-1.5">
              {quizzesDone > 0
                ? <>You have completed <strong className="text-white underline decoration-white/40">{quizzesDone} quizzes</strong> with an average score of <strong className="text-white underline decoration-white/40">{avgScore}</strong>.</>
                : <>Welcome to SkillGap AI! Start by taking your <strong className="text-white underline decoration-white/40">first diagnostic quiz</strong> to map your skills.</>}
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link href="/dashboard/quiz"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#ea580c] text-sm font-bold hover:bg-orange-50 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5">
              <Zap size={15} />
              Generate Quiz
            </Link>
            <Link href="/dashboard/analysis"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 border border-white/30 text-white text-sm font-semibold hover:bg-white/30 transition-colors">
              <BrainCircuit size={15} />
              Analyze Gaps
            </Link>
          </div>
        </div>
      </div>

      {/* ── Stat Cards ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        <div className="col-span-2 lg:col-span-2 xl:col-span-2">
          <StatCard icon={Clock} label="Total Learning Hours" value={totalHours} sub={hoursSub} color="from-[#f97316] to-[#fb923c]" />
        </div>
        <div className="col-span-2 lg:col-span-2 xl:col-span-2">
          <StatCard icon={BookOpen} label="Skills Learning" value={skillsCount} sub={skillsCount > 0 ? `${skillsCount} active track${skillsCount > 1 ? "s" : ""}` : "Start first topic"} color="from-[#fb923c] to-[#fdba74]" />
        </div>
        <div className="xl:col-span-1">
          <StatCard icon={Target} label="Quizzes Done" value={quizzesDone} sub={quizzesSub} color="from-emerald-400 to-teal-500" />
        </div>
        <div className="xl:col-span-1">
          <StatCard icon={Award} label="Avg Score" value={avgScore} sub={avgSub} color="from-[#f97316] to-[#f59e0b]" />
        </div>
        <div className="xl:col-span-1">
          <StatCard icon={Flame} label="Streak" value={streak} sub={streakSub} color="from-[#fb923c] to-rose-400" />
        </div>
      </div>

      {/* ── Main Grid: Charts + Activity ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Learning Hours Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Learning Activity</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Hours studied this week</p>
            </div>
            <span className="text-xs font-semibold text-[#f97316] bg-orange-50 dark:bg-orange-950/40 px-2.5 py-1 rounded-full border border-orange-200/60 dark:border-orange-800/60">This Week</span>
          </div>
          <MiniBarChart weekly={weeklyChart} />
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{thisWeekHoursDisplay}</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">This week</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{thisWeekQuizzesDisplay}</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">Attempted</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">{weeklyDeltaDisplay}</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">vs last week</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900 dark:text-white">Recent Activity</h3>
            <Link href="/dashboard/progress" className="text-xs font-semibold text-[#f97316] hover:underline">View all</Link>
          </div>
          <div>
            {recentActivities.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500 space-y-2">
                <Target size={24} className="mx-auto text-[#f97316] opacity-60" />
                <p>No recent activity yet.</p>
                <Link href="/dashboard/quiz" className="text-xs font-bold text-[#f97316] hover:underline inline-block">
                  Take your first quiz →
                </Link>
              </div>
            ) : (
              recentActivities.map(item => (
                <ActivityRow key={item.id} item={item} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Skill Scores + Continue Learning ───────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Skill Scores */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 dark:text-white">Skill Scores</h3>
            <Link href="/dashboard/analysis" className="text-xs font-semibold text-[#f97316] hover:underline">Analyze gaps</Link>
          </div>
          {skillScores.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500 space-y-2">
              <p>No assessed skills yet.</p>
              <p className="text-[11px]">Take a quiz to generate your competency scores.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {skillScores.map(s => (
                <SkillBar key={s.skill} skill={s.skill} score={s.score} />
              ))}
            </div>
          )}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> 80%+ Strong</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#f97316]" /> 60–79% Developing</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-400" /> &lt;60% Gap</span>
            </div>
          </div>
        </div>

        {/* Continue Learning */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white">Continue Learning</h3>
            <Link href="/dashboard/learning" className="text-xs font-semibold text-[#f97316] hover:underline">View all</Link>
          </div>
          {learningTracks.length === 0 ? (
            <div className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-8 text-center space-y-2 shadow-sm">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Ready to start learning</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Pick any engineering subject to launch your first quiz session.</p>
              <Link href="/dashboard/quiz" className="inline-flex items-center gap-1.5 px-4 py-2 mt-2 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-xs font-bold shadow-sm">
                <Zap size={12} /> Explore Topics
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {learningTracks.map(item => (
                <LearningCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Recommended Skills ─────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Recommended for You</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Based on your gaps and learning goals</p>
          </div>
          <Link href="/dashboard/recommendations" className="text-xs font-semibold text-[#f97316] flex items-center gap-1 hover:underline">
            View all <ArrowRight size={12} />
          </Link>
        </div>
        {recommendations.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
            <p>Recommendations will appear as you complete quizzes and set your learning goals.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommendations.map(rec => (
              <div key={rec.id} className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-800/80 hover:border-[#f97316] dark:hover:border-[#f97316] transition-all group hover:-translate-y-0.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{rec.category}</span>
                  <span className="text-[11px] font-bold text-[#f97316] bg-orange-50 dark:bg-orange-950/40 px-1.5 py-0.5 rounded-full border border-orange-200/60 dark:border-orange-800/60">{rec.match}% match</span>
                </div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">{rec.title}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">{rec.reason}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">{rec.estimatedTime} · {rec.difficulty}</span>
                  <Link href="/dashboard/quiz" className="text-[11px] font-semibold text-[#f97316] flex items-center gap-0.5 hover:gap-1.5 transition-all">
                    Start <ChevronRight size={10} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Quick Actions ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { href: "/dashboard/quiz", icon: Zap, label: "Generate a Quiz", desc: "Test your knowledge with AI-generated questions", color: "from-[#f97316] to-[#fb923c]" },
          { href: "/dashboard/learning", icon: Play, label: "Start Learning Session", desc: "Continue from where you left off", color: "from-[#fb923c] to-[#fdba74]" },
          { href: "/dashboard/analysis", icon: BrainCircuit, label: "Analyze Skill Gaps", desc: "Identify and close your knowledge gaps", color: "from-emerald-400 to-teal-500" },
        ].map(action => (
          <Link key={action.href} href={action.href}
            className="flex items-center gap-4 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0d111a] hover:shadow-md hover:border-orange-200 dark:hover:border-orange-500/30 transition-all hover:-translate-y-0.5 group">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${action.color} text-white shadow-sm group-hover:scale-105 transition-transform`}>
              <action.icon size={20} />
            </span>
            <div>
              <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{action.label}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">{action.desc}</p>
            </div>
            <ArrowRight size={14} className="ml-auto text-slate-300 dark:text-slate-600 group-hover:text-[#f97316] group-hover:translate-x-0.5 transition-all" />
          </Link>
        ))}
      </div>
    </div>
  );
}

