-- Evaluation templates (append-only versions) and instructor-validated learning plans. Offline draft; never apply to real infrastructure from this project.
create table app.evaluation_templates (
  id text not null, version int not null check (version >= 1),
  name text not null check (length(trim(name)) >= 3),
  category text not null check (category in ('A','B','C')),
  phase text not null check (phase in ('inicial','intermedia','pre-exame')),
  scale text[] not null check (array_length(scale, 1) = 5),
  created_at timestamptz not null default now(),
  primary key (id, version)
);
create table app.template_competencies (
  template_id text not null, template_version int not null, competency_id text not null references app.competencies(id),
  criterion text not null default '' check (length(criterion) <= 120),
  primary key (template_id, template_version, competency_id),
  foreign key (template_id, template_version) references app.evaluation_templates(id, version)
);
alter table app.evaluations add column template_id text, add column template_version int,
  add constraint evaluations_template_fk foreign key (template_id, template_version) references app.evaluation_templates(id, version),
  add constraint evaluations_template_pair check ((template_id is null) = (template_version is null));

-- A score must belong to the evaluation's template version (when one is set).
create or replace function app.check_score_in_template() returns trigger language plpgsql security definer set search_path = app, pg_temp as
$$ declare t text; v int; begin
  select template_id, template_version into t, v from app.evaluations where id = new.evaluation_id;
  if t is not null and not exists (select 1 from app.template_competencies where template_id = t and template_version = v and competency_id = new.competency_id)
  then raise exception 'competência % fora do modelo %/v%', new.competency_id, t, v; end if;
  return new; end $$;
create trigger evaluation_scores_template before insert on app.evaluation_scores for each row execute function app.check_score_in_template();
create trigger evaluation_templates_immutable before update or delete on app.evaluation_templates for each row execute function app.forbid_change();
create trigger template_competencies_immutable before update or delete on app.template_competencies for each row execute function app.forbid_change();

create type app.plan_status as enum ('sugerido', 'validado', 'concluido');
create table app.learning_plan_items (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references app.schools(id),
  student_id uuid not null references app.profiles(id),
  competency_id text not null references app.competencies(id),
  objective text not null check (length(trim(objective)) between 5 and 160),
  content_ids text[] not null default '{}',
  status app.plan_status not null default 'sugerido',
  created_by uuid not null references app.profiles(id),
  validated_by uuid references app.profiles(id),
  updated_at timestamptz not null default now(),
  check (status = 'sugerido' or validated_by is not null)
);
create index on app.learning_plan_items (school_id, student_id);

alter table app.evaluation_templates enable row level security; alter table app.evaluation_templates force row level security;
alter table app.template_competencies enable row level security; alter table app.template_competencies force row level security;
alter table app.learning_plan_items enable row level security; alter table app.learning_plan_items force row level security;
grant select on app.evaluation_templates, app.template_competencies to app_authenticated;
grant insert on app.evaluation_templates, app.template_competencies to app_authenticated;
grant select, insert, update on app.learning_plan_items to app_authenticated;

create policy templates_read on app.evaluation_templates for select to app_authenticated using (app.uid() is not null);
create policy templates_write on app.evaluation_templates for insert to app_authenticated with check (app.is_platform('admin_plataforma'));
create policy tcomp_read on app.template_competencies for select to app_authenticated using (app.uid() is not null);
create policy tcomp_write on app.template_competencies for insert to app_authenticated with check (app.is_platform('admin_plataforma'));

-- Plans: students see only validated items about themselves; current instructor writes; school direction reads.
create policy plan_read on app.learning_plan_items for select to app_authenticated using (
  (student_id = app.uid() and status <> 'sugerido') or app.is_current_instructor(student_id, school_id) or app.has_school_role(school_id, 'direcao'));
create policy plan_insert on app.learning_plan_items for insert to app_authenticated with check (
  app.is_current_instructor(student_id, school_id) and created_by = app.uid() and (validated_by is null or validated_by = app.uid()));
create policy plan_update on app.learning_plan_items for update to app_authenticated
  using (app.is_current_instructor(student_id, school_id))
  with check (app.is_current_instructor(student_id, school_id) and (validated_by is null or validated_by = app.uid()));
