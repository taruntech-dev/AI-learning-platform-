"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bookmark,
  ExternalLink,
  Trash2,
  Plus,
  Search,
  Filter,
  FileText,
  Video,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  X,
  Sparkles
} from "lucide-react";
import { SAMPLE_BOOKMARKS, BookmarkItem } from "@/lib/dashboardData";

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [readItems, setReadItems] = useState<Record<string, boolean>>({});
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newCategory, setNewCategory] = useState("Frontend");
  const [newType, setNewType] = useState<BookmarkItem["type"]>("article");

  useEffect(() => {
    (async () => {
      try {
        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        const { data: authData } = await supabase.auth.getUser();
        const localUser = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("skillgap_user") || "{}") : null;
        const userId = authData?.user?.id || localUser?.id;
        const userEmail = authData?.user?.email || localUser?.email;

        let query = supabase.from("bookmarks").select("*").order("created_at", { ascending: false });
        if (userId) {
          query = query.or(`user_id.eq.${userId},user_email.eq.${userEmail || ""}`);
        } else if (userEmail) {
          query = query.eq("user_email", userEmail);
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          const mapped: BookmarkItem[] = data.map((d: any) => ({
            id: d.id,
            title: d.title,
            url: d.url,
            category: d.skill_tag || "General",
            savedAt: new Date(d.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
            type: (d.format_type as BookmarkItem["type"]) || "article",
          }));
          setBookmarks(mapped);
          localStorage.setItem("skillgap_bookmarks", JSON.stringify(mapped));
        } else {
          // If no records in Supabase, load user's local bookmarks if any (no dummy data forced)
          const stored = localStorage.getItem("skillgap_bookmarks");
          if (stored) {
            try {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed) && parsed !== SAMPLE_BOOKMARKS) {
                setBookmarks(parsed);
              } else {
                setBookmarks([]);
              }
            } catch {
              setBookmarks([]);
            }
          } else {
            setBookmarks([]);
          }
        }
      } catch {
        setBookmarks([]);
      }

      const storedRead = localStorage.getItem("skillgap_bookmarks_read");
      if (storedRead) {
        try {
          setReadItems(JSON.parse(storedRead));
        } catch {}
      }
    })();
  }, []);

  const saveBookmarks = (items: BookmarkItem[]) => {
    setBookmarks(items);
    localStorage.setItem("skillgap_bookmarks", JSON.stringify(items));
  };

  const handleDelete = (id: string) => {
    const updated = bookmarks.filter((b) => b.id !== id);
    saveBookmarks(updated);

    // Delete from Supabase
    (async () => {
      try {
        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        await supabase.from("bookmarks").delete().eq("id", id);
      } catch {}
    })();
  };

  const toggleRead = (id: string) => {
    const next = { ...readItems, [id]: !readItems[id] };
    setReadItems(next);
    localStorage.setItem("skillgap_bookmarks_read", JSON.stringify(next));
  };

  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;

    const newBookmarkId = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
    const newBookmark: BookmarkItem = {
      id: newBookmarkId,
      title: newTitle.trim(),
      url: newUrl.startsWith("http") ? newUrl : `https://${newUrl}`,
      category: newCategory,
      savedAt: "Just now",
      type: newType,
    };

    const updated = [newBookmark, ...bookmarks];
    saveBookmarks(updated);
    setNewTitle("");
    setNewUrl("");
    setIsAddModalOpen(false);

    // Persist bookmark to Supabase backend
    (async () => {
      try {
        const { createBrowserClient } = await import("@/lib/supabase/client");
        const supabase = createBrowserClient();
        const { data: authData } = await supabase.auth.getUser();
        const userStr = typeof window !== "undefined" ? localStorage.getItem("skillgap_user") : null;
        const userObj = userStr ? JSON.parse(userStr) : null;
        const userId = authData?.user?.id || userObj?.id || null;
        const userEmail = authData?.user?.email || userObj?.email || "anonymous";

        await supabase.from("bookmarks").insert({
          id: newBookmark.id.length > 30 ? newBookmark.id : undefined,
          user_id: userId,
          user_email: userEmail,
          title: newBookmark.title,
          url: newBookmark.url,
          description: "",
          skill_tag: newBookmark.category,
          format_type: newBookmark.type,
        });
      } catch (sbErr) {
        console.warn("Supabase bookmark note:", sbErr);
      }
    })();
  };

  const categories = ["All", ...Array.from(new Set(bookmarks.map((b) => b.category)))];

  const filtered = bookmarks.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "All" || b.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getTypeIcon = (type: BookmarkItem["type"]) => {
    switch (type) {
      case "video":
        return Video;
      case "course":
        return GraduationCap;
      case "documentation":
        return BookOpen;
      default:
        return FileText;
    }
  };

  const readCount = Object.values(readItems).filter(Boolean).length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-fade-up">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5e9d4] dark:bg-[#3d2510] border border-[#e8d5b7] dark:border-[#5b4632] text-[#c8792c] dark:text-[#f4d9a0] text-xs font-semibold mb-2">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved Resources</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-[#f4d9a0] tracking-tight">
            Bookmarks & Knowledge Base
          </h1>
          <p className="text-sm text-[#7a5c3a] dark:text-[#c4a47c] mt-1">
            Articles, documentation, and references saved from your learning journeys and AI gap recommendations.
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#c8792c] to-[#5b4632] text-[#fdf6ec] text-sm font-bold shadow-[0_4px_14px_-4px_rgba(200,121,44,0.6)] hover:shadow-[0_8px_20px_-4px_rgba(200,121,44,0.7)] hover:-translate-y-0.5 transition-all"
        >
          <Plus size={16} />
          <span>Add Bookmark</span>
        </button>
      </div>

      {/* ── Stats Row ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm">
          <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c]">Total Bookmarks</p>
          <p className="text-2xl font-extrabold text-stone-900 dark:text-[#f4d9a0] mt-1">{bookmarks.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm">
          <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c]">Completed / Read</p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{readCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm">
          <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c]">Pending Review</p>
          <p className="text-2xl font-extrabold text-[#c8792c] mt-1">{Math.max(0, bookmarks.length - readCount)}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm">
          <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c]">Categories</p>
          <p className="text-2xl font-extrabold text-[#c8792c] dark:text-[#f4d9a0] mt-1">
            {categories.filter((c) => c !== "All").length}
          </p>
        </div>
      </div>

      {/* ── Search and Filter Toolbar ────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[#fff8ef] dark:bg-[#261508] border border-[#e8d5b7] dark:border-[#3d2510] shadow-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c4a47c]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved resources by title, category, or url..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#fdf6ec] dark:bg-[#1a0f07] border border-[#e8d5b7] dark:border-[#3d2510] text-sm text-stone-900 dark:text-[#f4d9a0] placeholder:text-[#c4a47c] focus:outline-none focus:border-[#c8792c]"
          />
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? "bg-[#c8792c] text-[#fdf6ec]"
                  : "bg-[#f5e9d4] dark:bg-[#3d2510] text-[#7a5c3a] dark:text-[#c4a47c] hover:bg-[#ebd9bd] dark:hover:bg-[#4d3018]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Bookmarks Grid ───────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-[#fff8ef] dark:bg-[#261508] border border-dashed border-[#e8d5b7] dark:border-[#3d2510]">
          <Bookmark className="w-12 h-12 mx-auto text-[#c4a47c] dark:text-[#5b4632] mb-3" />
          <h3 className="text-base font-bold text-stone-900 dark:text-[#f4d9a0]">No bookmarks found</h3>
          <p className="text-xs text-[#7a5c3a] dark:text-[#c4a47c] mt-1 max-w-sm mx-auto">
            {searchQuery
              ? "No resources match your search criteria. Try a different query."
              : "Save documentation, articles, and cheat sheets while exploring lessons and gap analysis recommendations."}
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c8792c] to-[#5b4632] text-[#fdf6ec] text-xs font-bold hover:shadow-md transition-colors inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Add First Bookmark</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const Icon = getTypeIcon(item.type);
            const isRead = !!readItems[item.id];
            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl bg-[#fff8ef] dark:bg-[#261508] border transition-all hover:shadow-md flex flex-col justify-between ${
                  isRead
                    ? "border-emerald-200/60 dark:border-emerald-950/40 opacity-90"
                    : "border-[#e8d5b7] dark:border-[#3d2510]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#f5e9d4] dark:bg-[#3d2510] flex items-center justify-center text-[#c8792c]">
                        <Icon size={14} />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f5e9d4] dark:bg-[#3d2510] text-[#c8792c] dark:text-[#f4d9a0] border border-[#e8d5b7]/50 dark:border-[#5b4632]">
                        {item.category}
                      </span>
                      <span className="text-[10px] text-[#7a5c3a] dark:text-[#c4a47c] capitalize">{item.type}</span>
                    </div>

                    <button
                      onClick={() => toggleRead(item.id)}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                        isRead
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                          : "text-[#c4a47c] hover:text-[#7a5c3a]"
                      }`}
                    >
                      <CheckCircle2 size={12} />
                      <span>{isRead ? "Read" : "Mark Read"}</span>
                    </button>
                  </div>

                  <h3 className={`text-sm font-bold leading-snug ${isRead ? "text-[#7a5c3a] dark:text-[#c4a47c] line-through" : "text-stone-900 dark:text-[#f4d9a0]"}`}>
                    {item.title}
                  </h3>

                  <p className="text-[11px] text-[#7a5c3a] dark:text-[#c4a47c] truncate mt-1">
                    {item.url}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#e8d5b7]/60 dark:border-[#3d2510] flex items-center justify-between">
                  <span className="text-[10px] text-[#7a5c3a] dark:text-[#c4a47c]">Saved {item.savedAt}</span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(item.id)}
                      title="Remove bookmark"
                      className="p-1.5 rounded-lg text-[#7a5c3a] dark:text-[#c4a47c] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f5e9d4] dark:bg-[#3d2510] hover:bg-[#c8792c] hover:text-[#fdf6ec] text-xs font-semibold text-stone-700 dark:text-[#c4a47c] transition-colors"
                    >
                      <span>Open</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add Bookmark Modal ──────────────────────────────── */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#fff8ef] dark:bg-[#261508] rounded-3xl border border-[#e8d5b7] dark:border-[#3d2510] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-stone-900 dark:text-[#f4d9a0]">Add New Resource</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-[#7a5c3a] dark:text-[#c4a47c] hover:text-stone-900 dark:hover:text-[#f4d9a0]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddBookmark} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-800 dark:text-[#f4d9a0] block mb-1">
                  Resource Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Next.js Server Components Guide"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#fdf6ec] dark:bg-[#1a0f07] border border-[#e8d5b7] dark:border-[#3d2510] text-sm text-stone-900 dark:text-[#f4d9a0] placeholder:text-[#c4a47c] focus:outline-none focus:border-[#c8792c]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-800 dark:text-[#f4d9a0] block mb-1">
                  URL / Link
                </label>
                <input
                  type="text"
                  required
                  placeholder="https://..."
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#fdf6ec] dark:bg-[#1a0f07] border border-[#e8d5b7] dark:border-[#3d2510] text-sm text-stone-900 dark:text-[#f4d9a0] placeholder:text-[#c4a47c] focus:outline-none focus:border-[#c8792c]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-800 dark:text-[#f4d9a0] block mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#fdf6ec] dark:bg-[#1a0f07] border border-[#e8d5b7] dark:border-[#3d2510] text-xs text-stone-900 dark:text-[#f4d9a0] focus:outline-none focus:border-[#c8792c]"
                  >
                    <option value="Frontend">Frontend</option>
                    <option value="AI & ML">AI & ML</option>
                    <option value="System Design">System Design</option>
                    <option value="Python">Python</option>
                    <option value="Database">Database</option>
                    <option value="DevOps">DevOps</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-800 dark:text-[#f4d9a0] block mb-1">
                    Format Type
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as BookmarkItem["type"])}
                    className="w-full px-3 py-2 rounded-xl bg-[#fdf6ec] dark:bg-[#1a0f07] border border-[#e8d5b7] dark:border-[#3d2510] text-xs text-stone-900 dark:text-[#f4d9a0] focus:outline-none focus:border-[#c8792c]"
                  >
                    <option value="article">Article / Blog</option>
                    <option value="documentation">Official Docs</option>
                    <option value="video">Video Tutorial</option>
                    <option value="course">Course</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#7a5c3a] dark:text-[#c4a47c] hover:bg-[#f5e9d4] dark:hover:bg-[#3d2510] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#c8792c] to-[#5b4632] text-[#fdf6ec] text-xs font-bold hover:shadow-md transition-all"
                >
                  Save Bookmark
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
