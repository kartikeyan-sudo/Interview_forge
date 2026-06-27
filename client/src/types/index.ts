// ───────────────────────── User ─────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  college?: string;
  degree?: string;
  currentYear?: string;
  experienceLevel?: string;
  targetJobRole?: string;
  skills?: string | string[];
  technologies?: string | string[];
  careerGoal?: string;
  isEmailVerified: boolean;
}

// ───────────────────────── Auth ─────────────────────────

export interface AuthTokens {
  accessToken: string;
}

export interface LoginResponse {
  user: { id: string; name: string; email: string; role: string };
  accessToken: string;
}

export interface RegisterResponse {
  user: { id: string; name: string; email: string };
  accessToken: string;
}

// ───────────────────────── Resume ─────────────────────────

export interface ExtractedData {
  skills: string[];
  projects: string[];
  technologies: string[];
  certifications: string[];
  experience: string[];
}

export interface Resume {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  rawText?: string;
  extractedJson?: string;
  resumeScore?: number;
  createdAt: string;
}

// ───────────────────────── Quiz ─────────────────────────

export interface QuizQuestion {
  id: string;
  position: number;
  externalId: number;
  question: string;
  type: string;
  skill: string;
  difficulty: string;
  options: string; // JSON string
  correctAnswer: string;
  explanation: string;
  answers?: QuizAnswer[];
}

export interface QuizSession {
  id: string;
  userId: string;
  title: string;
  jobRole: string;
  difficulty: string;
  quizType: string;
  questionCount: number;
  estimatedTime: string;
  status: string;
  score?: number;
  correctCount?: number;
  totalCount?: number;
  source?: string;
  createdAt: string;
  questions?: QuizQuestion[];
  answers?: QuizAnswer[];
}

export interface QuizAnswer {
  id: string;
  questionId: string;
  selectedAnswer: string | null;
  isCorrect?: boolean;
}

export interface GenerateQuizParams {
  resumeId?: string;
  jobRole: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  quizType: "TECHNICAL" | "HR" | "MIXED" | "PROJECT_BASED";
  questionCount: number;
}

export interface SubmitQuizPayload {
  answers: { questionId: string; selectedAnswer: string | null }[];
  durationSec?: number;
}

// ───────────────────────── Report ─────────────────────────

export interface Report {
  id: string;
  userId: string;
  sessionId: string;
  score: number;
  readiness: number;
  strengths: string;
  weaknesses: string;
  skillGaps: string;
  improvements: string;
  roadmap: string;
  recommendedProjects: string;
  recommendedCertifications: string;
  recommendedCourses: string;
  careerAdvice: string;
  fullPayload: string;
  createdAt: string;
}

// ───────────────────────── Dashboard ─────────────────────────

export interface DashboardStats {
  totalAssessments: number;
  averageScore: number;
  interviewReadiness: number;
  skillGrowth: number;
  recentSessions: { score?: number; createdAt: string; status: string; difficulty: string }[];
}

// ───────────────────────── API Response ─────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
}
