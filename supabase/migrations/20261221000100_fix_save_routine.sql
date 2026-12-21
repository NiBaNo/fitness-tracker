-- Correcció de save_routine: WITH ORDINALITY no admet llista de columnes amb jsonb_to_recordset.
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
