import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "./ui/Button";
import {
  Zap,
  LayoutDashboard,
  FileText,
  BrainCircuit,
  LogOut,
  User,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinks = [
    { path: "/app", name: "Dashboard", icon: LayoutDashboard },
    { path: "/app/resumes", name: "Resumes", icon: FileText },
    { path: "/app/quiz", name: "Practice Quiz", icon: BrainCircuit },
  ];

  const currentPath = location.pathname;

  return (
    <div className="min-h-screen bg-background text-white flex flex-col md:flex-row relative">
      {/* ── Background Blurs ── */}
      <div className="bg-blur-amber top-[-100px] left-[-100px] animate-float opacity-30" />

      {/* ── Mobile Header ── */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 border-b border-border/50 bg-background-secondary/80 backdrop-blur z-20 w-full">
        <Link to="/app" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center">
            <Zap className="w-4 h-4 text-black" />
          </div>
          <span className="font-bold text-md">InterviewForge</span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-muted hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* ── Sidebar (Desktop / Mobile overlay) ── */}
      <aside
        className={`${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 ease-in-out fixed md:sticky top-0 left-0 h-screen w-64 border-r border-border/50 bg-background-secondary/95 md:bg-background-secondary/40 backdrop-blur-xl z-30 flex flex-col justify-between p-6 flex-shrink-0`}
      >
        <div className="space-y-8">
          {/* Logo */}
          <div className="flex items-center justify-between">
            <Link to="/app" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center shadow-glow-amber">
                <Zap className="w-5 h-5 text-black" />
              </div>
              <span className="font-bold text-lg">
                Forge<span className="text-accent">AI</span>
              </span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-muted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = currentPath === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    active
                      ? "bg-accent/10 text-accent border border-accent/20"
                      : "text-muted hover:text-white hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile & Logout */}
        <div className="space-y-4 pt-6 border-t border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center font-bold text-accent">
              {user?.name ? user.name[0].toUpperCase() : <User className="w-4 h-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold truncate">{user?.name || "Candidate"}</p>
              <p className="text-xs text-muted truncate">{user?.email || "loading..."}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start text-danger hover:text-danger hover:bg-danger/10"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <main className="flex-1 p-6 md:p-10 relative z-10 w-full overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
