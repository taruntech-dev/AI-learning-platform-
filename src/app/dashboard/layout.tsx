"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, BookOpen, BrainCircuit, Lightbulb,
  Zap, ClipboardList, BarChart3, Bookmark, UserCircle,
  LogOut, ChevronLeft, ChevronRight, Menu, X, Compass,
  Bell, Search, Settings, Moon, Sun
} from "lucide-react";
import { useTheme } from "@/lib/themeContext";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/learning", label: "My Learning", icon: BookOpen },
  { href: "/dashboard/analysis", label: "Competency Gap Analysis", icon: BrainCircuit },
  { href: "/dashboard/recommendations", label: "Learning Recommendations", icon: Lightbulb },
  { href: "/dashboard/quiz", label: "Quiz Generator", icon: Zap },
  { href: "/dashboard/my-quizzes", label: "My Quizzes & Results", icon: ClipboardList },
  { href: "/dashboard/progress", label: "Progress & Analytics", icon: BarChart3 },
  { href: "/dashboard/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/dashboard/profile", label: "Profile & Settings", icon: UserCircle },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showLogoutConfirm) {
        setShowLogoutConfirm(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showLogoutConfirm]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("skillgap_user");
      if (!stored) {
        router.replace("/login");
        return;
      }
      const parsed = JSON.parse(stored);
      if (!parsed || !parsed.email) {
        localStorage.removeItem("skillgap_user");
        router.replace("/login");
        return;
      }
      setUser(parsed);
      setAuthChecked(true);
    } catch {
      localStorage.removeItem("skillgap_user");
      router.replace("/login");
    }
  }, [router]);

  const handleLogoutClick = () => {
    setMobileOpen(false);
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    if (user && user.email) {
      try {
        const accounts = JSON.parse(localStorage.getItem("skillgap_accounts") || "{}");
        const emailKey = user.email.trim().toLowerCase();
        accounts[emailKey] = {
          ...(accounts[emailKey] || {}),
          ...user,
          onboardingDone: true,
        };
        localStorage.setItem("skillgap_accounts", JSON.stringify(accounts));
      } catch {}
    }
    localStorage.removeItem("skillgap_user");
    router.push("/login");
  };

  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  const activeLabel = NAV_ITEMS.find(n => n.href === pathname)?.label || "Dashboard";

  if (!authChecked || !user) return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#07090e]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#f97316] to-[#fb923c] animate-pulse shadow-md" />
        <p className="text-sm text-slate-500 dark:text-slate-400">Verifying session…</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f8fafc] dark:bg-[#07090e] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">

      {/* ── Mobile Overlay ─────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── SIDEBAR ────────────────────────────────────────────────── */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full flex flex-col
          bg-white dark:bg-[#0d111a] border-r border-slate-200/80 dark:border-slate-800/80
          shadow-sm transition-all duration-300 ease-in-out
          ${collapsed ? "w-[72px]" : "w-64"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className={`flex items-center h-16 px-4 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0 ${collapsed ? "justify-center" : "gap-3"}`}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#f97316] to-[#fb923c] flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <Compass className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                SkillGap<span className="text-[#f97316]">AI</span>
              </span>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Dashboard</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? label : undefined}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group
                  ${isActive
                    ? "bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white shadow-md shadow-orange-500/20 font-semibold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-orange-50 dark:hover:bg-slate-800/60 hover:text-[#f97316] dark:hover:text-[#f97316]"
                  }
                  ${collapsed ? "justify-center" : ""}
                `}
              >
                <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-[#f97316]"}`} size={18} />
                {!collapsed && <span className="truncate">{label}</span>}
                {!collapsed && isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/90" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: user + logout */}
        <div className="border-t border-slate-200/80 dark:border-slate-800/80 p-3 space-y-2 shrink-0">
          {!collapsed && (
            <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl bg-orange-50/70 dark:bg-slate-800/50 border border-orange-100 dark:border-slate-700/60">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#f97316] to-[#fb923c] flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.role}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogoutClick}
            title="Logout"
            className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ${collapsed ? "justify-center" : ""}`}
          >
            <LogOut size={16} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-white dark:bg-[#0d111a] border border-slate-200 dark:border-slate-800 items-center justify-center shadow-md text-slate-500 dark:text-slate-400 hover:text-[#f97316] dark:hover:text-[#f97316] transition-colors z-10"
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </aside>

      {/* ── MAIN CONTENT ───────────────────────────────────────────── */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${collapsed ? "lg:ml-[72px]" : "lg:ml-64"}`}>

        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 flex items-center justify-between px-4 sm:px-6 bg-white/95 dark:bg-[#0d111a]/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-orange-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white">{activeLabel}</h1>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block">SkillGap AI · Personal Competency OS</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-orange-50 dark:hover:bg-slate-800 hover:text-[#f97316] dark:hover:text-[#f97316] transition-colors cursor-pointer"
              aria-label="Toggle theme mode"
              title={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {resolvedTheme === "dark" ? (
                <Sun size={17} className="text-amber-400 transition-transform hover:rotate-45" />
              ) : (
                <Moon size={17} className="transition-transform hover:-rotate-12" />
              )}
            </button>

            {/* Notification bell */}
            <button className="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-orange-50 dark:hover:bg-slate-800 hover:text-[#f97316] dark:hover:text-[#f97316] transition-colors">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#f97316]" />
            </button>

            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#f97316] to-[#fb923c] flex items-center justify-center text-white text-xs font-bold cursor-pointer shadow-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 bg-[#f8fafc] dark:bg-[#07090e] transition-colors duration-200">
          {children}
        </main>
      </div>

      {/* ── LOGOUT CONFIRMATION MODAL ────────────────────────────── */}
      {showLogoutConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-[#0f1422] p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-center animate-in zoom-in-95 duration-150"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>

            {/* Logout icon badge */}
            <div className="mx-auto mb-4 w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-100 dark:border-rose-900/50 shadow-sm">
              <LogOut size={22} className="ml-0.5" />
            </div>

            <h3
              id="logout-confirm-title"
              className="text-base font-bold text-slate-900 dark:text-white mb-1.5"
            >
              Log out of SkillGap AI?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              Are you sure you want to log out? Your competencies, quiz records, and learning path progress are safely stored.
            </p>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-md shadow-rose-500/25 transition-all flex items-center justify-center gap-1.5"
              >
                <LogOut size={14} />
                <span>Yes, Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
