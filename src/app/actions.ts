"use server";

import { hashToken, newCode, newId, newToken } from "@/lib/crypto";
import { loadDatabase, saveDatabase, storageMode, withLock } from "@/lib/persist";
import { closeVoting, createTrip, joinTrip, saveVote, viewTrip } from "@/lib/trip-logic";
import { emptyDatabase, type TripView } from "@/lib/trip-types";

export type StoredTrip = {
  storage: "supabase" | "local";
  warning?: string;
  state: TripView;
};

type Ok = { ok: true } & StoredTrip;
type Fail = { ok: false; error: string };

function fail(error: string): Fail {
  return { ok: false, error };
}

function stored(state: TripView): StoredTrip {
  const mode = storageMode();
  return { storage: mode.mode, warning: mode.warning, state };
}

function isView(value: TripView | { ok: false; error: string }): value is TripView {
  return !("error" in value);
}

export async function createTripAction(input: {
  name: string;
  organizerName: string;
  expectedMembers: number;
}): Promise<(Ok & { code: string; token: string }) | Fail> {
  try {
    return await withLock(async () => {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const code = newCode();
        const existing = await loadDatabase(code);
        if (existing.trips.some((trip) => trip.code === code)) continue;
        const base = storageMode().mode === "supabase" ? emptyDatabase() : existing;
        const token = newToken();
        const created = createTrip(base, {
          name: input.name,
          organizerName: input.organizerName,
          expectedMembers: Number(input.expectedMembers),
          tripId: newId(),
          memberId: newId(),
          code,
          tokenHash: hashToken(token),
          now: new Date().toISOString(),
        });
        if (!created.ok) return created;
        await saveDatabase(base, created.db);
        const view = viewTrip(created.db, created.code, hashToken(token));
        if (!isView(view)) return view;
        return { ok: true, code: created.code, token, ...stored(view) };
      }
      return fail("Could not create a trip code. Try again.");
    });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Could not create the trip.");
  }
}

export async function joinTripAction(input: { code: string; name: string }): Promise<(Ok & { token: string }) | Fail> {
  try {
    return await withLock(async () => {
      const code = input.code.toUpperCase();
      const before = await loadDatabase(code);
      const token = newToken();
      const joined = joinTrip(before, {
        code,
        name: input.name,
        memberId: newId(),
        tokenHash: hashToken(token),
        now: new Date().toISOString(),
      });
      if (!joined.ok) return joined;
      await saveDatabase(before, joined.db);
      const view = viewTrip(joined.db, code, hashToken(token));
      if (!isView(view)) return view;
      return { ok: true, token, ...stored(view) };
    });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Could not join the trip.");
  }
}

export async function getTripStateAction(code: string, token: string | null): Promise<Ok | Fail> {
  try {
    const db = await loadDatabase(code.toUpperCase());
    const view = viewTrip(db, code, token ? hashToken(token) : null);
    if (!isView(view)) return view;
    return { ok: true, ...stored(view) };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Could not load the trip.");
  }
}

export async function saveVoteAction(input: {
  code: string;
  token: string;
  slug: string;
  choice: string;
}): Promise<Ok | Fail> {
  try {
    return await withLock(async () => {
      const code = input.code.toUpperCase();
      const before = await loadDatabase(code);
      const saved = saveVote(before, {
        code,
        tokenHash: hashToken(input.token),
        slug: input.slug,
        choice: input.choice,
        now: new Date().toISOString(),
      });
      if (!saved.ok) return saved;
      await saveDatabase(before, saved.db);
      const view = viewTrip(saved.db, code, hashToken(input.token));
      if (!isView(view)) return view;
      return { ok: true, ...stored(view) };
    });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Could not save that vote.");
  }
}

export async function closeVotingAction(input: { code: string; token: string }): Promise<Ok | Fail> {
  try {
    return await withLock(async () => {
      const code = input.code.toUpperCase();
      const before = await loadDatabase(code);
      const closed = closeVoting(before, { code, tokenHash: hashToken(input.token) });
      if (!closed.ok) return closed;
      await saveDatabase(before, closed.db);
      const view = viewTrip(closed.db, code, hashToken(input.token));
      if (!isView(view)) return view;
      return { ok: true, ...stored(view) };
    });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Could not close voting.");
  }
}
