import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/util";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  icon?: ReactNode;
}

export function Button({
  variant = "secondary",
  size = "md",
  icon,
  className,
  children,
  ...props
}: ButtonProps) {
  const variants: Record<ButtonVariant, string> = {
    primary: "btn-primary",
    secondary: "btn-secondary",
    ghost: "btn-ghost",
    danger: "btn-danger",
  };
  return (
    <button
      className={cn(variants[variant], size === "sm" && "px-2.5 py-1 text-[12px]", className)}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className={cn("text-[13px] font-medium", disabled ? "text-slate-500" : "text-slate-100")}>{label}</div>
        {description ? <div className="mt-0.5 text-[11px] leading-4 text-slate-400">{description}</div> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors",
          checked
            ? "border-accent/40 bg-accent/80"
            : "border-white/15 bg-white/10",
          disabled && "cursor-not-allowed opacity-40",
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow transition-all",
            checked ? "left-6" : "left-1",
          )}
        />
      </button>
    </div>
  );
}

export function Progress({
  value,
  tone = "accent",
  className,
  showShimmer = true,
}: {
  value: number;
  tone?: "accent" | "warn" | "danger" | "accent2";
  className?: string;
  showShimmer?: boolean;
}) {
  const colors = {
    accent: "bg-accent",
    warn: "bg-warn",
    danger: "bg-danger",
    accent2: "bg-accent2",
  };
  return (
    <div
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-black/50 ring-1 ring-inset ring-white/10", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
    >
      <div
        className={cn("relative h-full rounded-full transition-[width] duration-150 ease-out", colors[tone])}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      >
        {showShimmer && value > 0 && value < 100 ? (
          <span className="anim-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        ) : null}
      </div>
    </div>
  );
}

export function SegBar({ level, className }: { level: number; className?: string }) {
  return (
    <div className={cn("flex items-center gap-1", className)} aria-label={`Difficulty ${level} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "h-1.5 w-4 rounded-full",
            i <= level
              ? level >= 4
                ? "bg-danger/80"
                : level >= 3
                  ? "bg-warn/80"
                  : "bg-accent/80"
              : "bg-white/10",
          )}
        />
      ))}
    </div>
  );
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: string }) {
  return (
    <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
      <div className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">{label}</div>
      <div className={cn("mt-1 text-lg font-semibold tabular-nums", tone ?? "text-slate-100")}>{value}</div>
    </div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-white/[0.07]", className)} />;
}

export function EmptyHint({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-white/10 px-4 py-6 text-center text-[12px] text-slate-500">
      {children}
    </div>
  );
}
