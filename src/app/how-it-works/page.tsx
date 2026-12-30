"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Target,
  Compass,
  Layers,
  ClipboardCheck,
  ScanSearch,
  GitBranch,
  BookOpenCheck,
  Wrench,
  RotateCcw,
  TrendingUp,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Code,
  Briefcase,
  Mic,
  Palette,
  GraduationCap,
  Award,
  Film,
} from "lucide-react";
import { HOW_IT_WORKS_STEPS, DOMAIN_EXAMPLES } from "@/data/howItWorksData";
import { Badge } from "@/components/ui/Badge";

const DOMAIN_ICONS: Record<string, any> = {
  programming: Code,
  business: Briefcase,
  communication: Mic,
  design: Palette,
  academic: GraduationCap,
  professional: Award,
  creative: Film,
};

const STEP_ICONS: Record<number, any> = {
  1: Target,
  2: Compass,
  3: Layers,
  4: ClipboardCheck,
  5: ScanSearch,
  6: GitBranch,
  7: BookOpenCheck,
  8: Wrench,
  9: RotateCcw,
  10: TrendingUp,
};

export default function HowItWorksPage() {
  const [activeDomain, setActiveDomain] = useState("programming");

  const currentExample =
    DOMAIN_EXAMPLES.find((e) => e.domain === activeDomain) || DOMAIN_EXAMPLES[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="primary">The Competency Operating System</Badge>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          How SkillGap AI Works
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          From diagnosing what you know to verifying real improvement. A step-by-step tour through our 10-step personal competency operating system.
        </p>
      </div>

      {/* Visual 10-Step Timeline Flow */}
      <section className="space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            The 10-Step Personal Competency Loop
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Engineered to turn vague aspirations into verifiable mastery.
          </p>
        </div>

        <div className="relative border-l-2 border-indigo-100 dark:border-indigo-950 ml-4 sm:ml-8 pl-6 sm:pl-10 space-y-12">
          {HOW_IT_WORKS_STEPS.map((stepItem) => {
            const IconComponent = STEP_ICONS[stepItem.step] || Sparkles;

            return (
              <div key={stepItem.step} className="relative group">
                {/* Step Number Dot & Icon */}
                <div className="absolute -left-[35px] sm:-left-[51px] top-0 w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-slate-900 border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs font-bold text-xs group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>

                {/* Step Content Card */}
                <div className="p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4 hover:border-indigo-300 dark:hover:border-indigo-700/60 transition-all">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/80 px-2.5 py-0.5 rounded-full">
                      Step {stepItem.step.toString().padStart(2, "0")} • {stepItem.tagline}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {stepItem.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {stepItem.description}
                  </p>

                  <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    {stepItem.details.map((detail, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                        <span className="leading-snug">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive 7 Domain Examples Walkthrough */}
      <section className="space-y-6 pt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <Badge variant="primary">Real-World Application</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            See the 10 Steps in Action Across 7 Disciplines
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Select a domain to see how the diagnostic loop operates for programming, business, communication, design, academics, professional roles, and creative crafts.
          </p>
        </div>

        {/* Domain Navigation Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 max-w-3xl mx-auto">
          {DOMAIN_EXAMPLES.map((ex) => {
            const Icon = DOMAIN_ICONS[ex.domain] || Sparkles;
            const isSelected = activeDomain === ex.domain;

            return (
              <button
                key={ex.domain}
                type="button"
                onClick={() => setActiveDomain(ex.domain)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                  isSelected
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs ring-1 ring-slate-900/5 dark:ring-white/10"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{ex.categoryName}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Domain Scenario Breakdown */}
        <div className="p-6 sm:p-8 rounded-3xl border border-indigo-200 dark:border-indigo-900/70 bg-gradient-to-br from-indigo-50/50 via-white to-white dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {currentExample.categoryName} Case Study
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {currentExample.skillName}
              </h3>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 self-start sm:self-auto">
              Goal: {currentExample.goalContext}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 space-y-2">
              <p className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider">
                1. Initial Gap Detected
              </p>
              <p className="text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                {currentExample.initialGap}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 space-y-2">
              <p className="text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider">
                2. AI Guide & Practice Action
              </p>
              <p className="text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
                {currentExample.guideAction}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 space-y-2">
              <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                3. Re-Test Outcome & Growth
              </p>
              <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                {currentExample.retestOutcome}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <div className="text-center p-8 sm:p-10 rounded-3xl bg-slate-900 text-white space-y-5">
        <h3 className="text-xl sm:text-2xl font-bold">
          Ready to experience the 10-step flow for your goals?
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
          Start with a free assessment. No credit card required, 100% free-tier supported.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors flex items-center gap-2"
          >
            <span>Start Your Skill Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/demo"
            className="px-5 py-3 rounded-xl border border-slate-700 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
          >
            Try Mini Demo Without Login
          </Link>
        </div>
      </div>
    </div>
  );
}
