create table public.quill_books (
 user_id uuid references auth.users on delete cascade not null,
 id uuid not null, title text not null check(length(title)<=500), body jsonb not null check(octet_length(body::text)<3200000),
 version integer not null default 1, modified timestamptz default now(), primary key(user_id,id));
create table public.quill_members (
 user_id uuid primary key references auth.users on delete cascade,
 subscription text unique, active boolean default false);
create schema if not exists quill_private;
revoke all on schema quill_private from public,anon,authenticated;
create table quill_private.quill_usage (
 user_id uuid references auth.users on delete cascade,
 day date default (now() at time zone 'utc')::date, calls int default 0, primary key(user_id,day));
create table quill_private.settings (secret_hash text not null);
insert into quill_private.settings values ('REPLACE_SERVER_SHA256');
alter table public.quill_books enable row level security;
alter table public.quill_members enable row level security;
revoke all on public.quill_books,public.quill_members from anon,authenticated,public;
grant select,insert,update,delete on public.quill_books to authenticated;
grant select on public.quill_members to authenticated;
create policy own_books on public.quill_books for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy own_plan on public.quill_members for select to authenticated using ((select auth.uid())=user_id);
create function public.quill_count(secret text) returns int language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); cap int:=3; n int;
begin
if uid is null or not exists(select 1 from quill_private.settings where secret_hash=encode(sha256(convert_to(secret,'UTF8')),'hex')) then raise exception 'unauthorized'; end if;
if exists(select 1 from public.quill_members where user_id=uid and active) then cap:=100; end if;
perform pg_advisory_xact_lock(731927);
if (select coalesce(sum(calls),0) from quill_private.quill_usage where day=(now() at time zone 'utc')::date)>=150 then return null; end if;
insert into quill_private.quill_usage as u(user_id,calls) values(uid,1)
on conflict(user_id,day) do update set calls=u.calls+1 where u.calls<cap returning calls into n;
return n; end $$;
create function public.quill_plan(secret text,uid uuid,sub text,enabled boolean) returns void language plpgsql security definer set search_path='' as $$
begin
if not exists(select 1 from quill_private.settings where secret_hash=encode(sha256(convert_to(secret,'UTF8')),'hex')) then raise exception 'unauthorized'; end if;
insert into public.quill_members as m(user_id,subscription,active) values(uid,sub,enabled)
on conflict(user_id) do update set subscription=sub,active=enabled where m.subscription=sub or enabled or not m.active;
end $$;
revoke execute on function public.quill_count(text),public.quill_plan(text,uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.quill_count(text) to authenticated;
grant execute on function public.quill_plan(text,uuid,text,boolean) to anon;
create or replace function public.quill_refund(secret text, usage_day date) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from quill_private.settings where secret_hash=encode(sha256(convert_to(secret,'UTF8')),'hex')) then raise exception 'unauthorized'; end if;
 update quill_private.quill_usage set calls=greatest(0,calls-1) where user_id=auth.uid() and day=usage_day;
end $$;
revoke execute on function public.quill_refund(text,date) from public,anon,authenticated;
grant execute on function public.quill_refund(text,date) to authenticated;
