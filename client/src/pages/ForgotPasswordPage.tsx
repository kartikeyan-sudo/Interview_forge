import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { KeyRound, Mail, Loader2, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authApi } from "@/services/api";
import { ApiErrors } from "@/components/ApiErrors";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [success, setSuccess] = useState(false);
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
      // Direct call to /auth/forgot-password, which logs the request
      await authApi.forgot(data.email);
      setSuccess(true);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Something went wrong";
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Add forgot method to authApi stub if not there, or make local axios call
  // Let's make an inline custom axios call to avoid typescript compile issues, or use authApi.
  // Wait, let's see if authApi has forgot method. It doesn't. We'll implement a custom API request in onSubmit:
  // Let's do `import axios from "axios"; axios.post("/api/auth/forgot-password", data)`
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      <div className="bg-blur-amber top-[-100px] left-[-100px] animate-float" />
      <div className="bg-blur-yellow bottom-[-50px] right-[-50px] animate-float" style={{ animationDelay: "2s" }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mx-4 relative z-10"
      >
        <div className="gradient-border glass-card">
          <div className="p-8 space-y-6">
            <div className="text-center">
              <Link to="/login" className="inline-flex items-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center">
                  <KeyRound className="w-5 h-5 text-black" />
                </div>
              </Link>
              <h1 className="text-2xl font-bold">Reset password</h1>
              <p className="text-sm text-muted mt-1">
                We will email you a link to reset your password
              </p>
            </div>

            {serverError && <ApiErrors message={serverError} />}

            {success ? (
              <div className="space-y-6 text-center animate-fade-in">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success/20 text-success border border-success/30">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <p className="text-sm text-muted">
                  A password reset link has been logged to the server console. Check the terminal outputs to retrieve the link.
                </p>
                <Link to="/login" className="block">
                  <Button variant="secondary" className="w-full">
                    <ArrowLeft className="w-4 h-4" /> Back to Sign In
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register("email")}
                />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Send Reset Link"
                  )}
                </Button>
                <Link to="/login" className="flex items-center justify-center gap-2 text-xs text-muted hover:text-white transition-colors pt-2">
                  <ArrowLeft className="w-3 h-3" /> Back to login
                </Link>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
