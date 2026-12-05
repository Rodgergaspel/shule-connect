-- Daro School Online database: accounts, approvals, shared school data, payments.
-- Applied automatically by .github/workflows/supabase.yml

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text,
  full_name text,
  role_requested text,
  role text,                       -- set by the school admin on approval
  school_id int,
  country text default 'KE',
  id_last4 text,
  detail text,
  approved boolean not null default false,
  rejected boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.school_data (
  school_id int not null,
  key text not null,
  value jsonb,
  updated_at timestamptz not null default now(),
  primary key (school_id, key)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  method text not null default 'mpesa',
  phone text,
  amount numeric not null,
  currency text default 'KES',
  purpose text,
  ref text,
  school_id int,
  teacher text,
  checkout_id text unique,
  status text not null default 'pending',   -- pending | paid | failed
  receipt text,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- who is who
create or replace function public.is_member(sid int) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from profiles where id = auth.uid() and school_id = sid and approved)
$$;
create or replace function public.is_admin(sid int) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from profiles where id = auth.uid() and school_id = sid and approved and role = 'admin')
$$;

-- people can fill in their own profile, but never approve themselves or pick their own role
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if current_setting('shule.approving', true) = 'on' then return new; end if;
  if tg_op = 'INSERT' then
    new.approved := (new.role_requested = 'freelance') or (new.role_requested = 'parent' and new.school_id is null);
    new.role := case when new.approved then new.role_requested else null end;
    new.rejected := false;
  else
    new.approved := old.approved; new.role := old.role; new.rejected := old.rejected;
    if new.school_id is distinct from old.school_id then new.approved := false; new.role := null; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before insert or update on public.profiles
  for each row execute function public.guard_profile();

-- school admin approves or rejects an account
create or replace function public.decide_member(member uuid, ok boolean, new_role text default null)
returns void language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  select * into p from profiles where id = member;
  if p is null or not is_admin(p.school_id) then raise exception 'Only this school''s administrator can do that'; end if;
  perform set_config('shule.approving', 'on', true);
  update profiles set approved = ok, rejected = not ok,
    role = case when ok then coalesce(new_role, p.role_requested) else null end
  where id = member;
end $$;

alter table public.profiles enable row level security;
alter table public.school_data enable row level security;
alter table public.payments enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for select using (id = auth.uid() or is_admin(school_id));
drop policy if exists "create own profile" on public.profiles;
create policy "create own profile" on public.profiles for insert with check (id = auth.uid());
drop policy if exists "edit own profile" on public.profiles;
create policy "edit own profile" on public.profiles for update using (id = auth.uid());

drop policy if exists "school members read" on public.school_data;
create policy "school members read" on public.school_data for select using (is_member(school_id));
drop policy if exists "school members write" on public.school_data;
create policy "school members write" on public.school_data for insert with check (is_member(school_id));
drop policy if exists "school members update" on public.school_data;
create policy "school members update" on public.school_data for update using (is_member(school_id));

drop policy if exists "own payments" on public.payments;
create policy "own payments" on public.payments for select using (user_id = auth.uid());
-- payments are only written by the server (service role)

-- live updates to phones
do $$ begin
  alter publication supabase_realtime add table public.school_data;
exception when others then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.profiles;
exception when others then null; end $$;
