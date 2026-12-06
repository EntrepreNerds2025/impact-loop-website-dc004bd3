-- 1. Restrict hub_photos write operations to admins only
DROP POLICY IF EXISTS "Authenticated users can insert hub photos" ON public.hub_photos;
DROP POLICY IF EXISTS "Authenticated users can update hub photos" ON public.hub_photos;
DROP POLICY IF EXISTS "Authenticated users can delete hub photos" ON public.hub_photos;

CREATE POLICY "Admins can insert hub photos"
ON public.hub_photos
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update hub photos"
ON public.hub_photos
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete hub photos"
ON public.hub_photos
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 2. Restrict research_reports write operations to admins only
DROP POLICY IF EXISTS "Authenticated users can insert reports" ON public.research_reports;
DROP POLICY IF EXISTS "Authenticated users can update reports" ON public.research_reports;
DROP POLICY IF EXISTS "Authenticated users can delete reports" ON public.research_reports;

CREATE POLICY "Admins can insert reports"
ON public.research_reports
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update reports"
ON public.research_reports
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete reports"
ON public.research_reports
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 3. Restrict blog_posts management to admins only
DROP POLICY IF EXISTS "Authenticated users can manage posts" ON public.blog_posts;

CREATE POLICY "Admins can manage posts"
ON public.blog_posts
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Restrict hub-photos storage uploads and deletes to admins and bind to owner_id
DROP POLICY IF EXISTS "Authenticated users can upload hub photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete hub photos storage" ON storage.objects;

CREATE POLICY "Admins can upload hub photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'hub-photos'
  AND public.has_role(auth.uid(), 'admin')
  AND owner_id = (SELECT auth.uid()::text)
);

CREATE POLICY "Admins can delete hub photos storage"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'hub-photos'
  AND public.has_role(auth.uid(), 'admin')
  AND owner_id = (SELECT auth.uid()::text)
);

-- 5. Replace tautological WITH CHECK (true) INSERT policies with real validation predicates
DROP POLICY IF EXISTS "Anyone can submit a lead" ON public.research_leads;
CREATE POLICY "Anyone can submit a lead"
ON public.research_leads
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(first_name)) BETWEEN 1 AND 100
  AND length(btrim(last_name)) BETWEEN 1 AND 100
  AND length(btrim(email)) BETWEEN 5 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(btrim(organization)) BETWEEN 1 AND 200
  AND length(btrim(report_slug)) BETWEEN 1 AND 120
);

DROP POLICY IF EXISTS "Anyone can submit a contact form" ON public.contact_submissions;
CREATE POLICY "Anyone can submit a contact form"
ON public.contact_submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(name)) BETWEEN 1 AND 150
  AND length(btrim(email)) BETWEEN 5 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND (organization IS NULL OR length(btrim(organization)) <= 200)
  AND length(btrim(service_interest)) BETWEEN 1 AND 150
  AND length(btrim(message)) BETWEEN 1 AND 5000
);

DROP POLICY IF EXISTS "Anyone can create booking intake" ON public.booking_leads;
CREATE POLICY "Anyone can create booking intake"
ON public.booking_leads
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(full_name)) BETWEEN 1 AND 150
  AND length(btrim(email)) BETWEEN 5 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(btrim(organization)) BETWEEN 1 AND 200
  AND length(btrim(challenge_type)) BETWEEN 1 AND 200
  AND call_type IN ('strategy', 'story-capture', 'visibility', 'adapt-advisory', 'diagnostic', 'workshop', 'pilot')
  AND call_duration_min BETWEEN 15 AND 180
  AND status = 'intake_complete'
  AND scheduled_at IS NULL
  AND google_event_id IS NULL
  AND meeting_link IS NULL
  AND reminder_sent_at IS NULL
  AND brief_sent_at IS NULL
);

DROP POLICY IF EXISTS "Anyone can request a sample content pack" ON public.sample_content_requests;
CREATE POLICY "Anyone can request a sample content pack"
ON public.sample_content_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(first_name)) BETWEEN 1 AND 100
  AND length(btrim(last_name)) BETWEEN 1 AND 100
  AND length(btrim(email)) BETWEEN 5 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(btrim(organization_name)) BETWEEN 1 AND 200
  AND length(btrim(organization_type)) BETWEEN 1 AND 100
  AND length(btrim(website_or_social_link)) BETWEEN 1 AND 500
  AND length(btrim(visibility_goal)) BETWEEN 1 AND 2000
  AND status = 'sample_requested'
  AND stage = 'Sample Content Requested'
  AND follow_up_email_status = 'not_sent'
  AND assigned_team_member IS NULL
  AND sample_pack_url IS NULL
  AND internal_notes IS NULL
);

DROP POLICY IF EXISTS "site_events_insert" ON public.site_events;
CREATE POLICY "site_events_insert"
ON public.site_events
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(event)) BETWEEN 1 AND 80
  AND length(btrim(path)) BETWEEN 1 AND 500
  AND left(path, 1) = '/'
  AND (referrer IS NULL OR length(referrer) <= 500)
  AND (visitor IS NULL OR length(visitor) <= 120)
);

DROP POLICY IF EXISTS "study_leads_insert" ON public.study_leads;
CREATE POLICY "study_leads_insert"
ON public.study_leads
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(email)) BETWEEN 5 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND (full_name IS NULL OR length(btrim(full_name)) <= 150)
  AND (organization IS NULL OR length(btrim(organization)) <= 200)
  AND length(btrim(source)) BETWEEN 1 AND 120
);