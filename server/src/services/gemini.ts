import {
  GoogleGenerativeAI,
  type GenerateContentResult,
} from "@google/generative-ai";
import { env } from "../config/env.js";
import { logger } from "../lib/logger.js";

// ───────────────────────── TYPES ─────────────────────────

export interface GeminiQuestion {
  id: number;
  question: string;
  type: string;
  skill: string;
  difficulty: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface GeminiQuizResponse {
  quizTitle: string;
  difficulty: string;
  estimatedTime: string;
  questions: GeminiQuestion[];
}

export interface GeminiReportResponse {
  score: number;
  readiness: number;
  strengths: string[];
  weaknesses: string[];
  skillGaps: string[];
  improvements: string[];
  roadmap: { phase: string; goal: string; duration: string; topics: string[] }[];
  recommendedProjects: string[];
  recommendedCertifications: string[];
  recommendedCourses: string[];
  careerAdvice: string[];
}

// ───────────────────────── CLIENT ─────────────────────────

let genAI: GoogleGenerativeAI | null = null;

if (env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  logger.info("Gemini AI client initialised (API key present).");
} else {
  logger.warn(
    "GEMINI_API_KEY is empty — quiz generation will use the deterministic mock.",
  );
}

// ───────────────────────── GENERATE QUIZ ─────────────────────────

const QUIZ_SYSTEM_PROMPT = `You are an expert technical interviewer. Generate interview quiz questions.
Return ONLY valid JSON — no markdown, no extra text, no code fences.
The JSON must match this schema EXACTLY:
{
  "quizTitle": "string",
  "difficulty": "EASY | MEDIUM | HARD",
  "estimatedTime": "string e.g. 20 minutes",
  "questions": [
    {
      "id": 1,
      "question": "string",
      "type": "mcq",
      "skill": "string",
      "difficulty": "EASY | MEDIUM | HARD",
      "options": ["string A", "string B", "string C", "string D"],
      "correctAnswer": "string (exact text from options)",
      "explanation": "string"
    }
  ]
}`;

export async function generateQuizWithGemini(
  userProfile: string,
  resumeText: string | null,
  params: { jobRole: string; difficulty: string; questionCount: number; quizType: string },
): Promise<GeminiQuizResponse> {
  if (!genAI) return null as unknown as GeminiQuizResponse; // signals mock fallback

  const model = genAI.getGenerativeModel({
    model: env.GEMINI_MODEL,
    systemInstruction: QUIZ_SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `
Candidate profile:
${userProfile}

Resume text:
${resumeText ?? "No resume uploaded."}

Generate exactly ${params.questionCount} questions for the role "${params.jobRole}" at ${params.difficulty} difficulty. Quiz type: ${params.quizType}.
`;

  try {
    const result: GenerateContentResult = await model.generateContent(prompt);
    const text = result.response.text();
    const json = JSON.parse(text) as GeminiQuizResponse;
    logger.info({ title: json.quizTitle, count: json.questions.length }, "Gemini quiz generated");
    return json;
  } catch (err) {
    logger.error(err, "Gemini quiz generation failed — falling back to mock");
    return null as unknown as GeminiQuizResponse;
  }
}

// ───────────────────────── EVALUATE / REPORT ─────────────────────────

const REPORT_SYSTEM_PROMPT = `You are an expert career coach and interviewer. Evaluate the candidate's answers and produce a detailed report.
Return ONLY valid JSON — no markdown, no extra text.
Schema:
{
  "score": number (0-100),
  "readiness": number (0-100),
  "strengths": ["string"],
  "weaknesses": ["string"],
  "skillGaps": ["string"],
  "improvements": ["string"],
  "roadmap": [{ "phase": "string", "goal": "string", "duration": "string", "topics": ["string"] }],
  "recommendedProjects": ["string"],
  "recommendedCertifications": ["string"],
  "recommendedCourses": ["string"],
  "careerAdvice": ["string"]
}`;

export async function generateReportWithGemini(
  userProfile: string,
  resumeText: string | null,
  questions: { question: string; skill: string; correctAnswer: string }[],
  answers: { selectedAnswer: string | null }[],
): Promise<GeminiReportResponse> {
  if (!genAI) return null as unknown as GeminiReportResponse;

  const model = genAI.getGenerativeModel({
    model: env.GEMINI_MODEL,
    systemInstruction: REPORT_SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const qaPairs = questions.map((q, i) => ({
    question: q.question,
    skill: q.skill,
    correctAnswer: q.correctAnswer,
    candidateAnswer: answers[i]?.selectedAnswer ?? "(skipped)",
  }));

  const prompt = `
Candidate profile: ${userProfile}
Resume: ${resumeText ?? "N/A"}

Quiz results:
${JSON.stringify(qaPairs, null, 2)}

Evaluate and generate a detailed career readiness report.
`;

  try {
    const result: GenerateContentResult = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text) as GeminiReportResponse;
  } catch (err) {
    logger.error(err, "Gemini report generation failed — falling back to mock");
    return null as unknown as GeminiReportResponse;
  }
}
