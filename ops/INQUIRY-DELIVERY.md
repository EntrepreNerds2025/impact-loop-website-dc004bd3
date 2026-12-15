# Website inquiry delivery

This branch changes contact forms only. It does not deploy or migrate records. Apply to a staging project first. Keep existing bookings, customer emails, live CRM routing and production data unchanged until approved.

1. Review and apply the dated durable_inquiries migration to this site. The browser receives a matching receipt only after the site record and three delivery jobs commit together. Legacy callers may omit the UUID during release, so change the function before the frontend. Update the matching redesigned site helper too if a newer design ships.
2. Configure server-only NERDSYNC_URL (the matching NerdSync /functions/v1/portfolio-intake endpoint) and NERDSYNC_SECRET (unique to this site, matching PORTFOLIO_SECRET_IMPACT). The route is impact. Keep the built-in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY inside the functions runtime.
3. Configure INQUIRY_WORKER_KEY with an independent high-entropy value, at least 32 characters. Use the site project's Vault to create inquiry_worker_key with the same value and inquiry_worker_url pointing only to this project's /functions/v1/inquiry-retry. Enable pg_net and pg_cron if available. Review ops/schedule-inquiry-retries.sql before installing the two-minute job. If unavailable use an existing private scheduler with the same POST and bearer key. Never expose these keys to clients.
4. Set INQUIRY_OWNER_EMAIL and INQUIRY_REPLY_TO. By default both use the owner’s requested Gmail. To keep the private address out of customer Reply-To headers, set INQUIRY_REPLY_TO to a monitored impactloop.ca alias that forwards to Gmail. Verify RESEND_API_KEY and LEAD_EMAIL_FROM (a verified Impact Loop sender). Configure SPF, DKIM and DMARC with the sender. Set INQUIRY_MAIL_ENABLED only to true after approval. Staging uses controlled test addresses and provider sandboxing. Never activate against an accumulated queue without reviewing it first.
5. Deploy submit-contact-inquiry and inquiry-retry, then the client. Verify a synthetic retry with the same receipt creates exactly one record and three jobs. Test two distinct requests by the same person. Test a blocked provider, downtime and a suppressing recipient. Confirm Gmail delivery, reply routing and one business-scoped CRM record before release.

## Health and recovery

Use a privileged operator connection. No message text is needed.

```sql
select job, failure, count(*), min(r.created_at) as oldest
from public.site_inquiry_queue q join public.site_inquiry_receipts r using(id)
where accepted_at is null group by 1,2;
```

Check worker logs and cron execution. Alert on failure or oldest pending over 10 minutes in existing operations monitoring. Null next_try with no accepted_at requires investigation. Automatic backoff is capped at 12 attempts. Do not resend a suppressed address. Only after checking the provider’s receipt and idempotency window should an operator reset the specific undelivered job's attempts to 0 and next_try to now(). A provider acceptance is not proof of inbox delivery. Enforce site privacy and deletion rules on the local copy.

Rollback by reverting the caller to its previous matching build and pausing the named retry job. Retain unsent jobs and never replay already accepted mail. Return only counts and status to chat unless a particular inquiry is requested.
