"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, ShieldCheck, Mail, AlertTriangle, ArrowUpRight, Heart } from "lucide-react";

export function Footer() {
  const pathname = usePathname();
  const currentYear = 2026;

  // Hide footer on app pages that have their own layout
  const HIDDEN_ON = ["/dashboard", "/onboarding", "/assessment"];
  if (HIDDEN_ON.some((route) => pathname.startsWith(route))) {
    return null;
  }

  return (
    <footer className="border-t border-stone-200 dark:border-stone-800/80 bg-white/60 dark:bg-stone-950 text-stone-600 dark:text-stone-400 text-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand & Mission column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-amber-500 text-white flex items-center justify-center shadow-xs">
                <Compass className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-base tracking-tight text-stone-900 dark:text-white">
                SkillGap <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">AI</span>
              </span>
            </Link>

            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed max-w-sm">
              The Personal Competency Operating System. We measure demonstrable ability, locate knowledge blind spots, and synthesize targeted guidance on what to learn next.
            </p>

            <div className="flex items-center gap-2 text-[11px] text-stone-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Zero PII sent to AI APIs • 18+ Adults Only • DPDP Act (India) Framework</span>
            </div>
          </div>

          {/* Product links */}
          <div className="space-y-3">
            <p className="font-bold text-stone-900 dark:text-stone-200 text-xs tracking-wider uppercase">
              Product Flow
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/how-it-works" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                  10-Step Architecture
                </Link>
              </li>
              <li>
                <Link href="/skills" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                  Skills & Competencies Catalog
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                  Diagnostic Engine Features
                </Link>
              </li>
              <li>
                <Link href="/demo" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors flex items-center gap-1">
                  <span>Free Interactive Demo</span>
                  <span className="px-1.5 py-0.2 bg-emerald-500/10 text-emerald-600 text-[10px] rounded font-bold">Try</span>
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                  About & Founder Story
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal and Compliance */}
          <div className="space-y-3">
            <p className="font-bold text-stone-900 dark:text-stone-200 text-xs tracking-wider uppercase">
              Legal & Compliance
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/privacy" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors flex items-center gap-1">
                  <span>Privacy Policy</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">(DPDP)</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>

            {/* Contact and Grievance */}
            <div className="space-y-3">
              <p className="font-bold text-stone-900 dark:text-stone-200 text-xs tracking-wider uppercase">
                Support & Grievance
              </p>
              <div className="space-y-2 text-xs">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 font-semibold transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-orange-500" />
                  <span>Send an Inquiry</span>
                </Link>
                <p className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                  <Mail className="w-3.5 h-3.5 text-orange-500" />
                  <span>support@skillgap.ai</span>
                </p>
                <p className="text-[11px] leading-relaxed text-stone-500">
                  Data Grievance Officer:
                  <br />
                  Tarun, Grievance Officer & Founder
                  <br />
                  India
                </p>
              </div>
            </div>
        </div>

        {/* Bottom Signature Bar */}
        <div className="pt-8 border-t border-stone-200/80 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-500">
          <p>© {currentYear} SkillGap AI. All rights reserved.</p>

          <p className="flex items-center gap-1 font-medium text-stone-700 dark:text-stone-300">
            <span>Built with</span>
            <Heart className="w-3.5 h-3.5 text-orange-500 fill-orange-500 inline" />
            <span>by <strong className="text-stone-900 dark:text-white">Tarun</strong> for developers & learners everywhere</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
