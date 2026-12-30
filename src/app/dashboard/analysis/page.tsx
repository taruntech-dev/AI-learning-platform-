"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BrainCircuit, Target, TrendingUp, AlertTriangle, Zap, ChevronRight, Loader2 } from "lucide-react";

interface CompetencyScoreRecord {
  id: string;
  skill_slug: string;
  skill_name: string;
  competency_name: string;
  score: number;
  target_score: number;
  gap: number;
  assessed_at: string;
}

export default function AnalysisPage() {
  const [scores, setScores] = useState<CompetencyScoreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        const { data: authData } = await supabase.auth.getUser();
        const localUser = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("skillgap_user") || "{}") : null;
        const userId = authData?.user?.id || localUser?.id;
        const userEmail = authData?.user?.email || localUser?.email;

        let query = supabase.from("competency_scores").select("*").order("assessed_at", { ascending: false });
        if (userId) {
          query = query.or(`user_id.eq.${userId},user_email.eq.${userEmail || ""}`);
        } else if (userEmail) {
          query = query.eq("user_email", userEmail);
        }

        const { data, error } = await query;
        if (!error && data) {
          setScores(data as CompetencyScoreRecord[]);
        }
      } catch (err) {
        console.warn("Competency scores fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Compute skill-by-skill aggregations
  const skillMap: Record<string, { total: number; count: number }> = {};
  scores.forEach(s => {
    const key = s.skill_name || "General";
    if (!skillMap[key]) skillMap[key] = { total: 0, count: 0 };
    skillMap[key].total += Number(s.score || 0);
    skillMap[key].count += 1;
  });

  const skillScores = Object.entries(skillMap).map(([skill, data]) => ({
    skill,
    score: Math.round(data.total / data.count),
  }));

  const totalEvaluations = scores.length;
  const overallAvg = totalEvaluations > 0
    ? Math.round(scores.reduce((s, c) => s + Number(c.score || 0), 0) / totalEvaluations)
    : 0;

  const criticalCount = scores.filter(s => Number(s.score || 0) < 60).length;
  const moderateCount = scores.filter(s => Number(s.score || 0) >= 60 && Number(s.score || 0) < 80).length;

  const gaps = scores
    .filter(s => Number(s.score || 0) < 80)
    .map(s => {
      const score = Number(s.score || 0);
      const benchmark = Number(s.target_score || 80);
      return {
        id: s.id,
        skill: s.skill_name,
        area: s.competency_name || s.skill_name,
        score,
        benchmark,
        severity: score < 60 ? ("critical" as const) : ("moderate" as const),
        desc: `Identified gap in ${s.competency_name || s.skill_name}. Current measured proficiency is ${score}%, compared against the target benchmark of ${benchmark}%.`,
      };
    });

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f97316] to-[#fb923c] flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
          <BrainCircuit size={22} className="text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">AI Competency Gap Analysis</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Pinpointed skill gaps identified from your assessment history</p>
        </div>
      </div>

      {/* Overall health */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Overall Competency", value: totalEvaluations > 0 ? `${overallAvg}%` : "0%", color: "text-[#f97316]", bg: "from-[#f97316] to-[#fb923c]", icon: Target },
          { label: "Critical Gaps", value: criticalCount, color: "text-rose-600 dark:text-rose-400", bg: "from-rose-500 to-rose-600", icon: AlertTriangle },
          { label: "Moderate Gaps", value: moderateCount, color: "text-amber-600 dark:text-amber-400", bg: "from-amber-400 to-amber-500", icon: TrendingUp },
        ].map(({ label, value, color, bg, icon: Icon }) => (
          <div key={label} className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center gap-4 shadow-sm">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${bg} text-white shadow-sm shrink-0`}><Icon size={18} /></span>
            <div>
              <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Skill scores */}
      <div className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-white">Skill-by-Skill Breakdown</h3>
        {loading ? (
          <div className="py-6 flex items-center justify-center text-slate-400 gap-2">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-xs">Loading competency breakdown…</span>
          </div>
        ) : skillScores.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500 space-y-1">
            <p>No skill-level assessments recorded yet.</p>
            <p>Your breakdown will automatically populate as you complete quizzes.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {skillScores.map(({ skill, score }) => {
              const color = score >= 80 ? "from-emerald-500 to-teal-600" : score >= 60 ? "from-[#f97316] to-[#fb923c]" : "from-rose-500 to-rose-600";
              const label = score >= 80 ? "Strong" : score >= 60 ? "Developing" : "Gap";
              const labelColor = score >= 80 ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60" : score >= 60 ? "text-[#f97316] bg-orange-50 dark:bg-orange-950/40 border border-orange-200/60 dark:border-orange-800/60" : "text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-800/60";
              return (
                <div key={skill} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{skill}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${labelColor}`}>{label}</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{score}%</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${color}`} style={{ width: `${score}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Critical gaps */}
      <div className="space-y-3">
        <h3 className="font-bold text-slate-900 dark:text-white">Identified Gap Areas</h3>
        {loading ? (
          <div className="py-6 flex items-center justify-center text-slate-400 gap-2">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-xs">Analyzing gap areas…</span>
          </div>
        ) : gaps.length === 0 ? (
          <div className="bg-white dark:bg-[#0d111a] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-8 text-center space-y-3 shadow-sm">
            <Target size={32} className="mx-auto text-[#f97316] opacity-60" />
            <p className="font-semibold text-slate-900 dark:text-white">No skill gaps identified yet</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
              Take a diagnostic assessment to test your knowledge against industry benchmarks.
            </p>
            <Link
              href="/dashboard/quiz"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-xs font-bold shadow-sm"
            >
              <Zap size={12} /> Take Assessment
            </Link>
          </div>
        ) : (
          gaps.map(gap => (
            <div
              key={gap.id || gap.area}
              onClick={() => setSelected(selected === gap.area ? null : gap.area)}
              className={`bg-white dark:bg-[#0d111a] rounded-2xl border cursor-pointer transition-all shadow-sm hover:shadow-md ${
                gap.severity === "critical"
                  ? "border-rose-200 dark:border-rose-900/60 hover:border-rose-300 dark:hover:border-rose-700"
                  : "border-slate-200/80 dark:border-slate-800/80 hover:border-orange-200 dark:hover:border-orange-500/30"
              }`}
            >
              <div className="flex items-center justify-between p-5">
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${gap.severity === "critical" ? "bg-rose-500" : "bg-[#f97316]"}`} />
                  <div>
                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{gap.area}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{gap.skill} · Score: {gap.score}% vs {gap.benchmark}% benchmark</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${gap.severity === "critical" ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/60" : "bg-orange-50 dark:bg-orange-950/40 text-[#f97316] border border-orange-200/60 dark:border-orange-800/60"}`}>
                    {gap.severity === "critical" ? "Critical" : "Moderate"}
                  </span>
                  <ChevronRight size={14} className={`text-slate-400 dark:text-slate-500 transition-transform ${selected === gap.area ? "rotate-90" : ""}`} />
                </div>
              </div>

              {selected === gap.area && (
                <div className="px-5 pb-5 pt-0 space-y-3 border-t border-slate-100 dark:border-slate-800/80">
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-3">{gap.desc}</p>
                  <Link
                    href="/dashboard/quiz"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-xs font-bold shadow-sm hover:from-[#ea580c] hover:to-[#f97316] transition-all"
                  >
                    <Zap size={12} /> Practice This Topic
                  </Link>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="text-center pt-2">
        <Link href="/dashboard/quiz" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white font-bold text-sm shadow-md shadow-orange-500/20 hover:from-[#ea580c] hover:to-[#f97316] hover:-translate-y-0.5 transition-all">
          <Zap size={16} /> Generate Targeted Quiz
        </Link>
      </div>
    </div>
  );
}

