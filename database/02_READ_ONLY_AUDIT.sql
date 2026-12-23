-- Run in Supabase SQL Editor as the project owner. No rows are changed.
-- Copy the cutoff timestamp to the gift script; reuse that SAME timestamp on retries.
SELECT now() AS gift_cutoff_utc;
SELECT
  count(*) AS progress_rows,
  count(*) FILTER(WHERE data->>'adminStreakLocked'='true') AS streak_locked,
  count(*) FILTER(WHERE data->>'adminXpLocked'='true') AS legacy_xp_lock_marker,
  count(*) FILTER(WHERE data->>'visitStreakV3'='true') AS attendance_upgraded,
  count(*) FILTER(WHERE data->'xpEventsV2' ? 'owner:exam-prep-gift-100-v1') AS gift_already_recorded
FROM public.progress;

WITH eligible AS (
 SELECT p.id FROM public.profiles p
 WHERE p.archived_at IS NULL
 AND coalesce(p.name,p.username,'') !~* '^(test|demo)[_-]'
 AND (
   EXISTS(SELECT 1 FROM auth.users u WHERE u.id::text=p.id)
   OR (
     (SELECT count(*) FROM public.local_accounts l
        WHERE 'local-'||regexp_replace(lower(l.id),'[^a-z0-9]','','g')=p.id)=1
     AND EXISTS(SELECT 1 FROM public.local_accounts l
        WHERE 'local-'||regexp_replace(lower(l.id),'[^a-z0-9]','','g')=p.id
        AND NOT EXISTS(SELECT 1 FROM auth.users u WHERE lower(trim(u.email))=lower(trim(l.email)))
        AND (nullif(trim(l.email),'') IS NULL OR (SELECT count(*) FROM public.local_accounts l2 WHERE lower(trim(l2.email))=lower(trim(l.email)))=1))
   )
 )
)
SELECT count(*) AS eligible_linked_profiles,
  count(*) FILTER(WHERE g.id IS NULL) AS missing_progress_row,
  count(*) FILTER(WHERE g.data->'xpEventsV2' ? 'owner:exam-prep-gift-100-v1') AS already_gifted,
  count(*) FILTER(WHERE g.data->>'adminStreakLocked'='true') AS streak_locked
FROM eligible e LEFT JOIN public.progress g ON g.id=e.id;

SELECT count(*) AS profile_progress_xp_mismatches FROM public.profiles p
JOIN public.progress g ON g.id=p.id
WHERE CASE WHEN (g.data->>'xp') ~ '^[0-9]+$' THEN (g.data->>'xp')::numeric <> p.xp ELSE true END;
