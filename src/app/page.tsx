"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Target,
  Layers,
  RotateCcw,
  ShieldCheck,
  Zap,
  TrendingUp,
  BrainCircuit,
  Search,
  BookOpen,
  CheckCircle2,
  Lock,
  Cpu,
  BarChart3,
  Sliders,
  Check,
  X,
  ChevronRight,
  Code2,
  Database,
  Terminal,
  FileCheck,
  AlertCircle,
  HelpCircle,
  Play,
  PlayCircle,
  Download,
  Share2,
  Globe
} from "lucide-react";
import { RadarChart, RadarDataPoint } from "@/components/ui/RadarChart";
import { LearningGuideCard } from "@/components/ui/LearningGuideCard";
import { SAMPLE_LEARNING_GUIDE } from "@/data/sampleGuide";
import { HighStakesBanner } from "@/components/ui/HighStakesBanner";
import { POPULAR_CHIPS, SKILL_CATEGORIES } from "@/data/skillsData";
import { Badge } from "@/components/ui/Badge";

// ─── Interactive Demo Scenarios ───────────────────────────────────────────────
interface SkillScenario {
  id: string;
  name: string;
  category: string;
  overallScore: number;
  radarData: RadarDataPoint[];
  criticalGap: {
    title: string;
    score: number;
    benchmark: number;
    description: string;
    reasons: string[];
    sampleQuestion: {
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    };
  };
}

const HERO_SCENARIOS: SkillScenario[] = [
  {
    id: "javascript-nextjs",
    name: "Fullstack JS / Next.js",
    category: "Web Engineering",
    overallScore: 68,
    radarData: [
      { label: "Closures & Scope", score: 88, targetScore: 80 },
      { label: "Async & Event Loop", score: 34, targetScore: 80 },
      { label: "Prototypes & OOP", score: 76, targetScore: 80 },
      { label: "Array Immutability", score: 82, targetScore: 80 },
      { label: "SSR & Streaming", score: 65, targetScore: 80 },
      { label: "Error Boundaries", score: 52, targetScore: 80 },
    ],
    criticalGap: {
      title: "Async / Event Loop Mastery",
      score: 34,
      benchmark: 80,
      description:
        "High marks on closure semantics, but critical failure in microtask queue ordering and Promise chaining under concurrent async operations.",
      reasons: [
        "Microtask vs macrotask execution order",
        "Promise chaining side-effects in concurrent flows",
        "Async iterator & generator edge cases",
      ],
      sampleQuestion: {
        question:
          "What is logged last when: setTimeout(()=>log('A'),0); Promise.resolve().then(()=>log('B')); log('C');",
        options: [
          "A — setTimeout fires first after sync code",
          "B — Promises always resolve before timers",
          "C — Synchronous code runs before either",
          "The order is non-deterministic in V8",
        ],
        correctIndex: 0,
        explanation:
          "Sync → C first. Then microtasks → B. Then macrotasks → A last. setTimeout fires after all microtasks (Promises) even with 0ms delay.",
      },
    },
  },
  {
    id: "system-design",
    name: "System Design",
    category: "Architecture",
    overallScore: 54,
    radarData: [
      { label: "Load Balancing", score: 71, targetScore: 80 },
      { label: "DB Sharding", score: 42, targetScore: 80 },
      { label: "Caching Layers", score: 85, targetScore: 80 },
      { label: "CAP Theorem", score: 55, targetScore: 80 },
      { label: "Message Queues", score: 68, targetScore: 80 },
      { label: "Consensus Alg.", score: 29, targetScore: 80 },
    ],
    criticalGap: {
      title: "Distributed Consensus & Raft Protocol",
      score: 29,
      benchmark: 80,
      description:
        "Strong in Redis caching patterns but critical blind spot in leader election, log replication safety, and split-brain scenarios.",
      reasons: [
        "Raft log replication safety guarantees",
        "Split-brain prevention in leader election",
        "Two-phase commit vs SAGA trade-offs",
      ],
      sampleQuestion: {
        question:
          "In the Raft consensus algorithm, what prevents a stale leader from overwriting committed entries after a partition heals?",
        options: [
          "The new leader broadcasts a global invalidation message",
          "A candidate with a higher term & up-to-date log wins election, refusing entries from stale leaders",
          "Committed entries are replicated to a consensus layer outside Raft",
          "Followers reject writes if their local clocks diverge > 150ms",
        ],
        correctIndex: 1,
        explanation:
          "Raft's election restriction ensures only candidates whose logs are at least as up-to-date as the majority can win. This prevents stale leaders from overwriting committed entries.",
      },
    },
  },
  {
    id: "ai-llm",
    name: "AI / LLM Engineering",
    category: "AI Engineering",
    overallScore: 61,
    radarData: [
      { label: "RAG Architecture", score: 82, targetScore: 80 },
      { label: "Prompt Security", score: 36, targetScore: 80 },
      { label: "Vector Indexing", score: 77, targetScore: 80 },
      { label: "Async IO & FastAPI", score: 82, targetScore: 80 },
      { label: "Token Optimization", score: 70, targetScore: 80 },
      { label: "Deterministic Eval", score: 45, targetScore: 80 },
    ],
    criticalGap: {
      title: "Adversarial Prompt Injection & Tool Sandboxing",
      score: 36,
      benchmark: 80,
      description:
        "High proficiency in RAG indexing, but failed security controls against indirect prompt injection via untrusted third-party web tool retrieval.",
      reasons: [
        "Indirect prompt injection delimiter escaping",
        "Privilege escalation in autonomous tool execution",
        "Output validation with strict schema boundaries",
      ],
      sampleQuestion: {
        question:
          "What is the primary security flaw when passing unparsed web scrape text directly into a tool-calling LLM prompt?",
        options: [
          "The LLM will consume excessive memory during inference",
          "Indirect prompt injection can hijack tool arguments to exfiltrate private data",
          "The vector database will fail index rebalancing",
          "The HTTP response code will trigger a token overflow",
        ],
        correctIndex: 1,
        explanation:
          "Malicious instructions embedded in scraped web content can override system instructions and instruct the LLM to invoke tool calls with attacker-controlled parameters.",
      },
    },
  },
];

// ─── Stats for the marquee ────────────────────────────────────────────────────
const TICKER_ITEMS = [
  { label: "Frameworks Curated", value: "20+" },
  { label: "Competency Dimensions", value: "120+" },
  { label: "Two-Pass AI Verification", value: "✓" },
  { label: "Zero PII to AI Providers", value: "✓" },
  { label: "Free Tier Supported", value: "✓" },
  { label: "Dynamic Custom Frameworks", value: "Unlimited" },
  { label: "DPDP Act Compliant", value: "✓" },
  { label: "Dead URL Guarantee", value: "0%" },
];

// ─── Bento Feature Grid Data ──────────────────────────────────────────────────
const BENTO_FEATURES = [
  {
    icon: BrainCircuit,
    title: "Two-Pass AI Verification",
    desc: "Every question verified by a secondary model to eliminate hallucinations and ensure accuracy before delivery.",
    badge: "Core Engine",
    color: "indigo",
    wide: true,
  },
  {
    icon: ShieldCheck,
    title: "Zero PII Architecture",
    desc: "Your name, email, and identity are stripped before any AI call. DPDP Act compliant.",
    badge: "Privacy",
    color: "emerald",
    wide: false,
  },
  {
    icon: Target,
    title: "Pinpointed Blind Spots",
    desc: "Sub-competency radar identifies exactly where your knowledge breaks down — not just a score.",
    badge: "Precision",
    color: "amber",
    wide: false,
  },
  {
    icon: BookOpen,
    title: "Verified Learning Guides",
    desc: "Targeted study paths with app-encoded search synthesizers. Zero hallucinated or dead URLs.",
    badge: "Guides",
    color: "violet",
    wide: false,
  },
  {
    icon: RotateCcw,
    title: "Dynamic Retest Engine",
    desc: "Freshly generated blind-spot checks on every retest — no repeated questions.",
    badge: "Adaptive",
    color: "rose",
    wide: false,
  },
];

export default function HomePage() {
  const [activeScenarioId, setActiveScenarioId] = useState<string>("javascript-nextjs");
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  const activeScenario =
    HERO_SCENARIOS.find((s) => s.id === activeScenarioId) || HERO_SCENARIOS[0];

  const handleSelectScenario = (id: string) => {
    setActiveScenarioId(id);
    setSelectedAnswer(null);
    setShowExplanation(false);
  };

  const handleAnswerClick = (index: number) => {
    setSelectedAnswer(index);
    setShowExplanation(true);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ambient-mesh">
      {/* ── Layer 0: Ambient background grid ─────────────────────── */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20">
        <div className="absolute inset-0 bg-[#06070f] dark:block hidden" />
        <div className="absolute inset-0 bg-[#f6f5f3] dark:hidden" />
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-grid-pattern opacity-40 dark:opacity-20" />

      {/* ── Layer 1: Floating glows ───────────────────────────────── */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-[radial-gradient(ellipse_at_center,rgba(124,109,248,0.18),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(124,109,248,0.28),transparent_65%)]" />
        <div className="absolute right-[-10%] top-[15%] w-[45rem] h-[45rem] rounded-full bg-amber-300/10 dark:bg-amber-400/8 blur-[140px] animate-float-slow" />
        <div className="absolute left-[-12%] top-[55%] w-[40rem] h-[40rem] rounded-full bg-violet-400/10 dark:bg-violet-500/12 blur-[130px] animate-float-delay" />
        <div className="absolute right-[5%] bottom-[10%] w-[30rem] h-[30rem] rounded-full bg-indigo-400/8 dark:bg-indigo-500/10 blur-[120px] animate-float-gentle" />
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 1 — HERO
      ══════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-28 sm:pt-36 lg:pt-44 pb-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-7">

          {/* Announcement pill */}
          <div>
            <Link
              href="/skills"
              className="group inline-flex items-center gap-2.5 rounded-full border border-violet-300/40 dark:border-violet-500/25 bg-violet-50/80 dark:bg-violet-950/40 py-1.5 pl-2.5 pr-4 text-xs sm:text-sm font-medium text-violet-700 dark:text-violet-300 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_28px_-8px_rgba(124,109,248,0.45)]"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                <Sparkles className="h-2.5 w-2.5" />
                New
              </span>
              <span>Personal Competency OS — Not a Quiz Site</span>
              <ArrowRight className="h-3.5 w-3.5 -translate-x-0.5 text-violet-400 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Hero headline */}
          <h1 className="text-balance font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold leading-[1.05] tracking-tight text-stone-900 dark:text-white">
            Know what you know.{" "}
            <br className="hidden sm:block" />
            Discover what you&apos;re{" "}
            <span className="font-serif-display text-[1.08em] font-normal italic text-gradient-brand drop-shadow-[0_4px_30px_rgba(124,109,248,0.3)]">
              missing.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto max-w-2xl text-base sm:text-xl leading-relaxed text-stone-600 dark:text-stone-300 font-light">
            SkillGap AI measures your <strong className="font-semibold text-stone-800 dark:text-white">real demonstrable competency</strong>, uncovers hidden blind spots with two-pass verification, and builds targeted study guidance to master what matters.
          </p>

          {/* CTAs */}
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              id="hero-cta-primary"
              className="press pill-shine group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-600 via-indigo-600 to-violet-700 text-white shadow-[0_8px_30px_-8px_rgba(124,109,248,0.7)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-8px_rgba(124,109,248,0.8)] w-full sm:w-auto px-8 py-4 text-sm sm:text-base font-semibold gap-2.5"
            >
              <span>Start Skill Assessment</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/demo"
              id="hero-cta-demo"
              className="press group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full border border-stone-200/80 dark:border-white/10 bg-white/80 dark:bg-white/5 px-7 py-4 text-sm sm:text-base font-semibold text-stone-700 dark:text-stone-200 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 dark:hover:border-violet-500/50 hover:shadow-[0_12px_30px_-10px_rgba(124,109,248,0.3)] w-full sm:w-auto"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 transition-colors duration-300 group-hover:bg-violet-600 group-hover:text-white">
                <Play className="h-3 w-3 translate-x-[1px] fill-current" />
              </span>
              <span>Try 5-Question Demo</span>
            </Link>
          </div>

          {/* Trust bar */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-xs text-stone-500 dark:text-stone-400">
            {[
              { icon: Lock, label: "Zero PII to AI" },
              { icon: ShieldCheck, label: "Two-Pass Verified" },
              { icon: CheckCircle2, label: "No Dead URLs" },
              { icon: Zap, label: "Free Tier Available" },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-1.5 font-medium">
                <Icon className="h-3.5 w-3.5 text-violet-500" />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* ── Live Diagnostic Cockpit Window ─────────────────────────────────── */}
        <div className="relative z-20 mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative">
            {/* Halo glow behind window */}
            <div
              aria-hidden="true"
              className="absolute inset-x-4 -top-10 bottom-4 -z-10 bg-[radial-gradient(ellipse_65%_65%_at_50%_20%,rgba(124,109,248,0.25),transparent_70%)] blur-3xl"
            />

            {/* macOS-style Window */}
            <div className="relative overflow-hidden rounded-[28px] border border-stone-200/60 dark:border-white/8 bg-white dark:bg-[#0d0f1e] shadow-lift-4 ring-1 ring-black/[0.04] dark:ring-white/[0.04]">
              {/* Window chrome / title bar */}
              <div className="flex items-center justify-between border-b border-stone-100 dark:border-white/6 bg-gradient-to-b from-stone-50 to-stone-100/70 dark:from-[#10121f] dark:to-[#0d0f1e] px-5 sm:px-7 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                  <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                  <span className="ml-3 text-xs font-mono text-stone-400 dark:text-stone-500 hidden sm:inline-block">
                    skillgap://diagnostic-cockpit/v2
                  </span>
                </div>

                {/* Scenario switcher */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-200/60 dark:bg-white/6 text-xs">
                  {HERO_SCENARIOS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => handleSelectScenario(s.id)}
                      type="button"
                      className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                        activeScenarioId === s.id
                          ? "bg-white dark:bg-white/10 text-stone-900 dark:text-white shadow-sm"
                          : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
                      }`}
                    >
                      {s.name.split("/")[0].trim()}
                    </button>
                  ))}
                </div>

                <div className="hidden sm:flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/40 dark:border-emerald-700/40">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-breathe" />
                    Live Engine
                  </span>
                </div>
              </div>

              {/* Window content */}
              <div className="p-6 sm:p-8 lg:p-10 space-y-7 bg-stone-50/30 dark:bg-transparent">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">

                  {/* Left: Radar chart */}
                  <div className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-white/3 rounded-2xl p-5 sm:p-6 border border-stone-200/60 dark:border-white/6 shadow-lift-1 card-lift">
                    <div className="space-y-1 mb-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500">
                          Competency Distribution
                        </span>
                        <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                          Score: {activeScenario.overallScore}%
                        </span>
                      </div>
                      <h3 className="font-bold text-stone-900 dark:text-white text-base">
                        {activeScenario.name}
                      </h3>
                    </div>

                    <div className="py-2 flex items-center justify-center">
                      <RadarChart data={activeScenario.radarData} title="" subtitle="" />
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-4 border-t border-stone-100 dark:border-white/6 text-center">
                      <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-white/3">
                        <p className="text-[10px] text-stone-400 uppercase font-semibold">Tier</p>
                        <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Intermediate</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200/50 dark:border-rose-900/40">
                        <p className="text-[10px] text-rose-500 uppercase font-semibold">Gap</p>
                        <p className="text-xs font-bold text-rose-600 dark:text-rose-400">Critical</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200/50 dark:border-violet-900/40">
                        <p className="text-[10px] text-violet-500 uppercase font-semibold">Plan</p>
                        <p className="text-xs font-bold text-violet-600 dark:text-violet-400">Generated</p>
                      </div>
                    </div>
                  </div>

                  {/* Right: Gap card + Question */}
                  <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                    {/* Gap card */}
                    <div className="p-5 rounded-2xl bg-white dark:bg-white/3 border border-rose-200 dark:border-rose-900/50 shadow-lift-1 space-y-3 card-lift">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200/50 dark:border-rose-900/50">
                          ⚡ Critical Blind Spot
                        </span>
                        <span className="text-xs font-mono text-rose-500 dark:text-rose-400 font-semibold">
                          {activeScenario.criticalGap.score}% vs {activeScenario.criticalGap.benchmark}% benchmark
                        </span>
                      </div>

                      <h4 className="font-bold text-stone-900 dark:text-white text-base">
                        {activeScenario.criticalGap.title}
                      </h4>
                      <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                        {activeScenario.criticalGap.description}
                      </p>

                      <div className="pt-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                          Diagnostic Signals:
                        </p>
                        <ul className="space-y-1">
                          {activeScenario.criticalGap.reasons.map((r, i) => (
                            <li key={i} className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Interactive question */}
                    <div className="p-5 rounded-2xl bg-white dark:bg-white/3 border border-stone-200/60 dark:border-white/6 shadow-lift-1 space-y-3.5 card-lift">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                          <Code2 className="w-4 h-4 text-amber-500" />
                          Interactive Question
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono">Click an option</span>
                      </div>

                      <p className="text-xs font-medium text-stone-800 dark:text-stone-200 leading-relaxed">
                        {activeScenario.criticalGap.sampleQuestion.question}
                      </p>

                      <div className="space-y-2">
                        {activeScenario.criticalGap.sampleQuestion.options.map((opt, idx) => {
                          const isCorrect = idx === activeScenario.criticalGap.sampleQuestion.correctIndex;
                          const isSelected = selectedAnswer === idx;
                          let btnClass =
                            "border-stone-200 dark:border-white/8 bg-stone-50/60 dark:bg-white/3 hover:border-violet-300 dark:hover:border-violet-600 text-stone-700 dark:text-stone-300";
                          if (showExplanation) {
                            if (isCorrect)
                              btnClass =
                                "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold";
                            else if (isSelected)
                              btnClass =
                                "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 font-semibold";
                          }
                          return (
                            <button
                              key={idx}
                              onClick={() => handleAnswerClick(idx)}
                              type="button"
                              className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-start justify-between gap-2 ${btnClass}`}
                            >
                              <span>{opt}</span>
                              {showExplanation && isCorrect && (
                                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              )}
                              {showExplanation && isSelected && !isCorrect && (
                                <X className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showExplanation && (
                        <div className="p-3 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200/60 dark:border-violet-800/40 text-xs text-violet-800 dark:text-violet-200 leading-relaxed">
                          <strong className="text-violet-600 dark:text-violet-400">💡 Explanation: </strong>
                          {activeScenario.criticalGap.sampleQuestion.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          METRICS TICKER
      ══════════════════════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden py-5 border-y border-stone-200/60 dark:border-white/6 bg-white/40 dark:bg-white/2 backdrop-blur-md mt-8">
        <div className="flex animate-ticker whitespace-nowrap">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-3 mx-8 text-sm font-medium text-stone-600 dark:text-stone-400 shrink-0"
            >
              <span className="text-base font-black text-gradient-brand">{item.value}</span>
              <span>{item.label}</span>
              <span className="h-1 w-1 rounded-full bg-stone-300 dark:bg-stone-600" />
            </span>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 2 — BENTO FEATURE GRID
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-10">
        <div className="text-center space-y-3">
          <Badge variant="primary">Platform Architecture</Badge>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-stone-900 dark:text-white">
            Built different. <span className="text-gradient-brand">Verified different.</span>
          </h2>
          <p className="text-stone-500 dark:text-stone-400 max-w-xl mx-auto text-sm sm:text-base">
            Every feature is designed around accuracy, privacy, and real-world skill measurement.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-min">
          {/* Wide card */}
          <div className="sm:col-span-2 bento-card p-7 border border-stone-200/60 dark:border-white/6 shadow-lift-3 bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/20 group card-lift">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-glow-indigo">
                <BrainCircuit className="w-6 h-6" />
              </span>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-lg text-stone-900 dark:text-white">Two-Pass AI Verification</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 dark:bg-violet-900/60 text-violet-700 dark:text-violet-300 border border-violet-200/50 dark:border-violet-700/40">Core Engine</span>
                </div>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-lg">
                  Every question is verified by a secondary model to eliminate hallucinations and ensure accuracy before delivery. This is what separates SkillGap AI from every quiz platform on the market.
                </p>
                <div className="mt-4 flex items-center gap-3">
                  {["Draft by GPT-4o", "→", "Verified by Gemini", "→", "Delivered to User"].map((step, i) => (
                    <span key={i} className={`text-xs font-${i % 2 === 1 ? "normal text-stone-400" : "semibold text-stone-700 dark:text-stone-300 bg-white dark:bg-white/8 px-2.5 py-1 rounded-lg border border-stone-200/60 dark:border-white/8"}`}>
                      {step}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Privacy card */}
          <div className="bento-card p-6 border border-stone-200/60 dark:border-white/6 shadow-lift-3 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/25 dark:to-teal-950/20 group card-lift">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-sm mb-4">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h3 className="font-bold text-base text-stone-900 dark:text-white mb-1.5">Zero PII Architecture</h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              Identity stripped before every AI call. DPDP Act compliant with cryptographic audit trails.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-breathe" />
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Privacy Shield Active</span>
            </div>
          </div>

          {/* Pinpointed */}
          <div className="bento-card p-6 border border-stone-200/60 dark:border-white/6 shadow-lift-3 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/25 dark:to-orange-950/20 group card-lift">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm mb-4">
              <Target className="w-5 h-5" />
            </span>
            <h3 className="font-bold text-base text-stone-900 dark:text-white mb-1.5">Pinpointed Blind Spots</h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              Sub-competency radar identifies exactly where knowledge breaks down — not just a percentage score.
            </p>
          </div>

          {/* Learning Guides */}
          <div className="bento-card p-6 border border-stone-200/60 dark:border-white/6 shadow-lift-3 bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/25 dark:to-purple-950/20 group card-lift">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-sm mb-4">
              <BookOpen className="w-5 h-5" />
            </span>
            <h3 className="font-bold text-base text-stone-900 dark:text-white mb-1.5">Verified Learning Guides</h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              App-encoded search synthesizers. Zero hallucinated or 404 URLs. Mental models, not video playlists.
            </p>
          </div>

          {/* Adaptive Retest */}
          <div className="bento-card p-6 border border-stone-200/60 dark:border-white/6 shadow-lift-3 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/25 dark:to-pink-950/20 group card-lift">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-sm mb-4">
              <RotateCcw className="w-5 h-5" />
            </span>
            <h3 className="font-bold text-base text-stone-900 dark:text-white mb-1.5">Dynamic Retest Engine</h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              Freshly generated blind-spot checks on every retest. No repeated questions, ever.
            </p>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 3 — HOW IT WORKS (3-STEP VISUAL)
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="text-center space-y-3">
          <Badge variant="secondary">How It Works</Badge>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
            From skill input to actionable insight — in minutes.
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Connector line (desktop only) */}
          <div className="hidden md:block absolute top-12 left-[calc(16.67%+16px)] right-[calc(16.67%+16px)] h-px bg-gradient-to-r from-violet-300/50 via-amber-300/50 to-rose-300/50 dark:from-violet-500/30 dark:via-amber-500/30 dark:to-rose-500/30" />

          {[
            {
              step: "01",
              icon: Search,
              title: "Choose a Framework",
              desc: "Pick from 20+ human-reviewed competency frameworks or enter any custom skill. AI generates a calibrated diagnostic instantly.",
              color: "violet",
            },
            {
              step: "02",
              icon: BrainCircuit,
              title: "Take the Diagnostic",
              desc: "Answer 10–20 adaptive questions targeting real scenario comprehension — not syntax recall. Two-pass AI verified.",
              color: "amber",
            },
            {
              step: "03",
              icon: TrendingUp,
              title: "Get Your Report",
              desc: "Receive a pinpointed radar map, critical blind spots, and a targeted learning guide with verified search resources.",
              color: "emerald",
            },
          ].map(({ step, icon: Icon, title, desc, color }) => (
            <div key={step} className="relative flex flex-col items-center text-center p-6 rounded-2xl border border-stone-200/60 dark:border-white/6 bg-white/70 dark:bg-white/3 backdrop-blur shadow-lift-3 card-lift group">
              <div className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${
                color === "violet" ? "from-violet-500 to-indigo-600 shadow-glow-indigo" :
                color === "amber" ? "from-amber-400 to-orange-500 shadow-glow-amber" :
                "from-emerald-400 to-teal-500"
              } text-white shadow-md mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="absolute top-5 left-5 text-xs font-black text-stone-300 dark:text-stone-700 font-mono">{step}</span>
              <h3 className="font-bold text-base text-stone-900 dark:text-white mb-2">{title}</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 4 — COMPARISON TABLE
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="text-center space-y-2">
          <Badge variant="warning">The Difference</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
            Traditional Quiz vs. Diagnostic Intelligence
          </h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-stone-200/60 dark:border-white/8 bg-white dark:bg-white/3 shadow-lift-3 text-sm">
          {/* Header */}
          <div className="grid grid-cols-12 bg-stone-50 dark:bg-white/4 border-b border-stone-200/60 dark:border-white/6 p-4 sm:p-5 font-bold text-stone-900 dark:text-white text-xs uppercase tracking-widest">
            <div className="col-span-4">Dimension</div>
            <div className="col-span-4 text-center text-stone-400">Traditional Quiz</div>
            <div className="col-span-4 text-center text-violet-600 dark:text-violet-400">SkillGap AI</div>
          </div>

          {[
            ["Question Depth", "Syntax recall", "Real scenario & edge-case trade-offs"],
            ["Gap Identification", "Generic pass/fail %", "Pinpointed sub-competency radar"],
            ["Study Guidance", "40-hr video playlist up-sells", "Targeted mental models + practice drills"],
            ["Source Quality", "Hallucinated / dead 404 links", "App-encoded verified search synthesizers"],
            ["Retest Integrity", "Same repeated questions", "Dynamically generated fresh blind-spot checks"],
          ].map(([dim, bad, good], i) => (
            <div
              key={dim}
              className={`grid grid-cols-12 p-4 sm:p-5 items-center ${i % 2 === 0 ? "bg-stone-50/40 dark:bg-white/[0.015]" : ""}`}
            >
              <div className="col-span-4 font-semibold text-stone-800 dark:text-stone-200 text-xs sm:text-sm">{dim}</div>
              <div className="col-span-4 flex items-center justify-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                <X className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{bad}</span>
              </div>
              <div className="col-span-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{good}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 5 — SKILL EXPLORER
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="p-8 sm:p-10 rounded-3xl border border-stone-200/60 dark:border-white/6 bg-white/80 dark:bg-white/3 backdrop-blur-xl shadow-lift-3 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
                Explore Any Competency
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                23+ human-reviewed benchmark frameworks + unlimited AI-dynamic custom frameworks.
              </p>
            </div>
            <Link
              href="/skills"
              className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 shrink-0"
            >
              Explore All 15 Categories
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {POPULAR_CHIPS.map((chip) => (
              <Link
                key={chip}
                href={`/skills?search=${encodeURIComponent(chip)}`}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-100 dark:bg-white/5 text-stone-700 dark:text-stone-300 hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-violet-950 dark:hover:text-violet-300 border border-stone-200 dark:border-white/8 transition-all flex items-center gap-1.5 group hover:-translate-y-0.5"
              >
                <span>{chip}</span>
                <ArrowRight className="w-3 h-3 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all text-violet-500" />
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-3 border-t border-stone-100 dark:border-white/6">
            {SKILL_CATEGORIES.slice(0, 10).map((cat) => (
              <Link
                key={cat}
                href={`/skills?category=${encodeURIComponent(cat)}`}
                className="p-3.5 rounded-2xl border border-stone-100 dark:border-white/6 bg-stone-50/50 dark:bg-white/2 hover:border-violet-300 dark:hover:border-violet-700 hover:bg-violet-50/40 dark:hover:bg-violet-950/40 transition-all text-left group"
              >
                <p className="text-xs font-bold text-stone-800 dark:text-stone-200 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  {cat}
                </p>
                <p className="text-[10px] text-stone-400 mt-0.5 flex items-center gap-1">
                  <span>Explore</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 6 — SAMPLE LEARNING GUIDE
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="text-center space-y-2">
          <Badge variant="primary">Sample Preview</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
            What an AI Learning Guide Actually Looks Like
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl mx-auto">
            Interact with the sample guide below. Check off steps, inspect curated search queries, and try the 3-question mini-quiz.
          </p>
        </div>
        <LearningGuideCard guide={SAMPLE_LEARNING_GUIDE} />
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 7 — HIGH STAKES DISCLAIMER
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <HighStakesBanner skillName="Healthcare, Legal, Financial & Safety-Related Competencies" />
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 8 — TESTIMONIALS / PERSONA CARDS
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="text-center space-y-2">
          <Badge variant="secondary">User Personas</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
            Built for Real-World Competency
          </h2>
          <p className="text-xs text-stone-500">
            * All reviews below are illustrative personas labeled: <strong>Example / Demo</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              persona: "Job Seeker",
              name: "Aarav M.",
              role: "Frontend Engineer Candidate",
              quote: `"I watched 30 hours of tutorials but choked in live coding interviews. SkillGap AI caught my exact blind spots in async race conditions within 15 minutes and told me exactly what to practice."`,
              color: "indigo",
            },
            {
              persona: "Career Switcher",
              name: "Neha S.",
              role: "Financial Analyst Intern",
              quote: `"Most platforms test memorization. SkillGap AI tested whether I could structure a real DCF model without circular reference traps. The study guide search queries saved me weeks."`,
              color: "amber",
            },
            {
              persona: "Engineering Lead",
              name: "Vikram K.",
              role: "Staff Architect",
              quote: `"The two-pass verification and zero-PII privacy guarantee made our team comfortable testing internal onboarding frameworks. It turns fuzzy resumes into verifiable competency data."`,
              color: "emerald",
            },
          ].map(({ persona, name, role, quote, color }) => (
            <div key={name} className="p-6 rounded-3xl border border-stone-200/60 dark:border-white/6 bg-white dark:bg-white/3 space-y-4 shadow-lift-3 card-lift">
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  color === "indigo" ? "text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950 border-violet-200/60 dark:border-violet-800/50" :
                  color === "amber" ? "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950 border-amber-200/60 dark:border-amber-800/50" :
                  "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 border-emerald-200/60 dark:border-emerald-800/50"
                }`}>
                  Example / Demo
                </span>
                <span className="text-xs text-stone-400 font-mono">{persona}</span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed italic">{quote}</p>
              <div className="pt-2 border-t border-stone-100 dark:border-white/6 text-xs">
                <p className="font-bold text-stone-900 dark:text-white">{name}</p>
                <p className="text-stone-500 text-[11px]">{role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 9 — FOUNDER SECTION
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="about-founder">
        <div className="relative overflow-hidden rounded-[28px] border border-stone-200/70 dark:border-white/8 bg-white/85 dark:bg-white/3 p-8 sm:p-12 shadow-lift-4 backdrop-blur-xl">
          {/* Ambient backlight */}
          <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-400/12 dark:bg-amber-500/15 blur-3xl pointer-events-none" />
          <div aria-hidden="true" className="absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-violet-400/10 dark:bg-violet-500/12 blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left: Quote + text */}
            <div className="lg:col-span-8 space-y-5">
              {/* Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-breathe" />
                <span>From the Founder</span>
              </div>

              {/* Editorial quote */}
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.2]">
                &ldquo;I believe technology should{" "}
                <span className="font-serif-display italic font-normal text-gradient-gold">
                  empower,
                </span>{" "}
                not overwhelm.&rdquo;
              </h2>

              <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
                I started my journey as a curious coder, and today I&apos;m building solutions that simplify workflows, inspire creativity, and help people turn ideas into reality.
              </p>

              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 leading-relaxed">
                Every project I create is driven by a passion for clean design, scalable systems, and meaningful impact. My goal is to bridge the gap between imagination and execution — making tools that feel intuitive and powerful.
              </p>

              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors group"
                >
                  <span>Discover my journey →</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Right: Profile card */}
            <div className="lg:col-span-4 flex flex-col items-center lg:items-start p-6 rounded-2xl bg-stone-50/70 dark:bg-white/4 border border-stone-200/60 dark:border-white/8 text-center lg:text-left space-y-4 shadow-lift-1">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-full overflow-hidden ring-4 ring-amber-400/25 shadow-lg shadow-amber-500/15 mx-auto lg:mx-0">
                  <img
                    src="/tarun.png"
                    alt="Tarun — Full Stack Developer"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    style={{ objectPosition: "center 5%" }}
                  />
                </div>
                <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-[#0d0f1e] text-[10px] font-bold">
                  ✓
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-stone-900 dark:text-white">Tarun</h3>
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                  Full Stack Developer | AI & ML Enthusiast
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                  Founder & Builder, SkillGap AI
                </p>
              </div>

              {/* Socials */}
              <div className="flex items-center justify-center lg:justify-start gap-2.5 pt-1">
                <a
                  href="https://github.com/taruntech-dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub — taruntech-dev"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 text-stone-600 dark:text-stone-300 hover:border-amber-300 hover:text-amber-600 transition-colors shadow-lift-1"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/in/bolla-tarun-kumar/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn — Bolla Tarun Kumar"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 text-stone-600 dark:text-stone-300 hover:border-amber-300 hover:text-amber-600 transition-colors shadow-lift-1"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>
                <a
                  href="https://bollatarun-portfolio.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Portfolio — bollatarun-portfolio.vercel.app"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 text-stone-600 dark:text-stone-300 hover:border-amber-300 hover:text-amber-600 transition-colors shadow-lift-1"
                >
                  <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                    <path d="M2 12h20" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 10 — RADIANT BOTTOM CTA
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-28">
        <div className="relative rounded-[28px] bg-gradient-to-br from-[#0d0f1e] via-[#10122a] to-[#0d0f1e] text-white text-center p-8 sm:p-14 space-y-6 overflow-hidden shadow-lift-4 border border-white/6">
          {/* Ambient orbs */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-violet-500/25 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-500/20 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-2xl mx-auto space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-violet-300 text-xs font-semibold backdrop-blur-md border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span>Start Your Diagnostic In 60 Seconds</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Ready to Measure What You Can{" "}
              <span className="text-gradient-brand">Actually Do?</span>
            </h2>
            <p className="text-sm sm:text-base text-stone-300 leading-relaxed font-normal">
              Stop guessing your skill level. Take an adaptive assessment, uncover your competency blind spots, and receive a focused learning plan in under 10 minutes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 relative z-10">
            <Link
              href="/login"
              id="bottom-cta-primary"
              className="press pill-shine w-full sm:w-auto px-8 py-4 rounded-full bg-white text-stone-950 hover:bg-stone-100 font-bold text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group"
            >
              <span>Start Your Skill Assessment</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/demo"
              id="bottom-cta-demo"
              className="press w-full sm:w-auto px-7 py-4 rounded-full border border-white/20 hover:bg-white/10 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Try Instant Demo First</span>
            </Link>
          </div>

          <p className="text-[11px] text-stone-500 relative z-10">
            100% Free Tier • No credit card required • 18+ age gate • DPDP Act compliant
          </p>
        </div>
      </section>
    </div>
  );
}
