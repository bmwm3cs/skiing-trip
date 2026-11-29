"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { MoneyRange } from "@/data/types";
import { formatMoney, type Currency } from "@/lib/money";
import { useCopy } from "@/i18n/locale";
import { cn } from "./ui";

const STORAGE_KEY = "snowboard-trip:currency";

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("omr");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "usd" || stored === "omr") setCurrencyState(stored);
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  return <CurrencyContext.Provider value={{ currency, setCurrency }}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const value = useContext(CurrencyContext);
  if (!value) throw new Error("Currency is only available inside the app.");
  return value;
}

export function useMoneyLabel(range: MoneyRange): string {
  const { currency } = useCurrency();
  return formatMoney(range, currency);
}

const options = [
  { id: "omr" as const, label: "OMR" },
  { id: "usd" as const, label: "$" },
];

export function CurrencyToggle({ className }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  const copy = useCopy();
  return (
    <div
      role="group"
      aria-label={copy.currency}
      className={cn("grid shrink-0 grid-cols-2 gap-0.5 rounded-full bg-white p-1 shadow-card", className)}
    >
      {options.map((option) => {
        const active = currency === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => setCurrency(option.id)}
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
