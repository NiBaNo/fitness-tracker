/* global supabase */
const { createClient } = window.supabase;
const cfg = window.FITNESS_CONFIG;
const db = createClient(cfg.supabaseUrl, cfg.supabaseKey);


const LANG = {
  ca: {
    "PERSONAL PERFORMANCE":"RENDIMENT PERSONAL",
    "Train with intent.":"Entrena amb intenció.",
    "Tu entrenamiento, tus marcas y tu progreso. Todo en un solo sitio.":"El teu entrenament, les teves marques i el teu progrés. Tot en un sol lloc.",
    "Email":"Correu electrònic","Contraseña":"Contrasenya","Iniciar sesión":"Iniciar sessió",
    "FITNESS TRACKER PRIVADO · v1.0":"FITNESS TRACKER PRIVAT · v1.0",
    "Inicio":"Inici","Inteligencia":"Intel·ligència","Calendario":"Calendari","Rutinas":"Rutines","Progreso":"Progrés","Mi perfil":"El meu perfil",
    "Cerrar sesión":"Tancar sessió","OVERVIEW":"RESUM","ANÁLISIS":"ANÀLISI","PLANNING":"PLANIFICACIÓ","PROGRAMMING":"PROGRAMACIÓ",
    "ACCOUNT":"COMPTE","HOY":"AVUI","ENTRENAMIENTO":"ENTRENAMENT","Día de descanso":"Dia de descans",
    "No hay ningún entrenamiento programado para hoy. Puedes añadir uno desde el calendario.":"No hi ha cap entrenament programat per avui. Pots afegir-ne un des del calendari.",
    "Tu sesión está lista. Registra cada serie y sigue tu progresión.":"La teva sessió està preparada. Registra cada sèrie i segueix la teva progressió.",
    "Empezar entrenamiento":"Començar entrenament","Ver calendario":"Veure calendari","Ver sesión":"Veure sessió",
    "Completado":"Completat","Programado":"Programat","PESO ACTUAL":"PES ACTUAL",
    "Registrar peso":"Registrar pes","Añade tu primera medición":"Afegeix la teva primera mesura",
    "Registrado el":"Registrat el","Esta semana":"Aquesta setmana","entrenamientos completados":"entrenaments completats",
    "Actividad reciente":"Activitat recent","sesiones":"sessions","Progreso de peso":"Progrés del pes",
    "Últimos registros":"Últims registres","Aún no hay entrenamientos":"Encara no hi ha entrenaments",
    "Completa tu primera sesión y aparecerá aquí.":"Completa la teva primera sessió i apareixerà aquí.",
    "Sin datos todavía":"Encara no hi ha dades","Registra tu peso para empezar a ver la tendencia.":"Registra el teu pes per començar a veure la tendència.",
    "PLANIFICACIÓN":"PLANIFICACIÓ","Planifica tu semana":"Planifica la teva setmana",
    "Asigna una rutina a un día del calendario. Desde aquí también puedes iniciar una sesión.":"Assigna una rutina a un dia del calendari. Des d'aquí també pots iniciar una sessió.",
    "Programar entrenamiento":"Programar entrenament","ACCIONES":"ACCIONS","Hoy":"Avui",
    "Día libre":"Dia lliure","No hay ningún entrenamiento programado para este día.":"No hi ha cap entrenament programat per a aquest dia.",
    "Eliminar programación":"Eliminar programació","PROGRAMACIÓN":"PROGRAMACIÓ",
    "Crea sesiones adaptadas a tu material y objetivos.":"Crea sessions adaptades al teu material i als teus objectius.",
    "Nueva rutina":"Nova rutina","Empieza creando tu primera rutina":"Comença creant la teva primera rutina",
    "Después podrás asignarla al calendario y registrar tus sesiones.":"Després podràs assignar-la al calendari i registrar les teves sessions.",
    "Editar":"Editar","Programar":"Programar","Nombre":"Nom","Descripción":"Descripció",
    "Ejercicios":"Exercicis","Añadir":"Afegir","Añadir ejercicio":"Afegir exercici","Buscar ejercicio...":"Cerca exercici...",
    "Crear ejercicio personalizado":"Crear exercici personalitzat","Guardar":"Desar","Cancelar":"Cancel·lar",
    "SERIES":"SÈRIES","REPS":"REPS","PESO":"PES",
    "Puedes dejar el peso vacío y registrarlo durante cada sesión. El objetivo de repeticiones acepta rangos, por ejemplo 8–12.":"Pots deixar el pes buit i registrar-lo durant cada sessió. L'objectiu de repeticions accepta rangs, per exemple 8–12.",
    "CAMBIO TOTAL":"CANVI TOTAL","Peso corporal":"Pes corporal","Historial":"Historial","registros":"registres",
    "Aún no hay mediciones.":"Encara no hi ha mesures.","Tu gráfico aparecerá aquí":"El teu gràfic apareixerà aquí",
    "Datos personales":"Dades personals","Altura (cm)":"Alçada (cm)","Cuenta":"Compte",
    "Ejercicios disponibles":"Exercicis disponibles","Guardar cambios":"Desar canvis","Tu cuenta":"El teu compte",
    "Sin descripción":"Sense descripció","Categoría":"Categoria","Músculo principal":"Múscul principal",
    "Material":"Material","Opcional":"Opcional","Fecha":"Data","Notas":"Notes","Objetivo":"Objectiu",
    "descanso":"descans","Añadir serie":"Afegir sèrie","Guardar entrenamiento":"Desar entrenament",
    "Entrenamiento guardado":"Entrenament desat","Rutina guardada":"Rutina desada","Ejercicio creado":"Exercici creat",
    "Entrenamiento programado":"Entrenament programat","Programación eliminada":"Programació eliminada",
    "Perfil actualizado":"Perfil actualitzat","Crea primero una rutina.":"Crea primer una rutina.",
    "Añade ejercicios a esta rutina antes de entrenar.":"Afegeix exercicis a aquesta rutina abans d'entrenar.",
    "Introduce un peso válido.":"Introdueix un pes vàlid.","Pon un nombre a la rutina.":"Posa un nom a la rutina.",
    "Eliminar esta rutina? Se eliminará también su planificación, pero no tus sesiones históricas.":"Eliminar aquesta rutina? També se n'eliminarà la planificació, però no les teves sessions històriques.",
    "Idioma":"Idioma","Català":"Català","Castellano":"Castellà",
    "Entrenamientos":"Entrenaments","Entrenamiento":"Entrenament","PRIVATE FITNESS TRACKER · v1.0":"FITNESS TRACKER PRIVAT · v1.0",
    "Datos personales":"Dades personals","Guardar cambios":"Desar canvis",
    "ÚLTIMOS REGISTROS":"ÚLTIMS REGISTRES","Nutrición":"Nutrició",
    "today":"avui",
    "restDay":"Dia de descans",
    "trainingReady":"La teva sessió està preparada. Registra cada sèrie i segueix la teva progressió.",
    "noTraining":"No hi ha cap entrenament programat per avui. Pots afegir-ne un des del calendari.",
    "completed":"Completat",
    "scheduled":"Programat",
    "training":"Entrenament",
    "start":"Començar",
    "viewCalendar":"Veure calendari",
    "viewSession":"Veure sessió",
    "weightNow":"PES ACTUAL",
    "registered":"Registrat el",
    "addFirstMeasurement":"Afegeix la teva primera mesura",
    "registerWeight":"Registrar pes",
    "thisWeek":"Aquesta setmana",
    "sessions":"sessions",
    "completedTrainings":"entrenaments completats",
    "recentActivity":"Activitat recent",
    "weightProgress":"Progrés del pes",
    "latestRecords":"Últims registres",
    "PROGRESS":"PROGRÉS"
  },
  es: {
    "today":"hoy",
    "restDay":"Día de descanso",
    "trainingReady":"Tu sesión está preparada. Registra cada serie y sigue tu progresión.",
    "noTraining":"No hay ningún entrenamiento programado para hoy. Puedes añadir uno desde el calendario.",
    "completed":"Completado",
    "scheduled":"Programado",
    "training":"Entrenamiento",
    "start":"Empezar",
    "viewCalendar":"Ver calendario",
    "viewSession":"Ver sesión",
    "weightNow":"PESO ACTUAL",
    "registered":"Registrado el",
    "addFirstMeasurement":"Añade tu primera medición",
    "registerWeight":"Registrar peso",
    "thisWeek":"Esta semana",
    "sessions":"sesiones",
    "completedTrainings":"entrenamientos completados",
    "recentActivity":"Actividad reciente",
    "weightProgress":"Progreso de peso",
    "latestRecords":"Últimos registros",
    "PROGRESS":"PROGRESO","Nutrició":"Nutrición",
    "OVERVIEW":"RESUMEN","PLANNING":"PLANIFICACIÓN","PROGRAMMING":"PROGRAMACIÓN","ACCOUNT":"CUENTA"
  }
};

let currentLang = localStorage.getItem("fitness-language") || "ca";
function tr(value){
  return currentLang === "ca" ? (LANG.ca[value] || value) : value;
}
const t = tr;
const locale = () => currentLang === "ca" ? "ca-ES" : "es-ES";
// Les claus més llargues primer: si no, "Guardar" es canvia dins de "Guardar cambios" i queda "Desar cambios".
const _keyCache=new WeakMap();
function phraseKeys(dict){
  if(!_keyCache.has(dict)) _keyCache.set(dict,Object.keys(dict).filter(k=>dict[k]!==k).sort((a,b)=>b.length-a.length)
    .map(k=>[k,new RegExp("(?<![\\p{L}·])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\p{L}·])","gu")]));
  return _keyCache.get(dict);
}
function translateTree(root=document){
  const dict = LANG[currentLang] || {};
  const walker=document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes=[];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node=>{
    const raw=node.nodeValue, trimmed=raw.trim();
    if(!trimmed) return;
    // Text sencer d'un node: traducció directa. Dins d'una frase només se substitueixen paraules completes,
    // per no deformar paraules catalanes ("PROGRESSIÓ" no conté la clau "PROGRESS").
    let text=Object.prototype.hasOwnProperty.call(dict,trimmed) ? raw.replace(trimmed,()=>dict[trimmed]) : raw;
    if(text===raw) phraseKeys(dict).forEach(([k,re])=>{ if(text.includes(k)) text=text.replace(re,()=>dict[k]); });
    if(text!==raw) node.nodeValue=text;
  });
  root.querySelectorAll?.("input[placeholder]").forEach(el=>{
    const translated=tr(el.placeholder);
    if(translated!==el.placeholder) el.placeholder=translated;
  });
}
function setLanguage(lang){
  currentLang=lang==="es"?"es":"ca";
  localStorage.setItem("fitness-language",currentLang);
  document.documentElement.lang=currentLang==="ca"?"ca":"es";
  renderAll();
  if(state.currentView==="calendar") renderCalendar();
  if(state.currentView==="routines") renderRoutines();
  if(state.currentView==="progress") renderProgress();
  if(state.currentView==="profile") renderProfile();
  setTimeout(()=>translateTree(document),0);
}
const languageObserver = new MutationObserver(()=>{
  if(languageObserver._busy) return;
  languageObserver._busy=true;
  translateTree(document);
  languageObserver._busy=false;
});
document.addEventListener("DOMContentLoaded",()=>{
  document.documentElement.lang=currentLang==="ca"?"ca":"es";
  languageObserver.observe(document.body,{childList:true,subtree:true});
  setTimeout(()=>translateTree(document),50);
});

const state = {
  user: null,
  profile: null,
  currentView: "dashboard",
  calendarDate: new Date(),
  routines: [],
  exercises: [],
  scheduled: [],
  measurements: [],
  sessions: [],
  workoutSets: [],
  recurrences: [],
  activeRoutine: null,
  progressExerciseId: null
};

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
const esc = (v="") => String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const fmtDate = d => new Intl.DateTimeFormat(currentLang==="ca"?"ca-ES":"es-ES",{day:"numeric",month:"long",year:"numeric"}).format(d);
const iso = d => new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const todayISO = () => iso(new Date());
const monthName = d => new Intl.DateTimeFormat(currentLang==="ca"?"ca-ES":"es-ES",{month:"long",year:"numeric"}).format(d).replace(/^./,c=>c.toUpperCase());
const show = el => el.classList.remove("hidden");
const hide = el => el.classList.add("hidden");

function toast(message, type="success"){
  const region = $("#toast-region");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  region.appendChild(el);
  setTimeout(()=>el.remove(),3200);
}

function modal(title, body, footer=""){
  const isTrainingModal = body.includes('class="training-fullscreen"');
  $("#modal-root").innerHTML = `
    <div class="modal-backdrop ${isTrainingModal?"training-backdrop":""}" id="modal-backdrop">
      <div class="modal ${isTrainingModal?"training-modal":""}" role="dialog" aria-modal="true">
        <div class="modal-header"><h3>${title}</h3><button class="modal-close" id="modal-close">×</button></div>
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ""}
      </div>
    </div>`;
  $("#modal-close")?.addEventListener("click", closeModal);
  $("#modal-backdrop").addEventListener("click", e=>{if(e.target.id==="modal-backdrop") closeModal()});
}
function closeModal(){ $("#modal-root").innerHTML=""; }

async function init(){
  if(cfg.supabaseKey.includes("PASTE_")){
    $("#login-error").textContent = "Configura primero tu Publishable Key en config.js.";
    return;
  }
  const {data:{session}} = await db.auth.getSession();
  if(session) await enterApp(session.user);
  else showAuth();

  db.auth.onAuthStateChange(async (_event, session)=>{
    // Supabase repeteix l'esdeveniment cada vegada que es torna a l'app (i en renovar el token):
    // si l'usuari ja és dins, no es torna a carregar res ni es pregunta per reprendre.
    if(session && state.user?.id===session.user.id){ state.user=session.user; return; }
    if(session) await enterApp(session.user);
    else showAuth();
  });

  bindStaticEvents();
}

function showAuth(){
  state.user=null;
  hide($("#app-view")); show($("#auth-view"));
}
async function enterApp(user){
  state.user=user;
  hide($("#auth-view")); show($("#app-view"));
  await loadBaseData();
  renderAll();
  await resumeActiveWorkout();
}

function bindStaticEvents(){
  $("#login-form").addEventListener("submit", async e=>{
    e.preventDefault();
    const email=$("#login-email").value.trim(), password=$("#login-password").value;
    $("#login-error").textContent="";
    const {error}=await db.auth.signInWithPassword({email,password});
    if(error) $("#login-error").textContent=error.message;
  });
  $("#logout-btn").onclick=async()=>{await db.auth.signOut()};
  $("#logout-btn-m").onclick=async()=>{await db.auth.signOut()};
  $("#mobile-menu").onclick=()=>$(".sidebar").classList.toggle("open");
  $$(".nav-item,.profile-shortcut").forEach(btn=>btn.addEventListener("click",()=>{
    switchView(btn.dataset.view);
    $(".sidebar").classList.remove("open");
  }));
  $("#quick-workout-btn").onclick=()=>openQuickWorkout();
}

function switchView(view){
  state.currentView=view;
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  $$(".page-view").forEach(v=>v.classList.remove("active-view"));
  $(`#view-${view}`).classList.add("active-view");
  const meta={
    dashboard:["OVERVIEW","Inicio"],calendar:["PLANNING","Calendario"],
    routines:["PROGRAMMING","Rutinas"],progress:["PROGRESS","Progreso"],
    profile:["ACCOUNT","Mi perfil"],intelligence:["ANÁLISIS","Inteligencia"]
  }[view];
  $("#page-eyebrow").textContent=t(meta[0]);$("#page-title").textContent=t(meta[1]);
  if(view==="calendar") renderCalendar();
  if(view==="routines") renderRoutines();
  if(view==="progress") renderProgress();
  if(view==="profile") renderProfile();
  if(view==="intelligence") window.renderIntelligence?.();
}

// PostgREST limita cada resposta a 1.000 files: es pagina perquè les estadístiques no perdin sèries.
async function fetchAllSets(uid){
  const PAGE=1000, rows=[];
  for(let from=0;;from+=PAGE){
    const {data,error}=await db.from("workout_sets").select("*").eq("user_id",uid).order("created_at").order("id").range(from,from+PAGE-1);
    if(error) return {data:rows.length?rows:null,error};
    rows.push(...data);
    if(data.length<PAGE) return {data:rows,error:null};
  }
}
async function loadBaseData(){
  const uid=state.user.id;
  const [p,r,e,s,m,w,w2,ws] = await Promise.all([
    db.from("profiles").select("*").eq("id",uid).maybeSingle(),
    db.from("routines").select("*").eq("user_id",uid).order("created_at"),
    db.from("exercises").select("*").or(`is_system.eq.true,user_id.eq.${uid}`).order("name"),
    db.from("scheduled_workouts").select("*, routines(name,color)").eq("user_id",uid).order("workout_date"),
    db.from("body_measurements").select("*").eq("user_id",uid).order("measurement_date"),
    db.from("workout_sessions").select("*").eq("user_id",uid).order("workout_date"),
    db.from("workout_recurrences").select("*, routines(name,color)").eq("user_id",uid).order("start_date"),
    fetchAllSets(uid)
  ]);
  if(p.error) console.error(p.error); state.profile=p.data;
  state.routines=r.data||[]; state.exercises=e.data||[]; state.scheduled=s.data||[];
  state.measurements=m.data||[]; state.sessions=w.data||[]; state.workoutSets=ws?.data||[];
  if(ws?.error) console.warn("Workout sets unavailable:",ws.error.message);
  state.recurrences=w2?.data||[]; if(w2?.error) console.warn("Recurring schedules unavailable:",w2.error.message);
  $("#sidebar-name").textContent=state.profile?.name||"Nil";
}

function renderAll(){
  $("#today-label").textContent=fmtDate(new Date());
  renderDashboard();renderCalendar();renderRoutines();renderProgress();renderProfile();
  if(state.currentView==="intelligence") window.renderIntelligence?.();
}

function parseISODate(value){
  const [y,m,d]=value.split("-").map(Number);
  return new Date(y,m-1,d,12);
}
function isoWeekday(value){
  const d=typeof value==="string"?parseISODate(value):value;
  const day=d.getDay();
  return day===0?7:day;
}
function recurrenceMatchesDate(rec, date){
  if(!rec) return false;
  if(date < rec.start_date) return false;
  if(rec.end_date && date > rec.end_date) return false;
  const weekdays=Array.isArray(rec.weekdays)?rec.weekdays.map(Number):[];
  return weekdays.includes(isoWeekday(date));
}
function recurringScheduleForDate(date){
  const candidates=state.recurrences.filter(r=>recurrenceMatchesDate(r,date));
  if(!candidates.length) return null;
  const concrete=state.scheduled.find(s=>s.workout_date===date);
  if(concrete) return concrete.status==="cancelled" ? null : concrete;
  const rec=candidates[0];
  return {
    id:null,
    recurrence_id:rec.id,
    routine_id:rec.routine_id,
    workout_date:date,
    status:"scheduled",
    notes:rec.notes,
    routines:rec.routines,
    is_recurring:true
  };
}
function getTodaySchedule(){ return getScheduleForDate(todayISO()); }
function getScheduleForDate(date){
  const concrete=state.scheduled.find(s=>s.workout_date===date);
  if(concrete){
    if(concrete.status==="cancelled") return null;
    return concrete;
  }
  return recurringScheduleForDate(date);
}
function routineForSchedule(s){return state.routines.find(r=>r.id===s?.routine_id)}

function getDateISOOffset(days){
  const d=new Date(); d.setDate(d.getDate()+days); return iso(d);
}
function startOfWeekISO(){
  const d=new Date(); d.setDate(d.getDate()-((d.getDay()+6)%7)); return iso(d);
}
function startOfMonthISO(){
  const d=new Date(); d.setDate(1); return iso(d);
}
function sessionStats(){
  const today=todayISO(), weekStart=startOfWeekISO(), monthStart=startOfMonthISO();
  const weekSessions=state.sessions.filter(s=>s.workout_date>=weekStart && s.workout_date<=today);
  const monthSessions=state.sessions.filter(s=>s.workout_date>=monthStart && s.workout_date<=today);
  const weekSessionIds=new Set(weekSessions.map(s=>s.id));
  const monthSessionIds=new Set(monthSessions.map(s=>s.id));
  const weekSets=state.workoutSets.filter(s=>weekSessionIds.has(s.session_id));
  const monthSets=state.workoutSets.filter(s=>monthSessionIds.has(s.session_id));
  const volume=sets=>sets.reduce((sum,s)=>{
    const w=Number(s.weight), r=Number(s.reps);
    return sum+(Number.isFinite(w)&&Number.isFinite(r)?w*r:0);
  },0);
  const completedDays=new Set(state.sessions.map(s=>s.workout_date));
  let streak=0;
  const cursor=parseISODate(today);
  // Streak = completed planned workouts. Rest/unplanned days are skipped and do not break it.
  for(let guard=0;guard<730;guard++){
    const date=iso(cursor);
    const planned=getScheduleForDate(date);
    if(planned){
      if(completedDays.has(date)) streak++;
      else if(date===today) { /* today's still-open planned workout does not break the previous streak */ }
      else break;
    }
    cursor.setDate(cursor.getDate()-1);
  }
  return {weekSessions,monthSessions,weekSets,monthSets,weekVolume:volume(weekSets),monthVolume:volume(monthSets),streak};
}
function formatVolume(v){
  if(v>=1000) return `${(v/1000).toLocaleString(locale(),{maximumFractionDigits:1})}k kg`;
  return `${Math.round(v).toLocaleString(locale())} kg`;
}
function renderDashboard(){
  const today=getTodaySchedule(), routine=routineForSchedule(today);
  const completed=state.sessions.some(s=>s.workout_date===todayISO());
  const latest=state.measurements[state.measurements.length-1];
  const previous=state.measurements.length>1?state.measurements[state.measurements.length-2]:null;
  const stats=sessionStats();
  const weekTarget=new Set(state.scheduled.filter(s=>s.workout_date>=startOfWeekISO()&&s.workout_date<=todayISO()).map(s=>s.workout_date)).size
    + [...Array(7)].filter((_,i)=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7)+i);return !state.scheduled.some(s=>s.workout_date===iso(d))&&!!recurringScheduleForDate(iso(d));}).length;
  const name=(state.profile?.name||"Nil").split(" ")[0];

  const weightChange=latest&&previous?Number(latest.weight_kg)-Number(previous.weight_kg):null;
  $("#view-dashboard").innerHTML=`
    <div class="hero-grid">
      <article class="hero-card">
        <p class="eyebrow">${t("today").toUpperCase()} · ${new Intl.DateTimeFormat(locale(),{weekday:"long"}).format(new Date()).toUpperCase()}</p>
        <h3>${routine ? esc(routine.name) : t("restDay")}</h3>
        <p>${routine ? esc(routine.description||t("trainingReady")) : t("noTraining")}</p>
        ${routine?`<div class="hero-meta"><span class="tag">${completed?"✓ "+t("completed"):t("scheduled")}</span><span class="tag">${t("training")}</span></div>`:""}
        <div class="hero-actions">
          ${routine&&!completed?`<button class="primary-btn" id="start-today">${t("start")} →</button>`:`<button class="secondary-btn" id="open-calendar">${t("viewCalendar")}</button>`}
          ${completed?`<button class="ghost-btn" id="view-session">${t("viewSession")}</button>`:""}
        </div>
      </article>
      <article class="card stat-card">
        <span class="label">${t("weightNow")}</span>
        <div class="stat-value">${latest?.weight_kg!=null?`${latest.weight_kg} kg`:"—"}</div>
        <div class="stat-sub">${latest?`${t("registered")} ${new Date(latest.measurement_date+"T12:00").toLocaleDateString(locale())}`:t("addFirstMeasurement")}${weightChange!==null?` · ${weightChange>0?"+":""}${weightChange.toFixed(1)} kg`:""}</div>
        <div style="margin-top:22px"><button class="secondary-btn" id="add-weight">+ ${t("registerWeight")}</button></div>
      </article>
    </div>

    <div class="stats-grid">
      <article class="card dashboard-stat"><span>${t("thisWeek")}</span><strong>${stats.weekSessions.length}</strong><small>${t("sessions")}</small></article>
      <article class="card dashboard-stat"><span>${currentLang==="ca"?"AQUEST MES":"ESTE MES"}</span><strong>${stats.monthSessions.length}</strong><small>${t("sessions")}</small></article>
      <article class="card dashboard-stat"><span>${currentLang==="ca"?"RACHA ACTUAL":"RACHA ACTUAL"}</span><strong>${stats.streak} ${stats.streak?"":"—"}</strong><small>${currentLang==="ca"?"dies consecutius":"días consecutivos"}</small></article>
      <article class="card dashboard-stat"><span>${currentLang==="ca"?"VOLUMEN AQUESTA SETMANA":"VOLUMEN ESTA SEMANA"}</span><strong>${formatVolume(stats.weekVolume)}</strong><small>${currentLang==="ca"?"kg × repeticions":"kg × repeticiones"}</small></article>
    </div>

    <div class="section-head"><h3>${t("thisWeek")}</h3><span>${stats.weekSessions.length} ${t("completedTrainings")}</span></div>
    <div class="card week-card">${weekBoxes()}</div>

    <div class="two-col">
      <div>
        <div class="section-head"><h3>${t("recentActivity")}</h3><span>${state.sessions.length} ${t("sessions")}</span></div>
        <div class="card">${recentSessions()}</div>
      </div>
      <div>
        <div class="section-head"><h3>${t("weightProgress")}</h3><span>${t("latestRecords")}</span></div>
        <div class="card">${miniWeightChart()}</div>
      </div>
    </div>`;

  $("#start-today")?.addEventListener("click",async()=>{
    if(today?.is_recurring && !today.id){
      const {data,error}=await db.from("scheduled_workouts").insert({user_id:state.user.id,routine_id:today.routine_id,workout_date:todayISO(),status:"scheduled",notes:today.notes,recurrence_id:today.recurrence_id,is_exception:true}).select().single();
      if(error)return toast(error.message,"error");
      await loadBaseData();
      openTraining(routine.id,data.id);
    }else openTraining(routine.id,today?.id);
  });
  $("#open-calendar")?.addEventListener("click",()=>switchView("calendar"));
  $("#add-weight")?.addEventListener("click",openMeasurementModal);
  $("#view-session")?.addEventListener("click",()=>{toast(currentLang==="ca"?"L'historial detallat és a Progrés.":"El historial detallado está en Progreso.");switchView("progress")});
}
function weekBoxes(){
  const now=new Date(), monday=new Date(now); monday.setDate(now.getDate()-(now.getDay()+6)%7);
  return [...Array(7)].map((_,i)=>{
    const d=new Date(monday);d.setDate(monday.getDate()+i);const id=iso(d);
    const done=state.sessions.some(s=>s.workout_date===id), sch=state.scheduled.some(s=>s.workout_date===id);
    return `<div class="day-box ${done?"done":""} ${sch&&!done?"scheduled":""}"><div class="day-name">${currentLang==="ca"?["Dl","Dt","Dc","Dj","Dv","Ds","Dg"]:["L","M","X","J","V","S","D"][i]}</div><div class="day-num">${d.getDate()}</div><div class="day-dot"></div></div>`;
  }).join("");
}
function recentSessions(){
  const items=[...state.sessions].sort((a,b)=>b.workout_date.localeCompare(a.workout_date)).slice(0,5);
  if(!items.length)return `<div class="empty"><strong>Aún no hay entrenamientos</strong>Completa tu primera sesión y aparecerá aquí.</div>`;
  return items.map(s=>`<div class="measure-row"><span>${new Date(s.workout_date+"T12:00").toLocaleDateString(currentLang==="ca"?"ca-ES":"es-ES",{weekday:"short",day:"numeric",month:"short"})}</span><strong>${esc(routineForSchedule({routine_id:s.routine_id})?.name||"Entrenamiento")}</strong></div>`).join("");
}
function miniWeightChart(){
  const data=state.measurements.slice(-10);if(!data.length)return `<div class="empty"><strong>Sin datos todavía</strong>Registra tu peso para empezar a ver la tendencia.</div>`;
  const vals=data.map(x=>Number(x.weight_kg)).filter(Number.isFinite), min=Math.min(...vals), max=Math.max(...vals), range=max-min||1;
  return `<div class="progress-chart">${data.map(x=>{const h=25+((Number(x.weight_kg)-min)/range)*65;return `<div class="chart-bar" style="height:${h}%;" title="${x.weight_kg} kg"></div>`}).join("")}</div><div class="chart-axis"><span>${data[0].weight_kg} kg</span><span>${data[data.length-1].weight_kg} kg</span></div>`;
}

function renderCalendar(){
  const d=new Date(state.calendarDate), y=d.getFullYear(), m=d.getMonth();
  const first=new Date(y,m,1), start=(first.getDay()+6)%7, days=new Date(y,m+1,0).getDate();
  let cells="";
  for(let i=0;i<42;i++){
    const day=i-start+1, date=new Date(y,m,day), other=day<1||day>days;
    const id=iso(date), sch=getScheduleForDate(id);
    const done=state.sessions.some(s=>s.workout_date===id);
    const routine=routineForSchedule(sch);
    const recurring=sch?.is_recurring && !state.scheduled.some(s=>s.workout_date===id);
    cells+=`<button class="cal-day ${other?"other":""} ${id===todayISO()?"today":""} ${done?"completed":""} ${sch?"has-workout":""}" data-date="${id}">
      <div class="cal-top"><span class="cal-number">${date.getDate()}</span>${id===todayISO()?`<span class="today-dot"></span>`:""}</div>
      ${sch?`<div class="cal-routine ${recurring?"recurring":""}">
        <span class="cal-routine-dot" style="background:${esc(routine?.color||"var(--accent)")}"></span>
        <span class="cal-routine-name">${esc(routine?.name||"Entrenament")}</span>
        ${recurring?`<span class="cal-repeat-icon">↻</span>`:""}
      </div>`:""}
      ${done?`<div class="cal-completed">✓ ${currentLang==="ca"?"Completat":"Completado"}</div>`:""}
    </button>`;
  }
  const dayLabels=currentLang==="ca"?["DL.","DT.","DC.","DJ.","DV.","DS.","DG."]:["LUN","MAR","MIÉ","JUE","VIE","SÁB","DOM"];
  $("#view-calendar").innerHTML=`
    <div class="calendar-wrap">
      <div class="card calendar-card">
        <div class="calendar-head"><div><p class="eyebrow">${currentLang==="ca"?"PLANIFICACIÓ":"PLANIFICACIÓN"}</p><h3>${monthName(d)}</h3></div><div class="calendar-actions"><button class="icon-btn" id="cal-prev">‹</button><button class="icon-btn" id="cal-next">›</button><button class="ghost-btn" id="cal-today">${currentLang==="ca"?"Avui":"Hoy"}</button></div></div>
        <div class="calendar-grid">${dayLabels.map(x=>`<div class="cal-label">${x}</div>`).join("")}${cells}</div>
      </div>
      <aside class="card side-day"><p class="eyebrow">${currentLang==="ca"?"ACCIONS":"ACCIONES"}</p><h3>${currentLang==="ca"?"Planifica la teva setmana":"Planifica tu semana"}</h3><p>${currentLang==="ca"?"Assigna una rutina a un dia del calendari o repeteix-la cada setmana automàticament.":"Asigna una rutina a un día del calendario o repítela cada semana automáticamente."}</p><button class="primary-btn full" id="schedule-btn">+ ${currentLang==="ca"?"Programar entrenament":"Programar entrenamiento"}</button><div style="height:10px"></div><div class="notice">${currentLang==="ca"?"Els entrenaments recurrents es poden modificar o eliminar només per a un dia concret.":"Los entrenamientos recurrentes se pueden modificar o eliminar solo para un día concreto."}</div></aside>
    </div>`;
  $("#cal-prev").onclick=()=>{state.calendarDate=new Date(y,m-1,1);renderCalendar()};
  $("#cal-next").onclick=()=>{state.calendarDate=new Date(y,m+1,1);renderCalendar()};
  $("#cal-today").onclick=()=>{state.calendarDate=new Date();renderCalendar()};
  $("#schedule-btn").onclick=()=>openScheduleModal();
  $$(".cal-day").forEach(b=>b.onclick=()=>openDay(b.dataset.date));
}

function openDay(date){
  const sch=getScheduleForDate(date), routine=routineForSchedule(sch), done=state.sessions.some(s=>s.workout_date===date);
  const label=new Date(date+"T12:00").toLocaleDateString(currentLang==="ca"?"ca-ES":"es-ES",{weekday:"long",day:"numeric",month:"long"});
  if(!routine){
    modal(label,`<div class="empty"><strong>${currentLang==="ca"?"Dia lliure":"Día libre"}</strong>${currentLang==="ca"?"No hi ha cap entrenament programat per a aquest dia.":"No hay ningún entrenamiento programado para este día."}</div>`);
    return;
  }
  const recurring=!!sch.is_recurring;
  modal(label,`
    <div class="stack">
      <div><p class="eyebrow">${currentLang==="ca"?"ENTRENAMENT":"ENTRENAMIENTO"} ${recurring?"· ↻ "+(currentLang==="ca"?"RECURRENT":"RECURRENTE"):""}</p><h3 style="margin:0;font-family:Manrope">${esc(routine.name)}</h3><p class="muted">${esc(routine.description||"")}</p></div>
      ${recurring?`<div class="notice">${currentLang==="ca"?"Aquest entrenament prové d'una programació recurrent. Els canvis que facis aquí afectaran només aquest dia.":"Este entrenamiento proviene de una programación recurrente. Los cambios que hagas aquí afectarán solo a este día."}</div>`:""}
      ${done?`<div class="notice">✓ ${currentLang==="ca"?"Aquesta sessió consta com a completada.":"Esta sesión figura como completada."}</div>`:`<button class="primary-btn full" id="day-start">${currentLang==="ca"?"Començar entrenament":"Empezar entrenamiento"}</button>`}
      <div class="two-actions">
        <button class="secondary-btn" id="day-edit">${currentLang==="ca"?"Modificar aquest dia":"Modificar este día"}</button>
        <button class="danger-btn" id="day-remove">${currentLang==="ca"?"Eliminar aquest dia":"Eliminar este día"}</button>
      </div>
    </div>
  `);
  $("#day-start")?.addEventListener("click",async()=>{
    closeModal();
    if(recurring && !state.scheduled.some(s=>s.workout_date===date)){
      const {data,error}=await db.from("scheduled_workouts").insert({user_id:state.user.id,routine_id:sch.routine_id,workout_date:date,status:"scheduled",notes:sch.notes,recurrence_id:sch.recurrence_id,is_exception:true}).select().single();
      if(error){toast(error.message,"error");return}
      await loadBaseData();
    }
    const concrete=state.scheduled.find(s=>s.workout_date===date);
    openTraining(routine.id,concrete?.id);
  });
  $("#day-edit").onclick=()=>openDayEditModal(date,sch,routine);
  $("#day-remove").onclick=()=>confirmAction(
    currentLang==="ca"?"Eliminar entrenament?":"¿Eliminar entrenamiento?",
    recurring
      ? (currentLang==="ca"?"Això eliminarà l'entrenament només d'aquest dia. La resta de la programació recurrent continuarà igual.":"Esto eliminará el entrenamiento solo de este día. El resto de la programación recurrente continuará igual.")
      : (currentLang==="ca"?"Aquesta programació s'eliminarà d'aquest dia.":"Esta programación se eliminará de este día."),
    currentLang==="ca"?"Eliminar":"Eliminar",
    async()=>{
      if(recurring){
        const concrete=state.scheduled.find(s=>s.workout_date===date);
        if(concrete){
          const {error}=await db.from("scheduled_workouts").update({status:"cancelled",is_exception:true}).eq("id",concrete.id).eq("user_id",state.user.id);
          if(error)return toast(error.message,"error");
        }else{
          const {error}=await db.from("scheduled_workouts").insert({user_id:state.user.id,routine_id:sch.routine_id,workout_date:date,status:"cancelled",notes:sch.notes,recurrence_id:sch.recurrence_id,is_exception:true});
          if(error)return toast(error.message,"error");
        }
      }else{
        const {error}=await db.from("scheduled_workouts").delete().eq("id",sch.id).eq("user_id",state.user.id);
        if(error)return toast(error.message,"error");
      }
      closeModal();await loadBaseData();renderAll();toast(currentLang==="ca"?"Entrenament eliminat":"Entrenamiento eliminado");
    }
  );
}

function openDayEditModal(date,sch,routine){
  modal(currentLang==="ca"?"Modificar aquest dia":"Modificar este día",`
    <div class="stack">
      <div class="field"><label>${currentLang==="ca"?"Rutina":"Rutina"}<select id="day-edit-routine">${state.routines.map(r=>`<option value="${r.id}" ${r.id===routine.id?"selected":""}>${esc(r.name)}</option>`).join("")}</select></label></div>
      <div class="field"><label>${currentLang==="ca"?"Notes":"Notas"}<textarea id="day-edit-notes">${esc(sch.notes||"")}</textarea></label></div>
      <div class="notice">${sch.is_recurring?(currentLang==="ca"?"Es crearà una excepció i la resta de dies recurrents no canviarà.":"Se creará una excepción y el resto de días recurrentes no cambiará."):"La modificació afecta aquesta programació."}</div>
    </div>
  `,`<button class="secondary-btn" id="cancel-day-edit">${currentLang==="ca"?"Cancel·lar":"Cancelar"}</button><button class="primary-btn" id="save-day-edit">${currentLang==="ca"?"Desar":"Guardar"}</button>`);
  $("#cancel-day-edit").onclick=closeModal;
  $("#save-day-edit").onclick=async()=>{
    const payload={user_id:state.user.id,routine_id:$("#day-edit-routine").value,workout_date:date,status:"scheduled",notes:$("#day-edit-notes").value.trim(),recurrence_id:sch.recurrence_id||null,is_exception:!!sch.is_recurring};
    let error;
    const concrete=state.scheduled.find(s=>s.workout_date===date);
    if(concrete){
      const res=await db.from("scheduled_workouts").update(payload).eq("id",concrete.id).eq("user_id",state.user.id); error=res.error;
    }else{
      const res=await db.from("scheduled_workouts").insert(payload); error=res.error;
    }
    if(error)return toast(error.message,"error");
    closeModal();await loadBaseData();renderAll();toast(currentLang==="ca"?"Dia modificat":"Día modificado");
  };
}

async function getRoutineExercises(routineId){
  const {data,error}=await db.from("routine_exercises").select("*, exercises(*)").eq("routine_id",routineId).eq("user_id",state.user.id).order("exercise_order");
  if(error){toast(error.message,"error");return []}return data||[];
}

async function openTraining(routineId,scheduledId=null,restoreDraft=null){
  const routine=state.routines.find(r=>r.id===routineId);
  const items=await getRoutineExercises(routineId);
  if(!items.length){toast(currentLang==="ca"?"Afegeix exercicis a aquesta rutina abans d'entrenar.":"Añade ejercicios a esta rutina antes de entrenar.","error");return}

  const draftKey=`fitness-active-workout-${state.user.id}`;
  let draft=restoreDraft;
  if(!draft){
    try{ draft=JSON.parse(localStorage.getItem(draftKey)||"null"); }catch(e){ draft=null; }
  }
  if(!draft || draft.routineId!==routineId){
    draft={
      routineId, scheduledId:scheduledId||null, workoutDate:todayISO(), startedAt:Date.now(), currentIndex:0,
      exercises:items.map(it=>({exerciseId:it.exercise_id,sets:Array.from({length:it.target_sets||3},()=>({weight:"",reps:"",completed:false}))}))
    };
  }else{
    draft.scheduledId=scheduledId||draft.scheduledId||null;
    draft.exercises=items.map((it,i)=>{
      const old=draft.exercises?.[i];
      return {exerciseId:it.exercise_id,sets:(old?.sets?.length?old.sets:Array.from({length:it.target_sets||3},()=>({weight:"",reps:"",completed:false}))).map(x=>({weight:x.weight??"",reps:x.reps??"",completed:!!x.completed}))};
    });
    draft.currentIndex=Math.min(Math.max(Number(draft.currentIndex)||0,0),items.length-1);
  }
  const saveDraft=()=>localStorage.setItem(draftKey,JSON.stringify(draft));
  const clearDraft=()=>localStorage.removeItem(draftKey);
  saveDraft();

  const previousSessions=state.sessions.filter(x=>x.routine_id===routineId).sort((a,b)=>b.workout_date.localeCompare(a.workout_date));
  let previousSets=[];
  if(previousSessions[0]){
    const {data}=await db.from("workout_sets").select("*").eq("session_id",previousSessions[0].id).eq("user_id",state.user.id).order("set_number");
    previousSets=data||[];
  }

  let timerInterval=null, restInterval=null, restEndAt=0;
  const cleanup=()=>{clearInterval(timerInterval);clearInterval(restInterval);timerInterval=null;restInterval=null};
  const beep=()=>{try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(c.destination);o.start();setTimeout(()=>{o.stop();c.close()},180)}catch(e){}};

  function startRest(seconds){
    clearInterval(restInterval); restEndAt=Date.now()+Math.max(1,Number(seconds)||60)*1000;
    const tick=()=>{
      const box=$("#rest-timer"),out=$("#rest-countdown"); if(!box||!out)return;
      const left=Math.max(0,Math.ceil((restEndAt-Date.now())/1000));
      out.textContent=`${String(Math.floor(left/60)).padStart(2,"0")}:${String(left%60).padStart(2,"0")}`;
      box.classList.toggle("hidden",left<=0);
      if(left<=0){clearInterval(restInterval);restInterval=null;box.classList.add("finished");beep();toast(currentLang==="ca"?"Descans acabat":"Descanso terminado");setTimeout(()=>box.classList.add("hidden"),1800)}
    };
    $("#rest-timer")?.classList.remove("finished","hidden"); tick(); restInterval=setInterval(tick,250);
  }

  function renderStep(){
    const idx=Math.min(draft.currentIndex,items.length-1), it=items[idx], data=draft.exercises[idx];
    const prev=previousSets.filter(x=>x.exercise_id===it.exercise_id);
    const previousText=prev.length?prev.map(x=>`${x.weight!=null?x.weight+" kg":"BW"} × ${x.reps??"—"}`).join(" · "):(currentLang==="ca"?"Sense registre anterior":"Sin registro anterior");
    const completedSets=data.sets.filter(x=>x.completed).length;
    const rows=data.sets.map((set,i)=>`<div class="set-grid ${set.completed?"completed-set":""}" data-set-index="${i}"><span class="set-number">${i+1}</span><input class="set-weight" type="number" step="0.5" min="0" inputmode="decimal" placeholder="kg" value="${esc(set.weight)}"><input class="set-reps" type="number" min="0" inputmode="numeric" placeholder="reps" value="${esc(set.reps)}"><button type="button" class="set-complete ${set.completed?"is-complete":""}">${set.completed?"✓":"○"}</button></div>`).join("");
    const body=`<div class="training-fullscreen">
      <div class="training-sticky-top">
         <div class="training-heading"><button type="button" class="training-exit" id="training-exit" aria-label="${currentLang==="ca"?"Sortir de l'entrenament":"Salir del entrenamiento"}">×</button><div><span class="training-step">${idx+1} / ${items.length}</span><h3 class="training-title">${esc(it.exercises.name)}</h3><p>${currentLang==="ca"?"Objectiu":"Objetivo"}: ${it.target_reps_min||"—"}–${it.target_reps_max||"—"} reps · ${it.rest_seconds||60}s ${currentLang==="ca"?"descans":"descanso"}</p></div></div>
         <div class="training-timer-wrap"><span>TEMPS</span><strong id="workout-timer">00:00</strong></div>
       </div>
      <div id="rest-timer" class="rest-timer hidden"><div><span>${currentLang==="ca"?"DESCANS":"DESCANSO"}</span><strong id="rest-countdown">00:00</strong></div><button type="button" class="small-btn" id="stop-rest">${currentLang==="ca"?"Aturar":"Parar"}</button></div>
      <div class="training-progress"><i style="width:${((idx)/items.length)*100}%"></i></div>
      <div class="training-previous"><span>${currentLang==="ca"?"ÚLTIMA SESSIÓ":"ÚLTIMA SESIÓN"}</span><strong>${esc(previousText)}</strong></div>
      <div class="training-set-list"><div class="set-header"><span>#</span><span>KG</span><span>REPS</span><span></span></div>${rows}</div>
      <button type="button" class="ghost-btn full" id="training-add-set">+ ${currentLang==="ca"?"Afegir sèrie":"Añadir serie"}</button>
      <div class="training-bottom-actions"><button type="button" class="secondary-btn" id="training-close">${currentLang==="ca"?"Tancar":"Cerrar"}</button><button type="button" class="primary-btn" id="training-next">${idx===items.length-1?(currentLang==="ca"?"Finalitzar entrenament":"Finalizar entrenamiento"):(currentLang==="ca"?"Següent exercici":"Siguiente ejercicio")} →</button></div>
    </div>`;
    modal(esc(routine.name),body);
    $("#modal-close")?.addEventListener("click",()=>{cleanup();saveDraft();closeModal()});
    $("#training-exit")?.addEventListener("click",()=>{cleanup();saveDraft();closeModal()});
    $("#training-close")?.addEventListener("click",()=>{cleanup();saveDraft();closeModal()});
    $("#stop-rest")?.addEventListener("click",()=>{clearInterval(restInterval);restInterval=null;$("#rest-timer")?.classList.add("hidden")});
    $("#training-add-set")?.addEventListener("click",()=>{data.sets.push({weight:"",reps:"",completed:false});saveDraft();renderStep()});
    $$(".set-grid").forEach(row=>{
      const i=Number(row.dataset.setIndex);
      $(".set-weight",row)?.addEventListener("input",e=>{data.sets[i].weight=e.target.value;saveDraft()});
      $(".set-reps",row)?.addEventListener("input",e=>{data.sets[i].reps=e.target.value;saveDraft()});
      $(".set-complete",row)?.addEventListener("click",()=>{
        data.sets[i].completed=!data.sets[i].completed;saveDraft();
        if(data.sets[i].completed) startRest(it.rest_seconds||60);
        renderStep();
      });
    });
    $("#training-next")?.addEventListener("click",async()=>{
      if(data.sets.some(x=>!x.completed)){
        toast(currentLang==="ca"?"Completa totes les sèries abans de continuar.":"Completa todas las series antes de continuar.","error");return;
      }
      if(idx<items.length-1){draft.currentIndex=idx+1;saveDraft();renderStep();}
      else await finishWorkout();
    });
    const elapsed=Math.floor((Date.now()-draft.startedAt)/1000);
    $("#workout-timer").textContent=`${String(Math.floor(elapsed/60)).padStart(2,"0")}:${String(elapsed%60).padStart(2,"0")}`;
    timerInterval=setInterval(()=>{const el=$("#workout-timer");if(!el)return;const e=Math.floor((Date.now()-draft.startedAt)/1000);el.textContent=`${String(Math.floor(e/60)).padStart(2,"0")}:${String(e%60).padStart(2,"0")}`},1000);
    setTimeout(()=>$(".set-weight:not([value=''])")?.focus(),60);
  }

  async function finishWorkout(){
    const {data:session,error}=await db.from("workout_sessions").insert({user_id:state.user.id,routine_id:routineId,scheduled_workout_id:draft.scheduledId||null,workout_date:draft.workoutDate||todayISO(),started_at:new Date(draft.startedAt).toISOString(),completed_at:new Date().toISOString()}).select().single();
    if(error){toast(error.message,"error");return}
    const rows=[];
    draft.exercises.forEach(ex=>ex.sets.forEach((set,i)=>{
      const w=parseFloat(set.weight),r=parseInt(set.reps);
      if(Number.isFinite(w)||Number.isFinite(r)) rows.push({user_id:state.user.id,session_id:session.id,exercise_id:ex.exerciseId,set_number:i+1,weight:Number.isFinite(w)?w:null,reps:Number.isFinite(r)?r:null});
    }));
    if(rows.length){const {error:e}=await db.from("workout_sets").insert(rows);if(e){await db.from("workout_sessions").delete().eq("id",session.id).eq("user_id",state.user.id);toast(e.message,"error");return}}
    if(draft.scheduledId) await db.from("scheduled_workouts").update({status:"completed"}).eq("id",draft.scheduledId).eq("user_id",state.user.id);
    clearDraft();cleanup();closeModal();await loadBaseData();renderAll();toast(currentLang==="ca"?"Entrenament desat":"Entrenamiento guardado");
  }
  renderStep();
}

async function resumeActiveWorkout(){
  if(!state.user)return;
  const key=`fitness-active-workout-${state.user.id}`;
  try{
    const draft=JSON.parse(localStorage.getItem(key)||"null");
    if(!draft)return;
    const routine=state.routines.find(r=>r.id===draft.routineId);
    if(!routine){localStorage.removeItem(key);return}
    modal(currentLang==="ca"?"Entrenament en curs":"Entrenamiento en curso",`<div class="notice"><strong>${esc(routine.name)}</strong><p>${currentLang==="ca"?"Hi ha una sessió sense finalitzar. Pots reprendre-la on ho vas deixar.":"Hay una sesión sin finalizar. Puedes retomarla donde la dejaste."}</p></div>`, `<button class="secondary-btn" id="resume-discard">${currentLang==="ca"?"Descartar":"Descartar"}</button><button class="primary-btn" id="resume-continue">${currentLang==="ca"?"Reprendre":"Reanudar"}</button>`);
    $("#resume-discard")?.addEventListener("click",()=>{localStorage.removeItem(key);closeModal()});
    $("#resume-continue")?.addEventListener("click",()=>{closeModal();openTraining(draft.routineId,draft.scheduledId,draft)});
  }catch(e){localStorage.removeItem(key)}
}

function sessionExerciseHTML(it,idx,previous){
  const prev=previous.filter(s=>s.exercise_id===it.exercise_id);
  const bestPrev=prev.reduce((best,s)=>{
    const weight=Number(s.weight);
    const reps=Number(s.reps);
    if(!Number.isFinite(weight)&&!Number.isFinite(reps))return best;
    const score=(Number.isFinite(weight)?weight:0)*10000+(Number.isFinite(reps)?reps:0);
    return score>best.score?{score,weight,reps}:best;
  },{score:-1,weight:null,reps:null});

  const previousText=prev.length
    ? prev.map(s=>`${s.weight!=null?s.weight+" kg":"BW"} × ${s.reps??"—"}`).join(" · ")
    : (currentLang==="ca"?"Sense registres anteriors":"Sin registros anteriores");

  const rows=Array.from({length:it.target_sets||3},(_,i)=>{
    const p=prev[i];
    return setRow(i,p?.weight,p?.reps);
  }).join("");

  return `
    <article class="session-exercise" data-exercise-id="${it.exercise_id}" data-rest="${it.rest_seconds||60}">
      <div class="exercise-header">
        <div class="exercise-heading">
          <span class="exercise-index">${String(idx+1).padStart(2,"0")}</span>
          <div>
            <h4>${esc(it.exercises.name)}</h4>
            <p>${currentLang==="ca"?"Objectiu":"Objetivo"}: ${it.target_reps_min||"—"}–${it.target_reps_max||"—"} reps${it.rest_seconds?` · ${currentLang==="ca"?"descans":"descanso"} ${it.rest_seconds}s`:""}</p>
          </div>
        </div>
        <div class="exercise-pr">
          <span>${currentLang==="ca"?"ÚLTIMA SESSIÓ":"ÚLTIMA SESIÓN"}</span>
          <strong>${esc(previousText)}</strong>
          ${bestPrev.weight!=null?`<small>${currentLang==="ca"?"Millor":"Mejor"}: ${bestPrev.weight} kg${bestPrev.reps!=null?` × ${bestPrev.reps}`:""}</small>`:""}
        </div>
      </div>

      <div class="set-header">
        <span>#</span><span>KG</span><span>REPS</span><span></span>
      </div>
      <div class="sets">${rows}</div>
      <button type="button" class="add-set">+ ${currentLang==="ca"?"Afegir sèrie":"Añadir serie"}</button>
    </article>`;
}

function setRow(i,w="",r=""){
  return `
    <div class="set-grid">
      <span class="set-number">${i+1}</span>
      <input class="set-weight" type="number" step="0.5" min="0" inputmode="decimal" placeholder="kg" value="${w??""}">
      <input class="set-reps" type="number" min="0" inputmode="numeric" placeholder="reps" value="${r??""}">
      <button type="button" class="set-complete" aria-label="${currentLang==="ca"?"Marcar sèrie com a completada":"Marcar serie como completada"}">○</button>
      <button type="button" class="remove-set" aria-label="${currentLang==="ca"?"Eliminar sèrie":"Eliminar serie"}">×</button>
    </div>`;
}

function addSetRow(btn){
  const box=btn.closest(".session-exercise"), sets=$(".sets",box), n=$$(".set-grid",sets).length;
  sets.insertAdjacentHTML("beforeend",setRow(n));
  const row=sets.lastElementChild;
  $(".remove-set",row).onclick=()=>{row.remove();$$(".set-grid",sets).forEach((r,i)=>$(".set-number",r).textContent=i+1)};
}
function renderRoutines(){
  $("#view-routines").innerHTML=`
    <div class="section-head" style="margin-top:0"><div><h3>Tus rutinas</h3><span>Crea sesiones adaptadas a tu material y objetivos.</span></div><button class="primary-btn" id="new-routine">+ Nueva rutina</button></div>
    <div class="routine-list">${state.routines.length?state.routines.map(r=>`<div class="routine-row"><div class="routine-color" style="background:${r.color||"var(--accent)"}"></div><div class="routine-main"><strong>${esc(r.name)}</strong><small>${esc(r.description||"Sin descripción")}</small></div><div class="row-actions"><button class="small-btn edit-routine" data-id="${r.id}">Editar</button><button class="small-btn schedule-routine" data-id="${r.id}">Programar</button><button class="small-btn delete-routine" data-id="${r.id}">×</button></div></div>`).join(""):`<div class="empty"><strong>Empieza creando tu primera rutina</strong>Después podrás asignarla al calendario y registrar tus sesiones.</div>`}</div>`;
  $("#new-routine").onclick=()=>openRoutineModal();
  $$(".edit-routine").forEach(b=>b.onclick=()=>openRoutineModal(b.dataset.id));
  $$(".schedule-routine").forEach(b=>b.onclick=()=>openScheduleModal(b.dataset.id));
  $$(".delete-routine").forEach(b=>b.onclick=()=>deleteRoutine(b.dataset.id));
}
async function openRoutineModal(id=null){
  const routine=id?state.routines.find(r=>r.id===id):null;
  const items=id?await getRoutineExercises(id):[];
  const selected=items.map(x=>x.exercise_id);
  modal(routine?"Editar rutina":"Nueva rutina",`
    <form id="routine-form" class="stack">
      <div class="form-grid">
        <div class="field"><label>Nombre<input id="r-name" required value="${esc(routine?.name||"")}"></label></div>
        <div class="field"><label>Color<input id="r-color" type="color" value="${routine?.color||"#b7f36b"}"></label></div>
        <div class="field wide"><label>Descripción<textarea id="r-desc" placeholder="Ej. Tren superior · fuerza e hipertrofia">${esc(routine?.description||"")}</textarea></label></div>
      </div>
      <div class="section-head" style="margin:8px 0 0"><h3>Ejercicios</h3><button type="button" class="ghost-btn" id="add-ex">+ Añadir</button></div>
      <div id="routine-items" class="stack">${items.map((it,i)=>routineExerciseRow(it,i)).join("")}</div>
      <div class="notice">Puedes dejar el peso vacío y registrarlo durante cada sesión. El objetivo de repeticiones acepta rangos, por ejemplo 8–12.</div>
    </form>`,
    `<button class="secondary-btn" id="cancel-routine">Cancelar</button><button class="primary-btn" id="save-routine">Guardar rutina</button>`);
  $("#cancel-routine").onclick=closeModal;
  $("#add-ex").onclick=()=>openExercisePicker(selected);
  $("#save-routine").onclick=async()=>{
    const name=$("#r-name").value.trim();if(!name)return toast("Pon un nombre a la rutina.","error");
    const payload={user_id:state.user.id,name,description:$("#r-desc").value.trim(),color:$("#r-color").value};
    let routineId=id;
    let error;
    if(id){({error}=await db.from("routines").update(payload).eq("id",id).eq("user_id",state.user.id))}
    else{const res=await db.from("routines").insert(payload).select().single();error=res.error;routineId=res.data?.id}
    if(error){toast(error.message,"error");return}
    const deleteResult = await db.from("routine_exercises").delete().eq("routine_id",routineId).eq("user_id",state.user.id);
    if(deleteResult.error){toast(deleteResult.error.message,"error");return}
    const rows=$$(".routine-ex-item").map((row,i)=>({
      user_id:state.user.id,routine_id:routineId,exercise_id:row.dataset.exerciseId,exercise_order:i,
      target_sets:parseInt($(".sets-input",row)?.value)||3,
      target_reps_min:parseInt($(".min-reps",row)?.value)||null,
      target_reps_max:parseInt($(".max-reps",row)?.value)||null,
      target_weight:parseFloat($(".weight-input",row)?.value)||null
    }));
    if(rows.length){const res=await db.from("routine_exercises").insert(rows);if(res.error)return toast(res.error.message,"error")}
    closeModal();await loadBaseData();renderRoutines();renderDashboard();toast("Rutina guardada");
  };
}
function routineExerciseRow(it,i){
  return `<div class="routine-ex-item" data-exercise-id="${it.exercise_id}"><div class="exercise-name">${esc(it.exercises?.name||"Ejercicio")}</div><div><span class="mini-label">SERIES</span><input class="sets-input" type="number" min="1" value="${it.target_sets||3}"></div><div><span class="mini-label">REPS</span><input class="min-reps" type="number" min="0" placeholder="8" value="${it.target_reps_min||""}"><input class="max-reps" style="margin-top:4px" type="number" min="0" placeholder="12" value="${it.target_reps_max||""}"></div><button type="button" class="remove-ex">×</button></div>`;
}
function exerciseOptions(list){
  return list.map(e => `
    <button type="button" class="exercise-option" data-id="${e.id}">
      <strong>${esc(e.name)}</strong>
      <small>${esc(e.category || "Otros")} · ${esc(e.equipment || "")}</small>
    </button>
  `).join("") || `
    <div class="empty">
      <strong>${currentLang==="ca" ? "Cap exercici trobat" : "No hay ejercicios"}</strong>
      ${currentLang==="ca" ? "Prova una altra cerca." : "Prueba otra búsqueda."}
    </div>`;
}

function openExercisePicker(selected=[]){
  const routineModal = $("#modal-backdrop");
  if(!routineModal) return;

  const alreadySelected = $$(".routine-ex-item").map(row=>row.dataset.exerciseId);
  const available = state.exercises.filter(e=>!alreadySelected.includes(e.id));

  // Keep the routine modal alive and place the exercise picker above it.
  const existing = $("#exercise-picker-backdrop");
  if(existing) existing.remove();

  const pickerBackdrop = document.createElement("div");
  pickerBackdrop.className = "modal-backdrop";
  pickerBackdrop.id = "exercise-picker-backdrop";
  pickerBackdrop.style.zIndex = "200";
  pickerBackdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h3>${currentLang==="ca"?"Afegir exercici":"Añadir ejercicio"}</h3>
        <button type="button" class="modal-close" id="picker-close">×</button>
      </div>
      <div class="modal-body">
        <div class="stack">
          <input id="exercise-search"
                 placeholder="${currentLang==="ca"?"Cerca exercici...":"Buscar ejercicio..."}">
          <div id="exercise-list" class="exercise-picker">
            ${exerciseOptions(available)}
          </div>
          <button type="button" class="ghost-btn full" id="new-exercise-from-picker">
            + ${currentLang==="ca"?"Crear exercici personalitzat":"Crear ejercicio personalizado"}
          </button>
        </div>
      </div>
    </div>`;

  // Append inside the existing modal backdrop. The routine remains mounted.
  routineModal.appendChild(pickerBackdrop);

  const closePicker = () => pickerBackdrop.remove();

  $("#picker-close").onclick = closePicker;

  pickerBackdrop.addEventListener("click", e => {
    if(e.target === pickerBackdrop) closePicker();
  });

  function bindPickerOptions(){
    $$(".exercise-option", pickerBackdrop).forEach(btn => {
      btn.onclick = e => {
        e.preventDefault();
        e.stopPropagation();

        const ex = state.exercises.find(x => x.id === btn.dataset.id);
        if(!ex) return;

        const items = $("#routine-items");
        if(!items) return;

        items.insertAdjacentHTML(
          "beforeend",
          routineExerciseRow({
            exercise_id: ex.id,
            exercises: ex,
            target_sets: 3
          }, $$(".routine-ex-item", items).length)
        );

        closePicker();
        toast(currentLang==="ca" ? "Exercici afegit" : "Ejercicio añadido");
      };
    });
  }

  $("#exercise-search").oninput = () => {
    const q = $("#exercise-search").value.toLowerCase().trim();
    $("#exercise-list").innerHTML = exerciseOptions(
      available.filter(e => e.name.toLowerCase().includes(q))
    );
    bindPickerOptions();
  };

  $("#new-exercise-from-picker").onclick = e => {
    e.preventDefault();
    e.stopPropagation();
    closePicker();
    openNewExerciseModal();
  };

  bindPickerOptions();
  setTimeout(() => $("#exercise-search")?.focus(), 0);
}
async function openNewExerciseModal(){
  modal("Nuevo ejercicio",`<form id="new-ex-form" class="form-grid"><div class="field"><label>Nombre<input id="ex-name" required></label></div><div class="field"><label>Categoría<input id="ex-category" placeholder="Pecho, espalda..."></label></div><div class="field"><label>Músculo principal<input id="ex-muscle"></label></div><div class="field"><label>Material<input id="ex-equipment" placeholder="Mancuernas"></label></div><div class="field wide"><label>Descripción<textarea id="ex-desc"></textarea></label></div></form>`,`<button class="secondary-btn" id="cancel-ex">Cancelar</button><button class="primary-btn" id="save-ex">Crear ejercicio</button>`);
  $("#cancel-ex").onclick=closeModal;
  $("#save-ex").onclick=async()=>{
    const payload={user_id:state.user.id,name:$("#ex-name").value.trim(),category:$("#ex-category").value.trim()||"Otros",primary_muscle:$("#ex-muscle").value.trim(),equipment:$("#ex-equipment").value.trim(),description:$("#ex-desc").value.trim(),is_system:false};
    if(!payload.name)return;
    const {error}=await db.from("exercises").insert(payload);if(error)return toast(error.message,"error");
    closeModal();await loadBaseData();toast("Ejercicio creado");
    // Re-open picker to add it immediately if a routine modal exists.
    if($("#routine-items")) openExercisePicker([]);
  };
}
async function deleteRoutine(id){
  const confirmed=await confirmAction(
    currentLang==="ca"?"Eliminar rutina?":"¿Eliminar rutina?",
    currentLang==="ca"
      ?"La rutina s'eliminarà de la teva llista. Les sessions històriques no s'eliminaran."
      :"La rutina se eliminará de tu lista. Las sesiones históricas no se eliminarán.",
    currentLang==="ca"?"Eliminar rutina":"Eliminar rutina",
    async()=>{
      const {error}=await db.from("routines").delete().eq("id",id).eq("user_id",state.user.id);
      if(error){toast(error.message,"error");return false}
      await loadBaseData();renderRoutines();renderDashboard();renderCalendar();
      toast(currentLang==="ca"?"Rutina eliminada":"Rutina eliminada");
      return true;
    }
  );
  return confirmed;
}

function confirmAction(title,message,confirmText,onConfirm){
  return new Promise(resolve=>{
    modal(title,`
      <div class="confirm-dialog">
        <div class="confirm-icon">!</div>
        <div>
          <h4>${esc(title)}</h4>
          <p>${esc(message)}</p>
        </div>
      </div>
    `,`<button class="secondary-btn" id="confirm-cancel">${currentLang==="ca"?"Cancel·lar":"Cancelar"}</button><button class="danger-btn" id="confirm-ok">${esc(confirmText)}</button>`);
    $("#confirm-cancel").onclick=()=>{closeModal();resolve(false)};
    $("#confirm-ok").onclick=async()=>{
      $("#confirm-ok").disabled=true;
      const result=await onConfirm();
      closeModal();
      resolve(result!==false);
    };
  });
}

function openScheduleModal(routineId=null){
  const selected=routineId||state.routines[0]?.id;
  const ca=currentLang==="ca";
  modal(ca?"Programar entrenament":"Programar entrenamiento",`
    <div class="stack">
      <div class="field"><label>${ca?"Rutina":"Rutina"}<select id="schedule-routine">${state.routines.map(r=>`<option value="${r.id}" ${r.id===selected?"selected":""}>${esc(r.name)}</option>`).join("")}</select></label></div>
      <div class="field"><label>${ca?"Repetició":"Repetición"}<select id="schedule-repeat">
        <option value="once">${ca?"Una sola vegada":"Una sola vez"}</option>
        <option value="weekly">${ca?"Cada setmana":"Cada semana"}</option>
      </select></label></div>
      <div class="field"><label>${ca?"Data d'inici":"Fecha de inicio"}<input id="schedule-date" type="date" value="${todayISO()}"></label></div>
      <div id="repeat-options" class="repeat-options hidden">
        <div class="repeat-title">${ca?"Dies de la setmana":"Días de la semana"}</div>
        <div class="weekday-picker">
          ${(ca?["Dl","Dt","Dc","Dj","Dv","Ds","Dg"]:["L","M","X","J","V","S","D"]).map((x,i)=>`<label class="weekday-chip"><input type="checkbox" class="schedule-weekday" value="${i+1}"><span>${x}</span></label>`).join("")}
        </div>
        <div class="field"><label>${ca?"Data de finalització":"Fecha de finalización"} <span class="muted">${ca?"(opcional)":"(opcional)"}</span><input id="schedule-end-date" type="date"></label></div>
        <div class="notice">${ca?"Si deixes la data final buida, la programació es mantindrà indefinidament.":"Si dejas la fecha final vacía, la programación se mantendrá indefinidamente."}</div>
      </div>
      <div class="field"><label>${ca?"Notes":"Notas"}<textarea id="schedule-notes" placeholder="${ca?"Opcional":"Opcional"}"></textarea></label></div>
    </div>
  `,`<button class="secondary-btn" id="cancel-schedule">${ca?"Cancel·lar":"Cancelar"}</button><button class="primary-btn" id="save-schedule">${ca?"Programar":"Programar"}</button>`);
  $("#cancel-schedule").onclick=closeModal;
  $("#schedule-repeat").onchange=e=>{
    $("#repeat-options").classList.toggle("hidden",e.target.value!=="weekly");
  };
  $("#save-schedule").onclick=async()=>{
    const routine=$("#schedule-routine").value, date=$("#schedule-date").value, repeat=$("#schedule-repeat").value;
    if(!date)return toast(ca?"Selecciona una data.":"Selecciona una fecha.","error");
    if(repeat==="once"){
      const payload={user_id:state.user.id,routine_id:routine,workout_date:date,status:"scheduled",notes:$("#schedule-notes").value.trim()};
      const {error}=await db.from("scheduled_workouts").upsert(payload,{onConflict:"user_id,workout_date"});
      if(error){
        const res=await db.from("scheduled_workouts").insert(payload);
        if(res.error)return toast(res.error.message,"error");
      }
    }else{
      const weekdays=$$(".schedule-weekday:checked").map(x=>Number(x.value));
      if(!weekdays.length)return toast(ca?"Selecciona almenys un dia de la setmana.":"Selecciona al menos un día de la semana.","error");
      const endDate=$("#schedule-end-date").value||null;
      if(endDate && endDate<date)return toast(ca?"La data final no pot ser anterior a la inicial.":"La fecha final no puede ser anterior a la inicial.","error");
      const payload={user_id:state.user.id,routine_id:routine,start_date:date,end_date:endDate,weekdays,notes:$("#schedule-notes").value.trim()};
      const {error}=await db.from("workout_recurrences").insert(payload);
      if(error)return toast(error.message,"error");
    }
    closeModal();await loadBaseData();renderAll();toast(ca?"Entrenament programat":"Entrenamiento programado");
  };
}

function openQuickWorkout(){
  if(state.routines.length)openScheduleModal();
  else{toast("Crea primero una rutina.","error");switchView("routines")}
}

function getExerciseProgressData(exerciseId){
  const setsBySession=new Map();
  state.workoutSets
    .filter(s=>s.exercise_id===exerciseId && s.session_id)
    .forEach(s=>{
      if(!setsBySession.has(s.session_id)) setsBySession.set(s.session_id,[]);
      setsBySession.get(s.session_id).push(s);
    });

  const sessions=state.sessions
    .filter(s=>setsBySession.has(s.id))
    .sort((a,b)=>a.workout_date.localeCompare(b.workout_date))
    .map(session=>{
      const sets=setsBySession.get(session.id)
        .filter(s=>Number.isFinite(Number(s.reps)))
        .sort((a,b)=>(a.created_at||"").localeCompare(b.created_at||""));
      const best=sets.reduce((best,s)=>{
        const weight=Number(s.weight)||0, reps=Number(s.reps)||0;
        if(!best || weight>best.weight || (weight===best.weight && reps>best.reps)) return {weight,reps};
        return best;
      },null);
      const volume=sets.reduce((sum,s)=>{
        const weight=Number(s.weight), reps=Number(s.reps);
        return sum+(Number.isFinite(weight)&&Number.isFinite(reps)?weight*reps:0);
      },0);
      return {session,sets,best,volume};
    });

  return sessions;
}

function exercisePerformanceCard(exerciseId){
  const ex=state.exercises.find(e=>e.id===exerciseId);
  const history=getExerciseProgressData(exerciseId);
  if(!ex || !history.length){
    return `<div class="empty"><strong>${currentLang==="ca"?"Encara no hi ha dades d'aquest exercici":"Todavía no hay datos de este ejercicio"}</strong>${currentLang==="ca"?"Completa una sessió per començar a veure la progressió.":"Completa una sesión para empezar a ver la progresión."}</div>`;
  }

  const latest=history.at(-1);
  const bestEver=history.reduce((best,item)=>{
    if(!item.best)return best;
    if(!best || item.best.weight>best.weight || (item.best.weight===best.weight && item.best.reps>best.reps)) return item.best;
    return best;
  },null);

  const previous=history.length>1?history.at(-2):null;
  const improvement=latest.best&&previous?.best
    ? (latest.best.weight>previous.best.weight || (latest.best.weight===previous.best.weight && latest.best.reps>previous.best.reps))
    : false;

  const chart=history.slice(-8);
  const maxWeight=Math.max(...chart.map(x=>x.best?.weight||0),0);
  const maxReps=Math.max(...chart.map(x=>x.best?.reps||0),1);
  const weightUnit=latest.best?.weight>0 ? "kg" : "reps";

  return `
    <div class="exercise-progress-head">
      <div>
        <span class="eyebrow">${esc(ex.category||"")}</span>
        <h3>${esc(ex.name)}</h3>
        <p>${esc(ex.muscle_group||ex.equipment||"")}</p>
      </div>
      ${improvement?`<span class="pr-badge">↑ ${currentLang==="ca"?"PROGRÉS":"PROGRESO"}</span>`:""}
    </div>

    <div class="progress-highlight-grid">
      <div class="progress-highlight">
        <span>${currentLang==="ca"?"MILLOR SÈRIE":"MEJOR SERIE"}</span>
        <strong>${bestEver?.weight ? `${bestEver.weight} kg × ${bestEver.reps}` : `${bestEver?.reps||0} reps`}</strong>
        <small>${currentLang==="ca"?"Millor registre":"Mejor registro"}</small>
      </div>
      <div class="progress-highlight">
        <span>${currentLang==="ca"?"ÚLTIMA SESSIÓ":"ÚLTIMA SESIÓN"}</span>
        <strong>${latest.best?.weight ? `${latest.best.weight} kg × ${latest.best.reps}` : `${latest.best?.reps||0} reps`}</strong>
        <small>${new Date(latest.session.workout_date+"T12:00").toLocaleDateString(locale(),{day:"numeric",month:"short",year:"numeric"})}</small>
      </div>
      <div class="progress-highlight">
        <span>${currentLang==="ca"?"VOLUM DE L'ÚLTIMA SESSIÓ":"VOLUMEN ÚLTIMA SESIÓN"}</span>
        <strong>${formatVolume(latest.volume)}</strong>
        <small>kg × reps</small>
      </div>
    </div>

    <div class="exercise-chart-wrap">
      <div class="section-head"><h4>${currentLang==="ca"?"Evolució de la millor sèrie":"Evolución de la mejor serie"}</h4><span>${history.length} ${currentLang==="ca"?"sessions":"sesiones"}</span></div>
      <div class="exercise-chart">
        ${chart.map(item=>{
          const value=item.best?.weight>0 ? item.best.weight : (item.best?.reps||0);
          const pct=weightUnit==="kg" ? (maxWeight?Math.max(10,(value/maxWeight)*100):10) : Math.max(10,(value/maxReps)*100);
          const label=item.best?.weight ? `${item.best.weight} kg` : `${item.best?.reps||0} reps`;
          return `<div class="exercise-chart-col">
            <div class="exercise-chart-value">${esc(label)}</div>
            <div class="exercise-chart-bar" style="height:${pct}%"></div>
            <div class="exercise-chart-date">${new Date(item.session.workout_date+"T12:00").toLocaleDateString(locale(),{day:"numeric",month:"short"})}</div>
          </div>`;
        }).join("")}
      </div>
    </div>

    <div class="exercise-history">
      <div class="section-head"><h4>${currentLang==="ca"?"Últimes sessions":"Últimas sesiones"}</h4><span>${currentLang==="ca"?"millor sèrie":"mejor serie"}</span></div>
      ${[...history].reverse().slice(0,6).map(item=>`
        <div class="exercise-history-row">
          <span>${new Date(item.session.workout_date+"T12:00").toLocaleDateString(locale(),{day:"numeric",month:"short",year:"numeric"})}</span>
          <div class="exercise-history-sets">${item.sets.map(s=>`${Number(s.weight)>0?`${s.weight} kg × `:""}${s.reps}`).join(" · ")}</div>
          <strong>${item.best?.weight ? `${item.best.weight} kg × ${item.best.reps}` : `${item.best?.reps||0} reps`}</strong>
        </div>`).join("")}
    </div>`;
}

function renderExerciseProgress(){
  const trackedIds=[...new Set(state.workoutSets.map(s=>s.exercise_id))];
  const tracked=trackedIds.map(id=>state.exercises.find(e=>e.id===id)).filter(Boolean).sort((a,b)=>a.name.localeCompare(b.name));

  if(!tracked.length){
    return `<div class="card progress-exercise-empty"><div class="empty"><strong>${currentLang==="ca"?"Encara no hi ha progressió d'exercicis":"Todavía no hay progresión de ejercicios"}</strong>${currentLang==="ca"?"Quan completis el teu primer entrenament amb sèries, aquí podràs veure com avances en cada exercici.":"Cuando completes tu primer entrenamiento con series, aquí podrás ver cómo avanzas en cada ejercicio."}</div></div>`;
  }

  if(!state.progressExerciseId || !tracked.some(e=>e.id===state.progressExerciseId)){
    state.progressExerciseId=tracked[0].id;
  }

  return `
    <div class="card exercise-progress-card">
      <div class="card-title">
        <div>
          <span class="eyebrow">${currentLang==="ca"?"FORÇA I PROGRESSIÓ":"FUERZA Y PROGRESIÓN"}</span>
          <h3>${currentLang==="ca"?"Progrés dels exercicis":"Progreso de los ejercicios"}</h3>
        </div>
        <select id="progress-exercise-select" class="progress-exercise-select">
          ${tracked.map(e=>`<option value="${e.id}" ${e.id===state.progressExerciseId?"selected":""}>${esc(e.name)}</option>`).join("")}
        </select>
      </div>
      ${exercisePerformanceCard(state.progressExerciseId)}
    </div>`;
}

function bodyMetricValue(m,metric){
  const map={weight:[m.weight_kg,"kg"],waist:[m.waist_cm,"cm"],chest:[m.chest_cm,"cm"],arm:[m.arm_cm,"cm"],thigh:[m.thigh_cm,"cm"]};
  return map[metric]||[null,""];
}
function bodyMetricChart(metric){
  const data=state.measurements.filter(m=>bodyMetricValue(m,metric)[0]!=null).slice(-14);
  const labels={weight:"Pes",waist:"Cintura",chest:"Pecho",arm:"Braç",thigh:"Muslo"};
  if(!data.length)return `<div class="empty">${currentLang==="ca"?"No hi ha dades per a aquesta mesura.":"No hay datos para esta medida."}</div>`;
  const vals=data.map(m=>Number(bodyMetricValue(m,metric)[0])), min=Math.min(...vals),max=Math.max(...vals),range=max-min||1;
  const points=data.map((m,i)=>{const x=data.length===1?50:(i/(data.length-1))*100;const y=88-((Number(bodyMetricValue(m,metric)[0])-min)/range)*70;return `${x},${y}`}).join(" ");
  return `<div class="body-chart-wrap"><div class="body-chart-value"><strong>${labels[metric]}</strong><span>${numSafe(vals.at(-1),1)} ${bodyMetricValue(data.at(-1),metric)[1]}</span></div><svg class="body-line-chart" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${points}" fill="none" stroke="var(--accent)" stroke-width="2.2" vector-effect="non-scaling-stroke"/><circle cx="${data.length===1?50:100}" cy="${data.length===1?88:88-((vals.at(-1)-min)/range)*70}" r="2.6" fill="var(--accent)"/></svg><div class="chart-axis"><span>${numSafe(vals[0],1)} ${bodyMetricValue(data[0],metric)[1]}</span><span>${numSafe(vals.at(-1),1)} ${bodyMetricValue(data.at(-1),metric)[1]}</span></div></div>`;
}
function numSafe(v,d=0){const n=Number(v);return Number.isFinite(n)?n.toLocaleString(locale(),{maximumFractionDigits:d}):"0"}
function openMeasurementDetail(id){
  const m=state.measurements.find(x=>x.id===id); if(!m)return;
  modal(currentLang==="ca"?"Mesures del dia":"Medidas del día",`<div class="measurement-detail"><div><span>Data</span><strong>${new Date(m.measurement_date+"T12:00").toLocaleDateString(locale(),{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</strong></div><div><span>${currentLang==="ca"?"Pes":"Peso"}</span><strong>${m.weight_kg??"—"} kg</strong></div><div><span>${currentLang==="ca"?"Cintura":"Cintura"}</span><strong>${m.waist_cm??"—"} cm</strong></div><div><span>${currentLang==="ca"?"Pecho":"Pecho"}</span><strong>${m.chest_cm??"—"} cm</strong></div><div><span>${currentLang==="ca"?"Braç":"Brazo"}</span><strong>${m.arm_cm??"—"} cm</strong></div><div><span>${currentLang==="ca"?"Muslo":"Muslo"}</span><strong>${m.thigh_cm??"—"} cm</strong></div></div>`);
}
function renderProgress(){
  const latest=state.measurements[state.measurements.length-1], first=state.measurements[0];
  const diff=latest&&first?Number(latest.weight_kg)-Number(first.weight_kg):0;
  const metric=state.progressMetric||"weight";
  const labels=currentLang==="ca"?{weight:"Pes",waist:"Cintura",chest:"Pecho",arm:"Braç",thigh:"Muslo"}:{weight:"Peso",waist:"Cintura",chest:"Pecho",arm:"Brazo",thigh:"Muslo"};
  const history=[...state.measurements].reverse().slice(0,20);
  $("#view-progress").innerHTML=`
    <div class="metric-grid"><div class="metric"><span>${currentLang==="ca"?"PES ACTUAL":"PESO ACTUAL"}</span><strong>${latest?.weight_kg??"—"} ${latest?"kg":""}</strong></div><div class="metric"><span>${currentLang==="ca"?"CANVI TOTAL":"CAMBIO TOTAL"}</span><strong>${first&&latest?`${diff>0?"+":""}${diff.toFixed(1)} kg`:"—"}</strong></div><div class="metric"><span>${currentLang==="ca"?"SESSIONS":"SESIONES"}</span><strong>${state.sessions.length}</strong></div></div>
    <div class="card progress-body-card" style="margin-top:18px"><div class="card-title"><div><p class="eyebrow">${currentLang==="ca"?"MESURES CORPORALS":"MEDIDAS CORPORALES"}</p><h3>${currentLang==="ca"?"Evolució":"Evolución"}</h3></div><button class="secondary-btn" id="progress-add-weight">+ ${currentLang==="ca"?"Afegir":"Añadir"}</button></div><div class="metric-switcher">${Object.keys(labels).map(k=>`<button class="${metric===k?"active":""}" data-body-metric="${k}">${labels[k]}</button>`).join("")}</div>${bodyMetricChart(metric)}</div>
    <div class="card" style="margin-top:18px"><div class="card-title"><div><p class="eyebrow">${currentLang==="ca"?"HISTORIAL":"HISTORIAL"}</p><h3>${currentLang==="ca"?"Mesures":"Medidas"}</h3></div><span class="muted">${history.length}</span></div><div class="measure-list">${history.map(m=>`<button type="button" class="measure-row measure-row-button" data-measure-id="${esc(m.id)}"><span>${new Date(m.measurement_date+"T12:00").toLocaleDateString(locale())}</span><strong>${m.weight_kg} kg · ${m.waist_cm??"—"} cm</strong><span>›</span></button>`).join("")||`<div class="empty">${currentLang==="ca"?"Encara no hi ha mesures.":"Aún no hay mediciones."}</div>`}</div></div>
    <div style="margin-top:18px">${renderExerciseProgress()}</div>`;
  $("#progress-add-weight")?.addEventListener("click",openMeasurementModal);
  $$('[data-body-metric]').forEach(b=>b.addEventListener("click",()=>{state.progressMetric=b.dataset.bodyMetric;renderProgress()}));
  $$("[data-measure-id]").forEach(b=>b.addEventListener("click",()=>openMeasurementDetail(b.dataset.measureId)));
  $("#progress-exercise-select")?.addEventListener("change",e=>{state.progressExerciseId=e.target.value;renderProgress()});
}

function openMeasurementModal(){
  modal(currentLang==="ca"?"Registrar pes":"Registrar peso",`<div class="form-grid">
    <div class="field"><label>${currentLang==="ca"?"Pes (kg)":"Peso (kg)"}<input id="m-weight" type="number" step="0.1" min="0" value="${state.measurements.at(-1)?.weight_kg||""}" autofocus></label></div>
    <div class="field"><label>${currentLang==="ca"?"Data":"Fecha"}<input id="m-date" type="date" value="${todayISO()}"></label></div>
    <div class="field"><label>Cintura (cm)<input id="m-waist" type="number" step="0.1"></label></div>
    <div class="field"><label>Pecho (cm)<input id="m-chest" type="number" step="0.1"></label></div>
    <div class="field"><label>${currentLang==="ca"?"Braç (cm)":"Brazo (cm)"}<input id="m-arm" type="number" step="0.1"></label></div>
    <div class="field"><label>${currentLang==="ca"?"Muslo (cm)":"Muslo (cm)"}<input id="m-thigh" type="number" step="0.1"></label></div>
  </div>`,`<button class="secondary-btn" id="cancel-measure">${currentLang==="ca"?"Cancel·lar":"Cancelar"}</button><button class="primary-btn" id="save-measure">${currentLang==="ca"?"Desar":"Guardar"}</button>`);
  $("#cancel-measure")?.addEventListener("click",closeModal);
  $("#save-measure")?.addEventListener("click",async()=>{
    const w=parseFloat($("#m-weight").value);if(!Number.isFinite(w))return toast(currentLang==="ca"?"Introdueix un pes vàlid.":"Introduce un peso válido.","error");
    const payload={user_id:state.user.id,measurement_date:$("#m-date").value,weight_kg:w,waist_cm:parseFloat($("#m-waist").value)||null,chest_cm:parseFloat($("#m-chest").value)||null,arm_cm:parseFloat($("#m-arm").value)||null,thigh_cm:parseFloat($("#m-thigh").value)||null};
    const {error}=await db.from("body_measurements").insert(payload);if(error)return toast(error.message,"error");
    closeModal();await loadBaseData();renderAll();toast(currentLang==="ca"?"Mesura desada":"Medición guardada");
  });
}

function renderProfile(){
  const p=state.profile||{};
  $("#view-profile").innerHTML=`
    <div class="two-col">
      <div class="card"><div class="card-title"><h3>Datos personales</h3></div><div class="stack"><div class="field"><label>Nombre<input id="profile-name" value="${esc(p.name||"Nil")}"></label></div><div class="field"><label>Idioma<select id="profile-language"><option value="ca" ${currentLang==="ca"?"selected":""}>Català</option><option value="es" ${currentLang==="es"?"selected":""}>Castellà</option></select></label></div><div class="field"><label>Altura (cm)<input id="profile-height" type="number" step="0.1" value="${p.height_cm||""}"></label></div><div class="notice">Cuenta: ${esc(state.user.email||"")}</div><button class="primary-btn" id="save-profile">Guardar cambios</button></div></div>
      <div class="card"><div class="card-title"><h3>Tu cuenta</h3></div><div class="measure-list"><div class="measure-row"><span>Email</span><strong>${esc(state.user.email||"")}</strong></div><div class="measure-row"><span>Entrenamientos</span><strong>${state.sessions.length}</strong></div><div class="measure-row"><span>Rutinas</span><strong>${state.routines.length}</strong></div><div class="measure-row"><span>Ejercicios disponibles</span><strong>${state.exercises.length}</strong></div></div></div>
    </div>`;
  $("#profile-language")?.addEventListener("change",e=>setLanguage(e.target.value));
  $("#save-profile").onclick=async()=>{
    const {error}=await db.from("profiles").update({name:$("#profile-name").value.trim(),height_cm:parseFloat($("#profile-height").value)||null}).eq("id",state.user.id);
    if(error)return toast(error.message,"error");await loadBaseData();renderAll();toast("Perfil actualizado");
  };
}

init();
