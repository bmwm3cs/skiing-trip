"use client";

import { places, travelMinutes } from "@/data/places";
import type { Place } from "@/data/types";
import { useCopy, useText } from "@/i18n/locale";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { usePrice } from "./currency";
import { PhotoTile } from "./gallery";
import { useDuration, VibeChips, WeatherChip } from "./place-bits";
import { useTrip } from "./trip-context";
import { Chip, cn } from "./ui";
import { choiceEmoji } from "./vote-buttons";

type Sort = "price" | "time";

export function CompareView() {
  const copy = useCopy();
  const [sort, setSort] = useState<Sort>("price");
  const sorted = [...places].sort((a, b) =>
    sort === "price" ? a.priceOmr - b.priceOmr || travelMinutes(a) - travelMinutes(b) : travelMinutes(a) - travelMinutes(b) || a.priceOmr - b.priceOmr,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold">{copy.compareTitle}</h2>
        <div className="flex gap-2">
          {(["price", "time"] as const).map((key) => (
            <Chip key={key} active={sort === key} onClick={() => setSort(key)}>
              {copy.sortBy[key]}
            </Chip>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <PriceBars sorted={sorted} />
        <TimeBars sorted={sorted} />
      </div>

      <Block title={copy.lookTitle}>
        <div className="space-y-5">
          {sorted.map((place) => (
            <LookRow key={place.slug} place={place} />
          ))}
        </div>
      </Block>

      <Block title={`🛏️ ${copy.roomsTitle}`}>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
          {sorted.map((place) => (
            <PlaceLink key={place.slug} place={place}>
              <Image src={place.stay.photos[0].src} alt={place.stay.photos[0].alt} fill className="object-cover" sizes="(max-width: 768px) 50vw, 360px" />
            </PlaceLink>
          ))}
        </div>
      </Block>

      <Block title={copy.thingsTitle}>
        <div className="space-y-5">
          {sorted.map((place) => (
            <ThingsRow key={place.slug} place={place} />
          ))}
        </div>
      </Block>

      <Block title={copy.vibeTitle}>
        <ul className="divide-y divide-line">
          {sorted.map((place) => (
            <VibeRow key={place.slug} place={place} />
          ))}
        </ul>
      </Block>
    </div>
  );
}

function Block({ title, body, children }: { title: string; body?: string; children: ReactNode }) {
  return (
    <section className="rounded-[28px] bg-white p-4 shadow-card sm:p-5">
      <h3 className="text-lg font-semibold">{title}</h3>
      {body ? <p className="mt-0.5 text-xs text-muted">{body}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Thumb({ place, className }: { place: Place; className?: string }) {
  return (
    <span className={cn("relative block h-11 w-11 shrink-0 overflow-hidden rounded-full bg-ink", className)}>
      <Image src={place.photos[0].src} alt="" fill className="object-cover" sizes="44px" />
    </span>
  );
}

function YourVote({ place }: { place: Place }) {
  const { state } = useTrip();
  const vote = state.yourVotes[place.slug];
  if (!vote) return null;
  return <span className="text-sm">{choiceEmoji[vote]}</span>;
}

function PriceBars({ sorted }: { sorted: Place[] }) {
  const { code } = useTrip();
  const copy = useCopy();
  const tx = useText();
  const price = usePrice();
  const max = Math.max(...places.map((place) => place.priceOmr));
  const min = Math.min(...places.map((place) => place.priceOmr));
  return (
    <Block title={`💰 ${copy.priceTitle}`} body={copy.priceBody}>
      <ul className="space-y-3">
        {sorted.map((place) => (
          <li key={place.slug}>
            <Link href={`/t/${code}/d/${place.slug}`} className="flex items-center gap-3">
              <Thumb place={place} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex min-w-0 items-center gap-1.5 font-medium">
                    <span className="truncate">
                      {place.flag} {tx(place.name)}
                    </span>
                    <YourVote place={place} />
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{price(place.priceOmr)}</span>
                </span>
                <span className="mt-1.5 block h-2.5 rounded-full bg-soft">
                  <span
                    className={cn("block h-2.5 rounded-full", place.priceOmr === min ? "bg-emerald-500" : "bg-ink/70")}
                    style={{ width: `${(place.priceOmr / max) * 100}%` }}
                  />
                </span>
                {place.priceOmr === min ? <span className="mt-1 block text-[11px] font-semibold text-good">{copy.cheapest}</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Block>
  );
}

function TimeBars({ sorted }: { sorted: Place[] }) {
  const { code } = useTrip();
  const copy = useCopy();
  const tx = useText();
  const duration = useDuration();
  const times = places.map(travelMinutes);
  const max = Math.max(...times);
  const min = Math.min(...times);
  return (
    <Block title={`⏱️ ${copy.timeTitle}`} body={copy.timeBody}>
      <ul className="space-y-3">
        {sorted.map((place) => {
          const minutes = travelMinutes(place);
          const outMinutes = place.flights.out?.minutes ?? 0;
          const outShare = (outMinutes / max) * 100;
          const backShare = (place.flights.back.minutes / max) * 100;
          return (
            <li key={place.slug}>
              <Link href={`/t/${code}/d/${place.slug}`} className="flex items-center gap-3">
                <Thumb place={place} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium">
                      {place.flag} {tx(place.name)}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">{duration(minutes)}</span>
                  </span>
                  <span className="mt-1.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-soft">
                    <span className={cn("block h-full", minutes === min ? "bg-emerald-500" : "bg-ink/70")} style={{ width: `${outShare}%` }} />
                    <span className={cn("block h-full", minutes === min ? "bg-emerald-300" : "bg-ink/35")} style={{ width: `${backShare}%` }} />
                  </span>
                  <span className="mt-1 flex justify-between text-[11px] text-muted">
                    <span>
                      {place.flights.out ? `${copy.fromAlmaty} ${duration(place.flights.out.minutes)}` : copy.stayHere}
                    </span>
                    <span>
                      {place.flights.out ? copy.backHome : copy.homeFromAlmaty} {duration(place.flights.back.minutes)}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Block>
  );
}

function PlaceLink({ place, children }: { place: Place; children: ReactNode }) {
  const tx = useText();
  const { code } = useTrip();
  return (
    <Link href={`/t/${code}/d/${place.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-[22px] bg-ink">
      <span className="absolute inset-0 transition duration-500 group-hover:scale-[1.04]">{children}</span>
      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
      <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 p-2.5 text-white">
        <span className="truncate text-sm font-semibold">
          {place.flag} {tx(place.name)}
        </span>
        <YourVote place={place} />
      </span>
    </Link>
  );
}

function LookRow({ place }: { place: Place }) {
  const tx = useText();
  const copy = useCopy();
  const { code } = useTrip();
  const shots = place.photos.slice(0, 3);
  return (
    <div>
      <Link href={`/t/${code}/d/${place.slug}`} className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">
          {place.flag} {tx(place.name)}
        </span>
        <YourVote place={place} />
      </Link>
      <p className="mb-2 text-xs leading-snug text-muted">
        {copy.januaryLook}: {tx(place.januaryNote)}
      </p>
      <div className="grid grid-cols-3 gap-1.5">
        {shots.map((shot) => (
          <Link key={shot.src} href={`/t/${code}/d/${place.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-ink">
            <Image src={shot.src} alt={shot.alt} fill className="object-cover" sizes="(max-width: 768px) 33vw, 220px" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function ThingsRow({ place }: { place: Place }) {
  const tx = useText();
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">
        {place.flag} {tx(place.name)}
      </p>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 md:grid-cols-4">
        {place.things.map((thing) => (
          <div key={thing.photo.src} className="w-32 shrink-0 sm:w-auto">
            <PhotoTile photo={thing.photo} label={tx(thing.name)} className="aspect-square rounded-[18px]" sizes="(max-width: 640px) 128px, 200px" />
          </div>
        ))}
      </div>
    </div>
  );
}

function VibeRow({ place }: { place: Place }) {
  const tx = useText();
  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <Thumb place={place} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          {place.flag} {tx(place.name)}
        </p>
        <p className="mt-1 text-xs leading-snug text-muted">{tx(place.januaryNote)}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <VibeChips place={place} />
          <WeatherChip place={place} />
        </div>
      </div>
    </li>
  );
}
