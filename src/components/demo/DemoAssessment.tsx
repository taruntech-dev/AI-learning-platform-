"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Lock,
  ChevronRight,
  Code,
  FileSpreadsheet,
  Mic,
  Award,
  BookOpen,
  TrendingUp,
  BrainCircuit,
} from "lucide-react";
import { DEMO_QUESTIONS } from "@/data/demoQuestions";
import { RadarChart, RadarDataPoint } from "@/components/ui/RadarChart";
import { Badge } from "@/components/ui/Badge";

type DemoSkillKey = "javascript" | "excel" | "public-speaking";

const DEMO_SKILL_META: Record<
  DemoSkillKey,
  { name: string; category: string; description: string; icon: any }
> = {
  javascript: {
    name: "Modern JavaScript (ES6+)",
    category: "Programming",
    description: "Closures, Event Loop mechanics, prototypal inheritance, and async concurrency.",
    icon: Code,
  },
  excel: {
    name: "Microsoft Excel & Advanced Analytics",
    category: "Business Analytics",
    description: "XLOOKUP, Power Query data cleansing, Pivot Table formulas, and auditing.",
    icon: FileSpreadsheet,
  },
  "public-speaking": {
    name: "Public Speaking & Executive Communication",
    category: "Communication",
    description: "Audience hooks, PREP impromptu framework, vocal pausing, and visual economy.",
    icon: Mic,
  },
};

export function DemoAssessment() {
  const [selectedSkill, setSelectedSkill] = useState<DemoSkillKey>("javascript");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [submittedCurrent, setSubmittedCurrent] = useState(false);
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);

  const questions = DEMO_QUESTIONS[selectedSkill];
  const currentQuestion = questions[currentIdx];

  const handleSelectOption = (optIndex: number) => {
    if (submittedCurrent) return;
    setUserAnswers((prev) => ({ ...prev, [currentIdx]: optIndex }));
    setSubmittedCurrent(true);
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSubmittedCurrent(userAnswers[currentIdx + 1] !== undefined);
    } else {
      setAssessmentCompleted(true);
    }
  };

  const handleReset = (skillKey?: DemoSkillKey) => {
    if (skillKey) setSelectedSkill(skillKey);
    setCurrentIdx(0);
    setUserAnswers({});
    setSubmittedCurrent(false);
    setAssessmentCompleted(false);
  };

  // Calculate score
  const correctCount = Object.entries(userAnswers).reduce((acc, [qIdx, ansIdx]) => {
    const q = questions[Number(qIdx)];
    return q && q.correctIndex === ansIdx ? acc + 1 : acc;
  }, 0);

  // Generate radar data points from answered questions
  const radarData: RadarDataPoint[] = questions.map((q, idx) => {
    const isCorrect = userAnswers[idx] === q.correctIndex;
    return {
      label: q.competency,
      score: isCorrect ? 90 : 35,
      targetScore: 80,
    };
  });

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Skill Switcher Tabs */}
      <div className="p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 grid grid-cols-1 sm:grid-cols-3 gap-2">
        {(Object.keys(DEMO_SKILL_META) as DemoSkillKey[]).map((key) => {
          const item = DEMO_SKILL_META[key];
          const Icon = item.icon;
          const isSelected = selectedSkill === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleReset(key)}
              className={`p-3 rounded-xl text-left transition-all flex items-center gap-3 ${
                isSelected
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-850"
              }`}
            >
              <div
                className={`p-2 rounded-lg ${
                  isSelected
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{item.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{item.category}</p>
              </div>
            </button>
          );
        })}
      </div>

      {!assessmentCompleted ? (
        /* Active Question Card */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden transition-all">
          {/* Progress Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Badge variant="primary">{DEMO_SKILL_META[selectedSkill].name}</Badge>
                <span className="text-slate-400">•</span>
                <span className="text-slate-600 dark:text-slate-400 font-medium">
                  {currentQuestion.competency}
                </span>
              </div>
              <span className="font-mono text-slate-500 font-semibold">
                Question {currentIdx + 1} of {questions.length}
              </span>
            </div>

            {/* Stepper Progress Bar */}
            <div className="grid grid-cols-5 gap-1.5 h-2">
              {questions.map((_, i) => (
                <div
                  key={i}
                  className={`rounded-full transition-all duration-300 ${
                    i < currentIdx
                      ? "bg-indigo-600 dark:bg-indigo-500"
                      : i === currentIdx
                      ? "bg-indigo-400 dark:bg-indigo-400"
                      : "bg-slate-200 dark:bg-slate-800"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Question Body */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Difficulty: {currentQuestion.difficulty}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentQuestion.question}
              </h3>

              {currentQuestion.codeSnippet && (
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 overflow-x-auto text-emerald-400 font-mono text-xs leading-relaxed">
                  <pre>
                    <code>{currentQuestion.codeSnippet}</code>
                  </pre>
                </div>
              )}
            </div>

            {/* Multiple Choice Options */}
            <div className="space-y-3" role="radiogroup">
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = userAnswers[currentIdx] === optIdx;
                const isCorrect = optIdx === currentQuestion.correctIndex;
                let optionClasses =
                  "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-850";

                if (submittedCurrent) {
                  if (isCorrect) {
                    optionClasses =
                      "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500";
                  } else if (isSelected && !isCorrect) {
                    optionClasses =
                      "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 ring-1 ring-rose-500";
                  } else {
                    optionClasses = "opacity-60 border-slate-200 dark:border-slate-800";
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(optIdx)}
                    disabled={submittedCurrent}
                    className={`w-full text-left p-4 rounded-xl border text-sm transition-all flex items-start justify-between gap-3 ${optionClasses}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="text-slate-800 dark:text-slate-200 leading-normal">
                        {option}
                      </span>
                    </div>

                    {submittedCurrent && (
                      <div className="shrink-0 mt-0.5">
                        {isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : isSelected ? (
                          <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                        ) : null}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation reveal upon answer selection */}
            {submittedCurrent && (
              <div
                className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1.5 animate-fadeIn ${
                  userAnswers[currentIdx] === currentQuestion.correctIndex
                    ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200"
                    : "bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200"
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {userAnswers[currentIdx] === currentQuestion.correctIndex ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Correct Demonstration</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-600" />
                      <span>Competency Gap Detected</span>
                    </>
                  )}
                </div>
                <p className="text-slate-700 dark:text-slate-300 pl-5">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}
          </div>

          {/* Card Footer Actions */}
          <div className="p-6 bg-slate-50/70 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Demo sample mode: no login or API calls required.
            </span>

            {submittedCurrent ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm hover:shadow transition-all flex items-center gap-1.5"
              >
                <span>{currentIdx < questions.length - 1 ? "Next Question" : "See Assessment Results"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium animate-pulse">
                Select an answer above to inspect rubric feedback
              </span>
            )}
          </div>
        </div>
      ) : (
        /* Assessment Results Screen */
        <div className="space-y-8 animate-fadeIn">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-sm">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <p className="text-xs uppercase font-bold tracking-wider text-indigo-600 dark:text-indigo-400">
                Demo Diagnostic Completed
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Your Demo Result: {correctCount} / {questions.length}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                This is only a sample assessment.
              </p>
            </div>

            <div className="p-3 max-w-sm mx-auto rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
              Estimated Score: <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{Math.round((correctCount / questions.length) * 100)}%</strong>
              {" "}({correctCount >= 4 ? "Strong Baseline" : correctCount >= 3 ? "Developing" : "Needs Targeted Focus"})
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleReset()}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
              <Link
                href="/login"
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all flex items-center gap-1.5"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Competency Visualization from Demo Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <RadarChart
              data={radarData}
              title={`Demo Competency Profile: ${DEMO_SKILL_META[selectedSkill].name}`}
              subtitle="Breakdown of sample questions tested in this mini diagnostic"
            />

            {/* What an Account Unlocks */}
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-50/70 via-white to-indigo-50/30 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 p-6 sm:p-7 space-y-6 shadow-sm">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                  What a Full Account Unlocks
                </h4>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                    <BrainCircuit className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Full Multi-Format Competency Assessment
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Move beyond 5 sample MCQs. Test real demonstrable ability with scenarios, coding tasks, and AI rubric-graded open responses verified with two-pass checks.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Personalized AI Learning Guides
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Detailed, hallucination-free study roadmaps for every identified gap with curated search queries, practice tasks, and checkable milestones.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Targeted Re-Testing & Historical Delta
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Re-test specifically on your weakest competencies to verify improvement and watch your competency scores update over time.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Any Custom Skill in the World
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Input whatever you want to learn. Our AI engine builds a custom 8-12 competency map for any niche.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/login"
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 group transition-all"
                >
                  <span>Create Free Account to Unlock Full Platform</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <p className="text-[11px] text-center text-slate-400 mt-2">
                  100% Free Tier • No Credit Card Required • Adults (18+) Only
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
