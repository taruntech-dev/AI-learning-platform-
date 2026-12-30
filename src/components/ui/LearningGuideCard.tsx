"use client";

import React, { useState } from "react";
import {
  ExternalLink,
  CheckCircle2,
  Circle,
  HelpCircle,
  Clock,
  Sparkles,
  Search,
  Flag,
  RotateCcw,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { LearningGuideData } from "@/lib/types";
import { Badge } from "./Badge";

interface LearningGuideCardProps {
  guide: LearningGuideData;
  className?: string;
}

export function LearningGuideCard({ guide, className = "" }: LearningGuideCardProps) {
  // Interactive checklist states
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  // Interactive Mini-Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number | null>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [reportedModal, setReportedModal] = useState(false);
  const [disputeModal, setDisputeModal] = useState(false);
  const [showFullConcepts, setShowFullConcepts] = useState(false);

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleTask = (id: string) => {
    setCompletedTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectQuizAnswer = (quizId: string, optionIdx: number) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [quizId]: optionIdx }));
  };

  const checkQuizResults = () => {
    setQuizSubmitted(true);
  };

  const resetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const totalSteps = guide.study_steps.length;
  const doneStepsCount = Object.values(completedSteps).filter(Boolean).length;
  const totalTasks = guide.practice_tasks.length;
  const doneTasksCount = Object.values(completedTasks).filter(Boolean).length;

  return (
    <div
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md overflow-hidden transition-all ${className}`}
    >
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 text-white p-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
              Personalized AI Learning Guide
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-indigo-200 bg-indigo-950/60 px-2.5 py-1 rounded-full border border-indigo-700/50">
              <Clock className="w-3.5 h-3.5 text-indigo-300" />
              Est. {guide.estimated_time}
            </span>
            <span className="text-rose-300 bg-rose-500/20 px-2.5 py-1 rounded-full border border-rose-500/30 font-medium">
              Diagnostic Score: {guide.user_score_pct}%
            </span>
          </div>
        </div>

        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-2">
          {guide.topic_title}
        </h3>
        <p className="text-xs text-indigo-200/80 mb-4">
          Domain: <strong className="text-white font-medium">{guide.skill_name}</strong>
        </p>

        {/* Why this section */}
        <div className="rounded-xl bg-indigo-950/70 border border-indigo-700/60 p-3.5 text-xs text-indigo-100 flex items-start gap-2.5">
          <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-300">Why this was recommended: </span>
            <span className="text-indigo-100/90">{guide.why_this}</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-7 text-sm">
        {/* Progress tracker bar */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Study & Practice Completion
            </span>
            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
              {doneStepsCount + doneTasksCount} of {totalSteps + totalTasks} actions checked
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-48">
            <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300 rounded-full"
                style={{
                  width: `${
                    ((doneStepsCount + doneTasksCount) / (totalSteps + totalTasks || 1)) * 100
                  }%`,
                }}
              />
            </div>
            <span className="font-bold text-slate-700 dark:text-slate-300 min-w-8 text-right">
              {Math.round(
                ((doneStepsCount + doneTasksCount) / (totalSteps + totalTasks || 1)) * 100
              )}
              %
            </span>
          </div>
        </div>

        {/* 1. Key Concepts */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">
                1
              </span>
              Key Mental Models & Concepts
            </h4>
            <span className="text-xs text-slate-500">
              {guide.key_concepts.length} core concepts
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(showFullConcepts ? guide.key_concepts : guide.key_concepts.slice(0, 4)).map(
              (concept, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-2xs space-y-1.5"
                >
                  <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm text-indigo-600 dark:text-indigo-400">
                    {concept.concept}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {concept.explanation}
                  </p>
                </div>
              )
            )}
          </div>

          {guide.key_concepts.length > 4 && (
            <button
              onClick={() => setShowFullConcepts(!showFullConcepts)}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium mt-1"
            >
              {showFullConcepts ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" /> Show fewer concepts
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" /> View all {guide.key_concepts.length} concepts
                </>
              )}
            </button>
          )}
        </section>

        {/* 2. Ordered Study Steps */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">
                2
              </span>
              Ordered Study Roadmap
            </h4>
            <span className="text-xs text-slate-500">First → Next → Last</span>
          </div>

          <div className="space-y-2.5">
            {guide.study_steps.map((step, idx) => {
              const isDone = !!completedSteps[idx];
              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border transition-all flex items-start gap-3.5 ${
                    isDone
                      ? "border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 opacity-80"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
                  }`}
                >
                  <button
                    onClick={() => toggleStep(idx)}
                    type="button"
                    aria-label={`Mark step ${step.order} as done`}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors focus:outline-none"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                          step.order === "First"
                            ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300"
                            : step.order === "Next"
                            ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}
                      >
                        {step.order}
                      </span>
                      <p
                        className={`font-semibold text-xs sm:text-sm ${
                          isDone
                            ? "line-through text-slate-500 dark:text-slate-400"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {step.title}
                      </p>
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        isDone
                          ? "line-through text-slate-400 dark:text-slate-500"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleStep(idx)}
                    className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                  >
                    {isDone ? "Undo" : "Mark as Done"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Suggested Resource Types */}
        <section className="space-y-2.5">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">
              3
            </span>
            Recommended Resource Formats
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Optimal resource styles tailored for this competency (AI does not suggest specific authors or copyrighted URLs):
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {guide.suggested_resource_types.map((type, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                {type}
              </span>
            ))}
          </div>
        </section>

        {/* 4. Well-Crafted Search Queries with standard URL-encoded links */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">
                4
              </span>
              Safe Search Queries
            </h4>
            <span className="text-[11px] text-slate-500">
              Opens standard browser search
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Use these curated search queries to locate high-quality, verified documentation without hallucinated URLs:
          </p>

          <div className="space-y-2">
            {guide.search_queries.map((query, idx) => {
              const encodedQuery = encodeURIComponent(query);
              const googleSearchUrl = `https://www.google.com/search?q=${encodedQuery}`;
              const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodedQuery}`;

              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2 font-mono text-slate-800 dark:text-slate-200">
                    <Search className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>&quot;{query}&quot;</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={googleSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium inline-flex items-center gap-1 transition-colors"
                      title={`Search "${query}" on Google`}
                    >
                      Google <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={youtubeSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 font-medium inline-flex items-center gap-1 transition-colors"
                      title={`Search "${query}" on YouTube`}
                    >
                      YouTube <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Practice Tasks */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">
                5
              </span>
              Applied Practice Exercises
            </h4>
            <span className="text-xs text-slate-500">
              Matched to your proficiency level
            </span>
          </div>

          <div className="space-y-2.5">
            {guide.practice_tasks.map((task) => {
              const isDone = !!completedTasks[task.id];
              return (
                <div
                  key={task.id}
                  className={`p-3.5 rounded-xl border transition-all flex items-start gap-3.5 ${
                    isDone
                      ? "border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 opacity-80"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
                  }`}
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    type="button"
                    aria-label={`Mark task ${task.title} as done`}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors focus:outline-none"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex-1 space-y-1">
                    <p
                      className={`font-semibold text-xs sm:text-sm ${
                        isDone
                          ? "line-through text-slate-500 dark:text-slate-400"
                          : "text-slate-900 dark:text-slate-100"
                      }`}
                    >
                      {task.title}
                    </p>
                    <p
                      className={`text-xs leading-relaxed ${
                        isDone
                          ? "line-through text-slate-400 dark:text-slate-500"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {task.description}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleTask(task.id)}
                    className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                  >
                    {isDone ? "Undo" : "Mark as Done"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. Mini Quiz Check */}
        <section className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">
                6
              </span>
              Mini Retest Check (3 Questions)
            </h4>
            {quizSubmitted && (
              <button
                onClick={resetQuiz}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
              </button>
            )}
          </div>

          <div className="space-y-4">
            {guide.mini_quiz.map((q, qIndex) => {
              const selectedAnswer = quizAnswers[q.id];
              const hasAnswered = selectedAnswer !== undefined && selectedAnswer !== null;
              const isCorrect = selectedAnswer === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
                >
                  <p className="font-medium text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                    {qIndex + 1}. {q.question}
                  </p>

                  <div className="space-y-2">
                    {q.options.map((opt, optIndex) => {
                      const isSelected = selectedAnswer === optIndex;
                      let optionClasses =
                        "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:border-indigo-300 dark:hover:border-indigo-600";

                      if (quizSubmitted) {
                        if (optIndex === q.correctIndex) {
                          optionClasses =
                            "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold";
                        } else if (isSelected && !isCorrect) {
                          optionClasses =
                            "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200";
                        }
                      } else if (isSelected) {
                        optionClasses =
                          "border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 font-medium";
                      }

                      return (
                        <button
                          key={optIndex}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => handleSelectQuizAnswer(q.id, optIndex)}
                          className={`w-full text-left p-3 rounded-lg border text-xs transition-all flex items-center justify-between ${optionClasses}`}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && optIndex === q.correctIndex && (
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div
                      className={`p-3 rounded-lg text-xs leading-relaxed ${
                        isCorrect
                          ? "bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                          : "bg-rose-50/80 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60"
                      }`}
                    >
                      <span className="font-semibold">
                        {isCorrect ? "Correct! " : "Incorrect. "}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!quizSubmitted ? (
            <button
              onClick={checkQuizResults}
              disabled={Object.keys(quizAnswers).length < guide.mini_quiz.length}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium text-xs hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs"
            >
              Verify Quiz Answers ({Object.keys(quizAnswers).length} / {guide.mini_quiz.length})
            </button>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ready for the full assessment? Create a free account to track your permanent scores.
            </p>
          )}
        </section>

        {/* Footer Disclaimers, Dispute & Report a Problem */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="space-y-1">
            <p className="text-slate-600 dark:text-slate-300 font-medium">
              ⚠️ {guide.disclaimer}
            </p>
            <p className="text-slate-400">
              Last generated: <span className="font-mono">{guide.last_generated}</span> (Version: 2.1)
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setDisputeModal(true)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Dispute this score
            </button>
            <button
              onClick={() => setReportedModal(true)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-900/50 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors flex items-center gap-1"
            >
              <Flag className="w-3 h-3" />
              Report a problem
            </button>
          </div>
        </div>

        {/* Modal Simulators for Report & Dispute */}
        {reportedModal && (
          <div className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 text-xs flex items-start justify-between gap-3 animate-fadeIn">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Item Flagged for Human Review</p>
                <p className="mt-0.5 opacity-90">
                  This guide has been flagged and logged to the administrative review queue (`flagged_items`). It will be refreshed during your next session.
                </p>
              </div>
            </div>
            <button
              onClick={() => setReportedModal(false)}
              className="font-bold underline text-rose-700 dark:text-rose-300 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {disputeModal && (
          <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs flex items-start justify-between gap-3 animate-fadeIn">
            <div className="flex items-start gap-2">
              <RotateCcw className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Score Dispute Registered</p>
                <p className="mt-0.5 opacity-90">
                  In the authenticated platform, this triggers secondary pass rubric regrading and shows side-by-side comparative explanations.
                </p>
              </div>
            </div>
            <button
              onClick={() => setDisputeModal(false)}
              className="font-bold underline text-amber-700 dark:text-amber-300 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
