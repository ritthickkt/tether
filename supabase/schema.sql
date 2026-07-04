-- Run this once in the Supabase SQL editor (or via `supabase db push`).

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete cascade,
  name text not null,
  age int,
  role text not null check (role in ('Founder', 'Graduate')),
  title text not null default '',
  bio text not null default '',
  location text not null default '',
  latitude double precision,
  longitude double precision,
  image_url text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists swipes (
  id uuid primary key default gen_random_uuid(),
  swiper_profile_id uuid not null references profiles (id) on delete cascade,
  target_profile_id uuid not null references profiles (id) on delete cascade,
  direction text not null check (direction in ('like', 'pass')),
  created_at timestamptz not null default now(),
  unique (swiper_profile_id, target_profile_id)
);

create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  profile_a uuid not null references profiles (id) on delete cascade,
  profile_b uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (profile_a, profile_b)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches (id) on delete cascade,
  sender_profile_id uuid not null references profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- Helper used by RLS policies and the record_swipe function below to resolve
-- the calling user's own profile id without exposing other users' rows.
create or replace function my_profile_id()
returns uuid
language sql
security definer
stable
as $$
  select id from profiles where user_id = auth.uid();
$$;

-- Records a swipe and atomically creates a match if the target already liked
-- the caller. Runs as SECURITY DEFINER so it can check the target's prior
-- swipe without granting the client broad read access to other users' swipes.
create or replace function record_swipe(target uuid, dir text)
returns table (matched boolean, match_id uuid)
language plpgsql
security definer
as $$
declare
  me uuid := my_profile_id();
  reciprocal_like boolean;
  existing_match uuid;
  new_match uuid;
begin
  if me is null then
    raise exception 'No profile found for current user';
  end if;

  insert into swipes (swiper_profile_id, target_profile_id, direction)
  values (me, target, dir)
  on conflict (swiper_profile_id, target_profile_id) do update set direction = excluded.direction;

  if dir <> 'like' then
    return query select false, null::uuid;
    return;
  end if;

  select exists (
    select 1 from swipes
    where swiper_profile_id = target and target_profile_id = me and direction = 'like'
  ) into reciprocal_like;

  if not reciprocal_like then
    return query select false, null::uuid;
    return;
  end if;

  select id into existing_match from matches
  where (profile_a = least(me, target) and profile_b = greatest(me, target));

  if existing_match is not null then
    return query select true, existing_match;
    return;
  end if;

  insert into matches (profile_a, profile_b)
  values (least(me, target), greatest(me, target))
  returning id into new_match;

  return query select true, new_match;
end;
$$;

alter table profiles enable row level security;
alter table swipes enable row level security;
alter table matches enable row level security;
alter table messages enable row level security;

-- Profiles: any signed-in user can browse the discover deck; you can only
-- create/edit your own profile.
create policy "profiles are readable by authenticated users" on profiles
  for select using (auth.role() = 'authenticated');

create policy "users manage their own profile" on profiles
  for insert with check (auth.uid() = user_id);

create policy "users update their own profile" on profiles
  for update using (auth.uid() = user_id);

-- Swipes: you can only see and create your own swipes. Match detection is
-- handled server-side by record_swipe(), which runs with elevated rights.
create policy "users see their own swipes" on swipes
  for select using (swiper_profile_id = my_profile_id());

create policy "users insert their own swipes" on swipes
  for insert with check (swiper_profile_id = my_profile_id());

-- Matches: visible only to the two matched profiles.
create policy "users see their own matches" on matches
  for select using (my_profile_id() in (profile_a, profile_b));

-- Messages: readable/writable only by participants of the match.
create policy "participants read match messages" on messages
  for select using (
    exists (
      select 1 from matches
      where matches.id = messages.match_id
        and my_profile_id() in (matches.profile_a, matches.profile_b)
    )
  );

create policy "participants send match messages" on messages
  for insert with check (
    sender_profile_id = my_profile_id()
    and exists (
      select 1 from matches
      where matches.id = messages.match_id
        and my_profile_id() in (matches.profile_a, matches.profile_b)
    )
  );

-- Realtime for live chat.
alter publication supabase_realtime add table messages;

-- Migration: safe to re-run if you already applied the schema above before
-- location support was added.
alter table profiles add column if not exists latitude double precision;
alter table profiles add column if not exists longitude double precision;

-- Storage bucket for profile photos. Each user can only write inside a
-- folder named after their own auth uid (avatars/<uid>/photo.jpg); anyone
-- can read since avatars are shown to other users while browsing Discover.
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "public read of avatars" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "users upload their own avatar" on storage.objects
  for insert with check (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users update their own avatar" on storage.objects
  for update using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users delete their own avatar" on storage.objects
  for delete using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Blocking and reporting, for basic safety.
create table if not exists blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_profile_id uuid not null references profiles (id) on delete cascade,
  blocked_profile_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (blocker_profile_id, blocked_profile_id)
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_profile_id uuid not null references profiles (id) on delete cascade,
  reported_profile_id uuid not null references profiles (id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);

alter table blocks enable row level security;
alter table reports enable row level security;

create policy "users manage their own blocks" on blocks
  for all using (blocker_profile_id = my_profile_id())
  with check (blocker_profile_id = my_profile_id());

create policy "users create their own reports" on reports
  for insert with check (reporter_profile_id = my_profile_id());

create policy "users see their own reports" on reports
  for select using (reporter_profile_id = my_profile_id());

-- Bidirectional block check: true if either side has blocked the other.
-- SECURITY DEFINER so it can read the caller's blocks even though the
-- `blocks` RLS policy above only exposes rows where you are the blocker.
create or replace function is_blocked_pair(other uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from blocks
    where (blocker_profile_id = my_profile_id() and blocked_profile_id = other)
       or (blocker_profile_id = other and blocked_profile_id = my_profile_id())
  );
$$;

-- Replace the original profiles select policy so blocked pairs can no
-- longer see each other at all (Discover, Matches, Messages).
drop policy if exists "profiles are readable by authenticated users" on profiles;
create policy "profiles are readable by authenticated users" on profiles
  for select using (auth.role() = 'authenticated' and not is_blocked_pair(id));

-- Push notifications: stores each user's Expo push token in its own table
-- (rather than on `profiles`, which is readable by any authenticated user)
-- since anyone holding a push token can send that device a notification via
-- Expo's public push API. Only the owner can read/write their own row; the
-- notify Edge Function (see supabase/functions/README.md) reads across all
-- rows using the service-role key, which bypasses RLS entirely.
create table if not exists push_tokens (
  profile_id uuid primary key references profiles (id) on delete cascade,
  token text not null,
  updated_at timestamptz not null default now()
);

alter table push_tokens enable row level security;

create policy "users manage their own push token" on push_tokens
  for all using (profile_id = my_profile_id())
  with check (profile_id = my_profile_id());
