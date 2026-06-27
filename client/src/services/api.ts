import { api } from "@/lib/api";
import type {
  ApiResponse,
  LoginResponse,
  RegisterResponse,
  User,
  GenerateQuizParams,
  QuizSession,
  SubmitQuizPayload,
  Report,
  DashboardStats,
  Resume,
} from "@/types";

// ───────────────────────── AUTH ─────────────────────────

export const authApi = {
  register(data: { name: string; email: string; password: string; phone?: string }) {
    return api.post<ApiResponse<RegisterResponse>>("/auth/register", data);
  },
  login(data: { email: string; password: string }) {
    return api.post<ApiResponse<LoginResponse>>("/auth/login", data);
  },
  me() {
    return api.get<ApiResponse<User>>("/auth/me");
  },
  updateProfile(data: Partial<User> & { skills?: string[]; technologies?: string[] }) {
    return api.put<ApiResponse<User>>("/auth/me", data);
  },
  forgot(email: string) {
    return api.post<ApiResponse<null>>("/auth/forgot-password", { email });
  },
  logout() {
    return api.post("/auth/logout");
  },
};

// ───────────────────────── RESUMES ─────────────────────────

export const resumeApi = {
  upload(file: File) {
    const form = new FormData();
    form.append("file", file);
    return api.post<ApiResponse<{ resume: Resume; extracted: unknown; score: number }>>(
      "/resumes",
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
  },
  list() {
    return api.get<ApiResponse<Resume[]>>("/resumes");
  },
  get(id: string) {
    return api.get<ApiResponse<Resume>>(`/resumes/${id}`);
  },
  delete(id: string) {
    return api.delete(`/resumes/${id}`);
  },
};

// ───────────────────────── QUIZ ─────────────────────────

export const quizApi = {
  generate(params: GenerateQuizParams) {
    return api.post<ApiResponse<{ session: QuizSession; source: string }>>("/quiz/generate", params);
  },
  list() {
    return api.get<ApiResponse<QuizSession[]>>("/quiz");
  },
  get(id: string) {
    return api.get<ApiResponse<QuizSession>>(`/quiz/${id}`);
  },
  submit(id: string, payload: SubmitQuizPayload) {
    return api.post<ApiResponse<{
      sessionId: string; score: number; correctCount: number;
      totalCount: number; report: Report; reportSource: string;
    }>>(`/quiz/${id}/submit`, payload);
  },
};

// ───────────────────────── DASHBOARD ─────────────────────────

export const dashboardApi = {
  stats() {
    return api.get<ApiResponse<DashboardStats>>("/dashboard/stats");
  },
};

export const reportApi = {
  get(id: string) {
    return api.get<ApiResponse<Report>>(`/dashboard/reports/${id}`);
  },
  list() {
    return api.get<ApiResponse<Report[]>>("/dashboard/reports");
  },
};
