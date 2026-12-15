-- ════════════════════════════════════════════════════════════════
-- Fix image links that were saved while the backend ran on localhost.
-- Images uploaded during development were stored with URLs like
--   http://localhost:4000/api/uploads/images/avatars/xxx.jpg
-- The files themselves are in R2; only the saved link is wrong.
--
-- Run in: Supabase Dashboard → SQL Editor. Safe to run more than once.
-- It scans every text / jsonb column in the public schema.
-- ════════════════════════════════════════════════════════════════

do $$
declare
  old_base constant text := 'http://localhost:4000';
  new_base constant text := 'https://synapse-books-api.vercel.app';
  col record;
  changed bigint;
begin
  for col in
    select c.table_name, c.column_name, c.data_type
    from information_schema.columns c
    join information_schema.tables t
      on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public'
      and t.table_type = 'BASE TABLE'
      and c.data_type in ('text', 'character varying', 'jsonb', 'json')
      and c.is_generated = 'NEVER'
  loop
    execute format(
      'update public.%I set %I = replace(%I::text, %L, %L)::%s where %I::text like %L',
      col.table_name, col.column_name, col.column_name, old_base, new_base,
      col.data_type, col.column_name, '%' || old_base || '%'
    );
    get diagnostics changed = row_count;
    if changed > 0 then
      raise notice '%.%: % row(s) fixed', col.table_name, col.column_name, changed;
    end if;
  end loop;
end $$;
