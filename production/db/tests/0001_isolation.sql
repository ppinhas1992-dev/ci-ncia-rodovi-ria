-- Isolation tests. Run ONLY on a throwaway local database (see production/db/run-local-tests.sh).
\set ON_ERROR_STOP 1
-- Fictitious fixtures
insert into app.organizations (id, name) values ('00000000-0000-0000-0000-0000000000a1', 'Org demo');
insert into app.schools (id, organization_id, name, city) values
 ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000a1', 'Escola A', 'X'),
 ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000a1', 'Escola B', 'Y');
insert into app.profiles (id, display_name) values
 ('00000000-0000-0000-0000-000000000051', 'Aluno A'), ('00000000-0000-0000-0000-000000000052', 'Aluno B'),
 ('00000000-0000-0000-0000-000000000011', 'Instrutor A'), ('00000000-0000-0000-0000-000000000012', 'Instrutor A2'),
 ('00000000-0000-0000-0000-0000000000d1', 'Direção A'), ('00000000-0000-0000-0000-0000000000d2', 'Direção B');
insert into app.school_memberships (school_id, profile_id, role) values
 ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','aluno'),
 ('00000000-0000-0000-0000-0000000000e2','00000000-0000-0000-0000-000000000052','aluno'),
 ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000011','instrutor'),
 ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000012','instrutor'),
 ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000d1','direcao'),
 ('00000000-0000-0000-0000-0000000000e2','00000000-0000-0000-0000-0000000000d2','direcao');
insert into app.instructor_links (school_id, student_id, instructor_id) values
 ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000011');
insert into app.contents (id, type, category, status) values ('m-b', 'manual', 'B', 'ativo');
insert into app.content_versions values ('m-b', 1, 'Manual', 'Desc', 'private/m-b/v1.pdf', now());
insert into app.discount_codes values ('RUI-DEMO10', '00000000-0000-0000-0000-000000000011', 10, true);
insert into app.sales (id, student_id, school_id, total_cents) values ('00000000-0000-0000-0000-00000000f001', '00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-0000000000e1', 900);
insert into app.sale_lines (sale_id, content_id, content_version, list_price_cents, discount_code, discount_pct, amount_cents, attributed_instructor_id, commission_cents)
 values ('00000000-0000-0000-0000-00000000f001', 'm-b', 1, 1000, 'RUI-DEMO10', 10, 900, '00000000-0000-0000-0000-000000000011', 500);

create function pg_temp.as_user(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create function pg_temp.check(ok boolean, label text) returns void language plpgsql as
$$ begin if not ok then raise exception 'FALHOU: %', label; end if; raise notice 'ok: %', label; end $$;

set role app_authenticated;

-- 1. Direction of school B sees nothing of school A
select pg_temp.as_user('00000000-0000-0000-0000-0000000000d2');
select pg_temp.check((select count(*) from app.profiles where id = '00000000-0000-0000-0000-000000000051') = 0, 'direção B não vê aluno da escola A');
select pg_temp.check((select count(*) from app.instructor_links) = 0, 'direção B não vê vínculos da escola A');

-- 2. Student sees own sale; another student does not
select pg_temp.as_user('00000000-0000-0000-0000-000000000052');
select pg_temp.check((select count(*) from app.sales) = 0, 'aluno B não vê vendas do aluno A');
select pg_temp.as_user('00000000-0000-0000-0000-000000000051');
select pg_temp.check((select count(*) from app.sales) = 1, 'aluno A vê a sua venda');

-- 3. Clients cannot write sales or entitlements
do $$ begin
  begin insert into app.access_rights (student_id, content_id, source) values ('00000000-0000-0000-0000-000000000051', 'm-b', 'oferta');
    raise exception 'FALHOU: cliente criou direito de acesso';
  exception when insufficient_privilege then raise notice 'ok: cliente não cria direitos de acesso'; end;
  begin insert into app.sales (student_id, total_cents) values ('00000000-0000-0000-0000-000000000051', 0);
    raise exception 'FALHOU: cliente criou venda';
  exception when insufficient_privilege then raise notice 'ok: cliente não cria vendas'; end;
end $$;

-- 4. No self-assignment of roles
do $$ begin
  begin insert into app.platform_roles (profile_id, role) values ('00000000-0000-0000-0000-000000000051', 'admin_plataforma');
    raise exception 'FALHOU: autoatribuição de papel de plataforma';
  exception when insufficient_privilege then raise notice 'ok: sem autoatribuição de papel de plataforma'; end;
end $$;
select pg_temp.as_user('00000000-0000-0000-0000-0000000000d1');
do $$ begin
  begin insert into app.school_memberships (school_id, profile_id, role) values ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000d1', 'instrutor');
    raise exception 'FALHOU: direção atribuiu papel a si própria';
  exception when insufficient_privilege then raise notice 'ok: direção não se atribui papéis'; end;
  begin insert into app.school_memberships (school_id, profile_id, role) values ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-000000000052', 'instrutor');
    raise exception 'FALHOU: direção A alterou escola B';
  exception when insufficient_privilege then raise notice 'ok: direção A não gere a escola B'; end;
end $$;

-- 5. Transfer keeps commercial attribution
update app.instructor_links set valid_to = now(), reason = 'transferência' where student_id = '00000000-0000-0000-0000-000000000051' and valid_to is null;
insert into app.instructor_links (school_id, student_id, instructor_id) values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000012');
reset role;
select pg_temp.check((select attributed_instructor_id from app.sale_lines) = '00000000-0000-0000-0000-000000000011', 'transferência não reatribui venda histórica');
select pg_temp.check((select count(*) from app.instructor_links where student_id = '00000000-0000-0000-0000-000000000051') = 2, 'histórico de vínculos preservado');
do $$ begin
  begin update app.sale_lines set attributed_instructor_id = '00000000-0000-0000-0000-000000000012';
    raise exception 'FALHOU: venda alterada';
  exception when raise_exception then
    if sqlerrm like 'FALHOU%' then raise; end if; raise notice 'ok: linha de venda imutável mesmo para o serviço'; end;
end $$;
set role app_authenticated;

-- 6. Content storage key never readable by clients
select pg_temp.as_user('00000000-0000-0000-0000-000000000051');
do $$ begin
  begin perform storage_key from app.content_versions; raise exception 'FALHOU: storage_key legível';
  exception when insufficient_privilege then raise notice 'ok: chave do ficheiro não é legível pelo cliente'; end;
end $$;

-- 7. Old instructor loses access to the student's profile; new instructor gains it
select pg_temp.as_user('00000000-0000-0000-0000-000000000011');
select pg_temp.check((select count(*) from app.profiles where id = '00000000-0000-0000-0000-000000000051') = 0, 'instrutor antigo deixa de ver o aluno');
select pg_temp.check((select count(*) from app.sale_lines) = 1, 'instrutor antigo continua a ver a sua comissão histórica');
select pg_temp.as_user('00000000-0000-0000-0000-000000000012');
select pg_temp.check((select count(*) from app.profiles where id = '00000000-0000-0000-0000-000000000051') = 1, 'novo instrutor vê o aluno');
select pg_temp.check((select count(*) from app.sale_lines) = 0, 'novo instrutor não vê a venda anterior');

-- 8. Anonymous (no sub) sees nothing
select pg_temp.as_user('');
select pg_temp.check((select count(*) from app.schools) = 0 and (select count(*) from app.contents) = 1, 'sem identidade: sem escolas; conteúdo ativo é só catálogo');
reset role;
\echo 'TODOS OS TESTES DE ISOLAMENTO PASSARAM'
