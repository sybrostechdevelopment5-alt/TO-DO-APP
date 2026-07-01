-- Run this in the Supabase SQL Editor (Project > SQL Editor > New query)

-- 1. A lightweight profiles table so we can show "who created this task"
--    without giving the browser access to the auth.users table directly.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null
);

alter table public.profiles enable row level security;

-- Any logged-in user can see everyone's profile (just id + email)
create policy "Authenticated users can view all profiles"
  on public.profiles for select
  to authenticated
  using (true);

-- Keep profiles in sync whenever a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of email on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill profiles for any users who already exist
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do update set email = excluded.email;

-- 2. Update tasks RLS so every employee can SEE every task,
--    but can only create/edit/delete their OWN tasks.

-- Drop the old "select own rows only" policy if it exists.
-- (Name may differ in your project — check Authentication > Policies
--  on the `tasks` table and drop whatever currently restricts SELECT.)
drop policy if exists "Users can view their own tasks" on public.tasks;
drop policy if exists "Enable read access for own tasks" on public.tasks;

create policy "Authenticated users can view all tasks"
  on public.tasks for select
  to authenticated
  using (true);

-- Make sure write policies stay restricted to the owner (create if missing)
drop policy if exists "Users can insert their own tasks" on public.tasks;
create policy "Users can insert their own tasks"
  on public.tasks for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own tasks" on public.tasks;
create policy "Users can update their own tasks"
  on public.tasks for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own tasks" on public.tasks;
create policy "Users can delete their own tasks"
  on public.tasks for delete
  to authenticated
  using (auth.uid() = user_id);
