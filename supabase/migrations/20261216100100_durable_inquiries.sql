begin;
-- API access only through service-role RPCs. Website retries reuse a random receipt.
create table public.site_inquiry_receipts(
 id uuid primary key, body jsonb not null, ip_hash text not null, created_at timestamptz not null default now()
);
create index on public.site_inquiry_receipts(ip_hash,created_at);
create index on public.site_inquiry_receipts((body->>'email'),created_at);
create table public.site_inquiry_queue(
 id uuid references public.site_inquiry_receipts on delete cascade, job text check(job in ('owner','receipt','crm')),
 attempts int not null default 0, next_try timestamptz default now(), lease uuid, accepted_at timestamptz, failure text,
 primary key(id,job)
);
create index on public.site_inquiry_queue(next_try) where accepted_at is null;
alter table public.site_inquiry_receipts enable row level security;
alter table public.site_inquiry_queue enable row level security;
revoke all on public.site_inquiry_receipts, public.site_inquiry_queue from public,anon,authenticated;

create function public.accept_inquiry(p_id uuid,p_body jsonb,p_ip text)
returns boolean language plpgsql security definer set search_path=pg_catalog as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 if exists(select 1 from public.site_inquiry_receipts where id=p_id) then
   return exists(select 1 from public.site_inquiry_receipts where id=p_id and body=p_body);
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_ip,1));
 perform pg_advisory_xact_lock(hashtextextended(p_body->>'email',2));
 if (select count(*) from public.site_inquiry_receipts where ip_hash=p_ip and created_at>now()-interval '10 minutes')>=8
 or (select count(*) from public.site_inquiry_receipts where body->>'email'=p_body->>'email' and created_at>now()-interval '1 hour')>=4 then
  raise exception 'rate limit' using errcode='P0429';
 end if;
 insert into public.site_inquiry_receipts values(p_id,p_body,p_ip,now());
 insert into public.contact_submissions(id,name,email,organization,service_interest,message)
 values(p_id,p_body->>'name',p_body->>'email',p_body->'fields'->>'company',p_body->'fields'->>'service',p_body->'fields'->>'message');
 insert into public.site_inquiry_queue(id,job) values(p_id,'owner'),(p_id,'receipt'),(p_id,'crm');
 return true;
end $$;
create function public.lease_inquiries(p_id uuid default null)
returns table(id uuid,job text,body jsonb,created_at timestamptz,lease uuid)
language sql security definer set search_path=pg_catalog as $$
 with due as (
  select q.id,q.job from public.site_inquiry_queue q where q.next_try<=now() and q.accepted_at is null
   and (p_id is null or q.id=p_id) order by q.next_try limit 12 for update skip locked
 ), claimed as (
  update public.site_inquiry_queue q set lease=gen_random_uuid(),next_try=now()+interval '5 minutes',attempts=attempts+1
  from due where q.id=due.id and q.job=due.job returning q.*
 )
 select c.id,c.job,r.body,r.created_at,c.lease from claimed c join public.site_inquiry_receipts r using(id)
$$;
create function public.finish_inquiry(p_id uuid,p_job text,p_lease uuid,p_error text)
returns void language sql security definer set search_path=pg_catalog as $$
 update public.site_inquiry_queue set lease=null, failure=left(p_error,70),
  accepted_at=case when p_error is null then now() end,
  next_try=case when p_error is null or attempts>=12 or p_error='suppressed' then null
    else now()+make_interval(mins=>least(180,1<<least(attempts-1,8))) end
 where id=p_id and job=p_job and lease=p_lease
$$;
revoke all on function public.accept_inquiry(uuid,jsonb,text),public.lease_inquiries(uuid),public.finish_inquiry(uuid,text,uuid,text) from public,anon,authenticated;
grant execute on function public.accept_inquiry(uuid,jsonb,text),public.lease_inquiries(uuid),public.finish_inquiry(uuid,text,uuid,text) to service_role;
commit;
