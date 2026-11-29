"use client";

import { Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LanguageToggle, useCopy, useLocale } from "@/i18n/locale";
import { CurrencyToggle, useCurrency } from "./currency";
import { cn } from "./ui";

export function PreferencesMenu({ className }: { className?: string }) {
  const copy = useCopy();
  const { locale } = useLocale();
  const { currency } = useCurrency();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        aria-label={copy.settings}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-semibold shadow-card transition active:scale-95",
          open && "ring-2 ring-ink/80",
        )}
      >
        <Globe size={15} className="text-muted" />
        <span>{locale === "ar" ? "ع" : "EN"}</span>
        <span className="text-foreground/30">·</span>
        <span>{currency === "omr" ? "OMR" : "$"}</span>
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label={copy.settings}
          className="absolute end-0 top-full z-40 mt-2 w-56 space-y-3 rounded-3xl bg-white p-4 shadow-float"
        >
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted">{copy.language}</p>
            <LanguageToggle className="w-full bg-soft! shadow-none!" />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted">{copy.currency}</p>
            <CurrencyToggle className="w-full bg-soft! shadow-none!" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
