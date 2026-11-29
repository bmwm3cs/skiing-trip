"use client";

import { saveRatingsAction, submitRatingsAction } from "@/app/actions";
import { criteria } from "@/data/criteria";
import { galleryFor } from "@/data/destinations";
import { factFor } from "@/data/facts";
import { translateError } from "@/i18n/messages";
import { useCopy, useLocale, usePlaces } from "@/i18n/locale";
import { useCurrency } from "./currency";
import { personalScore } from "@/lib/scoring";
import { scoreWord } from "@/lib/progress";
import type { RatingDTO } from "@/lib/trip-types";
import type { Destination } from "@/data/types";
import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useTrip } from "./trip-context";
import { Button, Card, cn } from "./ui";

type Draft = Record<string, { scores: Record<string, number>; note: string }>;

function draftFrom(ratings: RatingDTO[], places: Destination[]): Draft {
  const draft: Draft = {};
  for (const destination of places) {
    const rows = ratings.filter((rating) => rating.destinationSlug === destination.slug);
    const scores: Record<string, number> = {};
    for (const row of rows) scores[row.criterionKey] = row.score;
    draft[destination.slug] = { scores, note: rows.find((row) => row.note)?.note ?? "" };
  }
  return draft;
}

function questionDone(draft: Draft, key: string, places: Destination[]): boolean {
  return places.every((item) => typeof draft[item.slug]?.scores[key] === "number");
}

export function RateFlow() {
  const trip = useTrip();
  const router = useRouter();
  const params = useSearchParams();
  const copy = useCopy();
  const { locale } = useLocale();
  const places = usePlaces();
  const focus = params.get("destination");
  const [draft, setDraft] = useState<Draft>(() => draftFrom(trip.state.yourRatings, places));
  const [step, setStep] = useState(() => {
    const initial = draftFrom(trip.state.yourRatings, places);
    const open = criteria.findIndex((criterion) => !questionDone(initial, criterion.key, places));
    return open === -1 ? criteria.length : open;
  });
  const draftRef = useRef(draft);
  const [status, setStatus] = useState<"saving" | "saved" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const timers = useRef<Record<string, number>>({});
  const closed = trip.state.status === "revealed";
  const { currency } = useCurrency();

  useEffect(() => {
    const active = timers.current;
    return () => {
      for (const timer of Object.values(active)) window.clearTimeout(timer);
    };
  }, []);

  const review = step >= criteria.length;
  const criterion = criteria[Math.min(step, criteria.length - 1)];

  function go(next: number) {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function update(slug: string, recipe: (current: Draft[string]) => Draft[string]) {
    const next = recipe(draftRef.current[slug]);
    const merged = { ...draftRef.current, [slug]: next };
    draftRef.current = merged;
    setDraft(merged);
    if (closed) return;
    window.clearTimeout(timers.current[slug]);
    timers.current[slug] = window.setTimeout(() => {
      void persist(slug, next);
    }, 400);
  }

  async function persist(slug: string, value: Draft[string]) {
    setStatus("saving");
    const result = await saveRatingsAction({
      code: trip.code,
      token: trip.token,
      destinationSlug: slug,
      scores: value.scores,
      note: value.note,
    });
    if (!result.ok) {
      setError(result.error);
      setStatus(null);
      return;
    }
    trip.apply(result);
    setError(null);
    setStatus("saved");
  }

  const ready = useMemo(() => criteria.every((item) => questionDone(draft, item.key, places)), [draft, places]);
  const answeredQuestions = criteria.filter((item) => questionDone(draft, item.key, places)).length;

  if (closed) {
    return (
      <Card className="p-6">
        <h2 className="text-2xl font-semibold">{copy.closedTitle}</h2>
        <p className="mt-1 text-muted">{copy.closedBody}</p>
        <Button className="mt-5 w-full" onClick={() => router.push(`/t/${trip.code}/results`)}>
          {copy.seeResult} <ArrowRight size={18} className="rtl:rotate-180" />
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <div className="flex items-center justify-between text-xs font-medium text-muted">
          <span>{review ? copy.review : copy.questionOf(step + 1, criteria.length)}</span>
          <span>{status === "saving" ? copy.saving : status === "saved" ? copy.saved : copy.doneOf(answeredQuestions, criteria.length)}</span>
        </div>
        <div className="mt-2 flex gap-1">
          {criteria.map((item, index) => (
            <button
              key={item.key}
              type="button"
              aria-label={copy.questionOf(index + 1, criteria.length) + ": " + copy.criteria[item.key as keyof typeof copy.criteria].label}
              onClick={() => go(index)}
              className={cn(
                "h-1.5 flex-1 rounded-full transition",
                index === step ? "bg-ink" : questionDone(draft, item.key, places) ? "bg-ink/35" : "bg-white",
              )}
            />
          ))}
          <button
            type="button"
            aria-label={copy.review}
            onClick={() => go(criteria.length)}
            className={cn("h-1.5 w-6 rounded-full transition", review ? "bg-ink" : ready ? "bg-ink/35" : "bg-white")}
          />
        </div>
      </div>

      {error ? <p className="rounded-3xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

      {review ? (
        <Review
          draft={draft}
          ready={ready}
          pending={pending}
          submitted={Boolean(trip.state.you?.submitted)}
          onEditQuestion={(index) => go(index)}
          onNote={(slug, note) => update(slug, (current) => ({ scores: current.scores, note }))}
          onSubmit={async () => {
            setPending(true);
            setError(null);
            const result = await submitRatingsAction({ code: trip.code, token: trip.token });
            setPending(false);
            if (!result.ok) {
              setError(translateError(result.error, locale));
              return;
            }
            trip.apply(result);
            router.push(`/t/${trip.code}/results`);
          }}
        />
      ) : (
        <>
          <header>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[26px] font-semibold leading-tight">{copy.criteria[criterion.key as keyof typeof copy.criteria].label}</h2>
              <span className="mt-1.5 shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-semibold" title={copy.weightTitle}>
                ×{criterion.weight}
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{copy.criteria[criterion.key as keyof typeof copy.criteria].hint}</p>
          </header>

          <div className="space-y-3">
            {places.map((destination) => (
              <ScoreRow
                key={`${criterion.key}-${destination.slug}`}
                destination={destination}
                fact={factFor(destination, criterion.key, currency, locale)}
                value={draft[destination.slug]?.scores[criterion.key] ?? null}
                highlighted={focus === destination.slug}
                onChange={(score) =>
                  update(destination.slug, (current) => ({
                    scores: { ...current.scores, [criterion.key]: score },
                    note: current.note,
                  }))
                }
              />
            ))}
          </div>

          <div className="flex gap-2 pt-1">
            <Button variant="ghost" className="w-14 px-0" aria-label={copy.previous} disabled={step === 0} onClick={() => go(step - 1)}>
              <ArrowLeft size={18} className="rtl:rotate-180" />
            </Button>
            <Button className="flex-1" onClick={() => go(step + 1)}>
              {step === criteria.length - 1 ? copy.reviewSubmit : questionDone(draft, criterion.key, places) ? copy.nextQuestion : copy.skip}
              <ArrowRight size={18} className="rtl:rotate-180" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function ScoreRow({
  destination,
  fact,
  value,
  highlighted,
  onChange,
}: {
  destination: Destination;
  fact: string;
  value: number | null;
  highlighted: boolean;
  onChange: (score: number) => void;
}) {
  const copy = useCopy();
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const photo = galleryFor(destination.slug)[0];
  const shown = value ?? 5;
  const fill = `${((shown - 1) / 9) * 100}%`;

  return (
    <section className={cn("rounded-[26px] bg-white p-3.5 shadow-card", highlighted && "ring-2 ring-ink")}>
      <div className="flex items-center gap-3">
        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-soft">
          {photo ? <Image src={photo.src} alt="" fill className="object-cover" sizes="48px" /> : null}
        </span>
        <button type="button" onClick={() => setOpen((current) => !current)} className="min-w-0 flex-1 text-start" aria-expanded={open}>
          <span className="block font-semibold leading-tight">{destination.name}</span>
          <span className="flex items-center gap-1 text-xs text-muted">
            {open ? copy.hideFacts : copy.whatWeKnow}
            <ChevronDown size={12} className={cn("transition", open && "rotate-180")} />
          </span>
        </button>
        <div className="shrink-0 text-right">
          <p className={cn("text-[28px] font-semibold leading-none tabular-nums", value === null && "text-line")}>{value ?? "–"}</p>
          <p className="mt-1 whitespace-nowrap text-[10px] font-medium uppercase tracking-wide text-muted">
            {value === null ? copy.slideToRate : scoreWord(value, locale)}
          </p>
        </div>
      </div>

      {open ? <p className="mt-3 rounded-[18px] bg-soft px-3.5 py-3 text-sm leading-relaxed text-foreground/80">{fact}</p> : null}

      <div className="mt-3 px-1">
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={shown}
          aria-label={copy.scoreFor(destination.name)}
          className={cn("score-range", value === null && "is-empty")}
          style={{ "--fill": fill } as CSSProperties}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (next !== value) navigator.vibrate?.(5);
            onChange(next);
          }}
          onPointerUp={() => {
            if (value === null) onChange(shown);
          }}
          onKeyUp={() => {
            if (value === null) onChange(shown);
          }}
        />
        <div className="mt-1 flex justify-between px-0.5 text-[10px] font-medium text-muted tabular-nums">
          <span>1</span>
          <span>5</span>
          <span>10</span>
        </div>
      </div>
    </section>
  );
}

function Review({
  draft,
  ready,
  pending,
  submitted,
  onEditQuestion,
  onNote,
  onSubmit,
}: {
  draft: Draft;
  ready: boolean;
  pending: boolean;
  submitted: boolean;
  onEditQuestion: (index: number) => void;
  onNote: (slug: string, note: string) => void;
  onSubmit: () => void;
}) {
  const copy = useCopy();
  const places = usePlaces();
  const scored = places
    .map((destination) => ({ destination, score: personalScore(draft[destination.slug]?.scores ?? {}, criteria) }))
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const missing = criteria.map((item, index) => ({ item, index })).filter(({ item }) => !questionDone(draft, item.key, places));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[26px] font-semibold leading-tight">{copy.yourRanking}</h2>
        <p className="mt-1 text-sm text-muted">{copy.rankingBody}</p>
      </div>

      {missing.length > 0 ? (
        <div className="rounded-[24px] bg-amber-50 p-4">
          <p className="text-sm font-semibold text-warn">{copy.stillNeed(missing.length)}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {missing.map(({ item, index }) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onEditQuestion(index)}
                className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold"
              >
                {copy.criteria[item.key as keyof typeof copy.criteria].label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <ol className="space-y-3">
        {scored.map(({ destination, score }, index) => {
          const photo = galleryFor(destination.slug)[0];
          return (
            <li key={destination.slug} className="rounded-[26px] bg-white p-3 shadow-card">
              <div className="flex items-center gap-3">
                <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-[18px] bg-soft">
                  {photo ? <Image src={photo.src} alt="" fill className="object-cover" sizes="64px" /> : null}
                  <span className="absolute left-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] font-bold">{index + 1}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold leading-tight">{destination.name}</span>
                  <span className="text-xs text-muted">{destination.country}</span>
                </span>
                <span className="text-right">
                  <span className="block text-2xl font-semibold leading-none tabular-nums">{score === null ? "–" : Math.round(score)}</span>
                  <span className="text-[10px] text-muted">/ 100</span>
                </span>
              </div>
              <textarea
                className="mt-3 min-h-11 w-full resize-none rounded-[18px] bg-soft px-3.5 py-3 text-sm outline-none placeholder:text-muted focus:bg-white focus:ring-2 focus:ring-ink"
                rows={1}
                maxLength={280}
                value={draft[destination.slug]?.note ?? ""}
                onChange={(event) => onNote(destination.slug, event.target.value)}
                placeholder={copy.notePlaceholder(destination.name)}
              />
            </li>
          );
        })}
      </ol>

      <Button className="w-full" disabled={!ready || pending} onClick={onSubmit}>
        {pending ? copy.submitting : submitted ? copy.updateRatings : copy.submitMine}
        {pending ? null : <Check size={18} />}
      </Button>
    </div>
  );
}
