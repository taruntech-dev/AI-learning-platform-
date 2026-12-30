"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Briefcase,
  UserCheck,
  TrendingUp,
  Brain,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { FounderCard } from "@/components/ui/FounderCard";

export default function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const FAQS = [
    {
      q: "How does SkillGap AI differ from traditional online quiz sites or course platforms?",
      a: "Most platforms measure course completion or passive recall (flashcards, memorized trivia). SkillGap AI operates as a Personal Competency Operating System. It decomposes any skill into verifiable behavioral competencies, assesses real demonstration through applied scenarios and coding drills, isolates exact blind spots, and provides an ordered study guide before verifying improvement with a targeted re-test.",
    },
    {
      q: "How do you ensure AI questions and answer keys are accurate?",
      a: "We implement a strict Two-Pass Verification Pipeline. Every question is first generated at a very low temperature (0.2). An independent AI verifier call then attempts to solve the question without the answer key. If the verifier disagrees with the key or flags ambiguity, the question is discarded immediately and regenerated (up to 2 retries). Furthermore, our core 20 skills are human-reviewed.",
    },
    {
      q: "What data is sent to external AI providers (Google Gemini / Groq)?",
      a: "Strictly zero PII (Personally Identifiable Information). We sanitize prompt payloads on our server to remove names, email addresses, user IDs, and IP addresses. AI providers receive only the skill name, user self-reported target level, and the anonymized assessment response text.",
    },
    {
      q: "Are the competency scores considered formal certifications?",
      a: "No. SkillGap AI provides diagnostic educational guidance and algorithmic competency estimates to guide personal study. It is not an accredited academic degree, state-licensed certifying body, or professional qualification. High-stakes domains (healthcare, law, finance, structural engineering) feature explicit disclaimers.",
    },
    {
      q: "What if I believe an AI grading rubric or score was unfair?",
      a: "Every assessment question and guide includes an immediate 'Report a problem' button and a 'Dispute this score' action. Tapping dispute triggers automated regrading against an alternative rubric with side-by-side transparent explanations, while flagged items are logged for manual review.",
    },
    {
      q: "How do the legal templates align with India's DPDP Act, 2023?",
      a: "We incorporate core DPDP Act principles: affirmative adult-only age gating (18+), explicit purpose-limited consent, minimal essential cookies, the right to data portability ('Download My Data'), the right to permanent erasure ('Delete My Account'), and a designated Grievance Redressal Officer contact.",
    },
  ];

  const AUDIENCES = [
    {
      icon: GraduationCap,
      title: "Students & Academic Learners",
      description:
        "Prepare for demanding exams and university evaluations by identifying conceptual gaps weeks before midterms.",
    },
    {
      icon: Briefcase,
      title: "Job Seekers & Interview Candidates",
      description:
        "Eliminate interview blind spots. Confirm you can actually implement concurrency, build DCF models, or handle executive Q&A.",
    },
    {
      icon: UserCheck,
      title: "Professionals & Career Switchers",
      description:
        "Transition into new domains faster by focusing strictly on the competencies you lack instead of sitting through 40 hours of introductory content.",
    },
    {
      icon: TrendingUp,
      title: "Self-Learners & Independent Builders",
      description:
        "Structure your self-taught education with clear, objective milestones and verified proof of demonstrable capability.",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="primary">Our Mission & Methodology</Badge>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          The Problem: Course Completion Delusion
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Millions of people finish video courses, collect certificates, and still freeze when asked to build or execute in real life.
        </p>
      </div>

      {/* The Core Problem & Philosophy Section */}
      <section className="p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Why Certificates Don&apos;t Equal Competency
        </h2>
        <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            When you passively watch a lecture, your brain experiences the &quot;fluency illusion&quot;—because the speaker explains the concept clearly, you assume you know how to execute it yourself.
          </p>
          <p>
            Traditional assessment models exacerbate this by testing trivial recall through simplistic multiple-choice flashcards. In the workplace, no one asks for textbook definitions; they ask you to diagnose race conditions, re-structure debt covenants, or de-escalate high-stakes meetings.
          </p>
          <p className="font-semibold text-slate-900 dark:text-white">
            SkillGap AI was created to replace the passive certificate treadmill with an honest personal competency diagnostic operating system.
          </p>
        </div>

        {/* The 5-Stage Competency Loop Diagram */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Our Architectural Framework
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-center">
            <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60">
              <span className="font-bold text-indigo-700 dark:text-indigo-300 text-xs">
                1. Competency
              </span>
              <p className="text-[11px] text-slate-500 mt-1">Granular decomposition</p>
            </div>
            <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60">
              <span className="font-bold text-indigo-700 dark:text-indigo-300 text-xs">
                2. Evidence
              </span>
              <p className="text-[11px] text-slate-500 mt-1">Applied demonstration</p>
            </div>
            <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60">
              <span className="font-bold text-indigo-700 dark:text-indigo-300 text-xs">
                3. Gap
              </span>
              <p className="text-[11px] text-slate-500 mt-1">Objective delta mapping</p>
            </div>
            <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60">
              <span className="font-bold text-indigo-700 dark:text-indigo-300 text-xs">
                4. Learning
              </span>
              <p className="text-[11px] text-slate-500 mt-1">Targeted search guides</p>
            </div>
            <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60">
              <span className="font-bold text-indigo-700 dark:text-indigo-300 text-xs">
                5. Reassessment
              </span>
              <p className="text-[11px] text-slate-500 mt-1">Proven improvement</p>
            </div>
          </div>
        </div>
      </section>

      {/* Built For Section */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <Badge variant="secondary">Target Audience</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Who We Built SkillGap AI For
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Engineered for anyone serious about acquiring real capability.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {AUDIENCES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Founder Vision Section */}
      <FounderCard />

      {/* Frequently Asked Questions Accordion */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <Badge variant="primary">Questions & Answers</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Transparency on our AI methodology, privacy commitments, and scoring rules.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 overflow-hidden transition-all shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-indigo-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final Action CTA */}
      <div className="p-8 sm:p-10 rounded-3xl bg-indigo-600 text-white text-center space-y-5 shadow-lg">
        <h3 className="text-2xl sm:text-3xl font-bold text-white">
          Find Your Skill Gaps Today
        </h3>
        <p className="text-xs sm:text-sm text-indigo-100 max-w-xl mx-auto leading-relaxed">
          Take your first competency assessment in under 10 minutes. Pinpoint your exact blind spots and receive a personalized learning plan.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login"
            className="px-7 py-3 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 font-bold text-xs transition-colors flex items-center gap-2 shadow-xs"
          >
            <span>Find Your Skill Gaps</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/demo"
            className="px-6 py-3 rounded-xl border border-indigo-400 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors"
          >
            Try Mini Demo First
          </Link>
        </div>
      </div>
    </div>
  );
}
