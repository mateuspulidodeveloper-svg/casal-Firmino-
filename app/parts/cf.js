/* =====================================================================
   CASAL FIRMINO — diário de pescarias e momentos, mapa organizado,
   estatísticas e sincronização entre os dois celulares (Bluetooth / Wi-Fi).
   ===================================================================== */
(function(){
"use strict";
var CF = window.CF = window.CF || {};
var APP = window.CFApp || null; /* ponte Android (não existe no navegador) */

/* ---------------- utilidades ---------------- */
function $(id){ return document.getElementById(id); }
function esc(s){ if(s === null || s === undefined) return ""; return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function I(n, cls){ return "<svg class='i " + (cls || "") + "'><use href='#i-" + n + "'/></svg>"; }
function p2(n){ return (n < 10 ? "0" : "") + n; }
function isoDate(d){ return d.getFullYear() + "-" + p2(d.getMonth()+1) + "-" + p2(d.getDate()); }
function hm(d){ return p2(d.getHours()) + ":" + p2(d.getMinutes()); }
function brDate(iso){ if(!iso) return ""; var a = iso.split("-"); return a[2] + "/" + a[1] + "/" + a[0]; }
var MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
var SEMANA = ["dom","seg","ter","qua","qui","sex","sáb"];
function longDate(iso){ if(!iso) return ""; var d = new Date(iso + "T12:00:00"); return SEMANA[d.getDay()] + ", " + d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); }
function rnd8(){ var s = ""; for(var i=0;i<8;i++) s += "0123456789abcdef"[Math.floor(Math.random()*16)]; return s; }
function hash8(str){ var h = 0x811c9dc5; for(var i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = (h * 0x01000193) >>> 0; } return ("0000000" + h.toString(16)).slice(-8); }
function num(v){ if(v === "" || v === null || v === undefined) return null; var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; }
function fmtNum(v, d){ if(v === null || v === undefined || !isFinite(v)) return "--"; return (Math.round(v * Math.pow(10, d||0)) / Math.pow(10, d||0)).toString().replace(".", ","); }
function money(v){ return "R$ " + (Math.round(v*100)/100).toFixed(2).replace(".", ","); }
function norm(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); }
function haptic(ms){ try{ if(APP && APP.vibrar) APP.vibrar(ms || 12); }catch(e){} }
function stars(n){ var o = ""; for(var i=1;i<=5;i++) o += "<svg class='i fill' style='color:" + (i <= n ? "#ffc94d" : "#3b5560") + "'><use href='#i-star'/></svg>"; return o; }
function minutos(a, b){ if(!a || !b) return 0; var x = a.split(":"), y = b.split(":"); var m = (+y[0]*60 + +y[1]) - (+x[0]*60 + +x[1]); if(m < 0) m += 24*60; return m; }
function fmtDur(m){ if(!m) return ""; var h = Math.floor(m/60), r = m % 60; return h ? h + "h" + (r ? p2(r) : "") : r + " min"; }
function hasLL(r){ return r && r.lat !== null && r.lat !== undefined && isFinite(r.lat); }

var toastT = null;
function toast(msg){
  var t = $("cfToast"); if(!t) return;
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove("show"); }, 2600);
}
CF.toast = toast;
var confirmCb = null;
function ask(text, ok, opts){
  opts = opts || {};
  $("cfConfirmText").textContent = text;
  var inp = $("cfConfirmInput");
  inp.style.display = opts.input ? "block" : "none";
  inp.value = opts.value || ""; inp.placeholder = opts.placeholder || "";
  $("cfConfirmYes").textContent = opts.yes || "OK";
  $("cfConfirmNo").textContent = opts.no || "CANCELAR";
  confirmCb = ok; CF._askNo = opts.onNo || null;
  $("cfConfirm").classList.add("show");
  if(opts.input) setTimeout(function(){ inp.focus(); }, 80);
}
function closeAsk(){ $("cfConfirm").classList.remove("show"); confirmCb = null; }

/* ---------------- ajustes deste celular ---------------- */
var CFG_KEY = "cf_cfg";
var cfg = (function(){
  var c = null;
  try{ c = JSON.parse(localStorage.getItem(CFG_KEY) || "null"); }catch(e){}
  c = c || {};
  if(!c.dev) c.dev = rnd8();
  if(!c.codigo) c.codigo = "FIRMINO";
  if(!c.familia) c.familia = [];
  if(!c.lastSync) c.lastSync = {};
  if(!c.peers) c.peers = {};
  return c;
})();
function saveCfg(){ try{ localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }catch(e){} }
saveCfg();
var CASAL = [
  { nome: "Stefani", completo: "Stefani A. Firmino", cls: "ste", ini: "S" },
  { nome: "Fernando", completo: "Fernando Firmino", cls: "fer", ini: "F" }
];
function avatar(nome, style){
  var c = CASAL.filter(function(x){ return x.nome === nome; })[0];
  return "<span class='av " + (c ? c.cls : "") + "'" + (style ? " style='" + style + "'" : "") + ">" + esc((nome || "?").charAt(0).toUpperCase()) + "</span>";
}
function grupoHex(){ return hash8("casal-firmino:" + String(cfg.codigo || "").trim().toUpperCase()); }

var TIPOS = {
  pesca:   { nome: "Pescaria", ic: "rod",   hex: "#43C5B0" },
  familia: { nome: "Família",  ic: "users", hex: "#F08DA8" },
  passeio: { nome: "Passeio",  ic: "mount", hex: "#F2B84B" },
  especial:{ nome: "Especial", ic: "heart", hex: "#A98BFF" }
};
var MODOS = [["praia","Praia"],["costao","Costão"],["barco","Barco"],["pier","Píer"],["rio","Rio / canal"],["pesqueiro","Pesqueiro"],["caiaque","Caiaque"]];
var CATEGORIAS = {
  familia: ["Almoço / jantar", "Aniversário", "Visita", "Festa", "Churrasco", "Viagem", "Praia", "Dia em casa"],
  passeio: ["Praia", "Trilha", "Cachoeira", "Passeio de barco", "Viagem", "Restaurante", "Cidade", "Camping"],
  especial: ["Aniversário de namoro", "Casamento", "Conquista", "Primeira vez", "Surpresa", "Data comemorativa"]
};
var CLIMA = [["sol","Sol","sun"],["nublado","Nublado","cloud"],["chuva","Chuva","rain"],["vento","Vento forte","wind"],["calmo","Mar calmo","wave"],["agitado","Mar agitado","wave"],["limpa","Água limpa","drop"],["turva","Água turva","drop"],["frio","Frio","thermo"],["calor","Calor","thermo"]];
var SPOT_TIPOS = [["praia","Praia"],["costao","Costão"],["pier","Píer"],["barco","Pesqueiro de barco"],["rio","Rio / canal"],["isca","Lugar de isca"]];
var MAIS_PEIXES = ["Espada","Carapau","Peixe-galo","Badejo","Cavala","Sororoca","Olho-de-boi","Paru","Baiacu","Prejereba","Tilápia","Tambaqui","Pacu","Traíra","Tucunaré","Lula","Siri","Tatuí"];

/* ---------------- banco de dados (IndexedDB) ---------------- */
var DB = null;
var regs = {};   /* id -> registro (inclui apagados e pontos salvos) */
var mem = { fotos: {} };
function dbOpen(){
  return new Promise(function(res){
    try{
      var rq = indexedDB.open("casalfirmino", 1);
      rq.onupgradeneeded = function(){
        var d = rq.result;
        if(!d.objectStoreNames.contains("regs")) d.createObjectStore("regs", { keyPath: "id" });
        if(!d.objectStoreNames.contains("fotos")) d.createObjectStore("fotos", { keyPath: "id" });
        if(!d.objectStoreNames.contains("tiles")) d.createObjectStore("tiles");
      };
      rq.onsuccess = function(){ DB = rq.result; res(true); };
      rq.onerror = function(){ res(false); };
    }catch(e){ res(false); }
  });
}
function tx(store, mode, fn){
  return new Promise(function(res, rej){
    if(!DB){ res(fn(null)); return; }
    try{
      var t = DB.transaction(store, mode), s = t.objectStore(store), out = fn(s);
      t.oncomplete = function(){ res(out); };
      t.onerror = function(){ rej(t.error); };
      t.onabort = function(){ rej(t.error); };
    }catch(e){ rej(e); }
  });
}
function dbAllRegs(){
  if(!DB){ try{ return Promise.resolve(JSON.parse(localStorage.getItem("cf_regs_bkp") || "[]")); }catch(e){ return Promise.resolve([]); } }
  return new Promise(function(res){ var r = DB.transaction("regs").objectStore("regs").getAll(); r.onsuccess = function(){ res(r.result || []); }; r.onerror = function(){ res([]); }; });
}
function dbPutRegs(list){
  list.forEach(function(r){ regs[r.id] = r; });
  if(!DB){ try{ localStorage.setItem("cf_regs_bkp", JSON.stringify(Object.keys(regs).map(function(k){ return regs[k]; }))); }catch(e){} return Promise.resolve(); }
  return tx("regs", "readwrite", function(s){ list.forEach(function(r){ s.put(r); }); });
}
function fotoGet(id){
  if(!DB) return Promise.resolve(mem.fotos[id] || null);
  return new Promise(function(res){ var r = DB.transaction("fotos").objectStore("fotos").get(id); r.onsuccess = function(){ res(r.result || null); }; r.onerror = function(){ res(null); }; });
}
function fotoPut(f){
  if(!DB){ mem.fotos[f.id] = f; return Promise.resolve(); }
  return tx("fotos", "readwrite", function(s){ s.put(f); });
}
function fotoIds(){
  if(!DB) return Promise.resolve(Object.keys(mem.fotos));
  return new Promise(function(res){ var r = DB.transaction("fotos").objectStore("fotos").getAllKeys(); r.onsuccess = function(){ res(r.result || []); }; r.onerror = function(){ res([]); }; });
}
var miniCache = {};
function fotoMini(id){
  if(!id) return Promise.resolve(null);
  if(miniCache[id]) return Promise.resolve(miniCache[id]);
  return fotoGet(id).then(function(f){ if(f && f.mini){ miniCache[id] = f.mini; return f.mini; } return null; });
}
/* todas as fotos de um registro: as do dia + as de cada peixe */
function regFotos(r){
  var out = (r.fotos || []).slice();
  (r.capturas || []).forEach(function(c){ (c.fotos || []).forEach(function(f){ out.push(f); }); });
  return out;
}
function capaFoto(r){ var f = regFotos(r); return f.length ? f[0] : null; }
function listRegs(){
  return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return !r.apagado && r.tipo !== "ponto"; })
    .sort(function(a,b){ return (b.ts || 0) - (a.ts || 0); });
}
function listSpots(){ return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return !r.apagado && r.tipo === "ponto"; }); }
function newId(p){ return p + cfg.dev + Date.now().toString(36) + rnd8().slice(0,4); }

/* registro salvo neste celular (novo, editado ou apagado) */
var lastChange = 0;
function saveLocal(r){
  r.alterado = Date.now();
  r.dev = cfg.dev;
  r.porQuem = cfg.dono || "";
  lastChange = r.alterado;
  try{ localStorage.setItem("cf_lastChange", String(lastChange)); }catch(e){}
  return dbPutRegs([r]).then(function(){ Sync.pushLive([r]); refreshAll(); });
}

/* ---------------- fotos: reduz antes de guardar ---------------- */
function resizeImage(file, max, q){
  return new Promise(function(res, rej){
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function(){
      var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
      var cv = document.createElement("canvas"); cv.width = Math.round(w*k); cv.height = Math.round(h*k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      var big = cv.toDataURL("image/jpeg", q);
      var k2 = Math.min(1, 360 / Math.max(w, h));
      var c2 = document.createElement("canvas"); c2.width = Math.round(w*k2); c2.height = Math.round(h*k2);
      c2.getContext("2d").drawImage(img, 0, 0, c2.width, c2.height);
      res({ data: big, mini: c2.toDataURL("image/jpeg", 0.7) });
    };
    img.onerror = function(){ URL.revokeObjectURL(url); rej(new Error("imagem")); };
    img.src = url;
  });
}
/* lê os arquivos escolhidos, guarda e devolve os ids (um por vez, para não pesar no celular) */
function addPhotos(files, onEach){
  if(!files.length) return Promise.resolve();
  toast("Preparando " + files.length + " foto" + (files.length > 1 ? "s" : "") + "...");
  var chain = Promise.resolve();
  files.forEach(function(f){
    chain = chain.then(function(){ return resizeImage(f, 1280, 0.72); }).then(function(img){
      var id = newId("f");
      miniCache[id] = img.mini;
      return fotoPut({ id: id, data: img.data, mini: img.mini }).then(function(){ onEach(id); });
    }).catch(function(){ toast("Não consegui abrir uma das fotos."); });
  });
  return chain;
}
function bgFill(root, attr){
  var els = root.querySelectorAll("[" + attr + "]");
  for(var i=0;i<els.length;i++) (function(el){
    var id = el.getAttribute(attr); if(!id) return;
    fotoMini(id).then(function(s){ if(s){ el.style.backgroundImage = "url(" + s + ")"; el.classList.add("has"); } });
  })(els[i]);
}

/* ---------------- visualizador de fotos (com legenda e setas) ---------------- */
var PV = { list: [], i: 0 };
function showPhotos(list, i){
  PV.list = list; PV.i = i || 0;
  pvShow();
  $("cfPhotoView").classList.add("show");
}
function pvShow(){
  var it = PV.list[PV.i]; if(!it) return;
  $("pvPrev").style.display = PV.list.length > 1 ? "flex" : "none";
  $("pvNext").style.display = PV.list.length > 1 ? "flex" : "none";
  $("cfPhotoCap").innerHTML = it.cap || "";
  fotoGet(it.id).then(function(f){ if(f) $("cfPhotoImg").src = f.data || f.mini; });
}

/* ---------------- navegação ---------------- */
var screen = "home";
function go(name){
  if(name === screen && name !== "mapa"){ var s0 = $("screen-" + name); if(s0) s0.scrollTop = 0; return; }
  screen = name;
  var ss = document.querySelectorAll(".screen");
  for(var i=0;i<ss.length;i++) ss[i].classList.toggle("active", ss[i].id === "screen-" + name);
  var bs = document.querySelectorAll("#cfNav [data-go]");
  for(var j=0;j<bs.length;j++) bs[j].classList.toggle("on", bs[j].getAttribute("data-go") === name);
  var sc = $("screen-" + name); if(sc) sc.scrollTop = 0;
  if(name !== "mapa"){ $("mapPanel").classList.remove("on"); $("mapAddMenu").classList.remove("on"); }
  if(name === "mapa") MapC.show();
  if(name === "diario"){ renderDiary(); unseen = 0; updateBadge(); }
  if(name === "nos") renderNos();
  if(name === "ajustes") renderAjustes();
}
CF.go = go;
var sheetStack = [];
function openSheet(id){
  var s = $(id), o = $("fo" + id.replace("sheet", ""));
  if(!s) return;
  s.classList.add("show"); if(o) o.classList.add("show");
  sheetStack = sheetStack.filter(function(x){ return x !== id; }); sheetStack.push(id);
}
function closeSheet(id){
  id = id || sheetStack[sheetStack.length-1];
  if(!id) return;
  var s = $(id), o = $("fo" + id.replace("sheet", ""));
  if(s) s.classList.remove("show"); if(o) o.classList.remove("show");
  sheetStack = sheetStack.filter(function(x){ return x !== id; });
  if(id === "sheetView") ViewMap.destroy();
  if(id === "sheetForm" && F) saveDraft();
}
/* botão voltar do Android */
window.__cfBack = function(){
  if($("cfPhotoView").classList.contains("show")){ $("cfPhotoView").classList.remove("show"); return true; }
  if($("cfConfirm").classList.contains("show")){ closeAsk(); return true; }
  if(MapC.picking){ MapC.endPick(false); return true; }
  if(sheetStack.length){ closeSheet(); return true; }
  if($("mapAddMenu").classList.contains("on")){ $("mapAddMenu").classList.remove("on"); return true; }
  if($("mapPanel").classList.contains("on")){ $("mapPanel").classList.remove("on"); return true; }
  if(screen !== "home"){ go("home"); return true; }
  return false;
};

/* =====================================================================
   LUGARES: agrupa registros e pontos que ficam a menos de 250 m
   ===================================================================== */
function distM(a, b, c, d){ var R = 6371000, x = (d-b)*Math.PI/180*Math.cos((a+c)/2*Math.PI/180), y = (c-a)*Math.PI/180; return Math.sqrt(x*x + y*y) * R; }
function buildPlaces(items){
  var groups = [];
  items.slice().sort(function(a,b){ return (a.ts || 0) - (b.ts || 0); }).forEach(function(r){
    if(!hasLL(r)) return;
    var g = null, bd = 250;
    groups.forEach(function(x){ var d = distM(r.lat, r.lon, x.lat, x.lon); if(d < bd){ bd = d; g = x; } });
    if(!g){ g = { lat: r.lat, lon: r.lon, items: [], nomes: {} }; groups.push(g); }
    g.items.push(r);
    var n = r.tipo === "ponto" ? r.titulo : r.local;
    if(n) g.nomes[n] = (g.nomes[n] || 0) + (r.tipo === "ponto" ? 3 : 1);
    var k = g.items.length; g.lat += (r.lat - g.lat) / k; g.lon += (r.lon - g.lon) / k;
  });
  groups.forEach(function(g){
    var ks = Object.keys(g.nomes).sort(function(a,b){ return g.nomes[b] - g.nomes[a]; });
    var regsG = g.items.filter(function(r){ return r.tipo !== "ponto"; });
    g.nome = ks[0] || (regsG[0] ? (regsG[0].titulo || "Lugar") : "Lugar");
    g.regs = regsG.sort(function(a,b){ return (b.ts || 0) - (a.ts || 0); });
    g.spot = g.items.filter(function(r){ return r.tipo === "ponto"; })[0] || null;
    g.peixes = 0; g.pescas = 0; g.esp = {};
    g.regs.forEach(function(r){ if(r.tipo === "pesca") g.pescas++; (r.capturas || []).forEach(function(c){ g.peixes += (+c.qtd || 0); g.esp[c.esp] = (g.esp[c.esp] || 0) + (+c.qtd || 0); }); });
    g.ultima = g.regs[0] ? g.regs[0].ts : 0;
    g.tipo = g.regs.length ? domTipo(g.regs) : "ponto";
    g.id = "g" + Math.round(g.lat * 1e4) + "_" + Math.round(g.lon * 1e4);
  });
  return groups;
}
function domTipo(list){ var c = {}; list.forEach(function(r){ c[r.tipo] = (c[r.tipo] || 0) + 1; }); return Object.keys(c).sort(function(a,b){ return c[b] - c[a]; })[0]; }
function topEsp(esp, n){ return Object.keys(esp).sort(function(a,b){ return esp[b] - esp[a]; }).slice(0, n || 2); }
/* nomes já usados (para sugerir no formulário) */
function knownPlaces(){ return buildPlaces(listRegs().concat(listSpots())); }
function nearestPlace(lat, lon){
  var best = null, bd = 300;
  knownPlaces().forEach(function(g){ var d = distM(lat, lon, g.lat, g.lon); if(d < bd){ bd = d; best = g.nome; } });
  return best;
}

/* =====================================================================
   MAPA
   ===================================================================== */
/* camada do OpenStreetMap que guarda no celular os pedaços já vistos (servem sem internet) */
var tileCount = -1;
function tileGet(key){
  if(!DB) return Promise.resolve(null);
  return new Promise(function(res){ try{ var r = DB.transaction("tiles").objectStore("tiles").get(key); r.onsuccess = function(){ res(r.result || null); }; r.onerror = function(){ res(null); }; }catch(e){ res(null); } });
}
function tilePut(key, blob){
  if(!DB) return;
  try{
    DB.transaction("tiles", "readwrite").objectStore("tiles").put({ b: blob, t: Date.now() }, key);
    if(tileCount < 0){ var r = DB.transaction("tiles").objectStore("tiles").count(); r.onsuccess = function(){ tileCount = r.result; }; }
    else if(++tileCount > 6000) tilePrune();
  }catch(e){}
}
function tilePrune(){
  tileCount = -1;
  try{
    var st = DB.transaction("tiles", "readwrite").objectStore("tiles"), n = 0, c = st.openCursor();
    c.onsuccess = function(){ var cur = c.result; if(cur && n < 1500){ cur.delete(); n++; cur.continue(); } };
  }catch(e){}
}
function makeCachedLayer(){
  var Layer = L.TileLayer.extend({
    createTile: function(coords, done){
      var img = document.createElement("img");
      img.alt = ""; img.setAttribute("role", "presentation");
      var url = this.getTileUrl(coords), key = coords.z + "/" + coords.x + "/" + coords.y;
      var finish = function(src){
        img.onload = function(){ if(src.indexOf("blob:") === 0) setTimeout(function(){ URL.revokeObjectURL(src); }, 1000); done(null, img); };
        img.onerror = function(){ done(new Error("tile"), img); };
        img.src = src;
      };
      tileGet(key).then(function(c){
        if(c && c.b && (Date.now() - c.t < 1000*60*60*24*60 || !navigator.onLine)){ finish(URL.createObjectURL(c.b)); return; }
        fetch(url).then(function(r){ if(!r.ok) throw new Error("http"); return r.blob(); }).then(function(b){
          tilePut(key, b); finish(URL.createObjectURL(b));
        }).catch(function(){ if(c && c.b) finish(URL.createObjectURL(c.b)); else finish(url); });
      });
      return img;
    }
  });
  return new Layer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" });
}
function markerIcon(tipo, fav){
  var t = TIPOS[tipo] || TIPOS.pesca;
  return L.divIcon({ className: "", html: "<div class='mk" + (fav ? " fav" : "") + "' style='background:" + t.hex + "'>" + I(t.ic) + "</div>", iconSize: [34, 34], iconAnchor: [5, 34], popupAnchor: [12, -30] });
}
function spotIcon(){ return L.divIcon({ className: "", html: "<div class='mk-spot'>" + I("flag") + "</div>", iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] }); }
function clusterIcon(list){
  var c = {}; list.forEach(function(r){ var k = r.tipo === "ponto" ? "ponto" : r.tipo; c[k] = (c[k] || 0) + 1; });
  var cores = { pesca: "#43C5B0", familia: "#F08DA8", passeio: "#F2B84B", especial: "#A98BFF", ponto: "#c9a24b" };
  var acc = 0, stops = [];
  Object.keys(c).forEach(function(k){ var a = acc / list.length * 360, b = (acc + c[k]) / list.length * 360; stops.push(cores[k] + " " + a + "deg " + b + "deg"); acc += c[k]; });
  return L.divIcon({ className: "", html: "<div class='mk-cl' style='background:conic-gradient(" + stops.join(",") + ")'><b>" + list.length + "</b></div>", iconSize: [44, 44], iconAnchor: [22, 22] });
}
function meIcon(){ return L.divIcon({ className: "", html: "<div style='width:16px;height:16px;border-radius:50%;background:#3aa0ff;border:2.5px solid #fff;box-shadow:0 0 10px rgba(58,160,255,.9);'></div>", iconSize: [16,16], iconAnchor: [8,8] }); }

var MapC = {
  map: null, layer: null, me: null, picking: false, pickCb: null, pickMarker: null, fitted: false, items: [], sort: "visitas",
  f: { tipo: "todos", pessoa: "", ano: "", esp: "", fav: false, spots: true, cluster: true },
  init: function(){
    if(this.map) return true;
    if(typeof L === "undefined") return false;
    var el = $("cfMap"); if(!el || !el.offsetWidth) return false;
    var pl = window.CFPrev ? CFPrev.place() : { lat: -23.433, lon: -45.083 };
    this.map = L.map("cfMap", { zoomControl: false, attributionControl: true }).setView([pl.lat, pl.lon], 12);
    makeCachedLayer().addTo(this.map);
    this.layer = L.layerGroup().addTo(this.map);
    var self = this;
    this.map.on("click", function(e){ $("mapAddMenu").classList.remove("on"); if(self.picking) self.setPick(e.latlng.lat, e.latlng.lng); });
    this.map.on("zoomend", function(){ self.draw(); });
    return true;
  },
  show: function(){
    var self = this, tries = 0;
    (function t(){
      if(!self.init()){ if(++tries < 30) setTimeout(t, 150); else toast("O mapa precisa de internet na primeira vez."); return; }
      setTimeout(function(){ try{ self.map.invalidateSize(); }catch(e){} self.render(); if(!self.fitted){ self.fit(); self.fitted = true; } }, 60);
    })();
  },
  nFiltros: function(){ var f = this.f, n = 0; if(f.pessoa) n++; if(f.ano) n++; if(f.esp) n++; if(f.fav) n++; if(!f.spots) n++; return n; },
  passa: function(r){
    var f = this.f;
    if(r.tipo === "ponto") return f.spots && (f.tipo === "todos" || f.tipo === "ponto") && !f.pessoa && !f.ano && !f.fav && (!f.esp || norm(r.peixes).indexOf(norm(f.esp)) >= 0);
    if(f.tipo !== "todos" && r.tipo !== f.tipo) return false;
    if(f.pessoa && (r.pessoas || []).indexOf(f.pessoa) < 0 && !(r.capturas || []).some(function(c){ return c.quem === f.pessoa; })) return false;
    if(f.ano && (r.data || "").slice(0, 4) !== f.ano) return false;
    if(f.esp && !(r.capturas || []).some(function(c){ return c.esp === f.esp; })) return false;
    if(f.fav && !r.fav) return false;
    return true;
  },
  render: function(){
    var self = this;
    this.items = listRegs().concat(listSpots()).filter(function(r){ return hasLL(r) && self.passa(r); });
    $("mapChips").innerHTML = chipsHtml(this.f.tipo, "data-mf", true);
    var n = this.nFiltros(); $("mapFilterBtn").classList.toggle("on", n > 0); $("mapFilterN").textContent = n;
    this.places = buildPlaces(this.items);
    var nr = this.items.filter(function(r){ return r.tipo !== "ponto"; }).length;
    $("mapCount").querySelector("span").textContent = this.places.length ? this.places.length + (this.places.length === 1 ? " lugar" : " lugares") + " · " + nr + " registro" + (nr === 1 ? "" : "s") : "Nenhum lugar marcado";
    this.draw();
    if($("mapPanel").classList.contains("on")) renderMapList();
  },
  /* desenha os marcadores, juntando os que ficam muito perto na tela */
  draw: function(){
    if(!this.map) return;
    var self = this; this.layer.clearLayers();
    var z = this.map.getZoom(), cells = {}, out = [];
    this.items.forEach(function(r){
      if(!self.f.cluster || z >= 17){ out.push([r]); return; }
      var p = self.map.project([r.lat, r.lon], z), k = Math.floor(p.x / 56) + "_" + Math.floor(p.y / 56);
      if(!cells[k]){ cells[k] = []; out.push(cells[k]); }
      cells[k].push(r);
    });
    out.forEach(function(g){
      if(g.length === 1){
        var r = g[0];
        var m = L.marker([r.lat, r.lon], { icon: r.tipo === "ponto" ? spotIcon() : markerIcon(r.tipo, r.fav) }).addTo(self.layer);
        m.bindPopup(function(){ return r.tipo === "ponto" ? spotPopup(r) : popupHtml(r); }, { maxWidth: 250, minWidth: 200 });
        m.on("popupopen", function(){ wirePopup(r); });
      }else{
        var la = 0, lo = 0; g.forEach(function(r){ la += r.lat; lo += r.lon; });
        var c = L.marker([la / g.length, lo / g.length], { icon: clusterIcon(g) }).addTo(self.layer);
        c.on("click", function(){
          var b = L.latLngBounds(g.map(function(r){ return [r.lat, r.lon]; }));
          if(b.getNorthEast().distanceTo(b.getSouthWest()) < 60 || self.map.getZoom() >= 16){ var pl = buildPlaces(g)[0]; if(pl) openPlaceInfo(pl); }
          else self.map.fitBounds(b.pad(0.4), { maxZoom: 17 });
        });
      }
    });
  },
  fit: function(){
    if(!this.map) return;
    var l = this.items || [];
    if(l.length === 1) this.map.setView([l[0].lat, l[0].lon], 14);
    else if(l.length > 1) this.map.fitBounds(L.latLngBounds(l.map(function(r){ return [r.lat, r.lon]; })).pad(0.2), { maxZoom: 15 });
  },
  flyTo: function(lat, lon, z){ if(this.map) this.map.setView([lat, lon], z || 16); },
  locate: function(center, cb){
    var self = this;
    if(!navigator.geolocation){ toast("Localização indisponível neste aparelho."); return; }
    navigator.geolocation.getCurrentPosition(function(p){
      var ll = [p.coords.latitude, p.coords.longitude];
      if(self.map){
        if(self.me) self.me.setLatLng(ll); else self.me = L.marker(ll, { icon: meIcon(), zIndexOffset: 900 }).addTo(self.map);
        if(center) self.map.setView(ll, 15);
      }
      if(cb) cb(p.coords.latitude, p.coords.longitude);
    }, function(err){
      toast(err && err.code === 1 ? "Permita a localização para o app." : "Não consegui achar sua localização. Ligue o GPS.");
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 20000 });
  },
  /* escolher um ponto no mapa (formulário, novo ponto) */
  startPick: function(lat, lon, cb, txt){
    this.pickCb = cb; this.picking = true;
    $("mapPickTxt").textContent = txt || "Toque no local ou arraste o marcador";
    go("mapa");
    var self = this;
    setTimeout(function(){
      if(!self.map) return;
      var c = hasLL({ lat: lat }) ? [lat, lon] : [self.map.getCenter().lat, self.map.getCenter().lng];
      if(hasLL({ lat: lat })) self.map.setView(c, 15);
      self.setPick(c[0], c[1]);
    }, 300);
    $("mapPickBar").classList.add("on");
    $("mapPanel").classList.remove("on");
  },
  setPick: function(lat, lon){
    if(!this.map) return;
    if(this.pickMarker) this.pickMarker.setLatLng([lat, lon]);
    else this.pickMarker = L.marker([lat, lon], { draggable: true, icon: L.divIcon({ className: "", html: "<div class='mk-pick'></div>", iconSize: [26,26], iconAnchor: [4,26] }), zIndexOffset: 1000 }).addTo(this.map);
  },
  endPick: function(ok){
    var cb = this.pickCb, ll = this.pickMarker ? this.pickMarker.getLatLng() : null;
    this.picking = false; this.pickCb = null;
    $("mapPickBar").classList.remove("on");
    if(this.pickMarker && this.map) this.map.removeLayer(this.pickMarker);
    this.pickMarker = null;
    if(cb) cb(ok && ll ? ll : null);
  }
};
function popupHtml(r){
  var t = TIPOS[r.tipo] || TIPOS.pesca, peixes = totalPeixes(r);
  return "<div data-pimg='" + r.id + "' class='pop-img' style='display:none;'></div>" +
    "<div class='pop-t'><span style='color:" + t.hex + "'>" + I(t.ic, "i-xs") + "</span> " + esc(r.titulo || t.nome) + "</div>" +
    "<div class='pop-m'>" + brDate(r.data) + (r.local ? " · " + esc(r.local) : "") + "</div>" +
    (peixes ? "<div class='pop-m' style='color:#8ff0df;'>" + I("fish", "i-xs") + " " + peixes + " peixe" + (peixes > 1 ? "s" : "") + "</div>" : "") +
    "<button class='pop-btn' data-open='" + r.id + "'>VER REGISTRO</button>";
}
function spotPopup(s){
  var tp = SPOT_TIPOS.filter(function(x){ return x[0] === s.spTipo; })[0];
  return "<div class='pop-t'><span style='color:#F2B84B'>" + I("flag", "i-xs") + "</span> " + esc(s.titulo) + "</div>" +
    "<div class='pop-m'>Ponto salvo" + (tp ? " · " + tp[1] : "") + "</div>" +
    (s.peixes ? "<div class='pop-m' style='color:#8ff0df;'>" + I("fish", "i-xs") + " " + esc(s.peixes) + "</div>" : "") +
    (s.obs ? "<div class='pop-m' style='color:var(--text);margin-top:5px;'>" + esc(s.obs) + "</div>" : "") +
    "<div style='display:flex;gap:6px;'><button class='pop-btn' data-sreg='" + s.id + "'>REGISTRAR AQUI</button><button class='pop-btn' style='background:var(--bg3);color:var(--text);flex:0 0 auto;width:auto;padding:8px 10px;' data-sedit='" + s.id + "'>" + I("edit", "i-xs") + "</button></div>";
}
function wirePopup(r){
  var q = function(sel){ return document.querySelector(sel); };
  var b = q("[data-open='" + r.id + "']"); if(b) b.addEventListener("click", function(){ openView(r.id); });
  var sr = q("[data-sreg='" + r.id + "']"); if(sr) sr.addEventListener("click", function(){ MapC.map.closePopup(); openForm(null, { lat: r.lat, lon: r.lon, local: r.titulo }); });
  var se = q("[data-sedit='" + r.id + "']"); if(se) se.addEventListener("click", function(){ MapC.map.closePopup(); openSpot(r); });
  var cf = capaFoto(r);
  if(cf) fotoMini(cf).then(function(src){ var d = q("[data-pimg='" + r.id + "']"); if(d && src){ d.style.backgroundImage = "url(" + src + ")"; d.style.display = "block"; } });
}
/* painel com a lista de lugares */
function renderMapList(){
  var q = norm($("mapSearch").value), s = MapC.sort;
  $("mapSort").innerHTML = [["visitas","Mais visitados"],["peixes","Mais peixes"],["recente","Recentes"],["nome","A-Z"]].map(function(o){ return "<button class='chip " + (s === o[0] ? "on" : "") + "' data-ms='" + o[0] + "'>" + o[1] + "</button>"; }).join("");
  var list = (MapC.places || []).filter(function(g){ return !q || norm(g.nome).indexOf(q) >= 0 || Object.keys(g.esp).some(function(e){ return norm(e).indexOf(q) >= 0; }); });
  list.sort(function(a,b){
    if(s === "peixes") return b.peixes - a.peixes;
    if(s === "recente") return b.ultima - a.ultima;
    if(s === "nome") return a.nome.localeCompare(b.nome);
    return b.regs.length - a.regs.length || b.peixes - a.peixes;
  });
  if(!list.length){ $("mapList").innerHTML = "<div class='empty-big'><div class='e1'>" + I("map") + "</div><b>Nenhum lugar</b>" + (q ? "Nada com esse nome." : "Registre algo com local para ele aparecer aqui.") + "</div>"; return; }
  $("mapList").innerHTML = list.map(function(g){ return placeRow(g); }).join("");
  bgFill($("mapList"), "data-pc");
}
function placeRow(g){
  var t = g.tipo === "ponto" ? { hex: "#c9a24b", ic: "flag" } : TIPOS[g.tipo];
  var capa = null; g.regs.some(function(r){ capa = capaFoto(r); return !!capa; });
  var esp = topEsp(g.esp, 2);
  return "<div class='place' data-pl='" + g.id + "' style='--c:" + t.hex + "'><div class='pic' data-pc='" + (capa || "") + "'>" + I(t.ic) + "</div>" +
    "<div class='pb'><div class='pt'>" + esc(g.nome) + "</div><div class='pm'>" +
    (g.regs.length ? "<span>" + I("book") + g.regs.length + " registro" + (g.regs.length > 1 ? "s" : "") + "</span>" : "<span>" + I("flag") + "ponto salvo</span>") +
    (g.ultima ? "<span>" + I("calendar") + brDate(isoDate(new Date(g.ultima))) + "</span>" : "") +
    (esp.length ? "<span>" + I("fish") + esc(esp.join(", ")) + "</span>" : "") + "</div></div>" +
    (g.peixes ? "<div class='pv'>" + g.peixes + "<small>peixes</small></div>" : "") + I("right", "i-xs") + "</div>";
}
function openPlaceInfo(g){
  $("piTitle").textContent = g.nome;
  var h = "<div class='pi-stats'><div class='kpi'><b>" + g.regs.length + "</b><small>Registros</small></div><div class='kpi'><b>" + g.pescas + "</b><small>Pescarias</small></div><div class='kpi'><b>" + g.peixes + "</b><small>Peixes</small></div></div>";
  var esp = topEsp(g.esp, 5);
  if(esp.length) h += "<div class='chipline' style='margin-bottom:12px;'>" + esp.map(function(e){ return "<span class='tag c'>" + I("fish") + g.esp[e] + " " + esc(e) + "</span>"; }).join("") + "</div>";
  if(g.spot && (g.spot.obs || g.spot.peixes)) h += "<div class='note' style='font-style:normal;font-size:12px;margin:0 0 12px 0;'>" + I("flag", "i-xs") + " " + esc([g.spot.peixes, g.spot.obs].filter(Boolean).join(" · ")) + "</div>";
  h += "<div class='pi-btns'><button class='btn sm' data-pia='reg'>" + I("plus") + "REGISTRAR AQUI</button><button class='btn sm btn-outline' data-pia='nav'>" + I("nav") + "IR ATÉ LÁ</button>" +
    (g.spot ? "<button class='btn sm btn-outline' data-pia='spot' style='flex:0 0 auto;width:auto;padding:11px 14px;'>" + I("edit") + "</button>" : "<button class='btn sm btn-outline' data-pia='newspot' style='flex:0 0 auto;width:auto;padding:11px 14px;' title='Salvar como ponto'>" + I("flag") + "</button>") + "</div>";
  h += "<div class='pi-recs'>" + g.regs.map(recCard).join("") + "</div>";
  $("piBody").innerHTML = h;
  fillThumbs($("piBody"));
  $("piBody").onclick = function(e){
    var b = e.target.closest("[data-pia]"); if(!b) return;
    var a = b.getAttribute("data-pia");
    if(a === "reg"){ closeSheet("sheetPlaceInfo"); openForm(null, { lat: g.lat, lon: g.lon, local: g.nome }); }
    else if(a === "nav") navTo(g.lat, g.lon, g.nome);
    else if(a === "spot") openSpot(g.spot);
    else if(a === "newspot") openSpot(null, { lat: g.lat, lon: g.lon, titulo: g.nome });
  };
  openSheet("sheetPlaceInfo");
}
function navTo(lat, lon, nome){ if(APP && APP.abrirMapa) APP.abrirMapa(lat, lon, nome || "Local"); else window.open("https://www.openstreetmap.org/?mlat=" + lat + "&mlon=" + lon + "#map=16/" + lat + "/" + lon); }

/* ponto de pesca salvo (sem registro) */
var SP = null;
function openSpot(s, preset){
  SP = s ? JSON.parse(JSON.stringify(s)) : { id: newId("p"), tipo: "ponto", titulo: "", spTipo: "costao", peixes: "", obs: "", lat: null, lon: null, ts: Date.now(), autor: cfg.dono || "" };
  if(preset) for(var k in preset) SP[k] = preset[k];
  $("spTitle").textContent = s ? "Editar ponto" : "Novo ponto de pesca";
  $("spNome").value = SP.titulo || ""; $("spPeixes").value = SP.peixes || ""; $("spObs").value = SP.obs || "";
  $("spCoords").textContent = hasLL(SP) ? "Local: " + SP.lat.toFixed(5) + ", " + SP.lon.toFixed(5) : "";
  $("spDel").style.display = s ? "flex" : "none";
  renderSpotTipo();
  openSheet("sheetSpot");
}
function renderSpotTipo(){ $("spTipo").innerHTML = SPOT_TIPOS.map(function(t){ return "<button class='pchip " + (SP.spTipo === t[0] ? "on" : "") + "' data-spt='" + t[0] + "'>" + t[1] + "</button>"; }).join(""); }

/* mapinha do detalhe */
var ViewMap = {
  m: null,
  show: function(el, r){
    this.destroy();
    if(typeof L === "undefined" || !hasLL(r)) return;
    try{
      this.m = L.map(el, { zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false }).setView([r.lat, r.lon], 14);
      makeCachedLayer().addTo(this.m);
      L.marker([r.lat, r.lon], { icon: markerIcon(r.tipo, r.fav) }).addTo(this.m);
      var m = this.m; setTimeout(function(){ try{ m.invalidateSize(); }catch(e){} }, 300);
    }catch(e){}
  },
  destroy: function(){ if(this.m){ try{ this.m.remove(); }catch(e){} this.m = null; } }
};

/* =====================================================================
   DIÁRIO
   ===================================================================== */
var diaryFiltro = "todos", diaryBusca = "";
function totalPeixes(r){ var n = 0; (r.capturas || []).forEach(function(c){ n += (+c.qtd || 0); }); return n; }
function chipsHtml(sel, attr, comPontos){
  var out = "<button class='chip " + (sel === "todos" ? "on" : "") + "' " + attr + "='todos'>Tudo</button>";
  Object.keys(TIPOS).forEach(function(k){ out += "<button class='chip " + (sel === k ? "on" : "") + "' " + attr + "='" + k + "'><span class='dotc' style='background:" + TIPOS[k].hex + "'></span>" + TIPOS[k].nome + "</button>"; });
  if(comPontos) out += "<button class='chip " + (sel === "ponto" ? "on" : "") + "' " + attr + "='ponto'>" + I("flag") + "Pontos</button>";
  else out += "<button class='chip " + (sel === "fav" ? "on" : "") + "' " + attr + "='fav'>" + I("star") + "Favoritos</button>";
  return out;
}
function searchText(r){
  var s = [r.titulo, r.local, r.obs, r.iscas, r.equip, r.categoria, (r.pessoas || []).join(" "), TIPOS[r.tipo] ? TIPOS[r.tipo].nome : ""];
  (r.capturas || []).forEach(function(c){ s.push(c.esp, c.quem, c.isca, c.obs); });
  return norm(s.join(" "));
}
function recCard(r){
  var t = TIPOS[r.tipo] || TIPOS.pesca, peixes = totalPeixes(r), tags = "";
  if(r.fav) tags += "<span class='tag fav'>" + I("star", "fill") + "</span>";
  if(peixes){
    var esp = {}; (r.capturas || []).forEach(function(c){ esp[c.esp] = (esp[c.esp] || 0) + (+c.qtd || 0); });
    Object.keys(esp).slice(0, 3).forEach(function(k){ tags += "<span class='tag c'>" + I("fish") + esp[k] + " " + esc(k) + "</span>"; });
  }
  if(r.categoria) tags += "<span class='tag'>" + I("tag") + esc(r.categoria) + "</span>";
  var outros = (r.pessoas || []).filter(function(p){ return p !== "Stefani" && p !== "Fernando"; });
  if(outros.length) tags += "<span class='tag p'>" + I("users") + esc(outros.slice(0,2).join(", ")) + (outros.length > 2 ? " +" + (outros.length-2) : "") + "</span>";
  if(r.nota) tags += "<span class='tag s'>" + I("star", "fill") + r.nota + "</span>";
  var who = (r.pessoas || []).filter(function(p){ return p === "Stefani" || p === "Fernando"; }).map(function(p){ return avatar(p); }).join("");
  var dur = fmtDur(minutos(r.hora, r.horaFim));
  return "<div class='rec' style='--c:" + t.hex + "' data-rec='" + r.id + "'>" +
    "<div class='thumb' data-th='" + (capaFoto(r) || "") + "'>" + I(t.ic) + "</div>" +
    "<div class='rb'><div class='rt' style='padding-right:" + (who ? 46 : 0) + "px'>" + esc(r.titulo || t.nome) + "</div>" +
    "<div class='rm'>" + t.nome + " · " + brDate(r.data) + (r.hora ? " " + r.hora : "") + (dur ? " (" + dur + ")" : "") + (r.local ? " · " + esc(r.local) : "") + "</div>" +
    (tags ? "<div class='rc'>" + tags + "</div>" : "") + "</div>" +
    (who ? "<div class='who'>" + who + "</div>" : "") + "</div>";
}
function fillThumbs(root){
  bgFill(root, "data-th");
  var rc = root.querySelectorAll("[data-rec]");
  for(var j=0;j<rc.length;j++) rc[j].addEventListener("click", function(){ openView(this.getAttribute("data-rec")); });
}
function renderDiary(){
  $("diaryChips").innerHTML = chipsHtml(diaryFiltro, "data-df");
  var q = norm(diaryBusca);
  var list = listRegs().filter(function(r){ return (diaryFiltro === "todos" || r.tipo === diaryFiltro || (diaryFiltro === "fav" && r.fav)) && (!q || searchText(r).indexOf(q) >= 0); });
  var hoje = new Date(), md = "-" + p2(hoje.getMonth()+1) + "-" + p2(hoje.getDate());
  var mems = listRegs().filter(function(r){ return r.data && r.data.slice(4) === md && r.data.slice(0,4) !== String(hoje.getFullYear()); });
  $("diaryMemory").innerHTML = (!q && diaryFiltro === "todos" && mems.length) ? "<div class='tl-month'>" + I("sparkle", "i-xs") + " Neste dia, em outros anos</div>" + mems.map(function(r){ return recCard(r).replace("class='rec'", "class='rec memory'"); }).join("") : "";
  if(!list.length){
    $("diaryList").innerHTML = "<div class='empty-big'><div class='e1'>" + I(q ? "search" : "book") + "</div><b>" + (q ? "Nada encontrado" : diaryFiltro !== "todos" ? "Nada aqui ainda" : "O diário está vazio") + "</b>" + (q ? "Tente outra palavra." : "Toque no + lá embaixo para registrar a primeira pescaria ou um momento em família.") + "</div>";
  }else{
    var html = "", mes = "";
    list.forEach(function(r){
      var m = (r.data || "").slice(0, 7);
      if(m !== mes){
        mes = m;
        var doMes = list.filter(function(x){ return (x.data || "").slice(0,7) === m; });
        var px = 0; doMes.forEach(function(x){ px += totalPeixes(x); });
        var d = new Date(m + "-15T12:00:00");
        html += "<div class='tl-month'>" + MESES[d.getMonth()] + " " + d.getFullYear() + "<span>" + doMes.length + " registro" + (doMes.length > 1 ? "s" : "") + (px ? " · " + px + " peixes" : "") + "</span></div>";
      }
      html += recCard(r);
    });
    $("diaryList").innerHTML = html;
  }
  fillThumbs($("screen-diario"));
}

/* =====================================================================
   FORMULÁRIO (novo / editar) — com rascunho automático
   ===================================================================== */
var F = null; /* registro em edição */
var DRAFT_KEY = "cf_rascunho";
function speciesNames(){
  var out = [];
  try{ CFPrev.species().forEach(function(s){ out.push(s.nome); }); }catch(e){}
  MAIS_PEIXES.forEach(function(n){ if(out.indexOf(n) < 0) out.push(n); });
  listRegs().forEach(function(r){ (r.capturas || []).forEach(function(c){ if(c.esp && out.indexOf(c.esp) < 0) out.push(c.esp); }); });
  return out;
}
function especiesFrequentes(){
  var c = {}; listRegs().forEach(function(r){ (r.capturas || []).forEach(function(x){ c[x.esp] = (c[x.esp] || 0) + (+x.qtd || 1); }); });
  return Object.keys(c).sort(function(a,b){ return c[b] - c[a]; }).slice(0, 6);
}
function valoresUsados(fn){
  var c = {}; listRegs().forEach(function(r){ fn(r).forEach(function(v){ v = (v || "").trim(); if(v) c[v] = (c[v] || 0) + 1; }); });
  return Object.keys(c).sort(function(a,b){ return c[b] - c[a]; }).slice(0, 20);
}
function pessoasTodas(){ return ["Stefani", "Fernando"].concat(cfg.familia || []); }
function collectForm(){
  if(!F) return;
  F.titulo = $("fTitulo").value.trim(); F.data = $("fData").value; F.hora = $("fHora").value; F.horaFim = $("fHoraFim").value;
  F.local = $("fLocal").value.trim(); F.iscas = $("fIscas").value.trim(); F.equip = $("fEquip").value.trim();
  F.obs = $("fObs").value.trim(); F.gasto = num($("fGasto").value);
}
var draftT = null;
function saveDraft(){
  clearTimeout(draftT);
  draftT = setTimeout(function(){ if(!F) return; collectForm(); try{ localStorage.setItem(DRAFT_KEY, JSON.stringify({ t: Date.now(), r: F })); }catch(e){} }, 300);
}
function clearDraft(){ clearTimeout(draftT); try{ localStorage.removeItem(DRAFT_KEY); }catch(e){} }
function openForm(r, preset){
  if(!r && !preset){
    var d = null; try{ d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); }catch(e){}
    if(d && d.r && Date.now() - d.t < 3*24*3600*1000){
      ask("Tem um registro que não foi salvo (" + (d.r.titulo || (TIPOS[d.r.tipo] || TIPOS.pesca).nome) + "). Continuar de onde parou?", function(){ fillForm(d.r); }, { yes: "CONTINUAR", no: "COMEÇAR NOVO", onNo: function(){ clearDraft(); fillForm(novoReg()); } });
      return;
    }
  }
  fillForm(r ? JSON.parse(JSON.stringify(r)) : novoReg(preset), !r && !preset);
}
function novoReg(preset){
  var now = new Date();
  var r = { id: newId("r"), tipo: "pesca", titulo: "", data: isoDate(now), hora: hm(now), horaFim: "", lat: null, lon: null, local: "",
    pessoas: ["Stefani", "Fernando"], modo: "praia", capturas: [], iscas: "", equip: "", clima: [], categoria: "", nota: 0, fotos: [], obs: "",
    gasto: null, fav: false, cond: null, criado: Date.now(), autor: cfg.dono || "", _novo: true };
  if(preset) for(var k in preset) r[k] = preset[k];
  return r;
}
function fillForm(r, gps){
  F = r;
  F.capturas = F.capturas || []; F.clima = F.clima || []; F.fotos = F.fotos || []; F.pessoas = F.pessoas || [];
  $("formTitle").textContent = F._novo ? "Novo registro" : "Editar registro";
  $("fTitulo").value = F.titulo || ""; $("fData").value = F.data || ""; $("fHora").value = F.hora || ""; $("fHoraFim").value = F.horaFim || "";
  $("fLocal").value = F.local || ""; $("fIscas").value = F.iscas || ""; $("fEquip").value = F.equip || "";
  $("fObs").value = F.obs || ""; $("fGasto").value = F.gasto === null || F.gasto === undefined ? "" : F.gasto;
  $("dlLocais").innerHTML = knownPlaces().map(function(g){ return "<option value='" + esc(g.nome) + "'>"; }).join("");
  $("dlIscas").innerHTML = valoresUsados(function(r){ var o = (r.iscas || "").split(","); (r.capturas || []).forEach(function(c){ o.push(c.isca); }); return o; }).concat(["Camarão","Tatuí","Corrupto","Sardinha","Lula","Minhoca","Mexilhão","Massa"]).map(function(v){ return "<option value='" + esc(v) + "'>"; }).join("");
  $("dlEquip").innerHTML = valoresUsados(function(r){ return [r.equip]; }).map(function(v){ return "<option value='" + esc(v) + "'>"; }).join("");
  renderForm();
  openSheet("sheetForm");
  $("sheetForm").querySelector(".sheet-body").scrollTop = 0;
  if(gps && !hasLL(F)) gpsToForm(true);
}
function gpsToForm(quiet){
  if(!navigator.geolocation){ if(!quiet) toast("Localização indisponível."); return; }
  if(!quiet) $("fCoords").textContent = "Procurando sua localização...";
  navigator.geolocation.getCurrentPosition(function(p){
    if(!F) return;
    F.lat = p.coords.latitude; F.lon = p.coords.longitude;
    if(!$("fLocal").value){ var near = nearestPlace(F.lat, F.lon); if(near) $("fLocal").value = near; }
    renderLoc(); saveDraft();
  }, function(err){ if(!quiet) toast(err && err.code === 1 ? "Permita a localização para o app." : "Não achei o GPS. Escolha no mapa."); renderLoc(); },
  { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
}
function renderLoc(){ $("fCoords").textContent = hasLL(F) ? "Ponto no mapa: " + F.lat.toFixed(5) + ", " + F.lon.toFixed(5) : "Sem ponto no mapa"; }
function renderForm(){
  $("fTipo").innerHTML = Object.keys(TIPOS).map(function(k){ var t = TIPOS[k]; return "<button style='--c:" + t.hex + "' class='" + (F.tipo === k ? "on" : "") + "' data-tipo='" + k + "'>" + I(t.ic) + t.nome + "</button>"; }).join("");
  $("fTitulo").placeholder = F.tipo === "pesca" ? "Ex: Pescaria no costão da Vermelha" : F.tipo === "familia" ? "Ex: Almoço de domingo na casa da vó" : F.tipo === "passeio" ? "Ex: Trilha até a cachoeira" : "Ex: Nosso aniversário de casamento";
  $("fPessoas").innerHTML = pessoasTodas().map(function(p){ return "<button class='pchip " + (F.pessoas.indexOf(p) >= 0 ? "on" : "") + "' data-pes='" + esc(p) + "'>" + avatar(p) + esc(p) + "</button>"; }).join("") + "<button class='pchip add' id='fAddPes'>" + I("plus") + "pessoa</button>";
  $("fPescaBox").style.display = F.tipo === "pesca" ? "block" : "none";
  $("fCatBox").style.display = F.tipo === "pesca" ? "none" : "block";
  $("fCategoria").innerHTML = (CATEGORIAS[F.tipo] || []).map(function(c){ return "<button class='pchip " + (F.categoria === c ? "on" : "") + "' data-cat='" + esc(c) + "'>" + esc(c) + "</button>"; }).join("");
  $("fModo").innerHTML = MODOS.map(function(m){ return "<button class='pchip " + (F.modo === m[0] ? "on" : "") + "' data-modo='" + m[0] + "'>" + m[1] + "</button>"; }).join("");
  $("fClima").innerHTML = CLIMA.filter(function(c){ return F.tipo === "pesca" || ["calmo","agitado","limpa","turva"].indexOf(c[0]) < 0; }).map(function(c){ return "<button class='pchip " + (F.clima.indexOf(c[0]) >= 0 ? "on" : "") + "' data-cli='" + c[0] + "'>" + I(c[2]) + c[1] + "</button>"; }).join("");
  $("fCapturas").innerHTML = F.capturas.map(function(c, i){ return catchRow(c, i, true); }).join("");
  bgFill($("fCapturas"), "data-cth");
  $("fNota").innerHTML = [1,2,3,4,5].map(function(n){ return "<button data-nota='" + n + "' class='" + (F.nota >= n ? "on" : "") + "'>" + I("star") + "</button>"; }).join("");
  $("fFav").classList.toggle("on", !!F.fav); $("fFav").querySelector("span").textContent = F.fav ? "Favorito" : "Marcar";
  renderFotos(); renderLoc(); renderCond();
}
function catchRow(c, i, editavel){
  var det = [];
  if(c.peso) det.push("<span>" + I("scale") + fmtNum(c.peso, 2) + " kg</span>");
  if(c.tam) det.push("<span>" + I("ruler") + fmtNum(c.tam) + " cm</span>");
  if(c.quem) det.push("<span>" + avatar(c.quem, "width:15px;height:15px;font-size:8px;") + esc(c.quem) + "</span>");
  if(c.isca) det.push("<span>" + I("worm") + esc(c.isca) + "</span>");
  if(c.hora) det.push("<span>" + I("clock") + c.hora + "</span>");
  if(c.solto) det.push("<span>" + I("release") + "devolvido</span>");
  var nf = (c.fotos || []).length;
  return "<div class='catch' data-ci='" + i + "'><div class='cth' data-cth='" + (nf ? c.fotos[0] : "") + "'>" + I("fish") + (nf > 1 ? "<em>" + nf + "</em>" : "") + "</div>" +
    "<div class='ci'><b>" + c.qtd + "× " + esc(c.esp) + "</b><div class='cic'>" + det.join("") + "</div>" + (c.obs ? "<small>" + esc(c.obs) + "</small>" : "") + "</div>" +
    (editavel ? "<span class='cgo'>" + I("edit", "i-xs") + "</span>" : (nf ? "<span class='cgo'>" + I("camera", "i-xs") + "</span>" : "")) + "</div>";
}
function renderCond(){
  var ms = new Date(($("fData").value || isoDate(new Date())) + "T" + ($("fHora").value || "12:00") + ":00").getTime();
  var c = null; try{ c = CFPrev.conditions(ms); }catch(e){}
  if(c && c.temp !== undefined) F.cond = c; else if(F._novo || !F.cond) F.cond = c;
  $("fCond").innerHTML = condHtml(F.cond || {});
  $("fCondNote").textContent = (F.cond && F.cond.temp !== undefined) ? "Preenchido sozinho com a previsão de " + (window.CFPrev ? CFPrev.place().nome : "") + " para essa data e hora." : "Sem previsão baixada para essa data — só a lua foi calculada.";
}
function condHtml(x){
  var cell = function(ic, l, v){ return "<div><small>" + I(ic) + l + "</small><b>" + v + "</b></div>"; };
  var ok = function(v){ return v !== undefined && v !== null; };
  return cell("wave", "Maré", x.mare || "--") + cell("wave", "Ondas", ok(x.onda) ? fmtNum(x.onda, 1) + " m" : "--") + cell("wind", "Vento", ok(x.vento) ? fmtNum(x.vento) + " km/h " + (x.ventoDir ? x.ventoDir.split(" ")[0] : "") : "--") +
    cell("drop", "Água", ok(x.agua) ? fmtNum(x.agua, 1) + "°" : "--") + cell("thermo", "Ar", ok(x.temp) ? fmtNum(x.temp) + "°" : "--") + cell("moon", "Lua", x.lua ? x.lua.replace("Lua ", "") + (x.luaIlum !== undefined ? " " + x.luaIlum + "%" : "") : "--");
}
function photoGrid(ids, delAttr, addId){
  return ids.map(function(id, i){ return "<div class='ph' data-fid='" + id + "'><button " + delAttr + "='" + i + "'>" + I("close", "i-xs") + "</button></div>"; }).join("") +
    "<div class='ph add' id='" + addId + "'><span>" + I("camera") + "</span></div>";
}
function renderFotos(){ $("fFotos").innerHTML = photoGrid(F.fotos, "data-delf", "fAddFoto"); bgFill($("fFotos"), "data-fid"); }

/* ----- peixe pescado (com fotos próprias) ----- */
var C = null, Cidx = -1;
function openCatch(i){
  collectForm();
  Cidx = i;
  C = i >= 0 ? JSON.parse(JSON.stringify(F.capturas[i])) : { esp: "", qtd: 1, peso: null, tam: null, quem: cfg.dono && F.pessoas.indexOf(cfg.dono) >= 0 ? cfg.dono : "", isca: "", hora: hm(new Date()), obs: "", solto: false, fotos: [] };
  C.fotos = C.fotos || [];
  var freq = especiesFrequentes(), todas = speciesNames();
  var opt = function(n){ return "<option" + (C.esp === n ? " selected" : "") + ">" + esc(n) + "</option>"; };
  var html = "<option value=''>Escolha o peixe...</option>";
  if(freq.length) html += "<optgroup label='Mais pescados por vocês'>" + freq.map(opt).join("") + "</optgroup>";
  html += "<optgroup label='Todos'>" + todas.filter(function(n){ return freq.indexOf(n) < 0; }).map(opt).join("") + "</optgroup><option value='__outra'>Outro peixe...</option>";
  $("cEsp").innerHTML = html;
  if(C.esp && todas.indexOf(C.esp) < 0){ $("cEsp").value = "__outra"; $("cOutra").value = C.esp; } else $("cOutra").value = "";
  $("cOutraBox").style.display = $("cEsp").value === "__outra" ? "block" : "none";
  $("cQtd").value = C.qtd || 1; $("cPeso").value = C.peso || ""; $("cTam").value = C.tam || ""; $("cIsca").value = C.isca || "";
  $("cHora").value = C.hora || ""; $("cObs").value = C.obs || ""; $("cSolto").checked = !!C.solto;
  $("cTitle").textContent = i >= 0 ? "Editar peixe" : "Peixe pescado";
  $("cSave").textContent = i >= 0 ? "SALVAR PEIXE" : "ADICIONAR";
  $("cDel").style.display = i >= 0 ? "flex" : "none";
  renderCatchSheet();
  openSheet("sheetCatch");
  $("sheetCatch").querySelector(".sheet-body").scrollTop = 0;
}
function renderCatchSheet(){
  $("cQuem").innerHTML = ["", ].concat(F.pessoas).map(function(p){ return "<button class='pchip " + (C.quem === p ? "on" : "") + "' data-quem='" + esc(p) + "'>" + (p ? avatar(p) + esc(p) : "Não sei") + "</button>"; }).join("");
  $("cFotos").innerHTML = photoGrid(C.fotos, "data-delcf", "cAddFoto");
  bgFill($("cFotos"), "data-fid");
}

function wireForm(){
  var sf = $("sheetForm");
  sf.addEventListener("input", saveDraft);
  sf.addEventListener("click", function(e){
    var b = e.target.closest("button, .ph.add, .catch"); if(!b || !F) return;
    if(b.hasAttribute("data-tipo")){ collectForm(); F.tipo = b.getAttribute("data-tipo"); F.categoria = ""; renderForm(); haptic(); }
    else if(b.hasAttribute("data-pes")){ var p = b.getAttribute("data-pes"), i = F.pessoas.indexOf(p); if(i >= 0) F.pessoas.splice(i, 1); else F.pessoas.push(p); renderForm(); }
    else if(b.id === "fAddPes"){ collectForm(); ask("Nome da pessoa (ex: Vó Maria, Pedrinho):", function(v){ v = (v || "").trim(); if(!v) return; if(pessoasTodas().indexOf(v) < 0){ cfg.familia.push(v); saveCfg(); } if(F.pessoas.indexOf(v) < 0) F.pessoas.push(v); renderForm(); }, { input: true, yes: "ADICIONAR" }); }
    else if(b.hasAttribute("data-modo")){ F.modo = b.getAttribute("data-modo"); renderForm(); }
    else if(b.hasAttribute("data-cat")){ var c = b.getAttribute("data-cat"); F.categoria = F.categoria === c ? "" : c; renderForm(); }
    else if(b.hasAttribute("data-cli")){ var k = b.getAttribute("data-cli"), j = F.clima.indexOf(k); if(j >= 0) F.clima.splice(j, 1); else F.clima.push(k); renderForm(); }
    else if(b.hasAttribute("data-ci")){ openCatch(+b.getAttribute("data-ci")); return; }
    else if(b.hasAttribute("data-nota")){ var n = +b.getAttribute("data-nota"); F.nota = F.nota === n ? 0 : n; renderForm(); haptic(); }
    else if(b.hasAttribute("data-delf")){ F.fotos.splice(+b.getAttribute("data-delf"), 1); renderFotos(); e.stopPropagation(); }
    else if(b.id === "fAddFoto"){ $("fFotoInput").click(); return; }
    else if(b.id === "fFav"){ F.fav = !F.fav; renderForm(); haptic(); }
    else return;
    saveDraft();
  });
  $("fData").addEventListener("change", function(){ if(F) renderCond(); });
  $("fHora").addEventListener("change", function(){ if(F) renderCond(); });
  $("fLocGps").addEventListener("click", function(){ gpsToForm(false); });
  $("fLocNone").addEventListener("click", function(){ F.lat = null; F.lon = null; renderLoc(); saveDraft(); });
  $("fLocSaved").addEventListener("click", function(){
    var gs = knownPlaces();
    if(!gs.length){ toast("Ainda não há lugares salvos. Use ONDE ESTOU ou NO MAPA."); return; }
    if(hasLL(F)) gs.sort(function(a,b){ return distM(F.lat, F.lon, a.lat, a.lon) - distM(F.lat, F.lon, b.lat, b.lon); });
    else gs.sort(function(a,b){ return b.regs.length - a.regs.length; });
    pickList("Lugares de vocês", gs.map(function(g){ return { html: placeRow(g), g: g }; }), function(it){ collectForm(); F.lat = it.g.lat; F.lon = it.g.lon; F.local = it.g.nome; $("fLocal").value = it.g.nome; renderLoc(); saveDraft(); });
  });
  $("fLocMap").addEventListener("click", function(){
    collectForm();
    closeSheet("sheetForm");
    MapC.startPick(F.lat, F.lon, function(ll){
      if(ll){ F.lat = ll.lat; F.lon = ll.lng; if(!$("fLocal").value){ var n = nearestPlace(F.lat, F.lon); if(n){ $("fLocal").value = n; F.local = n; } } }
      renderLoc(); openSheet("sheetForm"); saveDraft();
    });
  });
  $("fFotoInput").addEventListener("change", function(){
    var files = Array.prototype.slice.call(this.files || []); this.value = "";
    addPhotos(files, function(id){ if(F){ F.fotos.push(id); renderFotos(); saveDraft(); } });
  });
  $("fAddCatch").addEventListener("click", function(){ openCatch(-1); });
  /* janela do peixe */
  var sc = $("sheetCatch");
  sc.addEventListener("click", function(e){
    var b = e.target.closest("button, .ph.add"); if(!b || !C) return;
    if(b.hasAttribute("data-quem")){ C.quem = b.getAttribute("data-quem"); renderCatchSheet(); }
    else if(b.hasAttribute("data-delcf")){ C.fotos.splice(+b.getAttribute("data-delcf"), 1); renderCatchSheet(); }
    else if(b.id === "cAddFoto") $("cFotoInput").click();
    else if(b.id === "cMenos") $("cQtd").value = Math.max(1, (num($("cQtd").value) || 1) - 1);
    else if(b.id === "cMais") $("cQtd").value = (num($("cQtd").value) || 0) + 1;
  });
  $("cFotoInput").addEventListener("change", function(){
    var files = Array.prototype.slice.call(this.files || []); this.value = "";
    addPhotos(files, function(id){ if(C){ C.fotos.push(id); renderCatchSheet(); } });
  });
  $("cEsp").addEventListener("change", function(){ $("cOutraBox").style.display = this.value === "__outra" ? "block" : "none"; if(this.value === "__outra") $("cOutra").focus(); });
  $("cSave").addEventListener("click", function(){
    var esp = $("cEsp").value === "__outra" ? $("cOutra").value.trim() : $("cEsp").value;
    if(!esp){ toast("Escolha qual peixe."); return; }
    C.esp = esp; C.qtd = Math.max(1, Math.round(num($("cQtd").value) || 1)); C.peso = num($("cPeso").value); C.tam = num($("cTam").value);
    C.isca = $("cIsca").value.trim(); C.hora = $("cHora").value; C.obs = $("cObs").value.trim(); C.solto = $("cSolto").checked;
    if(Cidx >= 0) F.capturas[Cidx] = C; else F.capturas.push(C);
    C = null; closeSheet("sheetCatch"); renderForm(); saveDraft(); haptic(20);
  });
  $("cDel").addEventListener("click", function(){
    ask("Tirar este peixe do registro?", function(){ F.capturas.splice(Cidx, 1); C = null; closeSheet("sheetCatch"); renderForm(); saveDraft(); }, { yes: "TIRAR" });
  });
  $("fSave").addEventListener("click", function(){
    if(!F) return;
    collectForm();
    F.data = F.data || isoDate(new Date());
    if(!F.titulo){
      var t = TIPOS[F.tipo];
      F.titulo = F.tipo === "pesca" ? "Pescaria" + (F.local ? " em " + F.local : "") : (F.categoria || t.nome) + (F.local ? " · " + F.local : "");
    }
    F.ts = new Date(F.data + "T" + (F.hora || "12:00") + ":00").getTime();
    var novo = F._novo; delete F._novo;
    var r = F; F = null; clearDraft();
    saveLocal(r).then(function(){
      closeSheet("sheetForm");
      toast(novo ? "Registrado!" + (Sync.pertoNome() ? " Enviando para " + Sync.pertoNome() + "..." : "") : "Alterações salvas.");
      haptic(30);
      if(sheetStack.indexOf("sheetView") >= 0) openView(r.id);
    });
  });
  /* ponto salvo */
  $("spTipo").addEventListener("click", function(e){ var b = e.target.closest("[data-spt]"); if(b && SP){ SP.spTipo = b.getAttribute("data-spt"); renderSpotTipo(); } });
  $("spSave").addEventListener("click", function(){
    if(!SP) return;
    SP.titulo = $("spNome").value.trim(); SP.peixes = $("spPeixes").value.trim(); SP.obs = $("spObs").value.trim();
    if(!SP.titulo){ toast("Dê um nome para o ponto."); return; }
    var s = SP; SP = null;
    saveLocal(s).then(function(){ closeSheet("sheetSpot"); toast("Ponto salvo."); });
  });
  $("spDel").addEventListener("click", function(){
    if(!SP) return;
    ask("Apagar o ponto \"" + SP.titulo + "\"?", function(){ var s = SP; SP = null; saveLocal({ id: s.id, tipo: "ponto", apagado: true }).then(function(){ closeSheet("sheetSpot"); closeSheet("sheetPlaceInfo"); toast("Ponto apagado."); }); }, { yes: "APAGAR" });
  });
}
/* lista para escolher (lugares salvos, local da previsão) */
function pickList(titulo, itens, cb, topo){
  $("pkTitle").textContent = titulo;
  $("pkBody").innerHTML = (topo || "") + itens.map(function(it, i){ return "<div data-pk='" + i + "'>" + it.html + "</div>"; }).join("");
  bgFill($("pkBody"), "data-pc");
  $("pkBody").onclick = function(e){
    var el = e.target.closest("[data-pk]");
    if(el){ closeSheet("sheetPick"); cb(itens[+el.getAttribute("data-pk")]); return; }
    var t = e.target.closest("[data-pktop]"); if(t){ closeSheet("sheetPick"); cb({ topo: t.getAttribute("data-pktop") }); }
  };
  openSheet("sheetPick");
}

/* =====================================================================
   VER REGISTRO
   ===================================================================== */
var viewId = null;
function fotoCaps(r){
  var out = [];
  (r.fotos || []).forEach(function(f){ out.push({ id: f, cap: "<b>" + esc(r.titulo || "") + "</b>" + longDate(r.data) }); });
  (r.capturas || []).forEach(function(c){ (c.fotos || []).forEach(function(f){ out.push({ id: f, cap: "<b>" + c.qtd + "× " + esc(c.esp) + "</b>" + [c.peso ? fmtNum(c.peso, 2) + " kg" : "", c.tam ? fmtNum(c.tam) + " cm" : "", c.quem ? "pego por " + esc(c.quem) : ""].filter(Boolean).join(" · ") }); }); });
  return out;
}
function openView(id){
  var r = regs[id]; if(!r || r.apagado) return;
  viewId = id;
  var t = TIPOS[r.tipo] || TIPOS.pesca;
  var hero = $("vHero"), capa = capaFoto(r);
  hero.style.setProperty("--c", t.hex);
  hero.style.backgroundImage = "";
  hero.classList.toggle("noimg", !capa);
  if(capa) fotoGet(capa).then(function(f){ if(f && viewId === id) hero.style.backgroundImage = "url(" + (f.data || f.mini) + ")"; });
  $("vTitle").innerHTML = I(t.ic) + esc(r.titulo || t.nome);
  var dur = fmtDur(minutos(r.hora, r.horaFim));
  $("vMeta").textContent = longDate(r.data) + (r.hora ? " · " + r.hora + (r.horaFim ? " às " + r.horaFim : "") : "") + (dur ? " (" + dur + ")" : "") + (r.local ? " · " + r.local : "");
  var h = "";
  if((r.fotos || []).length > 1) h += "<div class='gal'>" + r.fotos.map(function(f, i){ return "<div data-gal='" + i + "' data-gid='" + f + "'></div>"; }).join("") + "</div>";
  var chips = [];
  if(r.categoria) chips.push("<span class='tag'>" + I("tag") + esc(r.categoria) + "</span>");
  if(r.fav) chips.push("<span class='tag fav'>" + I("star", "fill") + "Favorito</span>");
  (r.clima || []).forEach(function(k){ var c = CLIMA.filter(function(x){ return x[0] === k; })[0]; if(c) chips.push("<span class='tag'>" + I(c[2]) + c[1] + "</span>"); });
  if(chips.length) h += "<div class='chipline' style='margin-top:10px;'>" + chips.join("") + "</div>";
  if(r.pessoas && r.pessoas.length) h += "<div class='sec-t'>" + I("users") + "Quem estava</div><div class='pchips'>" + r.pessoas.map(function(p){ return "<span class='pchip on'>" + avatar(p) + esc(p) + "</span>"; }).join("") + "</div>";
  if(r.tipo === "pesca"){
    var modo = MODOS.filter(function(m){ return m[0] === r.modo; })[0], px = totalPeixes(r);
    h += "<div class='sec-t'>" + I("fish") + "Peixes" + (px ? " (" + px + ")" : "") + (modo ? " · " + modo[1] : "") + "</div>";
    if(r.capturas && r.capturas.length){
      var fi = (r.fotos || []).length;
      h += r.capturas.map(function(c, i){
        var row = catchRow(c, i, false).replace("data-ci=", "data-vci=");
        var ph = (c.fotos || []).length > 1 ? "<div class='catch-ph'>" + c.fotos.map(function(f, j){ return "<div data-gal='" + (fi + j) + "' data-gid='" + f + "'></div>"; }).join("") + "</div>" : "";
        fi += (c.fotos || []).length;
        return row + ph;
      }).join("");
    }else h += "<div class='note' style='font-style:normal;'>Nenhum peixe dessa vez — faz parte!</div>";
    var extra = [];
    if(r.iscas) extra.push("<span>" + I("worm") + "Iscas: " + esc(r.iscas) + "</span>");
    if(r.equip) extra.push("<span>" + I("rod") + esc(r.equip) + "</span>");
    if(extra.length) h += "<div class='catch' style='cursor:default;'><div class='ci'><div class='cic' style='font-size:12px;flex-direction:column;gap:5px;'>" + extra.join("") + "</div></div></div>";
    var x = r.cond || {};
    if(x.temp !== undefined || x.lua) h += "<div class='sec-t'>" + I("wave") + "Como estava o mar</div><div class='cond'>" + condHtml(x) + "</div>";
  }
  if(r.nota) h += "<div class='sec-t'>" + I("star") + "Como foi</div><div class='stars'>" + stars(r.nota) + "</div>";
  if(r.gasto) h += "<div class='sec-t'>" + I("money") + "Gastos</div><div style='font-weight:800;'>" + money(r.gasto) + "</div>";
  if(r.obs) h += "<div class='sec-t'>" + I("edit") + "Anotações</div><div class='v-obs'>" + esc(r.obs) + "</div>";
  if(hasLL(r)) h += "<div class='sec-t'>" + I("pin") + "Onde</div><div class='minimap' id='vMap'></div>";
  h += "<div class='v-actions'>" +
    "<button data-va='edit'>" + I("edit") + "Editar</button>" +
    "<button data-va='fav' class='fav " + (r.fav ? "on" : "") + "'>" + I("star") + (r.fav ? "Favorito" : "Favoritar") + "</button>" +
    "<button data-va='dup'>" + I("copy") + "Repetir</button>" +
    "<button data-va='share'>" + I("share") + "Enviar</button>" +
    "<button data-va='nav'" + (hasLL(r) ? "" : " disabled style='opacity:.4'") + ">" + I("nav") + "Ir até lá</button>" +
    "<button data-va='del' class='del'>" + I("trash") + "Apagar</button></div>";
  h += "<div class='v-by'>Registrado por " + esc(r.autor || r.porQuem || "—") + (r.porQuem && r.porQuem !== r.autor ? " · editado por " + esc(r.porQuem) : "") + "</div>";
  var vb = $("vBody"); vb.innerHTML = h; vb.scrollTop = 0;
  bgFill(vb, "data-gid"); bgFill(vb, "data-cth");
  openSheet("sheetView");
  if($("vMap")) setTimeout(function(){ ViewMap.show($("vMap"), r); }, 280);
}
CF.openView = openView;
function shareText(r){
  var t = TIPOS[r.tipo] || TIPOS.pesca, s = (r.titulo || t.nome) + "\n" + longDate(r.data) + (r.hora ? " às " + r.hora : "") + (r.local ? "\nLocal: " + r.local : "");
  if(r.capturas && r.capturas.length) s += "\nPeixes: " + r.capturas.map(function(c){ return c.qtd + " " + c.esp + (c.peso ? " (" + fmtNum(c.peso, 2) + " kg)" : "") + (c.quem ? " - " + c.quem : ""); }).join(", ");
  if(r.pessoas && r.pessoas.length) s += "\nCom: " + r.pessoas.join(", ");
  if(r.obs) s += "\n\n" + r.obs;
  if(hasLL(r)) s += "\n\nhttps://www.openstreetmap.org/?mlat=" + r.lat.toFixed(5) + "&mlon=" + r.lon.toFixed(5) + "#map=16/" + r.lat.toFixed(5) + "/" + r.lon.toFixed(5);
  return s + "\n\n— Casal Firmino";
}
function wireView(){
  $("vBody").addEventListener("click", function(e){
    var r = regs[viewId]; if(!r) return;
    var g = e.target.closest("[data-gal]");
    if(g){ showPhotos(fotoCaps(r), +g.getAttribute("data-gal")); return; }
    var vc = e.target.closest("[data-vci]");
    if(vc){ var ci = +vc.getAttribute("data-vci"), off = (r.fotos || []).length; for(var k=0;k<ci;k++) off += (r.capturas[k].fotos || []).length; if((r.capturas[ci].fotos || []).length) showPhotos(fotoCaps(r), off); return; }
    var b = e.target.closest("[data-va]"); if(!b) return;
    var a = b.getAttribute("data-va");
    if(a === "edit"){ closeSheet("sheetView"); openForm(r); }
    else if(a === "fav"){ var c = JSON.parse(JSON.stringify(r)); c.fav = !c.fav; saveLocal(c).then(function(){ openView(c.id); toast(c.fav ? "Marcado como favorito." : "Tirado dos favoritos."); }); }
    else if(a === "dup"){
      closeSheet("sheetView");
      openForm(null, { tipo: r.tipo, lat: r.lat, lon: r.lon, local: r.local, pessoas: (r.pessoas || []).slice(), modo: r.modo, iscas: r.iscas, equip: r.equip, categoria: r.categoria, titulo: r.titulo });
      toast("Mesmo lugar e turma. Agora é só contar como foi hoje.");
    }
    else if(a === "share"){ var txt = shareText(r); if(APP && APP.shareText) APP.shareText(txt); else if(navigator.share) navigator.share({ text: txt }).catch(function(){}); else { try{ navigator.clipboard.writeText(txt); toast("Texto copiado."); }catch(err){} } }
    else if(a === "nav"){ if(hasLL(r)) navTo(r.lat, r.lon, r.local || r.titulo); }
    else if(a === "del"){ ask("Apagar \"" + (r.titulo || "este registro") + "\"? Ele também some do celular do outro.", function(){ var tomb = { id: r.id, apagado: true, tipo: r.tipo, ts: r.ts, data: r.data }; saveLocal(tomb).then(function(){ closeSheet("sheetView"); toast("Registro apagado."); }); }, { yes: "APAGAR" }); }
  });
  $("vHero").addEventListener("click", function(){ var r = regs[viewId]; if(r && capaFoto(r)) showPhotos(fotoCaps(r), 0); });
}

/* =====================================================================
   NÓS (estatísticas do casal)
   ===================================================================== */
function renderNos(){
  var list = listRegs(), pescas = list.filter(function(r){ return r.tipo === "pesca"; });
  var h = "";
  if(cfg.juntosDesde){
    var d0 = new Date(cfg.juntosDesde + "T00:00:00"), dias = Math.floor((Date.now() - d0.getTime()) / 86400000);
    var anos = Math.floor(dias / 365.25);
    h += "<div class='cf-card love'><div class='ln'>" + I("heart") + " Juntos há</div><div class='lc'>" + dias.toLocaleString("pt-BR") + " dias</div><div class='ls'>" + (anos ? anos + (anos > 1 ? " anos" : " ano") + " de história · " : "") + "desde " + brDate(cfg.juntosDesde) + "</div></div>";
  }else{
    h += "<div class='cf-card love' id='nosSetDate' style='cursor:pointer;'><div class='ln'>" + I("heart") + " Contador do casal</div><div class='ls' style='margin-top:6px;'>Toque aqui para colocar a data em que vocês ficaram juntos.</div></div>";
  }
  var totalPx = 0, porPessoa = { Stefani: 0, Fernando: 0 }, esp = {}, maiorPeso = null, maiorTam = null, soltos = 0, mins = 0, gasto = 0, mural = [];
  list.forEach(function(r){ if(r.gasto) gasto += r.gasto; });
  pescas.forEach(function(r){
    mins += minutos(r.hora, r.horaFim);
    (r.capturas || []).forEach(function(c){
      var q = +c.qtd || 0; totalPx += q;
      if(porPessoa[c.quem] !== undefined) porPessoa[c.quem] += q;
      esp[c.esp] = (esp[c.esp] || 0) + q;
      if(c.solto) soltos += q;
      if(c.peso && (!maiorPeso || c.peso > maiorPeso.c.peso)) maiorPeso = { c: c, r: r };
      if(c.tam && (!maiorTam || c.tam > maiorTam.c.tam)) maiorTam = { c: c, r: r };
      (c.fotos || []).forEach(function(f){ mural.push({ id: f, c: c, r: r }); });
    });
  });
  var fam = list.filter(function(r){ return r.tipo !== "pesca"; }).length;
  var lugares = buildPlaces(list).length;
  h += "<div class='cf-card'><h3>Resumo</h3><div class='kpis'>" +
    "<div class='kpi'><b>" + pescas.length + "</b><small>Pescarias</small></div>" +
    "<div class='kpi'><b>" + totalPx + "</b><small>Peixes</small></div>" +
    "<div class='kpi'><b>" + fam + "</b><small>Momentos</small></div>" +
    "<div class='kpi'><b>" + lugares + "</b><small>Lugares</small></div>" +
    "<div class='kpi'><b>" + Object.keys(esp).length + "</b><small>Espécies</small></div>" +
    "<div class='kpi'><b>" + (mins ? Math.round(mins / 60) + "h" : soltos) + "</b><small>" + (mins ? "Pescando" : "Devolvidos") + "</small></div></div>" +
    (gasto ? "<div class='note' style='font-style:normal;text-align:center;'>Gastos anotados: " + money(gasto) + (totalPx ? " · " + money(gasto / totalPx) + " por peixe" : "") + "</div>" : "") + "</div>";
  var st = porPessoa.Stefani, fe = porPessoa.Fernando, tt = st + fe;
  var big = "width:34px;height:34px;font-size:15px;margin:0 auto 4px auto;";
  h += "<div class='cf-card'><h3>Placar do casal</h3><div class='versus'><div class='vs-side'>" + avatar("Stefani", big) + "<b style='color:var(--ste)'>" + st + "</b><small>Stefani</small></div><div class='vs-mid'>VS</div><div class='vs-side'>" + avatar("Fernando", big) + "<b style='color:var(--fer)'>" + fe + "</b><small>Fernando</small></div></div>" +
    "<div class='vs-bar'><i style='width:" + (tt ? st/tt*100 : 50) + "%;background:var(--ste)'></i><i style='width:" + (tt ? fe/tt*100 : 50) + "%;background:var(--fer)'></i></div>" +
    "<div class='note' style='text-align:center;font-style:normal;'>" + (tt === 0 ? "Marque \"quem pegou\" em cada peixe para o placar contar." : st === fe ? "Empate! Ninguém paga o almoço hoje." : (st > fe ? "Stefani" : "Fernando") + " está na frente por " + Math.abs(st - fe) + " peixe" + (Math.abs(st-fe) > 1 ? "s" : "") + ".") + "</div></div>";
  if(mural.length){
    h += "<div class='cf-card'><h3>" + I("camera", "i-xs") + " Mural das capturas</h3><div class='mural'>" + mural.slice(0, 12).map(function(m, i){ return "<div data-mu='" + i + "' data-mid='" + m.id + "'><span>" + esc(m.c.esp) + (m.c.peso ? " · " + fmtNum(m.c.peso, 1) + " kg" : "") + "</span></div>"; }).join("") + "</div>" +
      (mural.length > 12 ? "<div class='note' style='text-align:center;font-style:normal;'>+" + (mural.length - 12) + " fotos de peixes no diário</div>" : "") + "</div>";
  }
  if(maiorPeso || maiorTam){
    h += "<div class='cf-card'><h3>" + I("trophy", "i-xs") + " Recordes</h3>";
    if(maiorPeso) h += "<div class='rank' data-rec='" + maiorPeso.r.id + "'><div class='rn'>" + I("scale") + "</div><div class='rx'>Mais pesado: " + esc(maiorPeso.c.esp) + "<small>" + esc(maiorPeso.c.quem || "") + " · " + brDate(maiorPeso.r.data) + (maiorPeso.r.local ? " · " + esc(maiorPeso.r.local) : "") + "</small></div><div class='rv'>" + fmtNum(maiorPeso.c.peso, 2) + " kg</div></div>";
    if(maiorTam) h += "<div class='rank' data-rec='" + maiorTam.r.id + "'><div class='rn'>" + I("ruler") + "</div><div class='rx'>Maior: " + esc(maiorTam.c.esp) + "<small>" + esc(maiorTam.c.quem || "") + " · " + brDate(maiorTam.r.data) + (maiorTam.r.local ? " · " + esc(maiorTam.r.local) : "") + "</small></div><div class='rv'>" + fmtNum(maiorTam.c.tam) + " cm</div></div>";
    /* recorde de cada espécie */
    var porEsp = {};
    pescas.forEach(function(r){ (r.capturas || []).forEach(function(c){ if(c.peso && (!porEsp[c.esp] || c.peso > porEsp[c.esp].c.peso)) porEsp[c.esp] = { c: c, r: r }; }); });
    var ke = Object.keys(porEsp).filter(function(k){ return !maiorPeso || porEsp[k].c !== maiorPeso.c; }).sort(function(a,b){ return porEsp[b].c.peso - porEsp[a].c.peso; }).slice(0, 5);
    ke.forEach(function(k){ var x = porEsp[k]; h += "<div class='rank' data-rec='" + x.r.id + "'><div class='rn'>" + I("fish") + "</div><div class='rx'>" + esc(k) + "<small>" + esc(x.c.quem || "") + " · " + brDate(x.r.data) + "</small></div><div class='rv'>" + fmtNum(x.c.peso, 2) + " kg</div></div>"; });
    h += "</div>";
  }
  var ek = Object.keys(esp).sort(function(a,b){ return esp[b] - esp[a]; }).slice(0, 8);
  if(ek.length){
    var mx = esp[ek[0]];
    h += "<div class='cf-card'><h3>Peixes que mais pegamos</h3><div class='bars'>" + ek.map(function(k){ return "<div class='br'><span>" + esc(k) + "</span><i style='width:" + Math.max(6, esp[k]/mx*100) + "%'></i><em>" + esp[k] + "</em></div>"; }).join("") + "</div></div>";
  }
  var pts = buildPlaces(pescas).filter(function(g){ return g.pescas; });
  pts.sort(function(a,b){ return (b.peixes / b.pescas) - (a.peixes / a.pescas) || b.pescas - a.pescas; });
  if(pts.length){
    h += "<div class='cf-card'><h3>" + I("pin", "i-xs") + " Melhores pontos</h3>" + pts.slice(0, 5).map(function(g, i){ return "<div class='rank' data-plc='" + i + "'><div class='rn'>" + (i+1) + "</div><div class='rx'>" + esc(g.nome) + "<small>" + g.pescas + " pescaria" + (g.pescas > 1 ? "s" : "") + " · " + g.peixes + " peixes" + (topEsp(g.esp, 1).length ? " · mais " + esc(topEsp(g.esp, 1)[0]) : "") + "</small></div><div class='rv'>" + fmtNum(g.peixes / g.pescas, 1) + "<small style='display:block;font-size:9px;color:var(--muted);font-weight:700;'>peixes/vez</small></div></div>"; }).join("") + "</div>";
  }
  var porMare = {}, porLua = {}, porIsca = {};
  pescas.forEach(function(r){ var c = r.cond || {}, px = totalPeixes(r);
    if(c.mare){ porMare[c.mare] = porMare[c.mare] || { n: 0, px: 0 }; porMare[c.mare].n++; porMare[c.mare].px += px; }
    if(c.lua){ var l = c.lua.replace("Lua ", ""); porLua[l] = porLua[l] || { n: 0, px: 0 }; porLua[l].n++; porLua[l].px += px; }
    (r.capturas || []).forEach(function(x){ var i = (x.isca || "").trim(); if(i){ porIsca[i] = (porIsca[i] || 0) + (+x.qtd || 0); } }); });
  function bestOf(o){ var k = Object.keys(o).filter(function(x){ return o[x].n > 0; }).sort(function(a,b){ return o[b].px/o[b].n - o[a].px/o[a].n; }); return k.length ? k[0] : null; }
  var bm = bestOf(porMare), bl = bestOf(porLua), bi = Object.keys(porIsca).sort(function(a,b){ return porIsca[b] - porIsca[a]; })[0];
  if(pescas.length >= 3 && (bm || bl || bi)){
    h += "<div class='cf-card'><h3>" + I("wave", "i-xs") + " O que funciona para vocês</h3>" +
      (bm ? "<div class='rank'><div class='rn'>" + I("wave") + "</div><div class='rx'>Maré: " + esc(bm) + "<small>média de " + fmtNum(porMare[bm].px/porMare[bm].n, 1) + " peixes por pescaria</small></div></div>" : "") +
      (bl ? "<div class='rank'><div class='rn'>" + I("moon") + "</div><div class='rx'>Lua: " + esc(bl) + "<small>média de " + fmtNum(porLua[bl].px/porLua[bl].n, 1) + " peixes por pescaria</small></div></div>" : "") +
      (bi ? "<div class='rank'><div class='rn'>" + I("worm") + "</div><div class='rx'>Isca: " + esc(bi) + "<small>" + porIsca[bi] + " peixes pegos com ela</small></div></div>" : "") +
      "<div class='note'>Calculado com as condições guardadas em cada pescaria. Quanto mais vocês registrarem, mais certeiro fica.</div></div>";
  }
  var anos2 = {}; list.forEach(function(r){ var a = (r.data || "").slice(0,4); if(!a) return; anos2[a] = anos2[a] || { n: 0, px: 0 }; anos2[a].n++; anos2[a].px += totalPeixes(r); });
  var ak = Object.keys(anos2).sort().reverse();
  if(ak.length) h += "<div class='cf-card'><h3>Por ano</h3>" + ak.map(function(a){ return "<div class='rank'><div class='rn' style='width:auto;padding:0 8px;border-radius:9px;'>" + a + "</div><div class='rx'>" + anos2[a].n + " registros</div><div class='rv'>" + anos2[a].px + " " + I("fish", "i-xs") + "</div></div>"; }).join("") + "</div>";
  if(!list.length) h += "<div class='empty-big'><div class='e1'>" + I("heart") + "</div><b>A história começa agora</b>Registrem pescarias e momentos para ver os números de vocês aqui.</div>";
  $("nosBody").innerHTML = h;
  bgFill($("nosBody"), "data-mid");
  $("nosBody").onclick = function(e){
    if(e.target.closest("#nosSetDate")){ go("ajustes"); setTimeout(function(){ try{ $("juntosDesde").showPicker(); }catch(err){ $("juntosDesde").focus(); } }, 200); return; }
    var mu = e.target.closest("[data-mu]");
    if(mu){ showPhotos(mural.map(function(m){ return { id: m.id, cap: "<b>" + m.c.qtd + "× " + esc(m.c.esp) + "</b>" + [m.c.peso ? fmtNum(m.c.peso, 2) + " kg" : "", m.c.quem ? "pego por " + esc(m.c.quem) : "", brDate(m.r.data), esc(m.r.local || "")].filter(Boolean).join(" · ") }; }), +mu.getAttribute("data-mu")); return; }
    var pl = e.target.closest("[data-plc]"); if(pl){ openPlaceInfo(pts[+pl.getAttribute("data-plc")]); return; }
    var rr = e.target.closest("[data-rec]"); if(rr) openView(rr.getAttribute("data-rec"));
  };
}

/* =====================================================================
   SINCRONIZAÇÃO ENTRE OS DOIS CELULARES
   Mensagens (texto JSON, um por quadro):
     oi   {id, nome, grupo, s}      apresentação (o cliente fala primeiro; o servidor responde com o mesmo s)
     idx  {r:{id:alterado}, f:[ids das fotos]}   o que cada um tem
     regs {r:[registros]}           registros que o outro não tem ou tem mais velhos (inclui pontos salvos)
     foto {id, data, mini}          fotos que faltam no outro (do dia e de cada peixe)
     ok   {}                        recebi (mantém a conexão viva durante envios longos)
     fim  {}                        terminei de mandar
   Regra: vale a versão alterada por último (empate: id do aparelho). Apagar = marca "apagado".
   ===================================================================== */
var Sync = CF.Sync = {
  on: false, estado: { bt: "", wifi: "" }, vistos: {}, sess: {}, tentando: {}, log: [], recebidosAgora: 0,
  start: function(){
    if(!APP || !APP.syncLigar){ this.estado = { bt: "navegador", wifi: "navegador" }; this.ui(); return; }
    if(!cfg.dono) return;
    var r = {};
    try{ r = JSON.parse(APP.syncLigar(grupoHex(), cfg.dev, cfg.dono)); }catch(e){ r = { bt: "err", wifi: "err" }; }
    this.estado = r; this.on = true;
    this.addLog("Procurando o outro celular (Bluetooth: " + this.txt(r.bt) + ", Wi-Fi: " + this.txt(r.wifi) + ")");
    var self = this;
    if(!this.timer) this.timer = setInterval(function(){ self.tick(); }, 3000);
    this.ui();
  },
  restart: function(){ if(APP && APP.syncDesligar) try{ APP.syncDesligar(); }catch(e){} this.sess = {}; this.start(); },
  txt: function(s){ s = s || ""; if(s === "ok") return "ligado"; if(s === "err:perm") return "falta permissão"; if(s === "err:off") return "desligado"; if(s === "err:local") return "ligue a Localização"; if(s === "err:sem") return "sem Bluetooth"; if(s === "navegador") return "só no app"; return s.replace("err:", "erro "); },
  addLog: function(t){ var d = new Date(); this.log.unshift(hm(d) + " · " + t); this.log = this.log.slice(0, 30); var el = $("syncLog"); if(el) el.innerHTML = this.log.map(esc).join("<br>"); },
  peerName: function(id){ return (cfg.peers[id] && cfg.peers[id].nome) || (cfg.dono === "Stefani" ? "Fernando" : cfg.dono === "Fernando" ? "Stefani" : "o outro celular"); },
  pertoId: function(){ var now = Date.now(), best = null; for(var k in this.vistos) if(now - this.vistos[k].t < 25000) best = k; return best; },
  pertoNome: function(){ var p = this.pertoId(); return p ? this.peerName(p) : ""; },
  ativa: function(outro){ for(var c in this.sess){ var s = this.sess[c]; if(s.ok && !s.feito && (!outro || s.outro === outro)) return s; } return null; },
  /* a cada 3 s: se o outro está perto e há novidade (ou faz tempo), conecta */
  tick: function(){
    var now = Date.now();
    if(this.estado.bt && this.estado.bt !== "ok" && this.estado.bt !== "navegador" && APP.syncBt && now - (this.btTry || 0) > 8000){
      this.btTry = now; var b = ""; try{ b = APP.syncBt(); }catch(e){} if(b !== this.estado.bt){ this.estado.bt = b; this.ui(); if(b === "ok") this.addLog("Bluetooth ligado"); }
    }
    for(var c in this.sess){ var s = this.sess[c]; if(now - s.last > 60000){ this.addLog("Conexão parada, fechando"); try{ APP.syncFechar(c); }catch(e){} delete this.sess[c]; } }
    for(var id in this.vistos){
      var v = this.vistos[id];
      if(now - v.t > 25000) continue;
      if(this.ativa(id) || this.conectando(id)) continue;
      if(this.tentando[id] && now - this.tentando[id] < 20000) continue;
      var ult = cfg.lastSync[id] || 0;
      if(!(lastChange > ult || now - ult > 5*60000)) continue;
      /* quem tem o id menor chama; se em 8 s nada aconteceu, qualquer um chama */
      if(cfg.dev < id || now - v.desde > 8000) this.conectar(id, v.via);
    }
    this.ui();
  },
  conectando: function(id){ for(var c in this.sess){ if(this.sess[c].outro === id && !this.sess[c].ok && Date.now() - this.sess[c].criado < 20000) return true; } return false; },
  conectar: function(id, via){ this.tentando[id] = Date.now(); try{ APP.syncConectar(id, via || ""); }catch(e){} },
  agora: function(){
    var p = this.pertoId();
    if(!APP){ toast("A sincronização funciona no app instalado no celular."); return; }
    if(!p){ toast("Ainda não achei o outro celular. Deixem os dois com o app aberto, perto um do outro."); this.restart(); return; }
    if(this.ativa(p)){ toast("Já estão conectados."); return; }
    cfg.lastSync[p] = 0; delete this.tentando[p]; this.vistos[p].desde = 0; this.tick();
    toast("Conectando com " + this.peerName(p) + "...");
  },
  /* --- eventos vindos do Android --- */
  _visto: function(outro, via, info){
    var v = this.vistos[outro], now = Date.now();
    if(!v || now - v.t > 30000){ v = this.vistos[outro] = { desde: now, via: via }; this.addLog(this.peerName(outro) + " está perto (" + (via === "wifi" ? "Wi-Fi " + info : "Bluetooth") + ")"); }
    v.t = now; if(via === "wifi" || !v.via || now - (v.wifiT || 0) > 20000) v.via = via;
    if(via === "wifi") v.wifiT = now;
    this.ui();
  },
  _conectou: function(con, papel, outro, via){
    var s = this.sess[con] = { con: con, papel: papel, outro: outro || "", via: via, ok: false, criado: Date.now(), last: Date.now(), env: 0, rec: 0, fimEnv: false, fimRec: false, s: "" };
    if(papel === "cliente"){ s.s = rnd8() + rnd8(); this.send(s, { t: "oi", id: cfg.dev, nome: cfg.dono, grupo: grupoHex(), s: s.s }); }
    this.ui();
  },
  _fechou: function(con, outro){
    var s = this.sess[con];
    if(s){ if(!s.fimRec && s.ok) this.addLog("Conexão com " + this.peerName(s.outro) + " caiu — tenta de novo sozinho"); delete this.sess[con]; if(s.outro) delete this.tentando[s.outro]; }
    this.ui();
  },
  _erro: function(tipo, cod){ if(tipo === "anuncio" && cod !== -1) this.addLog("Este celular não conseguiu anunciar por Bluetooth (" + cod + "); ainda procura o outro."); },
  _quadro: function(con, txt){
    var s = this.sess[con]; if(!s) return;
    s.last = Date.now();
    var m; try{ m = JSON.parse(txt); }catch(e){ return; }
    this.handle(s, m);
  },
  send: function(s, obj){ try{ APP.syncEnviar(s.con, JSON.stringify(obj)); s.last = Date.now(); }catch(e){} },
  handle: function(s, m){
    var self = this;
    if(m.t === "oi"){
      if(m.grupo !== grupoHex()){ this.addLog("Celular com outro código do casal — ignorado"); try{ APP.syncFechar(s.con); }catch(e){} return; }
      s.outro = m.id; cfg.peers[m.id] = { nome: m.nome || "", visto: Date.now() }; saveCfg();
      if(s.papel === "servidor"){ s.s = m.s; this.send(s, { t: "oi", id: cfg.dev, nome: cfg.dono, grupo: grupoHex(), s: s.s }); }
      /* duas conexões com o mesmo celular (Bluetooth e Wi-Fi juntos): fica a de código menor */
      for(var c in this.sess){ var o = this.sess[c]; if(o !== s && o.outro === m.id && o.ok){ if(o.s < s.s){ try{ APP.syncFechar(s.con); }catch(e){} return; } else { try{ APP.syncFechar(o.con); }catch(e){} delete this.sess[c]; } } }
      s.ok = true; this.recebidosAgora = 0;
      if(!this.vistos[m.id]) this.vistos[m.id] = { desde: Date.now(), via: s.via };
      this.vistos[m.id].t = Date.now();
      this.addLog("Conectado com " + this.peerName(m.id) + " por " + (s.via === "wifi" ? "Wi-Fi" : "Bluetooth"));
      var idx = {}; Object.keys(regs).forEach(function(k){ idx[k] = regs[k].alterado || 0; });
      fotoIds().then(function(f){ self.send(s, { t: "idx", r: idx, f: f }); });
      this.ui();
    }
    else if(m.t === "idx"){
      var mandar = Object.keys(regs).filter(function(k){ var o = m.r[k]; return o === undefined || (regs[k].alterado || 0) > o; }).map(function(k){ return regs[k]; });
      for(var i=0;i<mandar.length;i+=20) this.send(s, { t: "regs", r: mandar.slice(i, i+20) });
      s.env = mandar.length;
      var temLa = {}; (m.f || []).forEach(function(id){ temLa[id] = 1; });
      var precisa = {};
      Object.keys(regs).forEach(function(k){ if(regs[k].apagado) return; regFotos(regs[k]).forEach(function(f){ if(!temLa[f]) precisa[f] = 1; }); });
      var ids = Object.keys(precisa), chain = Promise.resolve();
      ids.forEach(function(fid){ chain = chain.then(function(){ return fotoGet(fid); }).then(function(f){ if(f && self.sess[s.con]) self.send(s, { t: "foto", id: f.id, data: f.data, mini: f.mini }); }); });
      chain.then(function(){ if(self.sess[s.con]){ self.send(s, { t: "fim", n: mandar.length, f: ids.length }); s.fimEnv = true; self.check(s); } });
      if(mandar.length || ids.length) this.addLog("Enviando " + mandar.length + " registro(s) e " + ids.length + " foto(s)");
    }
    else if(m.t === "regs"){
      var novos = [];
      (m.r || []).forEach(function(inc){
        if(!inc || !inc.id) return;
        var cur = regs[inc.id];
        if(!cur || (inc.alterado || 0) > (cur.alterado || 0) || ((inc.alterado || 0) === (cur.alterado || 0) && String(inc.dev || "") > String(cur.dev || ""))) novos.push(inc);
      });
      if(novos.length){ s.rec += novos.length; this.recebidosAgora += novos.length; dbPutRegs(novos).then(function(){ refreshAll(); }); }
      this.send(s, { t: "ok" });
    }
    else if(m.t === "foto"){
      if(m.id && m.data){ miniCache[m.id] = m.mini; fotoPut({ id: m.id, data: m.data, mini: m.mini }).then(function(){ refreshAll(true); }); }
      this.send(s, { t: "ok" });
    }
    else if(m.t === "fim"){ s.fimRec = true; this.check(s); }
  },
  check: function(s){
    if(!(s.fimEnv && s.fimRec) || s.feito) return;
    s.feito = true;
    cfg.lastSync[s.outro] = Date.now(); saveCfg();
    var nome = this.peerName(s.outro);
    this.addLog("Tudo igual com " + nome + (s.rec ? " · chegaram " + s.rec + " novidade(s)" : "") + (s.env ? " · enviados " + s.env : ""));
    if(s.rec){
      toast(s.rec + " novidade" + (s.rec > 1 ? "s" : "") + " de " + nome);
      unseen += s.rec; updateBadge(); haptic(40);
      if(document.hidden && APP && APP.notificar) try{ APP.notificar("Casal Firmino", nome + " registrou " + s.rec + " novidade" + (s.rec > 1 ? "s" : "") + " no diário de vocês.", "sync"); }catch(e){}
    }
    var self = this;
    setTimeout(function(){ if(self.sess[s.con] && s.papel === "cliente"){ try{ APP.syncFechar(s.con); }catch(e){} } }, 1500);
    setTimeout(function(){ if(self.sess[s.con]){ try{ APP.syncFechar(s.con); }catch(e){} } }, 6000);
    this.ui();
  },
  /* registro salvo agora: se já há conexão aberta, manda direto */
  pushLive: function(list){
    var s = null; for(var c in this.sess){ if(this.sess[c].ok) s = this.sess[c]; }
    if(!s){ if(this.on) this.tick(); return; }
    var self = this;
    this.send(s, { t: "regs", r: list });
    list.forEach(function(r){ regFotos(r).forEach(function(fid){ fotoGet(fid).then(function(f){ if(f) self.send(s, { t: "foto", id: f.id, data: f.data, mini: f.mini }); }); }); });
  },
  ui: function(){
    var p = this.pertoId(), at = this.ativa(), nome = p ? this.peerName(p) : "";
    var pill = $("syncPill");
    if(pill){
      pill.className = "sync-pill" + (at ? " ativo" : p ? " perto" : "");
      pill.querySelector("span").textContent = at ? "trocando..." : p ? nome + " perto" : (APP ? "sozinho" : "offline");
    }
    if(screen === "ajustes") this.uiAjustes();
  },
  uiAjustes: function(){
    var p = this.pertoId(), at = this.ativa(), big = $("syncBig"); if(!big) return;
    big.classList.toggle("perto", !!p);
    var outroNome = cfg.dono === "Stefani" ? "Fernando" : cfg.dono === "Fernando" ? "Stefani" : "o outro celular";
    $("syncTitle").textContent = !APP ? "Disponível no app do celular" : at ? "Trocando registros com " + this.peerName(at.outro) + "..." : p ? this.peerName(p) + " está por perto" : "Procurando " + outroNome + "...";
    $("syncSub").innerHTML = !APP ? "Instale o app nos dois celulares." : I("bt", "i-xs") + " " + esc(this.txt(this.estado.bt)) + " &nbsp; " + I("wifi", "i-xs") + " " + esc(this.txt(this.estado.wifi));
    var ult = 0, quem = "";
    Object.keys(cfg.lastSync).forEach(function(k){ if(cfg.lastSync[k] > ult){ ult = cfg.lastSync[k]; quem = k; } });
    $("lastSync").textContent = ult ? hm(new Date(ult)) : "nunca";
    $("lastSyncSub").textContent = ult ? "com " + this.peerName(quem) + " em " + brDate(isoDate(new Date(ult))) : "Os celulares ainda não se encontraram.";
    $("coupleCode").textContent = cfg.codigo;
  }
};
var unseen = 0;
function updateBadge(){ var b = $("navBadge"); if(!b) return; b.textContent = unseen; b.style.display = unseen && screen !== "diario" ? "block" : "none"; }

/* =====================================================================
   AJUSTES
   ===================================================================== */
function ownerHtml(){ return CASAL.map(function(c){ return "<button data-own='" + c.nome + "' class='" + (cfg.dono === c.nome ? "on" : "") + "'><span class='av " + c.cls + "'>" + c.ini + "</span>" + c.completo + "</button>"; }).join(""); }
function setOwner(n){
  var mudou = cfg.dono !== n;
  cfg.dono = n; saveCfg();
  $("cfWelcome").classList.remove("show");
  if(mudou){ Sync.restart(); toast("Este celular é de " + n + "."); }
  renderAjustes();
}
function renderAjustes(){
  $("ownerPick").innerHTML = ownerHtml();
  $("famList").innerHTML = (cfg.familia || []).map(function(p, i){ return "<span class='pchip on'>" + avatar(p) + esc(p) + " <b data-delfam='" + i + "' style='margin-left:4px;color:var(--danger);display:flex;'>" + I("close", "i-xs") + "</b></span>"; }).join("") + "<button class='pchip add' id='famAdd'>" + I("plus") + "adicionar</button>";
  $("juntosDesde").value = cfg.juntosDesde || "";
  $("swFundo").checked = !!cfg.fundo;
  try{ $("placeSub").textContent = "Agora: " + CFPrev.place().nome + ". Maré, vento e peixes calculados para este ponto."; }catch(e){}
  var n = listRegs().length, sp = listSpots().length;
  fotoIds().then(function(f){ $("storageInfo").textContent = n + " registros, " + sp + " pontos salvos e " + f.length + " fotos neste celular."; });
  Sync.uiAjustes();
  var el = $("syncLog"); if(el) el.innerHTML = Sync.log.map(esc).join("<br>");
}
function wireAjustes(){
  $("ownerPick").addEventListener("click", function(e){ var b = e.target.closest("[data-own]"); if(b) setOwner(b.getAttribute("data-own")); });
  $("welcomeOwner").innerHTML = ownerHtml();
  $("welcomeOwner").addEventListener("click", function(e){ var b = e.target.closest("[data-own]"); if(b) setOwner(b.getAttribute("data-own")); });
  $("famList").addEventListener("click", function(e){
    var d = e.target.closest("[data-delfam]");
    if(d){ cfg.familia.splice(+d.getAttribute("data-delfam"), 1); saveCfg(); renderAjustes(); return; }
    if(e.target.closest("#famAdd")) ask("Nome da pessoa da família:", function(v){ v = (v || "").trim(); if(v && pessoasTodas().indexOf(v) < 0){ cfg.familia.push(v); saveCfg(); renderAjustes(); } }, { input: true, yes: "ADICIONAR" });
  });
  $("juntosDesde").addEventListener("change", function(){ cfg.juntosDesde = this.value; saveCfg(); toast("Data guardada."); });
  $("coupleCode").addEventListener("click", function(){
    ask("Código do casal (o mesmo nos dois celulares). Mude só se outro casal usar o app perto de vocês:", function(v){ v = (v || "").trim().toUpperCase(); if(!v) return; cfg.codigo = v; saveCfg(); Sync.restart(); renderAjustes(); }, { input: true, value: cfg.codigo, yes: "SALVAR" });
  });
  $("btnSyncNow").addEventListener("click", function(){ Sync.agora(); });
  $("btnSyncIp").addEventListener("click", function(){
    if(!APP){ toast("Só no app do celular."); return; }
    var ips = ""; try{ ips = JSON.parse(APP.syncDiag()).ips || ""; }catch(e){}
    ask("Se o celular do outro não aparece pelo Wi-Fi, digite o IP dele (aparece no Diagnóstico do outro celular). O IP deste é: " + (ips || "?"), function(v){ v = (v || "").trim(); if(v){ APP.syncConectarIp(v); toast("Conectando em " + v + "..."); } }, { input: true, placeholder: "192.168.0.10", yes: "CONECTAR" });
  });
  $("btnDiag").addEventListener("click", function(){
    var box = $("diagBox"), d = {};
    try{ d = APP ? JSON.parse(APP.syncDiag()) : { info: "navegador (sem ponte Android)" }; }catch(e){}
    d.esteCelular = cfg.dev; d.grupo = grupoHex(); d.conexoes = Object.keys(Sync.sess).length;
    var dicas = [];
    if(d.bt === false) dicas.push("- Ligue o Bluetooth.");
    if(d.perm === false) dicas.push("- Dê a permissão de Dispositivos por perto / Localização ao app.");
    if(d.local === false) dicas.push("- Ligue a Localização (o Android exige para achar por Bluetooth).");
    if(d.anuncia === false) dicas.push("- Este celular não anuncia por Bluetooth: o outro precisa achar este, ou usem o Wi-Fi.");
    box.textContent = JSON.stringify(d, null, 1) + (dicas.length ? "\n\n" + dicas.join("\n") : "");
    box.style.display = box.style.display === "block" ? "none" : "block";
    if(APP && d.bt === false) APP.ajuste("bt"); else if(APP && d.local === false) APP.ajuste("local"); else if(APP && d.perm === false) APP.ajuste("app");
  });
  $("swFundo").addEventListener("change", function(){
    cfg.fundo = this.checked; saveCfg();
    if(!APP){ toast("Só no app do celular."); return; }
    var r = APP.servicoFundo(cfg.fundo, "");
    if(cfg.fundo && r !== "ok") toast("Este app foi montado sem o serviço de fundo.");
    if(cfg.fundo && APP.bateriaLivre && !APP.bateriaLivre()) ask("Para funcionar com a tela apagada, permita que o app ignore a economia de bateria.", function(){ APP.ajuste("bateria"); }, { yes: "ABRIR AJUSTE" });
  });
  $("btnPlace").addEventListener("click", openPlace);
  $("btnBackup").addEventListener("click", backup);
  $("btnRestore").addEventListener("click", function(){ $("restoreInput").click(); });
  $("restoreInput").addEventListener("change", function(){ var f = this.files && this.files[0]; this.value = ""; if(f) restore(f); });
}

/* local da previsão do tempo */
function openPlace(){
  var itens = [{ g: { nome: "Ubatuba, SP", lat: -23.433, lon: -45.083 }, html: "<div class='place' style='--c:#27a190'><div class='pic'>" + I("home") + "</div><div class='pb'><div class='pt'>Ubatuba, SP</div><div class='pm'><span>Padrão do app</span></div></div></div>" }];
  knownPlaces().sort(function(a,b){ return b.regs.length - a.regs.length; }).slice(0, 25).forEach(function(g){ itens.push({ g: g, html: placeRow(g) }); });
  pickList("Previsão para onde?", itens, function(it){
    if(it.topo === "gps"){
      toast("Procurando sua localização...");
      MapC.locate(false, function(lat, lon){ var nome = nearestPlace(lat, lon) || "Onde estou"; CFPrev.setPlace(lat, lon, nome); go("home"); toast("Previsão para " + nome); });
      return;
    }
    CFPrev.setPlace(it.g.lat, it.g.lon, it.g.nome); go("home"); toast("Previsão para " + it.g.nome);
  }, "<button class='btn' data-pktop='gps' style='margin-bottom:10px;'>" + I("gps") + "USAR ONDE ESTOU AGORA</button>");
}

/* cópia de segurança (registros + fotos) */
function backup(){
  toast("Preparando a cópia...");
  var out = { app: "casal-firmino", versao: 2, criado: new Date().toISOString(), por: cfg.dono || "", regs: Object.keys(regs).map(function(k){ return regs[k]; }), fotos: [], ajustes: { familia: cfg.familia, juntosDesde: cfg.juntosDesde || "" } };
  fotoIds().then(function(ids){ return Promise.all(ids.map(function(id){ return fotoGet(id); })); }).then(function(fs){
    out.fotos = fs.filter(Boolean);
    var json = JSON.stringify(out), nome = "casal-firmino-" + isoDate(new Date()) + ".json";
    if(APP && APP.saveFile){
      var b64 = btoa(unescape(encodeURIComponent(json)));
      var r = APP.saveFile(nome, "application/json", b64);
      if(r.indexOf("ok:") === 0){
        var onde = r.slice(3).split("|")[0];
        ask("Cópia salva em " + onde + ". Quer enviar para o Drive ou WhatsApp também?", function(){ APP.share(r.split("|")[1] || "", nome, "application/json", ""); }, { yes: "ENVIAR", no: "AGORA NÃO" });
      }else toast("Não consegui salvar (" + r + ").");
    }else{
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([json], { type: "application/json" })); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(function(){ a.remove(); }, 500);
      toast("Cópia baixada.");
    }
  });
}
function restore(file){
  var rd = new FileReader();
  rd.onload = function(){
    var d; try{ d = JSON.parse(rd.result); }catch(e){ toast("Arquivo inválido."); return; }
    if(!d || d.app !== "casal-firmino"){ toast("Este arquivo não é uma cópia do Casal Firmino."); return; }
    var novos = (d.regs || []).filter(function(inc){ var cur = regs[inc.id]; return !cur || (inc.alterado || 0) > (cur.alterado || 0); });
    var chain = Promise.resolve();
    (d.fotos || []).forEach(function(f){ chain = chain.then(function(){ return fotoPut(f); }); });
    chain.then(function(){ return dbPutRegs(novos); }).then(function(){
      if(d.ajustes){ (d.ajustes.familia || []).forEach(function(p){ if(cfg.familia.indexOf(p) < 0) cfg.familia.push(p); }); if(!cfg.juntosDesde && d.ajustes.juntosDesde) cfg.juntosDesde = d.ajustes.juntosDesde; saveCfg(); }
      lastChange = Date.now();
      refreshAll(); renderAjustes();
      toast(novos.length + " registro(s) restaurado(s).");
    });
  };
  rd.readAsText(file);
}

/* =====================================================================
   INÍCIO
   ===================================================================== */
var refreshT = null;
function refreshAll(soft){
  clearTimeout(refreshT);
  refreshT = setTimeout(function(){
    if(screen === "diario") renderDiary();
    if(screen === "nos") renderNos();
    if(screen === "ajustes") renderAjustes();
    if(MapC.map) MapC.render();
    if(!soft && viewId && regs[viewId] && !regs[viewId].apagado && sheetStack[sheetStack.length-1] === "sheetView") openView(viewId);
  }, 120);
}
/* traz os pins da versão antiga do app para o diário */
function migrateOldPins(){
  var old = null; try{ old = JSON.parse(localStorage.getItem("casal_firmino_pins") || "null"); }catch(e){}
  if(!old || !old.length || localStorage.getItem("cf_pins_migrados")) return Promise.resolve();
  var list = old.map(function(p){ return { id: "rold" + p.id, tipo: "pesca", titulo: p.local || "Pescaria", data: p.data, hora: p.hora, lat: p.lat, lon: p.lon, local: p.local || "",
    pessoas: ["Stefani","Fernando"], modo: "praia", capturas: p.capturas ? [{ esp: p.capturas, qtd: 1, fotos: [] }] : [], iscas: "", nota: 0, fotos: [], obs: p.observacao || "", cond: null,
    ts: new Date(p.data + "T" + (p.hora || "12:00") + ":00").getTime(), criado: p.criadoEm, alterado: p.criadoEm || 1, dev: cfg.dev, autor: "" }; });
  try{ localStorage.setItem("cf_pins_migrados", "1"); }catch(e){}
  return dbPutRegs(list);
}
function injectHeader(){
  var h = $("header"); if(!h) return;
  var d = document.createElement("div"); d.className = "hdr-actions";
  d.innerHTML = "<div class='sync-pill' id='syncPill'><i></i><span>...</span></div><button class='hdr-btn' id='btnAjustes' aria-label='Ajustes'>" + I("gear") + "</button>";
  h.appendChild(d);
  $("btnAjustes").addEventListener("click", function(){ go(screen === "ajustes" ? "home" : "ajustes"); });
  $("syncPill").addEventListener("click", function(){ go("ajustes"); });
  var hp = $("heroPlace"); if(hp) hp.addEventListener("click", openPlace);
}
function wire(){
  injectHeader();
  var nb = document.querySelectorAll("#cfNav [data-go]");
  for(var i=0;i<nb.length;i++) nb[i].addEventListener("click", function(){ go(this.getAttribute("data-go")); haptic(8); });
  $("navAdd").addEventListener("click", function(){ haptic(15); openForm(null); });
  document.addEventListener("click", function(e){
    var c = e.target.closest("[data-close]"); if(c){ var sh = c.closest(".cfs"); if(sh) closeSheet(sh.id); }
    if(e.target.classList && e.target.classList.contains("cfo")) closeSheet("sheet" + e.target.id.slice(2));
  });
  $("cfPhotoView").addEventListener("click", function(e){
    if(e.target.closest("#pvPrev")){ PV.i = (PV.i - 1 + PV.list.length) % PV.list.length; pvShow(); return; }
    if(e.target.closest("#pvNext")){ PV.i = (PV.i + 1) % PV.list.length; pvShow(); return; }
    if(e.target.closest(".pv-cap")) return;
    this.classList.remove("show");
  });
  /* arrastar para o lado troca a foto */
  var sx = null;
  $("cfPhotoView").addEventListener("touchstart", function(e){ sx = e.touches[0].clientX; }, { passive: true });
  $("cfPhotoView").addEventListener("touchend", function(e){ if(sx === null || PV.list.length < 2) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if(Math.abs(dx) > 50){ PV.i = (PV.i + (dx < 0 ? 1 : -1) + PV.list.length) % PV.list.length; pvShow(); } }, { passive: true });
  $("cfConfirmNo").addEventListener("click", function(){ var n = CF._askNo; closeAsk(); if(n) n(); });
  $("cfConfirmYes").addEventListener("click", function(){ var cb = confirmCb, v = $("cfConfirmInput").value; closeAsk(); if(cb) cb(v); });
  $("diaryChips").addEventListener("click", function(e){ var b = e.target.closest("[data-df]"); if(b){ diaryFiltro = b.getAttribute("data-df"); renderDiary(); } });
  $("diarySearch").addEventListener("input", function(){ diaryBusca = this.value; renderDiary(); });
  /* mapa */
  $("mapChips").addEventListener("click", function(e){ var b = e.target.closest("[data-mf]"); if(!b) return; MapC.f.tipo = b.getAttribute("data-mf"); MapC.render(); MapC.fit(); });
  $("mapMe").addEventListener("click", function(){ MapC.locate(true); });
  $("mapFit").addEventListener("click", function(){ MapC.fit(); });
  $("mapAddHere").addEventListener("click", function(){ if(!MapC.picking) $("mapAddMenu").classList.toggle("on"); });
  $("mapAddMenu").addEventListener("click", function(e){
    var b = e.target.closest("[data-add]"); if(!b) return;
    $("mapAddMenu").classList.remove("on");
    var c = MapC.map ? MapC.map.getCenter() : null;
    if(b.getAttribute("data-add") === "reg") MapC.startPick(c ? c.lat : null, c ? c.lng : null, function(ll){ if(ll) openForm(null, { lat: ll.lat, lon: ll.lng, local: nearestPlace(ll.lat, ll.lng) || "" }); }, "Onde foi? Toque no local");
    else MapC.startPick(c ? c.lat : null, c ? c.lng : null, function(ll){ if(ll) openSpot(null, { lat: ll.lat, lon: ll.lng }); }, "Onde fica o ponto? Toque no local");
  });
  $("mapPickCancel").addEventListener("click", function(){ MapC.endPick(false); });
  $("mapPickOk").addEventListener("click", function(){ MapC.endPick(true); });
  $("mapCount").addEventListener("click", function(){ $("mapPanel").classList.add("on"); renderMapList(); });
  $("mapPanelClose").addEventListener("click", function(){ $("mapPanel").classList.remove("on"); });
  $("mapSearch").addEventListener("input", renderMapList);
  $("mapSort").addEventListener("click", function(e){ var b = e.target.closest("[data-ms]"); if(b){ MapC.sort = b.getAttribute("data-ms"); renderMapList(); } });
  $("mapList").addEventListener("click", function(e){
    var el = e.target.closest("[data-pl]"); if(!el) return;
    var g = (MapC.places || []).filter(function(x){ return x.id === el.getAttribute("data-pl"); })[0]; if(!g) return;
    $("mapPanel").classList.remove("on"); MapC.flyTo(g.lat, g.lon, 16); openPlaceInfo(g);
  });
  $("mapFilterBtn").addEventListener("click", function(){
    var anos = {}, pes = {}, esp = {};
    listRegs().forEach(function(r){ if(r.data) anos[r.data.slice(0,4)] = 1; (r.pessoas || []).forEach(function(p){ pes[p] = 1; }); (r.capturas || []).forEach(function(c){ esp[c.esp] = 1; }); });
    var opts = function(o, sel, vazio){ return "<option value=''>" + vazio + "</option>" + Object.keys(o).sort().map(function(k){ return "<option" + (k === sel ? " selected" : "") + ">" + esc(k) + "</option>"; }).join(""); };
    $("mfPessoa").innerHTML = opts(pes, MapC.f.pessoa, "Todas as pessoas");
    $("mfAno").innerHTML = opts(anos, MapC.f.ano, "Todos os anos");
    $("mfEsp").innerHTML = opts(esp, MapC.f.esp, "Todos os peixes");
    $("mfFav").checked = MapC.f.fav; $("mfSpots").checked = MapC.f.spots; $("mfCluster").checked = MapC.f.cluster;
    openSheet("sheetMapFilter");
  });
  $("mfApply").addEventListener("click", function(){
    MapC.f.pessoa = $("mfPessoa").value; MapC.f.ano = $("mfAno").value; MapC.f.esp = $("mfEsp").value;
    MapC.f.fav = $("mfFav").checked; MapC.f.spots = $("mfSpots").checked; MapC.f.cluster = $("mfCluster").checked;
    closeSheet("sheetMapFilter"); MapC.render(); MapC.fit();
  });
  $("mfClear").addEventListener("click", function(){ MapC.f = { tipo: "todos", pessoa: "", ano: "", esp: "", fav: false, spots: true, cluster: true }; closeSheet("sheetMapFilter"); MapC.render(); MapC.fit(); });
  wireForm(); wireView(); wireAjustes();
  /* app em segundo plano: Bluetooth em modo econômico */
  document.addEventListener("visibilitychange", function(){ try{ if(APP && APP.syncFundo) APP.syncFundo(document.hidden); }catch(e){} if(!document.hidden) Sync.tick(); });
}
function start(){
  try{ lastChange = +(localStorage.getItem("cf_lastChange") || 0); }catch(e){}
  wire();
  dbOpen().then(function(){ return dbAllRegs(); }).then(function(list){
    list.forEach(function(r){ regs[r.id] = r; });
    return migrateOldPins();
  }).then(function(){
    if(!cfg.dono) $("cfWelcome").classList.add("show");
    Sync.start();
    if(cfg.fundo && APP && APP.servicoFundo) try{ APP.servicoFundo(true, ""); }catch(e){}
    Sync.ui();
  });
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
CF._debug = { regs: function(){ return regs; }, cfg: cfg, save: saveLocal, go: go, openForm: openForm, map: MapC };
})();
