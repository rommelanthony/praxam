-- Allow the UK MMI edition ('uk') alongside NZ and AU.
-- Additive: existing rows ('nz'/'au') still satisfy the new checks.
alter table public.mmi_attempts drop constraint if exists mmi_attempts_edition_check;
alter table public.mmi_attempts add constraint mmi_attempts_edition_check check (edition in ('nz', 'au', 'uk'));

alter table public.mmi_drill_attempts drop constraint if exists mmi_drill_attempts_edition_check;
alter table public.mmi_drill_attempts add constraint mmi_drill_attempts_edition_check check (edition in ('nz', 'au', 'uk'));
