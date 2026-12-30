"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Target,
  GraduationCap,
  Briefcase,
  Code2,
  Palette,
  Calculator,
  BookOpen,
  Users,
  Heart,
  Wrench,
  TrendingUp,
  Loader2,
  CheckCircle2,
  Compass,
  Check
} from "lucide-react";

type OnboardingData = {
  fullName: string;
  role: string;
  primaryGoal: string;
  selectedSkillSlug: string | null;
  customSkill: string;
  selfLevel: string;
};

const ROLES = [
  { id: "student", label: "Student", icon: GraduationCap, desc: "Currently studying at college or university" },
  { id: "job-seeker", label: "Job Seeker", icon: Briefcase, desc: "Looking for my next role or interview prep" },
  { id: "professional", label: "Working Professional", icon: TrendingUp, desc: "Employed, leveling up at work" },
  { id: "entrepreneur", label: "Entrepreneur / Freelancer", icon: Sparkles, desc: "Building a company or client services" },
  { id: "career-changer", label: "Career Changer", icon: ArrowRight, desc: "Pivoting into a new high-growth domain" },
  { id: "hobbyist", label: "Hobbyist / Explorer", icon: Heart, desc: "Learning for curiosity and personal mastery" },
];

const GOALS = [
  { id: "Job", label: "Get a Job Offer", icon: "💼" },
  { id: "Internship", label: "Land an Internship", icon: "🏢" },
  { id: "Career Growth", label: "Get Promoted / Level Up", icon: "📈" },
  { id: "Work", label: "Excel in Current Projects", icon: "⚡" },
  { id: "Exam", label: "Pass Certification Exam", icon: "🎯" },
  { id: "College/Academic", label: "Ace Academic Coursework", icon: "📚" },
];

const FEATURED_SKILLS = [
  { slug: "javascript", name: "JavaScript / Next.js", icon: Code2, cat: "Web Engineering" },
  { slug: "python", name: "Python & AI Agents", icon: Code2, cat: "AI & ML" },
  { slug: "system-design", name: "System Design", icon: Wrench, cat: "Architecture" },
  { slug: "data-analysis", name: "Data & SQL", icon: Calculator, cat: "Analytics" },
  { slug: "product-management", name: "Product Strategy", icon: Target, cat: "Product" },
  { slug: "financial-modeling", name: "Financial Modeling", icon: Calculator, cat: "Finance" },
];

const LEVELS = [
  { id: "I'm not sure", label: "Not sure / Diagnose Me", desc: "Test me blindly and calculate my baseline" },
  { id: "Beginner", label: "Beginner", desc: "Foundational exposure, building fundamentals" },
  { id: "Intermediate", label: "Intermediate", desc: "Comfortable with syntax, ready for trade-offs & edge cases" },
  { id: "Advanced", label: "Advanced / Staff", desc: "Deep architectural experience looking for subtle blind spots" },
];

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between text-xs font-semibold text-stone-500 dark:text-stone-400">
        <span>Step {step} of {total}</span>
        <span>{Math.round((step / total) * 100)}% complete</span>
      </div>
      <div className="h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${(step / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLaunching, setIsLaunching] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    fullName: "",
    role: "professional",
    primaryGoal: "Job",
    selectedSkillSlug: "javascript",
    customSkill: "",
    selfLevel: "Intermediate",
  });

  const totalSteps = 4;

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("skillgap_user");
        if (stored) {
          const u = JSON.parse(stored);
          if (u.onboardingDone) {
            router.replace("/dashboard");
          }
        }
      } catch {}
    }
  }, [router]);

  const canProceed = () => {
    switch (step) {
      case 1: return data.role !== "";
      case 2: return data.primaryGoal !== "";
      case 3: return data.selectedSkillSlug !== null || data.customSkill.trim().length > 2;
      case 4: return data.selfLevel !== "";
      default: return false;
    }
  };

  const handleNext = () => {
    if (step < totalSteps) setStep(step + 1);
    else handleLaunch();
  };

  const handleLaunch = async () => {
    setIsLaunching(true);
    await new Promise((res) => setTimeout(res, 1800));

    // Save onboarding preferences to localStorage for dashboard personalisation
    if (typeof window !== "undefined") {
      const existing = JSON.parse(localStorage.getItem("skillgap_user") || "{}");
      const updatedUser = {
        ...existing,
        role: data.role,
        primaryGoal: data.primaryGoal,
        selectedSkill: data.selectedSkillSlug ?? data.customSkill,
        selfLevel: data.selfLevel,
        onboardingDone: true,
      };

      localStorage.setItem("skillgap_user", JSON.stringify(updatedUser));

      // Also persist to accounts registry so returning sign-ins remember onboardingDone
      if (updatedUser.email) {
        try {
          const accounts = JSON.parse(localStorage.getItem("skillgap_accounts") || "{}");
          const emailKey = updatedUser.email.trim().toLowerCase();
          accounts[emailKey] = {
            ...(accounts[emailKey] || {}),
            ...updatedUser,
            onboardingDone: true,
          };
          localStorage.setItem("skillgap_accounts", JSON.stringify(accounts));
        } catch {}
      }

      // Save onboarding submission to Supabase backend & update profile
      try {
        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        const { data: authData } = await supabase.auth.getUser();
        const userId = authData?.user?.id || (updatedUser as any).id || null;

        await supabase.from("onboarding_submissions").insert({
          user_id: userId,
          full_name: updatedUser.name || "",
          email: updatedUser.email || "",
          role: data.role,
          primary_goal: data.primaryGoal,
          selected_skill_slug: data.selectedSkillSlug || "",
          custom_skill: data.customSkill || "",
        });

        if (userId) {
          await supabase.from("profiles").upsert({
            id: userId,
            full_name: updatedUser.name || "",
            email: updatedUser.email || "",
            headline: data.role || "Developer",
            updated_at: new Date().toISOString(),
          }, { onConflict: "id" });
        }
      } catch (sbErr) {
        console.warn("Supabase onboarding submission note:", sbErr);
      }
    }

    // Redirect to dashboard
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-16 flex flex-col items-center justify-center px-4 sm:px-6">
      <div className="w-full max-w-2xl mx-auto">
        {isLaunching ? (
          <LaunchScreen data={data} />
        ) : (
          <div className="space-y-6">
            <ProgressBar step={step} total={totalSteps} />

            <div className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 sm:p-8 shadow-lift-4 space-y-6">
              {/* Step 1: Role */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                      What describes you best?
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                      This calibrates how your assessment results and study blueprints are framed.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ROLES.map((role) => {
                      const Icon = role.icon;
                      const selected = data.role === role.id;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => setData({ ...data, role: role.id })}
                          className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-all ${
                            selected
                              ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-stone-900 dark:text-white ring-1 ring-indigo-600"
                              : "border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700"
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${selected ? "bg-indigo-600 text-white" : "bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300"}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-xs sm:text-sm text-stone-900 dark:text-white">
                              {role.label}
                            </p>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">{role.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Goal */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                      What is your primary goal?
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                      Your goal shapes which competencies matter most in your diagnostic assessment.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {GOALS.map((goal) => {
                      const selected = data.primaryGoal === goal.id;
                      return (
                        <button
                          key={goal.id}
                          type="button"
                          onClick={() => setData({ ...data, primaryGoal: goal.id })}
                          className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
                            selected
                              ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-stone-900 dark:text-white ring-1 ring-indigo-600"
                              : "border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700"
                          }`}
                        >
                          <span className="text-xl">{goal.icon}</span>
                          <span className="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                            {goal.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3: Skill selection */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                      What skill do you want to assess?
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                      Choose a benchmark framework below or type any custom niche competency.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {FEATURED_SKILLS.map((skill) => {
                      const Icon = skill.icon;
                      const selected = data.selectedSkillSlug === skill.slug;
                      return (
                        <button
                          key={skill.slug}
                          type="button"
                          onClick={() => setData({ ...data, selectedSkillSlug: skill.slug, customSkill: "" })}
                          className={`flex flex-col items-center gap-2 p-4 rounded-2xl border text-center transition-all ${
                            selected
                              ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-600"
                              : "border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700"
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${selected ? "bg-indigo-600 text-white" : "bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300"}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-xs text-stone-900 dark:text-white">
                              {skill.name}
                            </p>
                            <p className="text-[10px] text-stone-400">{skill.cat}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative pt-2">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex-1 h-px bg-stone-200 dark:bg-stone-800" />
                      <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">or name any custom skill</span>
                      <div className="flex-1 h-px bg-stone-200 dark:bg-stone-800" />
                    </div>
                    <input
                      type="text"
                      placeholder='e.g. "Kubernetes", "GraphQL", "DCF Valuation"'
                      value={data.customSkill}
                      onChange={(e) => setData({ ...data, customSkill: e.target.value, selectedSkillSlug: null })}
                      className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/60 dark:bg-stone-800/60 text-stone-900 dark:text-white placeholder-stone-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              {/* Step 4: Self-level */}
              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                      How would you rate your experience?
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                      Used only as an initial seed — the diagnostic engine adapts dynamically to your demonstrated answers.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {LEVELS.map((level) => {
                      const selected = data.selfLevel === level.id;
                      return (
                        <button
                          key={level.id}
                          type="button"
                          onClick={() => setData({ ...data, selfLevel: level.id })}
                          className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all ${
                            selected
                              ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-600"
                              : "border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700"
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                            selected ? "border-indigo-600 bg-indigo-600" : "border-stone-300 dark:border-stone-600"
                          }`}>
                            {selected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                          <div>
                            <p className="font-bold text-xs sm:text-sm text-stone-900 dark:text-white">
                              {level.label}
                            </p>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">{level.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Navigation buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-stone-100 dark:border-stone-800">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                ) : (
                  <div />
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20"
                >
                  {step === totalSteps ? (
                    <>
                      <span>Launch Assessment</span>
                      <Sparkles className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LaunchScreen({ data }: { data: OnboardingData }) {
  const skillDisplay = data.selectedSkillSlug
    ? FEATURED_SKILLS.find((s) => s.slug === data.selectedSkillSlug)?.name ?? data.selectedSkillSlug
    : data.customSkill;

  const steps = [
    "Building your competency framework…",
    "Generating calibrated diagnostic questions…",
    "Running two-pass verification…",
    "Personalizing for your target goal…",
  ];

  const [currentStep, setCurrentStep] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((s) => Math.min(s + 1, steps.length - 1));
    }, 450);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-8 sm:p-12 text-center space-y-6 shadow-lift-4">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-xs">
        <Sparkles className="w-8 h-8 animate-pulse" />
      </div>
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
          Preparing your diagnostic assessment…
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
          Calibrating custom <strong className="text-stone-900 dark:text-white">{skillDisplay}</strong> diagnostic for {data.primaryGoal}
        </p>
      </div>
      <div className="space-y-2.5 text-left max-w-sm mx-auto pt-2">
        {steps.map((s, i) => (
          <div key={i} className={`flex items-center gap-3 text-xs sm:text-sm transition-all ${i <= currentStep ? "opacity-100" : "opacity-30"}`}>
            {i < currentStep ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : i === currentStep ? (
              <Loader2 className="w-4 h-4 text-indigo-600 animate-spin shrink-0" />
            ) : (
              <div className="w-4 h-4 rounded-full border border-stone-300 dark:border-stone-700 shrink-0" />
            )}
            <span className={i <= currentStep ? "text-stone-800 dark:text-stone-200 font-medium" : "text-stone-400"}>
              {s}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
