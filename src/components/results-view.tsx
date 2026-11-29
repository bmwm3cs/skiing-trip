"use client";

import { closeVotingAction } from "@/app/actions";
import { criteria } from "@/data/criteria";
import { galleryFor } from "@/data/destinations";
import { translateError } from "@/i18n/messages";
import { useCopy, useLocale, usePlaces } from "@/i18n/locale";
import { computeResults, personalScore, topCriteria, type Ballot } from "@/lib/scoring";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Circle, Lock, MessageCircle, Trophy } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { useTrip } from "./trip-context";
import { Button, Chip, cn } from "./ui";

export function ResultsView() {
  const trip = useTrip();
  const revealed = trip.state.status === "revealed";
  const refresh = trip.refresh;

  useEffect(() => {
    if (revealed) return;
    const timer = window.setInterval(() => {
      void refresh();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [revealed, refresh]);

  if (!revealed) return <Waiting />;
  return <Revealed />;
}

function Waiting() {
  const trip = useTrip();
  const copy = useCopy();
  const { locale } = useLocale();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const submitted = trip.state.members.filter((member) => member.submitted).length;

  const progress = Math.round((submitted / Math.max(trip.state.expectedMembers, 1)) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-[32px] bg-ink p-6 text-white shadow-float">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <Lock size={12} /> {copy.stillVoting}
          </span>
          <span className="text-sm tabular-nums text-white/60">
            {submitted}/{trip.state.expectedMembers}
          </span>
        </div>
        <h2 className="mt-5 text-[28px] font-semibold leading-tight">{copy.scoresHidden}</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/65">{copy.scoresHiddenBody}</p>
        <div className="mt-5 h-2 rounded-full bg-white/10">
          <div className="h-2 rounded-full bg-white transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <section>
        <h3 className="text-lg font-semibold">{copy.theGroup}</h3>
        <ul className="mt-3 space-y-2">
          {trip.state.members.map((member) => (
            <li key={member.id} className="flex items-center gap-3 rounded-[24px] bg-white p-2.5 pr-4 shadow-card">
              <span
                className={cn(
                  "grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold",
                  member.submitted ? "bg-ink text-white" : "bg-soft text-foreground",
                )}
              >
                {member.name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  {member.name}
                  {member.isYou ? <span className="font-normal text-muted"> {copy.you}</span> : null}
                </span>
                {member.isOrganizer ? <span className="text-xs text-muted">{copy.organizer}</span> : null}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold",
                  member.submitted ? "bg-emerald-50 text-good" : "bg-soft text-muted",
                )}
              >
                {member.submitted ? <Check size={13} strokeWidth={3} /> : <Circle size={12} />}
                {member.submitted ? copy.submitted : copy.rating}
              </span>
            </li>
          ))}
          {Array.from({ length: Math.max(0, trip.state.expectedMembers - trip.state.members.length) }, (_, index) => (
            <li key={`empty-${index}`} className="flex items-center gap-3 rounded-[24px] border-2 border-dashed border-line p-2.5 pr-4">
              <span className="h-11 w-11 rounded-full bg-white/60" />
              <span className="text-sm text-muted">
                {copy.waitingJoin(trip.code)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {trip.state.you?.isOrganizer ? (
        <div className="rounded-[28px] bg-white p-5 shadow-card">
          {confirm ? (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed">{copy.earlyBody}</p>
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="ghost" onClick={() => setConfirm(false)}>
                  {copy.keepWaiting}
                </Button>
                <Button
                  disabled={pending}
                  onClick={async () => {
                    setPending(true);
                    const result = await closeVotingAction({ code: trip.code, token: trip.token });
                    setPending(false);
                    if (!result.ok) {
                      setError(translateError(result.error, locale));
                      return;
                    }
                    trip.apply(result);
                  }}
                >
                  {pending ? copy.closing : copy.endNow}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{copy.cantWait}</p>
                <p className="text-sm text-muted">{copy.youAreOrganizer}</p>
              </div>
              <Button variant="soft" onClick={() => setConfirm(true)}>
                {copy.endEarly}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <p className="text-center text-xs text-muted">{copy.checksVotes}</p>
      )}
    </div>
  );
}

function Revealed() {
  const trip = useTrip();
  const copy = useCopy();
  const { locale } = useLocale();
  const places = usePlaces();
  const localizedCriteria = criteria.map((item) => ({
    ...item,
    label: copy.criteria[item.key as keyof typeof copy.criteria].label,
  }));
  const reduceMotion = useReducedMotion();
  const [focus, setFocus] = useState<string | null>(null);

  const ballots: Ballot[] = trip.state.members
    .filter((member) => member.submitted)
    .map((member) => {
      const scores: Ballot["scores"] = {};
      for (const destination of places) {
        scores[destination.slug] = {};
        for (const criterion of localizedCriteria) {
          const row = trip.state.allRatings?.find(
            (rating) =>
              rating.memberId === member.id &&
              rating.destinationSlug === destination.slug &&
              rating.criterionKey === criterion.key,
          );
          if (row) scores[destination.slug][criterion.key] = row.score;
        }
      }
      return { memberId: member.id, memberName: member.name, scores };
    });

  const results = computeResults({
    criteria: localizedCriteria,
    destinations: places.map((destination) => ({
      slug: destination.slug,
      name: destination.name,
      totalMid: destination.prices.totalMid,
    })),
    ballots,
    locale,
  });
  const winner = results.winner;
  const focused = results.ranked.find((item) => item.slug === (focus ?? winner?.slug)) ?? winner;

  useEffect(() => {
    const key = `confetti:${trip.code}`;
    if (window.sessionStorage.getItem(key)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.sessionStorage.setItem(key, "1");
    void import("canvas-confetti").then(({ default: confetti }) => {
      confetti({
        particleCount: 110,
        spread: 72,
        origin: { y: 0.65 },
        colors: ["#1b1c1f", "#ffffff", "#c9c9c4", "#f5b14c"],
      });
    });
  }, [trip.code]);

  if (!winner || !focused) {
    return <p>{copy.noRatings}</p>;
  }

  const strengths = topCriteria(winner);
  const runnerUp = results.ranked[1];
  const podium = [results.ranked[1], results.ranked[0], results.ranked[2]].filter(Boolean);
  const winnerPhoto = galleryFor(winner.slug)[0];

  return (
    <div className="space-y-8">
      <motion.section
        className="relative overflow-hidden rounded-[32px] bg-ink text-white shadow-float"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="relative aspect-[4/5] sm:aspect-[16/9]">
          {winnerPhoto ? (
            <Image src={winnerPhoto.src} alt={winnerPhoto.alt} fill priority className="object-cover" sizes="(max-width: 768px) 100vw, 1100px" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur-md">
            <Trophy size={13} /> {copy.groupPick}
          </span>
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <h2 className="text-[44px] font-semibold leading-none sm:text-6xl">{winner.name}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink">{winner.groupScore} / 100</span>
              {runnerUp ? (
                <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm ring-1 ring-white/20 backdrop-blur-md">
                  {copy.over(Math.round((winner.groupScore - runnerUp.groupScore) * 10) / 10, runnerUp.name)}
                </span>
              ) : null}
            </div>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75">
              {winner.agreement.label}. {winner.agreement.detail}
            </p>
            {results.tieBreak ? <p className="mt-2 text-sm text-white/75">{results.tieBreak}</p> : null}
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-3 items-end gap-2.5">
        {podium.map((item, index) => {
          if (!item) return null;
          const place = index === 1 ? 1 : index === 0 ? 2 : 3;
          const photo = galleryFor(item.slug)[0];
          return (
            <div
              key={item.slug}
              className={cn("relative overflow-hidden rounded-[24px] bg-ink text-white", place === 1 ? "h-44" : place === 2 ? "h-36" : "h-32")}
            >
              {photo ? <Image src={photo.src} alt="" fill className="object-cover opacity-80" sizes="200px" /> : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/10" />
              <span
                className={cn(
                  "absolute left-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full text-xs font-bold",
                  place === 1 ? "bg-white text-ink" : "bg-white/25 backdrop-blur-md",
                )}
              >
                {place}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="truncate text-sm font-semibold leading-tight">{item.name}</p>
                <p className="text-xs text-white/70 tabular-nums">{item.groupScore}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Block title={copy.whereShone(winner.name)}>
          <ul className="space-y-3.5">
            {strengths.map((item) => (
              <li key={item.key}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-foreground/75">{item.label}</span>
                  <span className="font-semibold tabular-nums">{item.average}/10</span>
                </div>
                <div className="h-2 rounded-full bg-soft">
                  <div className="h-2 rounded-full bg-ink" style={{ width: `${item.average * 10}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Block>

        <Block title={copy.groupScores}>
          <ul className="space-y-3.5">
            {results.ranked.map((item, index) => (
              <li key={item.slug}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className={cn(index === 0 ? "font-semibold" : "text-foreground/75")}>{item.name}</span>
                  <span className="font-semibold tabular-nums">{item.groupScore}</span>
                </div>
                <div className="h-2 rounded-full bg-soft">
                  <div className={cn("h-2 rounded-full", index === 0 ? "bg-ink" : "bg-ink/35")} style={{ width: `${item.groupScore}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Block>
      </div>

      <Block title={copy.whoScored} note={copy.whoScoredNote}>
        <div className="-mx-5 overflow-x-auto px-5">
          <table className="min-w-full text-sm">
            <thead>
              <tr>
                <th className="py-2 pe-3 text-start text-xs font-medium text-muted">{copy.person}</th>
                {places.map((destination) => (
                  <th key={destination.slug} className="px-2 py-2 text-right text-xs font-medium text-muted">
                    {destination.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ballots.map((ballot) => {
                const scores = places.map((destination) => ({
                  slug: destination.slug,
                  score: personalScore(ballot.scores[destination.slug] ?? {}, localizedCriteria),
                }));
                const best = Math.max(...scores.map((item) => item.score ?? -1));
                return (
                  <tr key={ballot.memberId} className="border-t border-line">
                    <th className="py-3 pe-3 text-start font-medium">{ballot.memberName}</th>
                    {scores.map((item) => (
                      <td key={item.slug} className="px-2 py-3 text-end tabular-nums">
                        <span className={cn(item.score === best && "rounded-full bg-ink px-2.5 py-1 font-semibold text-white")}>
                          {item.score === null ? "—" : Math.round(item.score)}
                        </span>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Block>

      <Block title={copy.everyQuestion}>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar">
          {results.ranked.map((item) => (
            <Chip key={item.slug} active={focused.slug === item.slug} onClick={() => setFocus(item.slug)}>
              {item.name}
            </Chip>
          ))}
        </div>
        <div className="-mx-5 mt-4 overflow-x-auto px-5">
          <table className="min-w-full text-sm">
            <thead>
              <tr>
                <th className="py-2 pe-3 text-start text-xs font-medium text-muted">{copy.question}</th>
                {ballots.map((ballot) => (
                  <th key={ballot.memberId} className="px-2 py-2 text-end text-xs font-medium text-muted">
                    {ballot.memberName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {localizedCriteria.map((criterion) => (
                <tr key={criterion.key} className="border-t border-line">
                  <th className="py-2.5 pe-3 text-start font-normal text-foreground/80">{criterion.label}</th>
                  {ballots.map((ballot) => (
                    <td key={ballot.memberId} className="px-2 py-2.5 text-end font-semibold tabular-nums">
                      {ballot.scores[focused.slug]?.[criterion.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Block>

      <Notes />

      <p className="px-1 text-xs leading-relaxed text-muted">
        {copy.method}
      </p>
    </div>
  );
}

function Block({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="rounded-[28px] bg-white p-5 shadow-card">
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      {children}
      {note ? <p className="mt-3 text-xs text-muted">{note}</p> : null}
    </section>
  );
}

function Notes() {
  const trip = useTrip();
  const copy = useCopy();
  const places = usePlaces();
  const notes = (trip.state.allRatings ?? []).filter((rating) => rating.note);
  const unique = new Map<string, { name: string; destination: string; note: string }>();
  for (const rating of notes) {
    const key = `${rating.memberId}:${rating.destinationSlug}`;
    if (unique.has(key)) continue;
    const member = trip.state.members.find((item) => item.id === rating.memberId);
    const destination = places.find((item) => item.slug === rating.destinationSlug);
    if (!member || !destination || !rating.note) continue;
    unique.set(key, { name: member.name, destination: destination.name, note: rating.note });
  }
  const list = [...unique.values()];
  if (list.length === 0) return null;
  return (
    <section>
      <h3 className="text-lg font-semibold">{copy.notes}</h3>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {list.map((item) => (
          <li key={`${item.name}-${item.destination}`} className="flex gap-3 rounded-[24px] bg-white p-4 shadow-card">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">
              {item.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 text-sm">
              <p className="flex items-center gap-1.5 font-semibold">
                {item.name} <span className="font-normal text-muted">{copy.noteOn(item.destination)}</span>
              </p>
              <p className="mt-1 leading-relaxed text-foreground/75">
                <MessageCircle size={12} className="mr-1 inline text-muted" />
                {item.note}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
