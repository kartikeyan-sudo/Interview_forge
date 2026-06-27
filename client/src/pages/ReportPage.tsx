import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Award,
  Sparkles,
  TrendingUp,
  BookOpen,
  Briefcase,
  GraduationCap,
  Download,
  ArrowLeft,
  ChevronRight,
  PlusCircle,
  Lightbulb,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Compass,
} from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { reportApi } from "@/services/api";
import type { Report } from "@/types";
import { ApiErrors } from "@/components/ApiErrors";
import { jsPDF } from "jspdf";

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    reportApi
      .get(id)
      .then((res) => setReport(res.data.data))
      .catch((err) => {
        console.error(err);
        setError("Failed to load interview readiness report");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPDF = async () => {
    if (!report) return;
    setDownloading(true);
    try {
      const doc = new jsPDF();
      let y = 15;

      // Title
      doc.setFontSize(22);
      doc.setTextColor(255, 179, 0); // brand accent color
      doc.text("InterviewForge AI Readiness Report", 14, y);
      y += 12;

      // Metadata
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Report ID: ${report.id}`, 14, y);
      doc.text(`Date generated: ${new Date(report.createdAt).toLocaleDateString()}`, 130, y);
      y += 10;
      doc.line(14, y, 196, y);
      y += 10;

      // Stats
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("Performance Assessment Matrix", 14, y);
      y += 8;
      doc.setFontSize(11);
      doc.text(`Assessment Score: ${report.score}%`, 14, y);
      doc.text(`Interview Readiness Index: ${report.readiness}%`, 100, y);
      y += 12;

      // Strengths & Weaknesses
      const strengthsList: string[] = JSON.parse(report.strengths);
      const weaknessesList: string[] = JSON.parse(report.weaknesses);
      const gapsList: string[] = JSON.parse(report.skillGaps);

      doc.setFontSize(14);
      doc.text("Key Strengths & Growth Areas", 14, y);
      y += 8;
      doc.setFontSize(11);
      doc.text("Core Strengths:", 14, y);
      y += 6;
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      strengthsList.forEach((str) => {
        doc.text(`• ${str}`, 18, y);
        y += 5;
      });
      y += 3;

      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text("Areas for Improvement:", 14, y);
      y += 6;
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      weaknessesList.forEach((wk) => {
        doc.text(`• ${wk}`, 18, y);
        y += 5;
      });
      y += 3;

      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text("Identified Skill Gaps:", 14, y);
      y += 6;
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      gapsList.forEach((gap) => {
        doc.text(`• ${gap}`, 18, y);
        y += 5;
      });
      y += 10;

      // Career Roadmap
      const roadmapList: { phase: string; goal: string; duration: string; topics: string[] }[] = JSON.parse(report.roadmap);
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("Actionable Career Roadmap", 14, y);
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      roadmapList.forEach((phase) => {
        if (y > 270) {
          doc.addPage();
          y = 15;
        }
        doc.text(`${phase.phase} (${phase.duration}) — Goal: ${phase.goal}`, 14, y);
        y += 5;
        doc.text(`Topics: ${phase.topics.join(", ")}`, 18, y);
        y += 8;
      });

      // Save file
      doc.save(`InterviewForge_Readiness_Report_${report.id.slice(0, 8)}.pdf`);
    } catch (err) {
      console.error(err);
      setError("Failed to export PDF file");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-accent border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error && !report) {
    return <ApiErrors message={error} />;
  }

  if (!report) {
    return (
      <Card className="p-8 text-center text-muted">
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-warning" />
        <p>Report details could not be retrieved.</p>
      </Card>
    );
  }

  const strengthsList: string[] = JSON.parse(report.strengths);
  const weaknessesList: string[] = JSON.parse(report.weaknesses);
  const gapsList: string[] = JSON.parse(report.skillGaps);
  const improvementsList: string[] = JSON.parse(report.improvements);
  const roadmapList: { phase: string; goal: string; duration: string; topics: string[] }[] = JSON.parse(report.roadmap);
  const projectsList: string[] = JSON.parse(report.recommendedProjects);
  const certsList: string[] = JSON.parse(report.recommendedCertifications);
  const coursesList: string[] = JSON.parse(report.recommendedCourses);
  const adviceList: string[] = JSON.parse(report.careerAdvice);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Navigation & Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Link to="/app/quiz" className="flex items-center gap-2 text-xs text-muted hover:text-white transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Practice Arena
        </Link>
        <Button onClick={handleDownloadPDF} disabled={downloading} className="flex items-center gap-2">
          {downloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Exporting...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" /> Download PDF Report
            </>
          )}
        </Button>
      </div>

      {error && <ApiErrors message={error} />}

      {/* Hero Header */}
      <div className="gradient-border glass rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-glass relative overflow-hidden">
        <div className="bg-blur-amber top-[-50px] left-[-50px] opacity-20" />
        <div className="space-y-3 text-center md:text-left z-10">
          <Badge variant="accent" className="mb-2">AI-Evaluation Complete</Badge>
          <h1 className="text-3xl font-black tracking-tight">Interview Readiness Analysis</h1>
          <p className="text-sm text-muted">
            Detailed diagnosis of your skills match, conceptual gaps, and recommendations.
          </p>
        </div>

        {/* Score Badges */}
        <div className="flex gap-6 z-10">
          <div className="text-center p-4 bg-white/5 border border-white/10 rounded-2xl min-w-[100px] shadow-glow-amber">
            <span className="text-[10px] text-muted uppercase tracking-wider font-semibold">Test Score</span>
            <p className="text-3xl font-black text-accent mt-1">{report.score}%</p>
          </div>
          <div className="text-center p-4 bg-white/5 border border-white/10 rounded-2xl min-w-[100px] shadow-glow-amber-lg">
            <span className="text-[10px] text-muted uppercase tracking-wider font-semibold">Readiness Index</span>
            <p className="text-3xl font-black text-success mt-1">{report.readiness}%</p>
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses Grids */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Strengths */}
        <Card className="p-6">
          <h3 className="text-base font-bold text-success flex items-center gap-2 mb-4 border-b border-border/40 pb-2">
            <Award className="w-5 h-5" /> Detected Strengths
          </h3>
          <ul className="space-y-3">
            {strengthsList.map((str, idx) => (
              <li key={idx} className="text-sm flex items-start gap-2.5 text-muted leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Weaknesses */}
        <Card className="p-6">
          <h3 className="text-base font-bold text-danger flex items-center gap-2 mb-4 border-b border-border/40 pb-2">
            <AlertCircle className="w-5 h-5" /> Areas of Vulnerability
          </h3>
          <ul className="space-y-3">
            {weaknessesList.map((wk, idx) => (
              <li key={idx} className="text-sm flex items-start gap-2.5 text-muted leading-relaxed">
                <div className="w-4 h-4 rounded-full bg-danger/20 border border-danger/40 flex items-center justify-center flex-shrink-0 text-danger text-[10px] font-bold mt-0.5">
                  !
                </div>
                <span>{wk}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Skill Gaps & Concrete advice */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-base font-bold text-warning flex items-center gap-2 mb-4 border-b border-border/40 pb-2">
            <TrendingUp className="w-5 h-5" /> Heuristic Skill Gaps
          </h3>
          <div className="flex flex-wrap gap-2">
            {gapsList.map((gap, idx) => (
              <Badge key={idx} variant="warning" className="text-xs px-3 py-1">
                {gap}
              </Badge>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-base font-bold text-accent flex items-center gap-2 mb-4 border-b border-border/40 pb-2">
            <Lightbulb className="w-5 h-5" /> Performance Improvements
          </h3>
          <ul className="space-y-2.5">
            {improvementsList.map((imp, idx) => (
              <li key={idx} className="text-sm text-muted leading-relaxed list-disc pl-4">
                {imp}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Actionable Roadmap Timeline */}
      <Card className="p-6 sm:p-8">
        <h3 className="text-base font-bold mb-6 flex items-center gap-2 border-b border-border/40 pb-2">
          <Compass className="w-5 h-5 text-accent" /> Tailored Career Prep Roadmap
        </h3>
        <div className="relative border-l border-border pl-6 space-y-8 ml-4">
          {roadmapList.map((phase, idx) => (
            <div key={idx} className="relative">
              {/* Timeline dot */}
              <div className="absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full bg-background-card border-2 border-accent flex items-center justify-center text-[8px] font-black text-accent" />
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-sm font-black text-white">{phase.phase}</span>
                  <span className="text-xs text-muted flex items-center gap-1.5">
                    Duration: {phase.duration}
                  </span>
                </div>
                <p className="text-sm font-bold text-accent-secondary">{phase.goal}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {phase.topics.map((topic, i) => (
                    <Badge key={i} className="bg-white/5 border border-white/10 text-[10px] px-2 py-0.5 text-muted">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Educational & Professional Resource Recommendations */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Projects */}
        <Card className="p-6">
          <h4 className="text-sm font-bold text-success flex items-center gap-2 mb-4">
            <BookOpen className="w-4.5 h-4.5" /> Recommended Projects
          </h4>
          <ul className="text-xs text-muted space-y-2 list-disc pl-4">
            {projectsList.map((p, idx) => (
              <li key={idx} className="leading-relaxed">{p}</li>
            ))}
          </ul>
        </Card>

        {/* Certifications */}
        <Card className="p-6">
          <h4 className="text-sm font-bold text-warning flex items-center gap-2 mb-4">
            <Briefcase className="w-4.5 h-4.5" /> Certifications
          </h4>
          <ul className="text-xs text-muted space-y-2 list-disc pl-4">
            {certsList.map((c, idx) => (
              <li key={idx} className="leading-relaxed">{c}</li>
            ))}
          </ul>
        </Card>

        {/* Courses */}
        <Card className="p-6">
          <h4 className="text-sm font-bold text-accent flex items-center gap-2 mb-4">
            <GraduationCap className="w-4.5 h-4.5" /> Recommended Courses
          </h4>
          <ul className="text-xs text-muted space-y-2 list-disc pl-4">
            {coursesList.map((c, idx) => (
              <li key={idx} className="leading-relaxed">{c}</li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Professional Career Coach Advice */}
      <Card className="p-6 bg-gradient-to-r from-accent/5 via-accent/10 to-transparent border border-accent/20">
        <h3 className="text-sm font-bold text-accent flex items-center gap-2 mb-3">
          <Sparkles className="w-4.5 h-4.5" /> Career Coach Core Advice
        </h3>
        <ul className="text-xs text-muted space-y-2 list-disc pl-4">
          {adviceList.map((adv, idx) => (
            <li key={idx} className="leading-relaxed">{adv}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
