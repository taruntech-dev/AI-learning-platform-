"use client";

import React from "react";
import Link from "next/link";
import {
  Compass,
  ArrowLeft,
  LayoutDashboard,
  Sparkles,
  BookOpen,
  Code2,
  LogIn,
} from "lucide-react";

export default function NotFound() {
  // Always route to /login — the login page will auto-redirect to /dashboard
  // if a valid session exists. This guarantees authentication before access.
  const dashboardHref = "/login";

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 py-24 sm:py-32">
      <div className="max-w-2xl w-full text-center space-y-8 animate-fade-up">

        {/* 404 Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-500/30 text-[#f97316] text-xs font-bold shadow-xs">
          <Compass className="w-4 h-4 text-[#f97316] animate-spin-slow" />
          <span>Error 404 · Navigation Out of Bounds</span>
        </div>

        {/* Big 404 & Typography */}
        <div className="space-y-3">
          <h1 className="text-7xl sm:text-9xl font-black tracking-tight text-stone-900 dark:text-white font-display select-none">
            4<span className="text-gradient-brand">0</span>4
          </h1>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Competency Pathway Not Found
          </h2>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 max-w-lg mx-auto leading-relaxed">
            The page or assessment path you requested does not exist, has been recalibrated, or is temporarily off the grid.
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-sm font-bold shadow-md shadow-orange-500/20 hover:from-[#ea580c] hover:to-[#f97316] hover:-translate-y-0.5 transition-all"
          >
            <ArrowLeft size={16} />
            <span>Return to Home</span>
          </Link>

          <Link
            href={dashboardHref}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 text-sm font-bold hover:border-orange-300 dark:hover:border-orange-500/50 hover:text-[#f97316] dark:hover:text-[#f97316] hover:-translate-y-0.5 transition-all shadow-xs"
          >
            <LogIn size={16} />
            <span>Go to Dashboard</span>
          </Link>
        </div>

        {/* Quick Help Links */}
        <div className="pt-8 border-t border-stone-200/80 dark:border-stone-800">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-4">
            Popular Destinations
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <Link
              href="/skills"
              className="p-3.5 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white/70 dark:bg-stone-900/60 hover:border-orange-300 dark:hover:border-orange-500/40 transition-all group"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-white group-hover:text-[#f97316]">
                <Code2 size={14} className="text-[#f97316]" />
                <span>Skill Catalog</span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">Explore 23+ calibrated frameworks</p>
            </Link>

            <Link
              href="/how-it-works"
              className="p-3.5 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white/70 dark:bg-stone-900/60 hover:border-orange-300 dark:hover:border-orange-500/40 transition-all group"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-white group-hover:text-[#f97316]">
                <BookOpen size={14} className="text-[#f97316]" />
                <span>How It Works</span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">10-step AI diagnostic pipeline</p>
            </Link>

            <Link
              href="/demo"
              className="p-3.5 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white/70 dark:bg-stone-900/60 hover:border-orange-300 dark:hover:border-orange-500/40 transition-all group"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-white group-hover:text-[#f97316]">
                <Sparkles size={14} className="text-[#f97316]" />
                <span>Interactive Demo</span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">Sample diagnostic radar test</p>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
