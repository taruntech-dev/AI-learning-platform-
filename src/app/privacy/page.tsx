import React from "react";
import { getLegalDocHtml } from "@/lib/legalReader";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Privacy Policy (DPDP Act) — SkillGap AI",
  description: "Privacy policy and data protection disclosures under India's Digital Personal Data Protection Act, 2023.",
};

export default async function PrivacyPage() {
  const { htmlContent, lastUpdated } = await getLegalDocHtml("privacy.md");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      {/* Lawyer Review Caution Alert */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Preliminary Template Notice — Pending Independent Lawyer Review</p>
          <p className="opacity-90 leading-relaxed">
            This document is a governance template configured for an India-based service aligning with the Digital Personal Data Protection Act, 2023 (DPDP Act). Placeholders must be reviewed and executed by formal legal counsel prior to enterprise deployment.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <Badge variant="primary">DPDP Act (India) Framework</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Privacy Policy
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
