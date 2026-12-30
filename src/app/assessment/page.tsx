"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronRight, ChevronLeft, Flag, CheckCircle2, XCircle,
  Clock, Loader2, AlertCircle, Code2, FileText, Lightbulb
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type QuestionType = "mcq" | "short_answer" | "scenario" | "coding" | "writing";

type Question = {
  competency_id: string;
  question_type: QuestionType;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  prompt: string;
  code_snippet?: string | null;
  options?: string[] | null;
  correct_index?: number | null;
  explanation?: string | null;
  rubric?: Record<string, string> | null;
};

type Competency = {
  id: string;
  name: string;
  description: string;
  weight: number;
};

type Response = {
  questionIndex: number;
  selectedIndex?: number;
  answerText?: string;
  submitted: boolean;
  isCorrect?: boolean;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  Intermediate: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  Advanced: "text-red-400 bg-red-400/10 border-red-400/20",
};

const TYPE_LABELS: Record<QuestionType, string> = {
  mcq: "Multiple Choice",
  short_answer: "Short Answer",
  scenario: "Scenario",
  coding: "Coding",
  writing: "Written",
};

// ─── Question Type Renderer ────────────────────────────────────────────────────

function MCQRenderer({
  question,
  response,
  submitted,
  onSelect,
}: {
  question: Question;
  response?: Response;
  submitted: boolean;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="space-y-3">
      {(question.options ?? []).map((option, i) => {
        const isSelected = response?.selectedIndex === i;
        const isCorrect = question.correct_index === i;
        const showResult = submitted && response?.submitted;

        let style = "border-[var(--color-border)] bg-[var(--color-bg-card)] hover:border-[var(--color-accent)]/50";
        if (showResult) {
          if (isCorrect) style = "border-emerald-500 bg-emerald-500/10";
          else if (isSelected && !isCorrect) style = "border-red-500 bg-red-500/10";
          else style = "border-[var(--color-border)] bg-[var(--color-bg-card)] opacity-60";
        } else if (isSelected) {
          style = "border-[var(--color-accent)] bg-[var(--color-accent)]/10";
        }

        return (
          <button
            key={i}
            onClick={() => !submitted && onSelect(i)}
            disabled={submitted}
            className={`w-full flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${style}`}
          >
            <div className={`w-6 h-6 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center text-xs font-bold transition-all ${
              isSelected && !showResult
                ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                : showResult && isCorrect
                ? "border-emerald-500 bg-emerald-500 text-white"
                : showResult && isSelected
                ? "border-red-500 bg-red-500 text-white"
                : "border-[var(--color-border)] text-[var(--color-text-muted)]"
            }`}>
              {showResult && isCorrect
                ? <CheckCircle2 className="w-3 h-3" />
                : showResult && isSelected && !isCorrect
                ? <XCircle className="w-3 h-3" />
                : String.fromCharCode(65 + i)}
            </div>
            <span className={`text-sm leading-relaxed ${isSelected || (showResult && isCorrect) ? "text-[var(--color-text-primary)]" : "text-[var(--color-text-secondary)]"}`}>
              {option}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function OpenEndedRenderer({
  response,
  submitted,
  onChange,
  placeholder,
}: {
  response?: Response;
  submitted: boolean;
  onChange: (text: string) => void;
  placeholder: string;
}) {
  return (
    <textarea
      rows={6}
      disabled={submitted}
      value={response?.answerText ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/50 focus:border-[var(--color-accent)] transition-all text-sm resize-none disabled:opacity-60 font-mono"
      maxLength={3000}
    />
  );
}

// ─── Main Assessment Component ─────────────────────────────────────────────────

function AssessmentContent() {
  const searchParams = useSearchParams();
  const skill = searchParams.get("skill") ?? "javascript";
  const goal = searchParams.get("goal") ?? "Personal Development";
  const level = searchParams.get("level") ?? "I'm not sure";

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<number, Response>>({});
  const [submitted, setSubmitted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isFlagging, setIsFlagging] = useState(false);
  const [flagConfirm, setFlagConfirm] = useState(false);

  // Load assessment
  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const { authFetch } = await import("@/lib/supabase/authFetch");
        const res = await authFetch("/api/assessment/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skillSlug: skill.replace(/\s+/g, "-").toLowerCase(),
            goal,
            selfLevel: level,
            customSkillName: skill,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setLoadError(data.error ?? "Failed to load assessment. Please try again.");
        } else {
          setQuestions(data.questions);
          setCompetencies(data.competencies);
        }
      } catch {
        setLoadError("Network error — please check your connection and try again.");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [skill, goal, level]);

  // Timer
  useEffect(() => {
    if (!isLoading && !submitted) {
      const t = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
      return () => clearInterval(t);
    }
  }, [isLoading, submitted]);

  const currentQuestion = questions[currentIndex];
  const currentResponse = responses[currentIndex];

  const handleSelect = (index: number) => {
    setResponses((prev) => ({
      ...prev,
      [currentIndex]: { questionIndex: currentIndex, selectedIndex: index, submitted: false },
    }));
  };

  const handleTextChange = (text: string) => {
    setResponses((prev) => ({
      ...prev,
      [currentIndex]: { questionIndex: currentIndex, answerText: text, submitted: false },
    }));
  };

  const handleSubmitAnswer = () => {
    if (!currentResponse) return;

    const isMCQ = currentQuestion.question_type === "mcq";
    const isCorrect = isMCQ
      ? currentResponse.selectedIndex === currentQuestion.correct_index
      : undefined;

    setResponses((prev) => ({
      ...prev,
      [currentIndex]: { ...currentResponse, submitted: true, isCorrect },
    }));
  };

  const hasAnswer = () => {
    if (!currentResponse) return false;
    if (currentQuestion.question_type === "mcq") return currentResponse.selectedIndex !== undefined;
    return (currentResponse.answerText?.trim().length ?? 0) >= 10;
  };

  const handleFlagQuestion = async () => {
    setIsFlagging(true);
    try {
      const { authFetch } = await import("@/lib/supabase/authFetch");
      await authFetch("/api/report-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType: "question",
          itemId: `q-${currentIndex}`,
          flagReason: "Assessment user flagged this question",
        }),
      });
      setFlagConfirm(true);
      setTimeout(() => setFlagConfirm(false), 3000);
    } finally {
      setIsFlagging(false);
    }
  };

  const handleFinishAssessment = async () => {
    setSubmitted(true);
    try {
      const userStr = typeof window !== "undefined" ? localStorage.getItem("skillgap_user") : null;
      const userObj = userStr ? JSON.parse(userStr) : null;
      const answeredList = Object.values(responses);
      const correctCount = answeredList.filter((r) => r.isCorrect).length;
      const scorePercent = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

      const { createBrowserClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserClient();
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData?.user?.id || userObj?.id || null;
      const userEmail = authData?.user?.email || userObj?.email || "anonymous";
      const { data: sessionData } = await supabase
        .from("quiz_sessions")
        .insert({
          user_id: userId,
          user_email: userEmail,
          skill_slug: skill,
          skill_name: skill,
          difficulty: "Intermediate",
          total_questions: questions.length,
          correct_answers: correctCount,
          score_percent: scorePercent,
          elapsed_seconds: elapsedSeconds,
          completed: true,
        })
        .select()
        .single();

      if (sessionData?.id) {
        const answerRows = questions.map((q, i) => {
          const resp = responses[i];
          return {
            session_id: sessionData.id,
            question_index: i + 1,
            question_text: q.prompt,
            selected_index: resp?.selectedIndex ?? null,
            answer_text: resp?.answerText ?? (resp?.selectedIndex !== undefined ? q.options?.[resp.selectedIndex] ?? "" : ""),
            is_correct: resp?.isCorrect ?? false,
            competency: q.competency_id || skill,
          };
        });
        await supabase.from("quiz_answers").insert(answerRows);
      }
    } catch (err) {
      console.warn("Supabase assessment persist note:", err);
    }
    window.location.href = "/dashboard";
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const answeredCount = Object.values(responses).filter((r) => r.submitted).length;
  const progressPct = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  const getCompetencyName = (id: string) =>
    competencies.find((c) => c.id === id)?.name ?? "General";

  // ─── Loading ─────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-full border-2 border-[var(--color-accent)]/30 border-t-[var(--color-accent)] animate-spin mx-auto" />
          <p className="text-[var(--color-text-muted)] text-sm">Generating your assessment…</p>
          <p className="text-[var(--color-text-muted)] text-xs">AI is building and verifying questions for <strong>{skill}</strong></p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4">
        <div className="glass-card rounded-2xl p-8 max-w-md text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Assessment Unavailable</h2>
          <p className="text-[var(--color-text-muted)] text-sm">{loadError}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => window.location.reload()} className="px-5 py-2.5 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">
              Try Again
            </button>
            <Link href="/demo" className="px-5 py-2.5 rounded-xl border border-[var(--color-border)] text-[var(--color-text-secondary)] text-sm font-semibold hover:bg-[var(--color-border)]/30 transition-colors">
              Try Demo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      {/* Assessment header */}
      <header className="sticky top-0 z-40 bg-[var(--color-bg)]/90 backdrop-blur-md border-b border-[var(--color-border)]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-md bg-[var(--color-accent)] flex items-center justify-center">
                <span className="text-white text-[10px] font-black">SG</span>
              </div>
            </Link>
            <div className="text-sm">
              <span className="text-[var(--color-text-muted)]">Assessment · </span>
              <span className="font-semibold text-[var(--color-text-primary)] capitalize">{skill.replace(/-/g, " ")}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
              <Clock className="w-3.5 h-3.5" />
              {formatTime(elapsedSeconds)}
            </div>
            <span className="text-xs text-[var(--color-text-muted)]">
              {answeredCount}/{questions.length} answered
            </span>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-0.5 bg-[var(--color-border)]">
          <div
            className="h-full bg-[var(--color-accent)] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 space-y-6">
        {/* Question number and meta */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--color-text-muted)]">
              Q {currentIndex + 1} of {questions.length}
            </span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${DIFFICULTY_COLORS[currentQuestion.difficulty]}`}>
              {currentQuestion.difficulty}
            </span>
            <span className="text-[10px] text-[var(--color-text-muted)] px-2 py-0.5 rounded border border-[var(--color-border)]">
              {TYPE_LABELS[currentQuestion.question_type]}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--color-text-muted)] hidden sm:block">
              {getCompetencyName(currentQuestion.competency_id)}
            </span>
            <button
              onClick={handleFlagQuestion}
              disabled={isFlagging}
              title="Flag this question as inaccurate"
              className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:text-amber-400 hover:bg-amber-400/10 transition-all"
            >
              {isFlagging ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Flag className="w-3.5 h-3.5" />}
            </button>
            {flagConfirm && <span className="text-xs text-amber-400">Flagged ✓</span>}
          </div>
        </div>

        {/* Question card */}
        <div className="glass-card rounded-2xl p-6 space-y-6">
          {/* Code snippet */}
          {currentQuestion.code_snippet && (
            <div className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-2 bg-[var(--color-border)]/30 border-b border-[var(--color-border)]">
                <Code2 className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                <span className="text-xs text-[var(--color-text-muted)]">Code</span>
              </div>
              <pre className="p-4 text-sm text-[var(--color-text-secondary)] font-mono overflow-x-auto whitespace-pre-wrap">
                {currentQuestion.code_snippet}
              </pre>
            </div>
          )}

          {/* Prompt */}
          <div>
            <p className="text-[var(--color-text-primary)] leading-relaxed font-medium">
              {currentQuestion.prompt}
            </p>
          </div>

          {/* Answer area */}
          {currentQuestion.question_type === "mcq" ? (
            <MCQRenderer
              question={currentQuestion}
              response={currentResponse}
              submitted={currentResponse?.submitted ?? false}
              onSelect={handleSelect}
            />
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                <FileText className="w-3.5 h-3.5" />
                Write your response below
                {currentQuestion.question_type === "coding" && " (describe your approach or write pseudocode)"}
              </div>
              <OpenEndedRenderer
                response={currentResponse}
                submitted={currentResponse?.submitted ?? false}
                onChange={handleTextChange}
                placeholder={
                  currentQuestion.question_type === "coding"
                    ? "Describe your solution approach, key decisions, and any edge cases you'd consider…"
                    : "Type your answer here (minimum 10 characters)…"
                }
              />
              {currentResponse && !currentResponse.submitted && (
                <p className="text-xs text-[var(--color-text-muted)] text-right">
                  {currentResponse.answerText?.length ?? 0}/3000 characters
                </p>
              )}
            </div>
          )}

          {/* Post-submit explanation */}
          {currentResponse?.submitted && currentQuestion.explanation && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <Lightbulb className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-blue-400 mb-1">Explanation</p>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>
          )}

          {/* Submit / Next buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
            <button
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            {!currentResponse?.submitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!hasAnswer()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-accent)] hover:opacity-90 text-white font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Submit Answer
                <CheckCircle2 className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  if (currentIndex < questions.length - 1) {
                    setCurrentIndex(currentIndex + 1);
                  } else {
                    handleFinishAssessment();
                  }
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-accent)] hover:opacity-90 text-white font-semibold text-sm transition-all"
              >
                {currentIndex < questions.length - 1 ? "Next Question" : "See My Results"}
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Question navigator */}
        <div className="flex flex-wrap gap-1.5">
          {questions.map((_, i) => {
            const r = responses[i];
            let style = "bg-[var(--color-border)]/50 text-[var(--color-text-muted)]";
            if (i === currentIndex) style = "bg-[var(--color-accent)] text-white";
            else if (r?.submitted && r.isCorrect) style = "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
            else if (r?.submitted && r.isCorrect === false) style = "bg-red-500/20 text-red-400 border border-red-500/30";
            else if (r?.submitted) style = "bg-blue-500/20 text-blue-400 border border-blue-500/30";

            return (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-7 h-7 rounded-lg text-[10px] font-bold transition-all hover:opacity-80 ${style}`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default function AssessmentPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        </div>
      }
    >
      <AssessmentContent />
    </React.Suspense>
  );
}
