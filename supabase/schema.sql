-- Trip Decider
-- Run this once in the Supabase SQL editor.
-- The app uses the service-role key on the server only.
-- Row level security is on, with no public policies, so the anon key cannot read or write.

create extension if not exists pgcrypto;

create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  expected_members integer not null check (expected_members between 2 and 4),
  status text not null default 'voting' check (status in ('voting', 'revealed')),
  organizer_member_id uuid,
  created_at timestamptz not null default now()
);

-- Second vote: where to go after Almaty. Safe to run on an existing database.
alter table trips
  add column if not exists phase2_status text not null default 'voting'
  check (phase2_status in ('voting', 'revealed'));

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips (id) on delete cascade,
  name text not null,
  token_hash text not null,
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists members_trip_id_idx on members (trip_id);

alter table trips
  drop constraint if exists trips_organizer_member_fk;

alter table trips
  add constraint trips_organizer_member_fk
  foreign key (organizer_member_id) references members (id);

create table if not exists ratings (
  member_id uuid not null references members (id) on delete cascade,
  destination_slug text not null,
  criterion_key text not null,
  score integer not null check (score between 1 and 10),
  note text check (note is null or char_length(note) <= 280),
  updated_at timestamptz not null default now(),
  primary key (member_id, destination_slug, criterion_key)
);

create index if not exists ratings_member_id_idx on ratings (member_id);

alter table trips enable row level security;
alter table members enable row level security;
alter table ratings enable row level security;
