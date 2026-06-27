import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import {
  Brain,
  Sparkles,
  FileText,
  Sliders,
  Calendar,
  CheckCircle,
  HelpCircle,
  Plus,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { quizApi, resumeApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import type { QuizSession, Resume } from "@/types";
import { ApiErrors } from "@/components/ApiErrors";

const schema = z.object({
  resumeId: z.string().optional(),
  jobRole: z.string().min(2, "Job role is required"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  quizType: z.enum(["TECHNICAL", "HR", "MIXED", "PROJECT_BASED"]),
  questionCount: z.number().int().min(5).max(30),
});

type FormData = z.infer<typeof schema>;

export default function QuizPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [history, setHistory] = useState<QuizSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showGenerator, setShowGenerator] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      jobRole: user?.targetJobRole || "Frontend Developer",
      difficulty: "MEDIUM",
      quizType: "MIXED",
      questionCount: 10,
    },
  });

  useEffect(() => {
    Promise.all([resumeApi.list(), quizApi.list()])
      .then(([resResumes, resQuiz]) => {
        setResumes(resResumes.data.data);
        setHistory(resQuiz.data.data);
        // Pre-select latest resume if available
        if (resResumes.data.data.length > 0) {
          setValue("resumeId", resResumes.data.data[0].id);
        }
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to fetch page data");
      })
      .finally(() => setLoading(false));
  }, [setValue, user]);

  const onSubmit = async (data: FormData) => {
    setError("");
    setSubmitting(true);
    try {
      const res = await quizApi.generate({
        resumeId: data.resumeId || undefined,
        jobRole: data.jobRole,
        difficulty: data.difficulty,
        quizType: data.quizType,
        questionCount: data.questionCount,
      });
      const session = res.data.data.session;
      navigate(`/app/quiz/${session.id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to generate quiz. Please try again.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-accent border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Practice Arena</h1>
          <p className="text-muted mt-1">Generate AI quizzes or review prior attempts</p>
        </div>
        {!showGenerator && (
          <Button onClick={() => setShowGenerator(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Assessment
          </Button>
        )}
      </div>

      {error && <ApiErrors message={error} />}

      {/* Generator Wizard form */}
      {showGenerator && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-border glass-card p-1 rounded-2xl"
        >
          <div className="bg-background-card rounded-xl p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-border/40 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Sliders className="w-5 h-5 text-accent" /> Configure AI Quiz
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setShowGenerator(false)}>
                Cancel
              </Button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                {/* Select Resume */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-muted">
                    Tailor Resume Profile (Optional)
                  </label>
                  <select
                    className="w-full rounded-xl bg-background-secondary border border-border px-4 py-3 text-white placeholder-muted/60 outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-all duration-200"
                    {...register("resumeId")}
                  >
                    <option value="">No Resume Profile (Use Onboarding Details Only)</option>
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.fileName} (ATS Score: {r.resumeScore}/100)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Job Role */}
                <Input
                  label="Target Job Role"
                  placeholder="e.g. React Developer"
                  error={errors.jobRole?.message}
                  {...register("jobRole")}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Difficulty */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-muted">Difficulty Level</label>
                  <select
                    className="w-full rounded-xl bg-background-secondary border border-border px-4 py-3 text-white outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-all duration-200"
                    {...register("difficulty")}
                  >
                    <option value="EASY">Easy (Conceptual)</option>
                    <option value="MEDIUM">Medium (Intermediate/Scenario)</option>
                    <option value="HARD">Hard (Advanced architecture/SDE-3)</option>
                  </select>
                </div>

                {/* Quiz Type */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-muted">Assessment Category</label>
                  <select
                    className="w-full rounded-xl bg-background-secondary border border-border px-4 py-3 text-white outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-all duration-200"
                    {...register("quizType")}
                  >
                    <option value="TECHNICAL">Technical Questions Only</option>
                    <option value="HR">Behavioral / HR Only</option>
                    <option value="MIXED">Mixed (Technical & HR)</option>
                    <option value="PROJECT_BASED">Project-Based Scenarios</option>
                  </select>
                </div>

                {/* Question Count */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-muted">Number of Questions</label>
                  <select
                    className="w-full rounded-xl bg-background-secondary border border-border px-4 py-3 text-white outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-all duration-200"
                    onChange={(e) => setValue("questionCount", parseInt(e.target.value))}
                    defaultValue={10}
                  >
                    <option value={5}>5 Questions (Express)</option>
                    <option value={10}>10 Questions (Standard)</option>
                    <option value={15}>15 Questions (Thorough)</option>
                    <option value={20}>20 Questions (Mock Marathon)</option>
                  </select>
                </div>
              </div>

              <Button type="submit" className="w-full flex justify-center items-center gap-2" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Forging Quiz Questions (Gemini)...
                  </>
                ) : (
                  <>
                    Forge Quiz Arena <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </motion.div>
      )}

      {/* Attempts History */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-accent-secondary" /> Attempt History
        </h2>
        {history.length === 0 ? (
          <Card className="p-12 text-center text-muted">
            <Brain className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-sm">You haven't completed any quizzes yet. Click "New Assessment" to start.</p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {history.map((s) => (
              <Card key={s.id} className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-base text-white line-clamp-1">{s.title}</h3>
                    <p className="text-xs text-muted mt-0.5 capitalize">
                      {s.quizType.toLowerCase().replace("_", " ")} • {s.difficulty.toLowerCase()}
                    </p>
                  </div>
                  <Badge variant={s.status === "EVALUATED" ? "success" : "default"}>
                    {s.status.toLowerCase()}
                  </Badge>
                </div>

                <div className="flex items-center justify-between border-t border-border/40 pt-4 text-xs text-muted">
                  <span>Questions: {s.questionCount}</span>
                  <span>Date: {new Date(s.createdAt).toLocaleDateString()}</span>
                </div>

                {s.status === "EVALUATED" && s.score !== undefined ? (
                  <div className="flex items-center justify-between bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-muted uppercase tracking-wider font-semibold">
                        Overall Score
                      </span>
                      <p className="text-lg font-black text-accent">{s.score}%</p>
                    </div>
                    <Link to={`/app/reports/${s.id}`}>
                      <Button variant="secondary" size="sm">
                        View Report
                      </Button>
                    </Link>
                  </div>
                ) : s.status === "GENERATED" || s.status === "IN_PROGRESS" ? (
                  <Link to={`/app/quiz/${s.id}`} className="block">
                    <Button className="w-full" size="sm">
                      Resume Test <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                ) : (
                  <div className="text-xs italic text-warning">Awaiting Evaluation</div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
