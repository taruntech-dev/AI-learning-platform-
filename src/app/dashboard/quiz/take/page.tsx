"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, Timer, Flag, AlertTriangle } from "lucide-react";

type Question = {
  id: string;
  type: "mcq" | "truefalse";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

type QuizData = {
  config: {
    subject: string;
    customSubject: string;
    topic: string;
    difficulty: string;
    questionCount: number;
    mode: "practice" | "timed";
  };
  questions: Question[];
  generatedAt: string;
};

export default function QuizTakePage() {
  const router = useRouter();
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [submitConfirm, setSubmitConfirm] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("current_quiz");
    if (!stored) { router.push("/dashboard/quiz"); return; }
    const data: QuizData = JSON.parse(stored);
    setQuizData(data);
    setAnswers(new Array(data.questions.length).fill(null));
    if (data.config.mode === "timed") {
      setTimeLeft(data.config.questionCount * 60); // 1 min per question
    }
  }, [router]);

  // Countdown timer
  useEffect(() => {
    if (!quizData || quizData.config.mode !== "timed" || timeLeft <= 0 || isSubmitted) return;
    const t = setInterval(() => setTimeLeft(p => {
      if (p <= 1) { handleSubmit(); return 0; }
      return p - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [quizData, timeLeft, isSubmitted]);

  const handleSubmit = useCallback(() => {
    if (!quizData) return;
    const timeTaken = quizData.config.mode === "timed"
      ? quizData.config.questionCount * 60 - timeLeft
      : 0;

    const results = {
      config: quizData.config,
      questions: quizData.questions,
      answers,
      submittedAt: new Date().toISOString(),
      timeTaken,
    };
    sessionStorage.setItem("quiz_results", JSON.stringify(results));

    // Save quiz attempt, answers, and competency scores to Supabase backend
    (async () => {
      try {
        const userStr = typeof window !== "undefined" ? localStorage.getItem("skillgap_user") : null;
        const userObj = userStr ? JSON.parse(userStr) : null;
        const correctCount = quizData.questions.reduce(
          (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
          0
        );
        const scorePercent = Math.round((correctCount / quizData.questions.length) * 100);

        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        const { data: authData } = await supabase.auth.getUser();
        const userId = authData?.user?.id || userObj?.id || null;
        const userEmail = authData?.user?.email || userObj?.email || "guest@skillgap.ai";

        const skillSlug = (quizData.config.subject || "general").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const skillName = quizData.config.subject === "Custom Subject" ? quizData.config.customSubject : (quizData.config.subject || "General Quiz");

        const { data: sessionData } = await supabase
          .from("quiz_sessions")
          .insert({
            user_id: userId,
            user_email: userEmail,
            skill_slug: skillSlug,
            skill_name: skillName,
            difficulty: quizData.config.difficulty || "Intermediate",
            total_questions: quizData.questions.length,
            correct_answers: correctCount,
            score_percent: scorePercent,
            elapsed_seconds: timeTaken,
            completed: true,
          })
          .select()
          .single();

        if (sessionData?.id) {
          const answerRows = quizData.questions.map((q, i) => ({
            session_id: sessionData.id,
            question_index: i + 1,
            question_text: q.question,
            selected_index: answers[i],
            answer_text: answers[i] !== null && answers[i] !== undefined ? q.options[answers[i]] || "" : "",
            is_correct: answers[i] === q.correctIndex,
            competency: (q as any).competency || quizData.config.topic || skillName,
          }));
          await supabase.from("quiz_answers").insert(answerRows);

          // Insert competency score for user's gap analysis (omitting generated column 'gap')
          await supabase.from("competency_scores").insert({
            user_id: userId,
            user_email: userEmail,
            skill_slug: skillSlug,
            skill_name: skillName,
            competency_name: quizData.config.topic || skillName,
            score: scorePercent,
            target_score: 80,
            assessed_at: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.warn("Supabase quiz session log note:", err);
      }
    })();

    router.push("/dashboard/quiz/results");
  }, [quizData, answers, timeLeft, router]);

  const handleAnswer = (optionIdx: number) => {
    if (isSubmitted) return;
    const newAnswers = [...answers];
    newAnswers[currentQ] = optionIdx;
    setAnswers(newAnswers);
    if (quizData?.config.mode === "practice") {
      setShowExplanation(true);
    }
  };

  const goNext = () => {
    setShowExplanation(false);
    setCurrentQ(q => Math.min(q + 1, (quizData?.questions.length || 1) - 1));
  };

  const goPrev = () => {
    setShowExplanation(false);
    setCurrentQ(q => Math.max(q - 1, 0));
  };

  const toggleFlag = () => {
    setFlagged(prev => {
      const n = new Set(prev);
      n.has(currentQ) ? n.delete(currentQ) : n.add(currentQ);
      return n;
    });
  };

  if (!quizData) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f97316] to-[#fb923c] animate-pulse mx-auto shadow-md" />
        <p className="text-slate-500 text-sm">Loading quiz…</p>
      </div>
    </div>
  );

  const q = quizData.questions[currentQ];
  const answered = answers[currentQ];
  const isPractice = quizData.config.mode === "practice";
  const answeredCount = answers.filter(a => a !== null).length;
  const totalQ = quizData.questions.length;
  const progressPct = ((currentQ + 1) / totalQ) * 100;

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeWarning = quizData.config.mode === "timed" && timeLeft < 120;

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-up">

      {/* Header: progress + timer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-4 shadow-sm">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">Question {currentQ + 1} of {totalQ}</span>
            <span>{answeredCount}/{totalQ} answered</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#f97316] to-[#fb923c] rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {quizData.config.mode === "timed" && (
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold ${timeWarning ? "bg-rose-100 text-rose-600 animate-pulse" : "bg-slate-100 text-slate-700"}`}>
            <Timer size={14} />
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
        )}

        <button
          onClick={toggleFlag}
          className={`p-2 rounded-xl transition-colors ${flagged.has(currentQ) ? "text-[#f97316] bg-orange-50" : "text-slate-400 hover:bg-slate-100"}`}
          title="Flag for review"
        >
          <Flag size={15} />
        </button>
      </div>

      {/* Subject + Difficulty badge */}
      <div className="flex items-center gap-2 text-xs">
        <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-[#f97316] font-semibold border border-orange-200/70">
          {quizData.config.subject === "Custom Subject" ? quizData.config.customSubject : quizData.config.subject}
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
          {quizData.config.difficulty}
        </span>
        {isPractice && <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-semibold">Practice Mode</span>}
        {flagged.has(currentQ) && <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 font-semibold">Flagged</span>}
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">{q.question}</p>

        {/* Options */}
        <div className="space-y-3">
          {q.options.map((opt, idx) => {
            const isSelected = answered === idx;
            const isCorrect = idx === q.correctIndex;
            let cls = "border-slate-200 bg-slate-50/60 text-slate-800 hover:border-orange-300 hover:bg-white";

            if (showExplanation && isPractice) {
              if (isCorrect) cls = "border-emerald-500 bg-emerald-50 text-emerald-800";
              else if (isSelected) cls = "border-rose-500 bg-rose-50 text-rose-800";
            } else if (isSelected && !showExplanation) {
              cls = "border-[#f97316] bg-orange-50 text-[#f97316] font-semibold shadow-sm";
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleAnswer(idx)}
                disabled={showExplanation && isPractice}
                className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition-all flex items-start justify-between gap-3 ${cls} disabled:cursor-default`}
              >
                <span className="flex items-start gap-3">
                  <span className="shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-[11px] font-bold mt-0.5 border-current">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </span>
                {showExplanation && isPractice && isCorrect && <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />}
                {showExplanation && isPractice && isSelected && !isCorrect && <XCircle size={16} className="text-rose-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        {/* Explanation (practice mode) */}
        {showExplanation && isPractice && (
          <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200/70 space-y-1">
            <p className="text-xs font-bold text-[#f97316] uppercase tracking-wider">💡 Explanation</p>
            <p className="text-sm text-slate-800 leading-relaxed">{q.explanation}</p>
          </div>
        )}
      </div>

      {/* Question Nav dots */}
      <div className="flex flex-wrap gap-1.5 justify-center">
        {quizData.questions.map((_, i) => (
          <button
            key={i}
            onClick={() => { setCurrentQ(i); setShowExplanation(false); }}
            className={`w-7 h-7 rounded-lg text-[11px] font-bold transition-all ${
              i === currentQ ? "bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white shadow-sm" :
              answers[i] !== null ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60" :
              flagged.has(i) ? "bg-amber-50 text-amber-700 border border-amber-200/60" :
              "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={goPrev}
          disabled={currentQ === 0}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft size={16} /> Previous
        </button>

        <div className="flex items-center gap-3">
          {currentQ < totalQ - 1 ? (
            <button
              onClick={goNext}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-sm font-bold shadow-md shadow-orange-500/20 hover:from-[#ea580c] hover:to-[#f97316] transition-all hover:-translate-y-0.5"
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={() => setSubmitConfirm(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 shadow-sm transition-all hover:-translate-y-0.5"
            >
              Submit Quiz ✓
            </button>
          )}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {submitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <AlertTriangle size={20} className="text-[#f97316]" />
              <h3 className="font-bold text-slate-900">Submit Quiz?</h3>
            </div>
            <p className="text-sm text-slate-600">
              You've answered <strong className="text-slate-900">{answeredCount}</strong> of <strong className="text-slate-900">{totalQ}</strong> questions.
              {answeredCount < totalQ && ` ${totalQ - answeredCount} unanswered question(s) will be marked incorrect.`}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setSubmitConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Keep Reviewing
              </button>
              <button
                onClick={() => { setSubmitConfirm(false); handleSubmit(); }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-sm font-bold shadow-md hover:from-[#ea580c] hover:to-[#f97316] transition-colors"
              >
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

