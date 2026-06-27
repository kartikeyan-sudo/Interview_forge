import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Brain,
  FileText,
  TrendingUp,
  Percent,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { dashboardApi } from "@/services/api";
import type { DashboardStats } from "@/types";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .stats()
      .then((res) => setStats(res.data.data))
      .catch((err) => console.error("Error loading dashboard stats", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-accent border-t-transparent animate-spin" />
      </div>
    );
  }

  // Check if onboarding profile is completed
  const showOnboardingBanner = !user?.college || !user?.degree;

  // Chart data formatting
  const chartData = stats?.recentSessions
    ?.filter((s) => s.status === "EVALUATED" || s.score !== null)
    ?.map((s, idx) => ({
      name: `Quiz ${idx + 1}`,
      score: s.score || 0,
      date: new Date(s.createdAt).toLocaleDateString(),
    }))
    .reverse() || [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Onboarding Banner alert */}
      {showOnboardingBanner && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-6 bg-gradient-to-r from-warning/20 via-accent/15 to-transparent border border-warning/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-warning/20 flex items-center justify-center text-warning border border-warning/30 flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Complete your onboarding profile!</h3>
              <p className="text-sm text-muted">
                To tailor custom questions to your target job, please complete the onboarding profile wizard.
              </p>
            </div>
          </div>
          <Link to="/app/onboarding">
            <Button size="sm" className="flex items-center gap-2">
              Onboard Now <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      )}

      {/* Welcome & Quick actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Hi, {user?.name || "Candidate"} 👋
          </h1>
          <p className="text-muted mt-1">
            {showOnboardingBanner
              ? "Get started by completing your profile and uploading a resume."
              : `Preparing for: ${user?.targetJobRole || "Software Developer"}`}
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/app/resumes">
            <Button variant="secondary" className="flex items-center gap-2">
              <FileText className="w-4 h-4" /> Upload Resume
            </Button>
          </Link>
          <Link to="/app/quiz">
            <Button className="flex items-center gap-2">
              <Brain className="w-4 h-4" /> Take Quiz
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          {
            title: "Total Assessments",
            val: stats?.totalAssessments || 0,
            icon: CheckCircle2,
            color: "text-accent-secondary bg-accent-secondary/10 border-accent-secondary/20",
          },
          {
            title: "Average Score",
            val: `${stats?.averageScore || 0}%`,
            icon: Percent,
            color: "text-accent bg-accent/10 border-accent/20",
          },
          {
            title: "Interview Readiness",
            val: `${stats?.interviewReadiness || 0}%`,
            icon: Sparkles,
            color: "text-success bg-success/10 border-success/20",
          },
          {
            title: "Skill Growth Rate",
            val: `+${stats?.skillGrowth || 0}%`,
            icon: TrendingUp,
            color: "text-warning bg-warning/10 border-warning/20",
          },
        ].map((m, i) => (
          <Card key={i} className="p-6 space-y-4">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-muted tracking-wider uppercase">
                {m.title}
              </span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${m.color}`}>
                <m.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-white">{m.val}</p>
          </Card>
        ))}
      </div>

      {/* Charts & Details section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Performance chart */}
        <Card className="lg:col-span-2 p-6 flex flex-col justify-between min-h-[350px]">
          <CardHeader className="p-0 mb-4">
            <h3 className="text-lg font-bold">Score History Trend</h3>
            <p className="text-xs text-muted">A representation of quiz scores over time</p>
          </CardHeader>
          <div className="flex-1 w-full min-h-[220px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFB300" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FFB300" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" />
                  <XAxis dataKey="name" stroke="#6B7280" fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#6B7280" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#171717",
                      borderColor: "#2A2A2A",
                      borderRadius: "12px",
                      color: "#FFF",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#FFB300"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#scoreColor)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted space-y-2">
                <Brain className="w-8 h-8 opacity-40 animate-pulse" />
                <p className="text-xs">No quiz sessions evaluated yet.</p>
              </div>
            )}
          </div>
        </Card>

        {/* Recent sessions */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold mb-4">Recent Sessions</h3>
            <div className="space-y-4">
              {stats?.recentSessions && stats.recentSessions.length > 0 ? (
                stats.recentSessions.slice(0, 5).map((s, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-border/40 last:border-0">
                    <div className="space-y-1">
                      <p className="text-sm font-bold capitalize">
                        {s.difficulty.toLowerCase()} Assessment
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(s.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      {s.status === "EVALUATED" || s.score !== null ? (
                        <Badge variant={s.score && s.score >= 70 ? "success" : "warning"}>
                          {s.score}%
                        </Badge>
                      ) : (
                        <Badge variant="default">{s.status.toLowerCase()}</Badge>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-muted space-y-2">
                  <p>No recent activity logs.</p>
                </div>
              )}
            </div>
          </div>
          {stats?.recentSessions && stats.recentSessions.length > 5 && (
            <Link to="/app/quiz" className="block text-center text-xs text-accent hover:text-accent-hover font-semibold pt-4">
              View All Quizzes
            </Link>
          )}
        </Card>
      </div>
    </div>
  );
}
