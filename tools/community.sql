-- TechUnlock community: profiles, user posts, likes, comments, points ledger
create extension if not exists pgcrypto;

create table if not exists public.techunlock_profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'TechUnlock User',
  email text,
  points int not null default 0,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.techunlock_posts(
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.techunlock_profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 140),
  category text not null check (category in ('Free Tools','AI Tricks','Android Tricks','PC Tricks','Free Courses','Internet Tricks')),
  body text not null check (char_length(body) between 30 and 8000),
  link_url text check (link_url is null or link_url ~ '^https?://'),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  review_note text,
  created_at timestamptz not null default now(),
  approved_at timestamptz
);
create table if not exists public.techunlock_likes(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.techunlock_profiles(id) on delete cascade,
  post_ref text not null,
  post_owner uuid references public.techunlock_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(user_id, post_ref)
);
create table if not exists public.techunlock_comments(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.techunlock_profiles(id) on delete cascade,
  post_ref text not null,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create table if not exists public.techunlock_points_ledger(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.techunlock_profiles(id) on delete cascade,
  delta int not null,
  reason text not null,
  ref text,
  payout_status text not null default 'unpaid' check (payout_status in ('unpaid','paid','void')),
  created_at timestamptz not null default now()
);
create index if not exists tu_posts_status_idx on public.techunlock_posts(status, created_at desc);
create index if not exists tu_likes_ref_idx on public.techunlock_likes(post_ref);
create index if not exists tu_comments_ref_idx on public.techunlock_comments(post_ref, created_at);
create index if not exists tu_ledger_user_idx on public.techunlock_points_ledger(user_id, created_at desc);

create or replace function public.techunlock_is_admin() returns boolean
language sql stable security definer set search_path=public as $$
  select coalesce((select is_admin from public.techunlock_profiles where id=auth.uid()),false)
$$;

create or replace function public.techunlock_award(p_user uuid,p_delta int,p_reason text,p_ref text)
returns void language plpgsql security definer set search_path=public as $$
begin
  if p_user is null or p_delta=0 then return; end if;
  insert into public.techunlock_points_ledger(user_id,delta,reason,ref) values(p_user,p_delta,p_reason,p_ref);
  perform set_config('tu.awarding','1',true);
  update public.techunlock_profiles set points=points+p_delta where id=p_user;
  perform set_config('tu.awarding','',true);
end $$;

-- points: approved post +50
create or replace function public.techunlock_post_points() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if new.status='approved' and (old.status is distinct from 'approved') then
    new.approved_at=now();
    perform public.techunlock_award(new.author_id,50,'post_approved',new.id::text);
  end if;
  return new;
end $$;
drop trigger if exists tu_post_points on public.techunlock_posts;
create trigger tu_post_points before update on public.techunlock_posts
for each row execute function public.techunlock_post_points();

-- points: like received +2 (not self-like)
create or replace function public.techunlock_like_points() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if new.post_owner is not null and new.post_owner<>new.user_id then
    perform public.techunlock_award(new.post_owner,2,'like_received',new.post_ref);
  end if;
  return new;
end $$;
drop trigger if exists tu_like_points on public.techunlock_likes;
create trigger tu_like_points after insert on public.techunlock_likes
for each row execute function public.techunlock_like_points();

-- points: comment +1, max 10/day rewarded
create or replace function public.techunlock_comment_points() returns trigger
language plpgsql security definer set search_path=public as $$
declare n int;
begin
  select count(*) into n from public.techunlock_points_ledger
   where user_id=new.user_id and reason='comment' and created_at>now()-interval '1 day';
  if n<10 then perform public.techunlock_award(new.user_id,1,'comment',new.post_ref); end if;
  return new;
end $$;
drop trigger if exists tu_comment_points on public.techunlock_comments;
create trigger tu_comment_points after insert on public.techunlock_comments
for each row execute function public.techunlock_comment_points();

-- anti-spam: max 5 submissions/day, 30 comments/day
create or replace function public.techunlock_rate_limit() returns trigger
language plpgsql security definer set search_path=public as $$
declare n int; lim int;
begin
  if tg_table_name='techunlock_posts' then lim:=5; else lim:=30; end if;
  execute format('select count(*) from public.%I where %I=$1 and created_at>now()-interval ''1 day''',
    tg_table_name, case when tg_table_name='techunlock_posts' then 'author_id' else 'user_id' end)
    into n using ((to_jsonb(new)->>case when tg_table_name='techunlock_posts' then 'author_id' else 'user_id' end)::uuid);
  if n>=lim then raise exception 'rate_limit: daily limit reached'; end if;
  return new;
end $$;
drop trigger if exists tu_posts_rate on public.techunlock_posts;
create trigger tu_posts_rate before insert on public.techunlock_posts
for each row execute function public.techunlock_rate_limit();
drop trigger if exists tu_comments_rate on public.techunlock_comments;
create trigger tu_comments_rate before insert on public.techunlock_comments
for each row execute function public.techunlock_rate_limit();

-- protect points/is_admin from self-edit (admins/service can change)
create or replace function public.techunlock_protect_profile() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if coalesce(current_setting('tu.awarding',true),'')='1' then return new; end if;
  if auth.uid() is not null and not public.techunlock_is_admin() then
    new.points=old.points;
    if old.is_admin=false then new.is_admin=false; end if;
  end if;
  return new;
end $$;
drop trigger if exists tu_protect_profile on public.techunlock_profiles;
create trigger tu_protect_profile before update on public.techunlock_profiles
for each row execute function public.techunlock_protect_profile();

alter table public.techunlock_profiles enable row level security;
alter table public.techunlock_posts enable row level security;
alter table public.techunlock_likes enable row level security;
alter table public.techunlock_comments enable row level security;
alter table public.techunlock_points_ledger enable row level security;

drop policy if exists tu_profiles_read on public.techunlock_profiles;
create policy tu_profiles_read on public.techunlock_profiles for select using(true);
drop policy if exists tu_profiles_insert on public.techunlock_profiles;
create policy tu_profiles_insert on public.techunlock_profiles for insert
  with check(auth.uid()=id and is_admin=false and points=0);
drop policy if exists tu_profiles_update on public.techunlock_profiles;
create policy tu_profiles_update on public.techunlock_profiles for update
  using(auth.uid()=id or public.techunlock_is_admin())
  with check(auth.uid()=id or public.techunlock_is_admin());

drop policy if exists tu_posts_read on public.techunlock_posts;
create policy tu_posts_read on public.techunlock_posts for select
  using(status='approved' or auth.uid()=author_id or public.techunlock_is_admin());
drop policy if exists tu_posts_insert on public.techunlock_posts;
create policy tu_posts_insert on public.techunlock_posts for insert
  with check(auth.uid()=author_id and status='pending');
drop policy if exists tu_posts_update on public.techunlock_posts;
create policy tu_posts_update on public.techunlock_posts for update
  using(public.techunlock_is_admin()) with check(public.techunlock_is_admin());
drop policy if exists tu_posts_delete on public.techunlock_posts;
create policy tu_posts_delete on public.techunlock_posts for delete
  using(auth.uid()=author_id or public.techunlock_is_admin());

drop policy if exists tu_likes_read on public.techunlock_likes;
create policy tu_likes_read on public.techunlock_likes for select using(true);
drop policy if exists tu_likes_insert on public.techunlock_likes;
create policy tu_likes_insert on public.techunlock_likes for insert with check(auth.uid()=user_id);
drop policy if exists tu_likes_delete on public.techunlock_likes;
create policy tu_likes_delete on public.techunlock_likes for delete using(auth.uid()=user_id);

drop policy if exists tu_comments_read on public.techunlock_comments;
create policy tu_comments_read on public.techunlock_comments for select using(true);
drop policy if exists tu_comments_insert on public.techunlock_comments;
create policy tu_comments_insert on public.techunlock_comments for insert with check(auth.uid()=user_id);
drop policy if exists tu_comments_delete on public.techunlock_comments;
create policy tu_comments_delete on public.techunlock_comments for delete
  using(auth.uid()=user_id or public.techunlock_is_admin());

drop policy if exists tu_ledger_read on public.techunlock_points_ledger;
create policy tu_ledger_read on public.techunlock_points_ledger for select
  using(auth.uid()=user_id or public.techunlock_is_admin());
drop policy if exists tu_ledger_update on public.techunlock_points_ledger;
create policy tu_ledger_update on public.techunlock_points_ledger for update
  using(public.techunlock_is_admin()) with check(public.techunlock_is_admin());
-- no direct ledger insert policy: only security-definer triggers award points
