import "server-only";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { getSupabase } from "./supabase";
import { emptyDatabase, type Database, type MemberRow, type RatingRow, type StorageMode, type TripRow } from "./trip-types";

const filePath = path.join(process.cwd(), ".data", "store.json");

let chain: Promise<unknown> = Promise.resolve();

export function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(task, task);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function storageMode(): { mode: StorageMode; warning?: string } {
  const hasUrl = Boolean(process.env.SUPABASE_URL);
  const hasKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (hasUrl && hasKey) return { mode: "supabase" };
  if (hasUrl || hasKey) {
    return {
      mode: "local",
      warning: "Supabase is only half configured, so this trip is stored in demo mode on the server.",
    };
  }
  return { mode: "local" };
}

export async function loadDatabase(code: string | null): Promise<Database> {
  if (storageMode().mode === "supabase") return loadSupabase(code);
  return readFileStore();
}

export async function saveDatabase(before: Database, after: Database): Promise<void> {
  if (storageMode().mode === "supabase") {
    await saveSupabase(before, after);
    return;
  }
  await writeFileStore(after);
}

async function readFileStore(): Promise<Database> {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as Database;
    return {
      trips: (parsed.trips ?? []).map((trip) => ({ ...trip, phase2Status: trip.phase2Status ?? "voting" })),
      members: parsed.members ?? [],
      ratings: parsed.ratings ?? [],
    };
  } catch {
    return emptyDatabase();
  }
}

async function writeFileStore(db: Database): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(db, null, 2), "utf8");
}

type TripSql = {
  id: string;
  code: string;
  name: string;
  expected_members: number;
  status: TripRow["status"];
  phase2_status?: TripRow["phase2Status"] | null;
  organizer_member_id: string | null;
  created_at: string;
};

type MemberSql = {
  id: string;
  trip_id: string;
  name: string;
  token_hash: string;
  submitted_at: string | null;
  created_at: string;
};

type RatingSql = {
  member_id: string;
  destination_slug: string;
  criterion_key: string;
  score: number;
  note: string | null;
  updated_at: string;
};

function tripFromSql(row: TripSql): TripRow {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    expectedMembers: row.expected_members,
    status: row.status,
    phase2Status: row.phase2_status ?? "voting",
    organizerMemberId: row.organizer_member_id,
    createdAt: row.created_at,
  };
}

function memberFromSql(row: MemberSql): MemberRow {
  return {
    id: row.id,
    tripId: row.trip_id,
    name: row.name,
    tokenHash: row.token_hash,
    submittedAt: row.submitted_at,
    createdAt: row.created_at,
  };
}

function ratingFromSql(row: RatingSql): RatingRow {
  return {
    memberId: row.member_id,
    destinationSlug: row.destination_slug,
    criterionKey: row.criterion_key,
    score: row.score,
    note: row.note,
    updatedAt: row.updated_at,
  };
}

async function loadSupabase(code: string | null): Promise<Database> {
  if (!code) return emptyDatabase();
  const supabase = getSupabase();
  if (!supabase) return emptyDatabase();
  const { data: trip, error } = await supabase.from("trips").select("*").eq("code", code.toUpperCase()).maybeSingle();
  if (error) throw new Error(error.message);
  if (!trip) return emptyDatabase();
  const { data: members, error: memberError } = await supabase.from("members").select("*").eq("trip_id", trip.id);
  if (memberError) throw new Error(memberError.message);
  const memberRows = (members ?? []) as MemberSql[];
  const ids = memberRows.map((member) => member.id);
  let ratingRows: RatingSql[] = [];
  if (ids.length > 0) {
    const { data: ratings, error: ratingError } = await supabase.from("ratings").select("*").in("member_id", ids);
    if (ratingError) throw new Error(ratingError.message);
    ratingRows = (ratings ?? []) as RatingSql[];
  }
  return {
    trips: [tripFromSql(trip as TripSql)],
    members: memberRows.map(memberFromSql),
    ratings: ratingRows.map(ratingFromSql),
  };
}

function sameJson(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

async function saveSupabase(before: Database, after: Database): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase is not configured.");

  const newTrips = after.trips.filter((trip) => !before.trips.some((item) => item.id === trip.id));
  const updatedTrips = after.trips.filter((trip) => {
    const previous = before.trips.find((item) => item.id === trip.id);
    return previous && !sameJson(previous, trip);
  });
  const newMembers = after.members.filter((member) => !before.members.some((item) => item.id === member.id));
  const updatedMembers = after.members.filter((member) => {
    const previous = before.members.find((item) => item.id === member.id);
    return previous && !sameJson(previous, member);
  });
  const ratingKey = (rating: RatingRow) => `${rating.memberId}:${rating.destinationSlug}:${rating.criterionKey}`;
  const afterKeys = new Set(after.ratings.map(ratingKey));
  const upserts = after.ratings.filter((rating) => {
    const previous = before.ratings.find((item) => ratingKey(item) === ratingKey(rating));
    return !previous || !sameJson(previous, rating);
  });
  const removed = before.ratings.filter((rating) => !afterKeys.has(ratingKey(rating)));

  for (const trip of newTrips) {
    const { error } = await supabase.from("trips").insert({
      id: trip.id,
      code: trip.code,
      name: trip.name,
      expected_members: trip.expectedMembers,
      status: "voting",
      organizer_member_id: null,
      created_at: trip.createdAt,
    });
    if (error) throw new Error(error.message);
  }

  for (const member of newMembers) {
    const { error } = await supabase.from("members").insert({
      id: member.id,
      trip_id: member.tripId,
      name: member.name,
      token_hash: member.tokenHash,
      submitted_at: member.submittedAt,
      created_at: member.createdAt,
    });
    if (error) throw new Error(error.message);
  }

  for (const trip of [...newTrips, ...updatedTrips]) {
    const previous = before.trips.find((item) => item.id === trip.id);
    // Only send phase2_status when it changes, so a database without the phase-2 migration keeps working.
    const phase2 = previous && previous.phase2Status !== trip.phase2Status ? { phase2_status: trip.phase2Status } : {};
    const { error } = await supabase
      .from("trips")
      .update({
        name: trip.name,
        expected_members: trip.expectedMembers,
        status: trip.status,
        organizer_member_id: trip.organizerMemberId,
        ...phase2,
      })
      .eq("id", trip.id);
    if (error) throw new Error(error.message);
  }

  for (const member of updatedMembers) {
    const { error } = await supabase
      .from("members")
      .update({ name: member.name, submitted_at: member.submittedAt, token_hash: member.tokenHash })
      .eq("id", member.id);
    if (error) throw new Error(error.message);
  }

  if (upserts.length > 0) {
    const { error } = await supabase.from("ratings").upsert(
      upserts.map((rating) => ({
        member_id: rating.memberId,
        destination_slug: rating.destinationSlug,
        criterion_key: rating.criterionKey,
        score: rating.score,
        note: rating.note,
        updated_at: rating.updatedAt,
      })),
      { onConflict: "member_id,destination_slug,criterion_key" },
    );
    if (error) throw new Error(error.message);
  }

  for (const rating of removed) {
    const { error } = await supabase
      .from("ratings")
      .delete()
      .eq("member_id", rating.memberId)
      .eq("destination_slug", rating.destinationSlug)
      .eq("criterion_key", rating.criterionKey);
    if (error) throw new Error(error.message);
  }
}
