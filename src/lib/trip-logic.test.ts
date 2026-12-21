import { describe, expect, it } from "vitest";
import { places } from "@/data/places";
import { emptyDatabase, type Choice, type Database } from "./trip-types";
import { closeVoting, createTrip, joinTrip, saveVote, viewTrip } from "./trip-logic";

const now = "2026-12-21T00:00:00.000Z";

function voteAll(db: Database, tokenHash: string, choice: Choice): Database {
  let next = db;
  for (const place of places) {
    const saved = saveVote(next, { code: "ABCD23", tokenHash, slug: place.slug, choice, now });
    if (!saved.ok) throw new Error(saved.error);
    next = saved.db;
  }
  return next;
}

function twoPersonTrip(): Database {
  const created = createTrip(emptyDatabase(), {
    name: "January",
    organizerName: "Noor",
    expectedMembers: 2,
    tripId: "trip",
    memberId: "noor",
    code: "ABCD23",
    tokenHash: "hash-noor",
    now,
  });
  if (!created.ok) throw new Error(created.error);
  const joined = joinTrip(created.db, { code: "ABCD23", name: "Sam", memberId: "sam", tokenHash: "hash-sam", now });
  if (!joined.ok) throw new Error(joined.error);
  return joined.db;
}

function view(db: Database, tokenHash: string) {
  const result = viewTrip(db, "ABCD23", tokenHash);
  if ("error" in result) throw new Error(result.error);
  return result;
}

describe("part 2 voting", () => {
  it("hides votes until everyone has voted on every place", () => {
    const withNoor = voteAll(twoPersonTrip(), "hash-noor", "love");
    const hidden = view(withNoor, "hash-sam");
    expect(hidden.revealed).toBe(false);
    expect(hidden.allVotes).toBeNull();
    expect(hidden.yourVotes).toEqual({});
    expect(hidden.members.find((member) => member.id === "noor")?.done).toBe(true);

    const partial = saveVote(withNoor, { code: "ABCD23", tokenHash: "hash-sam", slug: places[0].slug, choice: "no", now });
    if (!partial.ok) throw new Error(partial.error);
    expect(view(partial.db, "hash-sam").revealed).toBe(false);
    expect(view(partial.db, "hash-sam").yourVotes).toEqual({ [places[0].slug]: "no" });

    const done = voteAll(partial.db, "hash-sam", "okay");
    const open = view(done, "hash-sam");
    expect(open.revealed).toBe(true);
    expect(open.allVotes).toHaveLength(places.length * 2);
  });

  it("changes a vote instead of adding a second one, and locks after the reveal", () => {
    let db = twoPersonTrip();
    for (const choice of ["love", "no"] as const) {
      const saved = saveVote(db, { code: "ABCD23", tokenHash: "hash-noor", slug: "phuket", choice, now });
      if (!saved.ok) throw new Error(saved.error);
      db = saved.db;
    }
    expect(view(db, "hash-noor").yourVotes).toEqual({ phuket: "no" });

    db = voteAll(voteAll(db, "hash-noor", "okay"), "hash-sam", "okay");
    expect(saveVote(db, { code: "ABCD23", tokenHash: "hash-sam", slug: "phuket", choice: "love", now }).ok).toBe(false);
  });

  it("rejects unknown places and choices", () => {
    const db = twoPersonTrip();
    expect(saveVote(db, { code: "ABCD23", tokenHash: "hash-noor", slug: "gudauri", choice: "love", now }).ok).toBe(false);
    expect(saveVote(db, { code: "ABCD23", tokenHash: "hash-noor", slug: "phuket", choice: "meh", now }).ok).toBe(false);
  });

  it("accepts staying in Almaty as a part 2 vote", () => {
    const db = twoPersonTrip();
    const saved = saveVote(db, { code: "ABCD23", tokenHash: "hash-noor", slug: "almaty", choice: "love", now });
    if (!saved.ok) throw new Error(saved.error);
    expect(view(saved.db, "hash-noor").yourVotes).toEqual({ almaty: "love" });
    expect(places.some((place) => place.slug === "almaty")).toBe(true);
    expect(places).toHaveLength(7);
  });

  it("ignores ratings left over from the first vote", () => {
    const db = twoPersonTrip();
    db.ratings.push({ memberId: "noor", destinationSlug: "almaty", criterionKey: "snowboarding", score: 9, note: null, updatedAt: now });
    expect(view(db, "hash-noor").yourVotes).toEqual({});
  });

  it("lets only the organizer end voting early, once someone has finished", () => {
    const db = twoPersonTrip();
    expect(closeVoting(db, { code: "ABCD23", tokenHash: "hash-noor" }).ok).toBe(false);

    const withSam = voteAll(db, "hash-sam", "love");
    expect(closeVoting(withSam, { code: "ABCD23", tokenHash: "hash-sam" }).ok).toBe(false);

    const closed = closeVoting(withSam, { code: "ABCD23", tokenHash: "hash-noor" });
    if (!closed.ok) throw new Error(closed.error);
    const open = view(closed.db, "hash-noor");
    expect(open.revealed).toBe(true);
    expect(open.allVotes?.every((vote) => vote.memberId === "sam")).toBe(true);
  });

  it("still lets people join a trip whose first vote is closed", () => {
    const created = createTrip(emptyDatabase(), {
      name: "January",
      organizerName: "Noor",
      expectedMembers: 3,
      tripId: "trip",
      memberId: "noor",
      code: "ABCD23",
      tokenHash: "hash-noor",
      now,
    });
    if (!created.ok) throw new Error(created.error);
    const oldTrip = { ...created.db, trips: created.db.trips.map((trip) => ({ ...trip, status: "revealed" as const })) };
    expect(joinTrip(oldTrip, { code: "ABCD23", name: "Sam", memberId: "sam", tokenHash: "hash-sam", now }).ok).toBe(true);
  });

  it("rejects a duplicate name and a full trip", () => {
    const db = twoPersonTrip();
    expect(joinTrip(db, { code: "ABCD23", name: " noor ", memberId: "x", tokenHash: "h", now }).ok).toBe(false);
    expect(joinTrip(db, { code: "ABCD23", name: "Rami", memberId: "rami", tokenHash: "hash-rami", now }).ok).toBe(false);
  });
});
