import React from "react";
import { getLegalDocHtml } from "@/lib/legalReader";
import { AlertTriangle, Cookie } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Cookie Policy — SkillGap AI",
  description: "Minimalist cookie notice: essential cookies only, zero advertising trackers.",
};

export default async function CookiesPage() {
  const { htmlContent, lastUpdated } = await getLegalDocHtml("cookies.md");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      {/* Lawyer Review Caution Alert */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Preliminary Template Notice — Pending Independent Lawyer Review</p>
          <p className="opacity-90 leading-relaxed">
            This document outlines the cookie architecture for SkillGap AI. Essential session cookies only; no third-party tracking pixels or ad networks. Subject to final legal review.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <Badge variant="primary">Privacy-First Architecture</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Cookie Policy
          </h1>
        </div>
        <div className="text-right text-xs text-slate-500 font-mono">
          Last updated: <strong>{lastUpdated}</strong>
        </div>
      </div>

      {/* Rendered Markdown Legal Document Content */}
      <div
        className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed space-y-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-6 [&_h3]:text-base [&_h3]:font-bold [&_h3]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-500 [&_blockquote]:pl-4 [&_blockquote]:italic [&_hr]:my-6 [&_hr]:border-slate-200 dark:[&_hr]:border-slate-800"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    </div>
  );
}
