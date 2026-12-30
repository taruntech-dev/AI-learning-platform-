"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trophy, RotateCcw, Zap, CheckCircle2, XCircle,
  TrendingUp, TrendingDown, Clock, Target, BarChart3, BookOpen
} from "lucide-react";

type ResultData = {
  config: { subject: string; customSubject: string; topic: string; difficulty: string; mode: string };
  questions: { id: string; question: string; options: string[]; correctIndex: number; explanation: string }[];
  answers: (number | null)[];
  submittedAt: string;
  timeTaken: number;
};

function ScoreRing({ pct }: { pct: number }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const color = pct >= 80 ? "#22c55e" : pct >= 60 ? "#f59e0b" : "#ef4444";
  return (
    <svg width="140" height="140" className="-rotate-90">
      <circle cx="70" cy="70" r={r} fill="none" stroke="currentColor" strokeWidth="10" className="text-stone-100 dark:text-white/8" />
      <circle
        cx="70" cy="70" r={r} fill="none"
        stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        style={{ transition: "stroke-dasharray 1s ease" }}
      />
    </svg>
  );
}

export default function QuizResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<ResultData | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("quiz_results");
    if (!stored) { router.push("/dashboard/quiz"); return; }
    setData(JSON.parse(stored));
  }, [router]);

  if (!data) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f97316] to-[#fb923c] animate-pulse shadow-md" />
    </div>
  );

  const correct = data.answers.filter((a, i) => a === data.questions[i].correctIndex).length;
  const total = data.questions.length;
  const pct = Math.round((correct / total) * 100);
  const subject = data.config.subject === "Custom Subject" ? data.config.customSubject : data.config.subject;
  const mins = Math.floor(data.timeTaken / 60);
  const secs = data.timeTaken % 60;

  // Topic performance breakdown
  const goodTopics: string[] = [];
  const weakTopics: string[] = [];
  data.questions.forEach((q, i) => {
    if (data.answers[i] === q.correctIndex) goodTopics.push(`Q${i + 1}`);
    else weakTopics.push(`Q${i + 1}`);
  });

  const grade = pct >= 90 ? { label: "Excellent! 🏆", color: "text-emerald-600", bg: "from-emerald-400 to-teal-500" }
    : pct >= 75 ? { label: "Great Job! 🎯", color: "text-[#f97316]", bg: "from-[#f97316] to-[#fb923c]" }
    : pct >= 60 ? { label: "Good Effort 📚", color: "text-slate-700", bg: "from-slate-600 to-slate-800" }
    : { label: "Keep Practicing 💪", color: "text-rose-600", bg: "from-rose-400 to-rose-600" };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      {/* Score Hero */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 text-center space-y-4 shadow-sm">
        <div className="flex items-center justify-center">
          <div className="relative">
            <ScoreRing pct={pct} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-900">{pct}%</span>
              <span className="text-xs text-slate-400 font-medium">Score</span>
            </div>
          </div>
        </div>
        <div>
          <h2 className={`text-2xl font-extrabold ${grade.color}`}>{grade.label}</h2>
          <p className="text-slate-500 text-sm mt-1">{subject} · {data.config.difficulty}</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          {[
            { icon: CheckCircle2, label: "Correct", value: correct, color: "text-emerald-600" },
            { icon: XCircle, label: "Incorrect", value: total - correct, color: "text-rose-600" },
            { icon: Clock, label: "Time Taken", value: data.timeTaken > 0 ? `${mins}:${String(secs).padStart(2,"0")}` : "—", color: "text-slate-700" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="space-y-1">
              <Icon size={18} className={`mx-auto ${color}`} />
              <p className="text-lg font-extrabold text-slate-900">{value}</p>
              <p className="text-[11px] text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200/60 p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={16} className="text-emerald-600" />
            <h3 className="font-bold text-sm text-emerald-800">Topics You Nailed</h3>
          </div>
          {goodTopics.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {goodTopics.map(t => (
                <span key={t} className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-semibold">{t} ✓</span>
              ))}
            </div>
          ) : <p className="text-xs text-emerald-600">Keep practicing to improve!</p>}
        </div>

        <div className="bg-rose-50/70 rounded-2xl border border-rose-200/60 p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown size={16} className="text-rose-600" />
            <h3 className="font-bold text-sm text-rose-800">Needs Improvement</h3>
          </div>
          {weakTopics.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {weakTopics.map(t => (
                <span key={t} className="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold">{t} ✗</span>
              ))}
            </div>
          ) : <p className="text-xs text-rose-600">Perfect score on all questions!</p>}
        </div>
      </div>

      {/* Detailed Review */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <button
          onClick={() => setShowDetail(!showDetail)}
          className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-[#f97316]" />
            <span className="font-bold text-slate-900">Review All Questions & Explanations</span>
          </div>
          <span className="text-xs font-semibold text-[#f97316]">
            {showDetail ? "Collapse" : "Expand"}
          </span>
        </button>

        {showDetail && (
          <div className="border-t border-slate-100 divide-y divide-slate-100">
            {data.questions.map((q, i) => {
              const userAns = data.answers[i];
              const isCorrect = userAns === q.correctIndex;
              return (
                <div key={q.id} className="p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    {isCorrect
                      ? <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                      : <XCircle size={16} className="text-rose-500 shrink-0 mt-0.5" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-400 mb-0.5">Question {i + 1}</p>
                      <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                    </div>
                  </div>
                  <div className="ml-7 space-y-1.5">
                    {q.options.map((opt, idx) => {
                      const isRight = idx === q.correctIndex;
                      const isUser = idx === userAns;
                      let cls = "text-slate-600";
                      if (isRight) cls = "text-emerald-700 font-semibold";
                      else if (isUser && !isRight) cls = "text-rose-600 line-through";
                      return (
                        <p key={idx} className={`text-xs flex items-center gap-1.5 ${cls}`}>
                          <span className="w-4 h-4 rounded-full border flex items-center justify-center text-[9px] font-bold shrink-0 border-current">{String.fromCharCode(65+idx)}</span>
                          {opt}
                          {isRight && " ✓"}
                        </p>
                      );
                    })}
                  </div>
                  <div className="ml-7 p-3 rounded-xl bg-orange-50/70 border border-orange-200/70">
                    <p className="text-[11px] font-bold text-[#f97316] uppercase tracking-wider mb-0.5">Explanation</p>
                    <p className="text-xs text-slate-800 leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => { sessionStorage.removeItem("quiz_results"); router.push("/dashboard/quiz/take"); }}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all hover:-translate-y-0.5"
        >
          <RotateCcw size={16} /> Retry This Quiz
        </button>
        <Link
          href="/dashboard/quiz"
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-sm font-bold shadow-md shadow-orange-500/20 hover:from-[#ea580c] hover:to-[#f97316] hover:-translate-y-0.5 transition-all"
        >
          <Zap size={16} /> Generate Another Quiz
        </Link>
        <Link
          href="/dashboard/analysis"
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl border border-orange-200 bg-orange-50 text-[#f97316] text-sm font-bold hover:bg-orange-100/70 transition-all hover:-translate-y-0.5"
        >
          <Target size={16} /> Analyze Gaps
        </Link>
      </div>
    </div>
  );
}

