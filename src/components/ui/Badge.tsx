import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "primary" | "secondary" | "outline" | "strong" | "developing" | "needs-improvement" | "critical" | "warning";
}

export function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  const variantStyles = {
    default: "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700",
    primary: "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60",
    secondary: "bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border-transparent",
    outline: "bg-transparent text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700",
    strong: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    developing: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
    "needs-improvement": "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30",
    critical: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30",
    warning: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
