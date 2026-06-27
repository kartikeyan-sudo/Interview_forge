import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { asyncHandler, createHttpError } from "../utils/errors.js";
import { success } from "../utils/response.js";
import type { AuthenticatedRequest } from "../middlewares/auth.js";

// ───────────────────────── DASHBOARD STATS ─────────────────────────

export const getDashboardStats = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;

  const [
    totalAssessments,
    scoreAgg,
    sessions,
  ] = await Promise.all([
    prisma.quizSession.count({ where: { userId, deletedAt: null } }),
    prisma.quizSession.aggregate({
      where: { userId, deletedAt: null, score: { not: null } },
      _avg: { score: true },
    }),
    prisma.quizSession.findMany({
      where: { userId, deletedAt: null },
      select: { score: true, createdAt: true, status: true, difficulty: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const avgScore = scoreAgg._avg.score ?? 0;
  const readiness = Math.min(100, Math.round(avgScore * 0.8 + 20));
  const skillGrowth = sessions.length >= 2
    ? sessions.slice(0, 2).reduce((sum, s) => sum + (s.score ?? 0), 0) -
      sessions.slice(0, 5).reduce((sum, s) => sum + (s.score ?? 0), 0) / 5
    : 0;

  res.json(
    success({
      totalAssessments,
      averageScore: Math.round(avgScore),
      interviewReadiness: readiness,
      skillGrowth: Math.max(0, skillGrowth),
      recentSessions: sessions,
    }),
  );
});

// ───────────────────────── GET REPORT ─────────────────────────

export const getReport = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const report = await prisma.report.findFirst({
    where: {
      userId,
      deletedAt: null,
      OR: [
        { id: req.params.id },
        { sessionId: req.params.id },
      ],
    },
  });
  if (!report) throw createHttpError(404, "Report not found");
  res.json(success(report));
});

// ───────────────────────── LIST REPORTS ─────────────────────────

export const listReports = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const reports = await prisma.report.findMany({
    where: { userId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: { session: { select: { title: true, jobRole: true } } },
  });
  res.json(success(reports));
});
