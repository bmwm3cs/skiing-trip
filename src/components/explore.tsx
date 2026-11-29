"use client";

import { formatMoney } from "@/lib/money";
import { galleryFor } from "@/data/destinations";
import { useCopy, usePlaces } from "@/i18n/locale";
import { destinationComplete, ratedCount } from "@/lib/progress";
import { ArrowRight, Check, ChevronRight, Plane, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCurrency } from "./currency";
import { useTrip } from "./trip-context";
import { Card, Chip, SectionTitle } from "./ui";

const filters = ["all", "todo", "rated"] as const;

export function Explore() {
  const { code, state } = useTrip();
  const { currency } = useCurrency();
  const copy = useCopy();
  const places = usePlaces();
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const done = ratedCount(state.yourRatings);
  const submitted = state.members.filter((member) => member.submitted).length;
  const canSubmit = done === 4 && state.you && !state.you.submitted && state.status === "voting";
  const shown = places.filter((destination) => {
    const rated = destinationComplete(state.yourRatings, destination.slug);
    return filter === "all" || (filter === "rated" ? rated : !rated);
  });

  return (
    <div className="space-y-8">
      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">
              {state.status === "revealed" ? copy.votingClosed : copy.submittedOf(submitted, state.expectedMembers)}
            </p>
            <h2 className="mt-1 text-xl font-semibold leading-snug">
              {state.status === "revealed" ? copy.groupWinner : state.you?.submitted ? copy.ratingsIn : copy.lookAround}
            </h2>
          </div>
          <div className="flex -space-x-2">
            {state.members.map((member) => (
              <span
                key={member.id}
                title={member.name}
                className={`grid h-9 w-9 place-items-center rounded-full text-xs font-semibold ring-2 ring-white ${member.submitted ? "bg-ink text-white" : "bg-soft text-foreground"}`}
              >
                {member.name.charAt(0).toUpperCase()}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex flex-1 gap-1">
            {places.map((destination) => (
              <span
                key={destination.slug}
                className={`h-1.5 flex-1 rounded-full ${destinationComplete(state.yourRatings, destination.slug) ? "bg-ink" : "bg-line"}`}
              />
            ))}
          </div>
          <span className="text-xs font-medium text-muted">{copy.ratedOf(done)}</span>
        </div>
        {canSubmit ? (
          <Link
            href={`/t/${code}/rate`}
            className="mt-4 flex h-12 items-center justify-between rounded-full bg-ink pl-5 pr-1.5 text-sm font-semibold text-white"
          >
            {copy.submitRatings}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
              <ArrowRight size={16} className="rtl:rotate-180" />
            </span>
          </Link>
        ) : state.status === "revealed" ? (
          <Link
            href={`/t/${code}/results`}
            className="mt-4 flex h-12 items-center justify-between rounded-full bg-ink pl-5 pr-1.5 text-sm font-semibold text-white"
          >
            {copy.seeResult}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
              <ArrowRight size={16} className="rtl:rotate-180" />
            </span>
          </Link>
        ) : null}
      </Card>

      <section>
        <SectionTitle>{copy.selectTrip}</SectionTitle>
        <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
          {filters.map((key) => (
            <Chip key={key} active={filter === key} onClick={() => setFilter(key)}>
              {copy.filters[key]}
            </Chip>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="mt-6 rounded-3xl bg-white/60 px-5 py-8 text-center text-sm text-muted">
            {filter === "rated" ? copy.nothingRated : copy.allRated}
          </p>
        ) : null}
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {shown.map((destination) => {
            const photo = galleryFor(destination.slug)[0];
            const rated = destinationComplete(state.yourRatings, destination.slug);
            return (
              <Link
                key={destination.slug}
                href={`/t/${code}/d/${destination.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-[32px] bg-ink shadow-card sm:aspect-[5/5]"
              >
                {photo ? (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    priority={destination.aiRanking === 1}
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/10" />
                <div className="absolute inset-x-4 top-4 flex items-start justify-between">
                  <span className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold backdrop-blur-md">
                    {copy.researchPick(destination.aiRanking)}
                  </span>
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full backdrop-blur-md ${rated ? "bg-white text-ink" : "bg-white/20 text-white ring-1 ring-white/40"}`}
                    aria-label={rated ? copy.rated : copy.notRated}
                  >
                    {rated ? <Check size={18} strokeWidth={2.5} /> : <Star size={17} />}
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <div className="px-1">
                    <p className="text-sm text-white/75">
                      {destination.flag} {destination.country}
                    </p>
                    <h3 className="text-[28px] font-semibold leading-tight">{destination.name}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-white/15 px-2.5 py-1 ring-1 ring-white/20 backdrop-blur-md">
                        {formatMoney(destination.prices.total, currency)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-white/75">
                        <Plane size={12} /> {destination.travel.flightSummary}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex h-14 items-center justify-between rounded-full bg-black/35 pl-6 pr-1.5 ring-1 ring-white/10 backdrop-blur-md">
                    <span className="text-sm font-medium">{copy.seeMore}</span>
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                      <ChevronRight size={20} className="rtl:rotate-180" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
