-- Catàleg 2026-12: revisió i ampliació. Additiva i reversible: no s'esborra res, els identificadors es
-- conserven (l'historial no es toca) i no es canvia el tipus ni la classificació d'exercicis ja existents.

-- 1. Noms coherents (els ids i totes les relacions es mantenen).
update public.exercises set name = 'Prensa de piernas', category = 'Piernas', equipment = 'Máquina' where name = 'Press Cames';
update public.exercises set name = 'Press de pecho en máquina', category = 'Pecho', equipment = 'Máquina' where name = 'Push de Pecho Máquina';
update public.exercises set name = 'Fondos en silla', category = 'Tríceps', equipment = 'Peso corporal' where name = 'Tríceps Cadira';
update public.exercises set name = 'Extensión de tríceps en polea', category = 'Tríceps', equipment = 'Polea' where name = 'Tríceps Politja';
update public.exercises set name = 'Dead hang', category = 'Espalda', equipment = 'Barra de dominadas' where name = 'Dead Hang';
update public.exercises set name = 'Frog stand', category = 'Hombros', equipment = 'Peso corporal' where name = 'Frog Stand';
update public.exercises set name = 'Tenis' where name = 'Tennis';
update public.exercises set category = 'Antebrazos', equipment = 'Mancuernas' where name = 'Curl de muñeca';
update public.exercises set equipment = 'Máquina' where name = 'Curl femoral';
update public.exercises set category = 'Espalda', equipment = 'Polea' where name = 'Jalón al pecho';

-- 2. Material i categoria normalitzats.
update public.exercises set equipment = 'Mancuernas' where equipment = 'Mancuerna';
update public.exercises set equipment = 'Máquina' where equipment = 'Maquina';
update public.exercises set equipment = 'Peso corporal' where equipment in ('Peso corporal / Mancuernas', 'Silla');
update public.exercises set category = 'Tríceps' where name = 'Flexiones diamante' and is_system;

-- 3. Duplicat: mateix moviment que «Pájaros con mancuernas» i sense cap ús. S'arxiva, no s'esborra.
update public.exercises e set archived_at = now()
 where e.name = 'Elevaciones posteriores' and e.is_system and e.archived_at is null
   and not exists (select 1 from public.workout_sets s where s.exercise_id = e.id)
   and not exists (select 1 from public.routine_exercises r where r.exercise_id = e.id);

-- 4. Exercicis nous (del sistema). No s'insereix si ja n'hi ha un amb el mateix nom.
insert into public.exercises (name, tracking_type, muscle_group, muscles_secondary, equipment, category, primary_muscle, is_system, user_id)
select v.name, v.tracking_type, v.muscle_group, v.sec::text[], v.equipment, v.category, v.pm, true, null
  from (values
('Press de banca con barra','external','chest','{triceps,shoulders}','Barra','Pecho','Pecho'),
('Press de pecho con mancuernas','external','chest','{triceps,shoulders}','Mancuernas','Pecho','Pecho'),
('Press de pecho en máquina','external','chest','{triceps,shoulders}','Máquina','Pecho','Pecho'),
('Press inclinado con mancuernas','external','chest','{shoulders,triceps}','Mancuernas','Pecho','Pecho'),
('Press inclinado con barra','external','chest','{shoulders,triceps}','Barra','Pecho','Pecho'),
('Press declinado con barra','external','chest','{triceps}','Barra','Pecho','Pecho'),
('Press de pecho en multipower','external','chest','{triceps,shoulders}','Máquina','Pecho','Pecho'),
('Flexiones','bodyweight','chest','{triceps,shoulders}','Peso corporal','Pecho','Pecho'),
('Flexiones inclinadas','bodyweight','chest','{triceps}','Peso corporal','Pecho','Pecho'),
('Flexiones declinadas','bodyweight','chest','{shoulders,triceps}','Peso corporal','Pecho','Pecho'),
('Flexiones abiertas','bodyweight','chest','{shoulders}','Peso corporal','Pecho','Pecho'),
('Flexiones con pausa','bodyweight','chest','{triceps,shoulders}','Peso corporal','Pecho','Pecho'),
('Fondos en paralelas','bodyweight','chest','{triceps,shoulders}','Peso corporal','Pecho','Pecho'),
('Aperturas con mancuernas','external','chest','{shoulders}','Mancuernas','Pecho','Pecho'),
('Aperturas inclinadas con mancuernas','external','chest','{shoulders}','Mancuernas','Pecho','Pecho'),
('Contractora de pecho','external','chest','{shoulders}','Máquina','Pecho','Pecho'),
('Cruce de poleas','external','chest','{shoulders}','Polea','Pecho','Pecho'),
('Press de pecho con banda','external','chest','{triceps}','Banda elástica','Pecho','Pecho'),
('Dominadas pronas','bodyweight','back','{biceps}','Barra de dominadas','Espalda','Espalda'),
('Dominadas supinas','bodyweight','back','{biceps}','Barra de dominadas','Espalda','Espalda'),
('Dominadas agarre neutro','bodyweight','back','{biceps}','Barra de dominadas','Espalda','Espalda'),
('Dominadas lastradas','bodyweight_added','back','{biceps}','Barra de dominadas','Espalda','Espalda'),
('Dominadas asistidas en máquina','assisted','back','{biceps}','Máquina','Espalda','Espalda'),
('Dominadas negativas','bodyweight','back','{biceps}','Barra de dominadas','Espalda','Espalda'),
('Dominadas isométricas','timed','back','{biceps}','Barra de dominadas','Espalda','Espalda'),
('Dead hang','timed','back','{forearms}','Barra de dominadas','Espalda','Espalda'),
('Jalón al pecho','external','back','{biceps}','Polea','Espalda','Espalda'),
('Jalón agarre cerrado','external','back','{biceps}','Polea','Espalda','Espalda'),
('Remo con barra','external','back','{biceps,shoulders}','Barra','Espalda','Espalda'),
('Remo con mancuerna','external','back','{biceps}','Mancuernas','Espalda','Espalda'),
('Remo con dos mancuernas','external','back','{biceps}','Mancuernas','Espalda','Espalda'),
('Remo sentado en polea','external','back','{biceps}','Polea','Espalda','Espalda'),
('Remo en máquina','external','back','{biceps}','Máquina','Espalda','Espalda'),
('Remo en barra T','external','back','{biceps}','Barra','Espalda','Espalda'),
('Remo invertido','bodyweight','back','{biceps}','Peso corporal','Espalda','Espalda'),
('Remo con banda','external','back','{biceps}','Banda elástica','Espalda','Espalda'),
('Pullover con mancuerna','external','back','{chest}','Mancuernas','Espalda','Espalda'),
('Pullover en polea alta','external','back','{}','Polea','Espalda','Espalda'),
('Hiperextensiones','bodyweight','back','{glutes,hamstrings}','Peso corporal','Espalda','Espalda'),
('Encogimientos con mancuernas','external','back','{forearms}','Mancuernas','Espalda','Espalda'),
('Encogimientos con barra','external','back','{forearms}','Barra','Espalda','Espalda'),
('Press militar con mancuernas','external','shoulders','{triceps}','Mancuernas','Hombros','Hombros'),
('Press militar con barra','external','shoulders','{triceps}','Barra','Hombros','Hombros'),
('Press de hombros en máquina','external','shoulders','{triceps}','Máquina','Hombros','Hombros'),
('Press Arnold','external','shoulders','{triceps}','Mancuernas','Hombros','Hombros'),
('Flexiones pica','bodyweight','shoulders','{triceps}','Peso corporal','Hombros','Hombros'),
('Elevaciones laterales','external','shoulders','{}','Mancuernas','Hombros','Hombros'),
('Elevaciones laterales en polea','external','shoulders','{}','Polea','Hombros','Hombros'),
('Elevaciones laterales con banda','external','shoulders','{}','Banda elástica','Hombros','Hombros'),
('Elevaciones frontales','external','shoulders','{}','Mancuernas','Hombros','Hombros'),
('Pájaros con mancuernas','external','shoulders','{back}','Mancuernas','Hombros','Hombros'),
('Pájaros en máquina','external','shoulders','{back}','Máquina','Hombros','Hombros'),
('Face pull','external','shoulders','{back}','Polea','Hombros','Hombros'),
('Remo al mentón','external','shoulders','{back,biceps}','Barra','Hombros','Hombros'),
('Frog stand','timed','shoulders','{abs,forearms}','Peso corporal','Hombros','Hombros'),
('Curl de bíceps con mancuernas','external','biceps','{}','Mancuernas','Bíceps','Bíceps'),
('Curl con barra','external','biceps','{forearms}','Barra','Bíceps','Bíceps'),
('Curl con barra Z','external','biceps','{forearms}','Barra','Bíceps','Bíceps'),
('Curl martillo','external','biceps','{forearms}','Mancuernas','Bíceps','Bíceps'),
('Curl inclinado con mancuernas','external','biceps','{}','Mancuernas','Bíceps','Bíceps'),
('Curl concentrado','external','biceps','{}','Mancuernas','Bíceps','Bíceps'),
('Curl en banco Scott','external','biceps','{}','Barra','Bíceps','Bíceps'),
('Curl en polea baja','external','biceps','{}','Polea','Bíceps','Bíceps'),
('Curl con banda','external','biceps','{}','Banda elástica','Bíceps','Bíceps'),
('Curl Zottman','external','biceps','{forearms}','Mancuernas','Bíceps','Bíceps'),
('Extensión de tríceps en polea','external','triceps','{}','Polea','Tríceps','Tríceps'),
('Extensión de tríceps con cuerda','external','triceps','{}','Polea','Tríceps','Tríceps'),
('Extensión de tríceps sobre la cabeza','external','triceps','{}','Mancuernas','Tríceps','Tríceps'),
('Press francés con mancuernas','external','triceps','{}','Mancuernas','Tríceps','Tríceps'),
('Press francés con barra','external','triceps','{}','Barra','Tríceps','Tríceps'),
('Press cerrado con barra','external','triceps','{chest,shoulders}','Barra','Tríceps','Tríceps'),
('Patada de tríceps','external','triceps','{}','Mancuernas','Tríceps','Tríceps'),
('Extensión de tríceps con banda','external','triceps','{}','Banda elástica','Tríceps','Tríceps'),
('Flexiones diamante','bodyweight','triceps','{chest}','Peso corporal','Tríceps','Tríceps'),
('Fondos en silla','bodyweight','triceps','{chest,shoulders}','Peso corporal','Tríceps','Tríceps'),
('Fondos entre superficies','bodyweight','triceps','{chest,shoulders}','Peso corporal','Tríceps','Tríceps'),
('Fondos en máquina','external','triceps','{chest}','Máquina','Tríceps','Tríceps'),
('Curl de muñeca','external','forearms','{}','Mancuernas','Antebrazos','Antebrazos'),
('Curl de muñeca inverso','external','forearms','{}','Mancuernas','Antebrazos','Antebrazos'),
('Curl inverso con barra','external','forearms','{biceps}','Barra','Antebrazos','Antebrazos'),
('Paseo del granjero','timed','forearms','{back,abs}','Mancuernas','Antebrazos','Antebrazos'),
('Sentadilla con barra','external','quads','{glutes,hamstrings}','Barra','Piernas','Cuádriceps'),
('Sentadilla frontal con barra','external','quads','{glutes}','Barra','Piernas','Cuádriceps'),
('Sentadilla con mancuerna','external','quads','{glutes}','Mancuernas','Piernas','Cuádriceps'),
('Goblet squat','external','quads','{glutes}','Mancuernas','Piernas','Cuádriceps'),
('Sentadilla con peso corporal','bodyweight','quads','{glutes}','Peso corporal','Piernas','Cuádriceps'),
('Sentadilla en multipower','external','quads','{glutes}','Máquina','Piernas','Cuádriceps'),
('Sentadilla hack','external','quads','{glutes}','Máquina','Piernas','Cuádriceps'),
('Prensa de piernas','external','quads','{glutes}','Máquina','Piernas','Cuádriceps'),
('Sentadilla búlgara','external','quads','{glutes}','Mancuernas','Piernas','Cuádriceps'),
('Zancadas','bodyweight_added','quads','{glutes}','Peso corporal','Piernas','Cuádriceps'),
('Zancadas caminando','bodyweight_added','quads','{glutes}','Mancuernas','Piernas','Cuádriceps'),
('Subidas al banco','bodyweight_added','quads','{glutes}','Mancuernas','Piernas','Cuádriceps'),
('Extensión de cuádriceps','external','quads','{}','Máquina','Piernas','Cuádriceps'),
('Sentadilla isométrica en pared','timed','quads','{glutes}','Peso corporal','Piernas','Cuádriceps'),
('Peso muerto con barra','external','hamstrings','{glutes,back}','Barra','Piernas','Isquiotibiales'),
('Peso muerto rumano con barra','external','hamstrings','{glutes,back}','Barra','Piernas','Isquiotibiales'),
('Peso muerto rumano con mancuernas','external','hamstrings','{glutes}','Mancuernas','Piernas','Isquiotibiales'),
('Peso muerto a una pierna','external','hamstrings','{glutes}','Mancuernas','Piernas','Isquiotibiales'),
('Curl femoral','external','hamstrings','{}','Máquina','Piernas','Isquiotibiales'),
('Curl femoral sentado','external','hamstrings','{}','Máquina','Piernas','Isquiotibiales'),
('Curl nórdico','bodyweight','hamstrings','{}','Peso corporal','Piernas','Isquiotibiales'),
('Buenos días con barra','external','hamstrings','{glutes,back}','Barra','Piernas','Isquiotibiales'),
('Hip thrust','external','glutes','{hamstrings}','Mancuernas','Piernas','Glúteos'),
('Hip thrust con barra','external','glutes','{hamstrings}','Barra','Piernas','Glúteos'),
('Puente de glúteos','bodyweight','glutes','{hamstrings}','Peso corporal','Piernas','Glúteos'),
('Zancadas hacia atrás','bodyweight_added','glutes','{quads}','Peso corporal','Piernas','Glúteos'),
('Zancadas laterales','bodyweight_added','glutes','{quads}','Peso corporal','Piernas','Glúteos'),
('Patada de glúteo en polea','external','glutes','{hamstrings}','Polea','Piernas','Glúteos'),
('Abducción de cadera en máquina','external','glutes','{}','Máquina','Piernas','Glúteos'),
('Abducción de cadera con banda','bodyweight','glutes','{}','Banda elástica','Piernas','Glúteos'),
('Swing con kettlebell','external','glutes','{hamstrings,back}','Kettlebell','Piernas','Glúteos'),
('Peso muerto sumo','external','glutes','{hamstrings,quads,back}','Barra','Piernas','Glúteos'),
('Elevación de gemelos','bodyweight_added','calves','{}','Peso corporal','Piernas','Gemelos'),
('Elevación de gemelos en máquina','external','calves','{}','Máquina','Piernas','Gemelos'),
('Elevación de gemelos sentado','external','calves','{}','Máquina','Piernas','Gemelos'),
('Elevación de gemelos a una pierna','bodyweight_added','calves','{}','Mancuernas','Piernas','Gemelos'),
('Crunch abdominal','bodyweight','abs','{}','Peso corporal','Core','Abdomen'),
('Crunch inverso','bodyweight','abs','{}','Peso corporal','Core','Abdomen'),
('Crunch en polea','external','abs','{}','Polea','Core','Abdomen'),
('Elevaciones de piernas','bodyweight','abs','{}','Peso corporal','Core','Abdomen'),
('Elevaciones de piernas colgado','bodyweight','abs','{forearms}','Barra de dominadas','Core','Abdomen'),
('Plancha','timed','abs','{shoulders}','Peso corporal','Core','Abdomen'),
('Plancha lateral','timed','abs','{shoulders}','Peso corporal','Core','Abdomen'),
('Dead bug','bodyweight','abs','{}','Peso corporal','Core','Abdomen'),
('Bird dog','bodyweight','abs','{glutes}','Peso corporal','Core','Abdomen'),
('Mountain climbers','bodyweight','abs','{shoulders}','Peso corporal','Core','Abdomen'),
('Russian twist','bodyweight','abs','{}','Peso corporal','Core','Abdomen'),
('Press Pallof','external','abs','{shoulders}','Polea','Core','Abdomen'),
('Rueda abdominal','bodyweight','abs','{back,shoulders}','Peso corporal','Core','Abdomen')
  ) as v(name, tracking_type, muscle_group, sec, equipment, category, pm)
 where not exists (select 1 from public.exercises e where lower(e.name) = lower(v.name));
