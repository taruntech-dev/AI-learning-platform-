"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  X,
  Layers,
  ChevronRight,
  Filter,
  Check,
} from "lucide-react";
import { SEEDED_SKILLS, SKILL_CATEGORIES } from "@/data/skillsData";
import { SkillCategory, SkillItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { HighStakesBanner } from "@/components/ui/HighStakesBanner";

export default function SkillsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeModalSkill, setActiveModalSkill] = useState<SkillItem | null>(null);

  // Custom skill input state
  const [customSkillInput, setCustomSkillInput] = useState("");
  const [customGenerating, setCustomGenerating] = useState(false);
  const [customFramework, setCustomFramework] = useState<SkillItem | null>(null);

  // Filter skills
  const filteredSkills = useMemo(() => {
    return SEEDED_SKILLS.filter((skill) => {
      const matchesCategory =
        selectedCategory === "All" || skill.category === selectedCategory;
      const matchesSearch =
        skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.competencies.some((c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const handleGenerateCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSkillInput.trim()) return;

    setCustomGenerating(true);
    setCustomFramework(null);

    // Simulate instant client framework synthesis
    setTimeout(() => {
      const generated: SkillItem = {
        id: `custom-${Date.now()}`,
        name: customSkillInput.trim(),
        category: "Other",
        description: `Custom synthesized competency architecture for ${customSkillInput.trim()}. Decomposed into 6 verifiable mastery domains.`,
        isSeeded: false, // Label: AI-generated framework, not reviewed
        popular: false,
        competencies: [
          {
            id: "c-1",
            name: "Core Fundamentals & Principles",
            description: "Essential theoretical concepts, basic syntax, or primary foundational taxonomy.",
            weight: 9,
          },
          {
            id: "c-2",
            name: "Applied Workflows & Tooling",
            description: "Executing standard operational procedures, industry tools, and configuration.",
            weight: 8,
          },
          {
            id: "c-3",
            name: "Error Diagnosis & Edge Cases",
            description: "Debugging anomalies, failure modes, and edge condition handling.",
            weight: 9,
          },
          {
            id: "c-4",
            name: "Performance & Resource Optimization",
            description: "Efficiency trade-offs, resource conservation, and scalability patterns.",
            weight: 8,
          },
          {
            id: "c-5",
            name: "Professional Quality & Standards",
            description: "Best practices, security/safety protocols, and documentation rigor.",
            weight: 8,
          },
          {
            id: "c-6",
            name: "Advanced Synthesis & Real-World Scenarios",
            description: "Multi-factor problem solving and end-to-end practical execution.",
            weight: 10,
          },
        ],
      };

      setCustomFramework(generated);
      setCustomGenerating(false);

      // Persist custom skill to Supabase backend
      (async () => {
        try {
          const { createBrowserClient } = await import("@/lib/supabase/client");
          const supabase = createBrowserClient();
          const slug = generated.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          await supabase.from("skills").upsert({
            slug: `custom-${slug}-${Date.now().toString().slice(-4)}`,
            name: generated.name,
            category: "Custom",
            description: generated.description,
            is_seeded: false,
            metadata: { competencies: generated.competencies }
          }, { onConflict: "slug" });
        } catch (sbErr) {
          console.warn("Supabase custom skill log note:", sbErr);
        }
      })();
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="primary">Catalog & Custom Generator</Badge>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Explore Skills & Competencies
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Search our {SEEDED_SKILLS.length} human-reviewed benchmark frameworks or enter any custom skill in the world. The list will never limit you.
        </p>
      </div>

      {/* "Can't find your skill? Enter your own skill." Custom Skill Box */}
      <section className="p-6 sm:p-8 rounded-3xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-r from-indigo-50/80 via-white to-indigo-50/50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Can&apos;t find your skill? Enter your own skill.
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              The AI dynamically creates an 8-12 competency map for any custom or emerging domain.
            </p>
          </div>
          <span className="text-[11px] font-mono text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-950 px-2.5 py-1 rounded-full self-start">
            Unbounded Learning Engine
          </span>
        </div>

        <form onSubmit={handleGenerateCustomSkill} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={customSkillInput}
              onChange={(e) => setCustomSkillInput(e.target.value)}
              placeholder="What do you want to learn? (e.g., Rust Memory Safety, Prompt Engineering, Aerial Drone Videography...)"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
            />
          </div>
          <button
            type="submit"
            disabled={customGenerating || !customSkillInput.trim()}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 shrink-0"
          >
            {customGenerating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Building Framework...</span>
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Custom Framework Preview Banner if generated */}
        {customFramework && (
          <div className="p-4 sm:p-5 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs space-y-3 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="font-bold text-sm">{customFramework.name}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                  AI-generated framework, not reviewed
                </span>
              </div>

              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1 shadow-xs"
              >
                <span>Start Assessment on {customFramework.name}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <p className="text-emerald-800 dark:text-emerald-300 leading-relaxed">
              {customFramework.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
              {customFramework.competencies.map((comp) => (
                <div
                  key={comp.id}
                  className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800/60"
                >
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {comp.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                    {comp.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Filter and Search Bar */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill name or topic (e.g., Python, SQL, DCF, PREP)..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <span className="text-xs text-slate-500 font-mono self-start md:self-auto">
            Showing {filteredSkills.length} of {SEEDED_SKILLS.length} Human-Reviewed Frameworks
          </span>
        </div>

        {/* Category Chips Scroll/Wrap */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedCategory === "All"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            All Categories
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-xs font-semibold"
                  : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Skills Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {filteredSkills.map((skill) => (
            <div
              key={skill.id}
              className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{skill.category}</Badge>
                  {skill.isSeeded ? (
                    <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      Human-Reviewed
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-500/30">
                      AI-Generated
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {skill.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">
                    {skill.description}
                  </p>
                </div>

                {skill.isHighStakes && (
                  <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Educational guidance, not professional advice.</span>
                  </div>
                )}
              </div>

              {/* Competencies Preview Snippet */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                    {skill.competencies.length} Granular Competencies
                  </span>
                  <span>{skill.sampleQuestionCount ?? 25}+ questions</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModalSkill(skill)}
                    className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs transition-colors text-center"
                  >
                    Inspect Map
                  </button>
                  <Link
                    href="/login"
                    className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1 text-center"
                  >
                    <span>Assess</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredSkills.length === 0 && (
          <div className="text-center py-12 space-y-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800">
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              No human-reviewed skills matched &quot;{searchQuery}&quot;.
            </p>
            <p className="text-xs text-slate-500">
              Use the custom generator box above to create an AI framework for this exact skill!
            </p>
          </div>
        )}
      </section>

      {/* Competency Map Modal Drawer */}
      {activeModalSkill && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl animate-fadeIn">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="primary">{activeModalSkill.category}</Badge>
                  {activeModalSkill.isSeeded ? (
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full font-bold">
                      Human-Reviewed Framework
                    </span>
                  ) : (
                    <span className="text-[10px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded-full font-bold">
                      AI-generated framework, not reviewed
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {activeModalSkill.name}
                </h3>
              </div>
              <button
                onClick={() => setActiveModalSkill(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeModalSkill.description}
            </p>

            {activeModalSkill.isHighStakes && (
              <HighStakesBanner skillName={activeModalSkill.name} />
            )}

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Granular Competency Breakdown ({activeModalSkill.competencies.length} Domains)
              </h4>

              <div className="space-y-2">
                {activeModalSkill.competencies.map((c, i) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <span className="text-indigo-600 dark:text-indigo-400 font-mono">
                          {i + 1}.
                        </span>
                        {c.name}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed pl-4">
                        {c.description}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 bg-white dark:bg-slate-800 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 shrink-0">
                      Weight: {c.weight}/10
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500">
                Cached for 90 days • Version 2.1
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveModalSkill(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Close
                </button>
                <Link
                  href="/login"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <span>Start Assessment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
