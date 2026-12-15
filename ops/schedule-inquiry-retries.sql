-- Run manually after configuring Vault entries inquiry_worker_key and inquiry_worker_url.
-- URL must be this site's https://<project>.supabase.co/functions/v1/inquiry-retry
-- pg_cron and pg_net must be available. Only resolves secrets when work is due.
do $$
begin
 if (select count(*) from vault.decrypted_secrets where name in ('inquiry_worker_url','inquiry_worker_key'))<>2
 then raise exception 'Vault configuration incomplete'; end if;
end $$;
select cron.schedule('site-inquiry-retry','*/2 * * * *',$job$
 select net.http_post(
  url:=(select decrypted_secret from vault.decrypted_secrets where name='inquiry_worker_url'),
  headers:=jsonb_build_object('Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='inquiry_worker_key')),
  body:='{}'::jsonb,timeout_milliseconds:=30000)
 where exists(select 1 from public.site_inquiry_queue where next_try<=now() and accepted_at is null)
$job$);
