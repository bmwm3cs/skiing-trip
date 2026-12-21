"use client";

import { saveVoteAction } from "@/app/actions";
import { translateError } from "@/i18n/messages";
import { useCopy, useLocale } from "@/i18n/locale";
import { choices, type Choice } from "@/lib/trip-types";
import { useState } from "react";
import { useTrip } from "./trip-context";
import { cn } from "./ui";

export const choiceEmoji: Record<Choice, string> = { love: "😍", okay: "🙂", no: "🙅" };

const selectedStyle: Record<Choice, string> = {
  love: "bg-rose-500 text-white ring-rose-500",
  okay: "bg-amber-300 text-ink ring-amber-300",
  no: "bg-zinc-700 text-white ring-zinc-700",
};

export function VoteButtons({ slug, className }: { slug: string; className?: string }) {
  const trip = useTrip();
  const copy = useCopy();
  const { locale } = useLocale();
  const [pending, setPending] = useState<Choice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const current = pending ?? trip.state.yourVotes[slug] ?? null;
  const locked = trip.state.revealed;

  async function vote(choice: Choice) {
    if (locked || choice === current) return;
    setPending(choice);
    setError(null);
    const result = await saveVoteAction({ code: trip.code, token: trip.token, slug, choice });
    if (result.ok) trip.apply(result);
    else setError(translateError(result.error, locale));
    setPending(null);
  }

  return (
    <div className={className}>
      <div role="radiogroup" aria-label={copy.yourVote} className="grid grid-cols-3 gap-2">
        {choices.map((choice) => {
          const active = current === choice;
          return (
            <button
              key={choice}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={locked}
              onClick={() => void vote(choice)}
              className={cn(
                "flex min-h-[68px] flex-col items-center justify-center gap-0.5 rounded-[20px] px-1 text-xs font-semibold ring-1 transition active:scale-95 disabled:cursor-not-allowed",
                active ? selectedStyle[choice] : "bg-soft text-foreground/75 ring-transparent",
                locked && !active && "opacity-40",
              )}
            >
              <span className={cn("text-[26px] leading-none transition", active ? "scale-110" : current ? "grayscale" : "")}>
                {choiceEmoji[choice]}
              </span>
              {copy.choices[choice]}
            </button>
          );
        })}
      </div>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
