-- Row level security: deny by default. Clients (app_authenticated) only get what a policy allows.
-- Commercial records, entitlements, platform roles and audit are written only by app_service (server).

revoke all on schema app from public;
grant usage on schema app to app_authenticated, app_service;
revoke all on all tables in schema app from public, app_authenticated;
grant all on all tables in schema app to app_service;
grant usage on all sequences in schema app to app_service;

-- Helpers (security definer, fixed search_path) to avoid recursive policy lookups.
create or replace function app.is_platform(r app.platform_role) returns boolean
language sql stable security definer set search_path = app, pg_temp as
$$ select exists (select 1 from app.platform_roles where profile_id = app.uid() and role = r) $$;

create or replace function app.has_school_role(s uuid, r app.school_role) returns boolean
language sql stable security definer set search_path = app, pg_temp as
$$ select exists (select 1 from app.school_memberships m join app.schools sc on sc.id = m.school_id
   where m.school_id = s and m.profile_id = app.uid() and m.role = r and m.valid_to is null and sc.active) $$;

create or replace function app.is_current_instructor(student uuid, s uuid) returns boolean
language sql stable security definer set search_path = app, pg_temp as
$$ select exists (select 1 from app.instructor_links where student_id = student and school_id = s
   and instructor_id = app.uid() and valid_to is null) $$;

revoke all on function app.is_platform, app.has_school_role, app.is_current_instructor from public;
grant execute on function app.uid, app.is_platform, app.has_school_role, app.is_current_instructor to app_authenticated;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'app' loop
    execute format('alter table app.%I enable row level security', t);
    execute format('alter table app.%I force row level security', t);
  end loop;
end $$;

-- Schools and organizations
grant select on app.schools, app.organizations to app_authenticated;
create policy schools_read on app.schools for select to app_authenticated using (
  app.is_platform('admin_plataforma') or exists (select 1 from app.school_memberships m
    where m.school_id = schools.id and m.profile_id = app.uid() and m.valid_to is null));
create policy orgs_read on app.organizations for select to app_authenticated using (
  app.is_platform('admin_plataforma') or exists (select 1 from app.schools s join app.school_memberships m on m.school_id = s.id
    where s.organization_id = organizations.id and m.profile_id = app.uid() and m.valid_to is null));

-- Profiles: self, the school direction, the current instructor; nobody else.
grant select on app.profiles to app_authenticated;
grant update (display_name) on app.profiles to app_authenticated;
-- Membership lookup runs as definer: the caller cannot read other people's memberships directly.
create or replace function app.can_see_profile(p uuid) returns boolean
language sql stable security definer set search_path = app, pg_temp as
$$ select p = app.uid() or app.is_platform('admin_plataforma') or exists (
    select 1 from app.school_memberships m where m.profile_id = p and m.valid_to is null
      and (app.has_school_role(m.school_id, 'direcao') or app.is_current_instructor(p, m.school_id))) $$;
revoke all on function app.can_see_profile from public;
grant execute on function app.can_see_profile to app_authenticated;
create policy profiles_read on app.profiles for select to app_authenticated using (app.can_see_profile(id));
create policy profiles_update_self on app.profiles for update to app_authenticated using (id = app.uid()) with check (id = app.uid());

-- Memberships: direction manages aluno/instrutor of its school; never itself; never 'direcao' (platform only).
grant select, insert on app.school_memberships to app_authenticated;
grant update (valid_to) on app.school_memberships to app_authenticated;
create policy memberships_read on app.school_memberships for select to app_authenticated using (
  profile_id = app.uid() or app.has_school_role(school_id, 'direcao') or app.is_platform('admin_plataforma'));
create policy memberships_insert on app.school_memberships for insert to app_authenticated with check (
  profile_id <> app.uid() and (
    app.is_platform('admin_plataforma') or (role in ('aluno','instrutor') and app.has_school_role(school_id, 'direcao'))));
create policy memberships_close on app.school_memberships for update to app_authenticated using (
  profile_id <> app.uid() and (app.is_platform('admin_plataforma') or (role <> 'direcao' and app.has_school_role(school_id, 'direcao'))))
  with check (valid_to is not null);

-- Platform roles: read own; writes only by service.
grant select on app.platform_roles to app_authenticated;
create policy platform_roles_read on app.platform_roles for select to app_authenticated using (profile_id = app.uid());

-- Instructor links (pedagogical). Direction reassigns; history is kept by closing, never deleting.
grant select, insert on app.instructor_links to app_authenticated;
grant update (valid_to, reason) on app.instructor_links to app_authenticated;
create policy links_read on app.instructor_links for select to app_authenticated using (
  student_id = app.uid() or instructor_id = app.uid() or app.has_school_role(school_id, 'direcao') or app.is_platform('admin_plataforma'));
create policy links_insert on app.instructor_links for insert to app_authenticated with check (
  app.has_school_role(school_id, 'direcao') and valid_to is null
  and exists (select 1 from app.school_memberships m where m.school_id = instructor_links.school_id and m.profile_id = instructor_id and m.role = 'instrutor' and m.valid_to is null)
  and exists (select 1 from app.school_memberships m where m.school_id = instructor_links.school_id and m.profile_id = student_id and m.role = 'aluno' and m.valid_to is null));
create policy links_close on app.instructor_links for update to app_authenticated using (app.has_school_role(school_id, 'direcao')) with check (valid_to is not null);

-- Lessons, evaluations
grant select, insert on app.lessons to app_authenticated;
grant update (status) on app.lessons to app_authenticated;
create policy lessons_read on app.lessons for select to app_authenticated using (
  student_id = app.uid() or instructor_id = app.uid() or app.has_school_role(school_id, 'direcao'));
create policy lessons_write on app.lessons for insert to app_authenticated with check (
  (instructor_id = app.uid() and app.is_current_instructor(student_id, school_id)) or app.has_school_role(school_id, 'direcao'));
create policy lessons_update on app.lessons for update to app_authenticated using (instructor_id = app.uid() or app.has_school_role(school_id, 'direcao'));

grant select, insert on app.evaluations, app.evaluation_scores to app_authenticated;
grant select on app.competencies to app_authenticated;
create policy competencies_read on app.competencies for select to app_authenticated using (true);
create policy evaluations_read on app.evaluations for select to app_authenticated using (
  student_id = app.uid() or instructor_id = app.uid() or app.has_school_role(school_id, 'direcao'));
create policy evaluations_insert on app.evaluations for insert to app_authenticated with check (
  instructor_id = app.uid() and exists (select 1 from app.lessons l where l.id = lesson_id and l.instructor_id = app.uid()
    and l.student_id = evaluations.student_id and l.school_id = evaluations.school_id and l.status = 'realizada'));
create policy scores_read on app.evaluation_scores for select to app_authenticated using (
  exists (select 1 from app.evaluations e where e.id = evaluation_id));
create policy scores_insert on app.evaluation_scores for insert to app_authenticated with check (
  exists (select 1 from app.evaluations e where e.id = evaluation_id and e.instructor_id = app.uid()));

-- GPS: only the lesson's student and instructor; school direction sees session summary but never points.
grant select, insert on app.gps_consents to app_authenticated;
grant update (withdrawn_at) on app.gps_consents to app_authenticated;
create policy consents_rw on app.gps_consents for all to app_authenticated using (student_id = app.uid()) with check (student_id = app.uid());
create or replace function app.has_valid_consent(consent uuid, lesson uuid, student uuid) returns boolean
language sql stable security definer set search_path = app, pg_temp as
$$ select exists (select 1 from app.gps_consents c where c.id = consent and c.lesson_id = lesson and c.student_id = student and c.withdrawn_at is null) $$;
revoke all on function app.has_valid_consent from public;
grant execute on function app.has_valid_consent to app_authenticated;
grant select, insert on app.practice_sessions to app_authenticated;
grant update (status, ended_at) on app.practice_sessions to app_authenticated;
create policy sessions_read on app.practice_sessions for select to app_authenticated using (
  student_id = app.uid() or instructor_id = app.uid() or app.has_school_role(school_id, 'direcao'));
create policy sessions_insert on app.practice_sessions for insert to app_authenticated with check (
  instructor_id = app.uid() and exists (select 1 from app.lessons l where l.id = lesson_id and l.instructor_id = app.uid() and l.student_id = practice_sessions.student_id)
  and app.has_valid_consent(consent_id, lesson_id, student_id));
create policy sessions_update on app.practice_sessions for update to app_authenticated using (instructor_id = app.uid());
grant select, insert on app.gps_points to app_authenticated;
create policy points_read on app.gps_points for select to app_authenticated using (
  exists (select 1 from app.practice_sessions s where s.lesson_id = gps_points.lesson_id and (s.student_id = app.uid() or s.instructor_id = app.uid())));
create policy points_insert on app.gps_points for insert to app_authenticated with check (
  exists (select 1 from app.practice_sessions s where s.lesson_id = gps_points.lesson_id and s.instructor_id = app.uid()
    and s.status = 'em curso' and app.has_valid_consent(s.consent_id, s.lesson_id, s.student_id)));
grant select, insert on app.practice_observations to app_authenticated;
create policy obs_read on app.practice_observations for select to app_authenticated using (
  exists (select 1 from app.practice_sessions s where s.lesson_id = practice_observations.lesson_id and (s.student_id = app.uid() or s.instructor_id = app.uid() or app.has_school_role(s.school_id, 'direcao'))));
create policy obs_insert on app.practice_observations for insert to app_authenticated with check (
  exists (select 1 from app.practice_sessions s where s.lesson_id = practice_observations.lesson_id and s.instructor_id = app.uid() and s.status in ('pausada','terminada')));

-- Catalogue: active content readable; storage_key is never readable by clients (column privilege).
grant select on app.contents, app.catalog_prices to app_authenticated;
grant select (content_id, version, title, description, published_at) on app.content_versions to app_authenticated;
create policy contents_read on app.contents for select to app_authenticated using (status = 'ativo' or app.is_platform('editor_conteudos') or app.is_platform('admin_plataforma'));
create policy versions_read on app.content_versions for select to app_authenticated using (
  published_at is not null or app.is_platform('editor_conteudos') or app.is_platform('admin_plataforma'));
create policy prices_read on app.catalog_prices for select to app_authenticated using (true);

-- Commercial: read-only for clients.
grant select on app.discount_codes, app.sales, app.sale_lines, app.commission_status_events, app.access_rights to app_authenticated;
create policy codes_read on app.discount_codes for select to app_authenticated using (instructor_id = app.uid() or app.is_platform('financeiro'));
create policy sales_read on app.sales for select to app_authenticated using (student_id = app.uid() or app.is_platform('financeiro'));
create policy lines_read on app.sale_lines for select to app_authenticated using (
  attributed_instructor_id = app.uid() or app.is_platform('financeiro')
  or exists (select 1 from app.sales s where s.id = sale_id and s.student_id = app.uid()));
create policy commission_read on app.commission_status_events for select to app_authenticated using (
  app.is_platform('financeiro') or exists (select 1 from app.sale_lines l where l.id = sale_line_id and l.attributed_instructor_id = app.uid()));
create policy access_read on app.access_rights for select to app_authenticated using (student_id = app.uid() or app.is_platform('admin_plataforma'));

-- Audit: admin read only; written by triggers.
grant select on app.audit_log to app_authenticated;
create policy audit_read on app.audit_log for select to app_authenticated using (app.is_platform('admin_plataforma'));

-- Immutability: commercial snapshots, evaluations and audit are append-only even for the service.
create or replace function app.forbid_change() returns trigger language plpgsql as
$$ begin raise exception '% on %.% is not allowed (append-only)', tg_op, tg_table_schema, tg_table_name; end $$;
create trigger sales_immutable before update or delete on app.sales for each row execute function app.forbid_change();
create trigger sale_lines_immutable before update or delete on app.sale_lines for each row execute function app.forbid_change();
create trigger evaluations_immutable before update or delete on app.evaluations for each row execute function app.forbid_change();
create trigger audit_immutable before update or delete on app.audit_log for each row execute function app.forbid_change();
create trigger commission_events_immutable before update or delete on app.commission_status_events for each row execute function app.forbid_change();
create trigger links_no_delete before delete on app.instructor_links for each row execute function app.forbid_change();

create or replace function app.audit() returns trigger language plpgsql security definer set search_path = app, pg_temp as
$$ begin
  insert into app.audit_log (actor_id, action, entity, entity_id, details)
  values (app.uid(), tg_op, tg_table_name, coalesce((to_jsonb(new) ->> 'id'), (to_jsonb(new) ->> 'profile_id'), ''), jsonb_build_object('fields', (select jsonb_agg(k) from jsonb_object_keys(to_jsonb(new)) k)));
  return new;
end $$;
create trigger audit_memberships after insert or update on app.school_memberships for each row execute function app.audit();
create trigger audit_platform_roles after insert or update on app.platform_roles for each row execute function app.audit();
create trigger audit_links after insert or update on app.instructor_links for each row execute function app.audit();
create trigger audit_access after insert or update on app.access_rights for each row execute function app.audit();

-- Retention: run by app_service on a schedule; deletes raw points past the deadline, keeps summary and observations.
create or replace function app.purge_expired_gps() returns bigint language plpgsql security definer set search_path = app, pg_temp as
$$ declare n bigint; begin
  delete from app.gps_points p using app.practice_sessions s where s.lesson_id = p.lesson_id and s.retain_until < now();
  get diagnostics n = row_count; return n;
end $$;
revoke all on function app.purge_expired_gps from public;
grant execute on function app.purge_expired_gps to app_service;
