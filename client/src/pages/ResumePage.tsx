import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  Trash2,
  AlertCircle,
  Loader2,
  Calendar,
  Sparkles,
  BookOpen,
  Briefcase,
  Compass,
} from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { resumeApi } from "@/services/api";
import type { Resume } from "@/types";
import { ApiErrors } from "@/components/ApiErrors";

export default function ResumePage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = () => {
    setLoading(true);
    resumeApi
      .list()
      .then((res) => setResumes(res.data.data))
      .catch((err) => {
        console.error(err);
        setError("Failed to fetch resumes");
      })
      .finally(() => setLoading(false));
  };

  const handleUpload = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      await resumeApi.upload(file);
      fetchResumes();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "File upload failed. Only PDF/DOCX accepted.";
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resume?")) return;
    try {
      await resumeApi.delete(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch {
      setError("Failed to delete resume");
    }
  };

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Your Resumes</h1>
        <p className="text-muted mt-1">Upload and manage resumes for AI interview tailoring</p>
      </div>

      {error && <ApiErrors message={error} />}

      {/* Upload Drag & Drop Box */}
      <div
        onClick={triggerFileSelect}
        className="gradient-border glass border-dashed hover:border-accent/40 cursor-pointer rounded-2xl p-10 text-center flex flex-col items-center justify-center space-y-4 transition-all duration-300 shadow-glass"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileChange}
          accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
          className="hidden"
        />
        <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shadow-glow-amber">
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <Upload className="w-6 h-6 animate-float" />
          )}
        </div>
        <div>
          <p className="font-bold text-base text-white">
            {uploading ? "Analyzing resume skills..." : "Click or Drag to Upload Resume"}
          </p>
          <p className="text-xs text-muted mt-1">Accepts PDF & DOCX up to 10MB</p>
        </div>
      </div>

      {/* Resumes List */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      ) : resumes.length === 0 ? (
        <Card className="p-12 text-center text-muted">
          <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-sm">No resumes uploaded yet. Upload one above to get started!</p>
        </Card>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {resumes.map((resume) => {
              const extracted = resume.extractedJson
                ? JSON.parse(resume.extractedJson)
                : null;
              return (
                <motion.div
                  key={resume.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  className="gradient-border glass-card p-1 rounded-2xl"
                >
                  <div className="bg-background-card rounded-xl p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/40 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-base text-white truncate max-w-[250px] sm:max-w-md">
                            {resume.fileName}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-muted mt-0.5">
                            <span>{formatBytes(resume.fileSize)}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(resume.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted">ATS Heuristic Score:</span>
                          <Badge variant={resume.resumeScore && resume.resumeScore >= 70 ? "success" : "warning"}>
                            {resume.resumeScore || 20}/100
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(resume.id)}
                          className="text-danger hover:bg-danger/10 p-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Extracted Details metadata */}
                    {extracted && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                        {/* Skills */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" /> Extracted Skills
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {extracted.skills && extracted.skills.length > 0 ? (
                              extracted.skills.slice(0, 10).map((s: string) => (
                                <Badge key={s} className="bg-white/5 border-white/10 capitalize text-[10px] px-2 py-0.5">
                                  {s}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-muted italic">None detected</span>
                            )}
                          </div>
                        </div>

                        {/* Projects */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-success uppercase tracking-wider flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5" /> Projects Detected
                          </h4>
                          <ul className="text-xs text-muted space-y-1 list-disc pl-4">
                            {extracted.projects && extracted.projects.length > 0 ? (
                              extracted.projects.slice(0, 3).map((p: string, idx: number) => (
                                <li key={idx} className="truncate max-w-[250px]">{p}</li>
                              ))
                            ) : (
                              <li className="italic">None detected</li>
                            )}
                          </ul>
                        </div>

                        {/* Certs & Experience */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-warning uppercase tracking-wider flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5" /> Experience / Certs
                          </h4>
                          <ul className="text-xs text-muted space-y-1 list-disc pl-4">
                            {extracted.experience && extracted.experience.length > 0 && extracted.experience[0] !== "(No experience details detected)" ? (
                              <li className="truncate max-w-[250px]">{extracted.experience[0]}</li>
                            ) : null}
                            {extracted.certifications && extracted.certifications.length > 0 && extracted.certifications[0] !== "(No certifications detected)" ? (
                              <li className="truncate max-w-[250px]">{extracted.certifications[0]}</li>
                            ) : null}
                            {(!extracted.experience || extracted.experience[0] === "(No experience details detected)") &&
                            (!extracted.certifications || extracted.certifications[0] === "(No certifications detected)") ? (
                              <li className="italic">None detected</li>
                            ) : null}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
