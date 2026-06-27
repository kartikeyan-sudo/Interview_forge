import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { ApiErrors } from "@/components/ApiErrors";

const schema = z.object({
  college: z.string().min(2, "College name is required"),
  degree: z.string().min(2, "Degree name is required"),
  currentYear: z.string().min(1, "Academic year is required"),
  experienceLevel: z.string().min(2, "Experience level details are required"),
  targetJobRole: z.string().min(2, "Target job role is required"),
  skillsInput: z.string().min(2, "At least one skill is required"),
  techsInput: z.string().min(2, "At least one technology is required"),
  careerGoal: z.string().min(5, "Tell us a bit about your career goal"),
});

type FormData = z.infer<typeof schema>;

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setServerError("");
    setLoading(true);
    try {
      // Split comma separated lists into string arrays
      const skills = data.skillsInput.split(",").map((s) => s.trim()).filter(Boolean);
      const technologies = data.techsInput.split(",").map((t) => t.trim()).filter(Boolean);

      const res = await authApi.updateProfile({
        college: data.college,
        degree: data.degree,
        currentYear: data.currentYear,
        experienceLevel: data.experienceLevel,
        targetJobRole: data.targetJobRole,
        skills,
        technologies,
        careerGoal: data.careerGoal,
      });

      setUser(res.data.data);
      navigate("/app", { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to update profile";
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="bg-blur-amber top-[10%] left-[20%] animate-pulse_slow" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8 relative z-10"
      >
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-accent to-accent-secondary text-black font-bold">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-black tracking-tight">Complete Your Profile</h1>
          <p className="text-muted max-w-md mx-auto">
            Tell us about your background so that our AI can forge perfect interview questions and roadmaps for you.
          </p>
        </div>

        <div className="gradient-border glass-card p-8">
          {serverError && (
            <div className="mb-6">
              <ApiErrors message={serverError} />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="College / University"
                placeholder="e.g. IIT Madras"
                error={errors.college?.message}
                {...register("college")}
              />
              <Input
                label="Degree / Major"
                placeholder="e.g. B.Tech Computer Science"
                error={errors.degree?.message}
                {...register("degree")}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Current Year / Status"
                placeholder="e.g. 3rd Year, Graduated"
                error={errors.currentYear?.message}
                {...register("currentYear")}
              />
              <Input
                label="Target Job Role"
                placeholder="e.g. Frontend Developer"
                error={errors.targetJobRole?.message}
                {...register("targetJobRole")}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Experience Level"
                placeholder="e.g. Fresher, 2 Years Experience"
                error={errors.experienceLevel?.message}
                {...register("experienceLevel")}
              />
              <div className="space-y-1.5">
                <Input
                  label="Skills (comma separated)"
                  placeholder="e.g. React, Node.js, Python"
                  error={errors.skillsInput?.message}
                  {...register("skillsInput")}
                />
              </div>
            </div>

            <Input
              label="Technologies (comma separated)"
              placeholder="e.g. Git, Docker, Postgres, AWS"
              error={errors.techsInput?.message}
              {...register("techsInput")}
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-muted">
                Career Goal & Objectives
              </label>
              <textarea
                rows={3}
                placeholder="Describe your short-term and long-term career aspirations..."
                className={`w-full rounded-xl bg-background-secondary border px-4 py-3 text-white placeholder-muted/60 outline-none transition-all duration-200 ${
                  errors.careerGoal
                    ? "border-danger/60 focus:border-danger focus:ring-1 focus:ring-danger/30"
                    : "border-border focus:border-accent/60 focus:ring-1 focus:ring-accent/30"
                }`}
                {...register("careerGoal")}
              />
              {errors.careerGoal && (
                <p className="text-xs text-danger">{errors.careerGoal.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full flex justify-center items-center gap-2" disabled={loading}>
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Save & Continue <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
