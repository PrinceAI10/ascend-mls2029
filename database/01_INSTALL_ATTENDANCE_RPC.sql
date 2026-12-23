-- ASCEND release v3. Run in a staging project first, then production BEFORE
-- deploying the new frontend. Verified column types from the project owner:
-- progress(id text PK, data jsonb NOT NULL, updated_at timestamptz NOT NULL)
-- profiles(id text PK, name/username text, xp/streak integer NOT NULL).
-- Installs a function only. It does not modify existing student records.
BEGIN;

-- Nullable, reversible visibility flag. No existing record is archived.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS archived_at timestamptz;

-- Pure, database-clock attendance reconciliation. Does not grant XP.
CREATE OR REPLACE FUNCTION public.ascend_reconcile_attendance_v3(
  prior jsonb, snapshot jsonb, merged jsonb, old_profile_streak integer, server_day date
) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $attendance$
DECLARE
  visits jsonb := coalesce(prior->'visitDays','{}'::jsonb);
  frozen jsonb := coalesce(prior->'frozenDays','{}'::jsonb);
  anchor jsonb := prior->'visitAnchor';
  floor_day date;
  newest_old date;
  newest_day date;
  anchor_day date;
  anchor_count integer := 0;
  candidate date;
  d date;
  k text;
  v jsonb;
  total integer := 0;
  old_total integer := 0;
  old_best integer := greatest(0,coalesce((prior->>'bestStreak')::integer,0),coalesce((prior->>'streak')::integer,0),coalesce(old_profile_streak,0));
  bank integer := least(2,greatest(0,coalesce((prior->>'streakFreezes')::integer,1)));
  i integer;
BEGIN
  -- Older clients must NOT turn off v3 or change attendance counters.
  IF prior->>'visitStreakV3' IS DISTINCT FROM 'true' AND snapshot->>'visitStreakV3' IS DISTINCT FROM 'true' THEN
    RETURN merged;
  END IF;
  IF jsonb_typeof(visits) IS DISTINCT FROM 'object' THEN visits := '{}'::jsonb; END IF;
  IF jsonb_typeof(frozen) IS DISTINCT FROM 'object' THEN frozen := '{}'::jsonb; END IF;
  IF prior->>'visitFloor' IS NOT NULL THEN floor_day := (prior->>'visitFloor')::date; END IF;
  IF prior->>'visitStreakV3' IS DISTINCT FROM 'true' THEN
    -- Preserve the legacy counter only as an anchor at its last recorded day.
    -- Unverifiable old counters are retained as bestStreak, not invented dates.
    anchor := NULL;
    FOR k IN SELECT key FROM jsonb_each(coalesce(prior->'dailyDone','{}'::jsonb)) WHERE value='true'::jsonb
      UNION SELECT prior->>'lastActive'
    LOOP
      BEGIN
        candidate := k::date;
        IF candidate <= server_day AND (anchor_day IS NULL OR candidate > anchor_day) THEN anchor_day:=candidate; END IF;
      EXCEPTION WHEN OTHERS THEN CONTINUE;
      END;
    END LOOP;
    anchor_count := greatest(0,coalesce((prior->>'streak')::integer,0),coalesce(old_profile_streak,0));
    IF anchor_day IS NOT NULL AND anchor_count > 0 THEN anchor:=jsonb_build_object('day',anchor_day::text,'count',anchor_count);
    ELSE anchor_day:=NULL;anchor_count:=0; END IF;
  ELSIF jsonb_typeof(anchor)='object' THEN
    anchor_day := (anchor->>'day')::date;
    anchor_count := greatest(0,coalesce((anchor->>'count')::integer,0));
  END IF;
  -- Preserve semester closure and archive semantics. A new floor must be
  -- the present day, and accompany a change in the existing semester marker.
  IF prior->>'lastSemesterKey' IS NOT NULL
    AND snapshot->>'lastSemesterKey' IS DISTINCT FROM prior->>'lastSemesterKey'
    AND snapshot->>'visitFloor'=server_day::text
    AND (floor_day IS NULL OR floor_day<server_day) THEN
    floor_day:=server_day; anchor:=NULL; anchor_day:=NULL; anchor_count:=0;
  END IF;

  -- Find the previously confirmed most recent active day.
  newest_old := anchor_day;
  FOR k IN SELECT key FROM jsonb_each(visits) WHERE value='true'::jsonb LOOP
    BEGIN
      candidate:=k::date;
      IF candidate<=server_day AND (newest_old IS NULL OR candidate>newest_old) THEN newest_old:=candidate; END IF;
    EXCEPTION WHEN OTHERS THEN CONTINUE;
    END;
  END LOOP;
  IF floor_day IS NOT NULL AND newest_old<floor_day THEN newest_old:=NULL; END IF;
  d:=newest_old;
  FOR i IN 1..37000 LOOP
    EXIT WHEN d IS NULL OR (floor_day IS NOT NULL AND d<floor_day);
    IF d=anchor_day AND anchor_count>0 THEN old_total:=old_total+anchor_count; EXIT;
    ELSIF visits->>d::text='true' THEN old_total:=old_total+1;
    ELSIF frozen->>d::text IS DISTINCT FROM 'true' THEN EXIT;
    END IF;
    d:=d-1;
  END LOOP;

  -- Merge valid dated attendance markers. The server owns the resulting count.
  IF jsonb_typeof(snapshot->'visitDays')='object' THEN
    FOR k,v IN SELECT key,value FROM jsonb_each(snapshot->'visitDays') LOOP
      IF v IS DISTINCT FROM 'true'::jsonb OR k !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN CONTINUE; END IF;
      BEGIN
        candidate:=k::date;
        IF candidate::text=k AND candidate<=server_day AND candidate>=server_day-14 THEN
          visits:=visits||jsonb_build_object(k,true);
        END IF;
      EXCEPTION WHEN OTHERS THEN CONTINUE;
      END;
    END LOOP;
  END IF;
  newest_day:=anchor_day;
  FOR k IN SELECT key FROM jsonb_each(visits) WHERE value='true'::jsonb LOOP
    BEGIN
      candidate:=k::date;
      IF candidate<=server_day AND (newest_day IS NULL OR candidate>newest_day) THEN newest_day:=candidate; END IF;
    EXCEPTION WHEN OTHERS THEN CONTINUE;
    END;
  END LOOP;
  IF floor_day IS NOT NULL AND newest_day<floor_day THEN newest_day:=NULL; END IF;
  IF newest_old IS NOT NULL AND newest_day=newest_old+2 AND bank>0 AND frozen->>(newest_day-1)::text IS DISTINCT FROM 'true' THEN
    frozen:=frozen||jsonb_build_object((newest_day-1)::text,true);bank:=bank-1;
  END IF;
  d:=newest_day;
  FOR i IN 1..37000 LOOP
    EXIT WHEN d IS NULL OR (floor_day IS NOT NULL AND d<floor_day);
    IF d=anchor_day AND anchor_count>0 THEN total:=total+anchor_count;EXIT;
    ELSIF visits->>d::text='true' THEN total:=total+1;
    ELSIF frozen->>d::text IS DISTINCT FROM 'true' THEN EXIT;
    END IF;
    d:=d-1;
  END LOOP;
  IF newest_day IS NOT NULL AND (newest_old IS NULL OR newest_day>newest_old)
     AND total>=7 AND total/7>old_total/7 THEN bank:=least(2,bank+1); END IF;
  RETURN merged||jsonb_build_object('visitStreakV3',true,'visitDays',visits,
    'visitAnchor',anchor,'visitFloor',floor_day,'streak',total,'bestStreak',greatest(old_best,total),
    'lastActive',newest_day,'frozenDays',frozen,'streakFreezes',bank);
END;
$attendance$;
REVOKE ALL ON FUNCTION public.ascend_reconcile_attendance_v3(jsonb,jsonb,jsonb,integer,date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ascend_reconcile_attendance_v3(jsonb,jsonb,jsonb,integer,date) TO authenticated,anon;

CREATE OR REPLACE FUNCTION public.ascend_sync_progress_v2(
  p_id text,
  p_snapshot jsonb,
  p_events jsonb,
  p_base_xp integer
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  old_data jsonb;
  next_data jsonb;
  ledger jsonb;
  record_event jsonb;
  event_id text;
  event_kind text;
  event_amount integer;
  earned bigint := 0;
  baseline bigint;
  profile_xp integer;
  profile_streak integer;
  profile_name text;
  next_streak integer;
  acknowledged jsonb := '[]'::jsonb;
  k text;
  map_data jsonb;
  entry jsonb;
  item jsonb;
  merged_best jsonb;
  old_entry jsonb;
  new_entry jsonb;
  prior_achievements jsonb;
  ids text[];
  daily_key text;
  new_semester boolean;
BEGIN
  IF p_id IS NULL OR length(p_id) > 200 OR jsonb_typeof(p_snapshot) IS DISTINCT FROM 'object'
    OR jsonb_typeof(p_events) IS DISTINCT FROM 'array'
    OR jsonb_array_length(p_events) > 100 OR p_base_xp IS NULL OR p_base_xp < 0 THEN
    RAISE EXCEPTION 'Invalid progress synchronization request';
  END IF;
  -- Real Auth users must use their own permanent UUID. Temporary legacy
  -- compatibility is deliberately SECURITY INVOKER, so the existing table
  -- grants and RLS remain in effect. This is not an authentication boundary
  -- for legacy users; migrate them to verified Supabase Auth before closing
  -- all anonymous progress access.
  IF auth.uid() IS NOT NULL THEN
    IF p_id <> auth.uid()::text THEN RAISE EXCEPTION 'Account identity mismatch'; END IF;
  ELSE
    IF p_id !~ '^local-[a-z0-9]+$' THEN RAISE EXCEPTION 'Sign in to synchronize'; END IF;
    IF (SELECT count(*) FROM public.local_accounts l
        WHERE 'local-' || regexp_replace(lower(l.id), '[^a-z0-9]', '', 'g') = p_id) <> 1 THEN
      RAISE EXCEPTION 'Legacy account requires verified migration';
    END IF;
  END IF;

  -- Serialize all compliant writers, including two devices earning XP at
  -- the same time. The unique ID plus ledger makes retries idempotent.
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('ascend:progress:' || p_id, 0));
  SELECT data INTO old_data FROM public.progress WHERE id = p_id FOR UPDATE;
  old_data := coalesce(old_data, '{}'::jsonb);
  SELECT xp, streak, name INTO profile_xp, profile_streak, profile_name FROM public.profiles WHERE id = p_id FOR UPDATE;
  ledger := CASE WHEN jsonb_typeof(old_data->'xpEventsV2') = 'object'
    THEN old_data->'xpEventsV2' ELSE '{}'::jsonb END;

  -- The first compliant save migrates the existing balance, not individual
  -- historical rewards. Future saves use the stored balance only.
  baseline := greatest(0, coalesce((old_data->>'xp')::bigint, 0), coalesce(profile_xp, 0));
  IF old_data->>'xpSyncV2' IS DISTINCT FROM 'true' THEN
    baseline := greatest(baseline, p_base_xp, 10);
  END IF;

  FOR record_event IN SELECT value FROM jsonb_array_elements(p_events) LOOP
    event_id := record_event->>'id';
    event_kind := record_event->>'kind';
    IF event_id IS NULL OR length(event_id) NOT BETWEEN 1 AND 250
       OR event_kind IS NULL OR event_kind NOT IN ('daily','quiz','quizbonus','read','passco','forum','vitro')
       OR (record_event->>'amount') IS NULL OR (record_event->>'amount') !~ '^[0-9]+$' THEN
      RAISE EXCEPTION 'Invalid XP award';
    END IF;
    event_amount := (record_event->>'amount')::integer;
    IF event_amount < 1 OR event_amount > 10000 THEN RAISE EXCEPTION 'XP award out of range'; END IF;
    IF NOT ledger ? event_id THEN
      -- Old deployments already recorded completed daily challenges and
      -- topics before this ledger existed. Do not award those one-time
      -- rewards again just because the new client was installed.
      IF event_kind = 'daily' THEN
        IF event_id !~ '^daily:[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN RAISE EXCEPTION 'Invalid daily award'; END IF;
        daily_key := substring(event_id from 7);
        IF old_data->'dailyDone'->>daily_key = 'true' THEN event_amount := 0; END IF;
      ELSIF event_kind = 'quizbonus' THEN
        IF left(event_id, 11) <> 'quiz-first:' THEN RAISE EXCEPTION 'Invalid first-completion award'; END IF;
        IF old_data->'completed'->>substring(event_id from 12) = 'true' THEN event_amount := 0; END IF;
      END IF;
      ledger := ledger || jsonb_build_object(event_id, event_amount);
      earned := earned + event_amount;
    END IF;
    acknowledged := acknowledged || jsonb_build_array(event_id);
  END LOOP;

  IF baseline + earned > 2147483647 THEN RAISE EXCEPTION 'XP exceeds supported range'; END IF;
  next_data := old_data || (p_snapshot - ARRAY['xpEventsV2','xpSyncV2','adminXpLocked','adminStreakLocked','forceStreak','xp']::text[]);

  -- Preserve independently completed work even when snapshots arrive in a
  -- different order. Snapshots retain normal edit semantics for preferences,
  -- review and bookmarks rather than resurrecting deleted entries.
  FOREACH k IN ARRAY ARRAY['dailyDone','completed','frozenDays'] LOOP
    map_data := coalesce(old_data->k, '{}'::jsonb) || coalesce(p_snapshot->k, '{}'::jsonb);
    FOR item IN SELECT jsonb_build_object('key',key,'value',value)
                FROM jsonb_each(coalesce(old_data->k,'{}'::jsonb)) LOOP
      IF item->'value' = 'true'::jsonb THEN map_data := map_data || jsonb_build_object(item->>'key',true); END IF;
    END LOOP;
    next_data := jsonb_set(next_data, ARRAY[k], map_data, true);
  END LOOP;

  map_data := coalesce(old_data->'scores','{}'::jsonb);
  FOR k, entry IN SELECT key,value FROM jsonb_each(coalesce(p_snapshot->'scores','{}'::jsonb)) LOOP
    IF jsonb_typeof(entry) = 'number' THEN
      map_data := map_data || jsonb_build_object(k,greatest(coalesce((map_data->>k)::numeric,0), (entry #>> '{}')::numeric));
    END IF;
  END LOOP;
  next_data := jsonb_set(next_data,'{scores}',map_data,true);
  map_data := coalesce(old_data->'passcoScores','{}'::jsonb);
  FOR k, entry IN SELECT key,value FROM jsonb_each(coalesce(p_snapshot->'passcoScores','{}'::jsonb)) LOOP
    IF NOT map_data ? k OR coalesce((entry->>'at')::numeric,0) >= coalesce((map_data->k->>'at')::numeric,0) THEN
      map_data := map_data || jsonb_build_object(k,entry);
    END IF;
  END LOOP;
  next_data := jsonb_set(next_data,'{passcoScores}',map_data,true);

  SELECT coalesce(jsonb_agg(a),'[]'::jsonb) INTO prior_achievements
  FROM (
    SELECT DISTINCT ON (v->>'id') v AS a
    FROM jsonb_array_elements(coalesce(old_data->'achievements','[]'::jsonb) || coalesce(p_snapshot->'achievements','[]'::jsonb)) AS x(v)
    WHERE v->>'id' IS NOT NULL ORDER BY v->>'id', (v->>'earnedAt')::numeric NULLS LAST
  ) AS merged;
  next_data := jsonb_set(next_data,'{achievements}',prior_achievements,true);

  -- VITRO competencies are cumulative, independent of attempt ordering.
  map_data := coalesce(old_data->'vitroAttempts','{}'::jsonb);
  FOR k, new_entry IN SELECT key,value FROM jsonb_each(coalesce(p_snapshot->'vitroAttempts','{}'::jsonb)) LOOP
    old_entry := coalesce(map_data->k,'{}'::jsonb);
    merged_best := coalesce(new_entry->'best','{}'::jsonb) || coalesce(old_entry->'best','{}'::jsonb);
    FOR item IN SELECT jsonb_build_object('key',key,'value',value)
                FROM jsonb_each(coalesce(new_entry->'best','{}'::jsonb)) LOOP
      IF item->'value' = 'true'::jsonb THEN merged_best := merged_best || jsonb_build_object(item->>'key',true); END IF;
    END LOOP;
    map_data := map_data || jsonb_build_object(k, old_entry || new_entry || jsonb_build_object(
      'best', merged_best,
      'attempts', greatest(coalesce((old_entry->>'attempts')::integer,0),coalesce((new_entry->>'attempts')::integer,0)),
      'lastAttemptAt', greatest(coalesce((old_entry->>'lastAttemptAt')::bigint,0),coalesce((new_entry->>'lastAttemptAt')::bigint,0))
    ));
  END LOOP;
  next_data := jsonb_set(next_data,'{vitroAttempts}',map_data,true);

  new_semester := p_snapshot->>'lastSemesterKey' IS DISTINCT FROM old_data->>'lastSemesterKey';
  next_streak := greatest(0, coalesce((old_data->>'streak')::integer,0),coalesce(profile_streak,0),coalesce((p_snapshot->>'streak')::integer,0));
  IF new_semester AND p_snapshot->>'forceStreak' = 'true' THEN
    next_streak := greatest(0,coalesce((p_snapshot->>'streak')::integer,0));
  END IF;
  IF old_data->>'visitStreakV3'='true' OR p_snapshot->>'visitStreakV3'='true' THEN
    next_data := public.ascend_reconcile_attendance_v3(old_data,p_snapshot,next_data,profile_streak,(now() AT TIME ZONE 'UTC')::date);
    next_streak := greatest(0,coalesce((next_data->>'streak')::integer,0));
  END IF;
  IF old_data->>'adminStreakLocked' = 'true' THEN
    next_streak := greatest(0,coalesce((old_data->>'streak')::integer,0));
    next_data := next_data || jsonb_build_object('adminStreakLocked',true);
  END IF;
  next_data := (next_data - 'adminXpLocked' - 'forceStreak') || jsonb_build_object(
    'xp', baseline + earned, 'streak', next_streak,
    'xpEventsV2', ledger, 'xpSyncV2', true,
    'name', coalesce(nullif(p_snapshot->>'name',''),old_data->>'name',profile_name,'Student'),
    'lifetimeStreak', greatest(coalesce((old_data->>'lifetimeStreak')::integer,0),coalesce((p_snapshot->>'lifetimeStreak')::integer,0)),
    'passcoCompleted', greatest(coalesce((old_data->>'passcoCompleted')::integer,0),coalesce((p_snapshot->>'passcoCompleted')::integer,0))
  );

  PERFORM pg_catalog.set_config('ascend.sync_v2','on',true);
  INSERT INTO public.progress(id,data,updated_at) VALUES(p_id,next_data,now())
  ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at;
  INSERT INTO public.profiles(id,name,username,xp,streak,updated_at)
  VALUES(p_id,next_data->>'name',next_data->>'name',(baseline+earned)::integer,next_streak,now())
  ON CONFLICT(id) DO UPDATE SET name=excluded.name,username=excluded.username,xp=excluded.xp,streak=excluded.streak,updated_at=excluded.updated_at,archived_at=NULL;

  RETURN jsonb_build_object('progress',next_data,'acknowledged',acknowledged);
END;
$function$;

-- Prevent a stale pre-release browser from replacing an already-migrated
-- row (and erasing its reward ledger). The trigger does not grant access.
-- Existing non-migrated rows are unaffected until their first v2 save.
CREATE OR REPLACE FUNCTION public.ascend_guard_progress_v2()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $guard$
BEGIN
  IF current_user IN ('anon','authenticated') AND OLD.data->>'xpSyncV2' = 'true'
     AND coalesce(pg_catalog.current_setting('ascend.sync_v2',true),'') <> 'on' THEN
    RAISE EXCEPTION 'Refresh ASCEND to synchronize your progress';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$guard$;
DROP TRIGGER IF EXISTS ascend_guard_progress_v2_trigger ON public.progress;
CREATE TRIGGER ascend_guard_progress_v2_trigger BEFORE UPDATE OR DELETE ON public.progress
FOR EACH ROW EXECUTE FUNCTION public.ascend_guard_progress_v2();

CREATE OR REPLACE FUNCTION public.ascend_guard_profile_v2()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $guard$
BEGIN
  IF TG_OP = 'UPDATE' AND current_user IN ('anon','authenticated')
     AND coalesce(pg_catalog.current_setting('ascend.sync_v2',true),'') <> 'on' THEN
    IF NEW.archived_at IS DISTINCT FROM OLD.archived_at THEN RAISE EXCEPTION 'Owner approval required to archive a profile'; END IF;
  END IF;
  IF current_user IN ('anon','authenticated')
     AND coalesce(pg_catalog.current_setting('ascend.sync_v2',true),'') <> 'on'
     AND EXISTS (SELECT 1 FROM public.progress WHERE id = OLD.id AND data->>'xpSyncV2' = 'true') THEN
    IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Profile has synchronized progress'; END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.streak IS DISTINCT FROM OLD.streak
       OR NEW.name IS DISTINCT FROM OLD.name OR NEW.username IS DISTINCT FROM OLD.username THEN
      RAISE EXCEPTION 'Refresh ASCEND to synchronize your profile';
    END IF;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$guard$;
DROP TRIGGER IF EXISTS ascend_guard_profile_v2_trigger ON public.profiles;
CREATE TRIGGER ascend_guard_profile_v2_trigger BEFORE UPDATE OR DELETE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.ascend_guard_profile_v2();
REVOKE ALL ON FUNCTION public.ascend_guard_progress_v2() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.ascend_guard_profile_v2() FROM PUBLIC;

REVOKE ALL ON FUNCTION public.ascend_sync_progress_v2(text,jsonb,jsonb,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ascend_sync_progress_v2(text,jsonb,jsonb,integer) TO authenticated, anon;
COMMIT;
-- After deploying, refresh any open old app tabs/PWAs: the old client's
-- direct upserts are not ledger-aware. No table RLS/grants were weakened.
