import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Brain,
  FileText,
  Target,
  TrendingUp,
  Zap,
  BarChart3,
  ChevronRight,
  Play,
  Star,
  Users,
  Award,
  Building2,
  ArrowRight,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" },
  }),
};

const stats = [
  { icon: FileText, value: "50,000+", label: "Assessments", color: "text-accent" },
  { icon: Users, value: "10,000+", label: "Students", color: "text-accent-secondary" },
  { icon: Award, value: "95%", label: "Success Rate", color: "text-success" },
  { icon: Building2, value: "500+", label: "Companies", color: "text-warning" },
];

const features = [
  {
    icon: FileText,
    title: "Resume Analysis",
    desc: "AI extracts skills, projects, technologies, and certifications from your resume in seconds.",
  },
  {
    icon: Brain,
    title: "AI Generated Questions",
    desc: "Personalized interview questions tailored to your profile, skills, and target role.",
  },
  {
    icon: Target,
    title: "Skill Gap Detection",
    desc: "Identify exactly where you stand and what you need to learn to ace interviews.",
  },
  {
    icon: Zap,
    title: "Interview Simulation",
    desc: "Practice with realistic quiz interfaces that mirror actual interview experiences.",
  },
  {
    icon: TrendingUp,
    title: "Personalized Roadmaps",
    desc: "Get a step-by-step career roadmap with recommended projects, certs, and courses.",
  },
  {
    icon: BarChart3,
    title: "Performance Tracking",
    desc: "Track your improvement over time with detailed analytics and score trends.",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "SDE @ Google",
    text: "InterviewForge AI helped me identify gaps I never knew existed. The personalized questions were spot-on for my Google interview prep.",
    avatar: "PS",
  },
  {
    name: "Arjun Patel",
    role: "Frontend Dev @ Stripe",
    text: "The skill gap detection feature is incredible. It told me exactly what to study and I got the offer within 3 weeks of practice.",
    avatar: "AP",
  },
  {
    name: "Sneha Reddy",
    role: "Data Scientist @ Netflix",
    text: "Best interview prep tool I've used. The mock evaluations feel like real feedback from a hiring manager.",
    avatar: "SR",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* ── Animated Background Blurs ── */}
      <div className="bg-blur-amber top-[-100px] left-[-100px] animate-float" />
      <div className="bg-blur-yellow bottom-[-50px] right-[-50px] animate-float" style={{ animationDelay: "3s" }} />

      {/* ── Navbar ── */}
      <nav className="relative z-10 border-b border-border/50">
        <div className="section-container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center">
              <Zap className="w-4 h-4 text-black" />
            </div>
            <span className="font-bold text-lg text-white">
              InterviewForge <span className="text-accent">AI</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Start Free</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative z-10 section-container pt-20 pb-32">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            <motion.div custom={0} variants={fadeUp}>
              <Badge variant="accent">✨ AI-Powered Interview Prep</Badge>
            </motion.div>

            <motion.h1
              custom={1}
              variants={fadeUp}
              className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight tracking-tight"
            >
              Crack Interviews{" "}
              <span className="bg-gradient-to-r from-accent via-accent-secondary to-accent-hover bg-clip-text text-transparent">
                With AI
              </span>
            </motion.h1>

            <motion.p
              custom={2}
              variants={fadeUp}
              className="text-lg text-muted max-w-lg leading-relaxed"
            >
              Upload your resume and let AI generate personalized interview
              questions tailored specifically to your skills and career goals.
            </motion.p>

            <motion.div custom={3} variants={fadeUp} className="flex gap-4 flex-wrap">
              <Link to="/register">
                <Button size="lg">
                  Start Assessment <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button variant="secondary" size="lg">
                <Play className="w-4 h-4" /> Watch Demo
              </Button>
            </motion.div>

            <motion.div
              custom={4}
              variants={fadeUp}
              className="flex items-center gap-3 pt-2"
            >
              <div className="flex -space-x-2">
                {["PS", "AP", "SR", "MK"].map((initials, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-accent/80 to-accent-secondary/80 border-2 border-background flex items-center justify-center text-[10px] font-bold text-black"
                  >
                    {initials}
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted">
                <span className="text-white font-medium">2,400+</span> students
                prepared this month
              </p>
            </motion.div>
          </motion.div>

          {/* ── Dashboard Mockup ── */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
            className="hidden lg:block"
          >
            <div className="glass-card gradient-border p-1 rounded-2xl">
              <div className="bg-background-card rounded-xl p-6 space-y-4">
                {/* Mock top bar */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-danger/80" />
                  <div className="w-3 h-3 rounded-full bg-warning/80" />
                  <div className="w-3 h-3 rounded-full bg-success/80" />
                  <div className="flex-1 h-6 rounded bg-background-secondary/50" />
                </div>
                {/* Mock widgets */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Avg Score", val: "87%" },
                    { label: "Readiness", val: "92%" },
                    { label: "Assessments", val: "12" },
                    { label: "Skill Growth", val: "+18%" },
                  ].map((w) => (
                    <div
                      key={w.label}
                      className="bg-background-secondary/60 rounded-lg p-3 border border-border/50"
                    >
                      <p className="text-[10px] text-muted">{w.label}</p>
                      <p className="text-lg font-bold text-accent">{w.val}</p>
                    </div>
                  ))}
                </div>
                {/* Mock chart */}
                <div className="bg-background-secondary/60 rounded-lg p-4 border border-border/50 h-32 flex items-end gap-1">
                  {[40, 55, 65, 50, 72, 80, 85, 90, 78, 92].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gradient-to-t from-accent to-accent-secondary/60 rounded-t transition-all"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="relative z-10 border-y border-border/50 bg-background-secondary/50">
        <div className="section-container py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center space-y-2"
              >
                <s.icon className={`w-6 h-6 mx-auto ${s.color}`} />
                <p className="text-3xl font-bold text-white">{s.value}</p>
                <p className="text-sm text-muted">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="relative z-10 py-24">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="accent" className="mb-4">Features</Badge>
            <h2 className="text-4xl font-bold mb-4">
              Everything you need to{" "}
              <span className="text-accent">ace interviews</span>
            </h2>
            <p className="text-muted max-w-2xl mx-auto">
              From resume analysis to personalized roadmaps, InterviewForge AI
              covers every aspect of interview preparation.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <div className="glass-card p-6 h-full">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                    <f.icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="relative z-10 py-24 bg-background-secondary/30">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="accent" className="mb-4">Testimonials</Badge>
            <h2 className="text-4xl font-bold">
              Loved by <span className="text-accent">10,000+</span> students
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="glass-card p-6 h-full">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-sm text-muted leading-relaxed mb-6">
                    "{t.text}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center text-xs font-bold text-black">
                      {t.avatar}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{t.name}</p>
                      <p className="text-xs text-muted">{t.role}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative z-10 py-24">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="gradient-border glass-card p-12 text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl font-bold mb-4">
              Ready to crack your dream interview?
            </h2>
            <p className="text-muted mb-8 max-w-lg mx-auto">
              Join thousands of students who have already landed their dream
              jobs with InterviewForge AI.
            </p>
            <Link to="/register">
              <Button size="lg">
                Get Started Free <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-border/50 py-12 bg-background-secondary/50">
        <div className="section-container">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center">
                  <Zap className="w-4 h-4 text-black" />
                </div>
                <span className="font-bold text-lg">InterviewForge AI</span>
              </div>
              <p className="text-sm text-muted">
                AI-powered interview preparation platform for the modern job seeker.
              </p>
            </div>
            {[
              {
                title: "Product",
                links: ["Features", "Pricing", "API", "Changelog"],
              },
              {
                title: "Company",
                links: ["About", "Blog", "Careers", "Contact"],
              },
              {
                title: "Legal",
                links: ["Privacy", "Terms", "Security", "GDPR"],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-semibold text-sm mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-muted hover:text-accent transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border/50 pt-8 text-center text-sm text-muted">
            © {new Date().getFullYear()} InterviewForge AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
