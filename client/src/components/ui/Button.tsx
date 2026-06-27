import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none",
          {
            primary:
              "bg-accent text-black hover:bg-accent-hover shadow-glow-amber",
            secondary:
              "bg-transparent text-accent border border-accent/40 hover:bg-accent/10",
            danger:
              "bg-danger/20 text-danger border border-danger/30 hover:bg-danger/30",
            ghost:
              "bg-transparent text-muted hover:text-white hover:bg-white/5",
          }[variant],
          {
            sm: "px-3 py-1.5 text-xs",
            md: "px-6 py-3 text-sm",
            lg: "px-8 py-4 text-base",
          }[size],
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
export { Button };
