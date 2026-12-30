import React from "react";
import Link from "next/link";
import {
  BrainCircuit,
  ScanSearch,
  GitBranch,
  BookOpenCheck,
  TrendingUp,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  RotateCcw,
  Zap,
  Sliders,
  Scale,
  FileCode,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function FeaturesPage() {
  const CORE_FEATURES = [
    {
      icon: BrainCircuit,
      title: "AI Competency Assessment",
      tagline: "Demonstration, Not Memorization",
      description:
        "Measures what a person can actually do through multi-format evaluations: code tasks, architectural trade-offs, situational decision scenarios, and rubric-graded open responses.",
      bullets: [
        "Two-pass AI verifier tests every question before presenting to users",
        "Deterministic low-temperature (0.2) grading eliminates randomness",
        "In-browser code editor with AI review (zero server-side code execution risks)",
      ],
      badge: "Diagnostic Core",
    },
    {
      icon: ScanSearch,
      title: "Objective Gap Detection",
      tagline: "Locate Unknown Blind Spots",
      description:
        "Identifies the precise conceptual breakdown between what you think you know and what you can demonstrably prove. Surfaces high-impact blind spots with granular percentages.",
      bullets: [
        "Four semantic tiers: Strong (>=80%), Developing (60-79%), Needs Improvement (40-59%), Critical (<40%)",
        "Confidence index tags results as 'Low confidence' if fewer than 2 questions validate a competency",
        "Interactive radar profiles visualize strengths vs gaps at a glance",
      ],
      badge: "Deep Telemetry",
    },
    {
      icon: Sliders,
      title: "Adaptive Testing Engine",
      tagline: "Dynamically Calibrated Difficulty",
      description:
        "The test difficulty adapts in real-time. Correct answers trigger deeper scenario evaluations; missed questions branch into diagnostic fundamentals without overwhelming the candidate.",
      bullets: [
        "Efficient 10-15 minute diagnostic sessions instead of 3-hour slogs",
        "Balances cognitive load while identifying the user's upper frontier of mastery",
        "Ensures learners are neither bored by trivial trivia nor blocked by impossible roadblocks",
      ],
      badge: "Dynamic Calibration",
    },
    {
      icon: GitBranch,
      title: "Personalized Learning Paths",
      tagline: "Prioritized Return on Time Invested",
      description:
        "Generates an ordered curriculum addressing your lowest-scoring competencies first. Every recommendation is accompanied by an evidence-backed 'Why this?' tied to your exact assessment answers.",
      bullets: [
        "Eliminates 40-hour bloated video courses that cover material you already know",
        "Step-by-step prerequisite sequencing (foundations first, advanced nuances next)",
        "Estimates realistic time investments required to close each specific gap",
      ],
      badge: "Adaptive Curriculum",
    },
    {
      icon: BookOpenCheck,
      title: "AI Learning Guides (Strict JSON)",
      tagline: "Synthesized Guidance Without Hallucinated Links",
      description:
        "Structured, hallucination-free study guides synthesized per gap. Contains 4-6 mental models, ordered study steps, resource types, and checkable practice drills.",
      bullets: [
        "AI never invents URLs or phantom video channels; app formats safe search queries",
        "Clickable 1-tap Google & YouTube search queries formatted safely with noopener",
        "Includes 3-question self-check mini-quizzes and interactive completion checkboxes",
      ],
      badge: "Zero-Hallucination",
    },
    {
      icon: RotateCcw,
      title: "Targeted Re-Testing & Historical Trajectory",
      tagline: "Verifiable Competency Growth",
      description:
        "Re-assess specifically on previous gap areas with fresh, independently verified questions. Watch your competency radar expand from Critical red to Strong emerald green over time.",
      bullets: [
        "No need to re-sit the entire assessment; target only the gap in 5 minutes",
        "Audit trail of every completed milestone, rubric match, and score delta",
        "Transparent 'Dispute this score' triggers secondary rubric regrading",
      ],
      badge: "Mastery Loop",
    },
    {
      icon: Sparkles,
      title: "Any Skill in the World",
      tagline: "Unbounded Domain Support",
      description:
        "Beyond our 20 human-reviewed benchmark frameworks, enter any custom skill in programming, business, communication, design, academics, creative crafts, or professional leadership.",
      bullets: [
        "Dynamic engine synthesizes 8-12 granular competencies for custom topics",
        "Transparent labeling: 'AI-generated framework, not reviewed'",
        "High-stakes warning banners for medical, legal, and financial topics",
      ],
      badge: "Unbounded Taxonomy",
    },
    {
      icon: ShieldCheck,
      title: "Privacy & Data Protection First",
      tagline: "DPDP Act (India) Architecture",
      description:
        "Built from the ground up for strict data minimization. Zero user identity or personal identifying information (PII) is ever transmitted to external AI providers.",
      bullets: [
        "18+ adult age gating strictly enforced at registration",
        "One-click 'Download My Data' (JSON) and 'Delete My Account' in Settings",
        "Statutory grievance redressal officer details provided in legal disclosures",
      ],
      badge: "Statutory DPDP",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="primary">Platform Capabilities</Badge>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Features Built for Real Competency
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          SkillGap AI is not a multiple-choice trivia bank or a video aggregator. It is an end-to-end diagnostic operating system engineered around measurable human capability.
        </p>
      </div>

      {/* Grid of Core Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {CORE_FEATURES.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <div
              key={idx}
              className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs">
                    <Icon className="w-6 h-6" />
                  </div>
                  <Badge variant="secondary">{feature.badge}</Badge>
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {feature.tagline}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                    {feature.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <ul className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {feature.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-Pass Verifier & Reliability Deep-Dive Highlight */}
      <section className="p-8 sm:p-12 rounded-3xl bg-slate-900 text-white space-y-8">
        <div className="max-w-3xl space-y-3">
          <Badge variant="primary">Architectural Reliability</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            How We Eliminate AI Hallucinations and Bad Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Generative AI can hallucinate answer keys or create ambiguous trick questions. SkillGap AI implements a strict four-layer safety pipeline:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
            <p className="font-mono text-xs text-indigo-400 font-bold">Layer 1: Low Temp (0.2)</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Assessment generation and rubric evaluations run at temperature 0.2 to maximize factual determinism and minimize creative variance.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
            <p className="font-mono text-xs text-indigo-400 font-bold">Layer 2: Two-Pass Verifier</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              An independent AI call acts as an adversarial test taker. If the verifier disagrees with the answer key or notes ambiguity, the question is discarded and regenerated.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
            <p className="font-mono text-xs text-indigo-400 font-bold">Layer 3: Circuit Breaker</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              On quota exhaustion (429), our pipeline automatically cascades: Gemini $\rightarrow$ Groq $\rightarrow$ cached content $\rightarrow$ deterministic offline seed banks.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
            <p className="font-mono text-xs text-indigo-400 font-bold">Layer 4: Dispute Engine</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Users can tap &quot;Dispute this score&quot; or &quot;Report a problem&quot; anytime. Flagged items are instantly purged from the active cache and queued for human audit.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <div className="text-center max-w-xl mx-auto space-y-4">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
          Experience the platform in action
        </h3>
        <p className="text-xs sm:text-sm text-slate-500">
          Try our interactive 5-question demo without creating an account or providing an email.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/demo"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
          >
            <span>Launch Free Interactive Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-colors"
          >
            <span>Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
