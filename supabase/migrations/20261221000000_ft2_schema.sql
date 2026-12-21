-- Fitness Tracker 2.0 — migració d'esquema (ADDITIVA i retrocompatible)
--
-- NO APLICAR sense autorització explícita. Prèviament: backup verificat (backups/20261221).
-- Rollback: supabase/rollback/20261221000000_ft2_schema_rollback.sql
-- Proves RLS: supabase/tests/rls_tests.sql
--
-- Principis:
--   * No s'esborra ni es modifica cap valor històric (weight, reps, dates...).
--   * El frontend antic continua funcionant després d'aplicar-la (només hi ha columnes noves amb valor per defecte).
--   * Eliminar una rutina o programació no pot destruir sessions ni programacions completades.
--
-- Cal executar-la en una sola transacció (apply_migration ho fa).

-- ---------------------------------------------------------------------------
-- 1. Exercicis: modalitat de registre i grups musculars
-- ---------------------------------------------------------------------------
alter table public.exercises
  add column if not exists tracking_type text not null default 'external',
  add column if not exists muscle_group text,
  add column if not exists muscles_secondary text[] not null default '{}',
  add column if not exists archived_at timestamptz;

alter table public.exercises
  add constraint exercises_tracking_type_check
    check (tracking_type in ('external','bodyweight','bodyweight_added','assisted','timed')),
  add constraint exercises_muscle_group_check
    check (muscle_group is null or muscle_group in
      ('chest','back','shoulders','biceps','triceps','forearms','quads','hamstrings','glutes','calves','abs')),
  add constraint exercises_muscles_secondary_check
    check (muscles_secondary <@ array['chest','back','shoulders','biceps','triceps','forearms','quads','hamstrings','glutes','calves','abs']::text[]
           and not (muscle_group is not null and muscle_group = any(muscles_secondary)));

-- Un usuari no pot tenir dos exercicis propis actius amb el mateix nom.
create unique index if not exists exercises_user_name_unique
  on public.exercises (user_id, lower(name))
  where user_id is not null and archived_at is null;

-- Classificació del catàleg i dels exercicis personalitzats (per nom).
with m(name, tracking_type, muscle_group, muscles_secondary) as (values
  ('Dead bug','bodyweight','abs','{}'),
  ('Dominadas negativas','bodyweight','back','{biceps}'),
  ('Flexiones con pausa','bodyweight','chest','{triceps,shoulders}'),
  ('Elevaciones posteriores','external','shoulders','{back}'),
  ('Crunch abdominal','bodyweight','abs','{}'),
  ('Aperturas con mancuernas','external','chest','{shoulders}'),
  ('Plancha','timed','abs','{shoulders}'),
  ('Press Cames','external','quads','{glutes}'),
  ('Press de pecho con mancuernas','external','chest','{triceps,shoulders}'),
  ('Press militar con mancuernas','external','shoulders','{triceps}'),
  ('Flexiones abiertas','bodyweight','chest','{shoulders}'),
  ('Dominadas pronas','bodyweight','back','{biceps}'),
  ('Flexiones','bodyweight','chest','{triceps,shoulders}'),
  ('Puente de glúteos','bodyweight','glutes','{hamstrings}'),
  ('Dominadas agarre neutro','bodyweight','back','{biceps}'),
  ('Jalón al pecho','external','back','{biceps}'),
  ('Flexiones diamante','bodyweight','triceps','{chest}'),
  ('Press inclinado con mancuernas','external','chest','{shoulders,triceps}'),
  ('Mountain climbers','bodyweight','abs','{shoulders}'),
  ('Dominadas isométricas','timed','back','{biceps}'),
  ('Zancadas','bodyweight_added','quads','{glutes}'),
  ('Dominadas supinas','bodyweight','back','{biceps}'),
  ('Pullover con mancuerna','external','back','{chest}'),
  ('Flexiones inclinadas','bodyweight','chest','{triceps}'),
  ('Press Arnold','external','shoulders','{triceps}'),
  ('Elevaciones frontales','external','shoulders','{}'),
  ('Zancadas hacia atrás','bodyweight_added','glutes','{quads}'),
  ('Press francés con mancuernas','external','triceps','{}'),
  ('Bird dog','bodyweight','abs','{glutes}'),
  ('Patada de tríceps','external','triceps','{}'),
  ('Curl femoral','external','hamstrings','{}'),
  ('Elevación de gemelos','bodyweight_added','calves','{}'),
  ('Fondos entre superficies','bodyweight','triceps','{chest,shoulders}'),
  ('Crunch inverso','bodyweight','abs','{}'),
  ('Curl de bíceps con mancuernas','external','biceps','{}'),
  ('Goblet squat','external','quads','{glutes}'),
  ('Flexiones declinadas','bodyweight','chest','{shoulders,triceps}'),
  ('Dead Hang','timed','back','{biceps}'),
  ('Sentadilla búlgara','external','quads','{glutes}'),
  ('Elevaciones laterales','external','shoulders','{}'),
  ('Extensión de tríceps sobre la cabeza','external','triceps','{}'),
  ('Sentadilla con peso corporal','bodyweight','quads','{glutes}'),
  ('Remo con mancuerna','external','back','{biceps}'),
  ('Remo con dos mancuernas','external','back','{biceps}'),
  ('Elevaciones de piernas','bodyweight','abs','{}'),
  ('Peso muerto rumano con mancuernas','external','hamstrings','{glutes}'),
  ('Tennis','timed',null,'{}'),
  ('Curl de muñeca','external','forearms','{}'),
  ('Curl concentrado','external','biceps','{}'),
  ('Peso muerto a una pierna','external','hamstrings','{glutes}'),
  ('Curl inclinado con mancuernas','external','biceps','{}'),
  ('Sentadilla con mancuerna','external','quads','{glutes}'),
  ('Tríceps Politja','external','triceps','{}'),
  ('Pájaros con mancuernas','external','shoulders','{back}'),
  ('Curl Zottman','external','biceps','{}'),
  ('Frog Stand','timed','shoulders','{abs}'),
  ('Curl martillo','external','biceps','{}'),
  ('Plancha lateral','timed','abs','{shoulders}'),
  ('Tríceps Cadira','bodyweight','triceps','{chest,shoulders}'),
  ('Hip thrust','external','glutes','{hamstrings}'),
  ('Zancadas laterales','bodyweight_added','glutes','{quads}'),
  ('Push de Pecho Máquina','external','chest','{triceps,shoulders}')
)
update public.exercises e
   set tracking_type = m.tracking_type,
       muscle_group = m.muscle_group,
       muscles_secondary = m.muscles_secondary::text[]
  from m
 where e.name = m.name;

-- Seguretat: si algun exercici existent no s'ha classificat, la migració s'avorta (i es desfà sencera).
do $$
declare faltants text;
begin
  select string_agg(name, ', ') into faltants
    from public.exercises
   where muscle_group is null
     and name <> 'Tennis';
  if faltants is not null then
    raise exception 'Exercicis sense classificar: %', faltants;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 2. Sèries: tipus de sèrie, càrregues explícites i snapshot de modalitat
--    (les files antigues queden amb NULL: es classifiquen en lectura, vegeu docs/DADES_HISTORIQUES.md)
-- ---------------------------------------------------------------------------
alter table public.workout_sets
  add column if not exists set_kind text not null default 'working',
  add column if not exists added_weight_kg numeric,
  add column if not exists assistance_kg numeric,
  add column if not exists tracking_type_snapshot text,
  add column if not exists rest_seconds integer;

alter table public.workout_sets
  add constraint workout_sets_set_kind_check check (set_kind in ('warmup','working')),
  add constraint workout_sets_tracking_snapshot_check
    check (tracking_type_snapshot is null or tracking_type_snapshot in ('external','bodyweight','bodyweight_added','assisted','timed')),
  add constraint workout_sets_nonneg_check
    check ((added_weight_kg is null or added_weight_kg >= 0)
       and (assistance_kg is null or assistance_kg >= 0)
       and (duration_seconds is null or duration_seconds >= 0)
       and (rest_seconds is null or rest_seconds >= 0));

create index if not exists idx_workout_sets_user_exercise on public.workout_sets (user_id, exercise_id);

-- ---------------------------------------------------------------------------
-- 3. Sessions: nom de la rutina congelat i durada neta
-- ---------------------------------------------------------------------------
alter table public.workout_sessions
  add column if not exists routine_name_snapshot text,
  add column if not exists duration_seconds integer check (duration_seconds is null or duration_seconds >= 0);

update public.workout_sessions s
   set routine_name_snapshot = r.name
  from public.routines r
 where s.routine_id = r.id
   and s.routine_name_snapshot is null;

create or replace function public.snapshot_routine_name()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.routine_name_snapshot is null and new.routine_id is not null then
    select name into new.routine_name_snapshot from public.routines where id = new.routine_id;
  end if;
  return new;
end $$;

create trigger workout_sessions_snapshot_routine_name
  before insert on public.workout_sessions
  for each row execute function public.snapshot_routine_name();

-- ---------------------------------------------------------------------------
-- 4. Rutines: arxivat i configuració per exercici
-- ---------------------------------------------------------------------------
alter table public.routines
  add column if not exists archived_at timestamptz;

alter table public.routine_exercises
  add column if not exists target_duration_seconds integer
    check (target_duration_seconds is null or target_duration_seconds > 0);

alter table public.profiles
  add column if not exists default_rest_seconds integer not null default 90
    check (default_rest_seconds between 0 and 1800);

-- ---------------------------------------------------------------------------
-- 5. Calendari: diverses sessions per dia i protecció de l'historial
-- ---------------------------------------------------------------------------
drop index if exists public.scheduled_workouts_user_date_unique;

alter table public.scheduled_workouts
  add column if not exists start_time time;

-- Una recurrència només pot generar una ocurrència per dia.
create unique index if not exists scheduled_workouts_recurrence_day_unique
  on public.scheduled_workouts (recurrence_id, workout_date)
  where recurrence_id is not null;

-- Esborrar una recurrència NO ha d'esborrar les ocurrències (completades o no): es desvinculen.
alter table public.scheduled_workouts
  drop constraint scheduled_workouts_recurrence_id_fkey,
  add constraint scheduled_workouts_recurrence_id_fkey
    foreign key (recurrence_id) references public.workout_recurrences(id) on delete set null;

-- Protecció contra esborrats accidentals des de l'app (auth.uid() és NULL en operacions d'administració).
create or replace function public.guard_routine_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and (
       exists (select 1 from public.workout_sessions where routine_id = old.id)
    or exists (select 1 from public.scheduled_workouts where routine_id = old.id and status = 'completed')
  ) then
    raise exception 'routine_has_history: arxiva la rutina en lloc d''eliminar-la'
      using errcode = 'P0001';
  end if;
  return old;
end $$;

create trigger routines_guard_delete
  before delete on public.routines
  for each row execute function public.guard_routine_delete();

create or replace function public.guard_completed_schedule_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and old.status = 'completed' then
    raise exception 'completed_schedule_protected: una programació completada no es pot eliminar'
      using errcode = 'P0001';
  end if;
  return old;
end $$;

create trigger scheduled_workouts_guard_delete
  before delete on public.scheduled_workouts
  for each row execute function public.guard_completed_schedule_delete();

-- ---------------------------------------------------------------------------
-- 6. RLS reforçada: les claus foranes han de pertànyer a l'usuari
--    (abans només es comprovava user_id = auth.uid())
-- ---------------------------------------------------------------------------
drop policy "Users can create their own routine exercises" on public.routine_exercises;
drop policy "Users can update their own routine exercises" on public.routine_exercises;
create policy "Users can create their own routine exercises" on public.routine_exercises
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid()))
    and exists (select 1 from public.exercises e where e.id = exercise_id and (e.is_system or e.user_id = (select auth.uid())))
  );
create policy "Users can update their own routine exercises" on public.routine_exercises
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid()))
    and exists (select 1 from public.exercises e where e.id = exercise_id and (e.is_system or e.user_id = (select auth.uid())))
  );

drop policy "Users can create their own workout sets" on public.workout_sets;
drop policy "Users can update their own workout sets" on public.workout_sets;
create policy "Users can create their own workout sets" on public.workout_sets
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.workout_sessions s where s.id = session_id and s.user_id = (select auth.uid()))
    and exists (select 1 from public.exercises e where e.id = exercise_id and (e.is_system or e.user_id = (select auth.uid())))
  );
create policy "Users can update their own workout sets" on public.workout_sets
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.workout_sessions s where s.id = session_id and s.user_id = (select auth.uid()))
    and exists (select 1 from public.exercises e where e.id = exercise_id and (e.is_system or e.user_id = (select auth.uid())))
  );

drop policy "Users can create their own workout sessions" on public.workout_sessions;
drop policy "Users can update their own workout sessions" on public.workout_sessions;
create policy "Users can create their own workout sessions" on public.workout_sessions
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (routine_id is null or exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid())))
    and (scheduled_workout_id is null or exists (select 1 from public.scheduled_workouts w where w.id = scheduled_workout_id and w.user_id = (select auth.uid())))
  );
create policy "Users can update their own workout sessions" on public.workout_sessions
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (routine_id is null or exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid())))
    and (scheduled_workout_id is null or exists (select 1 from public.scheduled_workouts w where w.id = scheduled_workout_id and w.user_id = (select auth.uid())))
  );

drop policy "Users can create their own scheduled workouts" on public.scheduled_workouts;
drop policy "Users can update their own scheduled workouts" on public.scheduled_workouts;
create policy "Users can create their own scheduled workouts" on public.scheduled_workouts
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (routine_id is null or exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid())))
  );
create policy "Users can update their own scheduled workouts" on public.scheduled_workouts
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (routine_id is null or exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid())))
  );

drop policy "Users can create their own workout recurrences" on public.workout_recurrences;
drop policy "Users can update their own workout recurrences" on public.workout_recurrences;
create policy "Users can create their own workout recurrences" on public.workout_recurrences
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid()))
  );
create policy "Users can update their own workout recurrences" on public.workout_recurrences
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid()))
  );

-- ---------------------------------------------------------------------------
-- 7. RPC: desar i duplicar rutines de forma atòmica (security invoker: respecta RLS)
-- ---------------------------------------------------------------------------
create or replace function public.save_routine(
  p_id uuid,
  p_name text,
  p_description text,
  p_color text,
  p_items jsonb
) returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid := p_id;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if coalesce(trim(p_name), '') = '' then
    raise exception 'routine_name_required' using errcode = '22023';
  end if;

  if v_id is null then
    insert into routines (user_id, name, description, color)
    values (v_uid, trim(p_name), nullif(trim(coalesce(p_description,'')), ''), p_color)
    returning id into v_id;
  else
    update routines
       set name = trim(p_name),
           description = nullif(trim(coalesce(p_description,'')), ''),
           color = p_color
     where id = v_id and user_id = v_uid;
    if not found then
      raise exception 'routine_not_found' using errcode = 'P0002';
    end if;
    delete from routine_exercises where routine_id = v_id and user_id = v_uid;
  end if;

  insert into routine_exercises
    (user_id, routine_id, exercise_id, exercise_order, target_sets,
     target_reps_min, target_reps_max, target_weight, rest_seconds, target_duration_seconds, notes)
  select v_uid, v_id, i.exercise_id, (t.ord - 1)::int, coalesce(i.target_sets, 3),
         i.target_reps_min, i.target_reps_max, i.target_weight, i.rest_seconds,
         i.target_duration_seconds, nullif(trim(coalesce(i.notes,'')), '')
    from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) with ordinality as t(elem, ord)
   cross join lateral jsonb_to_record(t.elem)
         as i(exercise_id uuid, target_sets int, target_reps_min int, target_reps_max int,
              target_weight numeric, rest_seconds int, target_duration_seconds int, notes text);

  return v_id;
end $$;

create or replace function public.duplicate_routine(p_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_new uuid;
  v_src routines%rowtype;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  select * into v_src from routines where id = p_id and user_id = v_uid;
  if not found then
    raise exception 'routine_not_found' using errcode = 'P0002';
  end if;

  insert into routines (user_id, name, description, color)
  values (v_uid, v_src.name || ' (còpia)', v_src.description, v_src.color)
  returning id into v_new;

  insert into routine_exercises
    (user_id, routine_id, exercise_id, exercise_order, target_sets, target_reps_min,
     target_reps_max, target_weight, rest_seconds, target_duration_seconds, notes)
  select v_uid, v_new, exercise_id, exercise_order, target_sets, target_reps_min,
         target_reps_max, target_weight, rest_seconds, target_duration_seconds, notes
    from routine_exercises where routine_id = p_id and user_id = v_uid;

  return v_new;
end $$;

revoke all on function public.save_routine(uuid, text, text, text, jsonb) from public, anon;
revoke all on function public.duplicate_routine(uuid) from public, anon;
grant execute on function public.save_routine(uuid, text, text, text, jsonb) to authenticated;
grant execute on function public.duplicate_routine(uuid) to authenticated;
