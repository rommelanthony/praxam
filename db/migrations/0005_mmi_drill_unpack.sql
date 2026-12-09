-- 0005_mmi_drill_unpack.sql
-- MMI Train PR 2: allow the 'unpack' drill in mmi_drill_attempts.
-- Idempotent — safe to re-run. No existing rows change.

alter table public.mmi_drill_attempts drop constraint if exists mmi_drill_attempts_drill_check;
alter table public.mmi_drill_attempts add constraint mmi_drill_attempts_drill_check
  check (drill in ('spot', 'unpack', 'pairs', 'lines', 'opening'));
