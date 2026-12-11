-- GPS scope tests (throwaway local DB only). Runs after 0001 fixtures; synthetic coordinates.
\set ON_ERROR_STOP 1
create function pg_temp.as_user(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create function pg_temp.check(ok boolean, label text) returns void language plpgsql as
$$ begin if not ok then raise exception 'FALHOU: %', label; end if; raise notice 'ok: %', label; end $$;
insert into app.competencies values ('c1', 'Observação');
insert into app.lessons (id, school_id, student_id, instructor_id, starts_at, duration_min, topic, status) values
 ('00000000-0000-0000-0000-00000000b001','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000012', now(), 50, 'Rotundas', 'realizada');
set role app_authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-000000000012');
do $$ begin
  begin insert into app.practice_sessions (lesson_id, school_id, student_id, instructor_id, consent_id, status, started_at, retain_until)
    values ('00000000-0000-0000-0000-00000000b001','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000012', gen_random_uuid(), 'em curso', now(), now() + interval '90 days');
    raise exception 'FALHOU: sessão sem consentimento';
  exception when insufficient_privilege or foreign_key_violation then raise notice 'ok: sem consentimento não há sessão GPS'; end;
end $$;
select pg_temp.as_user('00000000-0000-0000-0000-000000000051');
insert into app.gps_consents (id, lesson_id, student_id, notice_version) values ('00000000-0000-0000-0000-00000000c001','00000000-0000-0000-0000-00000000b001','00000000-0000-0000-0000-000000000051','v0-rascunho');
select pg_temp.as_user('00000000-0000-0000-0000-000000000012');
insert into app.practice_sessions (lesson_id, school_id, student_id, instructor_id, consent_id, status, started_at, retain_until)
  values ('00000000-0000-0000-0000-00000000b001','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-00000000c001','em curso', now(), now() - interval '1 day');
insert into app.gps_points values ('00000000-0000-0000-0000-00000000b001', 0, now(), 0.001, 0.001, 5);
select pg_temp.check(true, 'instrutor regista ponto com consentimento válido');
do $$ begin
  begin insert into app.practice_observations (lesson_id, competency_id, note) values ('00000000-0000-0000-0000-00000000b001', 'c1', 'x');
    raise exception 'FALHOU: observação durante a condução';
  exception when insufficient_privilege then raise notice 'ok: sem observações enquanto a aula está em curso'; end;
end $$;
update app.practice_sessions set status = 'pausada' where lesson_id = '00000000-0000-0000-0000-00000000b001';
insert into app.practice_observations (lesson_id, point_seq, competency_id, note) values ('00000000-0000-0000-0000-00000000b001', 0, 'c1', 'Após estacionar');
select pg_temp.check(true, 'observação permitida depois de estacionar');
update app.practice_sessions set status = 'em curso' where lesson_id = '00000000-0000-0000-0000-00000000b001';
select pg_temp.as_user('00000000-0000-0000-0000-0000000000d1');
select pg_temp.check((select count(*) from app.practice_sessions) = 1 and (select count(*) from app.gps_points) = 0, 'direção vê resumo da sessão mas nunca os pontos');
select pg_temp.as_user('00000000-0000-0000-0000-000000000011');
select pg_temp.check((select count(*) from app.gps_points) = 0, 'outro instrutor não vê pontos');
select pg_temp.as_user('00000000-0000-0000-0000-000000000051');
update app.gps_consents set withdrawn_at = now() where id = '00000000-0000-0000-0000-00000000c001';
select pg_temp.as_user('00000000-0000-0000-0000-000000000012');
do $$ begin
  begin insert into app.gps_points values ('00000000-0000-0000-0000-00000000b001', 1, now(), 0.002, 0.002, 5);
    raise exception 'FALHOU: ponto após retirada do consentimento';
  exception when insufficient_privilege then raise notice 'ok: retirar consentimento pára a recolha'; end;
end $$;
reset role; set role app_service;
select pg_temp.check(app.purge_expired_gps() = 1, 'retenção apaga pontos fora do prazo');
reset role;
\echo 'TESTES GPS PASSARAM'
