-- Job Coach Guide: online database (Supabase Postgres).
-- The same tables as the local SQLite database in server/src/db/database.js.
-- Visitors (the "anon" role) can READ the guide tables only. They cannot read or change
-- reports, feedback or timing directly: they can only call the small functions below.

create table public.towns (
  id text primary key,
  sort integer not null,
  name_en text not null,
  name_bm text not null,
  region_en text,
  region_bm text
);

create table public.levels (
  id text primary key,
  sort integer not null,
  name_en text not null,
  name_bm text not null,
  desc_en text,
  desc_bm text
);

create table public.places (
  id text primary key,
  town_id text not null references public.towns (id),
  kind text not null check (kind in ('jobcoach', 'skills')),
  name_en text not null,
  name_bm text not null,
  what_en text,
  what_bm text,
  phone text,
  phone_note_en text,
  phone_note_bm text,
  address text,
  email text,
  email_note_en text,
  email_note_bm text,
  website text,
  levels text not null,            -- comma list: low,mod,sig
  last_checked date not null,
  source text not null,
  evidence text,                   -- Evidence Register ID
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create index places_town_id_idx on public.places (town_id);

create table public.not_listed (
  id text primary key,
  town_id text not null references public.towns (id),
  name text not null,
  note_en text,
  note_bm text,
  evidence text
);
create index not_listed_town_id_idx on public.not_listed (town_id);

create table public.reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  town_id text,
  place_id text references public.places (id),
  message text not null check (char_length(message) between 5 and 1000),
  status text not null default 'new' check (status in ('new', 'checked', 'fixed'))
);
create index reports_place_id_idx on public.reports (place_id);

create table public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  town_id text,
  level text,
  rating text not null check (rating in ('yes', 'some', 'no'))
);

-- Usability test timing (Gate 3 pass mark). Anonymous: a random id made by the browser.
create table public.task_times (
  session_id text primary key check (session_id ~ '^[A-Za-z0-9-]{8,64}$'),
  started_at timestamptz not null default clock_timestamp(),
  finished_at timestamptz,
  seconds integer
);

-- Row Level Security: on for every table.
alter table public.towns enable row level security;
alter table public.levels enable row level security;
alter table public.places enable row level security;
alter table public.not_listed enable row level security;
alter table public.reports enable row level security;
alter table public.feedback enable row level security;
alter table public.task_times enable row level security;

-- Anyone may read the guide itself (only active places).
create policy "Anyone can read towns" on public.towns for select to anon, authenticated using (true);
create policy "Anyone can read levels" on public.levels for select to anon, authenticated using (true);
create policy "Anyone can read active places" on public.places for select to anon, authenticated using (active);
create policy "Anyone can read not-listed notes" on public.not_listed for select to anon, authenticated using (true);
-- No policies on reports, feedback and task_times: visitors cannot read or change them.

-- The only ways for visitors to save something. Each checks its input.
create function public.add_report(p_town_id text, p_place_id text, p_message text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id bigint;
begin
  if p_message is null or char_length(trim(p_message)) not between 5 and 1000 then
    raise exception 'message must be 5 to 1000 characters' using errcode = '22023';
  end if;
  insert into public.reports (town_id, place_id, message)
  values (p_town_id, p_place_id, trim(p_message))
  returning id into new_id;
  return new_id;
end;
$$;

create function public.add_feedback(p_town_id text, p_level text, p_rating text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id bigint;
begin
  if p_rating is null or p_rating not in ('yes', 'some', 'no') then
    raise exception 'rating must be yes, some or no' using errcode = '22023';
  end if;
  insert into public.feedback (town_id, level, rating)
  values (p_town_id, p_level, p_rating)
  returning id into new_id;
  return new_id;
end;
$$;

create function public.start_task(p_session_id text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.task_times (session_id) values (p_session_id)
  on conflict (session_id) do nothing;
$$;

-- Returns the seconds, or null if the session was never started.
create function public.finish_task(p_session_id text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  secs integer;
begin
  update public.task_times
     set finished_at = clock_timestamp(),
         seconds = round(extract(epoch from (clock_timestamp() - started_at)))::integer
   where session_id = p_session_id and finished_at is null;
  select seconds into secs from public.task_times where session_id = p_session_id;
  return secs;
end;
$$;

revoke execute on function public.add_report(text, text, text) from public;
revoke execute on function public.add_feedback(text, text, text) from public;
revoke execute on function public.start_task(text) from public;
revoke execute on function public.finish_task(text) from public;
grant execute on function public.add_report(text, text, text) to anon, authenticated;
grant execute on function public.add_feedback(text, text, text) to anon, authenticated;
grant execute on function public.start_task(text) to anon, authenticated;
grant execute on function public.finish_task(text) to anon, authenticated;
