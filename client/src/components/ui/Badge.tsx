import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "danger" | "warning" | "accent";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        {
          default: "bg-white/10 text-white border border-border",
          success: "bg-success/20 text-success border border-success/30",
          danger: "bg-danger/20 text-danger border border-danger/30",
          warning: "bg-warning/20 text-warning border border-warning/30",
          accent: "bg-accent/20 text-accent border border-accent/30",
        }[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
