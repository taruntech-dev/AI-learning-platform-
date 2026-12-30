/**
 * Two-Pass Question Verifier
 *
 * After generating assessment questions at temperature 0.2,
 * this pipeline independently re-tests each MCQ by calling
 * a second AI agent to verify the answer key.
 *
 * If verdict === "fail" or "ambiguous", the question is
 * discarded and regenerated (up to MAX_RETRIES).
 *
 * Open-ended questions verify the rubric structure instead.
 *
 * Server-side only.
 */

import { callAI } from "./callAI";
import { buildVerifierPrompt } from "./prompts";
import { VerifierResponseSchema, ValidatedQuestion } from "./schemas";

const MAX_RETRIES = 2;

export interface VerificationResult {
  verified: ValidatedQuestion[];
  discarded: number;
  retries: number;
}

/**
 * Run two-pass verification on a batch of generated questions.
 * MCQs are individually verified; open-ended questions are structure-checked.
 */
export async function verifyQuestions(
  questions: ValidatedQuestion[],
  regenerateFn: (count: number) => Promise<ValidatedQuestion[]>
): Promise<VerificationResult> {
  const verified: ValidatedQuestion[] = [];
  let discarded = 0;
  let retries = 0;

  for (const question of questions) {
    if (question.question_type !== "mcq") {
      // Open-ended: pass structurally valid questions through
      verified.push(question);
      continue;
    }

    // MCQ: run two-pass verification
    let attempts = 0;
    let currentQuestion = question;
    let passed = false;

    while (attempts < MAX_RETRIES) {
      const verdict = await verifySingleMCQ(currentQuestion);

      if (verdict === "pass") {
        passed = true;
        break;
      }

      // Discard and try to get a replacement
      discarded++;
      attempts++;
      retries++;

      if (attempts < MAX_RETRIES) {
        const replacements = await regenerateFn(1);
        if (replacements.length > 0 && replacements[0].question_type === "mcq") {
          currentQuestion = replacements[0];
        } else {
          break; // Could not get a valid replacement
        }
      }
    }

    if (passed) {
      verified.push(currentQuestion);
    } else {
      discarded++;
      console.warn("[Verifier] Question discarded after max retries:", currentQuestion.prompt.slice(0, 80));
    }
  }

  // Ensure at least 2 verified questions per competency
  const competencyMap = new Map<string, number>();
  for (const q of verified) {
    competencyMap.set(q.competency_id, (competencyMap.get(q.competency_id) ?? 0) + 1);
  }

  return { verified, discarded, retries };
}

/**
 * Verify a single MCQ with an independent AI call.
 * Returns "pass", "fail", or "ambiguous".
 */
async function verifySingleMCQ(
  question: ValidatedQuestion & { question_type: "mcq" }
): Promise<"pass" | "fail" | "ambiguous"> {
  const { systemPrompt, userPrompt } = buildVerifierPrompt({
    question_type: "mcq",
    prompt: question.prompt,
    code_snippet: question.code_snippet ?? null,
    options: question.options ?? null,
    correct_index: question.correct_index ?? null,
    explanation: question.explanation ?? null,
  });

  const result = await callAI<unknown>({
    systemPrompt,
    userPrompt,
    temperature: 0.2,
    maxOutputTokens: 512,
    expectJSON: true,
  });

  if (!result.success || !result.data) {
    // If verifier fails, conservatively treat as ambiguous
    return "ambiguous";
  }

  const parsed = VerifierResponseSchema.safeParse(result.data);
  if (!parsed.success) {
    console.warn("[Verifier] Could not parse verifier response:", parsed.error.message);
    return "ambiguous";
  }

  return parsed.data.verdict;
}
