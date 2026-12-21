"use client";

import { getPlace, phaseOne, places } from "@/data/places";
import type { Place } from "@/data/types";
import { useCopy, useText } from "@/i18n/locale";
import { tally } from "@/lib/tally";
import { ArrowRight, Check, ChevronRight, Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePrice } from "./currency";
import { Gallery, PhotoTile } from "./gallery";
import { FlightLine, Journey, VibeChips, WeatherChip } from "./place-bits";
import { useTrip } from "./trip-context";
import { choiceEmoji, VoteButtons } from "./vote-buttons";
import { cn } from "./ui";

export function Home() {
  const { code, state } = useTrip();
  const copy = useCopy();
  const picked = places.filter((place) => state.yourVotes[place.slug]).length;
  const finished = state.members.filter((member) => member.done).length;
  const winner = state.revealed && state.allVotes ? (getPlace(tally(state.allVotes, places)[0]?.slug ?? "") ?? null) : null;

  return (
    <div className="space-y-8">
      <PhaseOneBanner winner={winner} />

      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">{copy.part2}</p>
          <h2 className="mt-1 text-2xl font-semibold leading-tight md:text-3xl">{copy.whereNext}</h2>
          <p className="mt-1.5 text-sm text-muted">{copy.howToVote}</p>
        </div>

        <div className="rounded-[24px] bg-white p-4 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5">
              {places.map((place) => {
                const vote = state.yourVotes[place.slug];
                return (
                  <a
                    key={place.slug}
                    href={`#${place.slug}`}
                    title={place.name.en}
                    className={cn(
                      "relative grid h-9 w-9 place-items-center overflow-hidden rounded-full text-base transition",
                      vote ? "bg-soft" : "bg-ink opacity-45 grayscale",
                    )}
                  >
                    {vote ? (
                      choiceEmoji[vote]
                    ) : (
                      <Image src={place.photos[0].src} alt="" fill className="object-cover" sizes="36px" />
                    )}
                  </a>
                );
              })}
            </div>
            <span className="shrink-0 text-sm font-semibold tabular-nums">{copy.pickedOf(picked, places.length)}</span>
          </div>
          <p className="mt-3 text-xs text-muted">
            {state.revealed ? null : state.you?.done ? copy.youreDone : copy.finishedOf(finished, state.expectedMembers)}
          </p>
          {state.revealed ? (
            <Link
              href={`/t/${code}/results`}
              className="mt-1 flex h-12 items-center justify-between rounded-full bg-ink ps-5 pe-1.5 text-sm font-semibold text-white"
            >
              {copy.seeResult}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
                <ArrowRight size={16} className="rtl:rotate-180" />
              </span>
            </Link>
          ) : null}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {places.map((place, index) => (
            <PlaceCard key={place.slug} place={place} priority={index === 0} />
          ))}
        </div>
      </section>
    </div>
  );
}

function PhaseOneBanner({ winner }: { winner: Place | null }) {
  const copy = useCopy();
  return (
    <section className="relative overflow-hidden rounded-[32px] bg-ink text-white shadow-float">
      <div className="relative aspect-[16/10] sm:aspect-[21/8]">
        <Image src={phaseOne.photo.src} alt={phaseOne.photo.alt} fill priority className="object-cover" sizes="(max-width: 768px) 100vw, 1100px" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          <span className="rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur-md">{copy.part1}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-semibold">
            <Check size={13} strokeWidth={3} /> {copy.decided}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="inline-flex items-center gap-1.5 text-sm text-white/80">
            <Trophy size={14} className="text-amber-300" /> {copy.almatyWon}
          </p>
          <h2 className="mt-1 text-4xl font-semibold leading-none">
            {phaseOne.flag} {copy.almaty}
          </h2>
          <p className="mt-2 text-sm text-white/75">{copy.almatyBody}</p>
          <div className="mt-4">
            <Journey next={winner} dark />
          </div>
        </div>
      </div>
    </section>
  );
}

function PlaceCard({ place, priority }: { place: Place; priority: boolean }) {
  const { code, state } = useTrip();
  const copy = useCopy();
  const tx = useText();
  const price = usePrice();
  const vote = state.yourVotes[place.slug];

  return (
    <article id={place.slug} className="scroll-mt-6 overflow-hidden rounded-[32px] bg-white shadow-card">
      <Gallery
        images={place.photos}
        className="aspect-[4/3]"
        priority={priority}
        sizes="(max-width: 768px) 100vw, 560px"
        overlay={
          <>
            <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-2">
              <span className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-ink shadow-card">{price(place.priceOmr)}</span>
              {vote ? (
                <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-xl shadow-card">{choiceEmoji[vote]}</span>
              ) : null}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pb-7 text-white">
              <h3 className="text-[28px] font-semibold leading-none">
                {place.flag} {tx(place.name)}
              </h3>
              <p className="mt-1 text-sm text-white/80">{tx(place.route)}</p>
            </div>
          </>
        }
      />

      <div className="space-y-4 p-4">
        <p className="text-[15px] leading-snug">{tx(place.tagline)}</p>
        <p className="text-sm leading-snug text-muted">
          <span className="font-semibold text-ink">{copy.januaryLook}: </span>
          {tx(place.januaryNote)}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <VibeChips place={place} />
          <WeatherChip place={place} />
        </div>

        <div className="space-y-1 rounded-[20px] bg-soft px-3.5 py-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-muted">{place.flights.out ? copy.returnFlights : copy.flightHome}</span>
            <span className="text-sm font-semibold">
              {price(place.priceOmr)} <span className="text-xs font-normal text-muted">{copy.perPerson}</span>
            </span>
          </div>
          {place.flights.out ? <FlightLine leg={place.flights.out} label={copy.fromAlmaty} /> : null}
          <FlightLine leg={place.flights.back} label={place.flights.out ? copy.backHome : copy.homeFromAlmaty} />
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar">
          <div className="w-40 shrink-0">
            <PhotoTile photo={place.stay.photos[0]} label={`🛏️ ${copy.whereWeStay}`} className="aspect-[4/5] rounded-[20px]" sizes="160px" />
          </div>
          {place.things.map((thing) => (
            <div key={thing.photo.src} className="w-40 shrink-0">
              <PhotoTile photo={thing.photo} label={tx(thing.name)} className="aspect-[4/5] rounded-[20px]" sizes="160px" />
            </div>
          ))}
        </div>

        <VoteButtons slug={place.slug} />

        <Link
          href={`/t/${code}/d/${place.slug}`}
          className="flex h-12 items-center justify-between rounded-full bg-ink/5 ps-5 pe-1.5 text-sm font-semibold transition hover:bg-ink/10"
        >
          {copy.seeMore}
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white">
            <ChevronRight size={18} className="rtl:rotate-180" />
          </span>
        </Link>
      </div>
    </article>
  );
}
