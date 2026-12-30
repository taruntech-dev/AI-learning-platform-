export interface HowItWorksStep {
  step: number;
  title: string;
  tagline: string;
  description: string;
  details: string[];
  icon: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: 1,
    title: "Choose a Skill",
    tagline: "Unbounded Skill Exploration",
    description:
      "Select from 20+ human-reviewed core frameworks or enter any custom skill in the world. Whether it is standard Python or specialized aerodynamic drone balancing, our system welcomes it.",
    details: [
      "Access human-reviewed benchmarks across engineering, business, and design.",
      "Dynamic prompt engine constructs custom frameworks for emerging niches.",
      "Zero platform lock-in: learn whatever your career or curiosity demands.",
    ],
    icon: "Target",
  },
  {
    step: 2,
    title: "Set Your Goal",
    tagline: "Contextual Intent Calibration",
    description:
      "Competency is relative to purpose. An academic researcher and a production engineer need different depths of Python. Tell us if you're prepping for a job, an exam, or building a startup.",
    details: [
      "Select your learning target: Job, Career Growth, College/Academic, or Hobby.",
      "State your self-perceived baseline: Beginner, Intermediate, Advanced, or Unsure.",
      "Customizes question difficulty weighting and rubric strictness.",
    ],
    icon: "Compass",
  },
  {
    step: 3,
    title: "AI Builds Your Competency Map",
    tagline: "Granular Decomposition",
    description:
      "Instead of broad topic names, SkillGap AI decomposes the skill into 8 to 12 verifiable, observable competencies. You see exactly what 'mastery' looks like before answering a single question.",
    details: [
      "Strict JSON architecture cached for 90 days per skill version.",
      "Weight-ranked competencies showing real workplace relevance.",
      "Human-reviewed stamps on core frameworks, AI-generated badges on custom skills.",
    ],
    icon: "Layers",
  },
  {
    step: 4,
    title: "Take Assessment",
    tagline: "Demonstration, Not Trivial Recall",
    description:
      "Move beyond simplistic flashcard MCQs. Experience multi-format evaluations including code evaluation, scenario trade-offs, practical tasks, and structured open-ended prompts.",
    details: [
      "Adaptive engine calibrates difficulty dynamically based on answer quality.",
      "At least 2 questions per competency to eliminate lucky guesses.",
      "In-browser sandbox for coding skills with zero server-side code execution risks.",
    ],
    icon: "ClipboardCheck",
  },
  {
    step: 5,
    title: "AI Finds Your Gaps",
    tagline: "Objective Delta Analysis",
    description:
      "The diagnostic engine evaluates your evidence. MCQs are graded deterministically; open-ended responses are scored against pre-generated rubrics using low-temperature evaluation.",
    details: [
      "Clear 4-tier competency classification: Strong, Developing, Needs Improvement, Critical.",
      "Confidence ratings: alerts you if more data points are needed for certainty.",
      "Uncovers 'Unknown Unknowns'—the critical blind spots you assumed you knew.",
    ],
    icon: "ScanSearch",
  },
  {
    step: 6,
    title: "Get a Personalized Learning Plan",
    tagline: "Prioritized ROI Roadmap",
    description:
      "Forget 40-hour generic courses. SkillGap AI generates an ordered curriculum targeting your lowest-scoring competencies first, tied specifically to the questions you missed.",
    details: [
      "Prerequisite sequencing: builds foundations before tackling advanced edge cases.",
      "Transparent 'Why This?' rationale tied directly to your test responses.",
      "Estimated time investments to achieve target proficiency milestones.",
    ],
    icon: "GitBranch",
  },
  {
    step: 7,
    title: "Study with AI Guides",
    tagline: "Synthesized Guidance Without Hallucinated Links",
    description:
      "Every gap generates a structured Learning Guide. Zero broken third-party links or hallucinated URLs. Instead, get curated search queries, key concept breakdowns, and study steps.",
    details: [
      "4-6 core concepts explained in clear, 2-3 sentence cognitive models.",
      "Clickable 1-tap Google & YouTube search queries formatted safely by the app.",
      "Interactive [Mark as Done] checklist to manage cognitive progression.",
    ],
    icon: "BookOpenCheck",
  },
  {
    step: 8,
    title: "Practice Hands-On",
    tagline: "Real-World Application Drills",
    description:
      "Passive reading creates the illusion of competence. Every learning guide includes 3 to 5 applied practice tasks matched specifically to your current level.",
    details: [
      "Practical project prompts mirroring real production tickets or workplace tasks.",
      "Immediate self-check mini-quizzes to reinforce mental retention.",
      "Actionable exercises that force cognitive retrieval.",
    ],
    icon: "Wrench",
  },
  {
    step: 9,
    title: "Re-Test Targeted Gaps",
    tagline: "Calibrated Re-Evaluation",
    description:
      "When you've completed a guide's practice tasks, launch a focused re-assessment strictly targeting that competency. No need to sit through the whole exam again.",
    details: [
      "Fresh, independently verified questions to prevent rote memorization.",
      "Two-pass AI verifier ensures grading consistency across attempts.",
      "Option to dispute scores or report ambiguous questions with instant regrading.",
    ],
    icon: "RotateCcw",
  },
  {
    step: 10,
    title: "Track Improvement",
    tagline: "Verifiable Competency Growth",
    description:
      "Watch your competency radar expand over time. Track concrete metric shifts: watch Critical red items turn into Developing amber, and then mature into Strong emerald green.",
    details: [
      "Historical score delta graphs showing trajectory across weeks and months.",
      "Audit trail of every completed milestone, rubric match, and re-test.",
      "Export your competency profile as structured JSON or shareable diagnostic report.",
    ],
    icon: "TrendingUp",
  },
];

export interface DomainExample {
  domain: string;
  categoryName: string;
  skillName: string;
  goalContext: string;
  initialGap: string;
  guideAction: string;
  retestOutcome: string;
}

export const DOMAIN_EXAMPLES: DomainExample[] = [
  {
    domain: "programming",
    categoryName: "Programming",
    skillName: "Modern JavaScript (ES6+)",
    goalContext: "Senior Frontend Engineer Interview at a high-scale SaaS company",
    initialGap:
      "Candidate scored 92% on UI syntax and array operations, but failed on Event Loop Microtask scheduling and Promise race condition cancellation (Critical - 34%).",
    guideAction:
      "AI guide targeted V8 call stack draining, microtask queues vs macrotasks, and AbortController implementation. Guided practice tasks included writing a custom zero-dependency debounce with cancel semantics.",
    retestOutcome:
      "Re-test score on Async/Event Loop jumped from 34% to 88% (Strong), unlocking advanced architectural readiness.",
  },
  {
    domain: "business",
    categoryName: "Business",
    skillName: "Microsoft Excel & Financial Modeling",
    goalContext: "Investment Banking Summer Analyst Internship prep",
    initialGap:
      "Understood basic VLOOKUP and SUMIF, but failed to identify circular reference traps in debt schedule interest calculations and lacked Power Query unpivoting skills (Needs Improvement - 45%).",
    guideAction:
      "AI guide provided a step-by-step breakdown of iterative calculation settings, dynamic array formulas (XLOOKUP & INDEX/MATCH), and normalization of 12-month cross-tabulated data.",
    retestOutcome:
      "Score improved to 82% (Strong) after completing 3 financial statement interlinking exercises.",
  },
  {
    domain: "communication",
    categoryName: "Communication",
    skillName: "Public Speaking & Executive Communication",
    goalContext: "VP of Product presenting annual strategic roadmap to Board of Directors",
    initialGap:
      "High charisma, but scored poorly on PREP framework impromptu answering and cognitive slide redundancy (Developing - 62%).",
    guideAction:
      "Guide focused on the 'Curse of Knowledge' elimination, 2-second tactical silent pauses over vocal fillers, and the BLUF (Bottom Line Up Front) executive summary architecture.",
    retestOutcome:
      "Targeted re-test scenario demonstrated concise 3-minute synthesis and scored 91% (Strong).",
  },
  {
    domain: "design",
    categoryName: "Design",
    skillName: "Figma UI/UX & Design Systems",
    goalContext: "Lead Product Designer migrating enterprise apps to a unified design token system",
    initialGap:
      "Great visual aesthetics, but failed on Auto-Layout wrapping logic, WCAG 2.1 AA color contrast compliance in dark mode modes, and component property inheritance (Needs Improvement - 48%).",
    guideAction:
      "Study guide supplied precise search queries for Figma variable modes, boolean component properties, and hands-on auto-layout refactoring drills.",
    retestOutcome:
      "Re-tested on Design Token Architecture and scored 89% (Strong), ready for production design library governance.",
  },
  {
    domain: "academic",
    categoryName: "Academic",
    skillName: "Linear Algebra & Vector Calculus",
    goalContext: "Computer Science undergraduate preparing for Machine Learning graduate school",
    initialGap:
      "Comfortable with matrix arithmetic, but unable to derive geometric significance of Eigenvalues or explain why Hessian positive-definiteness guarantees a local minimum (Critical - 38%).",
    guideAction:
      "Synthesized intuitive 3D spatial transformation models, PCA projection mechanics, and spectral decomposition step-by-step drills.",
    retestOutcome:
      "Re-assessment on Matrix Decomposition demonstrated 85% mastery with rigorous conceptual retention.",
  },
  {
    domain: "professional",
    categoryName: "Professional Skills",
    skillName: "Project Management & Agile Delivery",
    goalContext: "Technical Project Manager pursuing Scrum Master / PMP certification",
    initialGap:
      "Strong understanding of standups and user stories, but failed to compute forward/backward pass slack in Critical Path Method (CPM) and lacked formal RACI matrix governance (Needs Improvement - 52%).",
    guideAction:
      "AI guide broke down float calculation formulas, project network diagrams, and risk impact versus probability triage frameworks.",
    retestOutcome:
      "Earned 94% on targeted re-test, eliminating delivery timeline estimation blind spots.",
  },
  {
    domain: "creative",
    categoryName: "Creative",
    skillName: "Video Editing & Narrative Rhythm",
    goalContext: "Documentary Filmmaker editing a 45-minute festival submission",
    initialGap:
      "Good artistic cuts, but failed on dialogue LUFS audio loudness compliance (-14 LUFS vs -24 LUFS broadcast standards) and waveform scope color balancing (Developing - 58%).",
    guideAction:
      "Received actionable guide on parametric EQ notch filtering, compression ratios for speech intelligibility, and 3-way color grading balance workflows.",
    retestOutcome:
      "Final re-test on Technical Audio and Video Delivery Standards jumped to 90% (Strong).",
  },
];
