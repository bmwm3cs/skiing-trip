"use client";

import { airports } from "@/data/places";
import type { FlightLeg, Place } from "@/data/types";
import { useCopy, useText } from "@/i18n/locale";
import { Check, Plane } from "lucide-react";
import { Fragment } from "react";
import { cn } from "./ui";

export function useDuration(): (minutes: number) => string {
  const copy = useCopy();
  return (minutes: number) => copy.duration(Math.floor(minutes / 60), minutes % 60);
}

export function VibeChips({ place, tone = "soft", className }: { place: Place; tone?: "soft" | "glass"; className?: string }) {
  const tx = useText();
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {place.vibe.map((item) => (
        <span
          key={item.emoji}
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
            tone === "soft" ? "bg-soft text-foreground" : "bg-white/20 text-white ring-1 ring-white/25 backdrop-blur-md",
          )}
        >
          <span aria-hidden>{item.emoji}</span>
          {tx(item.label)}
        </span>
      ))}
    </div>
  );
}

export function WeatherChip({ place, className }: { place: Place; className?: string }) {
  const copy = useCopy();
  return (
    <span
      title={copy.januaryWeather}
      className={cn("inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800", className)}
    >
      <span aria-hidden>{place.weather.emoji}</span>~{place.weather.tempC}°C
    </span>
  );
}

function stopsLabel(stops: string[], copy: ReturnType<typeof useCopy>, tx: ReturnType<typeof useText>): string {
  if (stops.length === 0) return copy.direct;
  return `${copy.stops(stops.length)} · ${copy.via(stops.map((code) => tx(airports[code] ?? { en: code, ar: code })).join(", "))}`;
}

/** One line per leg: "12h · 1 stop". Used on cards and the compare screen. */
export function FlightLine({ leg, label }: { leg: FlightLeg; label: string }) {
  const copy = useCopy();
  const duration = useDuration();
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted">
      <Plane size={12} className={cn("shrink-0", leg.to === "MCT" ? "rotate-90" : "")} />
      <span className="truncate">
        <span className="font-medium text-foreground/80">{label}</span> · {duration(leg.minutes)} ·{" "}
        {leg.stops.length === 0 ? copy.direct : copy.stops(leg.stops.length)}
      </span>
    </p>
  );
}

/** A visual route: Almaty ✈ Bangkok ✈ Phnom Penh, with the time and stops under it. */
export function FlightRoute({ leg, label }: { leg: FlightLeg; label: string }) {
  const copy = useCopy();
  const tx = useText();
  const duration = useDuration();
  const points = [leg.from, ...leg.stops, leg.to];
  return (
    <div className="rounded-[22px] bg-soft p-4">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{label}</span>
        <span className="font-semibold text-foreground">{duration(leg.minutes)}</span>
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        {points.map((code, index) => {
          const isStop = index > 0 && index < points.length - 1;
          return (
            <Fragment key={`${code}-${index}`}>
              {index > 0 ? (
                <span className="flex flex-1 items-center gap-1 text-muted">
                  <span className="h-px flex-1 border-t border-dashed border-foreground/25" />
                  <Plane size={13} className="rtl:-scale-x-100" />
                  <span className="h-px flex-1 border-t border-dashed border-foreground/25" />
                </span>
              ) : null}
              <span className={cn("flex flex-col items-center", isStop ? "text-muted" : "")}>
                <span className={cn("font-semibold tracking-wide", isStop ? "text-xs" : "text-base")}>{code}</span>
                <span className="max-w-20 truncate text-[11px] text-muted">{tx(airports[code] ?? { en: code, ar: code })}</span>
              </span>
            </Fragment>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">{stopsLabel(leg.stops, copy, tx)}</p>
    </div>
  );
}

/** Muscat → Almaty (done) → next stop → Muscat. */
export function Journey({ next, dark = false }: { next?: Place | null; dark?: boolean }) {
  const copy = useCopy();
  const tx = useText();
  const staying = next?.slug === "almaty";
  const stops: { key: string; label: string; state: "home" | "done" | "next" }[] = staying
    ? [
        { key: "mct", label: copy.muscat, state: "home" },
        { key: "ala", label: `🇰🇿 ${copy.almaty}`, state: "next" },
        { key: "home", label: copy.muscat, state: "home" },
      ]
    : [
        { key: "mct", label: copy.muscat, state: "home" },
        { key: "ala", label: `🇰🇿 ${copy.almaty}`, state: "done" },
        { key: "next", label: next ? `${next.flag} ${tx(next.name)}` : "?", state: "next" },
        { key: "home", label: copy.muscat, state: "home" },
      ];
  return (
    <ol className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
      {stops.map((stop, index) => (
        <Fragment key={stop.key}>
          {index > 0 ? (
            <li aria-hidden className={cn("shrink-0 text-xs", dark ? "text-white/40" : "text-foreground/30")}>
              <span className="rtl:hidden">→</span>
              <span className="hidden rtl:inline">←</span>
            </li>
          ) : null}
          <li
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
              stop.state === "done" && "bg-emerald-500 text-white",
              stop.state === "next" && (next ? "bg-amber-300 text-ink" : "border border-dashed border-amber-400 bg-amber-50 px-3 text-amber-800"),
              stop.state === "home" && (dark ? "bg-white/15 text-white" : "bg-white text-foreground/70 ring-1 ring-line"),
            )}
          >
            {stop.state === "done" ? <Check size={12} strokeWidth={3} /> : null}
            {stop.label}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
