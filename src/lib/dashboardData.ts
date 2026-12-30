// ─── Dashboard mock data & types ──────────────────────────────────────────────
// Replace with real DB/API calls once Supabase is wired up.

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatar?: string;
  joinedAt: string;
  streak: number;
  totalHours: number;
  quizzesCompleted: number;
  avgScore: number;
  overallProgress: number;
  skillsLearning: string[];
}

export interface ActivityItem {
  id: string;
  type: "quiz" | "learning" | "analysis" | "bookmark";
  title: string;
  subtitle: string;
  score?: number;
  time: string;
  icon: string;
}

export interface LearningItem {
  id: string;
  title: string;
  category: string;
  progress: number;
  totalLessons: number;
  completedLessons: number;
  lastStudied: string;
  color: string;
}

export interface RecommendedSkill {
  id: string;
  title: string;
  category: string;
  reason: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedTime: string;
  match: number;
}

export interface QuizResult {
  id: string;
  subject: string;
  topic: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeTaken: string;
  date: string;
  difficulty: string;
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  category: string;
  savedAt: string;
  type: "article" | "video" | "course" | "documentation";
}

// ─── Sample Data ──────────────────────────────────────────────────────────────

export const SAMPLE_RECENT_ACTIVITY: ActivityItem[] = [
  { id: "1", type: "quiz", title: "JavaScript Async Patterns Quiz", subtitle: "Scored 78% · 10 questions", score: 78, time: "2 hours ago", icon: "⚡" },
  { id: "2", type: "learning", title: "System Design: Distributed Systems", subtitle: "Completed 3 lessons", time: "Yesterday", icon: "📚" },
  { id: "3", type: "analysis", title: "AI Competency Gap Analysis", subtitle: "Python · 5 gaps identified", time: "2 days ago", icon: "🧠" },
  { id: "4", type: "bookmark", title: "React 19 Concurrent Features", subtitle: "Saved from learning guide", time: "3 days ago", icon: "🔖" },
  { id: "5", type: "quiz", title: "DSA — Trees & Graphs", subtitle: "Scored 62% · 15 questions", score: 62, time: "4 days ago", icon: "🌳" },
  { id: "6", type: "learning", title: "Next.js App Router Deep Dive", subtitle: "Completed 7 lessons", time: "5 days ago", icon: "▲" },
];

export const SAMPLE_LEARNING_ITEMS: LearningItem[] = [
  { id: "1", title: "JavaScript: Advanced Patterns", category: "Web Engineering", progress: 68, totalLessons: 24, completedLessons: 16, lastStudied: "Today", color: "from-amber-400 to-orange-500" },
  { id: "2", title: "System Design Fundamentals", category: "Architecture", progress: 42, totalLessons: 30, completedLessons: 13, lastStudied: "Yesterday", color: "from-violet-500 to-indigo-600" },
  { id: "3", title: "Python for AI Engineering", category: "AI & ML", progress: 85, totalLessons: 20, completedLessons: 17, lastStudied: "2 days ago", color: "from-emerald-400 to-teal-500" },
  { id: "4", title: "DSA — Trees & Graph Algorithms", category: "Computer Science", progress: 30, totalLessons: 40, completedLessons: 12, lastStudied: "4 days ago", color: "from-rose-400 to-pink-500" },
];

export const SAMPLE_RECOMMENDATIONS: RecommendedSkill[] = [
  { id: "1", title: "React 19 Concurrent Rendering", category: "Frontend", reason: "Based on your JS gap analysis", difficulty: "Advanced", estimatedTime: "3 hrs", match: 94 },
  { id: "2", title: "PostgreSQL Query Optimization", category: "Database", reason: "Trending in your field", difficulty: "Intermediate", estimatedTime: "2 hrs", match: 88 },
  { id: "3", title: "VLSI Timing & CMOS Design", category: "Hardware (ECE)", reason: "Semiconductor industry benchmark", difficulty: "Intermediate", estimatedTime: "3 hrs", match: 92 },
  { id: "4", title: "Docker & Kubernetes Basics", category: "DevOps", reason: "Complements your backend skills", difficulty: "Beginner", estimatedTime: "4 hrs", match: 82 },
  { id: "5", title: "Prompt Engineering & RAG", category: "AI Engineering", reason: "High demand skill in 2025", difficulty: "Intermediate", estimatedTime: "2.5 hrs", match: 79 },
];

export const SAMPLE_QUIZ_HISTORY: QuizResult[] = [
  { id: "1", subject: "JavaScript", topic: "Async/Await & Promises", score: 78, totalQuestions: 10, correctAnswers: 8, timeTaken: "12:34", date: "2026-10-18", difficulty: "Intermediate" },
  { id: "2", subject: "System Design", topic: "Distributed Consensus", score: 55, totalQuestions: 15, correctAnswers: 8, timeTaken: "18:22", date: "2026-10-16", difficulty: "Advanced" },
  { id: "3", subject: "Python", topic: "Data Structures", score: 92, totalQuestions: 10, correctAnswers: 9, timeTaken: "9:15", date: "2026-10-14", difficulty: "Beginner" },
  { id: "4", subject: "DSA", topic: "Trees & Graphs", score: 62, totalQuestions: 15, correctAnswers: 9, timeTaken: "21:08", date: "2026-10-12", difficulty: "Intermediate" },
  { id: "5", subject: "React", topic: "Hooks & State Management", score: 84, totalQuestions: 10, correctAnswers: 8, timeTaken: "11:42", date: "2026-10-10", difficulty: "Intermediate" },
];

export const SAMPLE_BOOKMARKS: BookmarkItem[] = [
  { id: "1", title: "React 19 Concurrent Features — Official Docs", url: "https://react.dev", category: "Frontend", savedAt: "2 days ago", type: "documentation" },
  { id: "2", title: "How Raft Consensus Works — Visualization", url: "https://raft.github.io", category: "System Design", savedAt: "3 days ago", type: "article" },
  { id: "3", title: "Python Async IO — Real Python", url: "https://realpython.com", category: "Python", savedAt: "5 days ago", type: "article" },
  { id: "4", title: "PostgreSQL Indexing Strategies", url: "https://postgresql.org", category: "Database", savedAt: "1 week ago", type: "documentation" },
];

export const CHART_DATA = {
  weekly: [
    { day: "Mon", hours: 1.5, quizzes: 1 },
    { day: "Tue", hours: 2.2, quizzes: 2 },
    { day: "Wed", hours: 0.8, quizzes: 0 },
    { day: "Thu", hours: 3.1, quizzes: 3 },
    { day: "Fri", hours: 2.5, quizzes: 2 },
    { day: "Sat", hours: 1.2, quizzes: 1 },
    { day: "Sun", hours: 0.5, quizzes: 0 },
  ],
  skillScores: [
    { skill: "JavaScript", score: 68 },
    { skill: "System Design", score: 54 },
    { skill: "Python", score: 85 },
    { skill: "DSA", score: 45 },
    { skill: "React", score: 72 },
  ],
};
