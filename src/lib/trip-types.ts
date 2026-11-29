export type TripStatus = "voting" | "revealed";
export type StorageMode = "supabase" | "local";

export type TripRow = {
  id: string;
  code: string;
  name: string;
  expectedMembers: number;
  status: TripStatus;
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
  submitted: boolean;
  isYou: boolean;
  isOrganizer: boolean;
};

export type RatingDTO = {
  memberId: string;
  destinationSlug: string;
  criterionKey: string;
  score: number;
  note: string | null;
};

export type TripView = {
  code: string;
  name: string;
  expectedMembers: number;
  status: TripStatus;
  you: {
    id: string;
    name: string;
    isOrganizer: boolean;
    submitted: boolean;
  } | null;
  tokenInvalid: boolean;
  members: PublicMember[];
  yourRatings: RatingDTO[];
  allRatings: RatingDTO[] | null;
};

export type ActionError = { ok: false; error: string };

export function emptyDatabase(): Database {
  return { trips: [], members: [], ratings: [] };
}
