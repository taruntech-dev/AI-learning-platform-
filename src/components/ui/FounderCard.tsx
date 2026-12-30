import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Heart } from "lucide-react";

export function FounderCard() {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="relative overflow-hidden rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/80 dark:bg-stone-900/80 p-8 sm:p-12 shadow-lift-4 backdrop-blur-xl">
        {/* Ambient Backlight */}
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-orange-400/10 dark:bg-orange-500/15 blur-3xl pointer-events-none"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Founder's Vision & Quote */}
          <div className="lg:col-span-8 space-y-5">
            {/* Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 dark:border-orange-500/30 bg-orange-50/80 dark:bg-orange-950/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
              <span>From the Founder</span>
            </div>

            {/* Big Editorial Quote */}
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.2]">
              &ldquo;I believe technology should{" "}
              <span className="font-serif-display italic font-normal text-gradient-brand">
                empower,
              </span>{" "}
              not overwhelm.&rdquo;
            </h2>

            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed font-normal">
              I started my journey as a curious coder, and today I&apos;m building solutions that simplify workflows, inspire creativity, and help people turn ideas into reality.
            </p>

            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 leading-relaxed">
              Every project I create is driven by a passion for clean design, scalable systems, and meaningful impact. My goal is to bridge the gap between imagination and execution — making tools that feel intuitive and powerful.
            </p>

            {/* Direct Link */}
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 transition-colors group"
              >
                <span>Discover my journey & story</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Right: Founder Profile Box */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start p-6 rounded-2xl bg-stone-50/70 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 text-center lg:text-left space-y-4 shadow-xs">
            <div className="relative">
              <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-full overflow-hidden ring-4 ring-orange-500/20 shadow-lg shadow-orange-500/10 mx-auto lg:mx-0">
                <img
                  src="/tarun.png"
                  alt="Tarun"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  style={{ objectPosition: "center 5%" }}
                />
              </div>
              <span className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-stone-900 text-[9px] font-bold">
                ✓
              </span>
            </div>

            <div>
              <h3 className="font-bold text-base text-stone-900 dark:text-white">
                Tarun
              </h3>
              <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 mt-0.5">
                Full Stack Developer | AI & ML Enthusiast
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                Founder & Builder, SkillGap AI
              </p>
            </div>

            {/* Social Icons */}
            <div className="flex items-center justify-center lg:justify-start gap-2.5 pt-1">
              <a
                href="https://github.com/taruntech-dev"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub — taruntech-dev"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:border-orange-300 hover:text-orange-600 transition-colors shadow-xs"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>

              {/* LinkedIn SVG */}
              <a
                href="https://www.linkedin.com/in/bolla-tarun-kumar/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn — Bolla Tarun Kumar"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:border-orange-300 hover:text-orange-600 transition-colors shadow-xs"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>

              {/* Portfolio SVG */}
              <a
                href="https://bollatarun-portfolio.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Portfolio — bollatarun-portfolio.vercel.app"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:border-orange-300 hover:text-orange-600 transition-colors shadow-xs"
              >
                <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
