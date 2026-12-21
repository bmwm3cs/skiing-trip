"use client";

import { closeVotingAction } from "@/app/actions";
import { getPlace, places } from "@/data/places";
import { translateError } from "@/i18n/messages";
import { useCopy, useLocale, useText } from "@/i18n/locale";
import { tally, tieReason } from "@/lib/tally";
import { choices, type Choice } from "@/lib/trip-types";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Circle, Lock, Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePrice } from "./currency";
import { Journey } from "./place-bits";
import { useTrip } from "./trip-context";
import { Button, cn } from "./ui";
import { choiceEmoji } from "./vote-buttons";

export function ResultsView() {
  const trip = useTrip();
  const revealed = trip.state.revealed;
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
  const finished = trip.state.members.filter((member) => member.done).length;
  const progress = Math.round((finished / Math.max(trip.state.expectedMembers, 1)) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="relative overflow-hidden rounded-[32px] bg-ink p-6 text-white shadow-float">
        <div className="absolute inset-0 grid grid-cols-3 opacity-25">
          {places.slice(0, 3).map((place) => (
            <div key={place.slug} className="relative">
              <Image src={place.photos[0].src} alt="" fill className="object-cover" sizes="240px" />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/40" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold">
              <Lock size={12} /> {copy.stillVoting}
            </span>
            <span className="text-sm tabular-nums text-white/60">
              {finished}/{trip.state.expectedMembers}
            </span>
          </div>
          <h2 className="mt-5 text-[28px] font-semibold leading-tight">{copy.votesHidden}</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/65">{copy.votesHiddenBody}</p>
          <div className="mt-5 h-2 rounded-full bg-white/10">
            <div className="h-2 rounded-full bg-white transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <section>
        <h3 className="text-lg font-semibold">{copy.theGroup}</h3>
        <ul className="mt-3 space-y-2">
          {trip.state.members.map((member) => (
            <li key={member.id} className="flex items-center gap-3 rounded-[24px] bg-white p-2.5 pe-4 shadow-card">
              <span
                className={cn(
                  "grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold",
                  member.done ? "bg-ink text-white" : "bg-soft text-foreground",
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
                  member.done ? "bg-emerald-50 text-good" : "bg-soft text-muted",
                )}
              >
                {member.done ? <Check size={13} strokeWidth={3} /> : <Circle size={12} />}
                {member.done ? copy.finished : copy.voting}
              </span>
            </li>
          ))}
          {Array.from({ length: Math.max(0, trip.state.expectedMembers - trip.state.members.length) }, (_, index) => (
            <li key={`empty-${index}`} className="flex items-center gap-3 rounded-[24px] border-2 border-dashed border-line p-2.5 pe-4">
              <span className="h-11 w-11 rounded-full bg-white/60" />
              <span className="text-sm text-muted">{copy.waitingJoin(trip.code)}</span>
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
  const tx = useText();
  const price = usePrice();
  const reduceMotion = useReducedMotion();
  const votes = trip.state.allVotes ?? [];
  const ranked = tally(votes, places);
  const voters = trip.state.members.filter((member) => member.done);
  const nameOf = (id: string) => trip.state.members.find((member) => member.id === id)?.name ?? "?";
  const winner = voters.length > 0 ? getPlace(ranked[0].slug) : undefined;
  const reason = tieReason(ranked[0], ranked[1]);

  useEffect(() => {
    const key = `confetti:phase2:${trip.code}`;
    if (window.sessionStorage.getItem(key)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.sessionStorage.setItem(key, "1");
    void import("canvas-confetti").then(({ default: confetti }) => {
      confetti({ particleCount: 110, spread: 72, origin: { y: 0.65 }, colors: ["#1b1c1f", "#ffffff", "#f43f5e", "#f5b14c"] });
    });
  }, [trip.code]);

  if (!winner) return <p>{copy.noVotes}</p>;

  const second = getPlace(ranked[1]?.slug ?? "");
  const tieText =
    reason && second ? copy.tie[reason](tx(winner.name), tx(second.name)) : null;

  return (
    <div className="space-y-6">
      <motion.section
        className="relative overflow-hidden rounded-[32px] bg-ink text-white shadow-float"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="relative aspect-[4/5] sm:aspect-[16/9]">
          <Image src={winner.photos[0].src} alt={winner.photos[0].alt} fill priority className="object-cover" sizes="(max-width: 768px) 100vw, 1100px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
          <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur-md">
            <Trophy size={13} /> {copy.groupPick}
          </span>
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <h2 className="text-[44px] font-semibold leading-none sm:text-6xl">
              {winner.flag} {tx(winner.name)}
            </h2>
            <p className="mt-2 text-sm text-white/80">{tx(winner.tagline)}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink">{copy.points(ranked[0].points)}</span>
              <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm ring-1 ring-white/20 backdrop-blur-md">
                ✈️ {price(winner.priceOmr)}
              </span>
            </div>
            {tieText ? <p className="mt-3 text-sm text-white/75">{tieText}</p> : null}
            <p className="mt-5 text-xs font-medium text-white/60">{copy.thePlan}</p>
            <div className="mt-1.5">
              <Journey next={winner} dark />
            </div>
          </div>
        </div>
      </motion.section>

      <section className="rounded-[28px] bg-white p-4 shadow-card sm:p-5">
        <h3 className="mb-4 text-lg font-semibold">{copy.ranking}</h3>
        <ol className="space-y-3">
          {ranked.map((row, index) => {
            const place = getPlace(row.slug);
            if (!place) return null;
            return (
              <li key={row.slug}>
                <Link href={`/t/${trip.code}/d/${place.slug}`} className="flex items-center gap-3">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[18px] bg-ink">
                    <Image src={place.photos[0].src} alt="" fill className="object-cover" sizes="56px" />
                    <span
                      className={cn(
                        "absolute start-1 top-1 grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold",
                        index === 0 ? "bg-amber-300 text-ink" : "bg-black/50 text-white",
                      )}
                    >
                      {index + 1}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn("truncate", index === 0 ? "font-semibold" : "font-medium")}>
                        {place.flag} {tx(place.name)}
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">{copy.points(row.points)}</span>
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-sm">
                      {choices.map((choice) =>
                        row[choice].length > 0 ? (
                          <span key={choice} title={row[choice].map(nameOf).join(", ")}>
                            {choiceEmoji[choice]} <span className="tabular-nums text-muted">×{row[choice].length}</span>
                          </span>
                        ) : null,
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="rounded-[28px] bg-white p-4 shadow-card sm:p-5">
        <h3 className="mb-4 text-lg font-semibold">{copy.whoPicked}</h3>
        <div className="-mx-4 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
          <table className="min-w-full text-sm">
            <thead>
              <tr>
                <th className="py-2 pe-3 text-start text-xs font-medium text-muted">{copy.person}</th>
                {ranked.map((row) => {
                  const place = getPlace(row.slug);
                  return (
                    <th key={row.slug} className="px-1 py-2 text-center align-bottom font-normal">
                      {place ? (
                        <span className="flex flex-col items-center gap-1">
                          <span className="relative h-8 w-8 overflow-hidden rounded-full bg-ink">
                            <Image src={place.photos[0].src} alt="" fill className="object-cover" sizes="32px" />
                          </span>
                          <span className="max-w-14 text-[10px] leading-tight text-muted">{tx(place.name)}</span>
                        </span>
                      ) : (
                        row.slug
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {voters.map((member) => (
                <tr key={member.id} className="border-t border-line">
                  <th className="py-2.5 pe-3 text-start font-medium">{member.name}</th>
                  {ranked.map((row) => {
                    const choice = choices.find((item: Choice) => row[item].includes(member.id));
                    return (
                      <td key={row.slug} className="px-1.5 py-2.5 text-center text-xl">
                        {choice ? choiceEmoji[choice] : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="px-1 text-xs leading-relaxed text-muted">{copy.method}</p>
    </div>
  );
}
