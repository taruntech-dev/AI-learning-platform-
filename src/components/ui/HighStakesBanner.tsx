import React from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface HighStakesBannerProps {
  className?: string;
  skillName?: string;
}

export function HighStakesBanner({ className, skillName }: HighStakesBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 p-4 text-amber-900 dark:text-amber-200 shadow-xs flex items-start gap-3.5",
        className
      )}
    >
      <div className="p-1 rounded-md bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">
        <ShieldAlert className="w-5 h-5" aria-hidden="true" />
      </div>
      <div className="text-sm space-y-1">
        <p className="font-semibold text-amber-950 dark:text-amber-100 flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          High-Stakes Domain Notice
          {skillName && <span className="font-normal opacity-90">({skillName})</span>}
        </p>
        <p className="text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">
          This is educational guidance, not professional advice. Skill evaluations and learning guides in medical,
          legal, financial, architectural, or safety-critical fields are algorithmic estimates designed for study support only.
          Do not rely on this platform for clinical diagnoses, legal representation, or financial investment decisions.
        </p>
      </div>
    </div>
  );
}
