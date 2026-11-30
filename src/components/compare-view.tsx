"use client";

import { compareGroups, compareRows, compareText, winnersFor, type CompareGroup, type CompareRow } from "@/data/compare";
import { formatMoney } from "@/lib/money";
import { destinations, galleryFor } from "@/data/destinations";
import type { Messages } from "@/i18n/messages";
import { useCopy, useLocale, usePlaces } from "@/i18n/locale";
import type { Destination } from "@/data/types";
import { ArrowLeftRight, Check, ChevronDown, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useCurrency } from "./currency";
import { Chip, cn } from "./ui";

type Mode = "versus" | "ranked";

function hintFor(row: CompareRow, copy: Messages): string | null {
  if (row.better === "low") return copy.lowerBetter;
  if (row.better === "high") return copy.higherBetter;
  return null;
}

function cellText(row: CompareRow, destination: Destination, currency: "omr" | "usd", copy: Messages): string {
  const text = compareText(row, destination, currency);
  if (text === "Yes" || text === "No" || text === "Patchy") return copy.words[text];
  return text;
}

function rowLabel(row: CompareRow, copy: Messages): string {
  return row.id in copy.rows ? copy.rows[row.id as keyof Messages["rows"]] : row.label;
}

function photoFor(destination: Destination) {
  return galleryFor(destination.slug)[0];
}

export function CompareView() {
  const copy = useCopy();
  const { locale } = useLocale();
  const places = usePlaces();
  const byRanking = [...places].sort((a, b) => a.aiRanking - b.aiRanking);
  const [mode, setMode] = useState<Mode>("versus");
  const [group, setGroup] = useState<CompareGroup | "all">("all");
  const [leftSlug, setLeftSlug] = useState(byRanking[0].slug);
  const [rightSlug, setRightSlug] = useState(byRanking[1].slug);
  const [picking, setPicking] = useState<"left" | "right" | null>(null);

  const left = places.find((item) => item.slug === leftSlug) ?? byRanking[0];
  const right = places.find((item) => item.slug === rightSlug) ?? byRanking[1];
  const rows = compareRows.filter((row) => group === "all" || row.group === group);

  function choose(side: "left" | "right", slug: string) {
    const other = side === "left" ? rightSlug : leftSlug;
    if (slug === other) {
      setLeftSlug(rightSlug);
      setRightSlug(leftSlug);
    } else if (side === "left") {
      setLeftSlug(slug);
    } else {
      setRightSlug(slug);
    }
    setPicking(null);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold">{copy.compareTitle}</h2>
        <div className="grid grid-cols-2 gap-1 rounded-full bg-white p-1 shadow-card">
          {(
            [
              ["versus", copy.modes.versus],
              ["ranked", copy.modes.ranked],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={cn(
                "rounded-full px-3.5 py-2 text-xs font-semibold transition",
                mode === key ? "bg-ink text-white" : "text-foreground/60",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === "versus" ? (
        <div className="sticky top-0 z-20 -mx-5 bg-background/90 px-5 py-2 backdrop-blur-md md:mx-0 md:px-0">
          <div className="relative grid grid-cols-2 gap-2">
            <PickerTile destination={left} onClick={() => setPicking("left")} />
            <PickerTile destination={right} onClick={() => setPicking("right")} />
            <button
              type="button"
              aria-label={copy.swap}
              onClick={() => {
                setLeftSlug(rightSlug);
                setRightSlug(leftSlug);
              }}
              className="absolute left-1/2 top-3 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full bg-white text-ink shadow-float ring-4 ring-background transition active:scale-90"
            >
              <ArrowLeftRight size={16} />
            </button>
          </div>
        </div>
      ) : null}

      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
        {compareGroups.map((item) => (
          <Chip key={item.id} active={group === item.id} onClick={() => setGroup(item.id)}>
            {copy.groups[item.id === "all" ? "all" : item.id]}
          </Chip>
        ))}
      </div>

      {mode === "versus" ? <Versus left={left} right={right} rows={rows} /> : <Ranked rows={rows} places={places} />}

      {picking ? (
        <PickerSheet
          current={picking === "left" ? leftSlug : rightSlug}
          other={picking === "left" ? rightSlug : leftSlug}
          onPick={(slug) => choose(picking, slug)}
          onClose={() => setPicking(null)}
        />
      ) : null}
    </div>
  );
}

function PickerTile({ destination, onClick }: { destination: Destination; onClick: () => void }) {
  const photo = photoFor(destination);
  return (
    <button type="button" onClick={onClick} className="relative h-24 overflow-hidden rounded-[22px] bg-ink text-left text-white">
      {photo ? <Image src={photo.src} alt="" fill className="object-cover" sizes="50vw" /> : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-1">
        <div className="min-w-0">
          <p className="truncate text-[11px] text-white/70">{destination.country}</p>
          <p className="truncate text-base font-semibold leading-tight">{destination.name}</p>
        </div>
        <ChevronDown size={16} className="mb-0.5 shrink-0 text-white/80" />
      </div>
    </button>
  );
}

function PickerSheet({
  current,
  other,
  onPick,
  onClose,
}: {
  current: string;
  other: string;
  onPick: (slug: string) => void;
  onClose: () => void;
}) {
  const { currency } = useCurrency();
  const copy = useCopy();
  const places = usePlaces();
  const byRanking = [...places].sort((a, b) => a.aiRanking - b.aiRanking);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm md:items-center" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="w-full max-w-md rounded-t-[32px] bg-background p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:rounded-[32px]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line md:hidden" />
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{copy.compareWith}</h3>
          <button type="button" onClick={onClose} aria-label={copy.close} className="grid h-9 w-9 place-items-center rounded-full bg-white">
            <X size={16} />
          </button>
        </div>
        <ul className="space-y-2">
          {byRanking.map((destination) => {
            const photo = photoFor(destination);
            const selected = destination.slug === current;
            return (
              <li key={destination.slug}>
                <button
                  type="button"
                  onClick={() => onPick(destination.slug)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[22px] p-2 pr-4 text-left transition",
                    selected ? "bg-ink text-white" : "bg-white",
                  )}
                >
                  <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-2xl bg-soft">
                    {photo ? <Image src={photo.src} alt="" fill className="object-cover" sizes="64px" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{destination.name}</span>
                    <span className={cn("text-xs", selected ? "text-white/60" : "text-muted")}>
                      {destination.country} · {formatMoney(destination.prices.total, currency)}
                    </span>
                  </span>
                  {selected ? <Check size={18} /> : destination.slug === other ? <span className="text-xs text-muted">{copy.swapLabel}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Versus({ left, right, rows }: { left: Destination; right: Destination; rows: CompareRow[] }) {
  const { currency } = useCurrency();
  const copy = useCopy();
  const pair = [left, right];
  const tally = { [left.slug]: 0, [right.slug]: 0 };
  for (const row of rows) {
    const best = winnersFor(row, pair);
    if (best.length === 1) tally[best[0]] += 1;
  }
  const total = tally[left.slug] + tally[right.slug];
  const leftShare = total === 0 ? 50 : (tally[left.slug] / total) * 100;

  return (
    <div className="space-y-3">
      <div className="rounded-[28px] bg-ink p-5 text-white shadow-float">
        <p className="text-center text-xs text-white/50">{copy.rowsWon}</p>
        <div className="mt-2 flex items-end justify-between">
          <div>
            <p className="text-4xl font-semibold tabular-nums">{tally[left.slug]}</p>
            <p className="text-sm text-white/70">{left.name}</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-semibold tabular-nums">{tally[right.slug]}</p>
            <p className="text-sm text-white/70">{right.name}</p>
          </div>
        </div>
        <div className="mt-4 flex h-2 gap-1 overflow-hidden rounded-full">
          <div className="rounded-full bg-white transition-all" style={{ width: `${leftShare}%` }} />
          <div className="flex-1 rounded-full bg-white/25" />
        </div>
      </div>

      {rows.map((row) => {
        const best = winnersFor(row, pair);
        const hint = hintFor(row, copy);
        return (
          <section key={row.id} className="rounded-[24px] bg-white p-3 shadow-card">
            <div className="flex items-baseline justify-between gap-2 px-1.5 pb-2.5 pt-1">
              <h3 className="text-sm font-semibold">{rowLabel(row, copy)}</h3>
              {hint ? <span className="shrink-0 text-[11px] text-muted">{hint}</span> : null}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {pair.map((destination) => {
                const winner = best.includes(destination.slug);
                return (
                  <div
                    key={destination.slug}
                    className={cn("rounded-[18px] px-3 py-3", winner ? "bg-ink text-white" : "bg-soft")}
                  >
                    <div className="flex items-start gap-2">
                      <p className={cn("min-w-0 flex-1 text-sm leading-snug", winner && "font-semibold")}>
                        {cellText(row, destination, currency, copy)}
                      </p>
                      {winner ? (
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-ink">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      ) : null}
                    </div>
                    {row.bar ? <CostBar destination={destination} inverted={winner} /> : null}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Ranked({ rows, places }: { rows: CompareRow[]; places: Destination[] }) {
  const { currency } = useCurrency();
  const copy = useCopy();
  const byRanking = [...places].sort((a, b) => a.aiRanking - b.aiRanking);
  const wins: Record<string, number> = Object.fromEntries(places.map((item) => [item.slug, 0]));
  for (const row of rows) {
    const best = winnersFor(row, places);
    if (best.length === 1) wins[best[0]] += 1;
  }
  const leaderboard = [...places].sort((a, b) => wins[b.slug] - wins[a.slug]);
  const most = Math.max(1, ...Object.values(wins));

  return (
    <div className="space-y-3">
      <section className="rounded-[28px] bg-ink p-5 text-white shadow-float">
        <p className="text-xs text-white/50">{copy.whoTops}</p>
        <ul className="mt-4 space-y-3">
          {leaderboard.map((destination, index) => (
            <li key={destination.slug} className="flex items-center gap-3">
              <span className="w-24 shrink-0 truncate text-sm font-medium">{destination.name}</span>
              <div className="h-2 flex-1 rounded-full bg-white/10">
                <div
                  className={cn("h-2 rounded-full transition-all", index === 0 ? "bg-white" : "bg-white/45")}
                  style={{ width: `${(wins[destination.slug] / most) * 100}%` }}
                />
              </div>
              <span className="w-6 text-right text-sm font-semibold tabular-nums">{wins[destination.slug]}</span>
            </li>
          ))}
        </ul>
      </section>

      {rows.map((row) => {
        const hint = hintFor(row, copy);
        const ordered =
          row.better === "none"
            ? byRanking
            : [...places].sort((a, b) => {
                const av = row.sortValue(a);
                const bv = row.sortValue(b);
                if (av === null) return 1;
                if (bv === null) return -1;
                return row.better === "low" ? av - bv : bv - av;
              });
        const best = winnersFor(row, places);
        return (
          <section key={row.id} className="rounded-[24px] bg-white p-3 shadow-card">
            <div className="flex items-baseline justify-between gap-2 px-1.5 pb-2 pt-1">
              <h3 className="text-sm font-semibold">{rowLabel(row, copy)}</h3>
              {hint ? <span className="shrink-0 text-[11px] text-muted">{hint}</span> : null}
            </div>
            <ol className="space-y-1">
              {ordered.map((destination, index) => {
                const winner = best.includes(destination.slug);
                const photo = photoFor(destination);
                return (
                  <li
                    key={destination.slug}
                    className={cn("flex items-center gap-3 rounded-[16px] p-1.5 pr-3", winner ? "bg-ink text-white" : "bg-soft/70")}
                  >
                    <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-line">
                      {photo ? <Image src={photo.src} alt="" fill className="object-cover" sizes="36px" /> : null}
                      {row.better !== "none" ? (
                        <span className="absolute inset-0 grid place-items-center bg-black/35 text-xs font-bold text-white">{index + 1}</span>
                      ) : null}
                    </span>
                    <span className="w-20 shrink-0 truncate text-xs font-semibold">{destination.name}</span>
                    <span className={cn("min-w-0 flex-1 text-xs leading-snug", winner ? "text-white/85" : "text-foreground/70")}>
                      {cellText(row, destination, currency, copy)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

const scaleMax = Math.max(...destinations.map((item) => item.prices.total.max ?? item.prices.totalMid));

function CostBar({ destination, inverted }: { destination: Destination; inverted: boolean }) {
  const min = destination.prices.total.min ?? destination.prices.totalMid;
  const max = destination.prices.total.max ?? destination.prices.totalMid;
  const left = (min / scaleMax) * 100;
  const width = Math.max(((max - min) / scaleMax) * 100, 4);
  return (
    <div className={cn("mt-2.5 h-1.5 rounded-full", inverted ? "bg-white/20" : "bg-white")}>
      <div className={cn("h-1.5 rounded-full", inverted ? "bg-white" : "bg-ink")} style={{ marginLeft: `${left}%`, width: `${width}%` }} />
    </div>
  );
}
