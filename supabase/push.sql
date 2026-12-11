-- push notification subscriptions (run in Supabase SQL editor)
create table if not exists push_subscriptions (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid not null references profiles(id) on delete cascade,
  endpoint text unique not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

alter table push_subscriptions enable row level security;

create policy "read own push subs" on push_subscriptions for select to authenticated
  using (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "add own push subs" on push_subscriptions for insert to authenticated
  with check (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "update own push subs" on push_subscriptions for update to authenticated
  using (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "delete own push subs" on push_subscriptions for delete to authenticated
  using (profile_id in (select id from profiles where user_id = auth.uid()));

grant select, insert, update, delete on push_subscriptions to authenticated;
