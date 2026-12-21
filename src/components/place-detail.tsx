"use client";

import { getPlace, places } from "@/data/places";
import { useCopy, useText } from "@/i18n/locale";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { usePrice } from "./currency";
import { Gallery, PhotoTile } from "./gallery";
import { FlightRoute, VibeChips, WeatherChip } from "./place-bits";
import { useTrip } from "./trip-context";
import { VoteButtons } from "./vote-buttons";

export function PlaceDetail({ slug }: { slug: string }) {
  const { code } = useTrip();
  const copy = useCopy();
  const tx = useText();
  const price = usePrice();
  const place = getPlace(slug);

  if (!place) {
    return (
      <div className="px-5 py-10">
        <p className="text-lg font-semibold">{copy.notOnTrip}</p>
        <Link href={`/t/${code}`} className="mt-4 inline-block text-sm underline">
          {copy.allPlaces}
        </Link>
      </div>
    );
  }

  const index = places.findIndex((item) => item.slug === place.slug);
  const previous = places[(index - 1 + places.length) % places.length];
  const next = places[(index + 1) % places.length];

  return (
    <div className="pb-44">
      <Gallery
        images={place.photos}
        priority
        className="aspect-[4/5] sm:aspect-[16/10] sm:rounded-b-[32px]"
        sizes="(max-width: 768px) 100vw, 768px"
        overlay={
          <>
            <Link
              href={`/t/${code}#${place.slug}`}
              aria-label={copy.allPlaces}
              className="absolute start-4 top-[max(1rem,env(safe-area-inset-top))] grid h-11 w-11 place-items-center rounded-full bg-white/85 text-ink backdrop-blur-md"
            >
              <ArrowLeft size={20} className="rtl:rotate-180" />
            </Link>
            <span className="absolute end-4 top-[max(1rem,env(safe-area-inset-top))] rounded-full bg-white px-3.5 py-2 text-sm font-bold text-ink shadow-card">
              {price(place.priceOmr)}
            </span>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 pb-8 text-white">
              <p className="text-sm text-white/80">{tx(place.route)}</p>
              <h1 className="text-[40px] font-semibold leading-none">
                {place.flag} {tx(place.name)}
              </h1>
            </div>
          </>
        }
      />

      <div className="space-y-8 px-5 pt-5 md:px-8">
        <Section title={copy.theVibe}>
          <p className="text-lg leading-snug">{tx(place.tagline)}</p>
          <p className="mt-2 text-sm leading-snug text-muted">
            <span className="font-semibold text-ink">{copy.januaryLook}: </span>
            {tx(place.januaryNote)}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <VibeChips place={place} />
            <WeatherChip place={place} />
          </div>
        </Section>

        <Section title={copy.thingsToDo}>
          <div className="grid grid-cols-2 gap-2.5">
            {place.things.map((thing) => (
              <PhotoTile key={thing.photo.src} photo={thing.photo} label={tx(thing.name)} className="aspect-square rounded-[22px]" />
            ))}
          </div>
        </Section>

        <Section title={`🛏️ ${copy.whereWeStay}`}>
          <p className="mb-3 font-medium">{tx(place.stay.label)}</p>
          <Gallery images={place.stay.photos} className="aspect-[4/3] rounded-[28px]" sizes="(max-width: 768px) 100vw, 700px" />
          <p className="mt-2 text-xs text-muted">{copy.stayNote}</p>
        </Section>

        <Section title={`✈️ ${copy.flights}`}>
          <div className="mb-3 flex items-baseline justify-between rounded-[22px] bg-ink px-4 py-3.5 text-white">
            <span className="text-sm text-white/70">{place.flights.out ? copy.returnFlights : copy.flightHome}</span>
            <span className="text-2xl font-semibold">
              {price(place.priceOmr)} <span className="text-xs font-normal text-white/60">{copy.perPerson}</span>
            </span>
          </div>
          <div className="space-y-2.5">
            {place.flights.out ? <FlightRoute leg={place.flights.out} label={copy.fromAlmaty} /> : null}
            <FlightRoute leg={place.flights.back} label={place.flights.out ? copy.backHome : copy.homeFromAlmaty} />
          </div>
          {place.flightNote ? <p className="mt-3 text-xs leading-relaxed text-muted">{tx(place.flightNote)}</p> : null}
        </Section>

        <nav className="grid grid-cols-2 gap-2">
          <Link href={`/t/${code}/d/${previous.slug}`} className="flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-semibold shadow-card">
            <ChevronLeft size={16} className="shrink-0 rtl:rotate-180" />
            <span className="truncate">
              {previous.flag} {tx(previous.name)}
            </span>
          </Link>
          <Link
            href={`/t/${code}/d/${next.slug}`}
            className="flex items-center justify-end gap-2 rounded-full bg-white px-4 py-3 text-sm font-semibold shadow-card"
          >
            <span className="truncate">
              {next.flag} {tx(next.name)}
            </span>
            <ChevronRight size={16} className="shrink-0 rtl:rotate-180" />
          </Link>
        </nav>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="w-full max-w-md rounded-[28px] bg-white/95 p-3 shadow-float ring-1 ring-line backdrop-blur-md">
          <p className="mb-2 px-1 text-xs font-medium text-muted">
            {copy.yourVote} · {tx(place.name)}
          </p>
          <VoteButtons slug={place.slug} />
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
