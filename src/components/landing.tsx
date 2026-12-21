"use client";

import { createTripAction } from "@/app/actions";
import { places } from "@/data/places";
import { messagesFor, translateError } from "@/i18n/messages";
import { useCopy, useLocale, useText } from "@/i18n/locale";
import { tokenKey } from "@/lib/crypto";
import { ArrowRight, Hash, Palmtree } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { usePrice } from "./currency";
import { Journey, VibeChips } from "./place-bits";
import { PreferencesMenu } from "./preferences";
import { Button, Card, Chip, Field, fieldClass } from "./ui";

export function Landing() {
  const router = useRouter();
  const copy = useCopy();
  const { locale } = useLocale();
  const tx = useText();
  const price = usePrice();
  const [name, setName] = useState(messagesFor("en").defaultTripName);
  const [nameTouched, setNameTouched] = useState(false);
  const [organizer, setOrganizer] = useState("");
  const [size, setSize] = useState(3);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [active, setActive] = useState(0);
  const place = places[active] ?? places[0];

  useEffect(() => {
    if (!nameTouched) setName(messagesFor(locale).defaultTripName);
  }, [locale, nameTouched]);

  return (
    <main className="mx-auto min-h-dvh w-full max-w-6xl px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] md:px-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white md:h-12 md:w-12">
            <Palmtree size={18} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold leading-tight md:text-[28px]">{copy.helloTravellers}</h1>
            <p className="truncate text-xs text-muted md:text-sm">{copy.fromMuscat}</p>
          </div>
        </div>
        <PreferencesMenu />
      </header>

      <div className="mt-5">
        <Journey />
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[1.05fr_1fr] md:gap-10">
        <section className="min-w-0">
          <form
            className="flex items-center gap-2 rounded-full bg-white p-1.5 ps-5 shadow-card"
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
              <ArrowRight size={18} className="rtl:rotate-180" />
            </button>
          </form>
          {codeError ? <p className="mt-2 ps-5 text-sm text-red-600">{codeError}</p> : null}

          <h2 className="mt-8 text-xl font-semibold">{copy.sixPlaces}</h2>
          <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
            {places.map((item, index) => (
              <Chip key={item.slug} active={index === active} onClick={() => setActive(index)}>
                {item.flag} {tx(item.name)}
              </Chip>
            ))}
          </div>

          <article key={place.slug} className="relative mt-5 aspect-[4/5] overflow-hidden rounded-[32px] bg-ink shadow-float md:aspect-[5/6]">
            <Image src={place.photos[0].src} alt={place.photos[0].alt} fill priority className="object-cover" sizes="(max-width: 768px) 90vw, 560px" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <span className="absolute end-4 top-4 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-ink shadow-card">
              {price(place.priceOmr)}
            </span>
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-sm text-white/75">{tx(place.route)}</p>
              <h3 className="mt-0.5 text-3xl font-semibold">
                {place.flag} {tx(place.name)}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-white/80">{tx(place.tagline)}</p>
              <p className="mt-1 max-w-sm text-sm text-white/70">{tx(place.januaryNote)}</p>
              <VibeChips place={place} tone="glass" className="mt-3" />
            </div>
          </article>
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
                const result = await createTripAction({ name, organizerName: organizer, expectedMembers: size });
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

          <div className="mt-4 grid grid-cols-3 gap-2">
            {places.slice(0, 6).map((item, index) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActive(index)}
                className="relative aspect-square overflow-hidden rounded-[20px] bg-ink"
                aria-label={tx(item.name)}
              >
                <Image src={item.photos[0].src} alt="" fill className="object-cover" sizes="160px" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-2 text-start text-xs font-semibold text-white">
                  {item.flag} {tx(item.name)}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
