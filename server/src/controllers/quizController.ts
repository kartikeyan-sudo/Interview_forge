import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";
import { generateQuizWithGemini } from "../services/gemini.js";
import { generateQuizMock } from "../services/mock.js";
import {
  generateQuizSchema,
  submitQuizSchema,
} from "../schemas/index.js";
import { asyncHandler, createHttpError } from "../utils/errors.js";
import { success } from "../utils/response.js";
import type { AuthenticatedRequest } from "../middlewares/auth.js";

// ───────────────────────── GENERATE QUIZ ─────────────────────────

export const generateQuiz = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const params = generateQuizSchema.parse(req.body);

  // Build user profile string for Gemini
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true, email: true, college: true, degree: true,
      currentYear: true, experienceLevel: true, targetJobRole: true,
      skills: true, technologies: true, careerGoal: true,
    },
  });
  if (!user) throw createHttpError(404, "User not found");

  const userProfile = `
Name: ${user.name}
College: ${user.college ?? "N/A"}
Degree: ${user.degree ?? "N/A"}
Year: ${user.currentYear ?? "N/A"}
Experience: ${user.experienceLevel ?? "N/A"}
Target Role: ${params.jobRole}
Skills: ${user.skills ?? "N/A"}
Technologies: ${user.technologies ?? "N/A"}
Goal: ${user.careerGoal ?? "N/A"}
`.trim();

  // Get resume text if resumeId provided
  let resumeText: string | null = null;
  if (params.resumeId) {
    const resume = await prisma.resume.findFirst({
      where: { id: params.resumeId, userId, deletedAt: null },
      select: { rawText: true },
    });
    resumeText = resume?.rawText ?? null;
  }

  // Try Gemini first, fall back to mock
  let quizResult = await generateQuizWithGemini(userProfile, resumeText, params);
  let source: "gemini" | "mock" = "gemini";

  if (!quizResult) {
    quizResult = generateQuizMock(
      params.jobRole,
      params.difficulty,
      params.questionCount,
      params.quizType,
    );
    source = "mock";
  }

  // Create session
  const session = await prisma.quizSession.create({
    data: {
      userId,
      resumeId: params.resumeId ?? null,
      title: quizResult.quizTitle,
      jobRole: params.jobRole,
      difficulty: params.difficulty as "EASY" | "MEDIUM" | "HARD",
      quizType: params.quizType as "TECHNICAL" | "HR" | "MIXED" | "PROJECT_BASED",
      questionCount: quizResult.questions.length,
      estimatedTime: quizResult.estimatedTime,
      status: "GENERATED",
      generatedPayload: JSON.stringify(quizResult.questions),
      source,
      questions: {
        create: quizResult.questions.map((q, i) => ({
          position: i + 1,
          externalId: q.id,
          question: q.question,
          type: q.type,
          skill: q.skill,
          difficulty: q.difficulty,
          options: JSON.stringify(q.options),
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        })),
      },
    },
    include: { questions: { orderBy: { position: "asc" } } },
  });

  res.status(201).json(success({ session, source }, "Quiz generated"));
});

// ───────────────────────── GET SESSION ─────────────────────────

export const getSession = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const session = await prisma.quizSession.findFirst({
    where: { id: req.params.id, userId, deletedAt: null },
    include: {
      questions: {
        orderBy: { position: "asc" },
        include: { answers: true },
      },
    },
  });
  if (!session) throw createHttpError(404, "Session not found");
  res.json(success(session));
});

// ───────────────────────── LIST SESSIONS ─────────────────────────

export const listSessions = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const sessions = await prisma.quizSession.findMany({
    where: { userId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, jobRole: true, difficulty: true,
      quizType: true, questionCount: true, status: true,
      score: true, createdAt: true,
    },
  });
  res.json(success(sessions));
});

// ───────────────────────── SUBMIT QUIZ & EVALUATE ─────────────────────────

export const submitQuiz = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const data = submitQuizSchema.parse(req.body);

  const session = await prisma.quizSession.findFirst({
    where: { id: req.params.id, userId, deletedAt: null },
    include: { questions: { orderBy: { position: "asc" } }, resume: true },
  });
  if (!session) throw createHttpError(404, "Session not found");
  if (session.status === "SUBMITTED" || session.status === "EVALUATED") {
    throw createHttpError(400, "Quiz already submitted");
  }

  // Mark session in-progress then submitted
  await prisma.quizSession.update({
    where: { id: session.id },
    data: { status: "IN_PROGRESS" },
  });

  // Save answers
  let correctCount = 0;
  for (const ans of data.answers) {
    const question = session.questions.find((q) => q.id === ans.questionId);
    if (!question) continue;

    const isCorrect = ans.selectedAnswer === question.correctAnswer;
    if (isCorrect) correctCount++;

    await prisma.quizAnswer.create({
      data: {
        questionId: question.id,
        selectedAnswer: ans.selectedAnswer,
        isCorrect,
        pointsAwarded: isCorrect ? 1 : 0,
      },
    });
  }

  const score = session.questions.length > 0
    ? Math.round((correctCount / session.questions.length) * 100)
    : 0;

  // Update session
  await prisma.quizSession.update({
    where: { id: session.id },
    data: {
      status: "SUBMITTED",
      submittedAt: new Date(),
      durationSec: data.durationSec ?? null,
      score,
      correctCount,
      totalCount: session.questions.length,
    },
  });

  // Generate report via Gemini or mock
  const { generateReportWithGemini } = await import("../services/gemini.js");
  const { generateReportMock } = await import("../services/mock.js");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const userProfile = JSON.stringify({
    name: user?.name, targetRole: session.jobRole,
    skills: user?.skills, technologies: user?.technologies,
  });

  let report = await generateReportWithGemini(
    userProfile,
    session.resume?.rawText ?? null,
    session.questions.map((q) => ({
      question: q.question, skill: q.skill, correctAnswer: q.correctAnswer,
    })),
    data.answers.map((a) => ({ selectedAnswer: a.selectedAnswer })),
  );
  let reportSource = "gemini";

  if (!report) {
    report = generateReportMock(
      session.jobRole,
      session.questions.map((q) => ({
        question: q.question, skill: q.skill, correctAnswer: q.correctAnswer,
      })),
      data.answers.map((a) => ({ selectedAnswer: a.selectedAnswer })),
    );
    reportSource = "mock";
  }

  // Persist report
  const savedReport = await prisma.report.create({
    data: {
      userId,
      sessionId: session.id,
      score: report.score,
      readiness: report.readiness,
      strengths: JSON.stringify(report.strengths),
      weaknesses: JSON.stringify(report.weaknesses),
      skillGaps: JSON.stringify(report.skillGaps),
      improvements: JSON.stringify(report.improvements),
      roadmap: JSON.stringify(report.roadmap),
      recommendedProjects: JSON.stringify(report.recommendedProjects),
      recommendedCertifications: JSON.stringify(report.recommendedCertifications),
      recommendedCourses: JSON.stringify(report.recommendedCourses),
      careerAdvice: JSON.stringify(report.careerAdvice),
      fullPayload: JSON.stringify(report),
    },
  });

  // Mark session as evaluated
  await prisma.quizSession.update({
    where: { id: session.id },
    data: { status: "EVALUATED" },
  });

  res.status(200).json(
    success({ sessionId: session.id, score, correctCount, totalCount: session.questions.length, report: savedReport, reportSource }, "Quiz evaluated"),
  );
});
