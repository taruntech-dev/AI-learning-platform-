import React from "react";
import { DemoAssessment } from "@/components/demo/DemoAssessment";
import { Badge } from "@/components/ui/Badge";
import { Sparkles, ShieldCheck } from "lucide-react";

export default function DemoPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <Badge variant="primary">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 mr-1" />
          No Account Required • Instant Demo
        </Badge>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Try a Mini Competency Assessment
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Select one of the 3 sample skills below and answer 5 real diagnostic questions.
          Experience how our platform measures true demonstrative capability instead of trivial trivia.
        </p>

        <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            Zero login or tracking
          </span>
          <span>•</span>
          <span>Deterministic seed evaluation</span>
          <span>•</span>
          <span>Instant explanation reveal</span>
        </div>
      </div>

      {/* Interactive Demo Assessment Container */}
      <DemoAssessment />
    </div>
  );
}
