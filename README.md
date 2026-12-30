# SkillGap AI — Personal Competency Operating System

> **Measure what you can actually do. Discover what's missing. Learn it.**

A full-stack Next.js application that assesses real skill competency, identifies blind spots, and generates targeted AI-powered learning guidance — without hallucinated URLs, vague certificates, or generic course recommendations.

---

## 📋 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 + Custom Design Tokens |
| AI (Primary) | Google Gemini API (Free Tier) |
| AI (Fallback) | Groq Cloud API (OpenAI-compatible, Free Tier) |
| Database | Supabase (Postgres + Auth + Row Level Security) |
| Validation | Zod (all AI output + user input) |
| Icons | Lucide React |
| Deployment | Vercel (deploy-ready) |

---

## 🚀 Quick Setup (Local Development)

### 1. Clone & Install Dependencies
```bash
git clone <your-repo-url>
cd skillgap-ai
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env.local
```
Edit `.env.local` and fill in **all required values** (see `.env.example` for descriptions):
- `GEMINI_API_KEY` — Google AI Studio free tier key
- `GROQ_API_KEY` — Groq Cloud free tier key (fallback)
- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` — ⚠️ Server-side only, never expose to client
- `ADMIN_EMAIL` — Owner email for /admin dashboard access

### 3. Set Up Supabase Database
```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Link to your Supabase project
supabase link --project-ref <your-project-ref>

# Run all migrations
supabase db push

# Optional: Seed the 20 human-reviewed skill frameworks
supabase db seed
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
skillgap-ai/
├── legal/                  # DPDP Act legal templates (privacy.md, terms.md, cookies.md)
├── supabase/               # Postgres migrations and seed data
│   ├── migrations/
│   └── seed.sql
├── src/
│   ├── app/                # Next.js App Router pages
│   │   ├── page.tsx        # Landing page (/)
│   │   ├── how-it-works/   # 10-step visual flow
│   │   ├── skills/         # Searchable skill catalog + custom generator
│   │   ├── features/       # Platform feature deep-dive
│   │   ├── demo/           # 5-question interactive demo (no login)
│   │   ├── about/          # Mission, FAQ, audience
│   │   ├── privacy/        # Legal: DPDP Privacy Policy
│   │   ├── terms/          # Legal: Terms of Service
│   │   ├── cookies/        # Legal: Cookie Architecture
│   │   ├── login/          # Authentication page
│   │   ├── onboarding/     # First-login onboarding flow
│   │   ├── dashboard/      # User dashboard (Phase 6)
│   │   ├── assessment/     # Adaptive test runner (Phase 4)
│   │   ├── guide/          # AI Learning Guide viewer (Phase 5)
│   │   ├── admin/          # Owner-only admin panel (Phase 6)
│   │   └── api/            # Server-side API routes
│   ├── components/
│   │   ├── layout/         # Navbar, Footer
│   │   ├── ui/             # Badge, RadarChart, LearningGuideCard, ThemeToggle
│   │   ├── demo/           # DemoAssessment interactive component
│   │   └── assessment/     # QuestionRenderer, CodeEditor, ResultsReport
│   ├── lib/
│   │   ├── types.ts        # TypeScript interfaces
│   │   ├── utils.ts        # Class merging + competency color utilities
│   │   ├── themeContext.tsx # Light/dark mode provider
│   │   ├── legalReader.ts  # Reads and renders legal/*.md files
│   │   ├── ai/             # callAI(), schemas, verifier, circuit breaker
│   │   └── supabase/       # Browser, server, and admin clients
│   └── data/               # Static seed data files
│       ├── skillsData.ts   # 20 human-reviewed frameworks + 15 categories
│       ├── demoQuestions.ts # JS, Excel, Public Speaking question banks
│       ├── howItWorksData.ts # 10-step flow + 7 domain walkthroughs
│       └── sampleGuide.ts  # Sample Learning Guide data for landing page
├── .env.example            # Documented environment variable template
└── README.md               # This file
```

---

## 🏗️ Build Phases

| Phase | Status | Description |
|-------|--------|-------------|
| **Phase 1** | ✅ Complete | 6 public pages + legal pages + demo |
| **Phase 2** | 🔄 Next | Supabase Auth (email + Google OAuth), waitlist |
| **Phase 3** | ⏳ Planned | Personalized onboarding, competency map builder |
| **Phase 4** | ⏳ Planned | Adaptive assessment engine (MCQ, code, scenarios) |
| **Phase 5** | ⏳ Planned | AI Learning Guides with strict JSON + safe search |
| **Phase 6** | ⏳ Planned | Dashboard, re-testing loop, /admin panel |

---

## ⚠️ Owner Manual Checklist (Before Public Launch)

These items **require human action** and cannot be automated:

### Legal (High Priority)
- [ ] **Engage qualified legal counsel** to review and execute `/legal/privacy.md`, `/legal/terms.md`, and `/legal/cookies.md`
- [ ] Replace all `[Company / Legal Entity Name Pending Incorporation]` placeholders with registered legal entity name
- [ ] Replace all `grievance@skillgap.ai` and contact addresses with real, monitored email addresses
- [ ] Confirm Grievance Officer designation per DPDP Act, Rule 3(2)
- [ ] Set a "Last updated" date on all legal documents after final review

### Skills & Content Review (High Priority)
- [ ] **Human-review all 20 seeded competency frameworks** in `/src/data/skillsData.ts` for factual accuracy
- [ ] Review sample question banks in `/src/data/demoQuestions.ts` for correctness
- [ ] Set up actual Supabase database and run all migrations
- [ ] Run `/supabase/seed.sql` to populate the 20 core skill frameworks

### AI & Reliability Testing (Medium Priority)
- [ ] Test Gemini → Groq fallback behavior by temporarily setting an invalid `GEMINI_API_KEY`
- [ ] Test degraded mode (MCQ-only from cached seeds) by disabling both AI providers
- [ ] Test `MAX_ACTIVE_USERS` waitlist behavior by setting `MAX_ACTIVE_USERS=1` and creating 2 accounts
- [ ] Test "Delete My Account" flow to verify complete data erasure across all tables
- [ ] Test "Download My Data" JSON export flow

### Infrastructure (Before Launch)
- [ ] Deploy to Vercel and configure all environment variables in Vercel Dashboard
- [ ] Enable Row Level Security on all Supabase tables (scripts in `/supabase/migrations/`)
- [ ] Configure Google OAuth credentials in Supabase Auth dashboard
- [ ] Set up Supabase email templates (confirmation, password reset)
- [ ] Test quota exhaustion error handling and ensure friendly UI messages appear

---

## 🔒 Privacy & Security Architecture

- **Zero PII to AI**: Server strips name, email, and user ID before every AI call
- **18+ Age Gate**: Enforced at registration with affirmative checkbox confirmation
- **Row Level Security**: All Postgres tables enforce RLS (users see only their rows)
- **Prompt Injection Defense**: User answers are placed in delimited data fields; grading prompts instruct AI to ignore instructions found inside answer text
- **No Server-Side Code Execution**: Coding assessments use in-browser editor with AI review only
- **Content Moderation**: High-stakes, illegal, and harmful skill requests are flagged and refused

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary Color | `#4f46e5` (Indigo 600) |
| Background (Light) | `#f8fafc` (Slate 50) |
| Background (Dark) | `#090d16` |
| Strong (≥80%) | Emerald |
| Developing (60-79%) | Amber |
| Needs Improvement (40-59%) | Orange |
| Critical (<40%) | Rose |
| Font | Plus Jakarta Sans |

---

## 📝 What Is Mocked / Not Yet Implemented

| Feature | Status | Notes |
|---------|--------|-------|
| Supabase Auth | 🎭 Simulated | Login form shows Phase 1 preview message |
| AI question generation | 🎭 Simulated | Demo uses static seed question banks |
| AI rubric grading | 🎭 Simulated | Open-ended answers not yet wired to AI |
| Two-pass verifier pipeline | 📁 Scaffolded | `src/lib/ai/verifier.ts` skeleton ready |
| Circuit breaker / fallback | 📁 Scaffolded | `src/lib/ai/circuitBreaker.ts` skeleton ready |
| Dashboard & competency history | ⏳ Phase 6 | Not yet built |
| Re-testing loop | ⏳ Phase 6 | Not yet built |
| /admin owner panel | ⏳ Phase 6 | Not yet built |
| Coding question in-browser editor | ⏳ Phase 4 | Not yet built |
| Google OAuth real flow | ⏳ Phase 2 | Supabase Auth integration pending |

---

## 📄 License

This project is private and proprietary. Legal templates in `/legal/` are pending formal legal review. Do not deploy to production without completing the Owner Manual Checklist above.
