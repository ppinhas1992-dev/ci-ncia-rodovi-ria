-- Ciência Rodoviária — production schema draft (NOT applied anywhere).
-- Target: PostgreSQL 15+. Identity comes from an external auth provider; see 0000_auth_shim.sql for tests.
-- Money is integer cents. Commercial snapshots are immutable after insert (see triggers in 0002).

create schema if not exists app;

create table app.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

create table app.schools (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references app.organizations(id) on delete restrict,
  name text not null check (length(trim(name)) > 0),
  city text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, name)
);

-- One row per authenticated identity. id = auth provider subject (auth.uid()).
create table app.profiles (
  id uuid primary key,
  display_name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create type app.school_role as enum ('aluno', 'instrutor', 'direcao');
-- Platform-wide roles are separate from school roles.
create type app.platform_role as enum ('admin_plataforma', 'editor_conteudos', 'financeiro');

create table app.school_memberships (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references app.schools(id) on delete restrict,
  profile_id uuid not null references app.profiles(id) on delete restrict,
  role app.school_role not null,
  license_category text check (license_category in ('A','B','C')),
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  granted_by uuid references app.profiles(id),
  check (valid_to is null or valid_to > valid_from)
);
-- At most one open membership per person/school/role.
create unique index school_memberships_open_uq on app.school_memberships (school_id, profile_id, role) where valid_to is null;
create index on app.school_memberships (profile_id) where valid_to is null;

create table app.platform_roles (
  profile_id uuid not null references app.profiles(id) on delete restrict,
  role app.platform_role not null,
  granted_by uuid references app.profiles(id),
  granted_at timestamptz not null default now(),
  primary key (profile_id, role)
);

-- Pedagogical link with temporal history. Never rewritten; closing sets valid_to.
create table app.instructor_links (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references app.schools(id),
  student_id uuid not null references app.profiles(id),
  instructor_id uuid not null references app.profiles(id),
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  reason text,
  created_by uuid references app.profiles(id),
  check (student_id <> instructor_id),
  check (valid_to is null or valid_to > valid_from)
);
create unique index instructor_links_one_open on app.instructor_links (student_id, school_id) where valid_to is null;

create table app.lessons (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references app.schools(id),
  student_id uuid not null references app.profiles(id),
  instructor_id uuid not null references app.profiles(id),
  starts_at timestamptz not null,
  duration_min int not null check (duration_min between 1 and 600),
  topic text not null,
  status text not null check (status in ('agendada','realizada','cancelada')),
  created_at timestamptz not null default now()
);
create index on app.lessons (school_id, starts_at);
create index on app.lessons (student_id, starts_at);
create index on app.lessons (instructor_id, starts_at);

create table app.competencies (id text primary key, name text not null);

-- Human evaluation by the instructor. GPS data never produces scores.
create table app.evaluations (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null unique references app.lessons(id),
  school_id uuid not null references app.schools(id),
  student_id uuid not null references app.profiles(id),
  instructor_id uuid not null references app.profiles(id),
  overall numeric(2,1) not null check (overall between 1 and 5),
  notes text not null default '',
  next_plan text not null default '',
  validated_at timestamptz not null default now()
);
create table app.evaluation_scores (
  evaluation_id uuid not null references app.evaluations(id) on delete cascade,
  competency_id text not null references app.competencies(id),
  score smallint not null check (score between 1 and 5),
  primary key (evaluation_id, competency_id)
);

-- Practical session (GPS) — collected only between start and end of a lesson, with recorded consent.
create table app.practice_sessions (
  lesson_id uuid primary key references app.lessons(id),
  school_id uuid not null references app.schools(id),
  student_id uuid not null references app.profiles(id),
  instructor_id uuid not null references app.profiles(id),
  consent_id uuid not null,
  status text not null check (status in ('em curso','pausada','terminada','validada')),
  started_at timestamptz not null,
  ended_at timestamptz,
  retain_until timestamptz not null, -- deletion deadline set by retention policy
  check (ended_at is null or ended_at >= started_at)
);
create index on app.practice_sessions (retain_until);

create table app.gps_consents (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references app.lessons(id),
  student_id uuid not null references app.profiles(id),
  notice_version text not null,
  given_at timestamptz not null default now(),
  withdrawn_at timestamptz
);
alter table app.practice_sessions add foreign key (consent_id) references app.gps_consents(id);

create table app.gps_points (
  lesson_id uuid not null references app.practice_sessions(lesson_id) on delete cascade,
  seq int not null check (seq >= 0),
  recorded_at timestamptz not null,
  lat double precision not null check (lat between -90 and 90),
  lon double precision not null check (lon between -180 and 180),
  accuracy_m real check (accuracy_m >= 0),
  primary key (lesson_id, seq)
);

create table app.practice_observations (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references app.practice_sessions(lesson_id) on delete cascade,
  point_seq int,
  competency_id text not null references app.competencies(id),
  note text not null check (length(note) <= 2000),
  created_at timestamptz not null default now()
);

-- Editorial catalogue with versions.
create table app.contents (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  type text not null check (type in ('manual','video')),
  category text not null check (category in ('A','B','C')),
  status text not null default 'rascunho' check (status in ('rascunho','ativo')),
  created_at timestamptz not null default now()
);
create table app.content_versions (
  content_id text not null references app.contents(id),
  version int not null check (version > 0),
  title text not null, description text not null,
  storage_key text, -- private object key; served only via short-lived signed URL from the server
  published_at timestamptz,
  primary key (content_id, version)
);
create table app.catalog_prices (
  id uuid primary key default gen_random_uuid(),
  content_id text not null references app.contents(id),
  price_cents int not null check (price_cents >= 0),
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  check (valid_to is null or valid_to > valid_from)
);
create unique index catalog_prices_one_open on app.catalog_prices (content_id) where valid_to is null;

create table app.discount_codes (
  code text primary key check (code = upper(code)),
  instructor_id uuid not null references app.profiles(id),
  discount_pct numeric(5,2) not null check (discount_pct between 0 and 100),
  active boolean not null default true
);

-- Sales are written only by the payment service (service role), never by clients.
create table app.sales (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references app.profiles(id),
  school_id uuid references app.schools(id), -- school at sale time (snapshot)
  sold_at timestamptz not null default now(),
  provider_ref text unique, -- payment provider id, set by server after confirmation
  total_cents int not null check (total_cents >= 0)
);
create table app.sale_lines (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references app.sales(id),
  content_id text not null references app.contents(id),
  content_version int not null,
  list_price_cents int not null check (list_price_cents >= 0),     -- snapshot
  discount_code text,                                              -- snapshot
  discount_pct numeric(5,2) not null default 0 check (discount_pct between 0 and 100),
  amount_cents int not null check (amount_cents >= 0 and amount_cents <= list_price_cents),
  attributed_instructor_id uuid references app.profiles(id),       -- commercial, fixed at sale time
  commission_cents int not null default 0 check (commission_cents >= 0),
  foreign key (content_id, content_version) references app.content_versions(content_id, version),
  check (attributed_instructor_id is null or discount_code is not null)
);
create index on app.sale_lines (attributed_instructor_id);
create table app.commission_status_events (
  id bigserial primary key,
  sale_line_id uuid not null references app.sale_lines(id),
  status text not null check (status in ('pendente','validada','paga')),
  changed_by uuid not null references app.profiles(id),
  changed_at timestamptz not null default now()
);

create table app.access_rights (
  student_id uuid not null references app.profiles(id),
  content_id text not null references app.contents(id),
  source text not null check (source in ('compra','escola','oferta')),
  sale_line_id uuid references app.sale_lines(id),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz, -- only for refunds/legal reasons; catalogue removal never revokes
  primary key (student_id, content_id),
  check (source <> 'compra' or sale_line_id is not null)
);

-- Append-only audit log. No PII in `details`: ids and field names only.
create table app.audit_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text not null,
  details jsonb not null default '{}'::jsonb
);
create index on app.audit_log (entity, entity_id);
