-- OWNER ONLY: Review audit, back up the database, and run in staging first.
-- Use the SAME cutoff value from 02_READ_ONLY_AUDIT.sql for every retry.
-- This deliberately does not gift orphaned/archived/test profiles or a legacy
-- identity whose email also belongs to Auth. Review those identities separately.
BEGIN;
DO $gift$
DECLARE
  cutoff timestamptz := NULL; -- REPLACE NULL with e.g. TIMESTAMPTZ 'YYYY-MM-DD HH:MM:SS+00'
  gift_id constant text := 'owner:exam-prep-gift-100-v1';
  r record;
  p_row public.profiles%ROWTYPE;
  existing jsonb;
  ledger jsonb;
  balance bigint;
  n integer:=0;
BEGIN
  IF cutoff IS NULL OR cutoff>now() THEN RAISE EXCEPTION 'Set the fixed audit cutoff before running'; END IF;
  FOR r IN
    SELECT p.id FROM public.profiles p
    WHERE p.archived_at IS NULL
      AND coalesce(p.name,p.username,'') !~* '^(test|demo)[_-]'
      AND (
        EXISTS(SELECT 1 FROM auth.users u WHERE u.id::text=p.id AND u.created_at<=cutoff)
        OR (
          (SELECT count(*) FROM public.local_accounts l
            WHERE 'local-'||regexp_replace(lower(l.id),'[^a-z0-9]','','g')=p.id)=1
          AND EXISTS(SELECT 1 FROM public.local_accounts l
            WHERE 'local-'||regexp_replace(lower(l.id),'[^a-z0-9]','','g')=p.id
              AND l.created_at<=cutoff
              AND NOT EXISTS(SELECT 1 FROM auth.users u WHERE lower(trim(u.email))=lower(trim(l.email)))
        AND (nullif(trim(l.email),'') IS NULL OR (SELECT count(*) FROM public.local_accounts l2 WHERE lower(trim(l2.email))=lower(trim(l.email)))=1))
        )
      )
    ORDER BY p.id
  LOOP
    -- Same lock order as the app's XP RPC, so active rewards are not overwritten.
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('ascend:progress:'||r.id,0));
    SELECT data INTO existing FROM public.progress WHERE id=r.id FOR UPDATE;
    existing:=coalesce(existing,'{}'::jsonb);
    SELECT * INTO p_row FROM public.profiles WHERE id=r.id FOR UPDATE;
    IF NOT FOUND OR p_row.archived_at IS NOT NULL THEN CONTINUE; END IF;
    ledger:=CASE WHEN jsonb_typeof(existing->'xpEventsV2')='object' THEN existing->'xpEventsV2' ELSE '{}'::jsonb END;
    IF ledger ? gift_id THEN CONTINUE; END IF;
    balance:=greatest(0,coalesce(p_row.xp,0),CASE WHEN existing->>'xp' ~ '^[0-9]+$' THEN (existing->>'xp')::bigint ELSE 0 END);
    IF balance>2147483547 THEN RAISE EXCEPTION 'XP exceeds supported range; grant rolled back'; END IF;
    ledger:=ledger||jsonb_build_object(gift_id,100);
    existing:=existing||jsonb_build_object('xp',balance+100,'xpEventsV2',ledger,
      'name',coalesce(nullif(existing->>'name',''),p_row.name,p_row.username,'Student'),
      'streak',coalesce((existing->>'streak')::integer,p_row.streak,0));
    INSERT INTO public.progress(id,data,updated_at) VALUES(r.id,existing,now())
      ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at;
    UPDATE public.profiles SET xp=(balance+100)::integer,updated_at=now() WHERE id=r.id;
    n:=n+1;
  END LOOP;
  RAISE NOTICE 'Granted 100 XP to % eligible existing accounts; rerunning same cutoff will skip credited accounts.',n;
END;
$gift$;
COMMIT;
