-- Personal statement AI feedback (Pathway Planner, Pro only) counts toward the
-- shared daily AI cap in mmi_ai_calls. Allow the new kind.
alter table public.mmi_ai_calls drop constraint if exists mmi_ai_calls_kind_check;
alter table public.mmi_ai_calls add constraint mmi_ai_calls_kind_check
  check (kind in ('unpack', 'opening', 'ladder', 'tighten', 'personal', 'experiences', 'statement'));
