-- Desfà el catàleg 2026-12 a partir de la còpia backup_20261222.exercises.
update public.exercises e set name = b.name, category = b.category, equipment = b.equipment, archived_at = b.archived_at
  from backup_20261222.exercises b where b.id = e.id;
-- Només s'esborren els exercicis afegits que no s'han fet servir enlloc.
delete from public.exercises e where e.is_system and not exists (select 1 from backup_20261222.exercises b where b.id = e.id)
  and not exists (select 1 from public.workout_sets s where s.exercise_id = e.id)
  and not exists (select 1 from public.routine_exercises r where r.exercise_id = e.id);
