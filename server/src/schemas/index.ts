import { z } from "zod";

// ───────────────────────── AUTH ─────────────────────────

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8).max(128),
});

export const verifyEmailSchema = z.object({
  token: z.string(),
});

// ───────────────────────── USER PROFILE ─────────────────────────

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
  college: z.string().optional(),
  degree: z.string().optional(),
  currentYear: z.string().optional(),
  experienceLevel: z.string().optional(),
  targetJobRole: z.string().optional(),
  skills: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  careerGoal: z.string().optional(),
});

// ───────────────────────── QUIZ GENERATION ─────────────────────────

export const generateQuizSchema = z.object({
  resumeId: z.string().optional(),
  jobRole: z.string().min(2),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
  quizType: z.enum(["TECHNICAL", "HR", "MIXED", "PROJECT_BASED"]).default("MIXED"),
  questionCount: z.number().int().min(5).max(50).default(10),
});

// ───────────────────────── QUIZ SUBMIT ─────────────────────────

export const submitQuizSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedAnswer: z.string().nullable(),
    }),
  ),
  durationSec: z.number().int().min(0).optional(),
});

// ───────────────────────── INFERRED ─────────────────────────

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type GenerateQuizInput = z.infer<typeof generateQuizSchema>;
export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;
