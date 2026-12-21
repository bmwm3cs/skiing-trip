export type TripStatus = "voting" | "revealed";
export type StorageMode = "supabase" | "local";

export const choices = ["love", "okay", "no"] as const;
export type Choice = (typeof choices)[number];

/** Votes reuse the ratings table: one row per person and place, under this criterion key. */
export const VOTE_KEY = "pick";

export const choiceScore: Record<Choice, number> = { love: 3, okay: 2, no: 1 };

export function choiceFromScore(score: number): Choice | null {
  return choices.find((choice) => choiceScore[choice] === score) ?? null;
}

export type TripRow = {
  id: string;
  code: string;
  name: string;
  expectedMembers: number;
  /** The first vote (the ski stop). Kept for old trips; the app no longer changes it. */
  status: TripStatus;
  /** The second vote (where to go after Almaty). */
  phase2Status: TripStatus;
  organizerMemberId: string | null;
  createdAt: string;
};

export type MemberRow = {
  id: string;
  tripId: string;
  name: string;
  tokenHash: string;
  submittedAt: string | null;
  createdAt: string;
};

export type RatingRow = {
  memberId: string;
  destinationSlug: string;
  criterionKey: string;
  score: number;
  note: string | null;
  updatedAt: string;
};

export type Database = {
  trips: TripRow[];
  members: MemberRow[];
  ratings: RatingRow[];
};

export type PublicMember = {
  id: string;
  name: string;
  done: boolean;
  isYou: boolean;
  isOrganizer: boolean;
};

export type VoteDTO = {
  memberId: string;
  slug: string;
  choice: Choice;
};

export type TripView = {
  code: string;
  name: string;
  expectedMembers: number;
  revealed: boolean;
  you: {
    id: string;
    name: string;
    isOrganizer: boolean;
    done: boolean;
  } | null;
  tokenInvalid: boolean;
  members: PublicMember[];
  yourVotes: Record<string, Choice>;
  allVotes: VoteDTO[] | null;
};

export type ActionError = { ok: false; error: string };

export function emptyDatabase(): Database {
  return { trips: [], members: [], ratings: [] };
}
