import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";
import { parseResume } from "../services/resumeParser.js";
import { asyncHandler, createHttpError } from "../utils/errors.js";
import { success } from "../utils/response.js";
import type { AuthenticatedRequest } from "../middlewares/auth.js";

// ───────────────────────── UPLOAD ─────────────────────────

export const uploadResume = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const file = (req as any).file as Express.Multer.File | undefined;

  if (!file) throw createHttpError(400, "No file uploaded");

  const allowed = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
  ];
  if (!allowed.includes(file.mimetype)) {
    throw createHttpError(400, "Only PDF and DOCX files are accepted");
  }

  const buffer = file.buffer;
  const { rawText, extracted, score } = await parseResume(buffer, file.mimetype);

  const resume = await prisma.resume.create({
    data: {
      userId,
      fileName: file.originalname,
      fileUrl: `/uploads/${file.filename}`,
      fileKey: file.filename,
      fileType: file.mimetype === "application/pdf" ? "pdf" : "docx",
      fileSize: file.size,
      mimeType: file.mimetype,
      rawText,
      extractedJson: JSON.stringify(extracted),
      resumeScore: score,
    },
  });

  res.status(201).json(success({ resume, extracted, score }, "Resume uploaded and parsed"));
});

// ───────────────────────── LIST ─────────────────────────

export const listResumes = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const resumes = await prisma.resume.findMany({
    where: { userId, deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
  res.json(success(resumes));
});

// ───────────────────────── GET ONE ─────────────────────────

export const getResume = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const resume = await prisma.resume.findFirst({
    where: { id: req.params.id, userId, deletedAt: null },
  });
  if (!resume) throw createHttpError(404, "Resume not found");
  res.json(success(resume));
});

// ───────────────────────── DELETE (soft) ─────────────────────────

export const deleteResume = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const resume = await prisma.resume.findFirst({
    where: { id: req.params.id, userId, deletedAt: null },
  });
  if (!resume) throw createHttpError(404, "Resume not found");

  await prisma.resume.update({
    where: { id: resume.id },
    data: { deletedAt: new Date() },
  });
  res.json(success(null, "Resume deleted"));
});
