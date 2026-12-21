-- Rollback de 20261221000000_ft2_schema.sql
-- ATENCIÓ: eliminar les columnes noves en destrueix el contingut (p. ex. sèries registrades amb la 2.0).
-- Fes un backup abans d'executar-lo si ja s'han creat dades amb l'app 2.0.
-- Les dades originals (weight, reps, dates...) no es toquen mai.

drop function if exists public.duplicate_routine(uuid);
drop function if exists public.save_routine(uuid, text, text, text, jsonb);

-- Polítiques RLS: tornar a la versió original (només user_id = auth.uid())
drop policy if exists "Users can create their own routine exercises" on public.routine_exercises;
drop policy if exists "Users can update their own routine exercises" on public.routine_exercises;
create policy "Users can create their own routine exercises" on public.routine_exercises for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users can update their own routine exercises" on public.routine_exercises for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Users can create their own workout sets" on public.workout_sets;
drop policy if exists "Users can update their own workout sets" on public.workout_sets;
create policy "Users can create their own workout sets" on public.workout_sets for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users can update their own workout sets" on public.workout_sets for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Users can create their own workout sessions" on public.workout_sessions;
drop policy if exists "Users can update their own workout sessions" on public.workout_sessions;
create policy "Users can create their own workout sessions" on public.workout_sessions for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users can update their own workout sessions" on public.workout_sessions for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Users can create their own scheduled workouts" on public.scheduled_workouts;
drop policy if exists "Users can update their own scheduled workouts" on public.scheduled_workouts;
create policy "Users can create their own scheduled workouts" on public.scheduled_workouts for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users can update their own scheduled workouts" on public.scheduled_workouts for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Users can create their own workout recurrences" on public.workout_recurrences;
drop policy if exists "Users can update their own workout recurrences" on public.workout_recurrences;
create policy "Users can create their own workout recurrences" on public.workout_recurrences for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users can update their own workout recurrences" on public.workout_recurrences for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Triggers i funcions de protecció
drop trigger if exists scheduled_workouts_guard_delete on public.scheduled_workouts;
drop trigger if exists routines_guard_delete on public.routines;
drop trigger if exists workout_sessions_snapshot_routine_name on public.workout_sessions;
drop function if exists public.guard_completed_schedule_delete();
drop function if exists public.guard_routine_delete();
drop function if exists public.snapshot_routine_name();

-- Calendari: FK original (cascada) i índex d'un entrenament per dia.
-- Fallarà si ja hi ha dos entrenaments el mateix dia: en aquest cas cal resoldre-ho manualment.
drop index if exists public.scheduled_workouts_recurrence_day_unique;
alter table public.scheduled_workouts
  drop constraint scheduled_workouts_recurrence_id_fkey,
  add constraint scheduled_workouts_recurrence_id_fkey
    foreign key (recurrence_id) references public.workout_recurrences(id) on delete cascade;
create unique index scheduled_workouts_user_date_unique on public.scheduled_workouts (user_id, workout_date);
alter table public.scheduled_workouts drop column if exists start_time;

alter table public.profiles drop column if exists default_rest_seconds;
alter table public.routine_exercises drop column if exists target_duration_seconds;
alter table public.routines drop column if exists archived_at;

alter table public.workout_sessions drop column if exists duration_seconds, drop column if exists routine_name_snapshot;

drop index if exists public.idx_workout_sets_user_exercise;
alter table public.workout_sets
  drop constraint if exists workout_sets_nonneg_check,
  drop constraint if exists workout_sets_tracking_snapshot_check,
  drop constraint if exists workout_sets_set_kind_check,
  drop column if exists rest_seconds, drop column if exists tracking_type_snapshot,
  drop column if exists assistance_kg, drop column if exists added_weight_kg, drop column if exists set_kind;

drop index if exists public.exercises_user_name_unique;
alter table public.exercises
  drop constraint if exists exercises_muscles_secondary_check,
  drop constraint if exists exercises_muscle_group_check,
  drop constraint if exists exercises_tracking_type_check,
  drop column if exists archived_at, drop column if exists muscles_secondary,
  drop column if exists muscle_group, drop column if exists tracking_type;
