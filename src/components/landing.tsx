"use client";

import { createTripAction } from "@/app/actions";
import { galleryFor } from "@/data/destinations";
import { messagesFor, translateError } from "@/i18n/messages";
import { useCopy, useLocale, usePlaces } from "@/i18n/locale";
import { tokenKey } from "@/lib/crypto";
import { ArrowRight, Hash, Mountain, Plane } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMoneyLabel } from "./currency";
import { PreferencesMenu } from "./preferences";
import { Button, Card, Chip, Field, fieldClass } from "./ui";

export function Landing() {
  const router = useRouter();
  const copy = useCopy();
  const { locale } = useLocale();
  const places = usePlaces();
  const [name, setName] = useState(messagesFor("en").defaultTripName);
  const [nameTouched, setNameTouched] = useState(false);
  const [organizer, setOrganizer] = useState("");
  const [size, setSize] = useState(3);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [active, setActive] = useState(0);
  const destination = places[active] ?? places[0];
  const weekPrice = useMoneyLabel(destination.prices.total);

  useEffect(() => {
    if (!nameTouched) setName(messagesFor(locale).defaultTripName);
  }, [locale, nameTouched]);
  const photo = galleryFor(destination.slug)[0];
  const behind = galleryFor(places[(active + 1) % places.length].slug)[0];

  return (
    <main className="mx-auto min-h-dvh w-full max-w-6xl px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] md:px-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white md:h-12 md:w-12">
            <Mountain size={18} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold leading-tight md:text-[28px]">{copy.helloRiders}</h1>
            <p className="truncate text-xs text-muted md:text-sm">{copy.fromMuscat}</p>
          </div>
        </div>
        <PreferencesMenu />
      </header>

      <div className="mt-6 grid gap-8 md:grid-cols-[1.05fr_1fr] md:gap-10">
        <section className="min-w-0">
          <form
            className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-card"
            onSubmit={(event) => {
              event.preventDefault();
              const next = code.trim().toUpperCase();
              if (!/^[A-Z0-9]{6}$/.test(next)) {
                setCodeError(copy.tripCodeError);
                return;
              }
              router.push(`/t/${next}`);
            }}
          >
            <Hash size={18} className="shrink-0 text-muted" />
            <input
              className="min-w-0 flex-1 bg-transparent py-2 text-base uppercase tracking-[0.2em] outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-muted"
              placeholder={copy.tripCodePlaceholder}
              value={code}
              maxLength={6}
              onChange={(event) => {
                setCode(event.target.value.toUpperCase());
                setCodeError(null);
              }}
              aria-label={copy.tripCodePlaceholder}
            />
            <button
              type="submit"
              aria-label={copy.openTrip}
              disabled={code.trim().length === 0}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white transition active:scale-95 disabled:opacity-30"
            >
              <ArrowRight size={18} />
            </button>
          </form>
          {codeError ? <p className="mt-2 pl-5 text-sm text-red-600">{codeError}</p> : null}

          <h2 className="mt-8 text-xl font-semibold">{copy.fourPlaces}</h2>
          <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
            {places.map((item, index) => (
              <Chip key={item.slug} active={index === active} onClick={() => setActive(index)}>
                {item.country}
              </Chip>
            ))}
          </div>

          <div className="relative mt-5 pr-5">
            {behind ? (
              <div className="absolute inset-y-6 -right-0 w-1/2 overflow-hidden rounded-[32px] opacity-90">
                <Image src={behind.src} alt="" fill className="object-cover" sizes="300px" />
              </div>
            ) : null}
            <article key={destination.slug} className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-ink shadow-float md:aspect-[5/6]">
              {photo ? (
                <Image src={photo.src} alt={photo.alt} fill priority className="object-cover" sizes="(max-width: 768px) 90vw, 560px" />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-sm text-white/75">
                  {destination.flag} {destination.country} · {destination.resort}
                </p>
                <h3 className="mt-0.5 text-3xl font-semibold">{destination.name}</h3>
                <p className="mt-1 max-w-sm text-sm text-white/80">{destination.bestFor}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-white/15 px-3 py-2.5 ring-1 ring-white/15 backdrop-blur-md">
                    <p className="text-[11px] text-white/70">{copy.weekEach}</p>
                    <p className="text-sm font-semibold leading-snug">{weekPrice}</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 px-3 py-2.5 ring-1 ring-white/15 backdrop-blur-md">
                    <p className="flex items-center gap-1 text-[11px] text-white/70">
                      <Plane size={11} /> {copy.stats.fromMuscat}
                    </p>
                    <p className="truncate text-sm font-semibold">{destination.travel.flightSummary}</p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="min-w-0">
          <Card className="p-6">
            <h2 className="text-2xl font-semibold">{copy.startTrip}</h2>
            <p className="mt-1 text-sm text-muted">{copy.startTripBody}</p>
            <form
              className="mt-6 space-y-4"
              onSubmit={async (event) => {
                event.preventDefault();
                setPending(true);
                setError(null);
                const result = await createTripAction({
                  name,
                  organizerName: organizer,
                  expectedMembers: size,
                });
                setPending(false);
                if (!result.ok) {
                  setError(translateError(result.error, locale));
                  return;
                }
                window.localStorage.setItem(tokenKey(result.code), result.token);
                router.push(`/t/${result.code}`);
              }}
            >
              <Field label={copy.tripName}>
                <input
                  className={fieldClass}
                  value={name}
                  onChange={(event) => {
                    setNameTouched(true);
                    setName(event.target.value);
                  }}
                />
              </Field>
              <Field label={copy.yourName}>
                <input
                  className={fieldClass}
                  placeholder={copy.namePlaceholder}
                  value={organizer}
                  onChange={(event) => setOrganizer(event.target.value)}
                  autoComplete="given-name"
                />
              </Field>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted">{copy.voters}</p>
                <div className="grid grid-cols-3 gap-1 rounded-full bg-soft p-1">
                  {[2, 3, 4].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setSize(count)}
                      className={`min-h-11 rounded-full text-sm font-semibold transition ${size === count ? "bg-ink text-white" : "text-foreground/70"}`}
                    >
                      {copy.people(count)}
                    </button>
                  ))}
                </div>
              </div>
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
              <Button type="submit" className="w-full" disabled={pending || organizer.trim().length === 0 || name.trim().length === 0}>
                {pending ? copy.creating : copy.createLink}
                {pending ? null : <ArrowRight size={18} className="rtl:rotate-180" />}
              </Button>
            </form>
          </Card>

          <ul className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ["4", copy.statDestinations],
              ["10", copy.statQuestions],
              ["1", copy.statPick],
            ].map(([value, label]) => (
              <li key={label} className="rounded-3xl bg-white/60 px-2 py-4">
                <p className="text-2xl font-semibold">{value}</p>
                <p className="text-xs text-muted">{label}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
