-- Genesis Research Commons v1; dedicated database only.
-- Never apply to AureFact. Verify RLS before exposing the Data API.
begin;
create table public.genesis_archive_revisions (
 id uuid primary key default gen_random_uuid(),
 record_key text not null check(length(record_key) between 1 and 400),
 revision integer not null check(revision>0),
 title text not null check(length(trim(title)) between 1 and 200),
 body text not null,
 source_commit text not null,
 created_at timestamptz not null default now(),
 unique(record_key, revision)
);
create table public.genesis_contributions (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null default auth.uid(),
 display_name text not null check(length(trim(display_name)) between 1 and 60),
 kind text not null check(kind in ('Question','Thought','Challenge','Addition','Experiment','Collaboration')),
 source_ref text not null default 'general' check(length(source_ref)<=400),
 archive_revision_id uuid references public.genesis_archive_revisions(id),
 title text not null check(length(trim(title)) between 1 and 100),
 body text not null check(length(trim(body)) between 1 and 12000),
 evidence text not null check(evidence in ('Question / interpretation','Mathematical derivation','Numerical simulation','Digital signal analysis','Physical observation','External literature','Proposal / hypothesis')),
 source_url text check(source_url is null or length(source_url)<=1000),
 parent_id uuid references public.genesis_contributions(id),
 status text not null default 'pending' check(status in ('pending','published','hidden')),
 created_at timestamptz not null default now()
);
create index genesis_contributions_feed on public.genesis_contributions(status,created_at desc);
create index genesis_contributions_parent on public.genesis_contributions(parent_id);
create index genesis_contributions_author on public.genesis_contributions(author_id);
alter table public.genesis_archive_revisions enable row level security;
alter table public.genesis_contributions enable row level security;
revoke all on public.genesis_archive_revisions,public.genesis_contributions from public,anon,authenticated;
grant select on public.genesis_archive_revisions to anon,authenticated;
grant select on public.genesis_contributions to anon,authenticated;
grant insert(display_name,kind,source_ref,archive_revision_id,title,body,evidence,source_url,parent_id) on public.genesis_contributions to authenticated;
create policy archive_public_read on public.genesis_archive_revisions for select to anon,authenticated using(true);
create policy contributions_public_read on public.genesis_contributions for select to anon,authenticated using(status='published');
create policy contributions_own_read on public.genesis_contributions for select to authenticated using(author_id=(select auth.uid()));
create policy contributions_own_insert on public.genesis_contributions for insert to authenticated with check(author_id=(select auth.uid()) and status='pending' and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false)=false);
-- No community UPDATE/DELETE access. Corrections are new contributions.
grant all on public.genesis_archive_revisions,public.genesis_contributions to service_role;
create table public.genesis_reports (
 id uuid primary key default gen_random_uuid(),
 reporter_id uuid not null default auth.uid(),
 contribution_id uuid not null references public.genesis_contributions(id),
 reason text not null check(length(trim(reason)) between 5 and 500),
 created_at timestamptz not null default now(),
 unique(reporter_id,contribution_id)
);
alter table public.genesis_reports enable row level security;
revoke all on public.genesis_reports from public,anon,authenticated;
grant insert(contribution_id,reason) on public.genesis_reports to authenticated;
grant select on public.genesis_reports to authenticated;
grant all on public.genesis_reports to service_role;
create policy reports_own_read on public.genesis_reports for select to authenticated using(reporter_id=(select auth.uid()));
create policy reports_own_insert on public.genesis_reports for insert to authenticated with check(reporter_id=(select auth.uid()) and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false)=false and exists(select 1 from public.genesis_contributions c where c.id=genesis_reports.contribution_id and c.status='published'));

-- Owner-only archive revision creation and moderation via trusted admin.
-- Do not expose service-role or secret keys. Before launch, verify parent visibility,
-- sign-in/email settings, quotas/anti-abuse, ownership, moderation, RLS, and deletion requests.
create function public.genesis_check_reply_parent() returns trigger language plpgsql security invoker set search_path=pg_catalog,public as $
begin
 if new.parent_id is not null and not exists(select 1 from public.genesis_contributions p where p.id=new.parent_id and p.status='published' and p.parent_id is null) then
  raise exception 'Replies require a published top-level contribution' using errcode='42501';
 end if;
 return new;
end;
$;
revoke all on function public.genesis_check_reply_parent() from public,anon,authenticated;
create trigger genesis_reply_parent_check before insert on public.genesis_contributions for each row execute function public.genesis_check_reply_parent();
commit;
