-- taste. backend schema (run in Supabase SQL editor, then seed.sql)
create extension if not exists "uuid-ossp";

create table if not exists profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid unique references auth.users(id) on delete cascade,
  handle text unique not null,
  display_name text not null,
  home_city text default 'Seattle',
  avatar_color text not null default '#2f7d67',
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists lists (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  category text not null default 'food',
  cover text,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists list_items (
  id uuid primary key default uuid_generate_v4(),
  list_id uuid not null references lists(id) on delete cascade,
  position int not null default 0,
  name text not null,
  neighborhood text,
  note text,
  lat double precision,
  lng double precision
);

create table if not exists follows (
  follower_id uuid not null references profiles(id) on delete cascade,
  followee_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id)
);

create table if not exists checkins (
  user_id uuid not null references profiles(id) on delete cascade,
  item_id uuid not null references list_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists meetups (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  spot_name text,
  planned_on date,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists meetup_rsvps (
  meetup_id uuid not null references meetups(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'in',
  primary key (meetup_id, profile_id)
);

create table if not exists feedback (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references profiles(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists starter_lists (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  category text not null,
  cover text,
  note text,
  position int not null default 0
);

create table if not exists starter_items (
  id uuid primary key default uuid_generate_v4(),
  starter_list_id uuid not null references starter_lists(id) on delete cascade,
  position int not null,
  name text not null,
  neighborhood text,
  note text,
  lat double precision,
  lng double precision
);

-- profile creation on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare base text; h text; n int := 0;
begin
  base := lower(regexp_replace(split_part(new.email, '@', 1), '[^a-z0-9]', '', 'g'));
  if base = '' then base := 'taster'; end if;
  h := base;
  while exists (select 1 from profiles where handle = h) loop
    n := n + 1; h := base || n;
  end loop;
  insert into profiles (user_id, handle, display_name)
  values (new.id, h, coalesce(new.raw_user_meta_data->>'display_name', base));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- first-login starter lists
create or replace function public.bootstrap_starter_lists()
returns void language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  select id into p from profiles where user_id = auth.uid();
  if p is null then raise exception 'no profile for user'; end if;
  if exists (select 1 from lists where owner_id = p) then return; end if;
  insert into lists (owner_id, title, category, cover, note)
    select p, title, category, cover, note from starter_lists order by position;
  insert into list_items (list_id, position, name, neighborhood, note, lat, lng)
    select l.id, si.position, si.name, si.neighborhood, si.note, si.lat, si.lng
    from starter_items si
    join starter_lists sl on sl.id = si.starter_list_id
    join lists l on l.owner_id = p and l.title = sl.title;
end $$;

grant execute on function public.bootstrap_starter_lists() to authenticated;

-- row level security
alter table profiles enable row level security;
alter table lists enable row level security;
alter table list_items enable row level security;
alter table follows enable row level security;
alter table checkins enable row level security;
alter table meetups enable row level security;
alter table meetup_rsvps enable row level security;
alter table feedback enable row level security;
alter table starter_lists enable row level security;
alter table starter_items enable row level security;

create policy "profiles readable by signed-in" on profiles for select to authenticated using (true);
create policy "update own profile" on profiles for update to authenticated using (user_id = auth.uid());

create policy "lists readable" on lists for select to authenticated using (true);
create policy "create own lists" on lists for insert to authenticated
  with check (owner_id in (select id from profiles where user_id = auth.uid()));
create policy "edit own lists" on lists for update to authenticated
  using (owner_id in (select id from profiles where user_id = auth.uid()));
create policy "delete own lists" on lists for delete to authenticated
  using (owner_id in (select id from profiles where user_id = auth.uid()));

create policy "items readable" on list_items for select to authenticated using (true);
create policy "add items to own lists" on list_items for insert to authenticated
  with check (list_id in (select l.id from lists l join profiles p on p.id = l.owner_id where p.user_id = auth.uid()));
create policy "edit items in own lists" on list_items for update to authenticated
  using (list_id in (select l.id from lists l join profiles p on p.id = l.owner_id where p.user_id = auth.uid()));
create policy "delete items in own lists" on list_items for delete to authenticated
  using (list_id in (select l.id from lists l join profiles p on p.id = l.owner_id where p.user_id = auth.uid()));

create policy "follows readable" on follows for select to authenticated using (true);
create policy "follow as self" on follows for insert to authenticated
  with check (follower_id in (select id from profiles where user_id = auth.uid()));
create policy "unfollow as self" on follows for delete to authenticated
  using (follower_id in (select id from profiles where user_id = auth.uid()));

create policy "checkins readable" on checkins for select to authenticated using (true);
create policy "check in as self" on checkins for insert to authenticated
  with check (user_id in (select id from profiles where user_id = auth.uid()));
create policy "uncheck as self" on checkins for delete to authenticated
  using (user_id in (select id from profiles where user_id = auth.uid()));

create policy "meetups readable" on meetups for select to authenticated using (true);
create policy "create own meetups" on meetups for insert to authenticated
  with check (creator_id in (select id from profiles where user_id = auth.uid()));
create policy "edit own meetups" on meetups for update to authenticated
  using (creator_id in (select id from profiles where user_id = auth.uid()));
create policy "delete own meetups" on meetups for delete to authenticated
  using (creator_id in (select id from profiles where user_id = auth.uid()));

create policy "rsvps readable" on meetup_rsvps for select to authenticated using (true);
create policy "rsvp as self" on meetup_rsvps for insert to authenticated
  with check (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "change own rsvp" on meetup_rsvps for update to authenticated
  using (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "delete own rsvp" on meetup_rsvps for delete to authenticated
  using (profile_id in (select id from profiles where user_id = auth.uid()));

create policy "send feedback as self" on feedback for insert to authenticated
  with check (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "read own feedback" on feedback for select to authenticated
  using (profile_id in (select id from profiles where user_id = auth.uid()));

create policy "starter content readable" on starter_lists for select to authenticated using (true);
create policy "starter items readable" on starter_items for select to authenticated using (true);
