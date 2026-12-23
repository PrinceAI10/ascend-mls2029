-- Test helper only: no student rows are read or changed.
DO $test$
DECLARE
  day date := DATE '2026-12-23';
  base jsonb := '{"streak":0,"streakFreezes":1,"dailyDone":{},"xp":10}'::jsonb;
  a jsonb;
  b jsonb;
  c jsonb;
  legacy jsonb;
BEGIN
  a:=public.ascend_reconcile_attendance_v3(base,'{"visitStreakV3":true,"visitDays":{"2026-12-23":true}}',base,0,day);
  IF a->>'streak' IS DISTINCT FROM '1' OR a->>'xp' IS DISTINCT FROM '10' THEN RAISE EXCEPTION 'First visit failed'; END IF;
  b:=public.ascend_reconcile_attendance_v3(a,a,a,1,day);
  IF b->>'streak' IS DISTINCT FROM '1' THEN RAISE EXCEPTION 'Repeat visit failed'; END IF;
  b:=public.ascend_reconcile_attendance_v3(a,'{"visitStreakV3":true,"visitDays":{"2026-12-24":true}}',a,1,day+1);
  IF b->>'streak' IS DISTINCT FROM '2' THEN RAISE EXCEPTION 'Consecutive visit failed'; END IF;
  c:=public.ascend_reconcile_attendance_v3(b,'{"visitStreakV3":true,"visitDays":{"2026-12-26":true}}',b,2,day+3);
  IF c->>'streak' IS DISTINCT FROM '3' OR c->>'streakFreezes' IS DISTINCT FROM '0' THEN RAISE EXCEPTION 'Freeze failed'; END IF;
  b:=public.ascend_reconcile_attendance_v3(c,'{"visitStreakV3":true,"visitDays":{"2026-12-29":true}}',c,3,day+6);
  IF b->>'streak' IS DISTINCT FROM '1' OR b->>'bestStreak' IS DISTINCT FROM '3' THEN RAISE EXCEPTION 'Missed-day reset failed'; END IF;
  legacy:='{"streak":8,"lastActive":"2026-12-22","dailyDone":{"2026-12-22":true}}'::jsonb;
  a:=public.ascend_reconcile_attendance_v3(legacy,'{"visitStreakV3":true,"visitDays":{"2026-12-23":true}}',legacy,8,day);
  IF a->>'streak' IS DISTINCT FROM '9' THEN RAISE EXCEPTION 'Migration anchor failed'; END IF;
  b:=public.ascend_reconcile_attendance_v3(a,'{"streak":30}',a||'{"streak":30}',9,day);
  IF b->>'streak' IS DISTINCT FROM '9' THEN RAISE EXCEPTION 'Old client overwritten streak'; END IF;
  RAISE NOTICE 'PASS: first visit, same-day retries, next day, freeze, real gap, legacy migration, old client.';
END;
$test$;
