import fs from "node:fs";
import path from "node:path";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import { logger } from "../lib/logger.js";

export interface ExtractedData {
  skills: string[];
  projects: string[];
  technologies: string[];
  certifications: string[];
  experience: string[];
}

/**
 * Extracts raw text from a PDF or DOCX buffer.
 */
export async function extractText(buffer: Buffer, mimeType: string): Promise<string> {
  if (mimeType === "application/pdf") {
    const data = await pdfParse(buffer);
    return data.text;
  }
  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "application/msword"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  throw new Error(`Unsupported file type: ${mimeType}`);
}

/**
 * Naïve but effective keyword extraction from raw resume text.
 * In production you'd swap this for an NLP model or Gemini call.
 */
export function extractStructuredData(rawText: string): ExtractedData {
  const text = rawText.toLowerCase();

  // ── Common skill keywords ──
  const skillKeywords = [
    "javascript", "typescript", "python", "java", "c++", "c#", "go", "rust",
    "react", "angular", "vue", "svelte", "next.js", "express", "node.js",
    "django", "flask", "spring", "ruby on rails", "php",
    "html", "css", "tailwind", "sass", "bootstrap", "material ui",
    "sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch",
    "docker", "kubernetes", "aws", "azure", "gcp", "terraform",
    "git", "github", "gitlab", "ci/cd", "jenkins", "github actions",
    "rest api", "graphql", "websocket", "microservices", "serverless",
    "machine learning", "deep learning", "tensorflow", "pytorch",
    "data analysis", "pandas", "numpy", "scikit-learn",
    "agile", "scrum", "kanban", "testing", "jest", "cypress", "selenium",
    "linux", "bash", "nginx", "nginx",
  ];

  const techKeywords = skillKeywords; // same pool for this simple extractor

  // ── Detection ──
  const skills = skillKeywords.filter((kw) => text.includes(kw));
  const technologies = [...new Set(techKeywords.filter((kw) => text.includes(kw)))];

  // ── Projects (look for project-like lines) ──
  const projectLines = rawText
    .split(/\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        /^project/i.test(l) ||
        /personal project/i.test(l) ||
        /portfolio/i.test(l) ||
        /built\s/i.test(l) ||
        /developed\s/i.test(l),
    );
  const projects = projectLines.length > 0 ? projectLines : ["(No explicit projects detected)"];

  // ── Certifications ──
  const certLines = rawText
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => /certif/i.test(l) || /licensed/i.test(l));
  const certifications = certLines.length > 0 ? certLines : ["(No certifications detected)"];

  // ── Experience ──
  const expLines = rawText
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => /\d+\s*(year|yr|month|mo)/i.test(l) || /experience/i.test(l));
  const experience = expLines.length > 0 ? expLines : ["(No experience details detected)"];

  return { skills, projects, technologies, certifications, experience };
}

/**
 * Simple heuristic resume score (0-100).
 */
export function scoreResume(extracted: ExtractedData): number {
  let score = 20; // baseline
  score += Math.min(30, extracted.skills.length * 3);
  score += Math.min(20, extracted.projects.length * 5);
  score += Math.min(15, extracted.technologies.length * 2);
  score += Math.min(10, extracted.certifications.length * 5);
  score += Math.min(5, extracted.experience.length * 2);
  return Math.min(100, score);
}

/**
 * Full pipeline: buffer → raw text → structured data → score.
 */
export async function parseResume(
  buffer: Buffer,
  mimeType: string,
): Promise<{ rawText: string; extracted: ExtractedData; score: number }> {
  const rawText = await extractText(buffer, mimeType);
  const extracted = extractStructuredData(rawText);
  const score = scoreResume(extracted);
  logger.info({ skills: extracted.skills.length, score }, "Resume parsed");
  return { rawText, extracted, score };
}
