"use client";

import { galleryFor } from "@/data/destinations";
import { formatMoney } from "@/lib/money";
import { useCopy, useLocale, usePlace } from "@/i18n/locale";
import { destinationComplete } from "@/lib/progress";
import { AlertTriangle, ArrowRight, Bike, Check, ChevronDown, ChevronLeft, Clock, Moon, Mountain, Plane, Share2, Star, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useCurrency, useMoneyLabel } from "./currency";
import { Gallery } from "./gallery";
import { useTrip } from "./trip-context";
import { ConfidenceBadge, IconButton, Pill, cn } from "./ui";
import type { Destination, MoneyRange } from "@/data/types";

const tabKeys = ["overview", "skiing", "stay", "costs", "activities", "food", "motorbike", "travel", "watchOuts"] as const;

type Tab = (typeof tabKeys)[number];

export function DestinationDetail({ slug }: { slug: string }) {
  const { code, state } = useTrip();
  const copy = useCopy();
  const destination = usePlace(slug);
  const [tab, setTab] = useState<Tab>("overview");
  const [expanded, setExpanded] = useState(false);
  const [shared, setShared] = useState(false);
  const weekEach = useMoneyLabel(
    destination?.prices.total ?? { label: "", min: null, max: null, confidence: "unconfirmed" },
  );

  if (!destination) {
    return <p className="p-5">{copy.notOnTrip}</p>;
  }

  const images = galleryFor(destination.slug);
  const research = destination.researchScores.reduce((sum, item) => sum + item.score, 0) / destination.researchScores.length;
  const rated = destinationComplete(state.yourRatings, destination.slug);

  return (
    <article className="pb-32">
      <Gallery
        images={images}
        className="h-[52dvh] min-h-80 md:mt-4 md:rounded-[32px]"
        overlay={
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
            <Link
              href={`/t/${code}`}
              aria-label={copy.allDestinations}
              className="grid h-11 w-11 place-items-center rounded-full bg-white/80 backdrop-blur-md transition active:scale-95"
            >
              <ChevronLeft size={20} className="rtl:rotate-180" />
            </Link>
            <IconButton
              aria-label={copy.shareDestination}
              onClick={async () => {
                const url = window.location.href;
                try {
                  if (navigator.share) await navigator.share({ title: destination.name, url });
                  else {
                    await navigator.clipboard.writeText(url);
                    setShared(true);
                    window.setTimeout(() => setShared(false), 1500);
                  }
                } catch {}
              }}
            >
              {shared ? <Check size={18} /> : <Share2 size={18} />}
            </IconButton>
          </div>
        }
      />

      <div className="relative -mt-8 rounded-t-[32px] bg-background px-5 pt-3 md:rounded-[32px] md:px-8">
        <div className="mx-auto h-1 w-10 rounded-full bg-line" />

        <header className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[30px] font-semibold leading-tight">{destination.name}</h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-foreground/80">
              <span className="text-base">{destination.flag}</span> {destination.resort}, {destination.country}
            </p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-sm font-semibold ring-1 ring-line">
              <Star size={14} /> {research.toFixed(1)}
            </span>
            <p className="mt-1.5 text-xs text-muted underline underline-offset-2">{copy.researchPick(destination.aiRanking)}</p>
          </div>
        </header>

        <p className={cn("mt-4 text-[15px] leading-relaxed text-foreground/75", !expanded && "line-clamp-3")}>{destination.summary}</p>
        <button type="button" onClick={() => setExpanded((value) => !value)} className="mt-1 text-sm font-semibold underline underline-offset-4">
          {expanded ? copy.readLess : copy.readMore}
        </button>

        <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 no-scrollbar md:mx-0 md:grid md:grid-cols-4 md:px-0">
          <Stat icon={<Mountain size={16} />} label={copy.stats.pistes} value={destination.skiing.pisteLabel} />
          <Stat icon={<Plane size={16} />} label={copy.stats.fromMuscat} value={destination.travel.flightSummary} />
          <Stat icon={<Clock size={16} />} label={copy.stats.toLifts} value={destination.stay.timeToLifts} />
          <Stat icon={<Wallet size={16} />} label={copy.stats.weekEach} value={weekEach} />
        </div>

        <div className="sticky top-0 z-20 -mx-5 mt-6 bg-background/90 px-5 py-3 backdrop-blur-md md:mx-0 md:px-0">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {tabKeys.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition",
                  tab === id ? "bg-ink text-white" : "bg-white text-foreground/70",
                )}
              >
                {copy.tabs[id]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <TabContent tab={tab} destination={destination} />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <Link
          href={`/t/${code}/rate?destination=${destination.slug}`}
          className="mx-auto flex h-15 max-w-md items-center justify-between rounded-full bg-ink pl-7 pr-2 text-[15px] font-semibold text-white shadow-float"
        >
          {rated ? copy.editRating : copy.ratePlace(destination.name)}
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink">
            <ArrowRight size={18} className="rtl:rotate-180" />
          </span>
        </Link>
      </div>
    </article>
  );
}

function TabContent({ tab, destination }: { tab: Tab; destination: Destination }) {
  const { currency } = useCurrency();
  const { locale } = useLocale();
  const copy = useCopy();
  const images = galleryFor(destination.slug);

  switch (tab) {
    case "overview":
      return (
        <div className="space-y-4">
          <Panel title={destination.tagline}>
            <p className="text-sm text-muted">{destination.bestFor}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {destination.badges.map((badge) => (
                <Pill key={badge}>{badge}</Pill>
              ))}
            </div>
          </Panel>
          <Panel title={copy.researchNote} subtitle={copy.notGroupDecision}>
            <p className="text-sm leading-relaxed text-foreground/80">{destination.aiSummary}</p>
            <ul className="mt-4 space-y-2.5">
              {destination.researchScores.map((score) => (
                <li key={score.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-foreground/75">{score.label}</span>
                    <span className="font-semibold tabular-nums">{score.score}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-soft">
                    <div className="h-1.5 rounded-full bg-ink" style={{ width: `${score.score * 10}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
          <div className="grid gap-4 sm:grid-cols-2">
            <ListPanel title={copy.pros} items={destination.pros} tone="good" />
            <ListPanel title={copy.cons} items={destination.cons} tone="bad" />
          </div>
        </div>
      );
    case "skiing":
      return (
        <div className="space-y-4">
          <Panel title={copy.forOurLevel}>
            <p className="text-sm leading-relaxed text-foreground/80">{destination.skiing.beginner}</p>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">{destination.skiing.terrainNotes}</p>
          </Panel>
          <InfoGrid
            items={[
              [copy.skiingFacts.pistes, destination.skiing.pisteLabel],
              [copy.skiingFacts.lifts, destination.skiing.lifts],
              [copy.skiingFacts.variety, destination.skiing.variety],
              [copy.skiingFacts.snow, destination.skiing.snow],
              [copy.skiingFacts.views, destination.skiing.views],
            ]}
          />
          <Panel title={destination.skiing.nightSkiing ? copy.nightSkiing : copy.noNightSkiing} icon={<Moon size={16} />}>
            <p className="text-sm text-muted">{destination.skiing.nightSkiingDetail}</p>
          </Panel>
        </div>
      );
    case "stay":
      return (
        <div className="space-y-4">
          <Panel title={destination.stay.area}>
            <p className="text-sm leading-relaxed text-foreground/80">{destination.stay.description}</p>
          </Panel>
          <InfoGrid
            items={[
              [copy.stayFacts.type, destination.stay.type],
              [copy.stayFacts.toLifts, destination.stay.distanceToLifts],
              [copy.stayFacts.time, destination.stay.timeToLifts],
              [copy.stayFacts.ease, `${destination.stay.easeOfAccess} / 5`],
            ]}
          />
        </div>
      );
    case "costs":
      return (
        <div className="space-y-3">
          <div className="rounded-[28px] bg-ink p-5 text-white">
            <p className="text-sm text-white/60">{copy.estimatedWeek}</p>
            <p className="mt-1 text-3xl font-semibold leading-tight">{formatMoney(destination.prices.total, currency)}</p>
            <p className="mt-3 text-xs leading-relaxed text-white/60">{destination.prices.assumptions}</p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">{copy.moneyBasis[currency]}</p>
          </div>
          <div className="divide-y divide-line rounded-[28px] bg-white px-5">
            <Price label={copy.prices.lift1} money={destination.prices.lift1} />
            <Price label={copy.prices.rental} money={destination.prices.rentalPerDay} />
            <Price label={copy.prices.stay} money={destination.prices.accommodation7} />
            <Price label={copy.prices.food} money={destination.prices.foodTransport} />
          </div>
        </div>
      );
    case "activities":
      return (
        <ul className="space-y-3">
          {destination.activities.map((activity, index) => {
            const image = images[(index + 1) % Math.max(images.length, 1)];
            return (
              <li key={activity.name} className="flex items-center gap-4 rounded-[24px] bg-white p-2.5 pr-4">
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-2xl bg-soft">
                  {image ? <Image src={image.src} alt="" fill className="object-cover" sizes="80px" /> : null}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted">{copy.categories[activity.category]}</p>
                  <p className="font-semibold leading-snug">{activity.name}</p>
                  <p className="mt-0.5 text-sm text-muted">{activity.availability}</p>
                </div>
              </li>
            );
          })}
        </ul>
      );
    case "food":
      return (
        <div className="space-y-4">
          <Panel title={locale === "ar" ? destination.food.scene : `${destination.food.scene} scene`} subtitle={destination.food.priceLevel}>
            <p className="text-sm leading-relaxed text-foreground/80">{destination.food.nightlife}</p>
          </Panel>
          <Panel title={copy.worthOrdering}>
            <div className="flex flex-wrap gap-2">
              {destination.food.dishes.map((dish) => (
                <Pill key={dish}>{dish}</Pill>
              ))}
            </div>
          </Panel>
        </div>
      );
    case "motorbike":
      return (
        <div className="space-y-4">
          <Panel title={copy.realisticOption} icon={<Bike size={16} />}>
            <p className="text-sm leading-relaxed text-foreground/80">{destination.motorbike.caveat}</p>
          </Panel>
          <Panel title={copy.operators}>
            <ul className="space-y-2">
              {destination.motorbike.operators.map((operator) => (
                <li key={operator} className="rounded-2xl bg-soft px-4 py-3 text-sm">
                  {operator}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      );
    case "travel":
      return (
        <div className="space-y-4">
          <Panel title={copy.stats.fromMuscat} subtitle={copy.straightLine(destination.distanceFromMuscatKm.toLocaleString("en-US"))} icon={<Plane size={16} />}>
            <p className="text-sm leading-relaxed text-foreground/80">{destination.travel.flightDetail}</p>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">{destination.travel.transferSummary}</p>
          </Panel>
          <Accordion
            items={[
              [copy.practical.visa, destination.practical.visa],
              [copy.practical.money, `${destination.practical.currency} ${destination.practical.cards}`],
              [copy.practical.language, destination.practical.language],
              [copy.practical.weather, destination.practical.januaryWeather],
              [copy.practical.daylight, destination.practical.daylight],
              [copy.practical.clock, destination.practical.timezone],
              [copy.practical.phone, destination.practical.connectivity],
            ]}
          />
        </div>
      );
    case "watchOuts":
      return (
        <ul className="space-y-3">
          {destination.watchOuts.map((item) => (
            <li key={item} className="flex gap-3 rounded-[24px] bg-white p-4 text-sm leading-relaxed">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-50 text-warn">
                <AlertTriangle size={15} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      );
  }
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="w-40 shrink-0 rounded-[22px] bg-white p-4 md:w-auto">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-soft">{icon}</span>
      <p className="mt-3 text-xs text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-semibold leading-snug">{value}</p>
    </div>
  );
}

function Panel({ title, subtitle, icon, children }: { title: string; subtitle?: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-[28px] bg-white p-5">
      <div className="mb-3 flex items-start gap-3">
        {icon ? <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-soft">{icon}</span> : null}
        <div>
          <h3 className="font-semibold leading-snug">{title}</h3>
          {subtitle ? <p className="text-xs text-muted">{subtitle}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function ListPanel({ title, items, tone }: { title: string; items: string[]; tone: "good" | "bad" }) {
  return (
    <Panel title={title}>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-foreground/80">
            <span className={cn("mt-2 h-1.5 w-1.5 shrink-0 rounded-full", tone === "good" ? "bg-good" : "bg-warn")} />
            {item}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function InfoGrid({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-[22px] bg-white px-4 py-3.5">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-0.5 text-sm leading-relaxed">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Accordion({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.[0] ?? null);
  return (
    <div className="space-y-2">
      {items.map(([label, value]) => {
        const active = open === label;
        return (
          <div key={label} className={cn("rounded-[22px] transition", active ? "bg-white" : "bg-white/60 ring-1 ring-line")}>
            <button
              type="button"
              onClick={() => setOpen(active ? null : label)}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold"
              aria-expanded={active}
            >
              {label}
              <ChevronDown size={18} className={cn("transition", active && "rotate-180")} />
            </button>
            {active ? <p className="px-4 pb-4 text-sm leading-relaxed text-foreground/75">{value}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

function Price({ label, money }: { label: string; money: MoneyRange }) {
  const amount = useMoneyLabel(money);
  return (
    <div className="py-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-foreground/75">{label}</p>
        <ConfidenceBadge confidence={money.confidence} />
      </div>
      <p className="mt-1 text-lg font-semibold">{amount}</p>
      {money.note ? <p className="mt-0.5 text-xs text-muted">{money.note}</p> : null}
    </div>
  );
}
