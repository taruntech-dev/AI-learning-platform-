"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Menu,
  X,
  ArrowRight,
  Sparkles,
  ChevronDown,
  Layers,
  Code2,
  Cpu,
  Database,
  BarChart3,
  ShieldCheck,
  Zap,
  BookOpen,
  Target
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const FRAMEWORK_SOLUTIONS = [
  {
    title: "Fullstack & Web Engineering",
    desc: "React 19, Next.js App Router, TypeScript, Performance",
    href: "/skills?category=Frontend%20Engineering",
    icon: Code2,
    badge: "Popular"
  },
  {
    title: "System Design & Cloud",
    desc: "Distributed consensus, caching, database sharding, microservices",
    href: "/skills?category=Systems%20%26%20Architecture",
    icon: Cpu,
  },
  {
    title: "AI Engineering & LLMs",
    desc: "Vector RAG, prompt injection security, agent tool sandboxing",
    href: "/skills?category=AI%20%26%20Machine%20Learning",
    icon: Sparkles,
    badge: "New"
  },
  {
    title: "Backend & Databases",
    desc: "PostgreSQL indexing, transaction isolation, concurrency",
    href: "/skills?category=Backend%20Engineering",
    icon: Database,
  },
  {
    title: "Product & Analytics",
    desc: "A/B test rigor, retention cohort metrics, financial models",
    href: "/skills?category=Product%20Management",
    icon: BarChart3,
  },
  {
    title: "Security & Zero-PII",
    desc: "DPDP Act compliance, cryptographic verification, OWASP",
    href: "/features",
    icon: ShieldCheck,
  }
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSolutionsOpen(false);
  }, [pathname]);

  // Hide the marketing navbar on app pages that have their own navigation
  const HIDDEN_ON = ["/dashboard", "/onboarding", "/assessment"];
  if (HIDDEN_ON.some((route) => pathname.startsWith(route))) {
    return null;
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
      <nav
        className={`mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border px-4 sm:px-5 transition-all duration-300 pointer-events-auto ${
          scrolled
            ? "border-stone-200/90 dark:border-stone-800/90 bg-white/90 dark:bg-stone-950/90 backdrop-blur-xl shadow-lift-3"
            : "border-stone-200/60 dark:border-stone-800/60 bg-white/75 dark:bg-stone-950/75 backdrop-blur-lg shadow-sm"
        }`}
      >
        {/* Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-[0_4px_14px_-4px_rgba(124,109,248,0.6)] group-hover:scale-105 transition-transform">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-base tracking-tight text-stone-900 dark:text-white">
              SkillGap<span className="text-indigo-600 dark:text-indigo-400 font-extrabold">AI</span>
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
              OS
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          {/* Solutions Dropdown */}
          <div
            className="relative py-2"
            onMouseEnter={() => setSolutionsOpen(true)}
            onMouseLeave={() => setSolutionsOpen(false)}
          >
            <button
              type="button"
              suppressHydrationWarning
              className="flex items-center gap-1 text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors"
            >
              <span>Frameworks</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${
                  solutionsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Mega Menu Dropdown */}
            <div
              className={`absolute top-full left-1/2 -translate-x-1/2 w-[38rem] pt-2 transition-all duration-200 ${
                solutionsOpen
                  ? "visible opacity-100 translate-y-0"
                  : "invisible opacity-0 translate-y-2 pointer-events-none"
              }`}
            >
              <div className="overflow-hidden rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/95 dark:bg-stone-900/95 p-3 shadow-lift-4 backdrop-blur-2xl">
                <div className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-between">
                  <span>Calibrated Diagnostic Frameworks</span>
                  <Link
                    href="/skills"
                    className="text-indigo-600 dark:text-indigo-400 lowercase text-xs font-semibold hover:underline"
                  >
                    view all 20+ →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {FRAMEWORK_SOLUTIONS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={idx}
                        href={item.href}
                        className="group/card relative flex items-start gap-3 rounded-2xl p-2.5 transition-colors duration-150 hover:bg-stone-50 dark:hover:bg-stone-800/60"
                      >
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-stone-200/80 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 shadow-xs group-hover/card:border-indigo-200 group-hover/card:bg-indigo-50 dark:group-hover/card:bg-indigo-950 group-hover/card:text-indigo-600">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-white">
                            <span>{item.title}</span>
                            {item.badge && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300/40">
                                {item.badge}
                              </span>
                            )}
                            <ArrowRight className="w-3 h-3 -translate-x-1 text-indigo-500 opacity-0 transition-all duration-150 group-hover/card:translate-x-0 group-hover/card:opacity-100 ml-auto" />
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400 line-clamp-1">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/how-it-works"
            className="text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors"
          >
            How It Works
          </Link>

          <Link
            href="/features"
            className="text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors"
          >
            Architecture
          </Link>

          <Link
            href="/demo"
            className="text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors flex items-center gap-1"
          >
            <span>Live Demo</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
              Free
            </span>
          </Link>

          <Link
            href="/about"
            className="text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors"
          >
            About
          </Link>
        </div>

        {/* Action CTAs */}
        <div className="hidden sm:flex items-center gap-3">
          <ThemeToggle />

          <Link
            href="/login"
            className="px-3 py-1.5 text-sm font-semibold text-stone-700 dark:text-stone-200 hover:text-stone-900 dark:hover:text-white transition-colors"
          >
            Sign In
          </Link>

          <Link
            href="/login"
            className="pill-shine relative inline-flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[0_8px_20px_-8px_rgba(124,109,248,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-8px_rgba(124,109,248,0.8)] px-4 py-2 text-xs font-bold gap-1.5"
          >
            <span>Start Free</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex sm:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            type="button"
            suppressHydrationWarning
            className="p-1.5 rounded-xl text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 mx-auto max-w-lg rounded-2xl border border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-stone-950/95 backdrop-blur-2xl p-4 shadow-lift-4 space-y-3 pointer-events-auto">
          <nav className="flex flex-col space-y-1">
            <Link
              href="/skills"
              className="px-3 py-2 rounded-xl text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900 flex items-center justify-between"
            >
              <span>Explore Frameworks</span>
              <span className="text-xs text-indigo-500 font-bold">20+</span>
            </Link>
            <Link
              href="/how-it-works"
              className="px-3 py-2 rounded-xl text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900"
            >
              How It Works
            </Link>
            <Link
              href="/demo"
              className="px-3 py-2 rounded-xl text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900 flex items-center justify-between"
            >
              <span>Live 5-Question Demo</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">Free</span>
            </Link>
            <Link
              href="/features"
              className="px-3 py-2 rounded-xl text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900"
            >
              Architecture & Security
            </Link>
            <Link
              href="/about"
              className="px-3 py-2 rounded-xl text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900"
            >
              About
            </Link>
          </nav>

          <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex gap-2">
            <Link
              href="/login"
              className="flex-1 text-center py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-bold text-stone-800 dark:text-stone-200"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="flex-1 text-center py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-bold shadow-sm"
            >
              Start Free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
