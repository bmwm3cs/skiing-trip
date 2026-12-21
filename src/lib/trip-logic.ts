import { places } from "@/data/places";
import {
  VOTE_KEY,
  choiceFromScore,
  choiceScore,
  choices,
  type Choice,
  type Database,
  type MemberRow,
  type RatingRow,
  type TripRow,
  type TripView,
  type VoteDTO,
} from "./trip-types";

const placeSlugs = new Set(places.map((item) => item.slug));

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

function votesOf(db: Database, memberId: string): VoteDTO[] {
  const votes: VoteDTO[] = [];
  for (const rating of db.ratings) {
    if (rating.memberId !== memberId || rating.criterionKey !== VOTE_KEY || !placeSlugs.has(rating.destinationSlug)) continue;
    const choice = choiceFromScore(rating.score);
    if (choice) votes.push({ memberId, slug: rating.destinationSlug, choice });
  }
  return votes;
}

function isDone(db: Database, memberId: string): boolean {
  return votesOf(db, memberId).length === placeSlugs.size;
}

function tripMembers(db: Database, trip: TripRow): MemberRow[] {
  return db.members.filter((member) => member.tripId === trip.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** The result opens when everyone expected has voted on every place, or the organizer ends it early. */
export function isRevealed(db: Database, trip: TripRow): boolean {
  if (trip.phase2Status === "revealed") return true;
  const done = tripMembers(db, trip).filter((member) => isDone(db, member.id)).length;
  return done >= trip.expectedMembers;
}

export function viewTrip(db: Database, code: string, tokenHash: string | null): TripView | Fail {
  const trip = tripByCode(db, code);
  if (!trip) return { ok: false, error: "No trip found with that code." };
  const members = tripMembers(db, trip);
  const you = tokenHash ? members.find((member) => member.tokenHash === tokenHash) ?? null : null;
  const revealed = isRevealed(db, trip);
  const yourVotes: Record<string, Choice> = {};
  if (you) for (const vote of votesOf(db, you.id)) yourVotes[vote.slug] = vote.choice;

  return {
    code: trip.code,
    name: trip.name,
    expectedMembers: trip.expectedMembers,
    revealed,
    tokenInvalid: Boolean(tokenHash) && !you,
    you: you
      ? { id: you.id, name: you.name, isOrganizer: you.id === trip.organizerMemberId, done: isDone(db, you.id) }
      : null,
    members: members.map((member) => ({
      id: member.id,
      name: member.name,
      done: isDone(db, member.id),
      isYou: you?.id === member.id,
      isOrganizer: member.id === trip.organizerMemberId,
    })),
    yourVotes,
    allVotes: revealed ? members.filter((member) => isDone(db, member.id)).flatMap((member) => votesOf(db, member.id)) : null,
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
          phase2Status: "voting",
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
  if (isRevealed(db, trip)) {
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

export function saveVote(
  db: Database,
  input: { code: string; tokenHash: string; slug: string; choice: string; now: string },
): Ok | Fail {
  const trip = tripByCode(db, input.code);
  if (!trip) return { ok: false, error: "No trip found with that code." };
  if (isRevealed(db, trip)) {
    return { ok: false, error: "Voting is closed, so votes can no longer change." };
  }
  const member = memberByToken(db, trip.id, input.tokenHash);
  if (!member) return { ok: false, error: "Open the trip again from this phone so we know who you are." };
  if (!placeSlugs.has(input.slug)) {
    return { ok: false, error: "That destination is not part of this trip." };
  }
  if (!(choices as readonly string[]).includes(input.choice)) {
    return { ok: false, error: "That vote is not valid." };
  }

  const row: RatingRow = {
    memberId: member.id,
    destinationSlug: input.slug,
    criterionKey: VOTE_KEY,
    score: choiceScore[input.choice as Choice],
    note: null,
    updatedAt: input.now,
  };
  return {
    ok: true,
    db: {
      ...db,
      ratings: [
        ...db.ratings.filter(
          (rating) =>
            !(rating.memberId === member.id && rating.destinationSlug === input.slug && rating.criterionKey === VOTE_KEY),
        ),
        row,
      ],
    },
  };
}

export function closeVoting(
  db: Database,
  input: { code: string; tokenHash: string },
): (Ok & { revealed: boolean }) | Fail {
  const trip = tripByCode(db, input.code);
  if (!trip) return { ok: false, error: "No trip found with that code." };
  if (isRevealed(db, trip)) return { ok: true, revealed: true, db };
  const member = memberByToken(db, trip.id, input.tokenHash);
  if (!member || member.id !== trip.organizerMemberId) {
    return { ok: false, error: "Only the person who created the trip can close voting." };
  }
  if (!tripMembers(db, trip).some((item) => isDone(db, item.id))) {
    return { ok: false, error: "Nobody has finished voting yet." };
  }
  return {
    ok: true,
    revealed: true,
    db: {
      ...db,
      trips: db.trips.map((item) => (item.id === trip.id ? { ...item, phase2Status: "revealed" } : item)),
    },
  };
}
