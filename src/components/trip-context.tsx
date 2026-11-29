"use client";

import { Columns2, Mountain, Share2, SlidersHorizontal, Trophy } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { getTripStateAction, joinTripAction, type StoredTrip } from "@/app/actions";
import { galleryFor } from "@/data/destinations";
import { translateError } from "@/i18n/messages";
import { useCopy, useLocale, usePlaces } from "@/i18n/locale";
import { tokenKey } from "@/lib/crypto";
import { ratedCount } from "@/lib/progress";
import type { TripView } from "@/lib/trip-types";
import { PreferencesMenu } from "./preferences";
import { Button, cn, fieldClass } from "./ui";

type TripContextValue = StoredTrip & {
  code: string;
  token: string;
  refresh: () => Promise<void>;
  apply: (next: StoredTrip) => void;
};

const TripContext = createContext<TripContextValue | null>(null);

export function useTrip(): TripContextValue {
  const value = useContext(TripContext);
  if (!value) throw new Error("This screen only works inside a trip.");
  return value;
}

export function TripShell({ code, children }: { code: string; children: ReactNode }) {
  const copy = useCopy();
  const { locale } = useLocale();
  const normalized = code.toUpperCase();
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredTrip | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    const storedToken = window.localStorage.getItem(tokenKey(normalized));
    setToken(storedToken);
    const result = await getTripStateAction(normalized, storedToken);
    if (!result.ok) {
      setStored(null);
      setError(result.error);
      return;
    }
    if (result.state.tokenInvalid) {
      window.localStorage.removeItem(tokenKey(normalized));
      setToken(null);
    }
    setError(null);
    setStored(result);
  }, [normalized]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  if (token === undefined || (stored === null && error === null)) {
    return <TripSkeleton />;
  }

  if (!stored) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-5">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-white shadow-card">
          <Mountain size={22} />
        </span>
        <p className="mt-5 text-3xl font-semibold">{copy.tripMissing}</p>
        <p className="mt-2 text-muted">{error ? translateError(error, locale) : null}</p>
        <Link href="/" className="mt-6 inline-flex h-13 w-fit items-center rounded-full bg-ink px-6 text-sm font-semibold text-white">
          {copy.backToStart}
        </Link>
      </main>
    );
  }

  if (!token || !stored.state.you) {
    return <JoinScreen code={normalized} state={stored.state} onJoined={(nextToken, next) => {
      window.localStorage.setItem(tokenKey(normalized), nextToken);
      setToken(nextToken);
      setStored(next);
    }} />;
  }

  const value: TripContextValue = {
    ...stored,
    code: normalized,
    token,
    refresh,
    apply: setStored,
  };

  return (
    <TripContext.Provider value={value}>
      <Frame
        code={normalized}
        state={stored.state}
        copied={copied}
        onShare={() => void shareTrip(normalized, stored.state.name, copy.shareText, setCopied)}
        warning={
          stored.storage === "local"
            ? (stored.warning ??
              "Demo mode: ratings are saved on this server only. Connect Supabase before you share the link on the internet, or the votes can disappear.")
            : null
        }
      >
        {children}
      </Frame>
    </TripContext.Provider>
  );
}

function Frame({
  code,
  state,
  copied,
  onShare,
  warning,
  children,
}: {
  code: string;
  state: TripView;
  copied: boolean;
  onShare: () => void;
  warning: string | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const copy = useCopy();
  const { locale } = useLocale();
  const immersive = pathname.includes("/d/");

  if (immersive) {
    return <div className="mx-auto min-h-dvh w-full max-w-3xl">{children}</div>;
  }

  const firstName = state.you?.name.split(" ")[0] ?? copy.guest;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-6xl pb-32">
      <header className="flex items-center justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] md:px-8 md:pt-[max(1.5rem,env(safe-area-inset-top))]">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-base font-semibold text-white md:h-12 md:w-12 md:text-lg">
            {firstName.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold leading-tight md:text-[22px]">{copy.hello(firstName)}</h1>
            <p className="truncate text-xs text-muted md:text-sm">
              {state.name} · <span className="tracking-wider">{code}</span>
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <PreferencesMenu />
          <button
            type="button"
            onClick={onShare}
            aria-label={copy.share}
            className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-3 text-xs font-semibold shadow-card transition active:scale-95 sm:px-4 sm:text-sm"
          >
            <Share2 size={16} />
            {copied ? <span>{copy.copied}</span> : <span className="hidden sm:inline">{copy.share}</span>}
          </button>
        </div>
      </header>
      {warning ? (
        <p className="mx-5 mt-4 rounded-3xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-warn md:mx-8">{translateError(warning, locale)}</p>
      ) : null}
      <div className="px-5 pt-6 md:px-8">{children}</div>
      <FloatingNav code={code} state={state} />
    </div>
  );
}

function JoinScreen({
  code,
  state,
  onJoined,
}: {
  code: string;
  state: TripView;
  onJoined: (token: string, next: StoredTrip) => void;
}) {
  const copy = useCopy();
  const { locale } = useLocale();
  const places = usePlaces();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const full = state.members.length >= state.expectedMembers;

  const cover = galleryFor(places[0]?.slug ?? "almaty")[0];

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="relative h-[42dvh] min-h-64 overflow-hidden rounded-[32px] bg-ink">
        {cover ? <Image src={cover.src} alt={cover.alt} fill priority className="object-cover" sizes="512px" /> : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <span className="absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold tracking-widest backdrop-blur-md">
          {code}
        </span>
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="text-sm text-white/75">{copy.invited}</p>
          <h1 className="text-3xl font-semibold leading-tight">{state.name}</h1>
        </div>
      </div>
      <div className="-mt-6 relative rounded-[28px] bg-white p-5 shadow-card">
        <div className="flex items-center justify-between">
          <div className="flex -space-x-2">
            {state.members.map((member) => (
              <span key={member.id} className="grid h-9 w-9 place-items-center rounded-full bg-ink text-xs font-semibold text-white ring-2 ring-white">
                {member.name.charAt(0).toUpperCase()}
              </span>
            ))}
            {Array.from({ length: Math.max(0, state.expectedMembers - state.members.length) }, (_, index) => (
              <span key={index} className="h-9 w-9 rounded-full border-2 border-dashed border-line bg-soft ring-2 ring-white" />
            ))}
          </div>
          <p className="text-sm text-muted">
            {copy.joined(state.members.length, state.expectedMembers)}
          </p>
        </div>
        <p className="mt-4 text-sm text-muted">{copy.samePhone}</p>
        <form
          className="mt-5 space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            setPending(true);
            setError(null);
            const result = await joinTripAction({ code, name });
            setPending(false);
            if (!result.ok) {
              setError(translateError(result.error, locale));
              return;
            }
            onJoined(result.token, result);
          }}
        >
          <input
            className={fieldClass}
            placeholder={copy.yourNamePlaceholder}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={24}
            autoComplete="given-name"
            disabled={full || state.status === "revealed"}
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {state.status === "revealed" ? (
            <p className="text-sm text-muted">{copy.votingClosedJoin}</p>
          ) : null}
          {full && state.status !== "revealed" ? (
            <p className="text-sm text-muted">{copy.groupFull}</p>
          ) : null}
          <Button type="submit" className="w-full" disabled={pending || full || state.status === "revealed" || name.trim().length === 0}>
            {pending ? copy.joining : copy.joinTrip}
          </Button>
        </form>
      </div>
    </main>
  );
}

const tabs = [
  { key: "explore", icon: Mountain },
  { key: "compare", icon: Columns2 },
  { key: "rate", icon: SlidersHorizontal },
  { key: "results", icon: Trophy },
] as const;

function hrefFor(code: string, key: (typeof tabs)[number]["key"]): string {
  if (key === "explore") return `/t/${code}`;
  return `/t/${code}/${key}`;
}

function activeTab(pathname: string): (typeof tabs)[number]["key"] {
  if (pathname.includes("/compare")) return "compare";
  if (pathname.includes("/rate")) return "rate";
  if (pathname.includes("/results")) return "results";
  return "explore";
}

function FloatingNav({ code, state }: { code: string; state: TripView }) {
  const pathname = usePathname();
  const copy = useCopy();
  const current = activeTab(pathname);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="flex w-full max-w-sm items-center justify-between gap-1 rounded-full bg-ink p-2 shadow-float">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = current === tab.key;
          const attention =
            (tab.key === "rate" && state.you && !state.you.submitted && ratedCount(state.yourRatings) === 4) ||
            (tab.key === "results" && state.status === "revealed");
          return (
            <Link
              key={tab.key}
              href={hrefFor(code, tab.key)}
              aria-label={copy.nav[tab.key]}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all",
                active ? "bg-white px-5 text-ink" : "w-12 text-white/60 hover:text-white",
              )}
            >
              <Icon size={19} strokeWidth={active ? 2.2 : 1.8} />
              {active ? <span>{copy.nav[tab.key]}</span> : null}
              {attention && !active ? <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-amber-400" /> : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

async function shareTrip(code: string, name: string, text: string, setCopied: (value: boolean) => void) {
  const url = `${window.location.origin}/t/${code}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: name, text, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  } catch {
    setCopied(false);
  }
}

function TripSkeleton() {
  return (
    <div className="mx-auto max-w-lg space-y-5 px-5 py-8">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 animate-pulse rounded-full bg-white" />
        <div className="h-6 w-40 animate-pulse rounded-full bg-white" />
      </div>
      <div className="h-12 animate-pulse rounded-full bg-white" />
      <div className="aspect-[4/5] animate-pulse rounded-[32px] bg-white" />
    </div>
  );
}
