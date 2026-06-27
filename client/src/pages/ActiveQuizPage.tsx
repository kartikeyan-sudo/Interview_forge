import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Brain,
  Timer,
  ChevronLeft,
  ChevronRight,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { quizApi } from "@/services/api";
import type { QuizSession } from "@/types";
import { ApiErrors } from "@/components/ApiErrors";

export default function ActiveQuizPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<QuizSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  
  // Timer state
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    quizApi
      .get(id)
      .then((res) => {
        const data = res.data.data;
        setSession(data);

        // Populate initial answers state (already saved answers or null)
        const initialAnswers: Record<string, string | null> = {};
        data.questions?.forEach((q) => {
          const preSaved = q.answers?.[0];
          initialAnswers[q.id] = preSaved?.selectedAnswer || null;
        });
        setAnswers(initialAnswers);

        // Start timer
        timerRef.current = setInterval(() => {
          setElapsed((prev) => prev + 1);
        }, 1000);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load active quiz session");
      })
      .finally(() => setLoading(false));

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [id]);

  const handleSelectOption = (questionId: string, option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSkipQuestion = (questionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: null }));
  };

  const handleSubmit = async () => {
    if (!session || !id) return;

    const answeredCount = Object.values(answers).filter((val) => val !== null).length;
    const totalCount = session.questions?.length || 0;

    if (answeredCount < totalCount) {
      if (
        !confirm(
          `You have answered ${answeredCount} out of ${totalCount} questions. Are you sure you want to submit?`,
        )
      )
        return;
    }

    if (timerRef.current) clearInterval(timerRef.current);
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({
          questionId,
          selectedAnswer,
        })),
        durationSec: elapsed,
      };

      await quizApi.submit(id, payload);
      // Submit endpoint returns evaluated report. Navigate to reports page!
      navigate(`/app/reports/${id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to submit quiz. Please try again.";
      setError(msg);
      // Restart timer if submission failed
      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } finally {
      setSubmitting(false);
    }
  };

  // Helper formats seconds e.g. 05:32
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remaining.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-accent border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!session || !session.questions || session.questions.length === 0) {
    return (
      <Card className="p-8 text-center text-muted">
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-warning" />
        <p>No questions found in this assessment session.</p>
      </Card>
    );
  }

  const currentQuestion = session.questions[activeIdx];
  const optionsList: string[] = currentQuestion.options
    ? JSON.parse(currentQuestion.options)
    : [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-background-secondary/40 border border-border/50 rounded-2xl p-6 backdrop-blur shadow-glass">
        <div>
          <span className="text-xs font-bold text-accent uppercase tracking-wider">
            Active Quiz Simulator
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white mt-0.5">
            {session.title}
          </h1>
        </div>

        {/* Timer Badge */}
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent/10 border border-accent/20 text-accent font-mono text-base font-bold shadow-glow-amber">
          <Timer className="w-5 h-5 animate-pulse" />
          <span>{formatTime(elapsed)}</span>
        </div>
      </div>

      {error && <ApiErrors message={error} />}

      {/* Main Grid */}
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Left Navigation Sidebar */}
        <div className="space-y-4 lg:col-span-1">
          <Card className="p-5">
            <h3 className="text-xs font-bold uppercase text-muted tracking-wider mb-3">
              Questions Navigation
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {session.questions.map((q, idx) => {
                const isSelected = activeIdx === idx;
                const isAnswered = answers[q.id] !== null;
                return (
                  <button
                    key={q.id}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-10 rounded-xl font-bold text-xs flex items-center justify-center border transition-all duration-200 ${
                      isSelected
                        ? "bg-accent text-black border-accent shadow-glow-amber scale-105"
                        : isAnswered
                        ? "bg-success/20 text-success border-success/40 hover:bg-success/30"
                        : "bg-background-secondary text-muted border-border hover:border-accent/40"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 border-t border-border/40 pt-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted">
                <div className="w-3 h-3 rounded bg-accent border border-accent" />
                <span>Active Question</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted">
                <div className="w-3 h-3 rounded bg-success/20 border border-success/40" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted">
                <div className="w-3 h-3 rounded bg-background-secondary border border-border" />
                <span>Unanswered / Skipped</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Center Active Question */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="p-8 space-y-6 min-h-[300px]">
            {/* Question Details header */}
            <div className="flex justify-between items-center">
              <Badge variant="accent">
                Question {activeIdx + 1} of {session.questions?.length || 0}
              </Badge>
              <Badge variant="default" className="capitalize text-[10px]">
                Skill: {currentQuestion.skill}
              </Badge>
            </div>

            <h2 className="text-lg sm:text-xl font-bold leading-relaxed text-white">
              {currentQuestion.question}
            </h2>

            {/* Answer Options list */}
            <div className="space-y-3 pt-2">
              {optionsList.map((opt, idx) => {
                const isSelected = answers[currentQuestion.id] === opt;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(currentQuestion.id, opt)}
                    className={`w-full text-left px-5 py-4 rounded-xl border text-sm font-semibold flex items-center justify-between transition-all duration-200 active:scale-[0.99] ${
                      isSelected
                        ? "bg-accent/10 border-accent text-accent shadow-glow-amber"
                        : "bg-background-secondary/60 border-border text-muted hover:border-accent/30 hover:text-white"
                    }`}
                  >
                    <span>{opt}</span>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? "border-accent bg-accent" : "border-border"
                      }`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Skipped state helper button */}
            <div className="flex justify-end pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSkipQuestion(currentQuestion.id)}
                disabled={answers[currentQuestion.id] === null}
                className="text-xs"
              >
                Clear Selection
              </Button>
            </div>
          </Card>

          {/* Navigation Controls */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                variant="secondary"
                onClick={() => setActiveIdx((prev) => Math.max(0, prev - 1))}
                disabled={activeIdx === 0}
                className="flex-1 sm:flex-initial"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </Button>
              <Button
                variant="secondary"
                onClick={() => setActiveIdx((prev) => Math.min((session.questions?.length || 0) - 1, prev + 1))}
                disabled={activeIdx === (session.questions?.length || 0) - 1}
                className="flex-1 sm:flex-initial"
              >
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full sm:w-auto bg-success hover:bg-success/80 text-black shadow-glow-amber flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Evaluating with AI...
                </>
              ) : (
                <>
                  Submit Assessment <Send className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
