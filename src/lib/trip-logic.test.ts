import { describe, expect, it } from "vitest";
import { criteria } from "@/data/criteria";
import { destinations } from "@/data/destinations";
import { emptyDatabase, type Database } from "./trip-types";
import { closeVoting, createTrip, joinTrip, saveRatings, submitRatings, viewTrip } from "./trip-logic";

const now = "2026-11-29T00:00:00.000Z";

function fullScores(score: number): Record<string, number> {
  return Object.fromEntries(criteria.map((item) => [item.key, score]));
}

function rateAll(db: Database, tokenHash: string, score: number): Database {
  let next = db;
  for (const destination of destinations) {
    const saved = saveRatings(next, {
      code: "ABCD23",
      tokenHash,
      destinationSlug: destination.slug,
      scores: fullScores(score),
      note: "",
      now,
    });
    if (!saved.ok) throw new Error(saved.error);
    next = saved.db;
  }
  return next;
}

describe("trip voting", () => {
  it("hides other ratings until the expected number of people submit", () => {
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
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const joined = joinTrip(created.db, {
      code: "ABCD23",
      name: "Sam",
      memberId: "sam",
      tokenHash: "hash-sam",
      now,
    });
    expect(joined.ok).toBe(true);
    if (!joined.ok) return;

    const withNoor = rateAll(joined.db, "hash-noor", 8);
    const submitted = submitRatings(withNoor, { code: "ABCD23", tokenHash: "hash-noor", now });
    expect(submitted.ok && submitted.revealed).toBe(false);
    if (!submitted.ok) return;

    const hidden = viewTrip(submitted.db, "ABCD23", "hash-sam");
    expect("error" in hidden).toBe(false);
    if ("error" in hidden) return;
    expect(hidden.status).toBe("voting");
    expect(hidden.allRatings).toBeNull();
    expect(hidden.yourRatings).toHaveLength(0);
    expect(hidden.members.filter((member) => member.submitted)).toHaveLength(1);

    const withSam = rateAll(submitted.db, "hash-sam", 6);
    const done = submitRatings(withSam, { code: "ABCD23", tokenHash: "hash-sam", now });
    expect(done.ok && done.revealed).toBe(true);
    if (!done.ok) return;

    const open = viewTrip(done.db, "ABCD23", "hash-sam");
    if ("error" in open) throw new Error(open.error);
    expect(open.status).toBe("revealed");
    expect(open.allRatings?.length).toBe(destinations.length * criteria.length * 2);
    expect(open.allRatings?.some((rating) => rating.memberId === "noor")).toBe(true);
  });

  it("lets the organizer reveal early and blocks everyone else", () => {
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
    const rated = rateAll(created.db, "hash-noor", 9);
    const submitted = submitRatings(rated, { code: "ABCD23", tokenHash: "hash-noor", now });
    if (!submitted.ok) throw new Error(submitted.error);

    const joined = joinTrip(submitted.db, {
      code: "ABCD23",
      name: "Sam",
      memberId: "sam",
      tokenHash: "hash-sam",
      now,
    });
    if (!joined.ok) throw new Error(joined.error);
    const blocked = closeVoting(joined.db, { code: "ABCD23", tokenHash: "hash-sam" });
    expect(blocked.ok).toBe(false);

    const closed = closeVoting(joined.db, { code: "ABCD23", tokenHash: "hash-noor" });
    expect(closed.ok && closed.revealed).toBe(true);
  });

  it("rejects a duplicate name and a full trip", () => {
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
    expect(
      joinTrip(created.db, {
        code: "ABCD23",
        name: " noor ",
        memberId: "x",
        tokenHash: "h",
        now,
      }).ok,
    ).toBe(false);
    const joined = joinTrip(created.db, {
      code: "ABCD23",
      name: "Sam",
      memberId: "sam",
      tokenHash: "hash-sam",
      now,
    });
    if (!joined.ok) throw new Error(joined.error);
    expect(
      joinTrip(joined.db, {
        code: "ABCD23",
        name: "Rami",
        memberId: "rami",
        tokenHash: "hash-rami",
        now,
      }).ok,
    ).toBe(false);
  });
});
