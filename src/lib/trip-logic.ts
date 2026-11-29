import { criteria } from "@/data/criteria";
import { destinations } from "@/data/destinations";
import type { Database, RatingRow, TripView } from "./trip-types";

const destinationSlugs = new Set(destinations.map((item) => item.slug));
const criterionKeySet = new Set(criteria.map((item) => item.key));

type Fail = { ok: false; error: string };
type Ok = { ok: true; db: Database };

function cleanName(value: string, label: string, max: number): string | Fail {
  const name = value.replace(/\s+/g, " ").trim();
  if (!name) return { ok: false, error: `Add a ${label}.` };
  if (name.length > max) return { ok: false, error: `${label} must be ${max} characters or fewer.` };
  if (/[\u0000-\u001f]/.test(name)) return { ok: false, error: `That ${label} is not valid.` };
  return name;
}

function tripByCode(db: Database, code: string) {
  return db.trips.find((trip) => trip.code === code.toUpperCase()) ?? null;
}

function memberByToken(db: Database, tripId: string, tokenHash: string) {
  return db.members.find((member) => member.tripId === tripId && member.tokenHash === tokenHash) ?? null;
}

export function viewTrip(db: Database, code: string, tokenHash: string | null): TripView | Fail {
  const trip = tripByCode(db, code);
  if (!trip) return { ok: false, error: "No trip found with that code." };
  const members = db.members
    .filter((member) => member.tripId === trip.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const you = tokenHash ? members.find((member) => member.tokenHash === tokenHash) ?? null : null;
  const tokenInvalid = Boolean(tokenHash) && !you;
  const revealed = trip.status === "revealed";
  const memberIds = new Set(members.map((member) => member.id));
  const ratings = db.ratings.filter((rating) => memberIds.has(rating.memberId));
  const toDto = (rating: RatingRow) => ({
    memberId: rating.memberId,
    destinationSlug: rating.destinationSlug,
    criterionKey: rating.criterionKey,
    score: rating.score,
    note: rating.note,
  });

  return {
    code: trip.code,
    name: trip.name,
    expectedMembers: trip.expectedMembers,
    status: trip.status,
    tokenInvalid,
    you: you
      ? {
          id: you.id,
          name: you.name,
          isOrganizer: you.id === trip.organizerMemberId,
          submitted: Boolean(you.submittedAt),
        }
      : null,
    members: members.map((member) => ({
      id: member.id,
      name: member.name,
      submitted: Boolean(member.submittedAt),
      isYou: you?.id === member.id,
      isOrganizer: member.id === trip.organizerMemberId,
    })),
    yourRatings: you ? ratings.filter((rating) => rating.memberId === you.id).map(toDto) : [],
    allRatings: revealed
      ? ratings.filter((rating) => members.some((member) => member.id === rating.memberId && member.submittedAt)).map(toDto)
      : null,
  };
}

export function createTrip(
  db: Database,
  input: {
    name: string;
    organizerName: string;
    expectedMembers: number;
    tripId: string;
    memberId: string;
    code: string;
    tokenHash: string;
    now: string;
  },
): (Ok & { code: string }) | Fail {
  const name = cleanName(input.name, "trip name", 48);
  if (typeof name !== "string") return name;
  const organizerName = cleanName(input.organizerName, "name", 24);
  if (typeof organizerName !== "string") return organizerName;
  if (!Number.isInteger(input.expectedMembers) || input.expectedMembers < 2 || input.expectedMembers > 4) {
    return { ok: false, error: "The group needs between 2 and 4 people." };
  }
  const code = input.code.toUpperCase();
  if (db.trips.some((trip) => trip.code === code)) {
    return { ok: false, error: "That trip code is already used." };
  }

  return {
    ok: true,
    code,
    db: {
      trips: [
        ...db.trips,
        {
          id: input.tripId,
          code,
          name,
          expectedMembers: input.expectedMembers,
          status: "voting",
          organizerMemberId: input.memberId,
          createdAt: input.now,
        },
      ],
      members: [
        ...db.members,
        {
          id: input.memberId,
          tripId: input.tripId,
          name: organizerName,
          tokenHash: input.tokenHash,
          submittedAt: null,
          createdAt: input.now,
        },
      ],
      ratings: db.ratings,
    },
  };
}

export function joinTrip(
  db: Database,
  input: { code: string; name: string; memberId: string; tokenHash: string; now: string },
): (Ok & { code: string }) | Fail {
  const trip = tripByCode(db, input.code);
  if (!trip) return { ok: false, error: "No trip found with that code." };
  if (trip.status === "revealed") {
    return { ok: false, error: "Voting is already closed for this trip." };
  }
  const name = cleanName(input.name, "name", 24);
  if (typeof name !== "string") return name;
  const members = db.members.filter((member) => member.tripId === trip.id);
  if (members.some((member) => member.name.toLowerCase() === name.toLowerCase())) {
    return {
      ok: false,
      error: "That name is already in this trip. If it is you, open the link on the phone you used first.",
    };
  }
  if (members.length >= trip.expectedMembers) {
    return { ok: false, error: "This trip is already full." };
  }

  return {
    ok: true,
    code: trip.code,
    db: {
      ...db,
      members: [
        ...db.members,
        {
          id: input.memberId,
          tripId: trip.id,
          name,
          tokenHash: input.tokenHash,
          submittedAt: null,
          createdAt: input.now,
        },
      ],
    },
  };
}

export function saveRatings(
  db: Database,
  input: {
    code: string;
    tokenHash: string;
    destinationSlug: string;
    scores: Record<string, number>;
    note: string;
    now: string;
  },
): Ok | Fail {
  const trip = tripByCode(db, input.code);
  if (!trip) return { ok: false, error: "No trip found with that code." };
  if (trip.status === "revealed") {
    return { ok: false, error: "Voting is closed, so ratings can no longer change." };
  }
  const member = memberByToken(db, trip.id, input.tokenHash);
  if (!member) return { ok: false, error: "Open the trip again from this phone so we know who you are." };
  if (!destinationSlugs.has(input.destinationSlug)) {
    return { ok: false, error: "That destination is not part of this trip." };
  }
  const note = input.note.trim().slice(0, 280);
  const rows: RatingRow[] = [];
  for (const [key, score] of Object.entries(input.scores)) {
    if (!criterionKeySet.has(key)) return { ok: false, error: "One of the rating questions is not valid." };
    if (!Number.isInteger(score) || score < 1 || score > 10) {
      return { ok: false, error: "Scores have to be whole numbers from 1 to 10." };
    }
    rows.push({
      memberId: member.id,
      destinationSlug: input.destinationSlug,
      criterionKey: key,
      score,
      note: note || null,
      updatedAt: input.now,
    });
  }

  return {
    ok: true,
    db: {
      ...db,
      ratings: [
        ...db.ratings.filter(
          (rating) => !(rating.memberId === member.id && rating.destinationSlug === input.destinationSlug),
        ),
        ...rows,
      ],
    },
  };
}

function ballotComplete(db: Database, memberId: string): boolean {
  const mine = db.ratings.filter((rating) => rating.memberId === memberId);
  for (const destination of destinations) {
    for (const criterion of criteria) {
      const row = mine.find(
        (rating) => rating.destinationSlug === destination.slug && rating.criterionKey === criterion.key,
      );
      if (!row) return false;
    }
  }
  return true;
}

function submittedCount(db: Database, tripId: string, members = db.members): number {
  return members.filter((member) => member.tripId === tripId && member.submittedAt).length;
}

export function submitRatings(
  db: Database,
  input: { code: string; tokenHash: string; now: string },
): (Ok & { revealed: boolean }) | Fail {
  const trip = tripByCode(db, input.code);
  if (!trip) return { ok: false, error: "No trip found with that code." };
  if (trip.status === "revealed") {
    return { ok: false, error: "Voting is already closed." };
  }
  const member = memberByToken(db, trip.id, input.tokenHash);
  if (!member) return { ok: false, error: "Open the trip again from this phone so we know who you are." };
  if (!ballotComplete(db, member.id)) {
    return { ok: false, error: "Rate every destination before you submit." };
  }

  const members = db.members.map((item) =>
    item.id === member.id ? { ...item, submittedAt: item.submittedAt ?? input.now } : item,
  );
  const revealed = submittedCount(db, trip.id, members) >= trip.expectedMembers;
  return {
    ok: true,
    revealed,
    db: {
      ...db,
      members,
      trips: db.trips.map((item) =>
        item.id === trip.id ? { ...item, status: revealed ? "revealed" : item.status } : item,
      ),
    },
  };
}

export function closeVoting(
  db: Database,
  input: { code: string; tokenHash: string },
): (Ok & { revealed: boolean }) | Fail {
  const trip = tripByCode(db, input.code);
  if (!trip) return { ok: false, error: "No trip found with that code." };
  if (trip.status === "revealed") return { ok: true, revealed: true, db };
  const member = memberByToken(db, trip.id, input.tokenHash);
  if (!member || member.id !== trip.organizerMemberId) {
    return { ok: false, error: "Only the person who created the trip can close voting." };
  }
  if (submittedCount(db, trip.id) < 1) {
    return { ok: false, error: "Nobody has submitted ratings yet." };
  }
  return {
    ok: true,
    revealed: true,
    db: {
      ...db,
      trips: db.trips.map((item) => (item.id === trip.id ? { ...item, status: "revealed" } : item)),
    },
  };
}
