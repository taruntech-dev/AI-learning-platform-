import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type CompetencyLevel = "Strong" | "Developing" | "Needs Improvement" | "Critical";

export function getCompetencyLevel(score: number): CompetencyLevel {
  if (score >= 80) return "Strong";
  if (score >= 60) return "Developing";
  if (score >= 40) return "Needs Improvement";
  return "Critical";
}

export function getCompetencyColors(level: CompetencyLevel) {
  switch (level) {
    case "Strong":
      return {
        badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
        bar: "bg-emerald-500",
        text: "text-emerald-600 dark:text-emerald-400",
        border: "border-emerald-500",
        dot: "bg-emerald-500",
        bgLight: "bg-emerald-50 dark:bg-emerald-950/30",
      };
    case "Developing":
      return {
        badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
        bar: "bg-amber-500",
        text: "text-amber-600 dark:text-amber-400",
        border: "border-amber-500",
        dot: "bg-amber-500",
        bgLight: "bg-amber-50 dark:bg-amber-950/30",
      };
    case "Needs Improvement":
      return {
        badge: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30",
        bar: "bg-orange-500",
        text: "text-orange-600 dark:text-orange-400",
        border: "border-orange-500",
        dot: "bg-orange-500",
        bgLight: "bg-orange-50 dark:bg-orange-950/30",
      };
    case "Critical":
    default:
      return {
        badge: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30",
        bar: "bg-rose-500",
        text: "text-rose-600 dark:text-rose-400",
        border: "border-rose-500",
        dot: "bg-rose-500",
        bgLight: "bg-rose-50 dark:bg-rose-950/30",
      };
  }
}
