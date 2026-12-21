-- Proves de RLS i garanties d'historial per a la migració 2.0.
-- Executar després d'aplicar la migració. Tot dins d'una transacció amb ROLLBACK: no deixa rastre.
-- Última execució: 2026-12-21, tots els casos OK (després de corregir save_routine, migració 20261221000100).
-- Tot s'executa dins d'una transacció que acaba amb ROLLBACK.
-- Resultat esperat: cap excepció; cada prova imprimeix "OK".

begin;

do $$
declare
  ua uuid := '00000000-0000-0000-0000-00000000000a';
  ub uuid := '00000000-0000-0000-0000-00000000000b';
  ra uuid; rb uuid; ex uuid; sa uuid; n int;
begin
  insert into auth.users (id, email) values (ua, 'a@test.invalid'), (ub, 'b@test.invalid');

  -- Dades de l'usuari A i de l'usuari B (com a superusuari, saltant RLS)
  insert into public.routines (user_id, name) values (ua, 'Rutina A') returning id into ra;
  insert into public.routines (user_id, name) values (ub, 'Rutina B') returning id into rb;
  select id into ex from public.exercises where is_system order by name limit 1;

  -- Passem a actuar com a usuari A autenticat
  perform set_config('request.jwt.claims', json_build_object('sub', ua, 'role', 'authenticated')::text, true);
  set local role authenticated;

  -- 1. A no veu la rutina de B
  select count(*) into n from public.routines where id = rb;
  assert n = 0, 'A veu rutines de B';
  raise notice 'OK 1 aïllament de lectura';

  -- 2. A no pot inserir un exercici de rutina apuntant a la rutina de B
  begin
    insert into public.routine_exercises (user_id, routine_id, exercise_id, exercise_order) values (ua, rb, ex, 0);
    raise exception 'FALLA: s''ha pogut inserir a una rutina aliena';
  exception when insufficient_privilege or check_violation then
    raise notice 'OK 2 FK aliena a routine_exercises bloquejada';
  end;

  -- 3. A no pot crear una sessió amb la rutina de B
  begin
    insert into public.workout_sessions (user_id, routine_id, workout_date) values (ua, rb, current_date);
    raise exception 'FALLA: sessió amb rutina aliena';
  exception when insufficient_privilege or check_violation then
    raise notice 'OK 3 FK aliena a workout_sessions bloquejada';
  end;

  -- 4. Snapshot del nom de la rutina i protecció d'historial
  insert into public.workout_sessions (user_id, routine_id, workout_date) values (ua, ra, current_date) returning id into sa;
  select count(*) into n from public.workout_sessions where id = sa and routine_name_snapshot = 'Rutina A';
  assert n = 1, 'No s''ha desat el nom de la rutina';
  raise notice 'OK 4 routine_name_snapshot';

  begin
    delete from public.routines where id = ra;
    raise exception 'FALLA: s''ha pogut eliminar una rutina amb historial';
  exception when sqlstate 'P0001' then
    raise notice 'OK 5 rutina amb historial no es pot eliminar';
  end;

  -- 6. Diverses programacions el mateix dia
  insert into public.scheduled_workouts (user_id, routine_id, workout_date, status) values (ua, ra, current_date, 'scheduled');
  insert into public.scheduled_workouts (user_id, routine_id, workout_date, status) values (ua, ra, current_date, 'scheduled');
  raise notice 'OK 6 dues programacions el mateix dia';

  -- 7. Una programació completada no es pot eliminar
  update public.scheduled_workouts set status = 'completed' where user_id = ua and workout_date = current_date and id = (select id from public.scheduled_workouts where user_id = ua limit 1);
  begin
    delete from public.scheduled_workouts where status = 'completed' and user_id = ua;
    raise exception 'FALLA: programació completada eliminada';
  exception when sqlstate 'P0001' then
    raise notice 'OK 7 programació completada protegida';
  end;

  -- 8. save_routine és atòmica i respecta l'usuari
  declare rid uuid; dup uuid; begin
    rid := public.save_routine(null, 'Nova', null, null, jsonb_build_array(jsonb_build_object('exercise_id', ex, 'target_sets', 3, 'rest_seconds', 75)));
    assert (select count(*) from public.routine_exercises where routine_id = rid) = 1, 'save_routine no desa exercicis';
    perform public.save_routine(rid, 'Nova v2', null, null, '[]'::jsonb);
    assert (select count(*) from public.routine_exercises where routine_id = rid) = 0, 'edicio no substitueix';
    dup := public.duplicate_routine(rid);
    assert (select name from public.routines where id = dup) = 'Nova v2 (còpia)', 'duplicate_routine incorrecte';
  end;
  begin
    perform public.save_routine(rb, 'Hack', null, null, '[]'::jsonb);
    raise exception 'FALLA: save_routine sobre rutina aliena';
  exception when sqlstate 'P0002' then
    raise notice 'OK 8 save_routine nega rutines alienes';
  end;

  -- 9. anon no pot executar les RPC
  reset role;
  set local role anon;
  begin
    perform public.save_routine(null, 'X', null, null, '[]'::jsonb);
    raise exception 'FALLA: anon ha executat save_routine';
  exception when insufficient_privilege then
    raise notice 'OK 9 anon sense accés a les RPC';
  end;
end $$;

rollback;
