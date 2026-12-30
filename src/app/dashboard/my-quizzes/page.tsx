"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ClipboardList, CheckCircle2, XCircle, Zap, Trophy, Loader2 } from "lucide-react";

interface QuizSessionRecord {
  id: string;
  skill_slug: string;
  skill_name: string;
  difficulty: string;
  total_questions: number;
  correct_answers: number;
  score_percent: number;
  elapsed_seconds: number;
  created_at: string;
}

export default function MyQuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizSessionRecord[]>([]);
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

        const { data, error } = await query;
        if (!error && data) {
          setQuizzes(data as QuizSessionRecord[]);
        }
      } catch (err) {
        console.warn("MyQuizzes fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const total = quizzes.length;
  const avg = total > 0 ? Math.round(quizzes.reduce((s, q) => s + Number(q.score_percent || 0), 0) / total) : 0;
  const best = total > 0 ? Math.max(...quizzes.map(q => Number(q.score_percent || 0))) : 0;
  const thisMonthCount = quizzes.filter(q => {
    const d = new Date(q.created_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-[#f4d9a0]">My Quizzes & Results</h2>
          <p className="text-sm text-[#7a5c3a] dark:text-[#c4a47c] mt-0.5">Your complete quiz history and performance</p>
        </div>
        <Link href="/dashboard/quiz" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#c8792c] to-[#5b4632] text-[#fdf6ec] text-sm font-bold shadow-[0_4px_14px_-4px_rgba(200,121,44,0.6)] hover:shadow-[0_8px_20px_-4px_rgba(200,121,44,0.7)] hover:-translate-y-0.5 transition-all">
          <Zap size={14} /> New Quiz
        </Link>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Quizzes", value: total, icon: ClipboardList, color: "from-[#c8792c] to-[#5b4632]" },
          { label: "Average Score", value: total > 0 ? `${avg}%` : "0%", icon: Trophy, color: "from-[#c8792c] to-[#e8923c]" },
          { label: "Best Score", value: total > 0 ? `${best}%` : "0%", icon: CheckCircle2, color: "from-emerald-500 to-teal-600" },
          { label: "This Month", value: thisMonthCount, icon: Zap, color: "from-[#5b4632] to-[#261508]" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-[#fff8ef] dark:bg-[#261508] rounded-2xl border border-[#e8d5b7] dark:border-[#3d2510] p-4 shadow-sm">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-[#fdf6ec] shadow-sm mb-2`}><Icon size={16} /></span>
            <p className="text-xl font-extrabold text-stone-900 dark:text-[#f4d9a0]">{value}</p>
            <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c]">{label}</p>
          </div>
        ))}
      </div>

      {/* Quiz history table */}
      <div className="bg-[#fff8ef] dark:bg-[#261508] rounded-2xl border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e8d5b7]/60 dark:border-[#3d2510]">
          <h3 className="font-bold text-stone-900 dark:text-[#f4d9a0]">Quiz History</h3>
        </div>
        {loading ? (
          <div className="p-8 flex items-center justify-center text-[#7a5c3a] dark:text-[#c4a47c] gap-2">
            <Loader2 size={18} className="animate-spin" />
            <span>Loading quiz history…</span>
          </div>
        ) : quizzes.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <ClipboardList size={32} className="mx-auto text-[#c8792c] opacity-60" />
            <p className="font-semibold text-stone-800 dark:text-[#f4d9a0]">No quizzes completed yet</p>
            <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c]">Take your first diagnostic quiz to track your mastery scores.</p>
            <Link href="/dashboard/quiz" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c8792c] to-[#5b4632] text-white text-xs font-bold shadow-sm">
              <Zap size={12} /> Start a Quiz
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#e8d5b7]/50 dark:divide-[#3d2510]">
            {quizzes.map(quiz => {
              const score = Number(quiz.score_percent || 0);
              const dateStr = new Date(quiz.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
              const minutes = Math.floor((quiz.elapsed_seconds || 0) / 60);
              const seconds = (quiz.elapsed_seconds || 0) % 60;
              const timeDisplay = `${minutes}m ${seconds}s`;

              return (
                <div key={quiz.id} className="flex items-center gap-4 px-5 py-4 hover:bg-[#f5e9d4] dark:hover:bg-[#3d2510] transition-colors">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold shrink-0 ${
                    score >= 75 ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300" :
                    score >= 60 ? "bg-[#f5e9d4] dark:bg-[#3d2510] text-[#c8792c] dark:text-[#f4d9a0]" :
                    "bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300"
                  }`}>
                    {score}%
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-stone-900 dark:text-[#f4d9a0] truncate">{quiz.skill_name}</p>
                    <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c]">{quiz.correct_answers}/{quiz.total_questions} correct · {quiz.difficulty} · {dateStr}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`hidden sm:block text-xs font-semibold px-2.5 py-1 rounded-full ${
                      score >= 75 ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400" :
                      "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400"
                    }`}>
                      {timeDisplay}
                    </span>
                    {score >= 75 ? <CheckCircle2 size={16} className="text-emerald-500" /> : <XCircle size={16} className="text-rose-400" />}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
