/* =====================================================================
   CASAL FIRMINO — diário de pescarias e momentos, mapa, estatísticas
   e sincronização entre os dois celulares (Bluetooth / Wi-Fi, sem internet).
   ===================================================================== */
(function(){
"use strict";
var CF = window.CF = window.CF || {};
var APP = window.CFApp || null; /* ponte Android (não existe no navegador) */

/* ---------------- utilidades ---------------- */
function $(id){ return document.getElementById(id); }
function esc(s){ if(s === null || s === undefined) return ""; return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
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
function haptic(ms){ try{ if(APP && APP.vibrar) APP.vibrar(ms || 12); }catch(e){} }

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
  confirmCb = ok;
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
function avatar(nome){
  var c = CASAL.filter(function(x){ return x.nome === nome; })[0];
  return "<span class='av " + (c ? c.cls : "") + "'>" + esc((nome || "?").charAt(0).toUpperCase()) + "</span>";
}
function grupoHex(){ return hash8("casal-firmino:" + String(cfg.codigo || "").trim().toUpperCase()); }

var TIPOS = {
  pesca:   { nome: "Pescaria",  ic: "&#127907;", cor: "var(--pesca)",   hex: "#43C5B0" },
  familia: { nome: "Família",   ic: "&#128106;", cor: "var(--familia)", hex: "#F08DA8" },
  passeio: { nome: "Passeio",   ic: "&#127958;", cor: "var(--passeio)", hex: "#F2B84B" },
  especial:{ nome: "Especial",  ic: "&#10084;&#65039;", cor: "var(--especial)", hex: "#A98BFF" }
};
var MODOS = [["praia","Praia"],["costao","Costão"],["barco","Barco"],["pier","Píer"],["rio","Rio / canal"],["pesqueiro","Pesqueiro"]];
var MAIS_PEIXES = ["Espada","Carapau","Peixe-galo","Badejo","Cavala","Sororoca","Olho-de-boi","Paru","Baiacu","Prejereba","Tilápia","Tambaqui","Pacu","Traíra","Tucunaré","Lula","Siri","Tatuí"];

/* ---------------- banco de dados (IndexedDB) ---------------- */
var DB = null;
var regs = {};   /* id -> registro (inclui apagados) */
var mem = { fotos: {}, tiles: {} }; /* reserva se o IndexedDB não abrir */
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
      t.oncomplete = function(){ res(out && out.__r !== undefined ? out.__r : out); };
      t.onerror = function(){ rej(t.error); };
      t.onabort = function(){ rej(t.error); };
    }catch(e){ rej(e); }
  });
}
function reqP(r){ return new Promise(function(res){ r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ res(null); }; }); }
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
  if(miniCache[id]) return Promise.resolve(miniCache[id]);
  return fotoGet(id).then(function(f){ if(f && f.mini){ miniCache[id] = f.mini; return f.mini; } return null; });
}
function listRegs(){
  return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return !r.apagado; })
    .sort(function(a,b){ return (b.ts || 0) - (a.ts || 0); });
}
function newRegId(){ return "r" + cfg.dev + Date.now().toString(36) + rnd8().slice(0,4); }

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

/* ---------------- navegação ---------------- */
var screen = "home";
function go(name){
  if(name === screen && name !== "mapa") { var s0 = $("screen-" + name); if(s0) s0.scrollTop = 0; return; }
  screen = name;
  var ss = document.querySelectorAll(".screen");
  for(var i=0;i<ss.length;i++) ss[i].classList.toggle("active", ss[i].id === "screen-" + name);
  var bs = document.querySelectorAll("#cfNav [data-go]");
  for(var j=0;j<bs.length;j++) bs[j].classList.toggle("on", bs[j].getAttribute("data-go") === name);
  var sc = $("screen-" + name); if(sc) sc.scrollTop = 0;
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
  if(sheetStack.indexOf(id) < 0) sheetStack.push(id);
}
function closeSheet(id){
  id = id || sheetStack[sheetStack.length-1];
  if(!id) return;
  var s = $(id), o = $("fo" + id.replace("sheet", ""));
  if(s) s.classList.remove("show"); if(o) o.classList.remove("show");
  sheetStack = sheetStack.filter(function(x){ return x !== id; });
  if(id === "sheetView") ViewMap.destroy();
}
/* botão voltar do Android */
window.__cfBack = function(){
  if($("cfPhotoView").classList.contains("show")){ $("cfPhotoView").classList.remove("show"); return true; }
  if($("cfConfirm").classList.contains("show")){ closeAsk(); return true; }
  if(MapC.picking){ MapC.endPick(false); return true; }
  if(sheetStack.length){ closeSheet(); return true; }
  if(screen !== "home"){ go("home"); return true; }
  return false;
};

/* =====================================================================
   MAPA
   ===================================================================== */
/* camada do OpenStreetMap que guarda no celular os pedaços já vistos (servem sem internet) */
var tileCount = -1;
function tileGet(key){
  if(!DB) return Promise.resolve(mem.tiles[key] || null);
  return new Promise(function(res){ try{ var r = DB.transaction("tiles").objectStore("tiles").get(key); r.onsuccess = function(){ res(r.result || null); }; r.onerror = function(){ res(null); }; }catch(e){ res(null); } });
}
function tilePut(key, blob){
  if(!DB){ return; }
  try{
    DB.transaction("tiles", "readwrite").objectStore("tiles").put({ b: blob, t: Date.now() }, key);
    if(tileCount < 0){ var r = DB.transaction("tiles").objectStore("tiles").count(); r.onsuccess = function(){ tileCount = r.result; }; }
    else if(++tileCount > 6000) tilePrune();
  }catch(e){}
}
function tilePrune(){
  tileCount = -1;
  try{
    var st = DB.transaction("tiles", "readwrite").objectStore("tiles"), n = 0;
    var c = st.openCursor();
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
        }).catch(function(){
          if(c && c.b) finish(URL.createObjectURL(c.b)); else finish(url);
        });
      });
      return img;
    }
  });
  return new Layer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" });
}
function markerIcon(tipo, big){
  var t = TIPOS[tipo] || TIPOS.pesca, s = big ? 40 : 34;
  return L.divIcon({ className: "", html: "<div class='mk' style='background:" + t.hex + ";width:" + s + "px;height:" + s + "px;'><span>" + t.ic + "</span></div>", iconSize: [s, s], iconAnchor: [s/2*0.3, s] });
}
function meIcon(){ return L.divIcon({ className: "", html: "<div style='width:16px;height:16px;border-radius:50%;background:#3aa0ff;border:2.5px solid #fff;box-shadow:0 0 10px rgba(58,160,255,.9);'></div>", iconSize: [16,16], iconAnchor: [8,8] }); }

var MapC = {
  map: null, layer: null, me: null, filtro: "todos", picking: false, pickCb: null, pickMarker: null, fitted: false,
  init: function(){
    if(this.map) return true;
    if(typeof L === "undefined") return false;
    var el = $("cfMap"); if(!el || !el.offsetWidth) return false;
    var pl = window.CFPrev ? CFPrev.place() : { lat: -23.433, lon: -45.083 };
    this.map = L.map("cfMap", { zoomControl: false, attributionControl: true }).setView([pl.lat, pl.lon], 12);
    makeCachedLayer().addTo(this.map);
    this.layer = L.layerGroup().addTo(this.map);
    var self = this;
    this.map.on("click", function(e){ if(self.picking) self.setPick(e.latlng.lat, e.latlng.lng); });
    return true;
  },
  show: function(){
    var self = this, tries = 0;
    (function t(){
      if(!self.init()){ if(++tries < 30) setTimeout(t, 150); else toast("O mapa precisa de internet na primeira vez."); return; }
      setTimeout(function(){ try{ self.map.invalidateSize(); }catch(e){} self.render(); if(!self.fitted){ self.fit(); self.fitted = true; } }, 60);
    })();
  },
  render: function(){
    if(!this.map) return;
    var self = this; this.layer.clearLayers();
    var list = listRegs().filter(function(r){ return r.lat !== null && r.lat !== undefined && (self.filtro === "todos" || r.tipo === self.filtro); });
    list.forEach(function(r){
      var m = L.marker([r.lat, r.lon], { icon: markerIcon(r.tipo) }).addTo(self.layer);
      m.bindPopup(function(){ return popupHtml(r); }, { maxWidth: 240, minWidth: 190 });
      m.on("popupopen", function(){
        var b = document.querySelector("[data-open='" + r.id + "']");
        if(b) b.addEventListener("click", function(){ openView(r.id); });
        if(r.fotos && r.fotos.length) fotoMini(r.fotos[0]).then(function(src){ var d = document.querySelector("[data-pimg='" + r.id + "']"); if(d && src){ d.style.backgroundImage = "url(" + src + ")"; d.style.display = "block"; } });
      });
    });
    $("mapCount").textContent = list.length ? list.length + (list.length === 1 ? " lugar marcado" : " lugares marcados") : "Nenhum lugar marcado ainda";
    this.list = list;
  },
  fit: function(){
    if(!this.map) return;
    var l = this.list || [];
    if(l.length === 1) this.map.setView([l[0].lat, l[0].lon], 14);
    else if(l.length > 1) this.map.fitBounds(L.latLngBounds(l.map(function(r){ return [r.lat, r.lon]; })).pad(0.2));
  },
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
  /* escolher um ponto no mapa (para o formulário) */
  startPick: function(lat, lon, cb){
    this.pickCb = cb; this.picking = true;
    go("mapa");
    var self = this;
    setTimeout(function(){
      if(!self.map) return;
      var c = (lat !== null && lat !== undefined) ? [lat, lon] : self.map.getCenter();
      if(lat !== null && lat !== undefined) self.map.setView(c, 15);
      self.setPick(c.lat !== undefined ? c.lat : c[0], c.lng !== undefined ? c.lng : c[1]);
    }, 300);
    $("mapPickBar").classList.add("on");
  },
  setPick: function(lat, lon){
    if(!this.map) return;
    if(this.pickMarker) this.pickMarker.setLatLng([lat, lon]);
    else{
      this.pickMarker = L.marker([lat, lon], { draggable: true, icon: L.divIcon({ className: "", html: "<div class='mk-pick'></div>", iconSize: [26,26], iconAnchor: [4,26] }), zIndexOffset: 1000 }).addTo(this.map);
    }
  },
  endPick: function(ok){
    var cb = this.pickCb, ll = this.pickMarker ? this.pickMarker.getLatLng() : null;
    this.picking = false; this.pickCb = null;
    $("mapPickBar").classList.remove("on");
    if(this.pickMarker && this.map){ this.map.removeLayer(this.pickMarker); }
    this.pickMarker = null;
    if(cb) cb(ok && ll ? ll : null);
  }
};
function popupHtml(r){
  var t = TIPOS[r.tipo] || TIPOS.pesca, peixes = totalPeixes(r);
  return "<div data-pimg='" + r.id + "' class='pop-img' style='display:none;'></div>" +
    "<div class='pop-t'>" + t.ic + " " + esc(r.titulo || t.nome) + "</div>" +
    "<div class='pop-m'>" + brDate(r.data) + (r.local ? " · " + esc(r.local) : "") + "</div>" +
    (peixes ? "<div class='pop-m' style='color:#8ff0df;'>&#128031; " + peixes + " peixe" + (peixes > 1 ? "s" : "") + "</div>" : "") +
    "<button class='pop-btn' data-open='" + r.id + "'>VER REGISTRO</button>";
}
/* mapinha do detalhe */
var ViewMap = {
  m: null,
  show: function(el, r){
    this.destroy();
    if(typeof L === "undefined" || r.lat === null || r.lat === undefined) return;
    try{
      this.m = L.map(el, { zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false }).setView([r.lat, r.lon], 14);
      makeCachedLayer().addTo(this.m);
      L.marker([r.lat, r.lon], { icon: markerIcon(r.tipo) }).addTo(this.m);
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
function chipsHtml(sel, attr){
  var out = "<button class='chip " + (sel === "todos" ? "on" : "") + "' " + attr + "='todos'>Tudo</button>";
  Object.keys(TIPOS).forEach(function(k){ out += "<button class='chip " + (sel === k ? "on" : "") + "' " + attr + "='" + k + "'><span class='dotc' style='background:" + TIPOS[k].hex + "'></span>" + TIPOS[k].nome + "</button>"; });
  return out;
}
function searchText(r){
  var s = [r.titulo, r.local, r.obs, r.iscas, (r.pessoas || []).join(" "), TIPOS[r.tipo] ? TIPOS[r.tipo].nome : ""];
  (r.capturas || []).forEach(function(c){ s.push(c.esp, c.quem); });
  return s.join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}
function recCard(r){
  var t = TIPOS[r.tipo] || TIPOS.pesca, peixes = totalPeixes(r), tags = "";
  if(peixes){
    var esp = {}; (r.capturas || []).forEach(function(c){ esp[c.esp] = (esp[c.esp] || 0) + (+c.qtd || 0); });
    Object.keys(esp).slice(0, 3).forEach(function(k){ tags += "<span class='tag c'>" + esp[k] + " " + esc(k) + "</span>"; });
  }
  var outros = (r.pessoas || []).filter(function(p){ return p !== "Stefani" && p !== "Fernando"; });
  if(outros.length) tags += "<span class='tag p'>&#128106; " + esc(outros.slice(0,2).join(", ")) + (outros.length > 2 ? " +" + (outros.length-2) : "") + "</span>";
  if(r.nota) tags += "<span class='tag s'>" + "&#9733;".repeat(r.nota) + "</span>";
  var who = (r.pessoas || []).filter(function(p){ return p === "Stefani" || p === "Fernando"; }).map(avatar).join("");
  return "<div class='rec' style='--c:" + t.hex + "' data-rec='" + r.id + "'>" +
    "<div class='thumb' data-th='" + (r.fotos && r.fotos[0] ? r.fotos[0] : "") + "'>" + (r.fotos && r.fotos.length ? "" : t.ic) + "</div>" +
    "<div class='rb'><div class='rt' style='padding-right:" + (who ? 46 : 0) + "px'>" + esc(r.titulo || t.nome) + "</div>" +
    "<div class='rm'>" + t.nome + " · " + brDate(r.data) + (r.hora ? " " + r.hora : "") + (r.local ? " · " + esc(r.local) : "") + "</div>" +
    (tags ? "<div class='rc'>" + tags + "</div>" : "") + "</div>" +
    (who ? "<div class='who'>" + who + "</div>" : "") + "</div>";
}
function fillThumbs(root){
  var th = root.querySelectorAll("[data-th]");
  for(var i=0;i<th.length;i++){
    (function(el){ var id = el.getAttribute("data-th"); if(!id) return; fotoMini(id).then(function(src){ if(src) el.style.backgroundImage = "url(" + src + ")"; else el.innerHTML = "&#128247;"; }); })(th[i]);
  }
  var rc = root.querySelectorAll("[data-rec]");
  for(var j=0;j<rc.length;j++) rc[j].addEventListener("click", function(){ openView(this.getAttribute("data-rec")); });
}
function renderDiary(){
  $("diaryChips").innerHTML = chipsHtml(diaryFiltro, "data-df");
  var q = diaryBusca.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  var list = listRegs().filter(function(r){ return (diaryFiltro === "todos" || r.tipo === diaryFiltro) && (!q || searchText(r).indexOf(q) >= 0); });
  /* "neste dia": o que vocês viveram nesta data em anos anteriores */
  var hoje = new Date(), md = "-" + p2(hoje.getMonth()+1) + "-" + p2(hoje.getDate());
  var mems = listRegs().filter(function(r){ return r.data && r.data.slice(4) === md && r.data.slice(0,4) !== String(hoje.getFullYear()); });
  $("diaryMemory").innerHTML = (!q && mems.length) ? "<div class='tl-month'>&#10024; Neste dia, em outros anos</div>" + mems.map(function(r){ var h = recCard(r); return h.replace("class='rec'", "class='rec memory'"); }).join("") : "";
  if(!list.length){
    $("diaryList").innerHTML = "<div class='empty-big'><div class='e1'>" + (q ? "&#128269;" : "&#127907;") + "</div><b>" + (q ? "Nada encontrado" : "O diário está vazio") + "</b>" + (q ? "Tente outra palavra." : "Toque no + lá embaixo para registrar a primeira pescaria ou um momento em família.") + "</div>";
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
   FORMULÁRIO (novo / editar)
   ===================================================================== */
var F = null; /* registro em edição */
function speciesNames(){
  var out = [];
  try{ CFPrev.species().forEach(function(s){ out.push(s.nome); }); }catch(e){}
  MAIS_PEIXES.forEach(function(n){ if(out.indexOf(n) < 0) out.push(n); });
  return out;
}
function pessoasTodas(){ return ["Stefani", "Fernando"].concat(cfg.familia || []); }
function openForm(r, preset){
  var novo = !r;
  if(novo){
    var now = new Date();
    r = { id: newRegId(), tipo: "pesca", titulo: "", data: isoDate(now), hora: hm(now), lat: null, lon: null, local: "",
      pessoas: ["Stefani", "Fernando"], modo: "praia", capturas: [], iscas: "", nota: 0, fotos: [], obs: "", cond: null,
      criado: Date.now(), autor: cfg.dono || "" };
    if(preset) for(var k in preset) r[k] = preset[k];
  }
  F = JSON.parse(JSON.stringify(r));
  F._novo = novo;
  $("formTitle").textContent = novo ? "Novo registro" : "Editar registro";
  $("fTitulo").value = F.titulo || "";
  $("fData").value = F.data || "";
  $("fHora").value = F.hora || "";
  $("fLocal").value = F.local || "";
  $("fIscas").value = F.iscas || "";
  $("fObs").value = F.obs || "";
  renderForm();
  openSheet("sheetForm");
  $("sheetForm").querySelector(".sheet-body").scrollTop = 0;
  if(novo && F.lat === null && !preset) gpsToForm(true);
}
function gpsToForm(quiet){
  if(!navigator.geolocation){ if(!quiet) toast("Localização indisponível."); return; }
  if(!quiet) $("fCoords").textContent = "Procurando sua localização...";
  navigator.geolocation.getCurrentPosition(function(p){
    if(!F) return;
    F.lat = p.coords.latitude; F.lon = p.coords.longitude;
    if(!$("fLocal").value) { var near = nearestPlace(F.lat, F.lon); if(near) $("fLocal").value = near; }
    renderLoc();
  }, function(err){ if(!quiet) toast(err && err.code === 1 ? "Permita a localização para o app." : "Não achei o GPS. Escolha no mapa."); renderLoc(); },
  { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
}
/* reaproveita o nome de um lugar já registrado a menos de 300 m */
function distM(a, b, c, d){ var R = 6371000, x = (d-b)*Math.PI/180*Math.cos((a+c)/2*Math.PI/180), y = (c-a)*Math.PI/180; return Math.sqrt(x*x + y*y) * R; }
function nearestPlace(lat, lon){
  var best = null, bd = 300;
  listRegs().forEach(function(r){ if(r.lat === null || r.lat === undefined || !r.local) return; var d = distM(lat, lon, r.lat, r.lon); if(d < bd){ bd = d; best = r.local; } });
  return best;
}
function renderLoc(){
  $("fCoords").textContent = (F.lat !== null && F.lat !== undefined) ? "Ponto no mapa: " + F.lat.toFixed(5) + ", " + F.lon.toFixed(5) : "Sem ponto no mapa";
}
function renderForm(){
  $("fTipo").innerHTML = Object.keys(TIPOS).map(function(k){ var t = TIPOS[k]; return "<button style='--c:" + t.hex + "' class='" + (F.tipo === k ? "on" : "") + "' data-tipo='" + k + "'><b>" + t.ic + "</b>" + t.nome + "</button>"; }).join("");
  $("fTitulo").placeholder = F.tipo === "pesca" ? "Ex: Pescaria no costão da Vermelha" : F.tipo === "familia" ? "Ex: Almoço de domingo na casa da vó" : F.tipo === "passeio" ? "Ex: Trilha até a cachoeira" : "Ex: Nosso aniversário de casamento";
  $("fPessoas").innerHTML = pessoasTodas().map(function(p){ return "<button class='pchip " + (F.pessoas.indexOf(p) >= 0 ? "on" : "") + "' data-pes='" + esc(p) + "'>" + avatar(p) + esc(p) + "</button>"; }).join("") + "<button class='pchip add' id='fAddPes'>+ pessoa</button>";
  $("fPescaBox").style.display = F.tipo === "pesca" ? "block" : "none";
  $("fModo").innerHTML = MODOS.map(function(m){ return "<button class='pchip " + (F.modo === m[0] ? "on" : "") + "' data-modo='" + m[0] + "'>" + m[1] + "</button>"; }).join("");
  $("fCapturas").innerHTML = (F.capturas || []).map(function(c, i){
    var det = []; if(c.peso) det.push(fmtNum(c.peso, 2) + " kg"); if(c.tam) det.push(fmtNum(c.tam) + " cm"); if(c.quem) det.push(c.quem); if(c.solto) det.push("devolvido");
    return "<div class='catch'><div style='font-size:22px;'>&#128031;</div><div class='ci'><b>" + c.qtd + "× " + esc(c.esp) + "</b><small>" + esc(det.join(" · ")) + "</small></div><button data-delc='" + i + "'>&times;</button></div>";
  }).join("");
  $("fNota").innerHTML = [1,2,3,4,5].map(function(n){ return "<button data-nota='" + n + "' class='" + (F.nota >= n ? "on" : "") + "'>&#9733;</button>"; }).join("");
  renderFotos(); renderLoc(); renderCond();
}
function renderCond(){
  var ms = new Date(($("fData").value || isoDate(new Date())) + "T" + ($("fHora").value || "12:00") + ":00").getTime();
  var c = null; try{ c = CFPrev.conditions(ms); }catch(e){}
  if(c && c.temp !== undefined) F.cond = c; else if(F._novo || !F.cond) F.cond = c;
  var x = F.cond || {};
  var cell = function(l, v){ return "<div><small>" + l + "</small><b>" + v + "</b></div>"; };
  $("fCond").innerHTML = cell("Maré", x.mare || "--") + cell("Ondas", x.onda !== undefined && x.onda !== null ? fmtNum(x.onda, 1) + " m" : "--") + cell("Vento", x.vento !== undefined && x.vento !== null ? fmtNum(x.vento) + " km/h" : "--") +
    cell("Água", x.agua !== undefined && x.agua !== null ? fmtNum(x.agua, 1) + "°" : "--") + cell("Ar", x.temp !== undefined && x.temp !== null ? fmtNum(x.temp) + "°" : "--") + cell("Lua", x.lua ? x.lua.replace("Lua ", "") : "--");
  $("fCondNote").textContent = (x.temp !== undefined) ? "Preenchido sozinho com a previsão de " + (window.CFPrev ? CFPrev.place().nome : "") + " para essa data e hora." : "Sem previsão baixada para essa data — só a lua foi calculada.";
}
function renderFotos(){
  var html = (F.fotos || []).map(function(id, i){ return "<div class='ph' data-fid='" + id + "'><button data-delf='" + i + "'>&times;</button></div>"; }).join("");
  html += "<div class='ph add' id='fAddFoto'><span>+</span></div>";
  $("fFotos").innerHTML = html;
  var ps = $("fFotos").querySelectorAll("[data-fid]");
  for(var i=0;i<ps.length;i++) (function(el){ fotoMini(el.getAttribute("data-fid")).then(function(s){ if(s) el.style.backgroundImage = "url(" + s + ")"; }); })(ps[i]);
}
function wireForm(){
  var sf = $("sheetForm");
  sf.addEventListener("click", function(e){
    var b = e.target.closest("button, .ph.add"); if(!b || !F) return;
    if(b.hasAttribute("data-tipo")){ F.tipo = b.getAttribute("data-tipo"); renderForm(); haptic(); }
    else if(b.hasAttribute("data-pes")){ var p = b.getAttribute("data-pes"), i = F.pessoas.indexOf(p); if(i >= 0) F.pessoas.splice(i, 1); else F.pessoas.push(p); renderForm(); }
    else if(b.id === "fAddPes"){ ask("Nome da pessoa (ex: Vó Maria, Pedrinho):", function(v){ v = (v || "").trim(); if(!v) return; if(pessoasTodas().indexOf(v) < 0){ cfg.familia.push(v); saveCfg(); } if(F.pessoas.indexOf(v) < 0) F.pessoas.push(v); renderForm(); }, { input: true, yes: "ADICIONAR" }); }
    else if(b.hasAttribute("data-modo")){ F.modo = b.getAttribute("data-modo"); renderForm(); }
    else if(b.hasAttribute("data-delc")){ F.capturas.splice(+b.getAttribute("data-delc"), 1); renderForm(); }
    else if(b.hasAttribute("data-nota")){ var n = +b.getAttribute("data-nota"); F.nota = F.nota === n ? 0 : n; renderForm(); haptic(); }
    else if(b.hasAttribute("data-delf")){ F.fotos.splice(+b.getAttribute("data-delf"), 1); renderFotos(); }
    else if(b.id === "fAddFoto"){ $("fFotoInput").click(); }
  });
  $("fData").addEventListener("change", function(){ if(F) renderCond(); });
  $("fHora").addEventListener("change", function(){ if(F) renderCond(); });
  $("fLocGps").addEventListener("click", function(){ gpsToForm(false); });
  $("fLocNone").addEventListener("click", function(){ F.lat = null; F.lon = null; renderLoc(); });
  $("fLocMap").addEventListener("click", function(){
    closeSheet("sheetForm");
    MapC.startPick(F.lat, F.lon, function(ll){
      if(ll){ F.lat = ll.lat; F.lon = ll.lng; if(!$("fLocal").value){ var n = nearestPlace(F.lat, F.lon); if(n) $("fLocal").value = n; } }
      renderLoc(); openSheet("sheetForm");
    });
  });
  $("fFotoInput").addEventListener("change", function(){
    var files = Array.prototype.slice.call(this.files || []); this.value = "";
    if(!files.length) return;
    toast("Preparando " + files.length + " foto" + (files.length > 1 ? "s" : "") + "...");
    var chain = Promise.resolve();
    files.forEach(function(f){
      chain = chain.then(function(){ return resizeImage(f, 1280, 0.72); }).then(function(img){
        var id = "f" + cfg.dev + Date.now().toString(36) + rnd8().slice(0,4);
        miniCache[id] = img.mini;
        return fotoPut({ id: id, data: img.data, mini: img.mini }).then(function(){ if(F){ F.fotos.push(id); renderFotos(); } });
      }).catch(function(){ toast("Não consegui abrir uma das fotos."); });
    });
  });
  $("fAddCatch").addEventListener("click", function(){
    var opts = speciesNames().map(function(n){ return "<option>" + esc(n) + "</option>"; }).join("") + "<option value='__outra'>Outra...</option>";
    $("cEsp").innerHTML = opts;
    $("cQuem").innerHTML = "<option value=''>—</option>" + F.pessoas.map(function(p){ return "<option" + (p === cfg.dono ? " selected" : "") + ">" + esc(p) + "</option>"; }).join("");
    $("cQtd").value = 1; $("cPeso").value = ""; $("cTam").value = ""; $("cOutra").value = ""; $("cSolto").checked = false; $("cOutraBox").style.display = "none";
    openSheet("sheetCatch");
  });
  $("cEsp").addEventListener("change", function(){ $("cOutraBox").style.display = this.value === "__outra" ? "block" : "none"; });
  $("cSave").addEventListener("click", function(){
    var esp = $("cEsp").value === "__outra" ? $("cOutra").value.trim() : $("cEsp").value;
    if(!esp){ toast("Diga qual peixe."); return; }
    F.capturas.push({ esp: esp, qtd: Math.max(1, Math.round(num($("cQtd").value) || 1)), peso: num($("cPeso").value), tam: num($("cTam").value), quem: $("cQuem").value, solto: $("cSolto").checked });
    closeSheet("sheetCatch"); renderForm(); haptic(20);
  });
  $("fSave").addEventListener("click", function(){
    if(!F) return;
    F.titulo = $("fTitulo").value.trim();
    F.data = $("fData").value || isoDate(new Date());
    F.hora = $("fHora").value || "";
    F.local = $("fLocal").value.trim();
    F.iscas = $("fIscas").value.trim();
    F.obs = $("fObs").value.trim();
    if(!F.titulo){
      var t = TIPOS[F.tipo];
      F.titulo = F.tipo === "pesca" ? "Pescaria" + (F.local ? " em " + F.local : "") : t.nome + (F.local ? " · " + F.local : "");
    }
    F.ts = new Date(F.data + "T" + (F.hora || "12:00") + ":00").getTime();
    if(F.tipo !== "pesca"){ F.capturas = F.capturas || []; }
    var novo = F._novo; delete F._novo;
    var r = F; F = null;
    saveLocal(r).then(function(){
      closeSheet("sheetForm");
      toast(novo ? "Registrado! " + (Sync.pertoNome() ? "Enviando para " + Sync.pertoNome() + "..." : "") : "Alterações salvas.");
      haptic(30);
      if(sheetStack.indexOf("sheetView") >= 0) openView(r.id);
    });
  });
}

/* =====================================================================
   VER REGISTRO
   ===================================================================== */
var viewId = null;
function openView(id){
  var r = regs[id]; if(!r || r.apagado) return;
  viewId = id;
  var t = TIPOS[r.tipo] || TIPOS.pesca;
  var hero = $("vHero");
  hero.style.setProperty("--c", t.hex);
  hero.style.backgroundImage = "";
  hero.classList.toggle("noimg", !(r.fotos && r.fotos.length));
  if(r.fotos && r.fotos.length) fotoGet(r.fotos[0]).then(function(f){ if(f && viewId === id) hero.style.backgroundImage = "url(" + (f.data || f.mini) + ")"; });
  $("vTitle").innerHTML = t.ic + " " + esc(r.titulo || t.nome);
  $("vMeta").textContent = longDate(r.data) + (r.hora ? " · " + r.hora : "") + (r.local ? " · " + r.local : "");
  var h = "";
  if(r.fotos && r.fotos.length > 1) h += "<div class='gal'>" + r.fotos.map(function(f){ return "<div data-gal='" + f + "'></div>"; }).join("") + "</div>";
  if(r.pessoas && r.pessoas.length) h += "<div class='sec-t'>Quem estava</div><div class='pchips'>" + r.pessoas.map(function(p){ return "<span class='pchip on'>" + avatar(p) + esc(p) + "</span>"; }).join("") + "</div>";
  if(r.tipo === "pesca"){
    var modo = MODOS.filter(function(m){ return m[0] === r.modo; })[0];
    h += "<div class='sec-t'>Pescaria" + (modo ? " · " + modo[1] : "") + "</div>";
    if(r.capturas && r.capturas.length){
      h += r.capturas.map(function(c){ var det = []; if(c.peso) det.push(fmtNum(c.peso, 2) + " kg"); if(c.tam) det.push(fmtNum(c.tam) + " cm"); if(c.quem) det.push("pego por " + c.quem); if(c.solto) det.push("devolvido ao mar");
        return "<div class='catch'><div style='font-size:22px;'>&#128031;</div><div class='ci'><b>" + c.qtd + "× " + esc(c.esp) + "</b><small>" + esc(det.join(" · ")) + "</small></div></div>"; }).join("");
    }else h += "<div class='note' style='font-style:normal;'>Nenhum peixe dessa vez — faz parte!</div>";
    if(r.iscas) h += "<div class='note' style='font-style:normal;font-size:12px;'>Iscas: " + esc(r.iscas) + "</div>";
    var x = r.cond || {};
    if(x.temp !== undefined || x.lua){
      var cell = function(l, v){ return "<div><small>" + l + "</small><b>" + v + "</b></div>"; };
      h += "<div class='sec-t'>Como estava o mar</div><div class='cond'>" + cell("Maré", x.mare || "--") + cell("Ondas", x.onda !== undefined && x.onda !== null ? fmtNum(x.onda, 1) + " m" : "--") + cell("Vento", x.vento !== undefined && x.vento !== null ? fmtNum(x.vento) + " km/h " + (x.ventoDir ? x.ventoDir.split(" ")[0] : "") : "--") +
        cell("Água", x.agua !== undefined && x.agua !== null ? fmtNum(x.agua, 1) + "°" : "--") + cell("Ar", x.temp !== undefined && x.temp !== null ? fmtNum(x.temp) + "°" : "--") + cell("Lua", x.lua ? x.lua.replace("Lua ", "") + (x.luaIlum !== undefined ? " " + x.luaIlum + "%" : "") : "--") + "</div>";
    }
  }
  if(r.nota) h += "<div class='sec-t'>Como foi</div><div style='color:#ffc94d;font-size:22px;'>" + "&#9733;".repeat(r.nota) + "<span style='color:#3b5560'>" + "&#9733;".repeat(5 - r.nota) + "</span></div>";
  if(r.obs) h += "<div class='sec-t'>Anotações</div><div class='v-obs'>" + esc(r.obs) + "</div>";
  if(r.lat !== null && r.lat !== undefined) h += "<div class='sec-t'>Onde</div><div class='minimap' id='vMap'></div>";
  h += "<div class='v-actions'><button data-va='edit'><b>&#9998;</b>Editar</button><button data-va='share'><b>&#8599;</b>Enviar</button><button data-va='nav'" + (r.lat === null || r.lat === undefined ? " disabled style='opacity:.4'" : "") + "><b>&#129517;</b>Ir até lá</button><button data-va='del' class='del'><b>&#128465;</b>Apagar</button></div>";
  h += "<div class='v-by'>Registrado por " + esc(r.autor || r.porQuem || "—") + (r.porQuem && r.porQuem !== r.autor ? " · editado por " + esc(r.porQuem) : "") + "</div>";
  var vb = $("vBody"); vb.innerHTML = h; vb.scrollTop = 0;
  var gs = vb.querySelectorAll("[data-gal]");
  for(var i=0;i<gs.length;i++) (function(el){ var fid = el.getAttribute("data-gal"); fotoMini(fid).then(function(s){ if(s) el.style.backgroundImage = "url(" + s + ")"; }); el.addEventListener("click", function(){ showPhoto(fid); }); })(gs[i]);
  openSheet("sheetView");
  if($("vMap")) setTimeout(function(){ ViewMap.show($("vMap"), r); }, 280);
}
CF.openView = openView;
function showPhoto(id){ fotoGet(id).then(function(f){ if(!f) return; $("cfPhotoImg").src = f.data || f.mini; $("cfPhotoView").classList.add("show"); }); }
function shareText(r){
  var t = TIPOS[r.tipo] || TIPOS.pesca, s = t.ic.replace(/&#(\d+);/g, function(a, n){ return String.fromCodePoint(+n); }) + " " + (r.titulo || t.nome) + "\n" + longDate(r.data) + (r.hora ? " às " + r.hora : "") + (r.local ? "\n📍 " + r.local : "");
  if(r.capturas && r.capturas.length) s += "\n🐟 " + r.capturas.map(function(c){ return c.qtd + " " + c.esp + (c.peso ? " (" + fmtNum(c.peso, 2) + " kg)" : ""); }).join(", ");
  if(r.pessoas && r.pessoas.length) s += "\n👨‍👩‍👧 " + r.pessoas.join(", ");
  if(r.obs) s += "\n\n" + r.obs;
  if(r.lat !== null && r.lat !== undefined) s += "\n\nhttps://www.openstreetmap.org/?mlat=" + r.lat.toFixed(5) + "&mlon=" + r.lon.toFixed(5) + "#map=16/" + r.lat.toFixed(5) + "/" + r.lon.toFixed(5);
  return s + "\n\n— Casal Firmino";
}
function wireView(){
  $("vBody").addEventListener("click", function(e){
    var b = e.target.closest("[data-va]"); if(!b) return;
    var r = regs[viewId]; if(!r) return;
    var a = b.getAttribute("data-va");
    if(a === "edit"){ closeSheet("sheetView"); openForm(r); }
    else if(a === "share"){ var txt = shareText(r); if(APP && APP.shareText) APP.shareText(txt); else if(navigator.share) navigator.share({ text: txt }).catch(function(){}); else { try{ navigator.clipboard.writeText(txt); toast("Texto copiado."); }catch(err){} } }
    else if(a === "nav"){ if(r.lat === null || r.lat === undefined) return; if(APP && APP.abrirMapa) APP.abrirMapa(r.lat, r.lon, r.local || r.titulo || "Local"); else window.open("https://www.openstreetmap.org/?mlat=" + r.lat + "&mlon=" + r.lon + "#map=16/" + r.lat + "/" + r.lon); }
    else if(a === "del"){ ask("Apagar \"" + (r.titulo || "este registro") + "\"? Ele também some do celular do outro.", function(){ var tomb = { id: r.id, apagado: true, tipo: r.tipo, ts: r.ts, data: r.data }; saveLocal(tomb).then(function(){ closeSheet("sheetView"); toast("Registro apagado."); }); }, { yes: "APAGAR" }); }
  });
  $("vHero").addEventListener("click", function(){ var r = regs[viewId]; if(r && r.fotos && r.fotos[0]) showPhoto(r.fotos[0]); });
}

/* =====================================================================
   NÓS (estatísticas do casal)
   ===================================================================== */
function renderNos(){
  var list = listRegs(), pescas = list.filter(function(r){ return r.tipo === "pesca"; });
  var h = "";
  /* contador de dias juntos */
  if(cfg.juntosDesde){
    var d0 = new Date(cfg.juntosDesde + "T00:00:00"), dias = Math.floor((Date.now() - d0.getTime()) / 86400000);
    var anos = Math.floor(dias / 365.25);
    h += "<div class='cf-card love'><div class='ln'>&#10084;&#65039; Juntos há</div><div class='lc'>" + dias.toLocaleString("pt-BR") + " dias</div><div class='ls'>" + (anos ? anos + (anos > 1 ? " anos" : " ano") + " de história · " : "") + "desde " + brDate(cfg.juntosDesde) + "</div></div>";
  }else{
    h += "<div class='cf-card love' id='nosSetDate' style='cursor:pointer;'><div class='ln'>&#10084;&#65039; Contador do casal</div><div class='ls' style='margin-top:6px;'>Toque aqui para colocar a data em que vocês ficaram juntos.</div></div>";
  }
  var totalPx = 0, porPessoa = { Stefani: 0, Fernando: 0 }, esp = {}, maiorPeso = null, maiorTam = null, soltos = 0;
  pescas.forEach(function(r){
    (r.capturas || []).forEach(function(c){
      var q = +c.qtd || 0; totalPx += q;
      if(porPessoa[c.quem] !== undefined) porPessoa[c.quem] += q;
      esp[c.esp] = (esp[c.esp] || 0) + q;
      if(c.solto) soltos += q;
      if(c.peso && (!maiorPeso || c.peso > maiorPeso.c.peso)) maiorPeso = { c: c, r: r };
      if(c.tam && (!maiorTam || c.tam > maiorTam.c.tam)) maiorTam = { c: c, r: r };
    });
  });
  var fam = list.filter(function(r){ return r.tipo !== "pesca"; }).length;
  var lugares = {}; list.forEach(function(r){ if(r.local) lugares[r.local.toLowerCase()] = 1; });
  h += "<div class='cf-card'><h3>Resumo</h3><div class='kpis'>" +
    "<div class='kpi'><b>" + pescas.length + "</b><small>Pescarias</small></div>" +
    "<div class='kpi'><b>" + totalPx + "</b><small>Peixes</small></div>" +
    "<div class='kpi'><b>" + fam + "</b><small>Momentos</small></div>" +
    "<div class='kpi'><b>" + Object.keys(lugares).length + "</b><small>Lugares</small></div>" +
    "<div class='kpi'><b>" + Object.keys(esp).length + "</b><small>Espécies</small></div>" +
    "<div class='kpi'><b>" + soltos + "</b><small>Devolvidos</small></div></div></div>";
  /* placar do casal */
  var st = porPessoa.Stefani, fe = porPessoa.Fernando, tt = st + fe;
  h += "<div class='cf-card'><h3>Placar do casal</h3><div class='versus'><div class='vs-side'>" + avatar("Stefani").replace("class='av", "style='width:34px;height:34px;font-size:15px;margin:0 auto 4px auto;' class='av") + "<b style='color:var(--ste)'>" + st + "</b><small>Stefani</small></div><div class='vs-mid'>VS</div><div class='vs-side'>" + avatar("Fernando").replace("class='av", "style='width:34px;height:34px;font-size:15px;margin:0 auto 4px auto;' class='av") + "<b style='color:var(--fer)'>" + fe + "</b><small>Fernando</small></div></div>" +
    "<div class='vs-bar'><i style='width:" + (tt ? st/tt*100 : 50) + "%;background:var(--ste)'></i><i style='width:" + (tt ? fe/tt*100 : 50) + "%;background:var(--fer)'></i></div>" +
    "<div class='note' style='text-align:center;font-style:normal;'>" + (tt === 0 ? "Marque \"quem pegou\" em cada peixe para o placar contar." : st === fe ? "Empate! Ninguém paga o almoço hoje." : (st > fe ? "Stefani" : "Fernando") + " está na frente por " + Math.abs(st - fe) + " peixe" + (Math.abs(st-fe) > 1 ? "s" : "") + ".") + "</div></div>";
  /* recordes */
  if(maiorPeso || maiorTam){
    h += "<div class='cf-card'><h3>&#127942; Recordes</h3>";
    if(maiorPeso) h += "<div class='rank' data-rec='" + maiorPeso.r.id + "'><div class='rn'>&#9878;</div><div class='rx'>Mais pesado: " + esc(maiorPeso.c.esp) + "<small>" + esc(maiorPeso.c.quem || "") + " · " + brDate(maiorPeso.r.data) + (maiorPeso.r.local ? " · " + esc(maiorPeso.r.local) : "") + "</small></div><div class='rv'>" + fmtNum(maiorPeso.c.peso, 2) + " kg</div></div>";
    if(maiorTam) h += "<div class='rank' data-rec='" + maiorTam.r.id + "'><div class='rn'>&#128207;</div><div class='rx'>Maior: " + esc(maiorTam.c.esp) + "<small>" + esc(maiorTam.c.quem || "") + " · " + brDate(maiorTam.r.data) + (maiorTam.r.local ? " · " + esc(maiorTam.r.local) : "") + "</small></div><div class='rv'>" + fmtNum(maiorTam.c.tam) + " cm</div></div>";
    h += "</div>";
  }
  /* espécies */
  var ek = Object.keys(esp).sort(function(a,b){ return esp[b] - esp[a]; }).slice(0, 8);
  if(ek.length){
    var mx = esp[ek[0]];
    h += "<div class='cf-card'><h3>Peixes que mais pegamos</h3><div class='bars'>" + ek.map(function(k){ return "<div class='br'><span>" + esc(k) + "</span><i style='width:" + Math.max(6, esp[k]/mx*100) + "%'></i><em>" + esp[k] + "</em></div>"; }).join("") + "</div></div>";
  }
  /* melhores pontos */
  var pts = {};
  pescas.forEach(function(r){ var k = (r.local || "Sem nome").trim(); if(!pts[k]) pts[k] = { n: 0, px: 0, nota: 0, notas: 0 }; pts[k].n++; pts[k].px += totalPeixes(r); if(r.nota){ pts[k].nota += r.nota; pts[k].notas++; } });
  var pk = Object.keys(pts).sort(function(a,b){ return (pts[b].px / pts[b].n) - (pts[a].px / pts[a].n) || pts[b].n - pts[a].n; }).slice(0, 5);
  if(pk.length){
    h += "<div class='cf-card'><h3>&#128205; Melhores pontos</h3>" + pk.map(function(k, i){ var p = pts[k]; return "<div class='rank'><div class='rn'>" + (i+1) + "</div><div class='rx'>" + esc(k) + "<small>" + p.n + " pescaria" + (p.n > 1 ? "s" : "") + " · " + p.px + " peixes" + (p.notas ? " · " + "&#9733;".repeat(Math.round(p.nota/p.notas)) : "") + "</small></div><div class='rv'>" + fmtNum(p.px / p.n, 1) + "<small style='display:block;font-size:9px;color:var(--muted);font-weight:700;'>peixes/vez</small></div></div>"; }).join("") + "</div>";
  }
  /* o que funciona para vocês: maré e lua das pescarias com mais peixe */
  var porMare = {}, porLua = {};
  pescas.forEach(function(r){ var c = r.cond || {}, px = totalPeixes(r);
    if(c.mare){ porMare[c.mare] = porMare[c.mare] || { n: 0, px: 0 }; porMare[c.mare].n++; porMare[c.mare].px += px; }
    if(c.lua){ var l = c.lua.replace("Lua ", ""); porLua[l] = porLua[l] || { n: 0, px: 0 }; porLua[l].n++; porLua[l].px += px; } });
  function bestOf(o){ var k = Object.keys(o).filter(function(x){ return o[x].n > 0; }).sort(function(a,b){ return o[b].px/o[b].n - o[a].px/o[a].n; }); return k.length ? k[0] : null; }
  var bm = bestOf(porMare), bl = bestOf(porLua);
  if(pescas.length >= 3 && (bm || bl)){
    h += "<div class='cf-card'><h3>&#127754; O que funciona para vocês</h3>" +
      (bm ? "<div class='rank'><div class='rn'>&#127754;</div><div class='rx'>Maré: " + esc(bm) + "<small>média de " + fmtNum(porMare[bm].px/porMare[bm].n, 1) + " peixes por pescaria</small></div></div>" : "") +
      (bl ? "<div class='rank'><div class='rn'>&#127769;</div><div class='rx'>Lua: " + esc(bl) + "<small>média de " + fmtNum(porLua[bl].px/porLua[bl].n, 1) + " peixes por pescaria</small></div></div>" : "") +
      "<div class='note'>Calculado com as condições guardadas em cada pescaria. Quanto mais vocês registrarem, mais certeiro fica.</div></div>";
  }
  /* por ano */
  var anos2 = {}; list.forEach(function(r){ var a = (r.data || "").slice(0,4); if(!a) return; anos2[a] = anos2[a] || { n: 0, px: 0 }; anos2[a].n++; anos2[a].px += totalPeixes(r); });
  var ak = Object.keys(anos2).sort().reverse();
  if(ak.length) h += "<div class='cf-card'><h3>Por ano</h3>" + ak.map(function(a){ return "<div class='rank'><div class='rn' style='width:auto;padding:0 8px;border-radius:9px;'>" + a + "</div><div class='rx'>" + anos2[a].n + " registros</div><div class='rv'>" + anos2[a].px + " &#128031;</div></div>"; }).join("") + "</div>";
  if(!list.length) h += "<div class='empty-big'><div class='e1'>&#128145;</div><b>A história começa agora</b>Registrem pescarias e momentos para ver os números de vocês aqui.</div>";
  $("nosBody").innerHTML = h;
  var sd = $("nosSetDate"); if(sd) sd.addEventListener("click", function(){ go("ajustes"); setTimeout(function(){ try{ $("juntosDesde").showPicker(); }catch(e){ $("juntosDesde").focus(); } }, 200); });
  var rr = $("nosBody").querySelectorAll("[data-rec]");
  for(var i=0;i<rr.length;i++) rr[i].addEventListener("click", function(){ openView(this.getAttribute("data-rec")); });
}

/* =====================================================================
   SINCRONIZAÇÃO ENTRE OS DOIS CELULARES
   Mensagens (texto JSON, um por quadro):
     oi   {id, nome, grupo, s}      apresentação (o cliente fala primeiro; o servidor responde com o mesmo s)
     idx  {r:{id:alterado}, f:[ids das fotos]}   o que cada um tem
     regs {r:[registros]}           registros que o outro não tem ou tem mais velhos
     foto {id, data, mini}          fotos que faltam no outro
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
  ativa: function(outro){ for(var c in this.sess){ var s = this.sess[c]; if(s.ok && (!outro || s.outro === outro)) return s; } return null; },
  /* a cada 3 s: se o outro está perto e há novidade (ou faz tempo), conecta */
  tick: function(){
    var now = Date.now();
    if(this.estado.bt && this.estado.bt !== "ok" && this.estado.bt !== "navegador" && APP.syncBt && now - (this.btTry || 0) > 8000){
      this.btTry = now; var b = ""; try{ b = APP.syncBt(); }catch(e){} if(b !== this.estado.bt){ this.estado.bt = b; this.ui(); if(b === "ok") this.addLog("Bluetooth ligado"); }
    }
    for(var c in this.sess){ var s = this.sess[c]; if(now - s.last > 60000){ this.addLog("Conexão parada, fechando"); try{ APP.syncFechar(c); }catch(e){} delete this.sess[c]; } }
    for(var id in this.vistos){
      var v = this.vistos[id];
      if(now - v.t > 25000){ continue; }
      if(this.ativa(id) || this.conectando(id)) continue;
      if(this.tentando[id] && now - this.tentando[id] < 20000) continue;
      var ult = cfg.lastSync[id] || 0;
      var temNovidade = lastChange > ult || now - ult > 5*60000;
      if(!temNovidade) continue;
      /* quem tem o id menor chama; se em 8 s nada aconteceu, qualquer um chama */
      if(cfg.dev < id || now - v.desde > 8000){ this.conectar(id, v.via); }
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
    else if(outro){ /* tentativa de conexão que não deu */ }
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
      var mandar = Object.keys(regs).filter(function(k){ var o = m.r[k]; var mine = regs[k]; return o === undefined || (mine.alterado || 0) > o || ((mine.alterado || 0) === o && false); }).map(function(k){ return regs[k]; });
      for(var i=0;i<mandar.length;i+=20) this.send(s, { t: "regs", r: mandar.slice(i, i+20) });
      s.env = mandar.length;
      var temLa = {}; (m.f || []).forEach(function(id){ temLa[id] = 1; });
      var precisa = {};
      listRegs().forEach(function(r){ (r.fotos || []).forEach(function(f){ if(!temLa[f]) precisa[f] = 1; }); });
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
      toast("&#128145;".replace(/&#(\d+);/, function(a,n){ return String.fromCodePoint(+n); }) + " " + s.rec + " novidade" + (s.rec > 1 ? "s" : "") + " de " + nome);
      unseen += s.rec; updateBadge(); haptic(40);
      if(document.hidden && APP && APP.notificar) try{ APP.notificar("Casal Firmino", nome + " registrou " + s.rec + " novidade" + (s.rec > 1 ? "s" : "") + " no diário de vocês.", "sync"); }catch(e){}
    }
    /* fecha a conexão um pouco depois; quando houver novidade, conecta de novo */
    var self = this;
    setTimeout(function(){ if(self.sess[s.con] && s.papel === "cliente"){ try{ APP.syncFechar(s.con); }catch(e){} } }, 1500);
    setTimeout(function(){ if(self.sess[s.con]){ try{ APP.syncFechar(s.con); }catch(e){} } }, 6000);
    this.ui();
  },
  /* registro salvo agora: se já há conexão aberta, manda direto */
  pushLive: function(list){
    var s = this.ativa(); if(!s) { if(this.on) this.tick(); return; }
    var self = this;
    this.send(s, { t: "regs", r: list });
    list.forEach(function(r){ (r.fotos || []).forEach(function(fid){ fotoGet(fid).then(function(f){ if(f) self.send(s, { t: "foto", id: f.id, data: f.data, mini: f.mini }); }); }); });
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
    $("syncSub").textContent = !APP ? "Instale o app nos dois celulares." : "Bluetooth: " + this.txt(this.estado.bt) + " · Wi-Fi: " + this.txt(this.estado.wifi);
    var ids = Object.keys(cfg.lastSync), ult = 0, quem = "";
    ids.forEach(function(k){ if(cfg.lastSync[k] > ult){ ult = cfg.lastSync[k]; quem = k; } });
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
  $("famList").innerHTML = (cfg.familia || []).map(function(p, i){ return "<span class='pchip on'>" + avatar(p) + esc(p) + " <b data-delfam='" + i + "' style='margin-left:4px;color:var(--danger);'>&times;</b></span>"; }).join("") + "<button class='pchip add' id='famAdd'>+ adicionar</button>";
  $("juntosDesde").value = cfg.juntosDesde || "";
  $("swFundo").checked = !!cfg.fundo;
  try{ $("placeSub").textContent = "Agora: " + CFPrev.place().nome + ". Maré, vento e peixes calculados para este ponto."; }catch(e){}
  var n = listRegs().length;
  fotoIds().then(function(f){ $("storageInfo").textContent = n + " registros e " + f.length + " fotos guardados neste celular."; });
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
    if(d.bt === false) dicas.push("• Ligue o Bluetooth.");
    if(d.perm === false) dicas.push("• Dê a permissão de Dispositivos por perto / Localização ao app.");
    if(d.local === false) dicas.push("• Ligue a Localização (o Android exige para achar por Bluetooth).");
    if(d.anuncia === false) dicas.push("• Este celular não anuncia por Bluetooth: o outro precisa achar este, ou usem o Wi-Fi.");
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
  var opts = [{ nome: "Ubatuba, SP", lat: -23.433, lon: -45.083 }];
  var vistos = {};
  listRegs().forEach(function(r){ if(r.lat === null || r.lat === undefined || !r.local) return; var k = r.local.toLowerCase(); if(vistos[k]) return; vistos[k] = 1; opts.push({ nome: r.local, lat: r.lat, lon: r.lon }); });
  var h = "<button class='btn' id='plGps' style='margin-bottom:10px;'>&#128205; USAR ONDE ESTOU AGORA</button>";
  h += opts.slice(0, 25).map(function(o, i){ return "<div class='rank' data-pl='" + i + "' style='cursor:pointer;'><div class='rn'>" + (i === 0 ? "&#127968;" : "&#127907;") + "</div><div class='rx'>" + esc(o.nome) + "<small>" + o.lat.toFixed(3) + ", " + o.lon.toFixed(3) + "</small></div></div>"; }).join("");
  $("placeBody").innerHTML = h;
  $("placeBody").onclick = function(e){
    var it = e.target.closest("[data-pl]");
    if(it){ var o = opts[+it.getAttribute("data-pl")]; closeSheet("sheetPlace"); CFPrev.setPlace(o.lat, o.lon, o.nome); go("home"); toast("Previsão para " + o.nome); }
    if(e.target.closest("#plGps")){
      toast("Procurando sua localização...");
      MapC.locate(false, function(lat, lon){ var nome = nearestPlace(lat, lon) || "Onde estou"; closeSheet("sheetPlace"); CFPrev.setPlace(lat, lon, nome); go("home"); toast("Previsão para " + nome); });
    }
  };
  openSheet("sheetPlace");
}

/* cópia de segurança (registros + fotos) */
function backup(){
  toast("Preparando a cópia...");
  var out = { app: "casal-firmino", versao: 1, criado: new Date().toISOString(), por: cfg.dono || "", regs: Object.keys(regs).map(function(k){ return regs[k]; }), fotos: [], ajustes: { familia: cfg.familia, juntosDesde: cfg.juntosDesde || "" } };
  fotoIds().then(function(ids){
    return Promise.all(ids.map(function(id){ return fotoGet(id); }));
  }).then(function(fs){
    out.fotos = fs.filter(Boolean);
    var json = JSON.stringify(out), nome = "casal-firmino-" + isoDate(new Date()) + ".json";
    if(APP && APP.saveFile){
      var b64 = btoa(unescape(encodeURIComponent(json)));
      var r = APP.saveFile(nome, "application/json", b64);
      if(r.indexOf("ok:") === 0){
        var onde = r.slice(3).split("|")[0];
        ask("Cópia salva em " + onde + ". Quer enviar para o Drive ou WhatsApp também?", function(){ APP.share(r.split("|")[1] || "", nome, "application/json", ""); }, { yes: "ENVIAR" });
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
    if(!soft && viewId && sheetStack.indexOf("sheetView") >= 0 && regs[viewId] && !regs[viewId].apagado && sheetStack[sheetStack.length-1] === "sheetView") openView(viewId);
  }, 120);
}
/* traz os pins da versão antiga do app para o diário */
function migrateOldPins(){
  var old = null; try{ old = JSON.parse(localStorage.getItem("casal_firmino_pins") || "null"); }catch(e){}
  if(!old || !old.length || localStorage.getItem("cf_pins_migrados")) return Promise.resolve();
  var list = old.map(function(p){ return { id: "rold" + p.id, tipo: "pesca", titulo: p.local || "Pescaria", data: p.data, hora: p.hora, lat: p.lat, lon: p.lon, local: p.local || "",
    pessoas: ["Stefani","Fernando"], modo: "praia", capturas: p.capturas ? [{ esp: p.capturas, qtd: 1 }] : [], iscas: "", nota: 0, fotos: [], obs: p.observacao || "", cond: null,
    ts: new Date(p.data + "T" + (p.hora || "12:00") + ":00").getTime(), criado: p.criadoEm, alterado: p.criadoEm || 1, dev: cfg.dev, autor: "" }; });
  try{ localStorage.setItem("cf_pins_migrados", "1"); }catch(e){}
  return dbPutRegs(list);
}
function injectHeader(){
  var h = $("header"); if(!h) return;
  var d = document.createElement("div"); d.className = "hdr-actions";
  d.innerHTML = "<div class='sync-pill' id='syncPill'><i></i><span>...</span></div><button class='hdr-btn' id='btnAjustes' aria-label='Ajustes'><svg viewBox='0 0 24 24'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z'/></svg></button>";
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
    if(e.target.classList && e.target.classList.contains("cfo")){ var id = "sheet" + e.target.id.slice(2); closeSheet(id); }
  });
  $("cfPhotoView").addEventListener("click", function(){ this.classList.remove("show"); });
  $("cfConfirmNo").addEventListener("click", closeAsk);
  $("cfConfirmYes").addEventListener("click", function(){ var cb = confirmCb, v = $("cfConfirmInput").value; closeAsk(); if(cb) cb(v); });
  $("diaryChips").addEventListener("click", function(e){ var b = e.target.closest("[data-df]"); if(b){ diaryFiltro = b.getAttribute("data-df"); renderDiary(); } });
  $("diarySearch").addEventListener("input", function(){ diaryBusca = this.value; renderDiary(); });
  $("mapChips").innerHTML = chipsHtml("todos", "data-mf");
  $("mapChips").addEventListener("click", function(e){ var b = e.target.closest("[data-mf]"); if(!b) return; MapC.filtro = b.getAttribute("data-mf"); $("mapChips").innerHTML = chipsHtml(MapC.filtro, "data-mf"); MapC.render(); MapC.fit(); });
  $("mapMe").addEventListener("click", function(){ MapC.locate(true); });
  $("mapFit").addEventListener("click", function(){ MapC.fit(); });
  $("mapAddHere").addEventListener("click", function(){
    if(MapC.picking) return;
    var c = MapC.map ? MapC.map.getCenter() : null;
    MapC.startPick(c ? c.lat : null, c ? c.lng : null, function(ll){ if(ll) openForm(null, { lat: ll.lat, lon: ll.lng, local: nearestPlace(ll.lat, ll.lng) || "" }); });
  });
  $("mapPickCancel").addEventListener("click", function(){ MapC.endPick(false); });
  $("mapPickOk").addEventListener("click", function(){ MapC.endPick(true); });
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
CF._debug = { regs: function(){ return regs; }, cfg: cfg, save: saveLocal, go: go, openForm: openForm };
})();
