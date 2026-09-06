/* Fitness Tracker · Nutrition module
   Vanilla JS. Uses Supabase for personal foods/entries and Open Food Facts
   for barcode lookup. Generic foods are seeded by nutrition.sql.
*/
const nutritionState = {
  foods: [],
  entries: [],
  date: todayISO(),
  scannerStream: null,
  scannerTimer: null,
  selectedFood: null,
  recentFoodIds: []
};

const NMEALS = [
  ["breakfast","Esmorzar","Desayuno"],
  ["lunch","Dinar","Comida"],
  ["snack","Berenar","Merienda"],
  ["dinner","Sopar","Cena"],
  ["extra","Extres","Extras"]
];

function nt(key){
  const ca = {
    nutrition:"Nutrició", nutritionSubtitle:"Controla què menges i consulta el resum del dia.",
    today:"Avui", yesterday:"Ahir", chooseDate:"Tria un dia",
    calories:"Calories", protein:"Proteïnes", carbs:"Hidrats de carboni", fat:"Greixos",
    fiber:"Fibra", sugar:"Sucres", salt:"Sal", saturatedFat:"Greixos saturats",
    breakfast:"Esmorzar", lunch:"Dinar", snack:"Berenar", dinner:"Sopar", extra:"Extres",
    addFood:"Afegir aliment", searchFood:"Buscar aliment...", scanBarcode:"Escanejar codi de barres",
    myFoods:"Els meus aliments", genericFoods:"Aliments genèrics", recentFoods:"Recents",
    noFoods:"No hi ha aliments aquí encara.", noEntries:"Encara no has registrat res.",
    quantity:"Quantitat", grams:"grams", units:"unitats", ml:"ml", add:"Afegir",
    edit:"Editar", delete:"Eliminar", cancel:"Cancel·lar", save:"Desar",
    createFood:"Crear aliment", editFood:"Editar aliment", productFound:"Producte trobat",
    saveToFoods:"Guardar als meus aliments", notFound:"Producte no trobat",
    barcode:"Codi de barres", brand:"Marca", name:"Nom", category:"Categoria",
    nutritionPer100:"Valors per 100 g", manualBarcode:"Escriure codi de barres",
    scanHint:"Apunta la càmera al codi de barres.", cameraUnavailable:"La càmera no està disponible en aquest navegador.",
    scannerUnsupported:"Aquest navegador no té lector de codis integrat. Pots escriure el codi manualment.",
    openCamera:"Obrir càmera", close:"Tancar", found:"Producte trobat",
    saved:"Aliment desat", entryAdded:"Aliment afegit", entryDeleted:"Entrada eliminada",
    foodDeleted:"Aliment eliminat", invalidQuantity:"Introdueix una quantitat vàlida.",
    missingName:"Introdueix un nom.", apiError:"No s'ha pogut consultar Open Food Facts.",
    manual:"Manual", fromOpenFood:"Open Food Facts", perUnit:"Per unitat",
    dayTotal:"Total del dia", remaining:"registrat", mealTotal:"Total",
    editEntry:"Editar consum", confirmDelete:"Eliminar aquest registre?",
    confirmFoodDelete:"Eliminar aquest aliment del teu catàleg?",
    noNutritionData:"Aquest producte no té prou informació nutricional.",
    kcal:"kcal", unit:"unitat", searchOrScan:"Busca, escaneja o tria un aliment.",
    addManualProduct:"Crear aliment manualment", addMeal:"Afegir àpat", manualMealTitle:"Àpat manual", source:"Font",
    back:"Enrere", productSaved:"Producte afegit al teu catàleg",
    scannerPermission:"Permet l'accés a la càmera per escanejar el codi.",
    weight:"Pes", carbsShort:"HC", fatShort:"Greixos"
  };
  const es = {
    nutrition:"Nutrición", nutritionSubtitle:"Controla lo que comes y consulta el resumen del día.",
    today:"Hoy", yesterday:"Ayer", chooseDate:"Elige un día",
    calories:"Calorías", protein:"Proteínas", carbs:"Carbohidratos", fat:"Grasas",
    fiber:"Fibra", sugar:"Azúcares", salt:"Sal", saturatedFat:"Grasas saturadas",
    breakfast:"Desayuno", lunch:"Comida", snack:"Merienda", dinner:"Cena", extra:"Extras",
    addFood:"Añadir alimento", searchFood:"Buscar alimento...", scanBarcode:"Escanear código de barras",
    myFoods:"Mis alimentos", genericFoods:"Alimentos genéricos", recentFoods:"Recientes",
    noFoods:"Todavía no hay alimentos aquí.", noEntries:"Todavía no has registrado nada.",
    quantity:"Cantidad", grams:"gramos", units:"unidades", ml:"ml", add:"Añadir",
    edit:"Editar", delete:"Eliminar", cancel:"Cancelar", save:"Guardar",
    createFood:"Crear alimento", editFood:"Editar alimento", productFound:"Producto encontrado",
    saveToFoods:"Guardar en mis alimentos", notFound:"Producto no encontrado",
    barcode:"Código de barras", brand:"Marca", name:"Nombre", category:"Categoría",
    nutritionPer100:"Valores por 100 g", manualBarcode:"Escribir código de barras",
    scanHint:"Apunta la cámara al código de barras.", cameraUnavailable:"La cámara no está disponible en este navegador.",
    scannerUnsupported:"Este navegador no tiene lector de códigos integrado. Puedes escribir el código manualmente.",
    openCamera:"Abrir cámara", close:"Cerrar", found:"Producto encontrado",
    saved:"Alimento guardado", entryAdded:"Alimento añadido", entryDeleted:"Entrada eliminada",
    foodDeleted:"Alimento eliminado", invalidQuantity:"Introduce una cantidad válida.",
    missingName:"Introduce un nombre.", apiError:"No se ha podido consultar Open Food Facts.",
    manual:"Manual", fromOpenFood:"Open Food Facts", perUnit:"Por unidad",
    dayTotal:"Total del día", remaining:"registrado", mealTotal:"Total",
    editEntry:"Editar consumo", confirmDelete:"¿Eliminar este registro?",
    confirmFoodDelete:"¿Eliminar este alimento de tu catálogo?",
    noNutritionData:"Este producto no tiene suficiente información nutricional.",
    kcal:"kcal", unit:"unidad", searchOrScan:"Busca, escanea o elige un alimento.",
    addManualProduct:"Crear alimento manualmente", addMeal:"Añadir comida", manualMealTitle:"Comida manual", source:"Fuente",
    back:"Atrás", productSaved:"Producto añadido a tu catálogo",
    scannerPermission:"Permite el acceso a la cámara para escanear el código.",
    weight:"Peso", carbsShort:"HC", fatShort:"Grasas"
  };
  return (currentLang==="ca"?ca:es)[key] || key;
}

function nutritionLocaleMeal(type){
  const m=NMEALS.find(x=>x[0]===type); return m ? (currentLang==="ca"?m[1]:m[2]) : type;
}

function nutritionNum(v, decimals=0){
  const n=Number(v);
  return Number.isFinite(n) ? n.toLocaleString(locale(),{maximumFractionDigits:decimals}) : "0";
}

function nutritionKcal(entry){
  if(entry.food_id==null && entry.custom_kcal!=null) return Number(entry.custom_kcal||0)*Number(entry.quantity||1);
  return Number(entry.grams||0)*Number(entry.nutrition_foods?.kcal_100g||0)/100;
}
function nutritionMacros(entries){
  return entries.reduce((a,e)=>{
    if(e.food_id==null && e.custom_kcal!=null){
      const q=Number(e.quantity||1);
      a.kcal+=Number(e.custom_kcal||0)*q;a.protein+=Number(e.custom_protein||0)*q;a.carbs+=Number(e.custom_carbs||0)*q;a.fat+=Number(e.custom_fat||0)*q;a.fiber+=Number(e.custom_fiber||0)*q;a.sugar+=Number(e.custom_sugar||0)*q;a.salt+=Number(e.custom_salt||0)*q;a.saturated+=Number(e.custom_saturated||0)*q;return a;
    }
    const f=e.nutrition_foods||{},factor=Number(e.grams||0)/100;
    a.kcal+=Number(f.kcal_100g||0)*factor;a.protein+=Number(f.protein_100g||0)*factor;a.carbs+=Number(f.carbs_100g||0)*factor;a.fat+=Number(f.fat_100g||0)*factor;a.fiber+=Number(f.fiber_100g||0)*factor;a.sugar+=Number(f.sugar_100g||0)*factor;a.salt+=Number(f.salt_100g||0)*factor;a.saturated+=Number(f.saturated_fat_100g||0)*factor;return a;
  },{kcal:0,protein:0,carbs:0,fat:0,fiber:0,sugar:0,salt:0,saturated:0});
}

async function loadNutritionData(){
  if(!state.user) return;
  const uid=state.user.id;
  const recentDate=new Date(); recentDate.setDate(recentDate.getDate()-30);
  const recentISO=iso(recentDate);
  const [foods,entries,recent]=await Promise.all([
    db.from("nutrition_foods").select("*").or(`is_generic.eq.true,user_id.eq.${uid}`).order("name"),
    db.from("nutrition_entries").select("*, nutrition_foods(*)").eq("user_id",uid).eq("entry_date",nutritionState.date).order("created_at"),
    db.from("nutrition_entries").select("food_id,created_at").eq("user_id",uid).gte("entry_date",recentISO).order("created_at",{ascending:false}).limit(100)
  ]);
  if(foods.error){console.warn("Nutrition foods:",foods.error.message); nutritionState.foods=[]}
  else nutritionState.foods=foods.data||[];
  if(entries.error){console.warn("Nutrition entries:",entries.error.message); nutritionState.entries=[]}
  else nutritionState.entries=entries.data||[];
  nutritionState.recentFoodIds=[...new Set((recent.data||[]).map(x=>x.food_id))];
}

function nutritionFoodLabel(f){
  return f.brand ? `${f.name} · ${f.brand}` : f.name;
}
function nutritionUnitLabel(f){
  if(f.default_unit==="unit") return `${nt("unit")} · ${nutritionNum(f.unit_grams,0)} g`;
  return f.default_unit==="ml" ? "ml" : "g";
}

function nutritionFoodCard(f, action="add"){
  const personal=!f.is_generic;
  return `<button type="button" class="nutrition-food-card" data-food-id="${esc(f.id)}" data-action="${action}">
    <span class="nutrition-food-icon">${personal?"★":"○"}</span>
    <span class="nutrition-food-main"><strong>${esc(nutritionFoodLabel(f))}</strong><small>${esc(f.category||nt("genericFoods"))}${f.barcode?` · ${esc(f.barcode)}`:""}</small></span>
    <span class="nutrition-food-kcal">${nutritionNum(f.kcal_100g)}<small>${nt("kcal")}/100g</small></span>
  </button>`;
}

function renderNutrition(){
  const view=$("#view-nutrition"); if(!view) return;
  const totals=nutritionMacros(nutritionState.entries);
  const pct=(value,max)=>max?Math.min(100,(value/max)*100):0;
  const meals=NMEALS.map(m=>{
    const entries=nutritionState.entries.filter(e=>e.meal_type===m[0]);
    const total=nutritionMacros(entries);
    return `<section class="nutrition-meal">
      <div class="nutrition-meal-head"><div><span class="meal-dot"></span><h3>${nutritionLocaleMeal(m[0])}</h3></div><strong>${nutritionNum(total.kcal)} ${nt("kcal")}</strong></div>
      <div class="nutrition-entry-list">${entries.map(nutritionEntryRow).join("") || `<div class="nutrition-empty">${nt("noEntries")}</div>`}</div>
      <button class="nutrition-add-meal" data-meal="${m[0]}">+ ${nt("addFood")}</button>
    </section>`;
  }).join("");

  view.innerHTML=`
    <div class="nutrition-hero">
      <div><p class="eyebrow">${nt("today").toUpperCase()}</p><h3>${nt("nutrition")}</h3><p>${nt("nutritionSubtitle")}</p></div>
      <div class="nutrition-date"><button class="icon-btn" id="nutrition-prev">‹</button><input type="date" id="nutrition-date" value="${nutritionState.date}"><button class="icon-btn" id="nutrition-next">›</button></div>
    </div>

    <div class="nutrition-summary card">
      <div class="nutrition-summary-top"><div><span class="label">${nt("dayTotal")}</span><strong>${nutritionNum(totals.kcal)} <small>${nt("kcal")}</small></strong></div><span class="nutrition-entry-count">${nutritionState.entries.length} ${nt("remaining")}</span></div>
      <div class="nutrition-macro-grid">
        <div><span>${nt("protein")}</span><strong>${nutritionNum(totals.protein,1)} g</strong><i><b style="width:${pct(totals.protein,150)}%"></b></i></div>
        <div><span>${nt("carbs")}</span><strong>${nutritionNum(totals.carbs,1)} g</strong><i><b style="width:${pct(totals.carbs,250)}%"></b></i></div>
        <div><span>${nt("fat")}</span><strong>${nutritionNum(totals.fat,1)} g</strong><i><b style="width:${pct(totals.fat,75)}%"></b></i></div>
        <div><span>${nt("fiber")}</span><strong>${nutritionNum(totals.fiber,1)} g</strong><i><b style="width:${pct(totals.fiber,30)}%"></b></i></div>
      </div>
      <div class="nutrition-secondary"><span>${nt("sugar")} <strong>${nutritionNum(totals.sugar,1)} g</strong></span><span>${nt("salt")} <strong>${nutritionNum(totals.salt,1)} g</strong></span><span>${nt("saturatedFat")} <strong>${nutritionNum(totals.saturated,1)} g</strong></span></div>
    </div>

    <div class="section-head nutrition-section-title"><h3>${nt("today")}</h3><span>${fmtDate(parseISODate(nutritionState.date))}</span></div>
    <div class="nutrition-meals">${meals}</div>
  `;

  $("#nutrition-date").onchange=async e=>{
    nutritionState.date=e.target.value||todayISO();
    await loadNutritionData(); renderNutrition();
  };
  $("#nutrition-prev").onclick=()=>nutritionChangeDate(-1);
  $("#nutrition-next").onclick=()=>nutritionChangeDate(1);
  $$(".nutrition-add-meal").forEach(b=>b.onclick=()=>openNutritionFoodPicker(b.dataset.meal));
  $$(".nutrition-entry",view).forEach(row=>{
    row.querySelector(".nutrition-entry-edit")?.addEventListener("click",()=>openNutritionEntryModal(row.dataset.id));
    row.querySelector(".nutrition-entry-delete")?.addEventListener("click",()=>deleteNutritionEntry(row.dataset.id));
  });
}

async function nutritionChangeDate(delta){
  const d=parseISODate(nutritionState.date); d.setDate(d.getDate()+delta);
  nutritionState.date=iso(d); await loadNutritionData(); renderNutrition();
}

function nutritionEntryRow(e){
  const f=e.nutrition_foods||{}, isCustom=e.food_id==null && e.custom_kcal!=null;
  const kcal=nutritionKcal(e);
  const qty=isCustom?"":(e.unit==="unit"?`${nutritionNum(e.quantity,2)} ${Number(e.quantity)===1?nt("unit"):nt("units")}`:`${nutritionNum(e.quantity,2)} ${e.unit}`);
  const protein=isCustom?Number(e.custom_protein||0):Number(f.protein_100g||0)*Number(e.grams||0)/100;
  const carbs=isCustom?Number(e.custom_carbs||0):Number(f.carbs_100g||0)*Number(e.grams||0)/100;
  return `<div class="nutrition-entry" data-id="${esc(e.id)}">
    <div class="nutrition-entry-icon">${f.image_url?`<img src="${esc(f.image_url)}" alt="">`:"🍽"}</div>
    <div class="nutrition-entry-main"><strong>${esc(isCustom?e.custom_name:(f.name||"Aliment"))}</strong><small>${qty}${qty?" · ":""}${nutritionNum(kcal)} ${nt("kcal")}</small></div>
    <div class="nutrition-entry-macros"><span>${nutritionNum(protein,1)}g P</span><span>${nutritionNum(carbs,1)}g HC</span></div>
    <button class="icon-btn nutrition-entry-edit" aria-label="${nt("edit")}">✎</button>
    <button class="icon-btn danger-icon nutrition-entry-delete" aria-label="${nt("delete")}">×</button>
  </div>`;
}

function openNutritionFoodPicker(mealType){
  const recentIds=nutritionState.recentFoodIds;
  modal(nt("addFood"),`
    <div class="nutrition-picker">
      <div class="nutrition-picker-actions">
        <button type="button" class="primary-btn nutrition-scan-btn" id="nutrition-scan">${nt("scanBarcode")}</button>
        <button type="button" class="secondary-btn" id="nutrition-manual">${nt("manualBarcode")}</button>
      </div>
      <input id="nutrition-food-search" class="nutrition-search" placeholder="${nt("searchFood")}">
      <div class="nutrition-picker-section"><span>${nt("recentFoods")}</span><div id="nutrition-recent-list" class="nutrition-food-list"></div></div>
      <div class="nutrition-picker-section"><span>${nt("myFoods")}</span><div id="nutrition-personal-list" class="nutrition-food-list"></div></div>
      <div class="nutrition-picker-section"><span>${nt("genericFoods")}</span><div id="nutrition-generic-list" class="nutrition-food-list"></div></div>
      <button type="button" class="ghost-btn full" id="nutrition-create">${nt("addManualProduct")}</button><button type="button" class="secondary-btn full" id="nutrition-quick-meal">+ ${nt("addMeal")}</button>
      <button type="button" class="ghost-btn full" id="nutrition-manage">${currentLang==="ca"?"Gestionar els meus aliments":"Gestionar mis alimentos"}</button>
    </div>`);
  const renderLists=(q="")=>{
    const query=q.trim().toLowerCase();
    const personal=nutritionState.foods.filter(f=>!f.is_generic&&nutritionFoodLabel(f).toLowerCase().includes(query));
    const generic=nutritionState.foods.filter(f=>f.is_generic&&f.name.toLowerCase().includes(query));
    const recent=recentIds.map(id=>nutritionState.foods.find(f=>f.id===id)).filter(Boolean).filter(f=>nutritionFoodLabel(f).toLowerCase().includes(query));
    $("#nutrition-recent-list").innerHTML=recent.slice(0,6).map(f=>nutritionFoodCard(f)).join("")||`<div class="nutrition-empty">${nt("noFoods")}</div>`;
    $("#nutrition-personal-list").innerHTML=personal.slice(0,12).map(f=>nutritionFoodCard(f)).join("")||`<div class="nutrition-empty">${nt("noFoods")}</div>`;
    $("#nutrition-generic-list").innerHTML=generic.slice(0,20).map(f=>nutritionFoodCard(f)).join("")||`<div class="nutrition-empty">${nt("noFoods")}</div>`;
    $$(".nutrition-food-card").forEach(b=>b.onclick=()=>openNutritionQuantityModal(b.dataset.foodId,mealType));
  };
  renderLists();
  $("#nutrition-food-search").oninput=e=>renderLists(e.target.value);
  $("#nutrition-scan").onclick=()=>openBarcodeScanner(mealType);
  $("#nutrition-manual").onclick=()=>openBarcodeLookupModal(mealType);
  $("#nutrition-create").onclick=()=>openNutritionFoodEditor(mealType,null);
  $("#nutrition-quick-meal").onclick=()=>openNutritionQuickMeal(mealType);
  $("#nutrition-manage").onclick=()=>openNutritionFoodManager(mealType);
}

function openNutritionFoodManager(mealType){
  const foods=nutritionState.foods.filter(f=>!f.is_generic);
  modal(currentLang==="ca"?"Els meus aliments":"Mis alimentos",`
    <div class="nutrition-food-manager">
      ${foods.map(f=>`<div class="nutrition-manager-row" data-food-id="${esc(f.id)}">
        <div><strong>${esc(nutritionFoodLabel(f))}</strong><small>${nutritionNum(f.kcal_100g)} ${nt("kcal")}/100g${f.barcode?` · ${esc(f.barcode)}`:""}</small></div>
        <div><button type="button" class="icon-btn nutrition-manager-edit">✎</button><button type="button" class="icon-btn danger-icon nutrition-manager-delete">×</button></div>
      </div>`).join("") || `<div class="nutrition-empty">${nt("noFoods")}</div>`}
    </div>`);
  $$(".nutrition-manager-edit").forEach(b=>b.onclick=()=>{
    const id=b.closest("[data-food-id]").dataset.foodId;
    openNutritionFoodEditor(mealType,id);
  });
  $$(".nutrition-manager-delete").forEach(b=>b.onclick=()=>{
    const id=b.closest("[data-food-id]").dataset.foodId;
    deleteNutritionFood(id);
  });
}

function openNutritionQuantityModal(foodId,mealType,entryId=null){
  const f=nutritionState.foods.find(x=>x.id===foodId);
  if(!f)return;
  const existing=entryId?nutritionState.entries.find(x=>x.id===entryId):null;
  const defaultQty=existing?.quantity || (f.default_unit==="unit"?1:100);
  const defaultUnit=existing?.unit || f.default_unit || "g";
  modal(existing?nt("editEntry"):nutritionFoodLabel(f),`
    <div class="nutrition-quantity-card">
      <div class="nutrition-selected-food"><strong>${esc(nutritionFoodLabel(f))}</strong><span>${nutritionNum(f.kcal_100g)} ${nt("kcal")}/100g · ${nutritionNum(f.protein_100g,1)}g P</span></div>
      <div class="form-grid">
        <div class="field"><label>${nt("quantity")}<input id="nutrition-qty" type="number" min="0.1" step="0.1" value="${defaultQty}"></label></div>
        <div class="field"><label>Unit<select id="nutrition-unit">
          <option value="g" ${defaultUnit==="g"?"selected":""}>g</option>
          <option value="ml" ${defaultUnit==="ml"?"selected":""}>ml</option>
          <option value="unit" ${defaultUnit==="unit"?"selected":""}>${nt("units")}</option>
        </select></label></div>
      </div>
      <div id="nutrition-live-preview" class="nutrition-live-preview"></div>
    </div>`,
    `<button class="secondary-btn" id="nutrition-cancel">${nt("cancel")}</button><button class="primary-btn" id="nutrition-save-entry">${nt("add")}</button>`);
  const preview=()=>{
    const qty=Number($("#nutrition-qty").value)||0, unit=$("#nutrition-unit").value;
    const grams=unit==="unit"?(qty*Number(f.unit_grams||100)):qty;
    const factor=grams/100;
    $("#nutrition-live-preview").innerHTML=`<strong>${nutritionNum(Number(f.kcal_100g||0)*factor)} ${nt("kcal")}</strong><span>${nutritionNum(Number(f.protein_100g||0)*factor,1)}g ${nt("protein")} · ${nutritionNum(Number(f.carbs_100g||0)*factor,1)}g ${nt("carbs")} · ${nutritionNum(Number(f.fat_100g||0)*factor,1)}g ${nt("fat")}</span>`;
  };
  $("#nutrition-qty").oninput=preview; $("#nutrition-unit").onchange=preview; preview();
  $("#nutrition-cancel").onclick=closeModal;
  $("#nutrition-save-entry").onclick=async()=>{
    const qty=Number($("#nutrition-qty").value)||0, unit=$("#nutrition-unit").value;
    if(qty<=0)return toast(nt("invalidQuantity"),"error");
    const grams=unit==="unit"?(qty*Number(f.unit_grams||100)):qty;
    const payload={user_id:state.user.id,food_id:f.id,meal_type:mealType,entry_date:nutritionState.date,quantity:qty,unit,grams};
    const result=existing
      ? await db.from("nutrition_entries").update(payload).eq("id",existing.id).eq("user_id",state.user.id)
      : await db.from("nutrition_entries").insert(payload);
    if(result.error)return toast(result.error.message,"error");
    closeModal(); await loadNutritionData(); renderNutrition(); toast(existing?nt("saved"):nt("entryAdded"));
  };
}

async function deleteNutritionEntry(id){
  modal(nt("delete"),`<div class="notice">${nt("confirmDelete")}</div>`,
    `<button class="secondary-btn" id="nutrition-confirm-cancel">${nt("cancel")}</button><button class="danger-btn" id="nutrition-confirm-delete">${nt("delete")}</button>`);
  $("#nutrition-confirm-cancel").onclick=closeModal;
  $("#nutrition-confirm-delete").onclick=async()=>{
    const {error}=await db.from("nutrition_entries").delete().eq("id",id).eq("user_id",state.user.id);
    if(error)return toast(error.message,"error");
    closeModal(); await loadNutritionData(); renderNutrition(); toast(nt("entryDeleted"));
  };
}

function openNutritionEntryModal(id){
  const e=nutritionState.entries.find(x=>x.id===id); if(!e)return;
  openNutritionQuantityModal(e.food_id,e.meal_type,id);
}

function openNutritionQuickMeal(mealType,existing=null){
  const p=existing||{};
  modal(nt("manualMealTitle"),`<div class="form-grid">
    <div class="field wide"><label>${nt("name")}<input id="quick-name" value="${esc(p.custom_name||"")}" required></label></div>
    <div class="field"><label>${nt("calories")} (kcal)<input id="quick-kcal" type="number" step="1" value="${p.custom_kcal??""}"></label></div>
    <div class="field"><label>${nt("protein")} (g)<input id="quick-protein" type="number" step="0.1" value="${p.custom_protein??""}"></label></div>
    <div class="field"><label>${nt("carbs")} (g)<input id="quick-carbs" type="number" step="0.1" value="${p.custom_carbs??""}"></label></div>
    <div class="field"><label>${nt("fat")} (g)<input id="quick-fat" type="number" step="0.1" value="${p.custom_fat??""}"></label></div>
    <div class="field"><label>${nt("fiber")} (g)<input id="quick-fiber" type="number" step="0.1" value="${p.custom_fiber??""}"></label></div>
    <div class="field"><label>${nt("sugar")} (g)<input id="quick-sugar" type="number" step="0.1" value="${p.custom_sugar??""}"></label></div>
    <div class="field"><label>${nt("salt")} (g)<input id="quick-salt" type="number" step="0.01" value="${p.custom_salt??""}"></label></div>
    <div class="field"><label>${nt("saturatedFat")} (g)<input id="quick-sat" type="number" step="0.1" value="${p.custom_saturated??""}"></label></div>
  </div>`,`<button class="secondary-btn" id="quick-cancel">${nt("cancel")}</button><button class="primary-btn" id="quick-save">${nt("add")}</button>`);
  $("#quick-cancel").onclick=closeModal;
  $("#quick-save").onclick=async()=>{
    const name=$("#quick-name").value.trim(), kcal=Number($("#quick-kcal").value)||0;if(!name||kcal<=0)return toast(nt("missingName"),"error");
    const payload={user_id:state.user.id,food_id:null,meal_type:mealType,entry_date:nutritionState.date,quantity:1,unit:"unit",grams:1,custom_name:name,custom_kcal:kcal,custom_protein:Number($("#quick-protein").value)||0,custom_carbs:Number($("#quick-carbs").value)||0,custom_fat:Number($("#quick-fat").value)||0,custom_fiber:Number($("#quick-fiber").value)||0,custom_sugar:Number($("#quick-sugar").value)||0,custom_salt:Number($("#quick-salt").value)||0,custom_saturated:Number($("#quick-sat").value)||0};
    const {error}=await db.from("nutrition_entries").insert(payload);if(error)return toast(error.message,"error");closeModal();await loadNutritionData();renderNutrition();toast(nt("entryAdded"));
  };
}

function openNutritionFoodEditor(mealType,foodId,product=null){
  const existing=foodId?nutritionState.foods.find(f=>f.id===foodId):null;
  const p=product||existing||{};
  modal(existing?nt("editFood"):nt("createFood"),`
    <div class="form-grid">
      <div class="field wide"><label>${nt("name")}<input id="food-name" value="${esc(p.name||"")}"></label></div>
      <div class="field"><label>${nt("brand")}<input id="food-brand" value="${esc(p.brand||"")}"></label></div>
      <div class="field"><label>${nt("category")}<input id="food-category" value="${esc(p.category||"")}" placeholder="General"></label></div>
      <div class="field"><label>${nt("barcode")}<input id="food-barcode" value="${esc(p.barcode||"")}"></label></div>
      <div class="field wide"><label>${nt("nutritionPer100")}</label></div>
      <div class="field"><label>${nt("calories")}<input id="food-kcal" type="number" step="0.1" value="${p.kcal_100g??""}"></label></div>
      <div class="field"><label>${nt("protein")}<input id="food-protein" type="number" step="0.1" value="${p.protein_100g??""}"></label></div>
      <div class="field"><label>${nt("carbs")}<input id="food-carbs" type="number" step="0.1" value="${p.carbs_100g??""}"></label></div>
      <div class="field"><label>${nt("fat")}<input id="food-fat" type="number" step="0.1" value="${p.fat_100g??""}"></label></div>
      <div class="field"><label>${nt("fiber")}<input id="food-fiber" type="number" step="0.1" value="${p.fiber_100g??""}"></label></div>
      <div class="field"><label>${nt("sugar")}<input id="food-sugar" type="number" step="0.1" value="${p.sugar_100g??""}"></label></div>
      <div class="field"><label>${nt("salt")}<input id="food-salt" type="number" step="0.01" value="${p.salt_100g??""}"></label></div>
      <div class="field"><label>${nt("saturatedFat")}<input id="food-sat" type="number" step="0.1" value="${p.saturated_fat_100g??""}"></label></div>
      <div class="field"><label>Unitat per defecte<select id="food-unit"><option value="g" ${p.default_unit==="g"?"selected":""}>g</option><option value="ml" ${p.default_unit==="ml"?"selected":""}>ml</option><option value="unit" ${p.default_unit==="unit"?"selected":""}>${nt("units")}</option></select></label></div>
      <div class="field"><label>Grams per unit<input id="food-unit-grams" type="number" step="1" value="${p.unit_grams||""}"></label></div>
    </div>`,
    `<button class="secondary-btn" id="food-editor-cancel">${nt("cancel")}</button><button class="primary-btn" id="food-editor-save">${nt("save")}</button>`);
  $("#food-editor-cancel").onclick=closeModal;
  $("#food-editor-save").onclick=async()=>{
    const name=$("#food-name").value.trim(); if(!name)return toast(nt("missingName"),"error");
    const payload={
      user_id:state.user.id, is_generic:false, name, brand:$("#food-brand").value.trim()||null,
      category:$("#food-category").value.trim()||null, barcode:$("#food-barcode").value.trim()||null,
      source:p.source||"manual", source_url:p.source_url||null, image_url:p.image_url||null,
      kcal_100g:Number($("#food-kcal").value)||0, protein_100g:Number($("#food-protein").value)||0,
      carbs_100g:Number($("#food-carbs").value)||0, fat_100g:Number($("#food-fat").value)||0,
      fiber_100g:Number($("#food-fiber").value)||0, sugar_100g:Number($("#food-sugar").value)||0,
      salt_100g:Number($("#food-salt").value)||0, saturated_fat_100g:Number($("#food-sat").value)||0,
      default_unit:$("#food-unit").value, unit_grams:Number($("#food-unit-grams").value)||null
    };
    const result=existing
      ? await db.from("nutrition_foods").update(payload).eq("id",existing.id).eq("user_id",state.user.id)
      : await db.from("nutrition_foods").insert(payload);
    if(result.error)return toast(result.error.message,"error");
    closeModal(); await loadNutritionData(); renderNutrition(); toast(existing?nt("saved"):nt("saved"));
  };
}

async function lookupOpenFoodFacts(barcode){
  const code=String(barcode||"").replace(/\D/g,"");
  if(code.length<7)return {error:"invalid"};
  const url=`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=code,product_name,product_name_ca,product_name_es,brands,categories_tags,nutriments,image_front_url,quantity`;
  try{
    const res=await fetch(url,{headers:{"Accept":"application/json"}});
    if(!res.ok) return {error:"api"};
    const data=await res.json();
    if(data.status!==1 || !data.product) return {error:"notfound",code};
    const p=data.product, n=p.nutriments||{};
    const name=p.product_name_ca||p.product_name_es||p.product_name||"Producte";
    const category=(p.categories_tags||[]).find(x=>x&&x.includes(":"))?.split(":").pop()?.replace(/-/g," ")||null;
    const kcal=n["energy-kcal_100g"] ?? (Number(n["energy_100g"]||0)/4.184);
    return {product:{
      name,brand:p.brands||null,barcode:p.code||code,category,
      kcal_100g:Number(kcal)||0,protein_100g:Number(n.proteins_100g)||0,
      carbs_100g:Number(n.carbohydrates_100g)||0,fat_100g:Number(n.fat_100g)||0,
      fiber_100g:Number(n.fiber_100g)||0,sugar_100g:Number(n.sugars_100g)||0,
      salt_100g:Number(n.salt_100g)||0,saturated_fat_100g:Number(n["saturated-fat_100g"])||0,
      default_unit:"g",unit_grams:null,source:"openfoodfacts",
      source_url:`https://world.openfoodfacts.org/product/${p.code||code}`,image_url:p.image_front_url||null
    }};
  }catch(err){console.warn(err);return {error:"api"}}
}

function openBarcodeLookupModal(mealType){
  modal(nt("manualBarcode"),`
    <div class="barcode-manual">
      <div class="barcode-icon">▥</div>
      <p>${nt("scannerUnsupported")}</p>
      <div class="field"><label>${nt("barcode")}<input id="manual-barcode" inputmode="numeric" autocomplete="off" placeholder="8412345678901" autofocus></label></div>
    </div>`,
    `<button class="secondary-btn" id="manual-barcode-cancel">${nt("cancel")}</button><button class="primary-btn" id="manual-barcode-search">${nt("searchFood")}</button>`);
  $("#manual-barcode-cancel").onclick=closeModal;
  $("#manual-barcode-search").onclick=async()=>{
    const code=$("#manual-barcode").value.trim(); if(code.length<7)return toast(nt("invalidQuantity"),"error");
    const result=await lookupOpenFoodFacts(code);
    if(result.error==="notfound")return openNutritionFoodEditor(mealType,null,{name:"",barcode:code});
    if(result.error)return toast(nt("apiError"),"error");
    openNutritionProductFoundModal(mealType,result.product);
  };
}

function openNutritionProductFoundModal(mealType,product){
  modal(nt("productFound"),`
    <div class="nutrition-product-preview">
      ${product.image_url?`<img src="${esc(product.image_url)}" alt="">`:"<div class=\"nutrition-product-placeholder\">▣</div>"}
      <div><span class="eyebrow">${nt("fromOpenFood")}</span><h3>${esc(product.name)}</h3><p>${esc(product.brand||"")}</p></div>
    </div>
    <div class="nutrition-api-macros"><div><strong>${nutritionNum(product.kcal_100g)}</strong><span>${nt("kcal")}/100g</span></div><div><strong>${nutritionNum(product.protein_100g,1)}g</strong><span>${nt("protein")}</span></div><div><strong>${nutritionNum(product.carbs_100g,1)}g</strong><span>${nt("carbsShort")}</span></div><div><strong>${nutritionNum(product.fat_100g,1)}g</strong><span>${nt("fatShort")}</span></div></div>`,
    `<button class="secondary-btn" id="product-edit">${nt("edit")}</button><button class="primary-btn" id="product-save">${nt("saveToFoods")}</button>`);
  $("#product-edit").onclick=()=>openNutritionFoodEditor(mealType,null,product);
  $("#product-save").onclick=async()=>{
    const {data,error}=await db.from("nutrition_foods").insert({...product,user_id:state.user.id,is_generic:false}).select().single();
    if(error){
      if(error.code==="23505") {
        const existing=nutritionState.foods.find(f=>f.barcode===product.barcode);
        if(existing){closeModal();return openNutritionQuantityModal(existing.id,mealType);}
      }
      return toast(error.message,"error");
    }
    await loadNutritionData(); closeModal(); toast(nt("productSaved")); openNutritionQuantityModal(data.id,mealType);
  };
}

async function openBarcodeScanner(mealType){
  if(!("BarcodeDetector" in window)){
    toast(nt("scannerUnsupported"),"error");
    return openBarcodeLookupModal(mealType);
  }
  let formats=["ean_13","ean_8","upc_a","upc_e","code_128"];
  try{
    const supported=await BarcodeDetector.getSupportedFormats();
    formats=formats.filter(f=>supported.includes(f));
  }catch(e){}
  if(!formats.length)return openBarcodeLookupModal(mealType);

  modal(nt("scanBarcode"),`
    <div class="barcode-scanner">
      <video id="barcode-video" autoplay playsinline muted></video>
      <div class="barcode-frame"><span></span></div>
      <p>${nt("scanHint")}</p>
      <div class="field"><label>${nt("manualBarcode")}<input id="scanner-manual" inputmode="numeric"></label></div>
    </div>`,
    `<button class="secondary-btn" id="scanner-close">${nt("close")}</button>`);
  const backdrop=$("#modal-backdrop");
  const stop=()=>{if(nutritionState.scannerStream){nutritionState.scannerStream.getTracks().forEach(t=>t.stop());nutritionState.scannerStream=null} if(nutritionState.scannerTimer){cancelAnimationFrame(nutritionState.scannerTimer);nutritionState.scannerTimer=null}};
  const closeScanner=()=>{stop();closeModal()};
  $("#scanner-close").onclick=closeScanner;
  backdrop?.addEventListener("click",e=>{if(e.target===backdrop)closeScanner()});
  $("#scanner-manual").onchange=async e=>{
    const code=e.target.value.trim(); if(code.length>=7){stop(); const r=await lookupOpenFoodFacts(code); if(r.product)openNutritionProductFoundModal(mealType,r.product); else toast(r.error==="notfound"?nt("notFound"):nt("apiError"),"error")}
  };
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}}});
    nutritionState.scannerStream=stream; $("#barcode-video").srcObject=stream;
    const detector=new BarcodeDetector({formats});
    const detect=async()=>{
      if(!nutritionState.scannerStream)return;
      try{
        const codes=await detector.detect($("#barcode-video"));
        if(codes.length){
          const code=codes[0].rawValue;
          stop();
          const r=await lookupOpenFoodFacts(code);
          if(r.product)openNutritionProductFoundModal(mealType,r.product);
          else if(r.error==="notfound")openNutritionFoodEditor(mealType,null,{name:"",barcode:code});
          else toast(nt("apiError"),"error");
          return;
        }
      }catch(e){}
      nutritionState.scannerTimer=requestAnimationFrame(detect);
    };
    detect();
  }catch(err){
    stop(); toast(nt("scannerPermission"),"error");
    $("#scanner-manual")?.focus();
  }
}

async function deleteNutritionFood(id){
  modal(nt("delete"),`<div class="notice">${nt("confirmFoodDelete")}</div>`,
    `<button class="secondary-btn" id="nutrition-food-cancel">${nt("cancel")}</button><button class="danger-btn" id="nutrition-food-delete">${nt("delete")}</button>`);
  $("#nutrition-food-cancel").onclick=closeModal;
  $("#nutrition-food-delete").onclick=async()=>{
    const {error}=await db.from("nutrition_foods").delete().eq("id",id).eq("user_id",state.user.id);
    if(error)return toast(error.message,"error");
    closeModal(); await loadNutritionData(); renderNutrition(); toast(nt("foodDeleted"));
  };
}


function nutritionPeriodDates(period){
  const end=parseISODate(todayISO()), start=new Date(end);
  if(period==="week")start.setDate(end.getDate()-6);
  else if(period==="month")start.setDate(end.getDate()-29);
  else start.setDate(end.getDate()-364);
  return {start,end};
}
async function loadNutritionCaloriesChart(period="week"){
  if(!state.user)return [];
  const {start,end}=nutritionPeriodDates(period);
  const {data,error}=await db.from("nutrition_entries").select("*, nutrition_foods(*)").eq("user_id",state.user.id).gte("entry_date",iso(start)).lte("entry_date",iso(end)).order("entry_date");
  if(error){console.warn("Nutrition progress:",error.message);return []}
  const byDay={};
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1))byDay[iso(d)]=0;
  (data||[]).forEach(e=>{if(byDay[e.entry_date]!=null)byDay[e.entry_date]+=nutritionKcal(e)});
  if(period!=="year")return Object.entries(byDay).map(([date,kcal])=>({date,kcal}));
  const byMonth={};Object.entries(byDay).forEach(([date,kcal])=>{const key=date.slice(0,7);byMonth[key]=(byMonth[key]||0)+kcal});
  return Object.entries(byMonth).map(([date,kcal])=>({date:date+"-01",kcal}));
}
function renderNutritionCaloriesProgress(){
  return `<div class="card nutrition-progress-card"><div class="card-title"><div><p class="eyebrow">${currentLang==="ca"?"NUTRICIÓ":"NUTRICIÓN"}</p><h3>${currentLang==="ca"?"Calories ingerides":"Calorías ingeridas"}</h3></div><select id="nutrition-progress-period"><option value="week">${currentLang==="ca"?"Setmana":"Semana"}</option><option value="month">${currentLang==="ca"?"Mes":"Mes"}</option><option value="year">${currentLang==="ca"?"Any":"Año"}</option></select></div><div id="nutrition-calorie-chart" class="nutrition-calorie-chart"><div class="empty">${currentLang==="ca"?"Carregant…":"Cargando…"}</div></div></div>`;
}
async function bindNutritionCaloriesProgress(){
  const select=$("#nutrition-progress-period"); if(!select)return;
  const paint=async()=>{const data=await loadNutritionCaloriesChart(select.value),max=Math.max(...data.map(x=>x.kcal),1);const chart=$("#nutrition-calorie-chart");if(!chart)return;chart.innerHTML=data.map(x=>{const label=select.value==="year"?new Date(x.date+"T12:00").toLocaleDateString(locale(),{month:"short"}):new Date(x.date+"T12:00").toLocaleDateString(locale(),{day:"numeric",month:"short"});const h=Math.max(4,(x.kcal/max)*100);return `<div class="nutrition-calorie-bar-wrap" title="${label}: ${Math.round(x.kcal)} kcal"><div class="nutrition-calorie-bar" style="height:${h}%"></div><span>${label}</span></div>`}).join("")||`<div class="empty">${currentLang==="ca"?"Encara no hi ha dades.":"Aún no hay datos."}</div>`};
  select.onchange=paint; await paint();
}
