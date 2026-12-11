-- Auth shim for ISOLATED TESTS ONLY. In Supabase replace app.uid() body with `select auth.uid()`
-- and map app_authenticated -> authenticated, app_service -> service_role.
create schema if not exists app;
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'app_authenticated') then create role app_authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'app_service') then create role app_service nologin bypassrls; end if;
end $$;
create or replace function app.uid() returns uuid language sql stable as
$$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
