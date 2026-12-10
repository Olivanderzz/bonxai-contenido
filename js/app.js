/* BONXAI · Plan de contenido — interfaz.
   Secciones: Hoy · Guiones (+ modo Grabar) · Calendario · Métricas · Estrategia. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad = n => String(n).padStart(2, "0");
const MESES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseD = s => new Date(s + "T12:00:00");
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => { const t = new Date(); t.setHours(12, 0, 0, 0); return t; };
const mondayOf = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); const k = (x.getDay() + 6) % 7; return addD(x, -k); };
const fmtD = d => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
const uid = () => "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

const ICONS = {
  home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clap:'<rect x="3" y="10" width="18" height="11" rx="2"/><path d="M3 10l2-5 4 1-2 4M9 6l4 1-2 3M13 7l4 1-2 2"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
  play:'<path d="M7 4l13 8-13 8z"/>',
  rec:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  db:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
  down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 012-2h10"/><path d="M14 11v6M11 14h6"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

function toast(m){ const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2600); }
async function copy(text){
  try { await navigator.clipboard.writeText(text); toast("Copiado"); return; } catch (e) {}
  const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); toast("Copiado"); } catch (e) { toast("No se pudo copiar"); } ta.remove();
}

/* ---------- catálogos ---------- */
const ESTADOS = [["idea","Idea"],["listo","Listo para grabar"],["grabado","Grabado"],["editado","Editado"],["publicado","Publicado"]];
const estLabel = e => (ESTADOS.find(x => x[0] === e) || ESTADOS[0])[1];
const estIdx = e => ESTADOS.findIndex(x => x[0] === e);
const yaGrabado = g => estIdx(g.estado) >= 2;   // grabado, editado o publicado: sale de "Por grabar"
// 29 nov 2026: "Solo voz" = Felipe graba solo el audio en el celular y el editor lo anima (8 bits o 3D). No espera a Juliana.
const esVoz = g => !!g.voz;
const VOCES = [["", "Con Juli (cámara)"], ["8 bits", "Solo voz · 8 bits"], ["3D", "Solo voz · 3D"]];
const VOZ_TIPS = ["Grabadora de voz del celular, no la cámara.", "Cuarto sin eco (con cama, cortinas o ropa colgada), a un palmo de la boca.", "De pie y con energía. Arranca hablando, sin “bueno”.", "Deja 1 segundo de silencio entre una parte y otra. Si una frase sale mal, repítela entera.", "Graba 2 o 3 veces el gancho y quédate con la más natural.", "En 3D solo grabas tus frases: lo del chip lo pone la IA."];
// En "Solo voz" se ven los de voz por grabar Y los que ya tienen la voz grabada (falta editar), para que no se pierdan de vista.
const enVoz = g => esVoz(g) && estIdx(g.estado) < 3;
// 10 dic 2026 (pedido de Felipe): la lista se separa por tipo de video. Los de "Solo voz" (8 bits o 3D) cuentan como animados.
const TIPOS = [["hablando", "🎤 Hablando"], ["broll", "🎬 B-roll"], ["anim", "✨ Animados"], ["comico", "😂 Cómicos y POV"], ["otros", "📄 Otros"]];
const tipoDe = g => g.voz || /animado|Demo/i.test(g.formato || "") ? "anim" : /Cómico|POV/i.test(g.formato || "") ? "comico" : /B-roll/i.test(g.formato || "") ? "broll" : /Hablando/i.test(g.formato || "") ? "hablando" : "otros";
const vistaDe = g => enVoz(g) ? "voz" : yaGrabado(g) ? "hechos" : "pend";
const FORMATOS = ["Hablando a cámara","B-roll con texto","Demo o animado","POV con conocimiento","Cómico","Carrusel","Stories","Reel + TikTok","Otro"];
const pilarCol = p => (PILARES.find(x => x.n === p) || {col:"#E8D5C0"}).col;
const calOf = d => CAL.find(x => x.gd === d.getDay());
const G = id => DB.guiones.find(g => g.id === id);
const byNum = (a, b) => (a.n || 999) - (b.n || 999);
function nextNum(){ return DB.guiones.reduce((m, g) => Math.max(m, g.n || 0), 0) + 1; }
function scriptText(g){
  return [`VIDEO ${pad(g.n)} · ${g.titulo}`, g.objetivo && `Objetivo: ${g.objetivo}`, g.duracion && `Duración: ${g.duracion}`, `Gancho: “${g.gancho}”`, "",
    ...g.escenas.map(s => `${s.t} · ${s.nombre}\n  Digo: ${s.digo}${s.como ? "\n  Cómo: " + s.como : ""}${s.pantalla ? "\n  En pantalla: " + s.pantalla : ""}`), "",
    g.textoPantalla && `Texto en pantalla: ${g.textoPantalla}`, g.edicion && `Edición: ${g.edicion}`, g.stories && `Stories: ${g.stories}`, g.descripcion && `Descripción: ${g.descripcion}`].filter(x => x !== false && x !== "").join("\n");
}

/* ---------- navegación ---------- */
const UI = {vista:"pend", tipo:"", estado:"", pilar:"", cat:"", q:"", edit:false, wk:0, red:"ig", tab:"resumen", recI:0};
const VIEWS = [
  {id:"hoy", n:"Hoy", ic:"home", c:"#F7D774", title:"¿Qué grabamos hoy?", desc:"Lo que toca hoy, el siguiente guion listo y cómo va todo. Toca Grabar y listo."},
  {id:"guiones", n:"Guiones", ic:"clap", c:"#6B1626", k:"#fff", title:"Banco de guiones", desc:"Cada video con su gancho, escenas y estado. Léelo, edítalo o abre el modo grabar."},
  {id:"calendario", n:"Calendario", ic:"calendar", c:"#F26B55", title:"La semana, de un vistazo", desc:"Cada día tiene su tipo de pieza y objetivo. Asigna guiones a fechas con un toque."},
  {id:"metricas", n:"Métricas", ic:"chart", c:"#D8B07C", title:"Qué está funcionando", desc:"Anota los números de cada video publicado. La app calcula las tasas y te dice cuál ganó."},
  {id:"estrategia", n:"Estrategia", ic:"compass", c:"#AEC38E", title:"La guía completa", desc:"El máster del 18 nov: tema único y embudo, la semana por formatos y categorías, la fórmula de 7 bloques, el banco de ganchos y el plan de 4 semanas."}
];
const ARTK = {hoy:"inicio", guiones:"guiones", calendario:"calendario", metricas:"metricas", estrategia:"estrategia"};
function route(){ const [v, a] = location.hash.replace("#", "").split("/"); return {v: VIEWS.find(x => x.id === v) ? v : (v === "grabar" ? "grabar" : "hoy"), a: a ? decodeURIComponent(a) : ""}; }
const go = h => { location.hash = h; };

function buildNav(){
  $("#nav").innerHTML = VIEWS.map(v => `<button class="nv" data-go="${v.id}" style="--ic:${v.c};--ik:${v.k || "#2B1710"}"><span class="ic">${ic(v.ic)}</span><span>${v.n}</span><span class="pc" id="pc-${v.id}"></span></button>`).join("");
}
function counts(){
  const pub = DB.guiones.filter(g => g.estado === "publicado").length;
  const el = $("#pc-guiones"); if (el) el.textContent = pub + "/" + DB.guiones.length;
}

function render(){
  const r = route();
  closeRec();
  if (r.v === "grabar") { const g = G(r.a); if (g) { if (!$("#main").innerHTML) renderView("guiones", r.a); openRec(g); return; } go("guiones"); return; }
  renderView(r.v, r.a);
}
function renderView(id, arg){
  const v = VIEWS.find(x => x.id === id);
  document.title = "BONXAI · " + v.n;
  const main = $("#main");
  main.style.setProperty("--c", v.c); main.style.setProperty("--c-ink", v.k || "#2B1710");
  main.innerHTML = `<header class="vh"><span class="num">${esc(v.n)}</span><h1>${esc(v.title)}</h1><p>${esc(v.desc)}</p><div class="deco" aria-hidden="true">${(typeof ART !== "undefined" && ART[ARTK[id]]) || ""}</div></header><div class="body fade" id="body">${V_[id](arg)}<button class="btn mobile-only" data-data="1" style="align-self:center">${ic("db")} Datos y GitHub</button></div>`;
  $$(".nv").forEach(b => b.setAttribute("aria-current", b.dataset.go === id ? "page" : "false"));
  counts(); autoH();
  if (render.last !== id + arg) window.scrollTo(0, 0);
  render.last = id + arg;
}
function refresh(){ const y = window.scrollY; const r = route(); if (r.v === "grabar") { const g = G(r.a); if (g && REC) { REC.g = g; drawRec(); } return; } renderView(r.v, r.a); window.scrollTo(0, y); }
function autoH(root = document){ $$("textarea", root).forEach(t => { t.style.height = "auto"; t.style.height = (t.scrollHeight + 4) + "px"; }); }

/* ================= HOY ================= */
const V_ = {};
function semanaHTML(){
  const t = today(), lun = new Date(t); lun.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  const dom = new Date(lun); dom.setDate(lun.getDate() + 6);
  const k0 = ymd(lun), k1 = ymd(dom);
  const filas = SEMANA_META.map(m => {
    const L = DB.guiones.filter(g => m.f === "Demo o animado" ? (g.formato === m.f || esVoz(g)) : g.formato === m.f && !esVoz(g));   // 8 bits y 3D cuentan como animado (1 dic 2026)
    const pub = L.filter(g => g.estado === "publicado" && g.fecha >= k0 && g.fecha <= k1).length;
    const grab = L.filter(g => g.estado === "grabado" || g.estado === "editado").length;
    const falta = Math.max(0, m.meta - pub - grab), sig = L.filter(g => g.estado === "listo").sort((a, b) => (/^Máster/.test(b.titulo) - /^Máster/.test(a.titulo)) || byNum(a, b))[0];   // primero los del máster
    const ok = !falta;
    return `<div class="inv${ok ? " ok" : ""}" style="--pc:${m.col}"><div class="inv-h"><b>${esc(m.f)}</b><span class="chip">${ok ? "✓ cubierto" : "faltan " + falta}</span></div>
      <p class="sm">Meta ${m.meta}${m.max ? "-" + m.max : ""} · grabados ${grab} · publicados ${pub}</p>
      ${!ok ? (sig ? `<button class="btn sm" data-go="guiones/${sig.id}">Grabar: ${pad(sig.n)} · ${esc(sig.titulo)}</button>` : `<p class="sm muted">No hay guion listo de este formato. ${esc(m.que)}.</p>`) : ""}</div>`;
  }).join("");
  return `<section class="card"><div class="sec"><h3>¿Qué nos falta esta semana?</h3><span class="muted sm">${lun.getDate()} ${MESES[lun.getMonth()]} – ${dom.getDate()} ${MESES[dom.getMonth()]} · 1 reel al día, nunca más</span></div>
    <div class="invs" style="margin-top:12px">${filas}</div>
    <p class="sm muted" style="margin-top:8px">Cuenta por el formato de cada guion. Lo grabado y sin publicar sirve para esta semana; lo publicado no se vuelve a usar.</p>
    ${catsSemana(k0, k1)}</section>`;
}
function catsSemana(k0, k1){
  const L = DB.guiones.filter(g => g.fecha >= k0 && g.fecha <= k1 && g.estado !== "idea");
  const tiene = new Set(L.map(g => g.cat).filter(Boolean)), bofu = L.filter(g => g.etapa === "BOFU").length;
  return `<div style="margin-top:10px"><span class="lab">Categorías de esta semana (meta: las 6)</span><div class="row" style="margin-top:6px;gap:6px">${CATS.map(k => `<span class="chip" style="${tiene.has(k) ? `background:${CAT_COL[k]}` : "opacity:.55"}">${tiene.has(k) ? "✓" : "○"} ${k}</span>`).join("")}</div>
    ${bofu > 1 ? `<p class="sm" style="margin-top:6px">⚠️ ${bofu} reels BOFU esta semana: el máster pide máximo 1 cada 2 semanas.</p>` : ""}</div>`;
}
function jornadaHTML(){
  // Día de grabación con Juliana: 10-15 guiones listos que cubren 2 semanas, variando categorías.
  // Si el radar dejó un orden (campo jornada), se usa ese; si no, se arma sola con los listos.
  const fijos = DB.guiones.filter(g => g.estado === "listo" && g.jornada && !esVoz(g)).sort((a, b) => a.jornada - b.jornada);
  const usados = new Set(), elegidos = fijos.slice();
  if (!fijos.length) JORNADA.forEach(({f, n}) => {
    const pool = DB.guiones.filter(g => g.estado === "listo" && g.formato === f && !esVoz(g)).sort((a, b) => (/^Máster/.test(b.titulo) - /^Máster/.test(a.titulo)) || byNum(a, b));
    const sel = [], vistas = new Set();
    for (const g of pool) { if (sel.length >= n) break; if (!vistas.has(g.cat || g.id)) { sel.push(g); vistas.add(g.cat || g.id); } }   // primero una de cada categoría
    for (const g of pool) { if (sel.length >= n) break; if (!sel.includes(g)) sel.push(g); }
    sel.forEach(g => { usados.add(g.id); elegidos.push(g); });
  });
  if (!elegidos.length) return "";
  const txt = elegidos.map((g, i) => `${i + 1}. [${g.formato}${g.cat ? " · " + g.cat : ""}] ${g.titulo}`).join("\n");
  return `<section class="card"><div class="sec"><h3>Día de grabación (${elegidos.length} videos)</h3><button class="btn sm" data-copy="${esc(txt)}">${ic("copy")} Copiar lista</button></div>
    <p class="sm muted" style="margin-top:4px">${fijos.length ? "Lista armada por el radar." : "Armada sola con los guiones listos."} Cubre 2 semanas: hasta 4 hablando, 2 demos, 2 POV con conocimiento, 4 B-roll y 2 cómicos. Graba el gancho A y el B de cada uno. Graba en este orden, por formato, para no mover tanto el set. Lo que marques como grabado sale de la lista.</p>
    <div class="pieces" style="margin-top:10px">${elegidos.map((g, i) => `<div class="copyline"><div><b class="sm">${i + 1}. ${esc(g.titulo)}</b><p class="sm muted">${esc(g.formato)}${g.cat ? " · " + esc(g.cat) : ""}${g.etapa ? " · " + esc(g.etapa) : ""}</p></div><button class="btn sm" data-go="guiones/${g.id}">Abrir</button></div>`).join("")}</div></section>`;
}
function vozHTML(){
  // Lo que Felipe puede grabar ya, solo con la voz, sin esperar a Juliana.
  const L = DB.guiones.filter(g => esVoz(g) && !yaGrabado(g) && g.escenas.length).sort((a, b) => (a.jornada || 999) - (b.jornada || 999) || byNum(a, b));
  if (!L.length) return "";
  return `<section class="card"><div class="sec"><h3>🎙️ Graba ya, sin Juli (${L.length})</h3><button class="btn sm" data-vista="voz">Ver en Guiones</button></div>
    <p class="sm muted" style="margin-top:4px">Solo tu voz, con el celular. El editor lo anima en 8 bits o en 3D.</p>
    <div class="pieces" style="margin-top:10px">${L.map((g, i) => `<div class="copyline"><div><b class="sm">${i + 1}. ${esc(g.titulo)}</b><p class="sm muted">${esc(g.voz)}${g.cat ? " · " + esc(g.cat) : ""}${g.duracion ? " · " + esc(g.duracion) : ""}</p></div><div class="row"><button class="btn sm wine" data-rec="${g.id}">${ic("rec")} Leer</button><button class="btn sm" data-go="guiones/${g.id}">Abrir</button></div></div>`).join("")}</div></section>`;
}
function pieceRow(g){
  return `<div class="piece st-${g.estado}"><span class="h">${esc(g.hora || "--:--")}</span><div><b>${esc(g.titulo || "Sin título")}</b><small>${esc(g.formato)} · <span class="chip stc" style="font-size:.7rem;padding:1px 8px">${estLabel(g.estado)}</span></small></div>
    <div class="row">${g.escenas.length && estIdx(g.estado) < 2 ? `<button class="btn sm wine" data-rec="${g.id}">${ic("rec")} Grabar</button>` : ""}<button class="btn sm" data-go="guiones/${g.id}">Abrir</button></div></div>`;
}
V_.hoy = () => {
  const t = today(), k = ymd(t), c = calOf(t);
  const hoyG = DB.guiones.filter(g => g.fecha === k).sort((a, b) => (a.hora || "").localeCompare(b.hora || ""));
  const listos = DB.guiones.filter(g => g.estado === "listo" && g.escenas.length).sort((a, b) => (a.fecha || "9999").localeCompare(b.fecha || "9999") || (/^Máster/.test(b.titulo) - /^Máster/.test(a.titulo)) || byNum(a, b));   // primero los del máster
  const nx = listos[0];
  let planTxt = "";
  if (DB.inicioPlan) { const i = Math.round((t - parseD(DB.inicioPlan)) / 864e5); if (i >= 0 && i < 30) planTxt = `Día ${i + 1} de 30 · ${i < 28 ? "Semana " + (Math.floor(i / 7) + 1) : "Cierre"}`; }
  const prox = DB.guiones.filter(g => g.fecha > k && g.estado !== "publicado").sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).slice(0, 5);
  const day = t.getDate();
  const stories = STORY_SLOTS.map(([slot, n, h, d], i) => { const opts = STORY_BANK.filter(s => s.slot === slot); const s = opts[(day + i) % opts.length]; return [n, h, s]; });
  return `
  <section class="card fo">
    <div class="today"><div class="dbadge"><b>${t.getDate()}</b><small>${MESES[t.getMonth()]}</small></div>
      <div><span class="chip" style="background:var(--surface)">${DIAS[t.getDay()]}${planTxt ? " · " + planTxt : ""}</span>
        <h2>${esc(c.pz)}</h2><p>Objetivo del día: <b>${esc(c.ob)}</b> · ${esc(OBJ_INFO[c.ob] || "")}</p></div>
      <button class="btn" data-pickday="${k}">${ic("plus")} Programar algo hoy</button></div>
    ${hoyG.length ? `<div class="pieces" style="margin-top:16px">${hoyG.map(pieceRow).join("")}</div>` : `<p style="margin-top:12px;opacity:.9">Hoy no hay nada programado. Puedes grabar el siguiente guion listo 👇 o programar uno para hoy.</p>`}
  </section>

  ${nx ? `<section class="card"><div class="next"><div><span class="lab">Siguiente para grabar · Video ${pad(nx.n)}</span><h3 style="font-size:1.5rem;margin-top:4px">${esc(nx.titulo)}</h3><p class="next-hook hook">“${esc(nx.gancho)}”</p>
      <p class="muted sm" style="margin-top:6px">${nx.escenas.length} escenas · ${esc(nx.duracion || "")} · ${esc(nx.pilar || "")}</p></div>
      <div class="row" style="flex-direction:column;align-items:stretch"><button class="btn big wine" data-rec="${nx.id}">${ic("rec")} Grabar ahora</button><button class="btn" data-go="guiones/${nx.id}">Ver guion</button></div></div></section>`
    : `<section class="card y"><h3>No hay guiones listos para grabar</h3><p style="margin-top:6px">Marca un guion como “Listo para grabar” o crea uno nuevo.</p><div class="row" style="margin-top:10px"><button class="btn wine" data-new="1">${ic("plus")} Nuevo guion</button></div></section>`}

  ${semanaHTML()}
  ${vozHTML()}
  ${jornadaHTML()}

  <section><div class="sec" style="margin-bottom:10px"><h2>Cómo vamos</h2><span class="muted sm">Toca un estado para ver esos guiones</span></div>
    <div class="pipe">${ESTADOS.map(([e, n]) => `<button class="st-${e}" data-filter="${e}"><b>${DB.guiones.filter(g => g.estado === e).length}</b><span>${n}</span></button>`).join("")}</div></section>

  <div class="grid g2">
    <section class="card"><div class="sec"><h3>Próximos programados</h3><button class="btn sm" data-go="calendario">Calendario</button></div>
      <div class="pieces" style="margin-top:12px">${prox.length ? prox.map(g => `<button class="ci st-${g.estado}" data-go="guiones/${g.id}" style="padding:8px 10px"><b>${fmtD(parseD(g.fecha))}${g.hora ? " · " + g.hora : ""}</b>${esc(g.titulo)}</button>`).join("") : `<p class="muted">Nada programado todavía. En el calendario puedes rellenar la semana con los guiones listos en un toque.</p>`}</div></section>
    <section class="card"><div class="sec"><h3>Stories de hoy</h3><button class="btn sm" data-go="estrategia/stories">Más ideas</button></div>
      <div class="pieces" style="margin-top:12px">${stories.map(([n, h, s]) => `<div class="copyline"><div><b class="sm">${h} · ${n} — ${esc(s.n)}</b><p class="sm muted">${esc(s.ex)}</p></div><button class="btn sm ghost" data-copy="${esc(s.ex)}" aria-label="Copiar">${ic("copy")}</button></div>`).join("")}</div></section>
  </div>`;
};

/* ================= GUIONES ================= */
const enVista = g => UI.vista === "voz" ? enVoz(g) : UI.vista === "hechos" ? yaGrabado(g) && !enVoz(g) : !yaGrabado(g) && !esVoz(g);
function filtered(){
  const q = UI.q.trim().toLowerCase();
  const hechos = UI.vista === "hechos", voz = UI.vista === "voz";
  const tIdx = g => TIPOS.findIndex(([k]) => k === tipoDe(g)), porTipo = !hechos && !voz && !UI.tipo;
  return DB.guiones.filter(g => enVista(g) && (!UI.tipo || tipoDe(g) === UI.tipo) && (!UI.estado || g.estado === UI.estado) && (!UI.pilar || g.pilar === UI.pilar) && (!UI.cat || g.cat === UI.cat) && (!q || (g.titulo + " " + g.gancho + " " + g.notas).toLowerCase().includes(q)))
    .sort((a, b) => hechos ? (estIdx(a.estado) - estIdx(b.estado)) || byNum(a, b) : voz ? (yaGrabado(a) - yaGrabado(b)) || ((a.jornada || 999) - (b.jornada || 999)) || byNum(a, b) : (porTipo ? tIdx(a) - tIdx(b) : 0) || (grabarN(a) - grabarN(b)) || byNum(a, b));   // por grabar: primero el orden del día de grabación (radar)
}
const grabarN = g => (g.estado === "listo" && g.jornada) ? g.jornada : 999;   // 23 nov 2026: lo que hay que grabar primero va arriba
function giHTML(g, sel){
  return `<button class="gi" data-go="guiones/${g.id}" aria-current="${g.id === sel}"><span class="n">${pad(g.n)}</span><span><b>${esc(g.titulo || "Sin título")}</b><span class="meta">${enVoz(g) ? `<span class="chip" style="font-size:.7rem;padding:1px 8px;background:#FFE9A8">🎙️ ${esc(g.voz)}${g.jornada && !yaGrabado(g) ? " · #" + g.jornada : ""}</span>` : grabarN(g) < 999 ? `<span class="chip" style="font-size:.7rem;padding:1px 8px;background:#1D1B33;color:#fff">Grabar #${g.jornada}</span>` : ""}<span class="chip stc st-${g.estado}">${estLabel(g.estado)}</span>${g.angulo === "Polémica" ? `<span class="chip pol" style="font-size:.7rem;padding:1px 8px">Polémica</span>` : ""}${/^Rueda/.test(g.angulo || "") ? `<span class="chip" style="font-size:.7rem;padding:1px 8px">${esc(g.angulo.replace("Rueda · ", "Rueda: "))}</span>` : ""}${g.formato === "Stories" ? `<span class="chip" style="font-size:.7rem;padding:1px 8px">Stories</span>` : ""}${g.cat ? `<span class="chip" style="font-size:.7rem;padding:1px 8px;background:${CAT_COL[g.cat] || "#eee"}">${esc(g.cat)}${g.etapa && g.etapa !== "TOFU" ? " · " + esc(g.etapa) : ""}</span>` : ""}<span class="dot" style="background:${pilarCol(g.pilar)}"></span>${esc(g.pilar || "")}${g.fecha ? " · " + parseD(g.fecha).getDate() + " " + MESES[parseD(g.fecha).getMonth()] : ""}</span></span></button>`;
}
const GRUPOS = {grabado: "Grabados · falta editar", editado: "Editados · falta publicar", publicado: "Publicados"};
function listHTML(sel){
  const L = filtered(), hechos = UI.vista === "hechos", voz = UI.vista === "voz";
  const nVoz = DB.guiones.filter(enVoz).length, nPend = DB.guiones.filter(g => !yaGrabado(g) && !esVoz(g)).length, nHechos = DB.guiones.length - nPend - nVoz;
  const ests = ESTADOS.filter(([e]) => voz ? estIdx(e) < 3 : (estIdx(e) >= 2) === hechos);
  let items = "";
  const VGRUPO = g => yaGrabado(g) ? "Voz grabada · falta editar (si no la grabaste, ábrelo y vuélvelo a “Listo”)" : "Por grabar la voz";
  if (!L.length) items = `<div class="empty">${hechos && !UI.estado && !UI.pilar && !UI.cat && !UI.q ? "Todavía no hay guiones grabados. Cuando marques uno como “Grabado”, aparece aquí." : "Ningún guion con ese filtro."}</div>`;
  else if (voz) { let last = ""; L.forEach(g => { if (VGRUPO(g) !== last) { last = VGRUPO(g); items += `<span class="lab gi-grp">${esc(last)}</span>`; } items += giHTML(g, sel); }); }
  else if (hechos) { let last = ""; L.forEach(g => { if (g.estado !== last) { last = g.estado; items += `<span class="lab gi-grp">${GRUPOS[g.estado] || estLabel(g.estado)}</span>`; } items += giHTML(g, sel); }); }
  else if (!UI.tipo) { let last = ""; L.forEach(g => { const t = tipoDe(g); if (t !== last) { last = t; items += `<span class="lab gi-grp">${TIPOS.find(([k]) => k === t)[1]} · ${L.filter(x => tipoDe(x) === t).length}</span>`; } items += giHTML(g, sel); }); }
  else items = L.map(g => giHTML(g, sel)).join("");
  const pend = !hechos && !voz;
  if (voz && !L.length && !UI.estado && !UI.pilar && !UI.cat && !UI.q) items = `<div class="empty">No hay guiones de solo voz. Abre uno de “Por grabar” y en “Grabación” elige “Solo voz · 8 bits” o “Solo voz · 3D”.</div>`;
  return `<div class="filters"><div class="tabs vista" role="tablist" style="grid-template-columns:repeat(3,1fr)"><button role="tab" class="${pend ? "on" : ""}" aria-selected="${pend}" data-vista="pend">Con Juli <b>${nPend}</b></button><button role="tab" class="${voz ? "on" : ""}" aria-selected="${voz}" data-vista="voz">🎙️ Solo voz <b>${nVoz}</b></button><button role="tab" class="${hechos ? "on" : ""}" aria-selected="${hechos}" data-vista="hechos">Grabados <b>${nHechos}</b></button></div>
    ${voz ? "" : (() => { const B = DB.guiones.filter(enVista), hay = TIPOS.filter(([k]) => B.some(g => tipoDe(g) === k)); return `<div class="tabs tipos" role="group" aria-label="Tipo de video"><button class="${!UI.tipo ? "on" : ""}" aria-pressed="${!UI.tipo}" data-tipo="">Todos <b>${B.length}</b></button>${hay.map(([k, n]) => `<button class="${UI.tipo === k ? "on" : ""}" aria-pressed="${UI.tipo === k}" data-tipo="${k}">${n} <b>${B.filter(g => tipoDe(g) === k).length}</b></button>`).join("")}</div>`; })()}
    ${voz ? `<details class="card" style="padding:10px 12px;background:#FFF6D9"><summary class="sm" style="cursor:pointer"><b>Se graba solo con tu voz, sin Juli.</b> Cómo grabarlo</summary><ul class="clean sm" style="margin-top:6px">${VOZ_TIPS.map(t => `<li>${esc(t)}</li>`).join("")}</ul></details>` : ""}
    ${hechos ? "" : `<button class="btn wine" data-new="1">${ic("plus")} Nuevo guion</button>`}
    <input type="search" placeholder="Buscar guion…" value="${esc(UI.q)}" data-ui="q">
    <div class="row"><select data-ui="estado"><option value="">${hechos ? "Grabados, editados y publicados" : "Ideas y listos"}</option>${ests.map(([e, n]) => `<option value="${e}" ${UI.estado === e ? "selected" : ""}>${n}</option>`).join("")}</select>
    <select data-ui="pilar"><option value="">Todos los pilares</option>${PILARES.map(p => `<option ${UI.pilar === p.n ? "selected" : ""}>${esc(p.n)}</option>`).join("")}</select>
    <select data-ui="cat"><option value="">Todas las categorías</option>${CATS.map(k => `<option ${UI.cat === k ? "selected" : ""}>${k}</option>`).join("")}</select></div></div>
    ${items}`;
}
V_.guiones = (id) => {
  const sg = G(id);
  if (sg && vistaDe(sg) !== UI.vista) { UI.vista = vistaDe(sg); UI.estado = ""; }   // la lista muestra el lado donde está el guion abierto
  if (!id && window.innerWidth > 900) { const f = filtered()[0]; id = f ? f.id : ""; }
  const g = G(id);
  return `<div class="gl ${g ? "has-sel" : ""}"><aside class="gl-list" id="glList">${listHTML(id)}</aside><div id="gDetail">${g ? (UI.edit ? editHTML(g) : readHTML(g)) : `<div class="empty">Elige un guion de la lista o crea uno nuevo.</div>`}</div></div>`;
};
function stepper(g){
  const i = estIdx(g.estado);
  return `<div class="stepper">${ESTADOS.map(([e, n], j) => `<button class="st-${e} ${j === i ? "on" : j < i ? "past" : ""}" data-estado="${e}" data-id="${g.id}">${j < i ? "✓ " : ""}${n}</button>`).join("")}</div>`;
}
function readHTML(g){
  return `<div class="card" style="display:flex;flex-direction:column;gap:16px">
    <button class="btn sm ghost mobile-only" data-go="guiones" style="align-self:flex-start;padding-left:0">${ic("back")} Todos los guiones</button>
    <div class="gd-head"><div><span class="lab">Video ${pad(g.n)} · ${esc(g.formato)}${g.duracion ? " · " + esc(g.duracion) : ""}</span><h2>${esc(g.titulo || "Sin título")}</h2>
      <div class="row" style="margin-top:8px"><span class="chip" style="background:${pilarCol(g.pilar)};${g.pilar === "Construyendo BONXAI" || g.pilar === "IA para negocios" ? "color:#fff" : ""}">${esc(g.pilar || "Sin pilar")}</span>${g.angulo === "Polémica" ? `<span class="chip pol">Polémica</span>` : ""}${g.cat ? `<span class="chip" style="background:${CAT_COL[g.cat] || "#eee"}">${esc(g.cat)}</span>` : ""}${g.etapa ? `<span class="chip">${esc(g.etapa)}</span>` : ""}${g.objetivo ? `<span class="sm muted">${esc(g.objetivo)}</span>` : ""}</div></div>
      <div class="row">${g.escenas.length ? `<button class="btn wine" data-rec="${g.id}">${ic("rec")} Grabar</button>` : ""}<button class="btn" data-edit="1">${ic("edit")} Editar</button><button class="btn sm ghost" data-copy-g="${g.id}" title="Copiar guion">${ic("copy")}</button><button class="btn sm ghost" data-dup="${g.id}" title="Duplicar">${ic("dup")}</button><button class="btn sm ghost" data-del="${g.id}" title="Eliminar">${ic("trash")}</button></div></div>
    ${stepper(g)}
    <div class="row" style="gap:10px"><label class="f" style="flex:1;min-width:150px">Fecha de publicación<input type="date" data-gf="fecha" data-id="${g.id}" value="${esc(g.fecha)}"></label><label class="f" style="width:120px">Hora<input type="time" data-gf="hora" data-id="${g.id}" value="${esc(g.hora)}"></label>
      <label class="f" style="flex:1;min-width:150px">Formato<select data-gf="formato" data-id="${g.id}">${FORMATOS.map(f => `<option ${g.formato === f ? "selected" : ""}>${f}</option>`).join("")}</select></label>
      <label class="f" style="flex:1;min-width:150px">Grabación<select data-gf="voz" data-id="${g.id}">${VOCES.map(([v, n]) => `<option value="${v}" ${(g.voz || "") === v ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    ${esVoz(g) && !yaGrabado(g) ? `<p class="sm" style="background:#FFF6D9;border-left:4px solid #E0B43C;padding:6px 8px;border-radius:6px">🎙️ <b>Solo voz (${esc(g.voz)}).</b> Grábalo con la grabadora del celular y pásalo al PC; el editor lo anima. ${g.voz === "3D" ? "Solo dices tus frases: las del chip (en “Cómo”) las pone la IA. Deja 1 s de silencio donde entra el chip." : "Lee seguido y con energía: el editor quita las pausas y acelera un poco la voz."}</p>` : ""}
    ${g.gancho ? `<div class="hookbox"><span class="lab">★ Gancho</span><p>“${esc(g.gancho)}”</p>${g.ganchos.length ? `<div class="alts">${g.ganchos.filter(x => x.txt !== g.gancho).map(x => `<button class="alt" data-usehook="${esc(x.txt)}" data-id="${g.id}" title="Usar este gancho"><span class="chip">${esc(x.tipo)}</span>${esc(x.txt)}</button>`).join("")}</div><p class="sm" style="font:400 .78rem var(--body);opacity:.65;margin-top:6px">Toca un gancho alterno para usarlo. Graba 2 o 3 versiones del gancho.</p>` : ""}</div>` : ""}
    ${g.seg1 || g.plantilla || g.familia ? `<div class="row" style="gap:6px;background:#F4EFE6;border-radius:8px;padding:8px 10px">${g.seg1 ? `<span class="sm"><b>Segundo 1:</b> ${esc(g.seg1)}</span>` : ""}${g.plantilla ? `<span class="chip" style="font-size:.72rem">${esc(g.plantilla)}</span>` : ""}${g.familia ? `<span class="chip" style="font-size:.72rem;background:#1D1B33;color:#fff">${esc(g.familia)}</span>` : ""}</div>` : ""}
    ${g.escenas.length ? `<div><div class="sec" style="margin-bottom:8px"><h3>Escenas</h3><span class="muted sm">${g.escenas.length} partes</span></div><div class="scenes">${g.escenas.map(s => `<div class="scene"><div class="t">${esc(s.t)}<small>${esc(s.nombre)}</small></div><div><p class="say">${esc(s.digo)}</p>${s.como || s.pantalla ? `<div class="how">${s.como ? `<span><b>Cómo:</b> ${esc(s.como)}</span>` : ""}${s.pantalla ? `<span><b>En pantalla:</b> ${esc(s.pantalla)}</span>` : ""}</div>` : ""}</div></div>`).join("")}</div></div>`
      : `<div class="empty">Este guion aún no tiene escenas. <button class="btn sm" data-edit="1">Escribirlas</button></div>`}
    <div class="kv">${[["Texto en pantalla", g.textoPantalla], ["Edición", g.edicion], ["Stories de apoyo", g.stories], ["Descripción para publicar", g.descripcion]].filter(x => x[1]).map(([l, v]) => `<div><div class="sec"><span class="lab">${l}</span><button class="btn sm ghost" data-copy="${esc(v)}" style="padding:0 4px">${ic("copy")}</button></div><p>${esc(v)}</p></div>`).join("")}</div>
    <div class="grid g2"><label class="f">Link Instagram<input type="url" placeholder="https://instagram.com/reel/…" data-gl="ig" data-id="${g.id}" value="${esc(g.links.ig)}"></label><label class="f">Link TikTok<input type="url" placeholder="https://tiktok.com/@…" data-gl="tt" data-id="${g.id}" value="${esc(g.links.tt)}"></label></div>
    <label class="f">Notas (tomas, ideas, qué cambiar)<textarea data-gf="notas" data-id="${g.id}" placeholder="Ej: la toma 2 del gancho quedó mejor…">${esc(g.notas)}</textarea></label>
  </div>`;
}
function editHTML(g){
  const F = (k, l, ta, ph = "") => `<label class="f">${l}${ta ? `<textarea data-gf="${k}" data-id="${g.id}" placeholder="${esc(ph)}">${esc(g[k])}</textarea>` : `<input type="text" data-gf="${k}" data-id="${g.id}" value="${esc(g[k])}" placeholder="${esc(ph)}">`}</label>`;
  return `<div class="card" style="display:flex;flex-direction:column;gap:14px">
    <div class="gd-head"><div><span class="lab">Editando · Video ${pad(g.n)}</span><h2>${esc(g.titulo || "Nuevo guion")}</h2></div><button class="btn sage" data-edit="0">✓ Listo</button></div>
    <p class="sm muted">Todo se guarda solo mientras escribes.</p>
    ${F("titulo", "Título", false)}
    <div class="grid g3"><label class="f">Pilar<select data-gf="pilar" data-id="${g.id}"><option value="">—</option>${PILARES.map(p => `<option ${g.pilar === p.n ? "selected" : ""}>${esc(p.n)}</option>`).join("")}</select></label>
      <label class="f">Formato<select data-gf="formato" data-id="${g.id}">${FORMATOS.map(f => `<option ${g.formato === f ? "selected" : ""}>${f}</option>`).join("")}</select></label>${F("duracion", "Duración", false, "25–35 s")}</div>
    <div class="grid g2"><label class="f">Categoría<select data-gf="cat" data-id="${g.id}"><option value="">—</option>${CATS.map(k => `<option ${g.cat === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
      <label class="f">Etapa del embudo<select data-gf="etapa" data-id="${g.id}"><option value="">—</option>${ETAPAS.map(([k, n]) => `<option value="${k}" ${g.etapa === k ? "selected" : ""}>${k} · ${n}</option>`).join("")}</select></label></div>
    ${F("objetivo", "Objetivo", true)}
    ${F("gancho", "Gancho principal", true, "La primera frase. Sin saludo.")}
    <div><div class="sec"><span class="lab">Ganchos alternos</span><button class="btn sm" data-addhook="${g.id}">${ic("plus")} Gancho</button></div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">${g.ganchos.map((h, i) => `<div class="hookrow"><input type="text" data-gh="tipo" data-i="${i}" data-id="${g.id}" value="${esc(h.tipo)}" placeholder="Tipo"><input type="text" data-gh="txt" data-i="${i}" data-id="${g.id}" value="${esc(h.txt)}"><button class="btn sm ghost" data-delhook="${i}" data-id="${g.id}">${ic("trash")}</button></div>`).join("")}</div></div>
    <div><div class="sec"><span class="lab">Escenas</span><button class="btn sm" data-addsc="${g.id}">${ic("plus")} Escena</button></div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">${g.escenas.map((s, i) => `<div class="edit-scene"><div class="cols"><input type="text" data-gs="t" data-i="${i}" data-id="${g.id}" value="${esc(s.t)}" placeholder="0–3 s"><input type="text" data-gs="nombre" data-i="${i}" data-id="${g.id}" value="${esc(s.nombre)}" placeholder="Gancho"></div>
        <div class="cols"><textarea data-gs="digo" data-i="${i}" data-id="${g.id}" placeholder="Lo que digo">${esc(s.digo)}</textarea><textarea data-gs="como" data-i="${i}" data-id="${g.id}" placeholder="Cómo lo hago (tono, gesto)">${esc(s.como)}</textarea><textarea data-gs="pantalla" data-i="${i}" data-id="${g.id}" placeholder="Lo que se ve en pantalla">${esc(s.pantalla)}</textarea></div>
        <div class="cols"><button class="btn sm ghost" data-mvsc="-1" data-i="${i}" data-id="${g.id}" title="Subir">${ic("up")}</button><button class="btn sm ghost" data-mvsc="1" data-i="${i}" data-id="${g.id}" title="Bajar">${ic("down")}</button><button class="btn sm ghost" data-delsc="${i}" data-id="${g.id}" title="Eliminar">${ic("trash")}</button></div></div>`).join("") || `<p class="muted sm">Sin escenas. Usa la estructura: Gancho (con “lo que te llevas” en texto pequeño) → Problema → Solución + regalo. Título fijo y segundo 1 visual.</p>`}</div></div>
    ${F("textoPantalla", "Texto en pantalla", true)}${F("edicion", "Notas de edición", true)}${F("stories", "Stories de apoyo", true)}${F("descripcion", "Descripción para publicar", true)}
    <button class="btn sage" data-edit="0" style="align-self:flex-start">✓ Listo</button>
  </div>`;
}
function newGuion(extra = {}){
  const g = Object.assign({id: uid(), n: nextNum(), titulo: "", pilar: "", cat: "", etapa: "TOFU", formato: "Reel + TikTok", objetivo: "", duracion: "25–35 s", gancho: "", ganchos: [],
    escenas: STRUCT.map(s => ({t: s.t, nombre: s.n, digo: "", como: "", pantalla: ""})), textoPantalla: "", edicion: "", stories: "", descripcion: "", estado: "idea", fecha: "", hora: "", notas: "", links: {ig: "", tt: ""}, metricas: {}}, extra);
  DB.guiones.push(g); save(); return g;
}

/* ================= GRABAR (teleprompter) ================= */
let REC = null, wake = null;
const recPrefs = (() => { try { return Object.assign({fs: 2.6, notes: true}, JSON.parse(localStorage.getItem("bonxai-rec") || "{}")); } catch (e) { return {fs: 2.6, notes: true}; } })();
const saveRecPrefs = () => { try { localStorage.setItem("bonxai-rec", JSON.stringify(recPrefs)); } catch (e) {} };
function openRec(g){
  REC = {g, i: 0};
  let el = $("#rec"); if (!el) { el = document.createElement("div"); el.id = "rec"; el.className = "rec"; document.body.appendChild(el); }
  document.body.style.overflow = "hidden";
  try { navigator.wakeLock && navigator.wakeLock.request("screen").then(w => wake = w).catch(() => {}); } catch (e) {}
  drawRec();
}
function closeRec(){ const el = $("#rec"); if (el) el.remove(); REC = null; document.body.style.overflow = ""; try { wake && wake.release(); } catch (e) {} wake = null; }
function drawRec(){
  const {g, i} = REC, n = g.escenas.length, end = i >= n, s = g.escenas[i];
  $("#rec").innerHTML = `
    <div class="rec-top"><button data-recx="1" aria-label="Cerrar">✕ Salir</button><span class="ttl">${pad(g.n)} · ${esc(g.titulo)}</span>
      <button data-recn="1" class="${recPrefs.notes ? "on" : ""}">Notas</button><button data-recf="-1" aria-label="Letra más pequeña">A−</button><button data-recf="1" aria-label="Letra más grande">A+</button></div>
    <div class="rec-prog">${g.escenas.map((_, j) => `<i class="${j <= i ? "on" : ""}"></i>`).join("")}<i class="${end ? "on" : ""}"></i></div>
    <div class="rec-stage" id="recStage" style="--fs:${recPrefs.fs}rem">
    ${end ? `<div class="rec-end"><h2>¿Quedó? 🎬</h2><p style="opacity:.8">Antes de cerrar, revisa:</p>
        <div class="rec-ck">${CKG[1].items.map((t, j) => `<label><input type="checkbox" data-ck="${g.id}.${j}" ${DB.checks[g.id + "." + j] ? "checked" : ""}> ${esc(t)}</label>`).join("")}</div>
        <div class="row" style="justify-content:center;margin-top:8px"><button class="btn big y" data-recdone="${g.id}">✓ Marcar como grabado</button><button class="btn big" data-recgo="0">↺ Repetir desde el gancho</button></div></div>`
    : `<div class="rec-meta"><span class="chip">${esc(s.nombre)}</span><span>${esc(s.t)} · escena ${i + 1} de ${n}</span></div>
       <p class="rec-say">${esc(s.digo)}</p>
       ${recPrefs.notes && (s.como || s.pantalla) ? `<div class="rec-help">${s.como ? `<div><b>Cómo lo hago</b>${esc(s.como)}</div>` : ""}${s.pantalla ? `<div><b>En pantalla</b>${esc(s.pantalla)}</div>` : ""}</div>` : ""}
       ${i === 0 && g.ganchos.length ? `<div class="rec-help" style="grid-template-columns:1fr"><div><b>Ganchos alternos · graba 2 o 3 versiones</b>${g.ganchos.filter(x => x.txt !== s.digo).map(x => "• " + esc(x.txt)).join("<br>")}</div></div>` : ""}`}
    </div>
    <div class="rec-bot"><button data-recgo="${i - 1}" ${i === 0 ? "disabled style='opacity:.3'" : ""}>← Anterior</button><span class="hint">Toca la pantalla o usa ← → para avanzar</span>${end ? `<button data-recx="1">Cerrar</button>` : `<button class="pri" data-recgo="${i + 1}">${i === n - 1 ? "Terminar" : "Siguiente →"}</button>`}</div>`;
}
function recGo(i){ if (!REC) return; REC.i = Math.max(0, Math.min(REC.g.escenas.length, i)); drawRec(); }

/* ================= CALENDARIO ================= */
V_.calendario = () => {
  const mon = addD(mondayOf(today()), UI.wk * 7), tk = ymd(today());
  const days = Array.from({length: 7}, (_, i) => addD(mon, i));
  const sinFecha = DB.guiones.filter(g => !g.fecha && g.estado !== "publicado").sort(byNum);
  const rango = `${mon.getDate()} ${MESES[mon.getMonth()]} – ${days[6].getDate()} ${MESES[days[6].getMonth()]}`;
  return `
  <section class="card">
    <div class="sec"><div class="row wkh"><button class="btn sm" data-wk="-1">←</button><h2>${rango}</h2><button class="btn sm" data-wk="1">→</button>${UI.wk ? `<button class="btn sm ghost" data-wk="0">Esta semana</button>` : ""}</div>
      <div class="row"><button class="btn sage" data-fill="${ymd(mon)}">Rellenar semana con guiones listos</button></div></div>
    <div class="wk" style="margin-top:14px">${days.map(d => { const c = calOf(d), k = ymd(d), items = DB.guiones.filter(g => g.fecha === k).sort((a, b) => (a.hora || "").localeCompare(b.hora || ""));
      return `<div class="day ${k === tk ? "today" : ""}" style="--dc:${objCol(c.ob)}"><div class="dh"><b>${DIAS[d.getDay()].slice(0, 3)} ${d.getDate()}</b><small>${esc(c.pz)}</small><small style="opacity:.75">${esc(c.ob)}</small></div>
        <div class="dl">${items.map(g => `<button class="ci st-${g.estado}" data-go="guiones/${g.id}"><b>${esc(g.hora || "")} ${esc(g.formato)}</b>${esc(g.titulo || "Sin título")}</button>`).join("")}<button class="add" data-pickday="${k}">+ Agregar</button></div></div>`; }).join("")}</div>
    <div class="legend" style="margin-top:12px">${ESTADOS.map(([e, n]) => `<span><i class="dot st-${e}" style="background:var(--sc)"></i>${n}</span>`).join("")}</div>
  </section>

  <div class="grid g2">
    <section class="card"><div class="sec"><h3>Sin fecha todavía (${sinFecha.length})</h3></div>
      <div class="pieces" style="margin-top:10px">${sinFecha.length ? sinFecha.map(g => `<button class="ci st-${g.estado}" data-go="guiones/${g.id}" style="padding:8px 10px"><b>${pad(g.n)} · ${estLabel(g.estado)}</b>${esc(g.titulo || "Sin título")}</button>`).join("") : `<p class="muted">Todos los guiones tienen fecha 🎉</p>`}</div></section>
    <section class="card"><h3>Plan de 30 días</h3><p class="sm muted" style="margin-top:4px">Pon la fecha en que arrancaron. En “Hoy” verás en qué día y semana van.</p>
      <label class="f" style="margin-top:10px;max-width:220px">Inicio del plan<input type="date" data-db="inicioPlan" value="${esc(DB.inicioPlan)}"></label>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:12px">${WEEKS.map((w, i) => `<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="chip" style="background:${w.col}">S${i + 1}</span><span class="sm"><b>${esc(w.t)}:</b> ${esc(w.items[0])}</span></div>`).join("")}</div>
      <button class="btn sm" data-go="estrategia/plan" style="margin-top:10px">Ver plan completo</button></section>
  </div>`;
};
function fillWeek(monK){
  const mon = parseD(monK), tk = ymd(today());
  const pool = DB.guiones.filter(g => g.estado === "listo" && !g.fecha).sort(byNum);
  let n = 0;
  for (let i = 0; i < 6 && pool.length; i++) {
    const d = addD(mon, i), k = ymd(d); if (k < tk) continue;
    if (DB.guiones.some(g => g.fecha === k)) continue;
    const g = pool.shift(); g.fecha = k; g.hora = g.hora || (d.getDay() === 4 ? "18:00" : d.getDay() === 5 ? "17:00" : "12:00"); n++;
  }
  if (n) { save(); refresh(); toast(`${n} guiones programados esta semana`); } else toast(pool.length ? "Los días libres ya pasaron o están ocupados" : "No hay guiones “Listo para grabar” sin fecha");
}
function pickDay(k){
  const d = parseD(k), c = calOf(d), libres = DB.guiones.filter(g => g.fecha !== k && g.estado !== "publicado").sort((a, b) => (!!a.fecha - !!b.fecha) || byNum(a, b));
  modal(`<h3>${fmtD(d)}</h3><p class="sm">Toca: <b>${esc(c.pz)}</b> · Objetivo: <b>${esc(c.ob)}</b></p>
    <span class="lab">Elegir un guion</span><div class="pick">${libres.map(g => `<button data-assign="${g.id}" data-day="${k}"><b>${pad(g.n)}</b> · ${esc(g.titulo || "Sin título")} <span class="muted sm">· ${estLabel(g.estado)}${g.fecha ? " · ya en " + parseD(g.fecha).getDate() + " " + MESES[parseD(g.fecha).getMonth()] : ""}</span></button>`).join("") || `<p class="muted sm">No hay guiones disponibles.</p>`}</div>
    <span class="lab" style="margin-top:6px">O crear una pieza rápida</span>
    <div class="grid g2"><input type="text" id="qT" placeholder="Ej: Carrusel 5 pasos WhatsApp" value="${esc(c.ideas[0] || "")}"><select id="qF">${FORMATOS.map(f => `<option ${/carrusel/i.test(c.fm) && f === "Carrusel" ? "selected" : ""}>${f}</option>`).join("")}</select></div>
    <div class="row"><input type="time" id="qH" value="12:00" style="width:130px"><button class="btn wine" data-quick="${k}">${ic("plus")} Crear y programar</button><button class="btn ghost" data-close="1">Cancelar</button></div>`);
}
function modal(html){ closeModal(); const m = document.createElement("div"); m.className = "modal"; m.id = "modal"; m.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(m); m.addEventListener("click", e => { if (e.target === m) closeModal(); }); }
function closeModal(){ const m = $("#modal"); if (m) m.remove(); }

/* ================= MÉTRICAS ================= */
const MF = [["vistas","Vistas"],["alcance","Alcance"],["omision","Omisión 3 s %"],["ret","Visualiz. media %"],["guard","Guardados"],["comp","Envíos"],["visitas","Visitas perfil"],["seg","Seguidores"]];
const rate = (a, b) => a && b ? (a / b * 1000) : null;
function metList(){ const red = UI.red; return DB.guiones.filter(g => estIdx(g.estado) >= 3 || (g.metricas[red] && Object.keys(g.metricas[red]).length)).sort((a, b) => (b.fecha || "").localeCompare(a.fecha || "") || byNum(a, b)); }
function bestHTML(){
  const L = metList(), m = g => g.metricas[UI.red] || {};
  const bR = x => x.ret ? +x.ret : null;
  const best = (f, lab, col, pct) => { let top = null, v = -1; L.forEach(g => { const x = f(m(g)); if (x != null && x > v) { v = x; top = g; } }); return `<div style="--bc:${col}"><span class="lab" style="color:var(--ink)">${lab}</span>${top ? `<b>${pct ? v + "%" : v.toFixed(1)}</b><span class="sm">${pad(top.n)} · ${esc(top.titulo)}</span>` : `<b>—</b><span class="sm">Aún sin datos</span>`}</div>`; };
  return best(x => rate(+x.seg, +x.vistas), "Más seguidores ×1.000 vistas", "#D79A9A") + best(x => rate(+x.comp, +x.alcance), "Más envíos ×1.000 (meta 10)", "#AEC38E") + best(bR, "Mejor visualización media", "#F7D774", true);
}
V_.metricas = () => {
  const red = UI.red, L = metList(), m = g => g.metricas[red] || {};
  return `
  <section class="card">
    <div class="sec"><div class="tabs" style="position:static;margin:0;padding:0"><button class="${red === "ig" ? "on" : ""}" data-red="ig">Instagram</button><button class="${red === "tt" ? "on" : ""}" data-red="tt">TikTok</button></div>
      <span class="muted sm">Anota cada reel a las 48 h. Metas: omisión menor a 35 %, visualización media de más de la mitad, 10 envíos o más por cada 1.000 de alcance y seguidores por cada 1.000 vistas por encima del promedio (Airbnb ≈ 3,9).</span></div>
    <div class="best" id="bestBox" style="margin-top:14px">${bestHTML()}</div>
    <div class="tw" style="margin-top:14px">${L.length ? `<table class="mt"><thead><tr><th>Video</th>${MF.map(f => `<th>${f[1]}</th>`).join("")}<th>Envíos ×1k</th><th>Seg. ×1k vistas</th></tr></thead><tbody>
      ${L.map(g => { const x = m(g), rc = rate(+x.comp, +x.alcance), rs = rate(+x.seg, +x.vistas); return `<tr><td class="ttl"><a href="#guiones/${g.id}">${pad(g.n)} · ${esc(g.titulo)}</a><br><small class="muted">${g.fecha ? fmtD(parseD(g.fecha)) : "sin fecha"} · ${estLabel(g.estado)}</small></td>
        ${MF.map(([k, l]) => `<td data-l="${esc(l)}"><input type="number" min="0" inputmode="numeric" data-met="${k}" data-id="${g.id}" value="${esc(x[k] ?? "")}"></td>`).join("")}<td class="rate" data-l="Envíos ×1k" id="rc-${g.id}">${rc != null ? rc.toFixed(1) : "—"}</td><td class="rate" data-l="Seg. ×1k vistas" id="rs-${g.id}">${rs != null ? rs.toFixed(1) : "—"}</td></tr>`; }).join("")}</tbody></table>`
      : `<div class="empty">Cuando marques un guion como Editado o Publicado, aparece aquí para anotar sus números.</div>`}</div>
  </section>
  <section class="card"><h3>Aprendizajes de la semana</h3><p class="sm muted" style="margin-top:4px">${ANA_FIELDS.map(esc).join(" · ")}</p>
    <textarea data-db="notas" style="margin-top:10px;min-height:110px" placeholder="Escribe aquí qué aprendieron y qué van a probar…">${esc(DB.notas)}</textarea></section>
  <section><div class="sec" style="margin-bottom:10px"><h2>Qué significa cada número</h2></div>
    <div class="grid g3">${METRICS.map(x => `<div class="tile"><div class="bar" style="--pc:${x.col}"></div><b>${esc(x.t)}</b><span class="sm"><b>Mide:</b> ${esc(x.i)}</span><span class="sm"><b>Si sale bajo:</b> ${esc(x.b)}</span><span class="sm"><b>Prueba:</b> ${esc(x.p)}</span></div>`).join("")}</div></section>
  <section><div class="sec" style="margin-bottom:10px"><h2>Diagnóstico rápido</h2><span class="muted sm">Busca lo que te pasa</span></div>
    <div style="display:flex;flex-direction:column;gap:8px">${SINTOMAS.map(s => `<details class="acc"><summary>${esc(s.t)}</summary><div><p class="muted">${esc(s.ves)}</p><div class="grid g2"><div><span class="lab">Posibles causas</span><ul class="clean">${s.causa.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div><div><span class="lab">Qué probar</span><ul class="clean">${s.prueba.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div></div>${s.nota ? `<p class="sm"><b>Ojo:</b> ${esc(s.nota)}</p>` : ""}</div></details>`).join("")}</div></section>`;
};

/* ================= ESTRATEGIA ================= */
const TABS = [["resumen","Máster"],["estructura","Fórmula del guion"],["ganchos","Ganchos"],["stories","Stories"],["plataformas","Plataformas"],["checklist","Checklist"],["plan","Plan 4 semanas"],["nicho","Investigación 29 oct"]];
V_.estrategia = (tab) => {
  const t = TABS.find(x => x[0] === tab) ? tab : "resumen";
  return `<div class="tabs">${TABS.map(([k, n]) => `<button class="${t === k ? "on" : ""}" data-go="estrategia/${k}">${n}</button>`).join("")}</div>${EST[t]()}`;
};
const lst = a => `<ul class="clean">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
const EST = {
  resumen: () => `
    <section class="card w"><span class="lab">Máster del 18 nov 2026 · marca clara</span><h2 style="margin-top:6px;font-size:1.6rem">${esc(MASTER.tema)}</h2>
      <p style="margin-top:8px;opacity:.9"><i>${esc(MASTER.linea)}</i></p>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:12px">${MASTER.reglas.map((r, i) => `<p><b style="color:var(--butter)">${i + 1}.</b> ${esc(r)}</p>`).join("")}</div></section>
    <section class="card"><div class="sec"><h3>El embudo: para qué sirve cada video</h3><span class="sm muted">Máster 18 nov</span></div>
      <p class="sm" style="margin-top:6px">Una sola estrategia para todo: darme a conocer, dar valor, contar casos reales y ofrecer. Cada guion lleva su <b>etapa</b> y su <b>categoría</b> (las ves y filtras en Guiones).</p>
      <div class="tw"><table class="cmp" style="margin-top:8px"><thead><tr><th>Etapa</th><th>Objetivo</th><th>Qué publico</th><th>Peso semanal</th></tr></thead><tbody>${EMBUDO.map(r => `<tr><td><b>${esc(r[0])}</b></td><td data-l="Objetivo">${esc(r[1])}</td><td data-l="Qué publico">${esc(r[2])}</td><td data-l="Peso semanal">${esc(r[3])}</td></tr>`).join("")}</tbody></table></div>
      <p class="sm" style="margin-top:8px"><b>Avatar:</b> ${esc(AVATAR)}</p>
      <p class="sm muted" style="margin-top:4px">TOFU son temas amplios del mundo de tu avatar, para que quien se identifique sea un posible cliente. DIAGNÓSTICO se deja para reels de resultados y BOFU (máx. 1 reel cada 2 semanas).</p></section>
    <section class="card"><h3>Prueba C + I antes de grabar</h3>${lst(PRUEBA_CI)}<div style="margin-top:8px"><span class="lab">Cierres para ganar seguidores</span>${lst(CIERRES_TOFU)}</div></section>
    <section><h2 style="margin-bottom:10px">La semana: 7 reels en 5 formatos + 1-2 carruseles</h2><div class="grid g2">${SEMANA_META.map(m => `<div class="tile"><div class="bar" style="--pc:${m.col}"></div><div class="sec"><b>${esc(m.f)}</b><span class="chip">${m.meta}${m.max ? "-" + m.max : ""} por semana</span></div><span class="sm">${esc(m.que)}</span></div>`).join("")}</div>
      <div class="tw" style="margin-top:12px"><table class="cmp"><thead><tr><th>Día</th><th>Pieza</th><th>Para qué</th><th>Stories</th></tr></thead><tbody>${CAL.slice(0).sort((a, b) => ((a.gd + 6) % 7) - ((b.gd + 6) % 7)).map(c => `<tr><td><span class="dot" style="background:${objCol(c.ob)}"></span> ${esc(c.d)}</td><td data-l="Pieza">${esc(c.pz)}</td><td data-l="Para qué">${esc(c.ob)}</td><td data-l="Stories">${esc(c.st)}</td></tr>`).join("")}</tbody></table></div>
      <p class="sm muted" style="margin-top:6px">Desde el 1 dic: 2 hablando, 2 B-roll, 1 demo o animado, 1 POV con conocimiento y 1 cómico. Prueba hasta el 14 dic: que la mitad de los reels quede por debajo de 50 % de salto en 3 s. Si los hablados lo logran, vuelven a ser 3.</p></section>
    <section class="card" style="border-left:4px solid var(--wine)"><h3>Auditoría del 5 dic: lo que se ve en el segundo 1</h3><p class="sm muted" style="margin-top:4px">24 reels nuestros contra 4 referencias que la rompieron. La edición no es el problema: lo es qué se ve en el segundo 1, la familia del gancho y cuándo llega lo prometido.</p>
      <div class="grid g2" style="margin-top:10px">${DIAG5.cifras.map(c => `<div class="tile"><span style="font:700 1.6rem/1 var(--display)">${esc(c[0])}</span><span class="sm">${esc(c[1])}</span></div>`).join("")}</div>
      <div style="margin-top:10px"><span class="lab">Las 4 diferencias</span>${lst(DIAG5.causas)}</div>
      <div style="margin-top:10px"><span class="lab">Reglas nuevas (en prueba hasta el 21 dic)</span>${lst(DIAG5.reglas)}</div>
      <p class="sm" style="margin-top:8px"><a href="${DIAG5.link}" target="_blank" rel="noopener">Ver la auditoría completa</a></p></section>
    <section class="card"><h3>Diagnóstico del 30 nov: se decide en 3 segundos</h3><p class="sm muted" style="margin-top:4px">105 reels. Si se va menos de la mitad en 3 s, el reel sale de tus seguidores; si no, se queda en 200-300.</p>
      <div class="grid g2" style="margin-top:10px">${DIAG30.cifras.map(c => `<div class="tile"><span style="font:700 1.6rem/1 var(--display)">${esc(c[0])}</span><span class="sm">${esc(c[1])}</span></div>`).join("")}</div>
      <div style="margin-top:10px"><span class="lab">Por qué se van de los hablados</span>${lst(DIAG30.causas)}</div>
      <p class="sm" style="margin-top:8px"><a href="${DIAG30.link}" target="_blank" rel="noopener">Ver el informe completo (con la parte de Juli)</a></p></section>
    <section class="card"><h3>Lo que falla hoy en Instagram (diagnóstico del 15 nov)</h3><p class="sm muted" style="margin-top:4px">El gancho no es el problema: la omisión en los 3 primeros segundos va de 19 % a 38 % en los mejores reels.</p>
      <div class="grid g2" style="margin-top:10px">${MASTER.fallas.map((f, i) => `<div><b>${i + 1}. ${esc(f[0])}</b><p class="sm muted">${esc(f[1])}</p></div>`).join("")}</div>
      <p class="sm" style="margin-top:10px;background:#FFF3D6;border-left:4px solid var(--wine);padding:6px 8px;border-radius:6px"><b>Tu hueco:</b> ${esc(MASTER.hueco)}</p></section>
    <section class="card"><h3>Metas de cada reel (a las 48 h)</h3><div class="tw"><table class="cmp" style="margin-top:8px"><tbody>${METAS_REEL.map(m => `<tr><td>${esc(m[0])}</td><td>${esc(m[1])}</td></tr>`).join("")}</tbody></table></div>
      <p class="sm muted" style="margin-top:6px">Un reel que cumple las tres primeras se replica con otro caso. Uno que falla en omisión necesita otro gancho, no otro tema.</p></section>`,
  estructura: () => `
    <section><h2 style="margin-bottom:4px">Fórmula TOFU de 4 tiempos</h2><p class="sm muted" style="margin-bottom:10px">Desde el 5 dic, para los 5-6 reels TOFU de la semana: promesa → entrega antes del segundo 3 → escalada → regalo.</p><div class="struct">${TOFU4.map(s => `<div style="--pc:${s.col};--pk:${s.k}"><small>${esc(s.t)}</small><b>${esc(s.n)}</b><p class="sm" style="margin-top:4px">${esc(s.d)}</p></div>`).join("")}</div></section>
    <section><h2 style="margin-bottom:4px">Las 4 plantillas TOFU</h2><p class="sm muted" style="margin-bottom:10px">De los reels que trajimos con Apify. Se copia la estructura y el segundo 1, nunca el contenido.</p>
      <div class="grid g2">${PLANTILLAS.map(p => `<div class="tile"><b>${esc(p.n)}</b><span class="sm muted">${esc(p.ref)}</span><span class="sm">${esc(p.t)}</span><span class="sm"><b>Segundo 1:</b> ${esc(p.s1)}</span><div class="copyline" style="border:0;padding:0"><span style="font:700 1rem/1.3 var(--display)">“${esc(p.ej)}”</span><button class="btn sm ghost" data-copy="${esc(p.ej)}">${ic("copy")}</button></div></div>`).join("")}</div></section>
    <section><h2 style="margin-bottom:4px">Fórmula de 7 bloques (MOFU, BOFU y carruseles)</h2><p class="sm muted" style="margin-bottom:10px">PAS + Antes-Después-Puente + AIDA. Regla de oro: el gancho habla de él, la prueba habla de mí.</p><div class="struct">${STRUCT.map(s => `<div style="--pc:${s.col};--pk:${s.k}"><small>${esc(s.t)}</small><b>${esc(s.n)}</b><p class="sm" style="font-style:italic;margin-top:4px">${esc(s.q)}</p><p class="sm" style="margin-top:4px">${esc(s.d)}</p></div>`).join("")}</div></section>
    <section class="card"><h3>Orden de la historia: conflicto primero</h3><p class="sm muted" style="margin-top:4px">El relato clásico va en orden: inicio, desarrollo y final. En redes es muy lento, porque tarda en llegar al conflicto y la gente se va antes. Toda historia (un caso, un cliente, la tuya) se cuenta así:</p>
      <div class="tw"><table class="cmp" style="margin-top:8px"><thead><tr><th>Paso</th><th>Qué va</th><th>Bloques</th></tr></thead><tbody>${HISTORIA.pasos.map(p => `<tr><td><b>${esc(p[0])}</b></td><td data-l="Qué va">${esc(p[1])}</td><td data-l="Bloques">${esc(p[2])}</td></tr>`).join("")}</tbody></table></div>
      <div style="margin-top:10px"><span class="lab">Prueba de la primera frase: ¿es el peor momento o el resultado?</span><p class="sm">Si arranca con algo de esto, está en orden cronológico. Busca el momento de tensión, ponlo de primero y cuenta el antes en una frase.</p><div class="row" style="margin-top:6px">${HISTORIA.alarma.map(a => `<span class="chip">${esc(a)}</span>`).join("")}</div></div>
      <div class="grid g2" style="margin-top:10px">${HISTORIA.ejemplos.map(e => `<div class="tile"><b>${esc(e.n)}</b><span class="sm muted">Así no: ${esc(e.no)}</span><span class="sm"><b>Así sí:</b></span><span style="font:700 1rem/1.3 var(--display)">“${esc(e.si)}”</span></div>`).join("")}</div>
      <p class="sm muted" style="margin-top:8px">${esc(HISTORIA.estilos)}</p></section>
    <section class="card"><h3>Versión según el tipo de guion</h3><div class="tw"><table class="cmp" style="margin-top:8px"><thead><tr><th>Tipo</th><th>Duración</th><th>Bloques</th></tr></thead><tbody>${TIPOS_GUION.map(r => `<tr><td>${esc(r[0])}</td><td data-l="Duración" style="white-space:nowrap">${esc(r[1])}</td><td data-l="Bloques">${esc(r[2])}</td></tr>`).join("")}</tbody></table></div>
      <div style="margin-top:10px"><span class="lab">Retención</span>${lst(RETENCION)}</div></section>
    <section class="card"><h3>Edición para Juli: que no se vayan en 3 segundos</h3><p class="sm muted" style="margin-top:4px">Reglas del diagnóstico del 30 nov. Cada guion trae su “TÍTULO FIJO” y su “segundo 1” en Texto en pantalla y en Edición.</p>
      <div class="grid g2" style="margin-top:10px">${EDICION_JULI.map((r, i) => `<div><b>${i + 1}. ${esc(r[0])}</b><p class="sm muted">${esc(r[1])}</p></div>`).join("")}</div>
      <div style="margin-top:10px"><span class="lab">Antes de mandar el video, 5 pruebas</span>${lst(PRUEBAS_JULI)}</div></section>
    <section><h2 style="margin-bottom:10px">Más técnicas</h2><div class="grid g2">${TECNICAS.map(x => `<div class="tile"><div class="bar" style="--pc:${x.col}"></div><b>${esc(x.t)}</b><span class="sm">${esc(x.d)}</span><span class="sm"><b>En la práctica:</b> ${esc(x.p)}</span></div>`).join("")}</div></section>`,
  ganchos: () => `
    <section><h2 style="margin-bottom:4px">Las 6 categorías del embudo</h2><p class="sm muted" style="margin-bottom:10px">Cada reel usa curiosidad (para que se quede) e identificación (para que sepa que es para él). Las ideas de cada categoría viven en Guiones: filtra por categoría.</p>
      <div class="grid g2">${TOFU_CAT.map(k => `<div class="tile"><div class="bar" style="--pc:${k.col}"></div><b>${esc(k.n)}</b><span class="sm muted">${esc(k.q)}</span><span class="sm"><b>Curiosidad:</b> ${esc(k.c)}</span><span class="sm"><b>Identificación:</b> ${esc(k.i)}</span><div class="copyline" style="border:0;padding:0"><span style="font:700 1rem/1.3 var(--display)">“${esc(k.g)}”</span><button class="btn sm ghost" data-copy="${esc(k.g)}">${ic("copy")}</button></div></div>`).join("")}</div></section>
    <section><h2 style="margin-bottom:4px">Familias de gancho para TOFU (5 dic)</h2><p class="sm muted" style="margin-bottom:10px">Cada guion anota su código (T1-T9) y su segundo 1. El radar los cruza con la tasa de omisión.</p>
      <div class="grid g2">${FAM_TOFU.map(f => `<div class="tile"><b>${esc(f[0])} · ${esc(f[1])}</b><span class="sm muted">${esc(f[2])}</span><div class="copyline" style="border:0;padding:0"><span style="font:700 1rem/1.3 var(--display)">“${esc(f[3])}”</span><button class="btn sm ghost" data-copy="${esc(f[3])}">${ic("copy")}</button></div></div>`).join("")}</div>
      <div class="card" style="margin-top:10px"><span class="lab">Lo que hunde un gancho en esta cuenta (salto en 3 s)</span><div class="grid g2" style="margin-top:6px">${FAM_HUNDE.map(h => `<div><b>${esc(h[0])}</b><p class="sm muted">${esc(h[1])}</p><p class="sm"><b>En vez:</b> ${esc(h[2])}</p></div>`).join("")}</div></div></section>
    <section><h2 style="margin-bottom:4px">Ganchos probados en la competencia</h2><p class="sm muted" style="margin-bottom:10px">221 posts de 5 cuentas (Apify). “×” = cuántas veces rindió frente a lo normal de esa misma cuenta. Cada guion trae uno de estos como gancho B: se graban los dos y el B sale como Reel de prueba. Toca para copiar nuestra versión.</p>
      <div class="grid g2">${GANCHOS_PROBADOS.map(h => `<div class="tile"><b>${esc(h.p)}</b><span class="sm muted">${esc(h.o)} · ${esc(h.c)}</span><div class="copyline" style="border:0;padding:0"><span style="font:700 1rem/1.3 var(--display)">“${esc(h.n)}”</span><button class="btn sm ghost" data-copy="${esc(h.n)}">${ic("copy")}</button></div></div>`).join("")}</div>
      <div class="card" style="margin-top:10px"><span class="lab">Lo que hunde un gancho (misma muestra)</span>${lst(GANCHOS_HUNDEN)}</div></section>
    <section><h2 style="margin-bottom:4px">Banco de ganchos del máster</h2><p class="sm muted" style="margin-bottom:10px">Las marcadas MOFU ya no abren un reel TOFU (5 dic): van en carruseles y casos. Rota 3-4 familias por semana y nunca la misma dos veces seguidas. Graba 2-3 aperturas por video y quédate con la más natural. Toca un ejemplo para copiarlo.</p>
      <div class="grid g2">${HOOK_FAM.map(f => `<div class="tile"><b>${esc(f.n)}</b><span class="sm muted">${esc(f.p)}</span>${f.ej.map(e => `<div class="copyline" style="border:0;padding:0"><span style="font:700 1rem/1.3 var(--display)">“${esc(e)}”</span><button class="btn sm ghost" data-copy="${esc(e)}">${ic("copy")}</button></div>`).join("")}</div>`).join("")}</div></section>
    <section><h2 style="margin-bottom:10px">Fórmulas anteriores</h2><div class="grid g2">${GANCHO_FORMULAS.map(f => `<div class="tile"><b>${esc(f.n)}</b><p style="font:700 1.05rem/1.3 var(--display)">“${esc(f.ej)}”</p><span class="sm muted">${esc(f.cuando)}</span></div>`).join("")}</div></section>
    <section class="card"><h3>Plantillas para completar</h3><p class="sm muted">Cambia lo que está entre corchetes. Toca para copiar.</p><div style="margin-top:8px">${HOOKS.map(h => `<div class="copyline"><span>${esc(h)}</span><button class="btn sm ghost" data-copy="${esc(h)}">${ic("copy")}</button></div>`).join("")}</div></section>
    <section class="card"><h3>Tipos de gancho para variar</h3><div class="row" style="margin-top:8px">${HOOK_TYPES.map(h => `<span class="chip">${esc(h)}</span>`).join("")}</div></section>`,
  stories: () => `
    <section class="card"><h3>Las 4 Stories del día</h3><div class="grid g4" style="margin-top:10px">${STORY_SLOTS.map(s => `<div class="tile"><b>${esc(s[1])} · ${esc(s[2])}</b><span class="sm">${esc(s[3])}</span></div>`).join("")}</div></section>
    <section><h2 style="margin-bottom:10px">Secuencia de 5 Stories</h2><div class="struct">${STORY_SLIDES.map(s => `<div style="--pc:${s.col}"><small>${s.n} · ${esc(s.stk)}</small><b>${esc(s.tipo)}</b><p class="sm" style="margin-top:4px">“${esc(s.ej)}”</p><p class="sm" style="margin-top:4px">${esc(s.how)}</p></div>`).join("")}</div></section>
    <section class="card"><h3>El día que sale un Reel</h3><div class="grid g4" style="margin-top:10px">${REEL_DAY.map((r, i) => `<div class="tile"><b>${i + 1}. ${esc(r.t)}</b><span class="sm">${esc(r.d)}</span></div>`).join("")}</div></section>
    <section><h2 style="margin-bottom:10px">Banco de dinámicas</h2><div class="grid g2">${STORY_BANK.map(s => `<div class="tile"><div class="bar" style="--pc:${s.col}"></div><div class="sec"><b>${esc(s.n)}</b><span class="chip">${esc(s.st)}</span></div><span class="sm muted">${esc(s.que)}</span><div class="copyline" style="border:0;padding:0"><span class="sm">“${esc(s.ex)}”</span><button class="btn sm ghost" data-copy="${esc(s.ex)}">${ic("copy")}</button></div><span class="sm"><b>Cómo:</b> ${esc(s.how)}</span></div>`).join("")}</div></section>`,
  plataformas: () => `
    <section class="card"><h3>Instagram vs. TikTok</h3><div class="tw"><table class="cmp" style="margin-top:8px"><thead><tr><th></th><th>Instagram</th><th>TikTok</th></tr></thead><tbody>${CMP.map(r => `<tr><td>${esc(r[0])}</td><td data-l="Instagram">${esc(r[1])}</td><td data-l="TikTok">${esc(r[2])}</td></tr>`).join("")}</tbody></table></div></section>
    <section class="card"><h3>Un video, dos apps</h3><div class="grid g3" style="margin-top:10px">${ADAPT_STEPS.map((s, i) => `<div class="tile"><b>${i + 1}. ${esc(s[0])}</b><span class="sm">${esc(s[1])}</span></div>`).join("")}</div>
      <div class="grid g2" style="margin-top:12px"><div><span class="lab">Se mantiene</span>${lst(KEEP)}</div><div><span class="lab">Se adapta</span>${lst(CHANGE)}</div></div></section>
    <div class="grid g2"><section class="card"><h3>Antes de publicar</h3><div style="margin-top:8px">${lst(PUB_BEFORE)}</div></section><section class="card"><h3>Después de publicar</h3><div style="margin-top:8px">${lst(PUB_AFTER)}</div></section></div>
    <div class="grid g2">${Object.keys(SALUD).map(k => `<section class="card"><h3>Salud del perfil · ${k}</h3><div style="margin-top:8px">${lst(SALUD[k])}</div></section>`).join("")}</div>`,
  checklist: () => `<section class="tile" style="border-top:8px solid var(--wine)"><b style="font:800 1.1rem var(--display)">A cámara (máster)</b>${lst(CK_CAMARA)}</section>
    <p class="muted">Lista general para cada video. La parte de “Al grabar” también aparece al terminar el modo grabar.</p>
    <div class="grid g2">${CKG.map(c => `<section class="tile" style="border-top:8px solid ${c.col}"><b style="font:800 1.1rem var(--display)">${esc(c.t)}</b>${lst(c.items)}</section>`).join("")}</div>`,
  plan: () => `
    <section class="card"><h3>Plan de 4 semanas (máster)</h3><div class="tw"><table class="cmp" style="margin-top:8px"><thead><tr><th>Semana</th><th>Hablando (4)</th><th>B-roll (2)</th><th>Cómico (1)</th><th>Carrusel</th><th>Tarea clave</th></tr></thead><tbody>${PLAN4.map(r => `<tr><td>${esc(r[0])}</td><td data-l="Hablando (4)">${esc(r[1])}</td><td data-l="B-roll (2)">${esc(r[2])}</td><td data-l="Cómico (1)">${esc(r[3])}</td><td data-l="Carrusel">${esc(r[4])}</td><td data-l="Tarea clave">${esc(r[5])}</td></tr>`).join("")}</tbody></table></div>
      <p class="sm muted" style="margin-top:6px">“Máster N” = guion N del documento máster; en la app se llaman igual al empezar el título.</p></section>
    <section class="card"><h3>La semana tipo</h3><div class="tw"><table class="cmp" style="margin-top:8px"><thead><tr><th>Día</th><th>Pieza</th><th>Formato</th><th>Objetivo</th><th>Stories</th></tr></thead><tbody>${CAL.map(c => `<tr><td><span class="dot" style="background:${objCol(c.ob)}"></span> ${esc(c.d)}</td><td data-l="Pieza">${esc(c.pz)}</td><td data-l="Formato">${esc(c.fm)}</td><td data-l="Objetivo">${esc(c.ob)}</td><td data-l="Stories">${esc(c.st)}</td></tr>`).join("")}</tbody></table></div></section>
    <section class="card"><h3>Ideas extra</h3><div class="grid g2" style="margin-top:8px"><div><span class="lab">Carruseles</span>${lst(CARRUSEL_IDEAS)}</div><div><span class="lab">Noticias con criterio</span>${lst(NOTICIA_IDEAS)}</div></div></section>`,
  nicho: () => `
    <p class="muted">Investigación del 29 de octubre de 2026 sobre lo que se está moviendo en IA para negocios.</p>
    <div class="grid g2">${NICHO.map(n => `<div class="tile"><b>${esc(n.t)}</b><span class="sm">${esc(n.d)}</span><span class="sm" style="background:#FFF3D6;border-left:4px solid var(--wine);padding:6px 8px;border-radius:6px"><b>Para ustedes:</b> ${esc(n.q)}</span></div>`).join("")}</div>
    <section class="card"><h3>Fuentes</h3><ul class="clean" style="margin-top:8px">${NICHO_FUENTES.concat(OFFICIAL).map(f => `<li><a href="${esc(f[1])}" target="_blank" rel="noopener">${esc(f[0])}</a></li>`).join("")}</ul></section>`
};

/* ================= DATOS / GITHUB ================= */
function dataModal(){
  const c = ghCfg();
  modal(`<h3>Datos y GitHub</h3>
    <p class="sm">Todo vive en un solo archivo: <b>data/db.json</b> (${DB.guiones.length} guiones). Se guarda solo en este equipo${CLOUD ? " y en la nube de Claude" : ""}. Para el repositorio, súbelo a GitHub.</p>
    <p class="sm"><b>Estado:</b> ${ghDirty ? "hay cambios sin subir a GitHub" : "GitHub al día"} · última edición ${DB.actualizado ? new Date(DB.actualizado).toLocaleString("es-CO") : "—"}</p>
    <div class="row"><button class="btn wine" data-ghpush="1">${ic("up")} Subir a GitHub</button><button class="btn" data-ghpull="1">${ic("down")} Traer de GitHub</button></div>
    <details class="acc"><summary>Configurar GitHub</summary><div>
      <div class="grid g2"><label class="f">Usuario u organización<input type="text" id="ghO" value="${esc(c.owner)}" placeholder="felipeog"></label><label class="f">Repositorio<input type="text" id="ghR" value="${esc(c.repo)}" placeholder="bonxai-contenido"></label>
      <label class="f">Rama<input type="text" id="ghB" value="${esc(c.branch)}"></label><label class="f">Archivo<input type="text" id="ghP" value="${esc(c.path)}"></label></div>
      <label class="f">Token (fine-grained, permiso “Contents: Read and write” solo en ese repo)<input type="password" id="ghT" value="${esc(c.token)}" placeholder="github_pat_…"></label>
      <label class="sm" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ghA" ${c.auto ? "checked" : ""}> Subir automáticamente unos segundos después de cada cambio</label>
      <p class="sm muted">El token se guarda solo en este navegador. Cada persona configura el suyo en su celular o computador.</p>
      <button class="btn sage" data-ghsave="1" style="align-self:flex-start">Guardar configuración</button></div></details>
    <div class="row"><button class="btn" data-export="1">${ic("down")} Exportar db.json</button><label class="btn">${ic("up")} Importar db.json<input type="file" accept="application/json,.json" id="impF" hidden></label></div>
    <button class="btn ghost" data-close="1" style="align-self:flex-end">Cerrar</button>`);
}

/* ================= EVENTOS ================= */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-go],[data-vista],[data-tipo],[data-rec],[data-new],[data-edit],[data-estado],[data-usehook],[data-copy],[data-copy-g],[data-dup],[data-del],[data-filter],[data-addsc],[data-delsc],[data-mvsc],[data-addhook],[data-delhook],[data-wk],[data-fill],[data-pickday],[data-assign],[data-quick],[data-close],[data-red],[data-recx],[data-recgo],[data-recn],[data-recf],[data-recdone],[data-data],[data-ghpush],[data-ghpull],[data-ghsave],[data-export]");
  if (!t) { if (REC && e.target.closest("#recStage") && !e.target.closest("input,label,button")) { const r = $("#recStage").getBoundingClientRect(); recGo(REC.i + (e.clientX < r.left + r.width / 3 ? -1 : 1)); } return; }
  const d = t.dataset;
  if (d.go != null) { if (d.go.startsWith("guiones")) UI.edit = false; closeModal(); go(d.go); return; }
  if (d.tipo != null) { UI.tipo = d.tipo; const f = filtered()[0]; if (window.innerWidth > 900 && f) go("guiones/" + f.id); else rerenderList(); return; }
  if (d.vista) { UI.vista = d.vista; UI.estado = ""; UI.tipo = ""; const f = filtered()[0]; if (window.innerWidth > 900 && f) go("guiones/" + f.id); else if (route().a || route().v !== "guiones") go("guiones"); else refresh(); return; }
  if (d.rec) { go("grabar/" + d.rec); return; }
  if (d.new) { const g = newGuion(); UI.edit = true; UI.estado = ""; UI.vista = "pend"; go("guiones/" + g.id); return; }
  if (d.edit != null) { UI.edit = d.edit === "1"; refresh(); return; }
  if (d.estado) { const g = G(d.id), antes = yaGrabado(g); g.estado = d.estado; save(); refresh(); if (d.estado === "publicado") toast("¡Publicado! Anota sus números en Métricas en unos días"); else if (!antes && yaGrabado(g)) toast("Pasó a “Ya grabados” ✓"); else if (antes && !yaGrabado(g)) toast("Volvió a “Por grabar”"); return; }
  if (d.usehook) { const g = G(d.id), old = g.gancho; g.gancho = d.usehook; if (g.escenas[0] && g.escenas[0].digo === old) g.escenas[0].digo = d.usehook; save(); refresh(); toast("Gancho cambiado"); return; }
  if (d.copy != null) { copy(d.copy); return; }
  if (d.copyG) { copy(scriptText(G(d.copyG))); return; }
  if (d.dup) { const s = G(d.dup), g = JSON.parse(JSON.stringify(s)); Object.assign(g, {id: uid(), n: nextNum(), titulo: s.titulo + " (copia)", estado: "idea", fecha: "", hora: "", links: {ig: "", tt: ""}, metricas: {}}); DB.guiones.push(g); save(); go("guiones/" + g.id); toast("Duplicado"); return; }
  if (d.del) { const g = G(d.del); if (confirm(`¿Eliminar “${g.titulo || "este guion"}”? Esto no se puede deshacer.`)) { DB.guiones = DB.guiones.filter(x => x !== g); if (!DB.borrados.includes(g.id)) DB.borrados.push(g.id); save(); go("guiones"); toast("Eliminado"); } return; }
  if (d.filter) { UI.vista = estIdx(d.filter) >= 2 ? "hechos" : "pend"; UI.estado = d.filter; UI.pilar = ""; UI.q = ""; const f = filtered()[0]; go("guiones" + (f && window.innerWidth > 900 ? "/" + f.id : "")); if (route().v === "guiones") refresh(); return; }
  if (d.addsc) { G(d.addsc).escenas.push({t: "", nombre: "", digo: "", como: "", pantalla: ""}); save(); refresh(); return; }
  if (d.delsc != null) { G(d.id).escenas.splice(+d.delsc, 1); save(); refresh(); return; }
  if (d.mvsc) { const a = G(d.id).escenas, i = +d.i, j = i + +d.mvsc; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save(); refresh(); return; }
  if (d.addhook) { G(d.addhook).ganchos.push({tipo: "", txt: ""}); save(); refresh(); return; }
  if (d.delhook != null) { G(d.id).ganchos.splice(+d.delhook, 1); save(); refresh(); return; }
  if (d.wk != null) { UI.wk = d.wk === "0" ? 0 : UI.wk + +d.wk; refresh(); return; }
  if (d.fill) { fillWeek(d.fill); return; }
  if (d.pickday) { pickDay(d.pickday); return; }
  if (d.assign) { const g = G(d.assign); g.fecha = d.day; if (!g.hora) g.hora = "12:00"; save(); closeModal(); refresh(); toast("Programado para el " + fmtD(parseD(d.day))); return; }
  if (d.quick) { const tt = $("#qT").value.trim(); if (!tt) { toast("Escribe un título"); return; } const f = $("#qF").value; const ex = {titulo: tt, formato: f, fecha: d.quick, hora: $("#qH").value}; if (/Carrusel|Stories|Otro/.test(f)) ex.escenas = []; newGuion(ex); closeModal(); refresh(); toast("Creado y programado"); return; }
  if (d.close) { closeModal(); return; }
  if (d.red) { UI.red = d.red; refresh(); return; }
  if (d.recx) { go("guiones/" + (REC ? REC.g.id : "")); return; }
  if (d.recgo != null) { recGo(+d.recgo); return; }
  if (d.recn) { recPrefs.notes = !recPrefs.notes; saveRecPrefs(); drawRec(); return; }
  if (d.recf) { recPrefs.fs = Math.max(1.4, Math.min(4.6, +(recPrefs.fs + +d.recf * 0.3).toFixed(1))); saveRecPrefs(); drawRec(); return; }
  if (d.recdone) { const g = G(d.recdone); if (estIdx(g.estado) < 2) g.estado = "grabado"; save(); toast(esVoz(g) ? "¡Voz grabada! 🎙️ Sigue en Solo voz hasta que se edite" : "¡Grabado! 🎬 Pasó a “Grabados”"); go("guiones/" + g.id); return; }
  if (d.data) { dataModal(); return; }
  if (d.ghsave) { ghSave({owner: $("#ghO").value.trim(), repo: $("#ghR").value.trim(), branch: $("#ghB").value.trim() || "main", path: $("#ghP").value.trim() || "data/db.json", token: $("#ghT").value.trim(), auto: $("#ghA").checked}); toast("Configuración guardada"); return; }
  if (d.ghpush) { closeModal(); ghPush(false); return; }
  if (d.ghpull) { closeModal(); ghPull(); return; }
  if (d.export) { exportJSON(); return; }
});
document.addEventListener("input", e => {
  const el = e.target, d = el.dataset; if (!d) return;
  if (el.tagName === "TEXTAREA") { el.style.height = "auto"; el.style.height = (el.scrollHeight + 4) + "px"; }
  if (d.gf) { const g = G(d.id); g[d.gf] = el.value; save(); if (d.gf === "titulo") { const h = $(".gd-head h2"); if (h) h.textContent = el.value || "Nuevo guion"; } if (d.gf === "voz") { if (!el.value) delete g.voz; save(); UI.vista = vistaDe(g); refresh(); return; } if (d.gf === "fecha" || d.gf === "formato" || d.gf === "pilar" || d.gf === "cat" || d.gf === "etapa") rerenderList(); return; }
  if (d.gs) { G(d.id).escenas[+d.i][d.gs] = el.value; save(); return; }
  if (d.gh) { G(d.id).ganchos[+d.i][d.gh] = el.value; save(); return; }
  if (d.gl) { G(d.id).links[d.gl] = el.value; save(); return; }
  if (d.db) { DB[d.db] = el.value; save(); return; }
  if (d.met) { const g = G(d.id); g.metricas[UI.red] = g.metricas[UI.red] || {}; if (el.value === "") delete g.metricas[UI.red][d.met]; else g.metricas[UI.red][d.met] = +el.value; save();
    const x = g.metricas[UI.red], rc = rate(+x.comp, +x.alcance), rs = rate(+x.seg, +x.vistas); $("#rc-" + g.id).textContent = rc != null ? rc.toFixed(1) : "—"; $("#rs-" + g.id).textContent = rs != null ? rs.toFixed(1) : "—"; $("#bestBox").innerHTML = bestHTML(); return; }
  if (d.ui) { UI[d.ui] = el.value; rerenderList(); if (d.ui === "q") { const s = $("[data-ui=q]"); s.focus(); s.setSelectionRange(s.value.length, s.value.length); } return; }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.dataset && el.dataset.ck) { DB.checks[el.dataset.ck] = el.checked; save(); }
  if (el.id === "impF" && el.files[0]) { importJSON(el.files[0]); closeModal(); }
  if (el.dataset && (el.dataset.gf === "fecha" || el.dataset.db === "inicioPlan")) { /* ya guardado en input */ }
});
function rerenderList(){ const l = $("#glList"); if (l) { const sel = route().a; l.innerHTML = listHTML(sel); counts(); } }
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { if ($("#modal")) closeModal(); else if (REC) $("[data-recx]").click(); }
  if (!REC || e.target.matches("input,textarea,select")) return;
  if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); recGo(REC.i + 1); }
  if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); recGo(REC.i - 1); }
});
window.addEventListener("hashchange", render);

(async function init(){
  buildNav();
  await loadDB();
  render();
  initCloud();
})();
