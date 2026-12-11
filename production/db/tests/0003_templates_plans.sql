-- Templates and plans. Run ONLY on a throwaway local database. Reuses fixtures from 0001 (run first).
\set ON_ERROR_STOP 1
create function pg_temp.as_user(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create function pg_temp.check(ok boolean, label text) returns void language plpgsql as
$$ begin if not ok then raise exception 'FALHOU: %', label; end if; raise notice 'ok: %', label; end $$;
create function pg_temp.fails(q text) returns boolean language plpgsql as
$$ begin execute q; return false; exception when others then return true; end $$;

insert into app.competencies values ('c1','Preparação'), ('c5','Estacionamento') on conflict do nothing;
insert into app.platform_roles (profile_id, role) values ('00000000-0000-0000-0000-0000000000d1', 'admin_plataforma') on conflict do nothing;
reset role;
set role app_authenticated;

-- 1. Only platform admin publishes templates; versions are immutable
select pg_temp.as_user('00000000-0000-0000-0000-000000000011');
select pg_temp.check(pg_temp.fails($q$insert into app.evaluation_templates (id, version, name, category, phase, scale) values ('t-x',1,'Instrutor tenta','B','inicial','{a,b,c,d,e}')$q$), 'instrutor não publica modelos');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000d1');
insert into app.evaluation_templates (id, version, name, category, phase, scale) values ('t-b',1,'B v1','B','inicial','{1,2,3,4,5}'), ('t-b',2,'B v2','B','inicial','{1,2,3,4,5}');
insert into app.template_competencies values ('t-b',1,'c1',''), ('t-b',1,'c5',''), ('t-b',2,'c1','Ajusta espelhos');
select pg_temp.check(pg_temp.fails($q$update app.evaluation_templates set name = 'mudado' where id = 't-b' and version = 1$q$), 'versão antiga não pode ser alterada');
select pg_temp.check(pg_temp.fails($q$insert into app.evaluation_templates (id, version, name, category, phase, scale) values ('t-y',1,'Escala curta','B','inicial','{1,2}')$q$), 'escala precisa de 5 níveis');

-- 2. Plans: student cannot see suggestions nor write; instructor writes; other school's direction sees nothing
select pg_temp.as_user('00000000-0000-0000-0000-000000000012');
select pg_temp.check(pg_temp.fails($q$insert into app.learning_plan_items (school_id, student_id, competency_id, objective, created_by) values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','c1','Objetivo qualquer','00000000-0000-0000-0000-000000000011')$q$), 'não se cria item em nome de outro instrutor');
select pg_temp.check((select count(*) from app.learning_plan_items) = 0, 'instrutor atual começa sem itens');
insert into app.learning_plan_items (id, school_id, student_id, competency_id, objective, created_by) values
 ('00000000-0000-0000-0000-00000000b001','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','c1','Ajustar espelhos','00000000-0000-0000-0000-000000000012');
select pg_temp.as_user('00000000-0000-0000-0000-000000000051');
select pg_temp.check((select count(*) from app.learning_plan_items) = 0, 'aluno não vê sugestões por validar');
select pg_temp.check(pg_temp.fails($q$insert into app.learning_plan_items (school_id, student_id, competency_id, objective, created_by) values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','c1','Autoatribuído','00000000-0000-0000-0000-000000000051')$q$), 'aluno não escreve no plano');
select pg_temp.as_user('00000000-0000-0000-0000-000000000012');
select pg_temp.check(pg_temp.fails($q$update app.learning_plan_items set status = 'validado', validated_by = '00000000-0000-0000-0000-000000000011'$q$), 'validação não pode ser atribuída a outro');
update app.learning_plan_items set status = 'validado', validated_by = app.uid();
select pg_temp.as_user('00000000-0000-0000-0000-000000000051');
select pg_temp.check((select count(*) from app.learning_plan_items) = 1, 'aluno vê item validado');
update app.learning_plan_items set objective = 'alterado pelo aluno';
select pg_temp.check((select objective from app.learning_plan_items) = 'Ajustar espelhos', 'aluno não altera o plano');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000d2');
select pg_temp.check((select count(*) from app.learning_plan_items) = 0, 'direção de outra escola não vê planos');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000d1');
select pg_temp.check((select count(*) from app.learning_plan_items) = 1, 'direção da escola vê o plano');
reset role;

-- 3. Scores must belong to the template version (service-side insert, as in production)
insert into app.lessons (id, school_id, student_id, instructor_id, starts_at, duration_min, topic, status) values ('00000000-0000-0000-0000-00000000c0f1','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000012', now(), 50, 'Teste', 'realizada');
insert into app.evaluations (id, lesson_id, school_id, student_id, instructor_id, overall, template_id, template_version) values ('00000000-0000-0000-0000-00000000ee01','00000000-0000-0000-0000-00000000c0f1','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000012', 3, 't-b', 2);
insert into app.evaluation_scores values ('00000000-0000-0000-0000-00000000ee01','c1',3);
select pg_temp.check(pg_temp.fails($q$insert into app.evaluation_scores values ('00000000-0000-0000-0000-00000000ee01','c5',3)$q$), 'nota fora da versão do modelo é rejeitada');
select pg_temp.check(pg_temp.fails($q$insert into app.evaluations (lesson_id, school_id, student_id, instructor_id, overall, template_id) values ('00000000-0000-0000-0000-00000000c0f1','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000012', 3, 't-b')$q$), 'modelo sem versão é rejeitado');
\echo 'TESTES DE MODELOS E PLANOS PASSARAM'
