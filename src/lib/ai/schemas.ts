/**
 * Zod Schemas for validating all AI output and user input.
 *
 * Strategy:
 * - All AI responses are treated as untrusted external data
 * - Validate JSON schema with Zod before any usage
 * - On validation failure, retry once, then fall back safely
 */

import { z } from "zod";

// ============================================================
// Competency Framework Schema
// ============================================================
export const CompetencyItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(3).max(120),
  description: z.string().min(10).max(400),
  weight: z.number().int().min(1).max(10),
});

export const CompetencyFrameworkSchema = z.array(CompetencyItemSchema).min(6).max(14);

export type ValidatedCompetency = z.infer<typeof CompetencyItemSchema>;
export type ValidatedFramework = z.infer<typeof CompetencyFrameworkSchema>;

// ============================================================
// Assessment Question Schemas
// ============================================================
const BaseQuestionSchema = z.object({
  competency_id: z.string().min(1),
  question_type: z.enum(["mcq", "short_answer", "scenario", "coding", "writing"]),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  prompt: z.string().min(10).max(1200),
  code_snippet: z.string().nullable().optional(),
});

const MCQQuestionSchema = BaseQuestionSchema.extend({
  question_type: z.literal("mcq"),
  options: z.array(z.string().min(1)).length(4),
  correct_index: z.number().int().min(0).max(3),
  explanation: z.string().min(10),
  rubric: z.null().optional(),
});

const OpenEndedQuestionSchema = BaseQuestionSchema.extend({
  question_type: z.enum(["short_answer", "scenario", "writing"]),
  options: z.null().optional(),
  correct_index: z.null().optional(),
  rubric: z.object({
    excellent: z.string().min(10),
    good: z.string().min(10),
    partial: z.string().min(10),
    poor: z.string().min(5),
  }),
  explanation: z.null().optional(),
});

const CodingQuestionSchema = BaseQuestionSchema.extend({
  question_type: z.literal("coding"),
  options: z.null().optional(),
  correct_index: z.null().optional(),
  rubric: z.object({
    excellent: z.string(),
    good: z.string(),
    partial: z.string(),
    poor: z.string(),
  }),
  explanation: z.null().optional(),
});

export const AssessmentQuestionSchema = z.discriminatedUnion("question_type", [
  MCQQuestionSchema,
  OpenEndedQuestionSchema,
  CodingQuestionSchema,
]);

export const AssessmentResponseSchema = z.object({
  questions: z.array(AssessmentQuestionSchema).min(8).max(30),
});

export type ValidatedQuestion = z.infer<typeof AssessmentQuestionSchema>;
export type ValidatedAssessment = z.infer<typeof AssessmentResponseSchema>;

// ============================================================
// Two-Pass Verifier Response Schema
// ============================================================
export const VerifierResponseSchema = z.object({
  verdict: z.enum(["pass", "fail", "ambiguous"]),
  reason: z.string().min(5).max(400),
  suggested_correct_index: z.number().int().min(0).max(3).nullable(),
  agrees_with_key: z.boolean(),
});

export type VerifierResponse = z.infer<typeof VerifierResponseSchema>;

// ============================================================
// Open-Ended Answer Grading Schema
// ============================================================
export const GradingResultSchema = z.object({
  score: z.number().min(0).max(1),
  rubric_matches: z.array(z.string()).min(0),
  explanation: z.string().min(10).max(800),
});

export type GradingResult = z.infer<typeof GradingResultSchema>;

// ============================================================
// Learning Guide Schema (Strict)
// ============================================================
export const LearningGuideAISchema = z.object({
  topic_title: z.string().min(5).max(200),
  why_this: z.string().min(20).max(600),
  key_concepts: z
    .array(
      z.object({
        concept: z.string().min(3).max(100),
        explanation: z.string().min(20).max(400),
      })
    )
    .min(4)
    .max(6),
  study_steps: z
    .array(
      z.object({
        order: z.enum(["First", "Next", "Last"]),
        title: z.string().min(3).max(120),
        description: z.string().min(10).max(500),
      })
    )
    .length(3),
  suggested_resource_types: z.array(z.string().min(3)).min(2).max(6),
  search_queries: z.array(z.string().min(5)).min(3).max(5),
  practice_tasks: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(3).max(120),
        description: z.string().min(10).max(500),
      })
    )
    .min(3)
    .max(5),
  estimated_time: z.string().min(3).max(50),
  mini_quiz: z
    .array(
      z.object({
        id: z.string().min(1),
        question: z.string().min(10).max(500),
        options: z.array(z.string().min(1)).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string().min(10).max(400),
      })
    )
    .length(3),
});

export type ValidatedLearningGuide = z.infer<typeof LearningGuideAISchema>;

// ============================================================
// User Input Schemas (for API route validation)
// ============================================================
export const StartAssessmentInputSchema = z.object({
  skillSlug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  goal: z.enum([
    "College/Academic",
    "Exam",
    "Internship",
    "Job",
    "Career Growth",
    "Work",
    "Personal Development",
    "Hobby",
    "Become Professional",
    "Other",
  ]),
  selfLevel: z.enum(["Beginner", "Intermediate", "Advanced", "I'm not sure"]),
  customSkillName: z.string().max(150).optional(),
});

export const SubmitResponseInputSchema = z.object({
  assessmentId: z.string().uuid(),
  questionId: z.string().uuid(),
  selectedIndex: z.number().int().min(0).max(3).optional(),
  answerText: z
    .string()
    .max(3000)
    .transform((s) => s.trim())
    .optional(),
});

export const FlagItemInputSchema = z.object({
  itemType: z.enum(["question", "score", "guide", "framework"]),
  itemId: z.string().min(1).max(200),
  flagReason: z.string().min(3).max(300),
  details: z.string().max(1000).optional(),
  isDispute: z.boolean().optional(),
  originalScore: z.number().min(0).max(100).optional(),
});
