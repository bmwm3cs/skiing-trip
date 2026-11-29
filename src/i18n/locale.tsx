"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { localizePlace, localizePlaces } from "@/data/localize";
import { destinations, getDestination } from "@/data/destinations";
import type { Destination } from "@/data/types";
import { messagesFor, type Messages } from "./messages";
import { locales, type Locale } from "./types";

const STORAGE_KEY = "snowboard-trip:locale";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "ar" || stored === "en") setLocaleState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "ar" ? "ar" : "en";
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("Language is only available inside the app.");
  return value;
}

export function useCopy(): Messages {
  const { locale } = useLocale();
  return messagesFor(locale);
}

export function usePlaces(): Destination[] {
  const { locale } = useLocale();
  return useMemo(() => localizePlaces(destinations, locale), [locale]);
}

export function usePlace(slug: string): Destination | undefined {
  const { locale } = useLocale();
  const place = getDestination(slug);
  return place ? localizePlace(place, locale) : undefined;
}

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const options = [
  { id: "en" as const, label: "EN" },
  { id: "ar" as const, label: "عربي" },
];

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  const copy = messagesFor(locale);
  return (
    <div
      role="group"
      aria-label={copy.language}
      className={cn("grid shrink-0 grid-cols-2 gap-0.5 rounded-full bg-white p-1 shadow-card", className)}
    >
      {options.map((option) => {
        const active = locale === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(option.id)}
            className={cn(
              "min-w-9 rounded-full px-2.5 py-1.5 text-xs font-semibold transition",
              active ? "bg-ink text-white" : "text-foreground/55",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export { locales };
