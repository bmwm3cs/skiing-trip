"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Confidence } from "@/data/types";
import { useCopy } from "@/i18n/locale";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "soft" | "ghost" }) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40",
        variant === "primary" && "bg-ink text-white shadow-float",
        variant === "soft" && "bg-soft text-foreground",
        variant === "ghost" && "bg-white text-foreground ring-1 ring-line",
        className,
      )}
      {...props}
    />
  );
}

export function IconButton({
  className,
  tone = "glass",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "glass" | "white" | "dark" }) {
  return (
    <button
      type={type}
      className={cn(
        "grid h-11 w-11 shrink-0 place-items-center rounded-full transition active:scale-95",
        tone === "glass" && "bg-white/80 text-foreground backdrop-blur-md",
        tone === "white" && "bg-white text-foreground shadow-card",
        tone === "dark" && "bg-ink text-white",
        className,
      )}
      {...props}
    />
  );
}

export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const copy = useCopy();
  const label =
    confidence === "published" ? copy.confidence.published : confidence === "estimate" ? copy.confidence.estimate : copy.confidence.unconfirmed;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        confidence === "published" && "bg-emerald-50 text-good",
        confidence === "estimate" && "bg-amber-50 text-warn",
        confidence === "unconfirmed" && "bg-soft text-muted",
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function Pill({ children, tone = "soft" }: { children: ReactNode; tone?: "soft" | "white" | "dark" | "glass" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium",
        tone === "soft" && "bg-soft text-foreground",
        tone === "white" && "bg-white text-foreground ring-1 ring-line",
        tone === "dark" && "bg-ink text-white",
        tone === "glass" && "bg-white/20 text-white ring-1 ring-white/25 backdrop-blur-md",
      )}
    >
      {children}
    </span>
  );
}

export function Chip({
  active,
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition",
        active ? "bg-ink text-white" : "bg-white text-foreground/80 ring-1 ring-line",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-[28px] bg-card shadow-card", className)}>{children}</div>;
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <h2 className="text-xl font-semibold">{children}</h2>
      {action}
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

export const fieldClass =
  "min-h-13 w-full rounded-full bg-soft px-5 text-base outline-none ring-ink/80 placeholder:text-muted focus:bg-white focus:ring-2";
