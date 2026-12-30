export type SkillCategory =
  | "Technology"
  | "Programming"
  | "Business"
  | "Finance"
  | "Marketing"
  | "Design"
  | "Communication"
  | "Languages"
  | "Academic"
  | "Career"
  | "Management"
  | "Creative"
  | "Personal Development"
  | "Practical Skills"
  | "Other";

export interface CompetencyItem {
  id: string;
  name: string;
  description: string;
  weight: number; // 1-10
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  iconName?: string;
  isSeeded: boolean; // 20 human-reviewed core skills vs AI generated
  isHighStakes?: boolean; // Medical, legal, financial, structural
  popular?: boolean;
  competencies: CompetencyItem[];
  sampleQuestionCount?: number;
}

export interface DemoQuestion {
  id: string;
  skillId: string;
  competency: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningGuideData {
  topic_title: string;
  skill_name: string;
  user_score_pct: number;
  why_this: string;
  key_concepts: {
    concept: string;
    explanation: string;
  }[];
  study_steps: {
    order: "First" | "Next" | "Last";
    title: string;
    description: string;
  }[];
  suggested_resource_types: string[];
  search_queries: string[];
  practice_tasks: {
    id: string;
    title: string;
    description: string;
  }[];
  estimated_time: string;
  mini_quiz: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
  last_generated: string;
  disclaimer: string;
}
