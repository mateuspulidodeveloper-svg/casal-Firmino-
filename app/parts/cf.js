(function(){
"use strict";
var CF = window.CF = window.CF || {};
var APP = window.CFApp || null;

function $(id){ return document.getElementById(id); }

/* timers de tela (1 s ou mais) não rodam com o app escondido; rodam uma vez ao voltar. Quem precisa rodar sempre marca fn.cfSempre */
(function(){
  var si = window.setInterval, ci = window.clearInterval, vivos = {};
  window.setInterval = function(fn, ms){
    if(typeof fn !== "function" || !(ms >= 1000) || fn.cfSempre) return si.apply(window, arguments);
    var extra = [].slice.call(arguments, 2), reg = { pend: false, fn: function(){ fn.apply(window, extra); } };
    var id = si.call(window, function(){ if(document.hidden){ reg.pend = true; return; } reg.pend = false; reg.fn(); }, ms);
    vivos[id] = reg; return id;
  };
  window.clearInterval = function(id){ delete vivos[id]; return ci.call(window, id); };
  document.addEventListener("visibilitychange", function(){
    if(document.hidden) return;
    var n = 0; Object.keys(vivos).forEach(function(k){ var r = vivos[k]; if(r && r.pend){ r.pend = false; setTimeout(function(){ try{ r.fn(); }catch(e){} }, 120 + 60 * n++); } });
  });
})();

/* guarda chave-valor grande no IndexedDB (assíncrono, não trava a tela como o localStorage) */
var KV = (function(){
  var dbp = null;
  function db(){
    if(dbp) return dbp;
    dbp = new Promise(function(res, rej){ try{ var r = indexedDB.open("cf_kv", 1); r.onupgradeneeded = function(){ r.result.createObjectStore("kv"); }; r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; }catch(e){ rej(e); } });
    dbp.catch(function(){ dbp = null; });
    return dbp;
  }
  return {
    get: function(k){ return db().then(function(d){ return new Promise(function(res){ try{ var q = d.transaction("kv").objectStore("kv").get(k); q.onsuccess = function(){ res(q.result === undefined ? null : q.result); }; q.onerror = function(){ res(null); }; }catch(e){ res(null); } }); }).catch(function(){ return null; }); },
    set: function(k, v){ return db().then(function(d){ return new Promise(function(res){ try{ var t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = function(){ res(true); }; t.onerror = function(){ res(false); }; }catch(e){ res(false); } }); }).catch(function(){ return false; }); }
  };
})();
CF.KV = KV;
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
function toast(msg, acao, fn){
  var t = $("cfToast"); if(!t) return;
  t.textContent = msg;
  if(acao){ var b = document.createElement("button"); b.textContent = acao; b.onclick = function(){ t.classList.remove("show"); fn(); }; t.appendChild(b); }
  t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove("show"); }, acao ? 5000 : 2600);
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

var CFG_KEY = "cf_cfg";
var cfg = (function(){
  var c = null;
  try{ c = JSON.parse(localStorage.getItem(CFG_KEY) || "null"); }catch(e){}
  c = c || {};
  if(!c.dev) c.dev = rnd8();
  if(c.dono && !c.modo){ c.modo = "casal"; if(!c.par) c.par = c.dono === "Stefani" ? "Fernando" : c.dono === "Fernando" ? "Stefani" : ""; }
  if(!c.codigo) c.codigo = novoCodigo();
  if(!c.familia) c.familia = [];
  if(!c.lastSync) c.lastSync = {};
  if(!c.peers) c.peers = {};
  return c;
})();
function saveCfg(){ try{ localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }catch(e){} }
/* satélite virou o padrão do mapa (troca uma vez quem estava no mapa comum) */
try{ if(!localStorage.getItem("cf_sat_pad")){ localStorage.setItem("cf_sat_pad", "1"); if(!cfg.camada || cfg.camada === "mapa"){ cfg.camada = "sat"; saveCfg(); } } }catch(e){}
saveCfg();
function novoCodigo(){ var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = ""; for(var i = 0; i < 6; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
function modoCasal(){ return cfg.modo !== "solo"; }
function nomeEu(){ return cfg.dono || ""; }
function nomePar(){ return modoCasal() ? (cfg.par || "") : ""; }
function dupla(){ return [nomeEu(), nomePar()].filter(Boolean); }
function ehDupla(n){ return !!n && dupla().indexOf(n) >= 0; }
var CASAL = [];
function montarCasal(){ CASAL.length = 0; dupla().forEach(function(n, i){ CASAL.push({ nome: n, completo: n, cls: i ? "fer" : "ste", ini: n.charAt(0).toUpperCase() }); }); }
montarCasal();
function look(nome){ var r = regs["perfil-" + nome]; return r && !r.apagado && r.look ? r.look : null; }
function avatar(nome, style){
  var mp = window.CFIscas ? miniPessoa(nome) : null;
  if(mp) return "<span class='av av-foto' style=\"background-image:url(" + mp + ");" + (style || "") + "\"></span>";
  var c = CASAL.filter(function(x){ return x.nome === nome; })[0];
  if(c && window.CFChar) return "<span class='av av-svg'" + (style ? " style='" + style + "'" : "") + ">" + CFChar.cabeca(nome, look(nome), false) + "</span>";
  return "<span class='av " + (c ? c.cls : "") + "'" + (style ? " style='" + style + "'" : "") + ">" + esc((nome || "?").charAt(0).toUpperCase()) + "</span>";
}
function grupoHex(){ return hash8("casal-firmino:" + String(cfg.codigo || "").trim().toUpperCase()); }
CF.dupla = dupla; CF.modoCasal = modoCasal;

var UBA_LIMITE = typeof L !== "undefined" ? L.latLngBounds([-23.68, -45.36], [-23.22, -44.66]) : null;
var TIPOS = { pesca: { nome: "Pescaria", ic: "rod", hex: "#43C5B0" } };
var MODOS = [["praia","Praia"],["costao","Costão"],["barco","Barco"],["pier","Píer"],["rio","Rio / canal"],["pesqueiro","Pesqueiro"],["caiaque","Caiaque"]];
var CLIMA = [["sol","Sol","sun"],["nublado","Nublado","cloud"],["chuva","Chuva","rain"],["vento","Vento forte","wind"],["calmo","Mar calmo","wave"],["agitado","Mar agitado","wave"],["limpa","Água limpa","drop"],["turva","Água turva","drop"],["frio","Frio","thermo"],["calor","Calor","thermo"]];
var SPOT_TIPOS = [["praia","Praia"],["costao","Costão"],["pier","Píer"],["barco","Pesqueiro de barco"],["rio","Rio / canal"],["isca","Lugar de isca"]];
var PEIXES_UBA = CFPeixes.lista.map(function(p){ return p.nome; });
var PEIXES_COMUNS = 16;

var DB = null;
var regs = {};
var mem = { fotos: {} };
function dbOpen(){
  return new Promise(function(res){
    try{
      var rq = indexedDB.open("casalfirmino", 2);
      rq.onupgradeneeded = function(){
        var d = rq.result;
        if(!d.objectStoreNames.contains("regs")) d.createObjectStore("regs", { keyPath: "id" });
        if(!d.objectStoreNames.contains("fotos")) d.createObjectStore("fotos", { keyPath: "id" });
        if(!d.objectStoreNames.contains("tiles")) d.createObjectStore("tiles");
        if(!d.objectStoreNames.contains("wiki")) d.createObjectStore("wiki", { keyPath: "pid" });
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
function normTipo(r){ if(r && r.tipo && r.tipo !== "pesca" && r.tipo !== "ponto" && r.tipo !== "perfil" && r.tipo !== "meta" && r.tipo !== "isca" && r.tipo !== "pessoa" && r.tipo !== "lista" && r.tipo !== "plano" && r.tipo !== "equip" && r.tipo !== "recado") r.tipo = "pesca"; return r; }
function dbPutRegs(list){
  list.forEach(function(r){ normTipo(r); regs[r.id] = r; });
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
function regFotos(r){
  var out = (r.paisagem || []).concat(r.fotos || []);
  (r.capturas || []).forEach(function(c){ (c.fotos || []).forEach(function(f){ out.push(f); }); });
  return out;
}
function regMidias(r){ var o = regFotos(r); (r.notas || []).forEach(function(n){ if(n.audio) o.push(n.audio); }); return o; }
function capaFoto(r){ var f = regFotos(r); return f.length ? f[0] : null; }
function listRegs(){
  return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return !r.apagado && (r.tipo === "pesca" || !r.tipo); })
    .sort(function(a,b){ return (b.ts || 0) - (a.ts || 0); });
}
function listSpots(){ return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return !r.apagado && r.tipo === "ponto"; }); }
function newId(p){ return p + cfg.dev + Date.now().toString(36) + rnd8().slice(0,4); }

var lastChange = 0;
function saveLocal(r){
  r.alterado = Date.now();
  r.dev = cfg.dev;
  r.porQuem = cfg.dono || "";
  lastChange = r.alterado;
  try{ localStorage.setItem("cf_lastChange", String(lastChange)); }catch(e){}
  return dbPutRegs([r]).then(function(){ Sync.pushLive([r]); refreshAll(); });
}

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
var VIDEO_MAX = 120 * 1024 * 1024;
function ehVideo(id){ return String(id || "").charAt(0) === "v"; }
function vidPend(id, liga){
  var o = {}; try{ o = JSON.parse(localStorage.getItem("cf_vpend") || "{}"); }catch(e){}
  if(id === undefined) return o;
  if(liga) o[id] = 1; else delete o[id];
  try{ localStorage.setItem("cf_vpend", JSON.stringify(o)); }catch(e){}
  return o;
}
function lerB64(blob){
  return new Promise(function(res, rej){ var fr = new FileReader(); fr.onload = function(){ res(String(fr.result).split(",")[1] || ""); }; fr.onerror = function(){ rej(fr.error); }; fr.readAsDataURL(blob); });
}
function capaVideo(blob){
  return new Promise(function(res, rej){
    var url = URL.createObjectURL(blob), v = document.createElement("video"), feito = false;
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.setAttribute("playsinline", "");
    var pega = function(){
      if(feito) return; feito = true;
      try{
        var w = v.videoWidth || 640, h = v.videoHeight || 360, k = Math.min(1, 1280 / Math.max(w, h)), k2 = Math.min(1, 360 / Math.max(w, h));
        var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
        var c2 = document.createElement("canvas"); c2.width = Math.round(w * k2); c2.height = Math.round(h * k2); c2.getContext("2d").drawImage(v, 0, 0, c2.width, c2.height);
        res({ data: c.toDataURL("image/jpeg", 0.72), mini: c2.toDataURL("image/jpeg", 0.7), dur: isFinite(v.duration) ? v.duration : 0 });
      }catch(e){ rej(e); }
      URL.revokeObjectURL(url);
    };
    v.onloadeddata = function(){ try{ v.currentTime = Math.min(0.6, (v.duration || 1) / 3); }catch(e){ pega(); } };
    v.onseeked = pega;
    v.onerror = function(){ if(!feito){ feito = true; URL.revokeObjectURL(url); rej(new Error("video")); } };
    setTimeout(function(){ if(!feito){ if(v.readyState >= 2) pega(); else { feito = true; URL.revokeObjectURL(url); rej(new Error("tempo")); } } }, 9000);
    v.src = url;
  });
}
function addVideo(file){
  if(file.size > VIDEO_MAX){ toast("Vídeo grande demais (mais de 120 MB). Grave um trecho mais curto."); return Promise.resolve(null); }
  return capaVideo(file).catch(function(){ return { data: null, mini: null, dur: 0 }; }).then(function(c){
    var id = newId("v");
    if(c.mini) miniCache[id] = c.mini;
    return fotoPut({ id: id, video: true, blob: file, mime: file.type || "video/mp4", tam: file.size, dur: c.dur, data: c.data, mini: c.mini }).then(function(){ return id; });
  });
}
function addPhotos(files, onEach){
  if(!files.length) return Promise.resolve();
  var nv = files.filter(function(f){ return String(f.type || "").indexOf("video") === 0; }).length, nf = files.length - nv;
  toast("Preparando " + [nf ? nf + " foto" + (nf > 1 ? "s" : "") : "", nv ? nv + " vídeo" + (nv > 1 ? "s" : "") : ""].filter(Boolean).join(" e ") + "...");
  var chain = Promise.resolve();
  files.forEach(function(f){
    if(String(f.type || "").indexOf("video") === 0){ chain = chain.then(function(){ return addVideo(f); }).then(function(id){ if(id) onEach(id); }).catch(function(){ toast("Não consegui abrir um dos vídeos."); }); return; }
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
    if(ehVideo(id)) el.classList.add("is-vid");
    fotoMini(id).then(function(s){ if(s){ el.style.backgroundImage = "url(" + s + ")"; el.classList.add("has"); } });
  })(els[i]);
}

var PV = { list: [], i: 0 };
function showPhotos(list, i){
  PV.list = list; PV.i = i || 0;
  pvShow();
  $("cfPhotoView").classList.add("show");
}
function pvShow(){
  var it = PV.list[PV.i]; if(!it) return;
  if($("pvOpen")) $("pvOpen").style.display = it.rid && sheetStack.indexOf("sheetView") < 0 ? "flex" : "none";
  $("pvPrev").style.display = PV.list.length > 1 ? "flex" : "none";
  $("pvNext").style.display = PV.list.length > 1 ? "flex" : "none";
  $("cfPhotoCap").innerHTML = it.cap || "";
  var img = $("cfPhotoImg"), vid = $("cfPhotoVid");
  pvParaVideo(); img.style.display = "";
  $("pvShare").style.display = ehVideo(it.id) ? "none" : "";
  fotoGet(it.id).then(function(f){
    if(!f || PV.list[PV.i] !== it) return;
    if(f.video && f.blob && vid){ img.style.display = "none"; vid._url = URL.createObjectURL(f.blob); vid.poster = f.data || f.mini || ""; vid.src = vid._url; vid.style.display = "block"; try{ vid.play(); }catch(e){} }
    else if(f.video){ img.src = f.data || f.mini || ""; toast("Este vídeo ainda não chegou neste celular (vídeos passam pelo Wi-Fi)."); }
    else img.src = f.data || f.mini;
  });
}
function pvParaVideo(){
  var vid = $("cfPhotoVid"); if(!vid) return;
  try{ vid.pause(); }catch(e){}
  if(vid._url){ URL.revokeObjectURL(vid._url); vid._url = null; }
  vid.removeAttribute("src"); vid.style.display = "none";
}

var screen = "home";
function go(name){
  if(name === screen && name !== "mapa"){ var s0 = $("screen-" + name); if(s0) s0.scrollTop = 0; return; }
  var antiga = screen;
  screen = name;
  var ss = document.querySelectorAll(".screen");
  for(var i=0;i<ss.length;i++) ss[i].classList.toggle("active", ss[i].id === "screen-" + name);
  var bs = document.querySelectorAll("#cfNav [data-go]");
  for(var j=0;j<bs.length;j++) bs[j].classList.toggle("on", bs[j].getAttribute("data-go") === name);
  var sc = $("screen-" + name); if(sc) sc.scrollTop = 0;
  try{ vivoUI(); telaEntrou(name, antiga); }catch(e){}
  if(name !== "mapa"){ $("mapPanel").classList.remove("on"); $("mapAddMenu").classList.remove("on"); $("mapLayMenu").classList.remove("on"); }
  Offline.ui();
  if(name === "mapa") MapC.show();
  if(name === "diario"){ renderDiary(); unseen = 0; updateBadge(); }
  if(name === "nos") renderNos();
  if(name === "peixes") renderPeixes();
  if(name === "home") renderHoje();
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
window.__cfBack = function(){
  if($("cfPhotoView").classList.contains("show")){ pvParaVideo(); $("cfPhotoView").classList.remove("show"); return true; }
  if($("cfConfirm").classList.contains("show")){ closeAsk(); return true; }
  if(MapC.picking){ MapC.endPick(false); return true; }
  if(sheetStack.length){ closeSheet(); return true; }
  if($("mapAddMenu").classList.contains("on")){ $("mapAddMenu").classList.remove("on"); return true; }
  if($("mapPanel").classList.contains("on")){ $("mapPanel").classList.remove("on"); return true; }
  if(screen !== "home"){ go("home"); return true; }
  return false;
};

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
function knownPlaces(){ return buildPlaces(listRegs().concat(listSpots())); }
CF.lugaresConhecidos = function(){ try{ return knownPlaces().sort(function(a, b){ return b.regs.length - a.regs.length; }); }catch(e){ return []; } };
function nearestPlace(lat, lon){
  var best = null, bd = 300;
  knownPlaces().forEach(function(g){ var d = distM(lat, lon, g.lat, g.lon); if(d < bd){ bd = d; best = g.nome; } });
  return best;
}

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
var CAMADAS = {
  osm: { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", pre: "", attr: "&copy; OpenStreetMap", max: 19 },
  sat: { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", pre: "s/", attr: "Imagens &copy; Esri, Maxar, Earthstar Geographics", max: 18 },
  lbl: { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", pre: "l/", attr: "", max: 18 }
};
function tileUrl(kind, z, x, y){ return CAMADAS[kind].url.replace("{z}", z).replace("{x}", x).replace("{y}", y); }
function makeCachedLayer(kind){
  kind = kind || "osm";
  var cam = CAMADAS[kind];
  var Layer = L.TileLayer.extend({
    createTile: function(coords, done){
      var img = document.createElement("img");
      img.alt = ""; img.setAttribute("role", "presentation");
      var url = this.getTileUrl(coords), key = cam.pre + coords.z + "/" + coords.x + "/" + coords.y;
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
  return new Layer(cam.url, { maxZoom: 19, maxNativeZoom: cam.max, attribution: cam.attr });
}
function addBase(map, modo){
  var out = [];
  if(modo === "sat" || modo === "hib"){ out.push(makeCachedLayer("sat").addTo(map)); if(modo === "hib") out.push(makeCachedLayer("lbl").addTo(map)); }
  else out.push(makeCachedLayer("osm").addTo(map));
  return out;
}

function lon2x(lon, z){ return Math.floor((lon + 180) / 360 * Math.pow(2, z)); }
function lat2y(lat, z){ var r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z)); }
var Offline = {
  rodando: false, feitos: 0, total: 0, erros: 0, nome: "",
  plano: function(S, N, W, E, zmin, zmax, cLat, cLon){
    var baixo = [], alto = [];
    for(var z = zmin; z <= zmax; z++){
      var x0 = lon2x(W, z), x1 = lon2x(E, z), y0 = lat2y(N, z), y1 = lat2y(S, z);
      for(var x = x0; x <= x1; x++) for(var y = y0; y <= y1; y++){
        var t = { z: z, x: x, y: y };
        if(z >= 13){ var n = Math.pow(2, z), lo = (x + 0.5) / n * 360 - 180, la = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + 0.5) / n))) * 180 / Math.PI; t.d = Math.pow(la - cLat, 2) + Math.pow((lo - cLon) * 0.92, 2); alto.push(t); }
        else baixo.push(t);
      }
    }
    alto.sort(function(a, b){ return a.z - b.z || a.d - b.d; });
    return { lista: baixo.concat(alto.slice(0, 250)), cortado: alto.length > 250 };
  },
  baixar: function(lista, nome, fim){
    if(this.rodando){ toast("Já estou baixando o mapa. Aguarde terminar."); return; }
    var self = this, i = 0, ativos = 0;
    this.rodando = true; this.feitos = 0; this.total = lista.length; this.erros = 0; this.nome = nome;
    this.ui();
    function prox(){
      if(i >= lista.length){ if(ativos === 0){ self.rodando = false; self.ui(); if(fim) fim(self.erros, self.total); } return; }
      var t = lista[i++], key = t.z + "/" + t.x + "/" + t.y;
      ativos++;
      tileGet(key).then(function(c){
        if(c && c.b && Date.now() - c.t < 1000*60*60*24*30) return true;
        return fetch(tileUrl("osm", t.z, t.x, t.y)).then(function(r){ if(!r.ok) throw new Error("http"); return r.blob(); }).then(function(b){ tilePut(key, b); });
      }).catch(function(){ self.erros++; }).then(function(){
        ativos--; self.feitos++;
        if(self.feitos % 5 === 0 || self.feitos === self.total) self.ui();
        setTimeout(prox, 40);
      });
    }
    prox(); prox();
  },
  ubatuba: function(manual){
    var self = this;
    if(!navigator.onLine){ if(manual) toast("Sem internet agora. O mapa baixa quando a internet voltar."); return; }
    var c = window.CFPrev ? CFPrev.place() : { lat: -23.433, lon: -45.083 };
    var p = this.plano(-23.62, -23.28, -45.24, -44.74, 9, 14, -23.44, -45.07);
    if(manual) toast("Baixando o mapa de Ubatuba (" + p.lista.length + " partes)...");
    this.baixar(p.lista, "Ubatuba", function(erros, total){
      if(erros > total / 2){ cfg.offlineErro = Date.now(); saveCfg(); if(manual) toast("Não consegui baixar o mapa agora. Tente com uma internet melhor."); self.ui(); return; }
      cfg.offlineUba = Date.now(); saveCfg(); self.ui();
      toast("Mapa de Ubatuba guardado: funciona sem internet.");
    });
  },
  area: function(){
    var m = MapC.map; if(!m) return;
    if(!navigator.onLine){ toast("Precisa de internet para baixar o mapa."); return; }
    var b = m.getBounds(), z = m.getZoom(), c = m.getCenter();
    var p = this.plano(b.getSouth(), b.getNorth(), b.getWest(), b.getEast(), Math.max(9, z - 3), Math.min(17, z + 2), c.lat, c.lng);
    if(p.cortado) toast("Área grande: baixando o centro dela. Para mais detalhes, aproxime o mapa e baixe de novo.");
    else toast("Baixando esta área (" + p.lista.length + " partes)...");
    this.baixar(p.lista, "esta área", function(erros, total){ toast(erros > total / 2 ? "Não consegui baixar. Verifique a internet." : "Área guardada: funciona sem internet."); });
  },
  ui: function(){
    var dl = $("mapDl");
    if(dl){
      dl.classList.toggle("on", this.rodando && screen === "mapa");
      if(this.rodando) dl.innerHTML = "Baixando mapa de " + esc(this.nome) + " para usar sem internet... " + this.feitos + "/" + this.total + "<i style='width:" + Math.round(this.feitos / Math.max(1, this.total) * 100) + "%'></i>";
    }
    var sub = $("offSub");
    if(sub) sub.textContent = this.rodando ? "Baixando... " + Math.round(this.feitos / Math.max(1, this.total) * 100) + "%" :
      cfg.offlineUba ? "Guardado em " + brDate(isoDate(new Date(cfg.offlineUba))) + ". Funciona sem internet." : "Ainda não baixado (precisa de internet uma vez).";
  }
};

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
    if(!UBA_LIMITE.contains([pl.lat, pl.lon])) pl = { lat: -23.433, lon: -45.083 };
    this.map = L.map("cfMap", { zoomControl: false, attributionControl: true, maxBounds: UBA_LIMITE, maxBoundsViscosity: 1, minZoom: 10, worldCopyJump: false }).setView([pl.lat, pl.lon], 12);
    this.base = addBase(this.map, cfg.camada || "sat");
    this.layer = L.layerGroup().addTo(this.map);
    var self = this;
    this.map.on("click", function(e){
      var menu = $("mapAddMenu").classList.contains("on") || $("mapLayMenu").classList.contains("on");
      $("mapAddMenu").classList.remove("on"); $("mapLayMenu").classList.remove("on");
      if(self.picking){ self.setPick(e.latlng.lat, e.latlng.lng); haptic(8); return; }
      if(!menu) self.toque(e.latlng);
    });
    this.map.on("contextmenu", function(e){ if(self.picking) return; haptic(25); self.fecharToque(); openSpot(null, { lat: e.latlng.lat, lon: e.latlng.lng, titulo: nearestPlace(e.latlng.lat, e.latlng.lng) || "" }); });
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
    if(f.tipo === "ponto") return false;
    if(f.tipo === "fav" && !r.fav) return false;
    if(f.pessoa && (r.pessoas || []).indexOf(f.pessoa) < 0 && !(r.capturas || []).some(function(c){ return c.quem === f.pessoa; })) return false;
    if(f.ano && (r.data || "").slice(0, 4) !== f.ano) return false;
    if(f.esp && !(r.capturas || []).some(function(c){ return c.esp === f.esp || nomePeixe(c) === f.esp; })) return false;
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
    try{ desenharExtrasMapa(self); }catch(e){}
  },
  fit: function(){
    if(!this.map) return;
    var l = this.items || [];
    if(l.length === 1) this.map.setView([l[0].lat, l[0].lon], 14);
    else if(l.length > 1) this.map.fitBounds(L.latLngBounds(l.map(function(r){ return [r.lat, r.lon]; })).pad(0.2), { maxZoom: 15 });
  },
  setLayer: function(modo){
    cfg.camada = modo; saveCfg();
    if(!this.map) return;
    var m = this.map; (this.base || []).forEach(function(l){ m.removeLayer(l); });
    this.base = addBase(m, modo);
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
  toque: function(ll){
    var self = this; this.fecharToque();
    var perto = nearestPlace(ll.lat, ll.lng), coord = ll.lat.toFixed(5) + ", " + ll.lng.toFixed(5);
    this.toqueMk = L.marker(ll, { icon: L.divIcon({ className: "", html: "<div class='mk-toque'><i></i></div>", iconSize: [30,30], iconAnchor: [15,28] }), zIndexOffset: 900 }).addTo(this.map);
    var h = "<div class='qa'><div class='qa-t'>" + (perto ? esc(perto) : "Este lugar") + "</div><div class='qa-s'>" + coord + "</div>" +
      "<button data-qa='spot'>" + I("flag") + "<span>Salvar ponto aqui<small>pesqueiro, lugar de isca...</small></span></button>" +
      "<button data-qa='reg'>" + I("rod") + "<span>Registrar pescaria aqui</span></button>" +
      "<button data-qa='prev'>" + I("wave") + "<span>Ver previsão daqui</span></button></div>";
    this.toqueMk.bindPopup(h, { maxWidth: 240, minWidth: 210, offset: [0, -22], className: "qa-pop" }).openPopup();
    haptic(8);
    this.toqueMk.on("popupclose", function(){ setTimeout(function(){ self.fecharToque(); }, 0); });
    var el = this.toqueMk.getPopup().getElement();
    if(el) el.addEventListener("click", function(e){
      var b = e.target.closest("[data-qa]"); if(!b) return;
      var a = b.getAttribute("data-qa"); self.fecharToque();
      if(a === "spot") openSpot(null, { lat: ll.lat, lon: ll.lng, titulo: perto || "" });
      else if(a === "reg") openForm(null, { lat: ll.lat, lon: ll.lng, local: perto || "" });
      else if(window.CFPrev){ CFPrev.setPlace(ll.lat, ll.lng, perto || "Ponto no mapa"); go("home"); toast("Previsão para " + (perto || "o ponto escolhido")); }
    });
  },
  fecharToque: function(){ var m = this.toqueMk; this.toqueMk = null; if(m && this.map){ try{ m.off("popupclose"); this.map.removeLayer(m); }catch(e){} } },
  startPick: function(lat, lon, cb, txt){
    this.fecharToque();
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

var ViewMap = {
  m: null,
  show: function(el, r){
    this.destroy();
    if(typeof L === "undefined" || !hasLL(r)) return;
    try{
      this.m = L.map(el, { zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false }).setView([r.lat, r.lon], 14);
      addBase(this.m, cfg.camada || "sat");
      L.marker([r.lat, r.lon], { icon: markerIcon(r.tipo, r.fav) }).addTo(this.m);
      if((r.trilha || []).length > 1){ var tl = L.polyline(r.trilha.map(function(p){ return [p[0], p[1]]; }), { color: "#e9b949", weight: 4, opacity: .9 }).addTo(this.m); this.m.fitBounds(tl.getBounds().pad(.25)); }
      var m = this.m; setTimeout(function(){ try{ m.invalidateSize(); }catch(e){} }, 300);
    }catch(e){}
  },
  destroy: function(){ if(this.m){ try{ this.m.remove(); }catch(e){} this.m = null; } }
};

var diaryFiltro = "todos", diaryBusca = "", diaryPeixe = "", diaryView = "lista";
function totalPeixes(r){ var n = 0; (r.capturas || []).forEach(function(c){ n += (+c.qtd || 0); }); return n; }
function chipsHtml(sel, attr, comPontos){
  var ch = function(v, txt, ic){ return "<button class='chip " + (sel === v ? "on" : "") + "' " + attr + "='" + v + "'>" + (ic ? I(ic) : "") + txt + "</button>"; };
  var out = ch("todos", "Tudo");
  if(comPontos) return out + ch("pesca", "Pescarias", "rod") + ch("ponto", "Pontos salvos", "flag") + ch("fav", "Favoritas", "star");
  out += ch("fav", "Favoritas", "star") + ch("fotos", "Com fotos", "camera");
  var usados = {}; listRegs().forEach(function(r){ if(r.modo) usados[r.modo] = 1; });
  MODOS.forEach(function(m){ if(usados[m[0]]) out += ch(m[0], m[1]); });
  return out;
}
function pidDe(c){ if(!c) return null; if(c.pid && CFPeixes.porId[c.pid]) return c.pid; var p = CFPeixes.achar(c.esp); return p ? p.id : null; }
function chavePeixe(c){ var p = pidDe(c); return p || "n:" + norm(c.esp); }
function nomePeixe(c){ var p = pidDe(c); return p ? CFPeixes.porId[p].nome : c.esp; }
function renderGaleria(list){
  var fotos = [];
  list.forEach(function(r){
    (r.capturas || []).forEach(function(c){ if(diaryPeixe && chavePeixe(c) !== diaryPeixe) return; (c.fotos || []).forEach(function(f){ fotos.push({ id: f, rid: r.id, rot: nomePeixe(c), cap: "<b>" + c.qtd + "× " + esc(nomePeixe(c)) + "</b>" + [c.peso ? fmtNum(c.peso, 2) + " kg" : "", c.quem ? "pego por " + esc(c.quem) : "", brDate(r.data), esc(r.local || "")].filter(Boolean).join(" · ") }); }); });
  });
  list.forEach(function(r){ (r.fotos || []).forEach(function(f){ fotos.push({ id: f, rid: r.id, rot: brDate(r.data), cap: "<b>" + esc(r.titulo || "Pescaria") + "</b>" + longDate(r.data) }); }); });
  list.forEach(function(r){ (r.paisagem || []).forEach(function(f){ fotos.push({ id: f, rid: r.id, rot: "Paisagem", cap: "<b>A paisagem do dia</b>" + longDate(r.data) + (r.local ? " · " + esc(r.local) : "") }); }); });
  if(!fotos.length){ $("diaryList").innerHTML = "<div class='empty-big'><div class='e1'>" + I("camera") + "</div><b>Nenhuma foto aqui</b>Adicione fotos do dia e de cada peixe ao registrar.</div>"; return; }
  $("diaryList").innerHTML = "<div class='gal-grid'>" + fotos.map(function(f, i){ return "<div data-gi='" + i + "' data-gfid='" + f.id + "'><span>" + esc(f.rot) + "</span></div>"; }).join("") + "</div>";
  bgFill($("diaryList"), "data-gfid");
  $("diaryList").onclick = function(e){ var g = e.target.closest("[data-gi]"); if(g) showPhotos(fotos, +g.getAttribute("data-gi")); };
}
function searchText(r){
  var s = [r.titulo, r.local, r.obs, r.causo, r.iscas, r.equip, r.categoria, (r.pessoas || []).join(" "), TIPOS[r.tipo] ? TIPOS[r.tipo].nome : ""];
  (r.capturas || []).forEach(function(c){ s.push(c.esp, c.quem, c.isca, c.obs); });
  return norm(s.join(" "));
}
function recCard(r){
  var t = TIPOS[r.tipo] || TIPOS.pesca, peixes = totalPeixes(r), tags = "", p1 = (r.capturas || []).map(pidDe).filter(Boolean)[0];
  if(r.fav) tags += "<span class='tag fav'>" + I("star", "fill") + "</span>";
  if(peixes){
    var esp = {}; (r.capturas || []).forEach(function(c){ esp[c.esp] = (esp[c.esp] || 0) + (+c.qtd || 0); });
    esp = {}; (r.capturas || []).forEach(function(c){ var n = nomePeixe(c); esp[n] = (esp[n] || 0) + (+c.qtd || 0); });
    Object.keys(esp).slice(0, 3).forEach(function(k){ tags += "<span class='tag c'>" + I("fish") + esp[k] + " " + esc(k) + "</span>"; });
  }
  if(r.categoria) tags += "<span class='tag'>" + I("tag") + esc(r.categoria) + "</span>";
  if((r.causo || "").trim()) tags += "<span class='tag'>" + I("book") + "causo</span>";
  var outros = (r.pessoas || []).filter(function(p){ return !ehDupla(p); });
  if(r.aberta) tags = "<span class='tag vivo'><i></i>ao vivo</span>" + tags;
  if(outros.length) tags += "<span class='tag p'>" + I("users") + esc(outros.slice(0,2).join(", ")) + (outros.length > 2 ? " +" + (outros.length-2) : "") + "</span>";
  if(r.nota) tags += "<span class='tag s'>" + I("star", "fill") + r.nota + "</span>";
  var who = (r.pessoas || []).filter(function(p){ return ehDupla(p); }).map(function(p){ return avatar(p); }).join("");
  var dur = fmtDur(minutos(r.hora, r.horaFim));
  return "<div class='rec' style='--c:" + t.hex + "' data-rec='" + r.id + "'>" +
    "<div class='thumb' data-th='" + (capaFoto(r) || "") + "'>" + (p1 && !capaFoto(r) ? CFPeixes.desenho(p1) : I(t.ic)) + "</div>" +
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
  var cont = {};
  listRegs().forEach(function(r){ (r.capturas || []).forEach(function(c){ var k = chavePeixe(c); if(!cont[k]) cont[k] = { n: 0, nome: nomePeixe(c), pid: pidDe(c) }; cont[k].n += (+c.qtd || 1); }); });
  var ks = Object.keys(cont).sort(function(a, b){ return cont[b].n - cont[a].n; });
  $("diaryFish").innerHTML = ks.length ? "<button class='" + (diaryPeixe ? "" : "on") + "' data-fp=''>" + I("fish") + "Todos</button>" + ks.map(function(k){ var x = cont[k]; return "<button class='" + (diaryPeixe === k ? "on" : "") + "' data-fp='" + esc(k) + "'>" + (x.pid ? CFPeixes.desenho(x.pid) : I("fish")) + esc(x.nome) + " <em>" + x.n + "</em></button>"; }).join("") : "";
  var bs = $("diaryView").querySelectorAll("[data-dv]"); for(var i=0;i<bs.length;i++) bs[i].classList.toggle("on", bs[i].getAttribute("data-dv") === diaryView);
  var q = norm(diaryBusca);
  var list = listRegs().filter(function(r){ return (diaryFiltro === "todos" || (diaryFiltro === "fav" && r.fav) || (diaryFiltro === "fotos" && regFotos(r).length) || r.modo === diaryFiltro) && (!q || searchText(r).indexOf(q) >= 0) && (!diaryPeixe || (r.capturas || []).some(function(c){ return chavePeixe(c) === diaryPeixe; })); });
  if(diaryView === "fotos"){ $("diaryMemory").innerHTML = ""; renderGaleria(list); return; }
  if(diaryView === "dias"){ $("diaryMemory").innerHTML = ""; renderPaisagens(list); return; }
  var hoje = new Date(), md = "-" + p2(hoje.getMonth()+1) + "-" + p2(hoje.getDate());
  var mems = listRegs().filter(function(r){ return r.data && r.data.slice(4) === md && r.data.slice(0,4) !== String(hoje.getFullYear()); });
  $("diaryMemory").innerHTML = (!q && !diaryPeixe && diaryFiltro === "todos" && mems.length) ? "<div class='tl-month'>" + I("sparkle", "i-xs") + " Neste dia, em outros anos</div>" + mems.map(function(r){ return recCard(r).replace("class='rec'", "class='rec memory'"); }).join("") : "";
  if(!list.length){
    $("diaryList").innerHTML = "<div class='empty-big'>" + (q || diaryFiltro !== "todos" || diaryPeixe ? "<div class='e1'>" + I(q ? "search" : "book") + "</div>" : "<div class='scene'>" + CFChar.casal("esperando", look("Stefani"), look("Fernando")) + "</div>") + "<b>" + (q ? "Nada encontrado" : diaryFiltro !== "todos" || diaryPeixe ? "Nada aqui ainda" : "O diário está vazio") + "</b>" + (q ? "Tente outra palavra." : "Toque no + lá embaixo para registrar a primeira pescaria de vocês.") + "</div>";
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

var F = null;
var DRAFT_KEY = "cf_rascunho";
function speciesNames(){
  var out = PEIXES_UBA.slice();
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
function pessoasTodas(){
  var o = dupla();
  Object.keys(regs).forEach(function(k){ var r = regs[k]; if(r && r.tipo === "pessoa" && !r.apagado && r.nome && o.indexOf(r.nome) < 0) o.push(r.nome); });
  (cfg.familia || []).forEach(function(n){ if(o.indexOf(n) < 0 && !(regs["pessoa-" + slugPessoa(n)] || {}).apagado) o.push(n); });
  return o;
}
function collectForm(){
  if(!F) return;
  F.titulo = $("fTitulo").value.trim(); F.data = $("fData").value; F.hora = $("fHora").value; F.horaFim = $("fHoraFim").value;
  F.local = $("fLocal").value.trim(); F.iscas = $("fIscas").value.trim(); F.equip = $("fEquip").value.trim();
  F.obs = $("fObs").value.trim();
  F.causo = $("fCauso") ? $("fCauso").value.trim() : (F.causo || ""); F.limpo = $("fLimpo") ? !!$("fLimpo").checked : !!F.limpo;
  F.gastos = { isca: num($("fGIsca").value) || 0, comb: num($("fGComb").value) || 0, equip: num($("fGEquip").value) || 0, outros: num($("fGOutros").value) || 0 };
  F.gasto = F.gastos.isca + F.gastos.comb + F.gastos.equip + F.gastos.outros || null;
  F.dia = ($("fDia").value || "").trim();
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
    pessoas: dupla(), modo: "praia", capturas: [], iscas: "", equip: "", clima: [], categoria: "", nota: 0, fotos: [], obs: "",
    gasto: null, fav: false, cond: null, criado: Date.now(), autor: cfg.dono || "", _novo: true };
  if(preset) for(var k in preset) r[k] = preset[k];
  return r;
}
function fillForm(r, gps){
  F = r;
  F.capturas = F.capturas || []; F.clima = F.clima || []; F.fotos = F.fotos || []; F.pessoas = F.pessoas || []; F.paisagem = F.paisagem || [];
  $("fDia").value = F.dia || "";
  ordemPaisagem();
  $("formTitle").textContent = F._novo ? "Nova pescaria" : "Editar pescaria";
  $("fTitulo").value = F.titulo || ""; $("fData").value = F.data || ""; $("fHora").value = F.hora || ""; $("fHoraFim").value = F.horaFim || "";
  $("fLocal").value = F.local || ""; $("fIscas").value = F.iscas || ""; $("fEquip").value = F.equip || "";
  $("fObs").value = F.obs || ""; if($("fCauso")) $("fCauso").value = F.causo || ""; if($("fLimpo")) $("fLimpo").checked = !!F.limpo; var gg = gastosDe(F), vz = function(v){ return v ? v : ""; }; $("fGIsca").value = vz(gg.isca); $("fGComb").value = vz(gg.comb); $("fGEquip").value = vz(gg.equip); $("fGOutros").value = vz(gg.outros);
  renderFormEquips();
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
  $("fTitulo").placeholder = "Ex: Pescaria no costão da Vermelha";
  $("fPessoas").innerHTML = pessoasTodas().map(function(p){ return "<button class='pchip " + (F.pessoas.indexOf(p) >= 0 ? "on" : "") + "' data-pes='" + esc(p) + "'>" + avatar(p) + esc(apelidoDe(p) || p) + "</button>"; }).join("") + "<button class='pchip add' id='fAddPes'>" + I("plus") + "pessoa</button>";
  $("fModo").innerHTML = MODOS.map(function(m){ return "<button class='pchip " + (F.modo === m[0] ? "on" : "") + "' data-modo='" + m[0] + "'>" + m[1] + "</button>"; }).join("");
  $("fClima").innerHTML = CLIMA.map(function(c){ return "<button class='pchip " + (F.clima.indexOf(c[0]) >= 0 ? "on" : "") + "' data-cli='" + c[0] + "'>" + I(c[2]) + c[1] + "</button>"; }).join("");
  $("fCapturas").innerHTML = F.capturas.map(function(c, i){ return catchRow(c, i, true); }).join("") + (F.escapes || []).map(function(x, i){ return "<div class='catch esc' data-esc='" + i + "'><div class='cth'>" + (x.pid ? CFPeixes.desenho(x.pid) : I("fish")) + "</div><div class='ci'><b>Escapou: " + esc(x.pid ? CFPeixes.porId[x.pid].nome : x.esp) + "</b><div class='cic'>" + (x.hora ? "<span>" + I("clock") + x.hora + "</span>" : "") + "<span>não conta como pescado</span></div></div><span class='cgo'>" + I("trash", "i-xs") + "</span></div>"; }).join("");
  bgFill($("fCapturas"), "data-cth");
  $("fNota").innerHTML = [1,2,3,4,5].map(function(n){ return "<button data-nota='" + n + "' class='" + (F.nota >= n ? "on" : "") + "'>" + I("star") + "</button>"; }).join("");
  $("fFav").classList.toggle("on", !!F.fav); $("fFav").querySelector("span").textContent = F.fav ? "Favorito" : "Marcar";
  renderFotos(); renderPaisagemForm(); renderLoc(); renderCond();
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
  var pid = pidDe(c);
  return "<div class='catch' data-ci='" + i + "'><div class='cth' data-cth='" + (nf ? c.fotos[0] : "") + "'>" + (pid && !nf ? CFPeixes.desenho(pid) : I("fish")) + (nf > 1 ? "<em>" + nf + "</em>" : "") + "</div>" +
    "<div class='ci'><b>" + c.qtd + "× " + esc(pid ? CFPeixes.porId[pid].nome : c.esp) + "</b><div class='cic'>" + det.join("") + "</div>" + (c.obs ? "<small>" + esc(c.obs) + "</small>" : "") + "</div>" +
    (editavel ? "<span class='cgo'>" + I("edit", "i-xs") + "</span>" : (nf ? "<span class='cgo'>" + I("camera", "i-xs") + "</span>" : "")) + "</div>";
}
/* condições do dia da pescaria: calcula com a previsão baixada ou busca no histórico (dias que já passaram) */
function regTempos(r){
  var ms = new Date((r.data || isoDate(new Date())) + "T" + (r.hora || "12:00") + ":00").getTime(), mf = null;
  if(r.inicio && r.aberta === false) ms = r.inicio;
  var mn = minutos(r.hora, r.horaFim); if(mn) mf = ms + mn * 60000;
  return { ms: ms, fim: mf };
}
function condDoReg(r){
  var T = regTempos(r), c = null;
  try{ if(CFPrev.temHora(T.ms)){ c = CFPrev.condCompleta(T.ms, T.fim); return Promise.resolve(c); } }catch(e){}
  if(T.ms > Date.now() - 3600000 || !navigator.onLine) return Promise.resolve(null);
  var pl = CFPrev.place(), la = hasLL(r) ? r.lat : pl.lat, lo = hasLL(r) ? r.lon : pl.lon;
  return CFPrev.condHistorico(la, lo, T.ms, T.fim).catch(function(){ return null; });
}
function condTem(c){ return !!(c && (c.temp !== undefined && c.temp !== null)); }
var condBusca = {};
function renderCond(){
  var r = { data: $("fData").value, hora: $("fHora").value, horaFim: $("fHoraFim").value, lat: F.lat, lon: F.lon }, T = regTempos(r), chave = T.ms + "|" + T.fim;
  var c = null; try{ if(CFPrev.temHora(T.ms)) c = CFPrev.condCompleta(T.ms, T.fim); }catch(e){}
  if(condTem(c)) F.cond = c; else if(F._novo || !F.cond){ try{ F.cond = CFPrev.conditions(T.ms); }catch(e){ F.cond = null; } }
  $("fCond").innerHTML = condHtml(F.cond || {});
  var nota = $("fCondNote");
  if(condTem(F.cond)) nota.textContent = F.cond.fonte === "historico" ? "Preenchido com o histórico do tempo daquele dia." : "Preenchido sozinho com a previsão de " + (window.CFPrev ? CFPrev.place().nome : "") + " para essa data e hora.";
  else if(T.ms < Date.now() - 3600000 && navigator.onLine){
    nota.textContent = "Buscando o tempo desse dia no histórico...";
    if(condBusca.chave === chave) return; condBusca.chave = chave;
    condDoReg(r).then(function(c2){
      if(!F || condBusca.chave !== chave) return;
      if(condTem(c2)){ F.cond = c2; $("fCond").innerHTML = condHtml(c2); nota.textContent = "Preenchido com o histórico do tempo daquele dia."; }
      else nota.textContent = "Não achei o tempo desse dia. Só a lua foi calculada.";
    });
  }
  else nota.textContent = "Sem previsão baixada para essa data. Só a lua foi calculada; com internet, o app busca o tempo daquele dia.";
}
function condHtml(x){
  var cell = function(ic, l, v){ return "<div><small>" + I(ic) + l + "</small><b>" + v + "</b></div>"; };
  var ok = function(v){ return v !== undefined && v !== null; };
  var mare = x.mare ? x.mare + (ok(x.coef) ? " · " + x.coef : "") : "--";
  return cell("wave", "Maré", mare) + cell("wave", "Ondas", ok(x.onda) ? fmtNum(x.onda, 1) + " m" : "--") + cell("wind", "Vento", ok(x.vento) ? fmtNum(x.vento) + " km/h " + (x.ventoDir ? x.ventoDir.split(" ")[0] : "") : "--") +
    cell("drop", "Água", ok(x.agua) ? fmtNum(x.agua, 1) + "°" : "--") + cell("thermo", "Ar", ok(x.temp) ? fmtNum(x.temp) + "°" : "--") + cell("moon", "Lua", x.lua ? x.lua.replace("Lua ", "") + (x.luaIlum !== undefined ? " " + x.luaIlum + "%" : "") : "--");
}
var CEU_COD = function(c){ return c >= 95 ? "trovoada" : c >= 80 ? "pancadas de chuva" : c >= 61 ? "chuva" : c >= 51 ? "garoa" : c >= 45 ? "neblina" : c === 3 ? "nublado" : c === 2 ? "parcialmente nublado" : c === 1 ? "poucas nuvens" : c === 0 ? "céu limpo" : ""; };
function condCeu(x){
  if(x.codigo !== undefined && x.codigo !== null){ var t = CEU_COD(x.codigo); if(t) return t; }
  if(x.chuvaMm >= 0.3) return "chuva"; if(x.nuvens === undefined || x.nuvens === null) return "";
  return x.nuvens < 20 ? "céu limpo" : x.nuvens < 60 ? "parcialmente nublado" : "nublado";
}
/* uma frase com o principal, para bater o olho */
function condResumo(x){
  var o = [], ok = function(v){ return v !== undefined && v !== null && isFinite(v); };
  if(x.mare) o.push("maré " + String(x.mare).toLowerCase() + (x.coefTxt ? " (" + x.coefTxt.replace("maré ", "") + ")" : ""));
  if(ok(x.onda)) o.push("mar " + fmtNum(x.onda, 1) + " m");
  if(ok(x.vento)) o.push("vento " + Math.round(x.vento) + " km/h" + (x.ventoDir ? " " + x.ventoDir.split(" ")[0] : ""));
  var ceu = condCeu(x); if(ceu) o.push(ceu);
  if(ok(x.temp)) o.push(Math.round(x.temp) + "°");
  if(x.lua) o.push(String(x.lua).toLowerCase());
  return o.join(" · ");
}
function condTudoHtml(x){
  var ok = function(v){ return v !== undefined && v !== null && (typeof v !== "number" || isFinite(v)); }, n1 = function(v){ return fmtNum(v, 1); }, g = [];
  var grupo = function(t, ic, l){ l = l.filter(function(q){ return q[1] !== null && q[1] !== "" && q[1] !== undefined; }); if(l.length) g.push("<div class='ct-g'><div class='ct-t'>" + I(ic, "i-xs") + t + "</div>" + l.map(function(q){ return "<div class='ct-l'><span>" + q[0] + "</span><b>" + q[1] + "</b></div>"; }).join("") + "</div>"); };
  var ceu = condCeu(x);
  grupo("Tempo", "sun", [
    ["Céu", ceu ? ceu.charAt(0).toUpperCase() + ceu.slice(1) : null],
    ["Temperatura", ok(x.temp) ? Math.round(x.temp) + "°" + (ok(x.sens) && Math.abs(x.sens - x.temp) >= 2 ? " (sensação " + Math.round(x.sens) + "°)" : "") : null],
    ["Umidade", ok(x.umid) ? Math.round(x.umid) + "%" : null],
    ["Vento", ok(x.vento) ? Math.round(x.vento) + " km/h" + (x.ventoDir ? " de " + x.ventoDir.split(" ")[0] : "") + (ok(x.rajada) ? ", rajadas " + Math.round(x.rajada) : "") : null],
    ["Chuva na hora", ok(x.chuvaMm) ? (x.chuvaMm >= 0.1 ? n1(x.chuvaMm) + " mm" : "não choveu") + (ok(x.chuva) && x.fonte !== "historico" ? " (chance " + Math.round(x.chuva) + "%)" : "") : ok(x.chuva) ? "chance " + Math.round(x.chuva) + "%" : null],
    ["Chuva nas 24 h antes", ok(x.chuva24) ? n1(x.chuva24) + " mm" : null],
    ["Chuva no dia", ok(x.chuvaDia) ? n1(x.chuvaDia) + " mm" : null],
    ["Pressão", ok(x.pressao) ? Math.round(x.pressao) + " hPa" + (ok(x.pressao3) ? (x.pressao3 <= -1 ? ", caindo" : x.pressao3 >= 1 ? ", subindo" : ", estável") : "") : null],
    ["Visibilidade", ok(x.visib) ? n1(x.visib) + " km" : null]]);
  grupo("Mar", "wave", [
    ["Ondas", ok(x.onda) ? n1(x.onda) + " m" + (ok(x.ondaPer) ? " a cada " + Math.round(x.ondaPer) + " s" : "") + (x.ondaDir ? ", de " + x.ondaDir : "") : null],
    ["Ondulação (swell)", ok(x.swell) ? n1(x.swell) + " m" + (ok(x.swellPer) ? " a cada " + Math.round(x.swellPer) + " s" : "") : null],
    ["Água do mar", ok(x.agua) ? n1(x.agua) + "°" : null],
    ["Correnteza", ok(x.corrente) ? n1(x.corrente) + " km/h" + (x.correnteDir ? " para " + x.correnteDir : "") : null]]);
  grupo("Maré", "wave", [
    ["Na hora", x.mareFase ? x.mareFase + (ok(x.mareNivel) ? " (" + fmtNum(x.mareNivel, 2) + " m)" : "") : x.mare || null],
    ["Coeficiente", ok(x.coef) ? x.coef + " · " + x.coefTxt : null],
    ["Cheias", (x.mares || []).filter(function(m){ return m.tipo === "alta"; }).map(function(m){ return hm(new Date(m.t)); }).join(" e ") || null],
    ["Secas", (x.mares || []).filter(function(m){ return m.tipo !== "alta"; }).map(function(m){ return hm(new Date(m.t)); }).join(" e ") || null],
    ["Próxima virada", x.proxMare ? (x.proxMare.tipo === "alta" ? "cheia às " : "seca às ") + hm(new Date(x.proxMare.t)) : null]]);
  grupo("Sol e lua", "moon", [
    ["Lua", x.lua ? x.lua + (ok(x.luaIlum) ? ", " + x.luaIlum + "% iluminada" : "") : null],
    ["Período", x.periodo || null],
    ["Sol", x.nascer ? "nasceu " + x.nascer + ", se pôs " + x.por : null],
    ["Atividade solunar", x.solunar || null],
    ["Nota da pesca", ok(x.nota) ? Math.round(x.nota) + (x.notaTxt ? " (" + String(x.notaTxt).toLowerCase() + ")" : "") : null]]);
  var d = x.durante;
  if(d) grupo("Durante a pescaria" + (d.horas ? " (" + fmtNum(d.horas, 1) + " h)" : ""), "clock", [
    ["Vento", ok(d.ventoMin) ? (Math.round(d.ventoMin) === Math.round(d.ventoMax) ? Math.round(d.ventoMin) : Math.round(d.ventoMin) + " a " + Math.round(d.ventoMax)) + " km/h" : null],
    ["Ondas", ok(d.ondaMin) ? (n1(d.ondaMin) === n1(d.ondaMax) ? n1(d.ondaMin) : n1(d.ondaMin) + " a " + n1(d.ondaMax)) + " m" : null],
    ["Chuva", ok(d.chuvaMm) ? (d.chuvaMm >= 0.1 ? n1(d.chuvaMm) + " mm" : "não choveu") : null],
    ["Maré no fim", d.mareFim || null],
    ["Nota", ok(d.notaMed) ? "média " + d.notaMed + ", melhor " + d.notaMax : null]]);
  return g.join("");
}
function condSecHtml(r){
  var x = r.cond || {}, tem = condTem(x), h = "<div class='sec-t'>" + I("wave") + "Condições do dia</div><div id='vCond'>";
  if(!tem && !x.lua) return h + "<div class='note' style='font-style:normal;'>Sem dados do tempo para esse dia.</div></div>";
  if(tem) h += "<div class='cond-res'>" + esc(condResumo(x)) + "</div>";
  h += "<div class='cond'>" + condHtml(x) + "</div>";
  if(tem && x.v === 2) h += "<details class='cond-mais'><summary>" + I("down", "i-xs") + "Ver todas as condições</summary><div class='ct'>" + condTudoHtml(x) + "</div></details>";
  try{
    if(tem && totalPeixes(r) && (r.nota >= 4 || r.fav || totalPeixes(r) >= 3)){
      var pa = CFPrev.parecido(x);
      if(pa) h += "<div class='cond-par'>" + I("calendar", "i-xs") + "<span>Dia parecido vem aí: <b>" + esc(diaSemanaCurto(pa.t)) + " às " + hm(new Date(pa.t)) + "</b> (mar " + fmtNum(pa.onda, 1) + " m, vento " + Math.round(pa.vento) + " km/h)</span></div>";
    }
  }catch(e){}
  h += "<div class='cond-fonte'>" + (!tem ? "Só a lua: o tempo desse dia ainda não foi buscado." : x.fonte === "historico" ? "Do histórico do tempo daquele dia (Open-Meteo)." : "Da previsão do dia, salva quando a pescaria foi registrada.") + "</div>";
  return h + "</div>";
}
function diaSemanaCurto(t){ var d = new Date(t), hoje = new Date(); hoje.setHours(0, 0, 0, 0); var dd = Math.round((new Date(d).setHours(0, 0, 0, 0) - hoje.getTime()) / 86400000); return dd === 0 ? "hoje" : dd === 1 ? "amanhã" : ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][d.getDay()]; }
/* pescarias antigas ou sem o tempo completo: busca uma vez e guarda, sem marcar como editada */
var condTentou = {};
function condAtualizar(id){
  var r = regs[id]; if(!r || r.aberta || r.tipo !== "pesca" || condTentou[id]) return;
  var c0 = r.cond || {}; if(c0.v === 2 && condTem(c0)) return;
  condTentou[id] = 1;
  condDoReg(r).then(function(c){
    if(!condTem(c)) return;
    var x = copiaReg(regs[id]); if(!x) return;
    x.cond = c; x.alterado = Date.now(); lastChange = x.alterado;
    try{ localStorage.setItem("cf_lastChange", String(lastChange)); }catch(e){}
    regs[id] = x;
    dbPutRegs([x]).then(function(){ try{ Sync.pushLive([x]); }catch(e){} });
    if(viewId === id && $("vCond")){ var box = $("vCond"), tmp = document.createElement("div"); tmp.innerHTML = condSecHtml(x); var nb = tmp.querySelector("#vCond"); if(nb) box.innerHTML = nb.innerHTML; }
  });
}
function photoGrid(ids, delAttr, addId){
  return ids.map(function(id, i){ return "<div class='ph' data-fid='" + id + "'><button " + delAttr + "='" + i + "'>" + I("close", "i-xs") + "</button></div>"; }).join("") +
    "<div class='ph add' id='" + addId + "'><span>" + I("camera") + "</span></div>";
}
function renderFotos(){ $("fFotos").innerHTML = photoGrid(F.fotos, "data-delf", "fAddFoto"); bgFill($("fFotos"), "data-fid"); }

var C = null, Cidx = -1;
function openCatch(i){
  if(!F._aoVivo) collectForm();
  Cidx = i;
  C = i >= 0 ? JSON.parse(JSON.stringify(F.capturas[i])) : { esp: "", qtd: 1, peso: null, tam: null, quem: cfg.dono && F.pessoas.indexOf(cfg.dono) >= 0 ? cfg.dono : "", isca: "", hora: hm(new Date()), obs: "", solto: false, fotos: [] };
  C.fotos = C.fotos || [];
  C.pid = pidDe(C);
  $("cEsp").value = "";
  renderEspChips();
  $("cQtd").value = C.qtd || 1; $("cPeso").value = C.peso || ""; $("cTam").value = C.tam || ""; $("cIsca").value = C.isca || "";
  $("cHora").value = C.hora || ""; $("cObs").value = C.obs || ""; $("cSolto").checked = !!C.solto;
  if($("cEscapou")){ $("cEscapou").checked = false; $("cEscRow").style.display = i >= 0 ? "none" : ""; }
  $("cTitle").textContent = i >= 0 ? "Editar peixe" : "Peixe pescado";
  $("cSave").textContent = i >= 0 ? "SALVAR PEIXE" : "ADICIONAR";
  $("cDel").style.display = i >= 0 ? "flex" : "none";
  renderCatchSheet();
  openSheet("sheetCatch");
  $("sheetCatch").querySelector(".sheet-body").scrollTop = 0;
}
function renderEspChips(){
  var p = C && C.pid ? CFPeixes.porId[C.pid] : null;
  $("cEspSel").className = "esp-sel" + (C && (C.pid || C.esp) ? "" : " vazio");
  $("cEspSel").innerHTML = p ? "<div class='es-svg'>" + CFPeixes.desenho(p.id) + "</div><div><b>" + esc(p.nome) + "</b><small>" + esc(p.sci) + "</small></div>" :
    (C && C.esp ? "<div class='es-svg'>" + I("fish") + "</div><div><b>" + esc(C.esp) + "</b><small>Nome escrito por vocês</small></div>" : "Escolha o peixe abaixo ou escreva o nome");
  var q = norm($("cEsp").value);
  var cont = {}; listRegs().forEach(function(r){ (r.capturas || []).forEach(function(c){ var k = pidDe(c); if(k) cont[k] = (cont[k] || 0) + (+c.qtd || 1); }); });
  var freq = Object.keys(cont).sort(function(a, b){ return cont[b] - cont[a]; }).slice(0, 6);
  var todos = CFPeixes.lista.filter(function(x){ return freq.indexOf(x.id) < 0; });
  var ok = function(x){ return !q || norm(x.nome).indexOf(q) >= 0 || norm(x.outros || "").indexOf(q) >= 0; };
  var card = function(x, cls){ return "<button class='" + (C && C.pid === x.id ? "on " : "") + (cls || "") + "' data-pid='" + x.id + "'>" + CFPeixes.desenho(x.id) + esc(x.nome) + "</button>"; };
  var h = "", f1 = freq.map(function(id){ return CFPeixes.porId[id]; }).filter(ok), f2 = todos.filter(ok);
  if(f1.length) h += "<div class='sep'>Mais pescados por vocês</div>" + f1.map(function(x){ return card(x, "fr"); }).join("");
  if(f2.length) h += "<div class='sep'>" + (q ? "Na biblioteca" : "Peixes de Ubatuba") + "</div>" + f2.map(function(x){ return card(x); }).join("");
  var digitado = $("cEsp").value.trim();
  if(digitado && !f1.concat(f2).some(function(x){ return norm(x.nome) === q; })) h += "<button class='novo' data-novo='1'>" + I("plus") + " Usar o nome \"" + esc(digitado) + "\"</button>";
  $("cEspChips").innerHTML = h;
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
    else if(b.id === "fAddPes"){ collectForm(); openPessoa(null, function(v){ if(F && F.pessoas.indexOf(v) < 0) F.pessoas.push(v); if(F) renderForm(); }); }
    else if(b.hasAttribute("data-modo")){ F.modo = b.getAttribute("data-modo"); renderForm(); }
    else if(b.hasAttribute("data-cat")){ var c = b.getAttribute("data-cat"); F.categoria = F.categoria === c ? "" : c; renderForm(); }
    else if(b.hasAttribute("data-cli")){ var k = b.getAttribute("data-cli"), j = F.clima.indexOf(k); if(j >= 0) F.clima.splice(j, 1); else F.clima.push(k); renderForm(); }
    else if(b.hasAttribute("data-ci")){ openCatch(+b.getAttribute("data-ci")); return; }
    else if(b.hasAttribute("data-esc")){ var ie = +b.getAttribute("data-esc"), ve = F.escapes.splice(ie, 1)[0]; renderForm(); saveDraft(); toast("Escapou removido.", "DESFAZER", function(){ if(F){ F.escapes.splice(ie, 0, ve); renderForm(); saveDraft(); } }); return; }
    else if(b.hasAttribute("data-nota")){ var n = +b.getAttribute("data-nota"); F.nota = F.nota === n ? 0 : n; renderForm(); haptic(); }
    else if(b.hasAttribute("data-delf")){ F.fotos.splice(+b.getAttribute("data-delf"), 1); renderFotos(); e.stopPropagation(); }
    else if(b.id === "fAddFoto"){ $("fFotoInput").click(); return; }
    else if(b.id === "fAddPais"){ $("fPaisInput").click(); return; }
    else if(b.hasAttribute("data-delp")){ F.paisagem.splice(+b.getAttribute("data-delp"), 1); renderPaisagemForm(); e.stopPropagation(); }
    else if(b.id === "fFav"){ F.fav = !F.fav; renderForm(); haptic(); }
    else return;
    saveDraft();
  });
  $("fData").addEventListener("change", function(){ if(F) renderCond(); });
  $("fHora").addEventListener("change", function(){ if(F) renderCond(); });
  $("fHoraFim").addEventListener("change", function(){ if(F) renderCond(); });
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
  $("fPaisInput").addEventListener("change", function(){
    var files = Array.prototype.slice.call(this.files || []); this.value = "";
    addPhotos(files, function(id){ if(F){ F.paisagem.push(id); renderPaisagemForm(); saveDraft(); } });
  });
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
  $("cEsp").addEventListener("input", renderEspChips);
  $("cEspChips").addEventListener("click", function(e){
    var b = e.target.closest("[data-pid], [data-novo]"); if(!b || !C) return;
    if(b.hasAttribute("data-pid")){ C.pid = b.getAttribute("data-pid"); C.esp = CFPeixes.porId[C.pid].nome; }
    else{ var n = $("cEsp").value.trim().replace(/\s+/g, " "); C.esp = n.charAt(0).toUpperCase() + n.slice(1); var a = CFPeixes.achar(C.esp); C.pid = a ? a.id : null; }
    $("cEsp").value = ""; renderEspChips(); haptic();
    $("sheetCatch").querySelector(".sheet-body").scrollTop = 0;
  });
  $("cSave").addEventListener("click", function(){
    var dig = $("cEsp").value.trim().replace(/\s+/g, " ");
    if(!C.esp && dig){ C.esp = dig.charAt(0).toUpperCase() + dig.slice(1); var ac = CFPeixes.achar(C.esp); C.pid = ac ? ac.id : null; }
    if(!C.esp){ toast("Escolha o peixe ou escreva o nome."); $("cEsp").focus(); return; }
    if(C.pid) C.esp = CFPeixes.porId[C.pid].nome; C.qtd = Math.max(1, Math.round(num($("cQtd").value) || 1)); C.peso = num($("cPeso").value); C.tam = num($("cTam").value);
    C.isca = $("cIsca").value.trim(); C.hora = $("cHora").value; C.obs = $("cObs").value.trim(); C.solto = $("cSolto").checked;
    /* escapou: fica anotado à parte, não conta como peixe pescado */
    if(Cidx < 0 && $("cEscapou") && $("cEscapou").checked){
      var E = { pid: C.pid || null, esp: C.esp, hora: C.hora, obs: C.obs, t: Date.now() }, msgE = "Escapou " + (C.pid ? "um " + CFPeixes.porId[C.pid].nome.toLowerCase() : C.esp.toLowerCase()) + ". A figurinha rasgada entra no álbum.";
      (F.escapes = F.escapes || []).push(E);
      if(F._aoVivo){ var rvE = F; F = null; C = null; delete rvE._aoVivo; closeSheet("sheetCatch"); salvarVivo(rvE).then(function(){ toast(msgE); }); return; }
      C = null; closeSheet("sheetCatch"); renderForm(); saveDraft(); haptic(20); toast(msgE); return;
    }
    if(Cidx < 0 && !C.cid) C.cid = newId("c");
    if(Cidx >= 0) F.capturas[Cidx] = C; else F.capturas.push(C);
    if(F._aoVivo){
      var rv = F, cv = C; F = null; C = null; delete rv._aoVivo;
      var antesV = colecaoPids(rv.id), pv = pidDe(cv);
      closeSheet("sheetCatch"); haptic(25);
      salvarVivo(rv).then(function(){ if(pv && !antesV[pv]) celebrar(rv, [pv]); else toast(cv.qtd + "× " + cv.esp + " às " + (cv.hora || hm(new Date())) + "."); setTimeout(checkMetas, 2800); });
      return;
    }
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
      F.titulo = "Pescaria" + (F.local ? " em " + F.local : "");
    }
    F.ts = new Date(F.data + "T" + (F.hora || "12:00") + ":00").getTime();
    F.tipo = "pesca";
    var novo = F._novo; delete F._novo;
    var r = F; F = null; clearDraft();
    var antes = colecaoPids(r.id), novosPx = [], ofA = null; try{ if(novo) ofA = Ofertas.antesDeSalvar(r); }catch(e){}
    (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p && !antes[p] && novosPx.indexOf(p) < 0) novosPx.push(p); });
    saveLocal(r).then(function(){
      closeSheet("sheetForm");
      var ib = novo ? iscaUsada(r) : null;
      if(ib) toast("Registrado! Tirar 1 " + unSing(ib.e.un) + " de " + ib.x.nome.toLowerCase() + " da caixa de iscas?", "TIRAR", function(){ salvarEstoque(ib.x.id, { qtd: Math.max(0, ib.e.qtd - 1) }).then(function(){ toast("Caixa de iscas: " + fmtQtd(Math.max(0, ib.e.qtd - 1), ib.e.un) + " de " + ib.x.nome.toLowerCase() + "."); }); });
      else toast(novo ? "Registrado!" + (Sync.pertoNome() ? " Enviando para " + Sync.pertoNome() + "..." : "") : "Alterações salvas.");
      haptic(30);
      if(sheetStack.indexOf("sheetView") >= 0) openView(r.id);
      if(novo) try{ Gestos.voaDiario(); }catch(e){}
      var pk = false; try{ pk = CF.album && CF.album.pacote(r, novo); }catch(e){}
      if(!pk){ if(novosPx.length) celebrar(r, novosPx); else if(novo && totalPeixes(r)) celebrar(r); try{ if(CF.album) CF.album.avisarNovidades(); }catch(e){} }
      try{ Ofertas.depoisDeSalvar(r, ofA); }catch(e){}
      setTimeout(checkMetas, novosPx.length || (novo && totalPeixes(r)) ? 2800 : 300);
    });
  });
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
    (function(){ var s = SP, copia = JSON.parse(JSON.stringify(regs[s.id] || s)); SP = null; saveLocal({ id: s.id, tipo: "ponto", apagado: true }).then(function(){ closeSheet("sheetSpot"); closeSheet("sheetPlaceInfo"); toast("Ponto apagado.", "DESFAZER", function(){ saveLocal(copia).then(function(){ toast("Ponto de volta."); }); }); }); })();
  });
}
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
  var h = r.aberta ? "<div class='vv-banner'><span class='vv-live'><i></i>AO VIVO</span><b>Em andamento há " + duracaoTxt(Date.now() - inicioDe(r)) + "</b><div class='vv-acoes'><button data-vivo='peixe'>" + I("fish") + "<span>Peixe</span></button><button data-vivo='midia'>" + I("camera") + "<span>Foto / vídeo</span></button><button data-vivo='nota'>" + I("edit") + "<span>Anotação</span></button><button data-vivo='fim'>" + I("check") + "<span>Finalizar</span></button></div></div>" : "";
  var hDia = diaHtml(r, true);
  if((r.notas || []).length) hDia += "<div class='sec-t'>" + I("edit") + "Anotações do dia</div>" + notasHtml(r);
  var hGal = (r.fotos || []).length > 1 ? "<div class='gal'>" + r.fotos.map(function(f, i){ return "<div data-gal='" + i + "' data-gid='" + f + "'></div>"; }).join("") + "</div>" : "";
  var chips = [];
  if(r.pessoas && r.pessoas.length) r.pessoas.forEach(function(p){ chips.push("<span class='pchip on'>" + avatar(p) + esc(p) + "</span>"); });
  if(r.fav) chips.push("<span class='tag fav'>" + I("star", "fill") + "Favorito</span>");
  if(r.categoria) chips.push("<span class='tag'>" + I("tag") + esc(r.categoria) + "</span>");
  if(!(r.paisagem || []).length && !r.dia) (r.clima || []).forEach(function(k){ var c = CLIMA.filter(function(x){ return x[0] === k; })[0]; if(c) chips.push("<span class='tag'>" + I(c[2]) + c[1] + "</span>"); });
  var hTopo = chips.length ? "<div class='v-quem'>" + chips.join("") + "</div>" : "";
  h += hTopo + hGal;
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
    h += condSecHtml(r);
  }
  h += hDia;
  if(r.nota) h += "<div class='sec-t'>" + I("star") + "Como foi</div><div class='stars'>" + stars(r.nota) + "</div>";
  if(r.gasto) h += "<div class='sec-t'>" + I("money") + "Gastos</div><div style='font-weight:800;'>" + money(r.gasto) + "</div>";
  if(r.obs) h += "<div class='sec-t'>" + I("edit") + "Anotações</div><div class='v-obs'>" + esc(r.obs) + "</div>";
  try{ h += CF.caicara.viewExtra(r); }catch(e){}
  if(hasLL(r)) h += "<div class='sec-t'>" + I("pin") + "Onde</div><div class='minimap' id='vMap'></div>";
  h += "<div class='v-actions v-a4'>" +
    "<button data-va='edit'>" + I("edit") + "Editar</button>" +
    "<button data-va='fav' class='fav " + (r.fav ? "on" : "") + "'>" + I("star") + (r.fav ? "Favorito" : "Favoritar") + "</button>" +
    "<button data-va='share'>" + I("share") + "Enviar</button>" +
    (totalPeixes(r) ? "<button data-va='post'>" + I("camera") + "Post</button>" : "<button data-va='dup'>" + I("copy") + "Repetir</button>") + "</div>" +
    "<details class='v-mais'><summary>" + I("down", "i-xs") + "Mais opções</summary><div class='v-actions'>" +
    (totalPeixes(r) ? "<button data-va='dup'>" + I("copy") + "Repetir</button>" : "") +
    "<button data-va='pdf' class='pdf'>" + I("book") + "Memória PDF</button>" +
    "<button data-va='nav'" + (hasLL(r) ? "" : " disabled style='opacity:.4'") + ">" + I("nav") + "Ir até lá</button>" +
    "<button data-va='del' class='del'>" + I("trash") + "Apagar</button></div></details>";
  h += "<div class='v-by'>Registrado por " + esc(r.autor || r.porQuem || "—") + (r.porQuem && r.porQuem !== r.autor ? " · editado por " + esc(r.porQuem) : "") + "</div>";
  var vb = $("vBody"); vb.innerHTML = h; vb.scrollTop = 0;
  bgFill(vb, "data-gid"); bgFill(vb, "data-cth"); bgFill(vb, "data-fid");
  openSheet("sheetView");
  if($("vMap")) setTimeout(function(){ ViewMap.show($("vMap"), r); }, 280);
  if(r.tipo === "pesca") setTimeout(function(){ condAtualizar(id); }, 400);
}
CF.openView = openView;
function shareText(r){
  var t = TIPOS[r.tipo] || TIPOS.pesca, s = (r.titulo || t.nome) + "\n" + longDate(r.data) + (r.hora ? " às " + r.hora : "") + (r.local ? "\nLocal: " + r.local : "");
  if(r.capturas && r.capturas.length) s += "\nPeixes: " + r.capturas.map(function(c){ return c.qtd + " " + c.esp + (c.peso ? " (" + fmtNum(c.peso, 2) + " kg)" : "") + (c.quem ? " - " + c.quem : ""); }).join(", ");
  if(r.pessoas && r.pessoas.length) s += "\nCom: " + r.pessoas.join(", ");
  if(r.obs) s += "\n\n" + r.obs;
  if(hasLL(r)) s += "\n\nhttps://www.openstreetmap.org/?mlat=" + r.lat.toFixed(5) + "&mlon=" + r.lon.toFixed(5) + "#map=16/" + r.lat.toFixed(5) + "/" + r.lon.toFixed(5);
  return s + "\n\nCasal Firmino · app de pesca de Ubatuba\nInstagram: @firminocasal";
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
    else if(a === "share") openShare(r);
    else if(a === "post"){ closeSheet("sheetView"); setTimeout(function(){ CF.stories.abrir("trofeu", { rid: r.id }); }, 220); }
    else if(a === "pdf") openMemoria(r.id);
    else if(a === "nav"){ if(hasLL(r)) navTo(r.lat, r.lon, r.local || r.titulo); }
    else if(a === "del"){ /* apaga na hora e dá 5 s para desfazer, sem a pergunta "tem certeza?" */ var copia = JSON.parse(JSON.stringify(r)); var tomb = { id: r.id, apagado: true, tipo: r.tipo, ts: r.ts, data: r.data }; saveLocal(tomb).then(function(){ closeSheet("sheetView"); toast("Pescaria apagada.", "DESFAZER", function(){ saveLocal(copia).then(function(){ toast("Pescaria de volta."); }); }); });  }
  });
  $("vHero").addEventListener("click", function(){ var r = regs[viewId]; if(r && capaFoto(r)) showPhotos(fotoCaps(r), 0); });
}

function renderNos(){
  var list = listRegs(), pescas = list.filter(function(r){ return r.tipo === "pesca"; });
  var h = "";
  var emDupla = modoCasal() && dupla().length === 2, nA = dupla()[0] || "", nB = dupla()[1] || "";
  if(!emDupla){}
  else if(cfg.juntosDesde){
    var d0 = new Date(cfg.juntosDesde + "T00:00:00"), dias = Math.floor((Date.now() - d0.getTime()) / 86400000);
    var anos = Math.floor(dias / 365.25);
    h += "<div class='cf-card love'><div class='ln'>" + I("heart") + " Juntos há</div><div class='lc'>" + dias.toLocaleString("pt-BR") + " dias</div><div class='scene'>" + CFChar.casal("juntos", look("Stefani"), look("Fernando")) + "</div><div class='ls'>" + (anos ? anos + (anos > 1 ? " anos" : " ano") + " de história · " : "") + "desde " + brDate(cfg.juntosDesde) + "</div></div>";
  }else{
    h += "<div class='cf-card love' id='nosSetDate' style='cursor:pointer;'><div class='ln'>" + I("heart") + " Contador do casal</div><div class='scene'>" + CFChar.casal("juntos", look("Stefani"), look("Fernando")) + "</div><div class='ls' style='margin-top:6px;'>Toque aqui para colocar a data em que vocês ficaram juntos.</div></div>";
  }
  var totalPx = 0, porPessoa = {}, esp = {}, maiorPeso = null, maiorTam = null, soltos = 0, mins = 0, gasto = 0, mural = [];
  dupla().forEach(function(n){ porPessoa[n] = 0; });
  list.forEach(function(r){ if(r.gasto) gasto += r.gasto; });
  pescas.forEach(function(r){
    mins += minutos(r.hora, r.horaFim);
    (r.capturas || []).forEach(function(c){
      var q = +c.qtd || 0; totalPx += q;
      if(porPessoa[c.quem] !== undefined) porPessoa[c.quem] += q;
      esp[nomePeixe(c)] = (esp[nomePeixe(c)] || 0) + q;
      if(c.solto) soltos += q;
      if(c.peso && (!maiorPeso || c.peso > maiorPeso.c.peso)) maiorPeso = { c: c, r: r };
      if(c.tam && (!maiorTam || c.tam > maiorTam.c.tam)) maiorTam = { c: c, r: r };
      (c.fotos || []).forEach(function(f){ mural.push({ id: f, c: c, r: r }); });
    });
  });
  var nFotos = 0; list.forEach(function(r){ nFotos += regFotos(r).length; });
  var lugares = buildPlaces(list).length;
  h += "<div class='cf-card'><h3>Resumo</h3><div class='kpis'>" +
    "<div class='kpi'><b>" + pescas.length + "</b><small>Pescarias</small></div>" +
    "<div class='kpi'><b>" + totalPx + "</b><small>Peixes</small></div>" +
    "<div class='kpi'><b>" + nFotos + "</b><small>Fotos</small></div>" +
    "<div class='kpi'><b>" + lugares + "</b><small>Lugares</small></div>" +
    "<div class='kpi'><b>" + Object.keys(esp).length + "</b><small>Espécies</small></div>" +
    "<div class='kpi'><b>" + (mins ? Math.round(mins / 60) + "h" : soltos) + "</b><small>" + (mins ? "Pescando" : "Devolvidos") + "</small></div></div>" +
    (gasto ? "<div class='note' style='font-style:normal;text-align:center;'>Gastos anotados: " + money(gasto) + (totalPx ? " · " + money(gasto / totalPx) + " por peixe" : "") + "</div>" : "") + "</div>";
  var st = porPessoa[nA] || 0, fe = porPessoa[nB] || 0, tt = st + fe;
  var big = "width:34px;height:34px;font-size:15px;margin:0 auto 4px auto;";
  if(emDupla) h += "<div class='cf-card'><h3>Placar da dupla</h3><div class='versus'><div class='vs-side'><div class='vs-char'>" + CFChar.um(nA, st >= fe && st ? "peixe" : "pesca") + "</div><b style='color:var(--ste)'>" + st + "</b><small>" + esc(nA) + "</small></div><div class='vs-mid'>VS</div><div class='vs-side'><div class='vs-char'>" + CFChar.um(nB, fe >= st && fe ? "peixe" : "pesca") + "</div><b style='color:var(--fer)'>" + fe + "</b><small>" + esc(nB) + "</small></div></div>" +
    "<div class='vs-bar'><i style='width:" + (tt ? st/tt*100 : 50) + "%;background:var(--ste)'></i><i style='width:" + (tt ? fe/tt*100 : 50) + "%;background:var(--fer)'></i></div>" +
    "<div class='note' style='text-align:center;font-style:normal;'>" + (tt === 0 ? "Marque \"quem pegou\" em cada peixe para o placar contar." : st === fe ? "Empate! Ninguém paga o almoço hoje." : esc(st > fe ? nA : nB) + " está na frente por " + Math.abs(st - fe) + " peixe" + (Math.abs(st-fe) > 1 ? "s" : "") + ".") + "</div></div>";
  if(mural.length){
    h += "<div class='cf-card'><h3>" + I("camera", "i-xs") + " Mural das capturas</h3><div class='mural'>" + mural.slice(0, 12).map(function(m, i){ return "<div data-mu='" + i + "' data-mid='" + m.id + "'><span>" + esc(m.c.esp) + (m.c.peso ? " · " + fmtNum(m.c.peso, 1) + " kg" : "") + "</span></div>"; }).join("") + "</div>" +
      (mural.length > 12 ? "<div class='note' style='text-align:center;font-style:normal;'>+" + (mural.length - 12) + " fotos de peixes no diário</div>" : "") + "</div>";
  }
  if(maiorPeso || maiorTam){
    h += "<div class='cf-card'><h3>" + I("trophy", "i-xs") + " Recordes</h3>";
    if(maiorPeso) h += "<div class='rank' data-rec='" + maiorPeso.r.id + "'><div class='rn'>" + I("scale") + "</div><div class='rx'>Mais pesado: " + esc(maiorPeso.c.esp) + "<small>" + esc(maiorPeso.c.quem || "") + " · " + brDate(maiorPeso.r.data) + (maiorPeso.r.local ? " · " + esc(maiorPeso.r.local) : "") + "</small></div><div class='rv'>" + fmtNum(maiorPeso.c.peso, 2) + " kg</div></div>";
    if(maiorTam) h += "<div class='rank' data-rec='" + maiorTam.r.id + "'><div class='rn'>" + I("ruler") + "</div><div class='rx'>Maior: " + esc(maiorTam.c.esp) + "<small>" + esc(maiorTam.c.quem || "") + " · " + brDate(maiorTam.r.data) + (maiorTam.r.local ? " · " + esc(maiorTam.r.local) : "") + "</small></div><div class='rv'>" + fmtNum(maiorTam.c.tam) + " cm</div></div>";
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
  if(!list.length) h += "<div class='empty-big'><b>A história começa agora</b>" + (emDupla ? "Registrem as pescarias para ver os números de vocês aqui." : "Registre as pescarias para ver os seus números aqui.") + "</div>";
  h += "<div class='cf-card retro-card'><div><b>Retrospectiva " + new Date().getFullYear() + "</b><small>" + (emDupla ? "O ano de vocês" : "O seu ano") + " no mar, tela por tela, para ver e mandar no WhatsApp.</small></div><button class='btn sm' id='btnRetro'>" + I("gift") + "VER</button></div>";
  h += painelGastos();
  var rc = listRecados().slice(0, 6);
  if(emDupla) h += "<div class='cf-card'><h3>" + I("msg") + "Bilhetes</h3>" + (rc.length ? rc.map(function(r){ return "<div class='bl'><b>" + esc(r.de) + "</b> para " + esc(r.para) + " · <small>" + quandoTxt(r.t) + "</small><p>“" + esc(r.txt) + "”</p></div>"; }).join("") : "<div class='note' style='font-style:normal'>Nenhum bilhete ainda.</div>") + "<button class='btn sm btn-outline' id='btnBilhete' style='margin-top:8px'>" + I("msg") + "DEIXAR UM BILHETE</button></div>";
  $("nosBody").innerHTML = h;
  var br = $("btnRetro"); if(br) br.onclick = function(){ abrirRetro(); };
  var bb = $("btnBilhete"); if(bb) bb.onclick = function(){ escreverRecado(); };
  bgFill($("nosBody"), "data-mid");
  $("nosBody").onclick = function(e){
    if(e.target.closest("#nosSetDate")){ go("ajustes"); setTimeout(function(){ try{ $("juntosDesde").showPicker(); }catch(err){ $("juntosDesde").focus(); } }, 200); return; }
    var mu = e.target.closest("[data-mu]");
    if(mu){ showPhotos(mural.map(function(m){ return { id: m.id, cap: "<b>" + m.c.qtd + "× " + esc(m.c.esp) + "</b>" + [m.c.peso ? fmtNum(m.c.peso, 2) + " kg" : "", m.c.quem ? "pego por " + esc(m.c.quem) : "", brDate(m.r.data), esc(m.r.local || "")].filter(Boolean).join(" · ") }; }), +mu.getAttribute("data-mu")); return; }
    var pl = e.target.closest("[data-plc]"); if(pl){ openPlaceInfo(pts[+pl.getAttribute("data-plc")]); return; }
    var rr = e.target.closest("[data-rec]"); if(rr) openView(rr.getAttribute("data-rec"));
  };
}

var Sync = CF.Sync = {
  on: false, estado: { bt: "", wifi: "" }, vistos: {}, sess: {}, tentando: {}, falhas: {}, log: [], recebidosAgora: 0, inicio: 0, ultReinicio: 0, ultVisto: 0,
  start: function(){
    if(!APP || !APP.syncLigar){ this.estado = { bt: "navegador", wifi: "navegador" }; this.ui(); return; }
    if(!cfg.dono || !modoCasal()){ if(this.on && APP.syncDesligar) try{ APP.syncDesligar(); }catch(e){} this.on = false; this.estado = { bt: "solo", wifi: "solo" }; this.ui(); return; }
    var r = {};
    try{ r = JSON.parse(APP.syncLigar(grupoHex(), cfg.dev, cfg.dono)); }catch(e){ r = { bt: "err", wifi: "err" }; }
    this.estado = r; this.on = true; this.inicio = Date.now();
    this.addLog("Procurando o outro celular (Bluetooth: " + this.txt(r.bt) + ", Wi-Fi: " + this.txt(r.wifi) + ")");
    var self = this;
    if(!this.timer){ var tk = function(){ self.tick(); }; tk.cfSempre = 1; this.timer = setInterval(tk, 3000); }
    this.ui();
  },
  restart: function(){ if(APP && APP.syncDesligar) try{ APP.syncDesligar(); }catch(e){} this.sess = {}; this.start(); },
  txt: function(s){ s = s || ""; if(s === "ok") return "ligado"; if(s === "err:perm") return "falta permissão"; if(s === "err:off") return "desligado"; if(s === "err:local") return "ligue a Localização"; if(s === "err:sem") return "sem Bluetooth"; if(s === "navegador") return "só no app"; return s.replace("err:", "erro "); },
  addLog: function(t){ var d = new Date(); this.log.unshift(hm(d) + " · " + t); this.log = this.log.slice(0, 30); var el = $("syncLog"); if(el) el.innerHTML = this.log.map(esc).join("<br>"); },
  peerName: function(id){ return (cfg.peers[id] && cfg.peers[id].nome) || nomePar() || "o outro celular"; },
  pertoId: function(){ var now = Date.now(), best = null; for(var k in this.vistos) if(now - this.vistos[k].t < 25000) best = k; return best; },
  pertoNome: function(){ var p = this.pertoId(); return p ? this.peerName(p) : ""; },
  ativa: function(outro){ for(var c in this.sess){ var s = this.sess[c]; if(s.ok && !s.feito && (!outro || s.outro === outro)) return s; } return null; },
  tick: function(){
    var now = Date.now();
    if(this.estado.bt && this.estado.bt !== "ok" && this.estado.bt !== "navegador" && APP.syncBt && now - (this.btTry || 0) > 8000){
      this.btTry = now; var b = ""; try{ b = APP.syncBt(); }catch(e){} if(b !== this.estado.bt){ this.estado.bt = b; this.ui(); if(b === "ok") this.addLog("Bluetooth ligado"); }
    }
    for(var c in this.sess){ var s = this.sess[c]; if(now - s.last > 60000){ this.addLog("Conexão parada, fechando"); try{ APP.syncFechar(c); }catch(e){} if(s.outro && !s.fimRec) this.falhas[s.outro] = (this.falhas[s.outro] || 0) + 1; delete this.sess[c]; } }
    if(this.on && APP && APP.syncLigar && !this.pertoId() && !Object.keys(this.sess).length && now - Math.max(this.ultVisto, this.inicio) > 180000 && now - this.ultReinicio > 600000){
      this.ultReinicio = now; this.addLog("Não achei ninguém há 3 minutos: reiniciando a busca"); this.restart(); return;
    }
    for(var id in this.vistos){
      var v = this.vistos[id];
      if(now - v.t > 25000) continue;
      if(this.ativa(id) || this.conectando(id)) continue;
      if(this.tentando[id] && now - this.tentando[id] < Math.min(120000, 20000 * Math.pow(2, this.falhas[id] || 0))) continue;
      var ult = cfg.lastSync[id] || 0;
      if(!(lastChange > ult || now - ult > 5*60000)) continue;
      if(cfg.dev < id || now - v.desde > 8000) this.conectar(id, v.via);
    }
    this.ui();
  },
  conectando: function(id){ for(var c in this.sess){ if(this.sess[c].outro === id && !this.sess[c].ok && Date.now() - this.sess[c].criado < 20000) return true; } return false; },
  conectar: function(id, via){
    var v = this.vistos[id], f = this.falhas[id] || 0, now = Date.now();
    if(this.tentando[id] && !this.ativa(id)) f = this.falhas[id] = f + 1;
    if(v && f >= 2){ var wOk = now - (v.wifiT || 0) < 30000, bOk = now - (v.btT || 0) < 30000; if(f % 2 === 0 && wOk) via = "wifi"; else if(bOk) via = "bt"; }
    this.tentando[id] = now; try{ APP.syncConectar(id, via || ""); }catch(e){}
  },
  agora: function(){
    var p = this.pertoId();
    if(!APP){ toast("A sincronização funciona no app instalado no celular."); return; }
    if(!p){ toast("Ainda não achei o outro celular. Deixem os dois com o app aberto, perto um do outro."); this.restart(); return; }
    if(this.ativa(p)){ toast("Já estão conectados."); return; }
    cfg.lastSync[p] = 0; delete this.tentando[p]; this.falhas[p] = 0; this.vistos[p].desde = 0; this.tick();
    toast("Conectando com " + this.peerName(p) + "...");
  },
  _visto: function(outro, via, info){
    var v = this.vistos[outro], now = Date.now();
    if(!v || now - v.t > 30000){ v = this.vistos[outro] = { desde: now, via: via }; this.addLog(this.peerName(outro) + " está perto (" + (via === "wifi" ? "Wi-Fi " + info : "Bluetooth") + ")"); }
    v.t = now; this.ultVisto = now; if(via === "wifi" || !v.via || now - (v.wifiT || 0) > 20000) v.via = via;
    if(via === "wifi") v.wifiT = now; else v.btT = now;
    this.ui();
  },
  _conectou: function(con, papel, outro, via){
    var s = this.sess[con] = { con: con, papel: papel, outro: outro || "", via: via, ok: false, criado: Date.now(), last: Date.now(), env: 0, rec: 0, fimEnv: false, fimRec: false, s: "" };
    if(papel === "cliente"){ s.s = rnd8() + rnd8(); this.send(s, { t: "oi", id: cfg.dev, nome: cfg.dono, grupo: grupoHex(), s: s.s }); }
    this.ui();
  },
  _fechou: function(con, outro){
    var s = this.sess[con];
    if(s){ if(!s.fimRec && s.ok) this.addLog("Conexão com " + this.peerName(s.outro) + " caiu — tenta de novo sozinho"); delete this.sess[con]; if(s.outro && !s.fimRec){ this.falhas[s.outro] = (this.falhas[s.outro] || 0) + 1; } else if(s.outro) delete this.tentando[s.outro]; }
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
      for(var c in this.sess){ var o = this.sess[c]; if(o !== s && o.outro === m.id && o.ok){ if(o.s < s.s){ try{ APP.syncFechar(s.con); }catch(e){} return; } else { try{ APP.syncFechar(o.con); }catch(e){} delete this.sess[c]; } } }
      s.ok = true; this.recebidosAgora = 0;
      if(!this.vistos[m.id]) this.vistos[m.id] = { desde: Date.now(), via: s.via };
      this.vistos[m.id].t = Date.now();
      this.addLog("Conectado com " + this.peerName(m.id) + " por " + (s.via === "wifi" ? "Wi-Fi" : "Bluetooth"));
      var idx = {}; Object.keys(regs).forEach(function(k){ idx[k] = regs[k].alterado || 0; });
      fotoIds().then(function(f){ var pend = vidPend(); self.send(s, { t: "idx", r: idx, f: f.filter(function(id){ return !pend[id]; }) }); });
      this.ui();
    }
    else if(m.t === "idx"){
      var mandar = Object.keys(regs).filter(function(k){ var o = m.r[k]; return o === undefined || (regs[k].alterado || 0) > o; }).map(function(k){ return regs[k]; });
      for(var i=0;i<mandar.length;i+=20) this.send(s, { t: "regs", r: mandar.slice(i, i+20) });
      s.env = mandar.length;
      var temLa = {}; (m.f || []).forEach(function(id){ temLa[id] = 1; });
      var precisa = {};
      Object.keys(regs).forEach(function(k){ if(regs[k].apagado) return; regMidias(regs[k]).forEach(function(f){ if(!temLa[f]) precisa[f] = 1; }); });
      var ids = Object.keys(precisa), chain = Promise.resolve();
      ids.forEach(function(fid){ chain = chain.then(function(){ return self.mandarMidia(s, fid); }); });
      chain.then(function(){ if(self.sess[s.con]){ self.send(s, { t: "fim", n: mandar.length, f: ids.length }); s.fimEnv = true; self.check(s); } });
      if(mandar.length || ids.length) this.addLog("Enviando " + mandar.length + " registro(s) e " + ids.length + " foto(s)");
    }
    else if(m.t === "regs"){
      var novos = [];
      (m.r || []).forEach(function(inc){
        if(!inc || !inc.id) return;
        var cur = regs[inc.id];
        if(cur && !cur.apagado && !inc.apagado && inc.tipo === "pesca" && (cur.aberta || inc.aberta) && JSON.stringify(cur) !== JSON.stringify(inc)){
          var mg = mesclarAberta(cur, inc), sem = function(x){ var y = copiaReg(x); delete y.alterado; delete y.dev; delete y.porQuem; return JSON.stringify(y); };
          if(sem(mg) !== sem(inc)){ mg.alterado = Date.now(); mg.dev = cfg.dev; }
          if(sem(mg) !== sem(cur)) novos.push(mg);
          return;
        }
        if(!cur || (inc.alterado || 0) > (cur.alterado || 0) || ((inc.alterado || 0) === (cur.alterado || 0) && String(inc.dev || "") > String(cur.dev || ""))) novos.push(inc);
      });
      if(novos.length){ s.rec += novos.length; this.recebidosAgora += novos.length; dbPutRegs(novos).then(function(){ refreshAll(); try{ checarRecadosNovos(); }catch(e){} }); }
      this.send(s, { t: "ok" });
    }
    else if(m.t === "foto"){
      if(m.id && m.data){
        miniCache[m.id] = m.mini;
        if(m.video){
          fotoGet(m.id).then(function(old){ if(old && old.blob) return; vidPend(m.id, true); return fotoPut({ id: m.id, video: true, data: m.data, mini: m.mini }).then(function(){ refreshAll(true); }); });
        } else fotoPut({ id: m.id, data: m.data, mini: m.mini }).then(function(){ refreshAll(true); });
      }
      this.send(s, { t: "ok" });
    }
    else if(m.t === "vid0"){
      if(m.id) this.vrec[m.id] = { meta: m, partes: [], n: m.n || 1, got: 0 };
      this.send(s, { t: "ok" });
    }
    else if(m.t === "vparte"){
      var vr = this.vrec[m.id];
      if(vr && m.d){
        try{ var bin = atob(m.d), u8 = new Uint8Array(bin.length); for(var bi=0;bi<bin.length;bi++) u8[bi] = bin.charCodeAt(bi); if(!vr.partes[m.i]){ vr.partes[m.i] = new Blob([u8]); vr.got++; } }catch(e){}
        if(vr.got >= vr.n){
          var mt = vr.meta, blob = new Blob(vr.partes, { type: mt.mime || "video/mp4" });
          delete this.vrec[m.id];
          if(mt.mini) miniCache[mt.id] = mt.mini;
          fotoPut({ id: mt.id, video: !mt.audio, audio: !!mt.audio, blob: blob, mime: mt.mime, tam: mt.tam, dur: mt.dur, data: mt.data, mini: mt.mini }).then(function(){ vidPend(mt.id, false); refreshAll(true); });
          this.addLog("Vídeo recebido");
        }
      }
      this.send(s, { t: "ok" });
    }
    else if(m.t === "ok"){ if(s.okEspera){ var ro = s.okEspera; s.okEspera = null; ro(); } }
    else if(m.t === "fim"){ s.fimRec = true; this.check(s); }
  },
  check: function(s){
    if(!(s.fimEnv && s.fimRec) || s.feito) return;
    s.feito = true;
    cfg.lastSync[s.outro] = Date.now(); saveCfg(); this.falhas[s.outro] = 0; delete this.tentando[s.outro];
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
  pushLive: function(list){
    var s = null; for(var c in this.sess){ if(this.sess[c].ok) s = this.sess[c]; }
    if(!s){ if(this.on) this.tick(); return; }
    var self = this;
    this.send(s, { t: "regs", r: list });
    var chain = Promise.resolve();
    list.forEach(function(r){ regMidias(r).forEach(function(fid){ chain = chain.then(function(){ return self.mandarMidia(s, fid); }); }); });
  },
  mandarMidia: function(s, fid){
    var self = this;
    return fotoGet(fid).then(function(f){
      if(!f || !self.sess[s.con]) return;
      if(!f.video && !f.audio){ self.send(s, { t: "foto", id: f.id, data: f.data, mini: f.mini }); return; }
      if(f.audio && !f.blob) return;
      if(!f.audio && (s.via !== "wifi" || !f.blob)){ self.send(s, { t: "foto", id: f.id, data: f.data, mini: f.mini, video: true }); return; }
      var PARTE = 1536 * 1024, n = Math.max(1, Math.ceil(f.blob.size / PARTE)), i = 0;
      self.addLog(f.audio ? "Enviando anotação de voz" : "Enviando vídeo (" + Math.round(f.blob.size / 1048576) + " MB)");
      self.send(s, { t: "vid0", id: f.id, n: n, mime: f.mime, tam: f.tam, dur: f.dur, data: f.data, mini: f.mini, audio: !!f.audio });
      var prox = function(){
        if(i >= n || !self.sess[s.con]) return Promise.resolve();
        return lerB64(f.blob.slice(i * PARTE, Math.min(f.blob.size, (i + 1) * PARTE))).then(function(b64){
          self.send(s, { t: "vparte", id: f.id, i: i, d: b64 }); i++;
          return self.esperaOk(s);
        }).then(prox);
      };
      return self.esperaOk(s).then(prox);
    });
  },
  esperaOk: function(s){
    return new Promise(function(res){ s.okEspera = res; setTimeout(function(){ if(s.okEspera === res){ s.okEspera = null; res(); } }, 10000); });
  },
  vrec: {},
  ui: function(){
    var p = this.pertoId(), at = this.ativa(), nome = p ? this.peerName(p) : "";
    var pill = $("syncPill");
    if(pill){
      pill.className = "sync-pill" + (at ? " ativo" : p ? " perto" : "");
      pill.querySelector("span").textContent = at ? "trocando..." : p ? nome + " perto" : (APP ? "sozinho" : "offline");
    }
    if(screen === "ajustes") this.uiAjustes();
    if(CF.syncSheetUi) CF.syncSheetUi();
  },
  uiAjustes: function(){
    var p = this.pertoId(), at = this.ativa(), big = $("syncBig"); if(!big) return;
    big.classList.toggle("perto", !!p);
    var ic = big.querySelector(".sb-ic"); ic.className = "sb-ic"; ic.innerHTML = I(p ? "users" : "sync");
    var outroNome = nomePar() || "o outro celular";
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

var PFM = { w: null, a: null };
function perfilHtml(k){
  var modo = PFM[k] || (cfg.dono ? (modoCasal() ? "casal" : "solo") : "solo");
  PFM[k] = modo;
  var bt = function(m, ic, t, sub){ return "<button class='pfm" + (modo === m ? " on" : "") + "' data-pmodo='" + m + "'>" + I(ic) + "<b>" + t + "</b><small>" + sub + "</small></button>"; };
  var h = "<div class='pf-modos'>" + bt("solo", "user", "Sozinho(a)", "Diário e previsão só seus") + bt("casal", "users", "Em casal ou dupla", "Os dois celulares trocam as pescarias") + "</div>";
  h += "<div class='field'><label>Seu nome</label><input type='text' id='pfEu_" + k + "' maxlength='30' value='" + esc(cfg.dono || "") + "' placeholder='Como você quer ser chamado(a)'></div>";
  if(modo === "casal"){
    h += "<div class='field'><label>Nome de quem pesca com você</label><input type='text' id='pfPar_" + k + "' maxlength='30' value='" + esc(cfg.par || "") + "' placeholder='Ex: Ana'></div>";
    h += "<div class='field'><label>Código da dupla</label><input type='text' id='pfCod_" + k + "' maxlength='12' value='" + esc(cfg.codigo || "") + "' style='text-transform:uppercase;letter-spacing:2px;font-weight:800'><small class='pf-dica'>Use o mesmo código nos dois celulares. Se o outro já instalou o app, digite aqui o código que aparece nele.</small></div>";
  }
  h += "<button class='btn" + (k === "a" ? " sm" : "") + "' data-pok='" + k + "'>" + (k === "w" ? "COMEÇAR" : I("check") + "SALVAR") + "</button>";
  if(k === "w") h += "<p class='tm-aceite'>App gratuito, feito para ajudar quem pesca. Ao tocar em Começar, você concorda com os <button type='button' data-termos='1'>Termos de uso e privacidade</button>. Seus dados ficam só no seu celular.</p>";
  return h;
}
function renderPerfilForm(k){
  var el = $(k === "w" ? "welcomeOwner" : "ownerPick"); if(!el) return;
  var eu = $("pfEu_" + k), pa = $("pfPar_" + k), co = $("pfCod_" + k), keep = { eu: eu && eu.value, par: pa && pa.value, cod: co && co.value };
  el.innerHTML = perfilHtml(k);
  if(keep.eu !== undefined && keep.eu !== null && $("pfEu_" + k)) $("pfEu_" + k).value = keep.eu;
  if(keep.par && $("pfPar_" + k)) $("pfPar_" + k).value = keep.par;
  if(keep.cod && $("pfCod_" + k)) $("pfCod_" + k).value = keep.cod;
}
function salvarPerfil(k){
  var limpa = function(v){ return String(v || "").trim().replace(/\s+/g, " ").slice(0, 30); };
  var modo = PFM[k] || "solo", eu = limpa(($("pfEu_" + k) || {}).value), par = modo === "casal" ? limpa(($("pfPar_" + k) || {}).value) : "";
  var cod = modo === "casal" ? String(($("pfCod_" + k) || {}).value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "") : cfg.codigo;
  if(!eu){ toast("Escreva o seu nome."); return; }
  if(modo === "casal" && !par){ toast("Escreva o nome de quem pesca com você."); return; }
  if(modo === "casal" && par.toLowerCase() === eu.toLowerCase()){ toast("Os dois nomes precisam ser diferentes."); return; }
  if(modo === "casal" && cod.length < 4){ toast("O código da dupla precisa ter pelo menos 4 letras ou números."); return; }
  var novo = !cfg.dono, mudouSync = cfg.modo !== modo || cfg.codigo !== cod || cfg.dono !== eu;
  cfg.modo = modo; cfg.dono = eu; cfg.par = par; cfg.codigo = cod || cfg.codigo; saveCfg();
  montarCasal(); aplicarModoUI();
  $("cfWelcome").classList.remove("show");
  if(mudouSync) Sync.restart();
  haptic(20);
  toast(novo ? "Bem-vindo(a), " + eu + "!" : "Perfil salvo.");
  if(novo && !cfg.tourVisto && !window.__semTour) setTimeout(tour, 700);
  if(screen === "home") renderHoje();
  if(screen === "nos") renderNos();
  renderAjustes();
}
function aplicarModoUI(){
  var c = modoCasal() && !!cfg.dono;
  var mostra = function(id, v){ var e = $(id); if(e) e.style.display = v ? "" : "none"; };
  mostra("syncPill", c); mostra("cardSync", c); mostra("rowJuntos", c);
  var bn = $("btnNos"); if(bn){ bn.innerHTML = I(c ? "heart" : "trophy"); bn.setAttribute("aria-label", c ? "Nós dois" : "Meus números"); }
  var h1 = $("nosH1"), sb = $("nosSub");
  if(h1) h1.textContent = c ? "Nós dois" : "Meus números";
  if(sb) sb.textContent = c ? "Os números da nossa história no mar." : "A sua história no mar, em números.";
}
CF.aplicarModoUI = aplicarModoUI;
function renderAjustes(){
  PFM.a = null; renderPerfilForm("a"); aplicarModoUI();
  if($("pfCards")) $("pfCards").innerHTML = CASAL.map(function(c){ var ste = c.nome === "Stefani"; return "<button class='pf-card' " + (ste ? "data-pf='Stefani'" : "disabled") + ">" + CFChar.um(c.nome, "tchau", look(c.nome)) + c.nome + "<small>" + (ste ? I("palette", "i-xs") + "mudar o cabelo" : "visual da foto") + "</small></button>"; }).join("");
  Offline.ui();
  try{ Ofertas.renderAjustes(); }catch(e){}
  try{ atuAjustes(); }catch(e){}
  renderPessoasLista();
  $("juntosDesde").value = cfg.juntosDesde || "";
  $("swFundo").checked = !!cfg.fundo;
  try{ $("placeSub").textContent = "Agora: " + CFPrev.place().nome + ". Maré, vento e peixes calculados para este ponto."; }catch(e){}
  var n = listRegs().length, sp = listSpots().length;
  fotoIds().then(function(f){ $("storageInfo").textContent = n + " registros, " + sp + " pontos salvos e " + f.length + " fotos neste celular."; });
  renderAvisos(); renderModos();
  try{ var wp = $("wgPrev"); if(wp){ wp.innerHTML = ""; var wc = desenharWidget(); wc.style.width = "100%"; wp.appendChild(wc);
    wp.insertAdjacentHTML("beforeend", "<div class='wg-radio'><img src='" + ((CF.radio && CF.radio.logo) || "") + "' alt=''><div><b>Costa Azul FM 103.1</b><small>Toque no play para ouvir</small></div><i><svg viewBox='0 0 24 24'><path d='M8 5.5v13l11-6.5z' fill='currentColor'/></svg></i></div>"); } }catch(e){}
  Sync.uiAjustes();
  var el = $("syncLog"); if(el) el.innerHTML = Sync.log.map(esc).join("<br>");
}
function wireAjustes(){
  ["w", "a"].forEach(function(k){
    var el = $(k === "w" ? "welcomeOwner" : "ownerPick"); if(!el) return;
    el.addEventListener("click", function(e){
      var m = e.target.closest("[data-pmodo]"); if(m){ PFM[k] = m.getAttribute("data-pmodo"); renderPerfilForm(k); haptic(8); return; }
      if(e.target.closest("[data-pok]")) salvarPerfil(k);
    });
  });
  renderPerfilForm("w");
  $("juntosDesde").addEventListener("change", function(){ cfg.juntosDesde = this.value; saveCfg(); toast("Data guardada."); });
  $("coupleCode").addEventListener("click", function(){
    ask("Código da dupla: tem que ser o mesmo nos dois celulares. Para parear, digite aqui o código que aparece no outro celular:", function(v){ v = (v || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, ""); if(v.length < 4){ if(v) toast("Use pelo menos 4 letras ou números."); return; } cfg.codigo = v; saveCfg(); Sync.restart(); renderAjustes(); }, { input: true, value: cfg.codigo, yes: "SALVAR" });
  });
  $("btnSyncNow").addEventListener("click", function(){ Sync.agora(); });
  $("btnTour").addEventListener("click", function(){ tour(); });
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
  if($("pfCards")) $("pfCards").addEventListener("click", function(e){ var b = e.target.closest("[data-pf]"); if(b) openPerfil(b.getAttribute("data-pf")); });
  $("btnOffline").addEventListener("click", function(){ Offline.ubatuba(true); });
  $("btnBackup").addEventListener("click", backup);
  $("btnRestore").addEventListener("click", function(){ $("restoreInput").click(); });
  $("restoreInput").addEventListener("change", function(){ var f = this.files && this.files[0]; this.value = ""; if(f) restore(f); });
}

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

function backup(auto){
  if(auto !== true){ auto = false; toast("Preparando a cópia..."); }
  var out = { app: "casal-firmino", versao: 2, criado: new Date().toISOString(), por: cfg.dono || "", regs: Object.keys(regs).map(function(k){ return regs[k]; }), fotos: [], ajustes: { familia: cfg.familia, juntosDesde: cfg.juntosDesde || "" }, album: (function(){ var a = {}; try{ for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if(/^cf_alb_/.test(k)) a[k] = localStorage.getItem(k); } }catch(e){} return a; })() };
  fotoIds().then(function(ids){ return Promise.all(ids.map(function(id){ return fotoGet(id); })); }).then(function(fs){
    out.fotos = fs.filter(Boolean).filter(function(f){ return !f.audio; }).map(function(f){ return f.video ? { id: f.id, video: true, data: f.data, mini: f.mini, mime: f.mime, dur: f.dur } : f; });
    var json = JSON.stringify(out), nome = "casal-firmino-" + isoDate(new Date()) + ".json";
    if(APP && APP.saveFile){
      var b64 = btoa(unescape(encodeURIComponent(json)));
      var r = APP.saveFile(nome, "application/json", b64);
      if(r.indexOf("ok:") === 0){
        var onde = r.slice(3).split("|")[0];
        cfg.ultimoBackup = Date.now(); saveCfg();
        if(auto){ toast("Cópia semanal salva em Downloads.", "ENVIAR", function(){ APP.share(r.split("|")[1] || "", nome, "application/json", ""); }); return; }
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
    (d.fotos || []).forEach(function(f){ chain = chain.then(function(){ return fotoGet(f.id).then(function(old){ if(f.video && !f.blob){ if(old && old.blob) return; vidPend(f.id, true); } return fotoPut(f); }); }); });
    chain.then(function(){ return dbPutRegs(novos); }).then(function(){
      if(d.album && typeof d.album === "object") Object.keys(d.album).forEach(function(k){ if(/^cf_alb_/.test(k) && typeof d.album[k] === "string" && !localStorage.getItem(k)) try{ localStorage.setItem(k, d.album[k]); }catch(e){} });
      if(d.ajustes){ (d.ajustes.familia || []).forEach(function(p){ if(cfg.familia.indexOf(p) < 0) cfg.familia.push(p); }); if(!cfg.juntosDesde && d.ajustes.juntosDesde) cfg.juntosDesde = d.ajustes.juntosDesde; saveCfg(); }
      lastChange = Date.now();
      refreshAll(); renderAjustes();
      toast(novos.length + " registro(s) restaurado(s).");
    });
  };
  rd.readAsText(file);
}


var PF = null;
var CORES_BARBA = [["#9a948c","Grisalha"],["#d9d6d0","Branca"],["#1E1A18","Preta"],["#6B4226","Castanha"],["#B5381E","Ruiva"],["#F2C661","Loira"]];
function openPerfil(nome){
  var l = CFChar.vis(nome, look(nome));
  PF = { nome: nome, look: JSON.parse(JSON.stringify(l)), pose: "tchau" };
  $("pfTitle").textContent = "Cabelo da " + nome;
  renderPerfil();
  openSheet("sheetPerfil");
}
function renderPerfil(){
  var v = PF.look, ste = PF.nome === "Stefani";
  $("pfPrev").innerHTML = CFChar.um(PF.nome, PF.pose, v);
  $("pfPoses").innerHTML = [["tchau","Oi"],["pesca","Pescando"],["peixe","Com peixe"],["comemora","Comemorando"],["sentado","Esperando"]].map(function(p){ return "<button class='" + (PF.pose === p[0] ? "on" : "") + "' data-pose='" + p[0] + "'>" + p[1] + "</button>"; }).join("");
  var sw = function(campo, cores, multi){
    return "<div class='sw'>" + cores.map(function(c){ var cor = c[0] || c, idx = multi ? v[campo].indexOf(cor) : -1, on = multi ? idx >= 0 : v[campo] === cor;
      return "<button class='" + (on ? "on" : "") + "' style='background:" + cor + "' title='" + esc(c[1] || "") + "' data-sw='" + campo + "' data-cor='" + cor + "'>" + (multi && on && v[campo].length > 1 ? "<i>" + (idx + 1) + "</i>" : "") + "</button>"; }).join("") + "</div>";
  };
  var op = function(campo, lista){ return "<div class='pchips'>" + lista.map(function(o){ return "<button class='pchip " + (v[campo] === o[0] ? "on" : "") + "' data-op='" + campo + "' data-val='" + o[0] + "'>" + o[1] + "</button>"; }).join("") + "</div>"; };
  var tg = function(campo, txt){ return "<button class='pchip " + (v[campo] ? "on" : "") + "' data-tg='" + campo + "'>" + txt + "</button>"; };
  var h = "";
  if(ste){
    h += "<div class='field'><label>Cor do cabelo — escolha uma ou várias juntas</label>" + sw("cabelo", CFChar.PALETA_CABELO, true) +
      (v.cabelo.length > 1 ? "<div style='margin-top:10px;'>" + op("estiloCor", [["degrade","Degradê"],["mechas","Mechas"]]) + "</div>" : "") +
      "<div class='hair-prev' style='background:" + (v.cabelo.length > 1 ? (v.estiloCor === "mechas" ? "repeating-linear-gradient(55deg," + v.cabelo.map(function(c, i){ return c + " " + (i*10) + "px " + ((i+1)*10) + "px"; }).join(",") + ")" : "linear-gradient(90deg," + v.cabelo.join(",") + ")") : v.cabelo[0]) + "'></div></div>";
  }
  $("pfBody").innerHTML = h;
}
function wirePerfil(){
  $("pfPoses").addEventListener("click", function(e){ var b = e.target.closest("[data-pose]"); if(b){ PF.pose = b.getAttribute("data-pose"); renderPerfil(); } });
  $("pfBody").addEventListener("click", function(e){
    var b = e.target.closest("button"); if(!b || !PF) return;
    var v = PF.look;
    if(b.hasAttribute("data-sw")){
      var campo = b.getAttribute("data-sw"), cor = b.getAttribute("data-cor");
      if(campo === "cabelo"){
        var i = v.cabelo.indexOf(cor);
        if(i >= 0){ if(v.cabelo.length > 1) v.cabelo.splice(i, 1); }
        else if(v.cabelo.length >= 5) toast("No máximo 5 cores juntas.");
        else v.cabelo.push(cor);
      }else if(campo === "cabelo1") v.cabelo = [cor];
      else v[campo] = cor;
    }
    else if(b.hasAttribute("data-op")) v[b.getAttribute("data-op")] = b.getAttribute("data-val");
    else if(b.hasAttribute("data-tg")) v[b.getAttribute("data-tg")] = !v[b.getAttribute("data-tg")];
    else return;
    haptic(8); var sc = $("pfBody").scrollTop; renderPerfil(); $("pfBody").scrollTop = sc;
  });
  $("pfReset").addEventListener("click", function(){ PF.look = JSON.parse(JSON.stringify(CFChar.PADRAO[PF.nome])); renderPerfil(); });
  $("pfSave").addEventListener("click", function(){
    var p = { id: "perfil-" + PF.nome, tipo: "perfil", nome: PF.nome, look: PF.look, ts: Date.now() };
    PF = null;
    saveLocal(p).then(function(){ closeSheet("sheetPerfil"); toast("Visual salvo."); $("welcomeArt").innerHTML = logoCasal("w-logo"); renderAjustes(); Sync.uiAjustes(); });
  });
}

function celebrar(r, novosPx){
  var n = totalPeixes(r), c = {};
  if(novosPx && novosPx.length){
    var p = CFPeixes.porId[novosPx[0]];
    $("ceArte").innerHTML = "<div style='max-width:300px;margin:0 auto;'>" + CFPeixes.desenho(p.id) + "</div>" + CFChar.casal("comemorando", look("Stefani"), look("Fernando"));
    $("ceTxt").textContent = novosPx.length > 1 ? novosPx.length + " peixes novos na coleção!" : "Peixe novo na coleção: " + p.nome + "!";
    $("ceSub").textContent = "Veja a ficha dele na aba Peixes.";
    try{ if(Ofertas.pescaria(r, novosPx, "<div class='of-px'>" + CFPeixes.desenho(p.id) + "</div>")) return; }catch(e){}
    $("cfCelebra").classList.add("show"); haptic(80);
    clearTimeout(celebrar.t); celebrar.t = setTimeout(function(){ $("cfCelebra").classList.remove("show"); }, 3000);
    return;
  }
  (r.capturas || []).forEach(function(x){ if(x.quem) c[x.quem] = (c[x.quem] || 0) + (+x.qtd || 0); });
  var quem = Object.keys(c).sort(function(a, b){ return c[b] - c[a]; })[0];
  $("ceArte").innerHTML = logoCasal("ce-logo");
  $("ceTxt").textContent = n + (n > 1 ? " peixes" : " peixe") + " no diário!";
  $("ceSub").textContent = quem && modoCasal() && ehDupla(quem) ? quem + " foi quem mais pescou hoje." : "Boa pescaria!";
  try{ if(Ofertas.pescaria(r, null, "<div class='of-logo'>" + logoCasal("ce-logo") + "</div>")) return; }catch(e){}
  $("cfCelebra").classList.add("show");
  haptic(60);
  clearTimeout(celebrar.t); celebrar.t = setTimeout(function(){ $("cfCelebra").classList.remove("show"); }, 2600);
}

function svgImg(svg){ return new Promise(function(res){ var im = new Image(); im.onload = function(){ res(im); }; im.onerror = function(){ res(null); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }); }
function dataImg(src){ return new Promise(function(res){ if(!src){ res(null); return; } var im = new Image(); im.onload = function(){ res(im); }; im.onerror = function(){ res(null); }; im.src = src; }); }
function estrela(ctx, x, y, r, cheia){
  ctx.beginPath();
  for(var i=0;i<10;i++){ var a = -Math.PI/2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = cheia ? "#ffc94d" : "rgba(255,255,255,.18)"; ctx.fill();
}
function linhas(ctx, txt, max){
  var ws = String(txt).split(" "), out = [], cur = "";
  ws.forEach(function(w){ var t = cur ? cur + " " + w : w; if(ctx.measureText(t).width > max && cur){ out.push(cur); cur = w; } else cur = t; });
  if(cur) out.push(cur); return out;
}
function makeCard(r){
  var W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  var ctx = cv.getContext("2d"), capa = capaFoto(r), n = totalPeixes(r);
  return Promise.all([
    capa ? fotoGet(capa).then(function(f){ return dataImg(f ? f.data : null); }) : Promise.resolve(null),
    svgImg(LOGO_CF.replace("<svg ", "<svg width='512' height='512' ")),
    creditosProntos()
  ]).then(function(im){
    var foto = im[0], casal = im[1], g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0e3a46"); g.addColorStop(1, "#07141b");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var FH = 740;
    if(foto){
      var k = Math.max(W / foto.width, FH / foto.height), w = foto.width * k, h = foto.height * k;
      ctx.drawImage(foto, (W - w) / 2, (FH - h) / 2, w, h);
    }else{
      var g2 = ctx.createLinearGradient(0, 0, 0, FH); g2.addColorStop(0, "#5fb8c9"); g2.addColorStop(0.6, "#1d6f86"); g2.addColorStop(1, "#0e3a46");
      ctx.fillStyle = g2; ctx.fillRect(0, 0, W, FH);
      ctx.fillStyle = "rgba(255,255,255,.12)"; for(var wv=0; wv<4; wv++){ ctx.beginPath(); for(var x=0;x<=W;x+=20) ctx.lineTo(x, 520 + wv*55 + Math.sin(x/60 + wv) * 10); ctx.lineTo(W, FH); ctx.lineTo(0, FH); ctx.fill(); }
      if(casal) ctx.drawImage(casal, 340, 120, 400, 400);
    }
    var gf = ctx.createLinearGradient(0, FH - 260, 0, FH); gf.addColorStop(0, "rgba(7,20,27,0)"); gf.addColorStop(1, "rgba(7,20,27,1)");
    ctx.fillStyle = gf; ctx.fillRect(0, FH - 260, W, 260);
    ctx.fillStyle = "#ffffff"; ctx.font = "800 64px sans-serif";
    var y = FH + 10;
    linhas(ctx, r.titulo || "Pescaria", W - 120).slice(0, 2).forEach(function(l){ ctx.fillText(l, 60, y); y += 74; });
    ctx.fillStyle = "#8fd9cb"; ctx.font = "600 34px sans-serif";
    ctx.fillText((longDate(r.data) + (r.local ? " · " + r.local : "")).slice(0, 60), 60, y); y += 64;
    ctx.font = "700 40px sans-serif";
    (r.capturas || []).slice(0, 4).forEach(function(c){
      ctx.fillStyle = "#43C5B0"; ctx.beginPath(); ctx.arc(76, y - 13, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText((c.qtd + "x " + c.esp + (c.peso ? " · " + fmtNum(c.peso, 2) + " kg" : "") + (c.tam ? " · " + fmtNum(c.tam) + " cm" : "")).slice(0, 34), 100, y);
      if(c.quem){ ctx.fillStyle = "#9bb3ba"; ctx.font = "600 30px sans-serif"; ctx.fillText(c.quem, 100, y + 38); ctx.font = "700 40px sans-serif"; y += 38; }
      y += 62;
    });
    if((r.capturas || []).length > 4){ ctx.fillStyle = "#9bb3ba"; ctx.font = "600 30px sans-serif"; ctx.fillText("+ " + ((r.capturas.length) - 4) + " espécies", 100, y); }
    var cd = r.cond || {}, chips = [cd.mare ? "Maré " + String(cd.mare).toLowerCase() : "", cd.lua ? String(cd.lua) + (isFinite(cd.luaIlum) ? " " + Math.round(cd.luaIlum) + "%" : "") : "", isFinite(cd.onda) && cd.onda !== null ? fmtNum(cd.onda, 1) + " m de onda" : "", isFinite(cd.vento) && cd.vento !== null ? Math.round(cd.vento) + " km/h" : "", isFinite(cd.temp) && cd.temp !== null ? Math.round(cd.temp) + " °C" : ""].filter(Boolean).slice(0, 4);
    if(chips.length && y < H - 280){ ctx.font = "700 26px sans-serif"; var cxp = 60, cyp = H - 232; chips.forEach(function(ch){ var wch = ctx.measureText(ch).width + 36; if(cxp + wch > W - 60){ cxp = 60; cyp += 52; } ctx.fillStyle = "rgba(67,197,176,.16)"; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(cxp, cyp - 30, wch, 42, 21); else ctx.rect(cxp, cyp - 30, wch, 42); ctx.fill(); ctx.fillStyle = "#bfeee5"; ctx.fillText(ch, cxp + 18, cyp); cxp += wch + 12; }); }
    if(r.nota) for(var i=0;i<5;i++) estrela(ctx, 84 + i * 56, H - 150, 24, i < r.nota);
    if(foto && casal) ctx.drawImage(casal, W - 190, H - 190, 130, 130);
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "700 30px sans-serif"; ctx.fillText("Casal Firmino · Siga @firminocasal", 60, H - 78);
    if(CRED.mp) ctx.drawImage(CRED.mp, 60, H - 56, 40, 35);
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = "600 22px sans-serif"; ctx.fillText("App por Mateus Pulido · @mateus_pulido", 110, H - 30);
    return cv.toDataURL("image/jpeg", 0.86);
  });
}
var SH = null;
function openShare(r){
  SH = { r: r, card: null };
  var nf = regFotos(r).length;
  $("shFotosTxt").textContent = nf ? nf + " foto" + (nf > 1 ? "s" : "") + " (do dia e dos peixes)" : "Esta pescaria não tem fotos";
  $("shFotos").checked = nf > 0; $("shFotos").disabled = !nf;
  $("shPrev").innerHTML = "<div class='note' style='padding:20px;'>Montando o cartão...</div>";
  openSheet("sheetShare");
  makeCard(r).then(function(d){ if(!SH || SH.r !== r) return; SH.card = d; $("shPrev").innerHTML = "<img src='" + d + "' alt='Cartão da pescaria'>"; });
}
function fotosParaEnviar(){
  var r = SH.r, lista = [];
  if($("shCard").checked && SH.card) lista.push(Promise.resolve(SH.card));
  if($("shFotos").checked) regFotos(r).filter(function(id){ return !ehVideo(id); }).slice(0, 9).forEach(function(id){ lista.push(fotoGet(id).then(function(f){ return f ? f.data : null; })); });
  return Promise.all(lista).then(function(l){ return l.filter(Boolean); });
}
function enviarFotos(datas, texto, whats){
  var b64 = datas.map(function(d){ return d.split(",")[1]; });
  if(APP && APP.compartilharFotos){
    var r = APP.compartilharFotos(JSON.stringify({ texto: texto, fotos: b64, whatsapp: !!whats, png: datas.some(function(d){ return d.indexOf("data:image/png") === 0; }) }));
    if(r && r.indexOf("err") === 0) toast("Não consegui compartilhar (" + r + ").");
    return;
  }
  try{
    var files = datas.map(function(d, i){ var bin = atob(d.split(",")[1]), u = new Uint8Array(bin.length); for(var k=0;k<bin.length;k++) u[k] = bin.charCodeAt(k); var png = d.indexOf("data:image/png") === 0; return new File([u], "casal-firmino-" + (i+1) + (png ? ".png" : ".jpg"), { type: png ? "image/png" : "image/jpeg" }); });
    if(navigator.canShare && navigator.canShare({ files: files })){ navigator.share({ files: files, text: texto }).catch(function(){}); return; }
  }catch(e){}
  if(navigator.share){ navigator.share({ text: texto }).catch(function(){}); return; }
  if(whats) window.open("https://wa.me/?text=" + encodeURIComponent(texto));
  else toast("Compartilhar não está disponível aqui.");
}
function wireShare(){
  var go2 = function(whats){
    if(!SH) return;
    var r = SH.r;
    fotosParaEnviar().then(function(fs){ enviarFotos(fs, shareText(r), whats); closeSheet("sheetShare"); });
  };
  $("shWhats").addEventListener("click", function(){ go2(true); });
  $("shStory").addEventListener("click", function(){ if(!SH || !CF.stories) return; var rid = SH.r.id; closeSheet("sheetShare"); setTimeout(function(){ CF.stories.abrir("trofeu", { rid: rid }); }, 250); });
  $("shOutros").addEventListener("click", function(){ go2(false); });
  $("shGaleria").addEventListener("click", function(){
    if(!SH) return;
    fotosParaEnviar().then(function(fs){
      if(!fs.length){ toast("Nada para salvar."); return; }
      if(APP && APP.salvarGaleria){ var r = APP.salvarGaleria(JSON.stringify({ fotos: fs.map(function(d){ return d.split(",")[1]; }) })); toast(r && r.indexOf("ok:enviando") === 0 ? "Salvando na galeria…" : r && r.indexOf("ok") === 0 ? "Salvo na galeria (pasta Casal Firmino)." : "Não consegui salvar (" + r + ")."); }
      else fs.forEach(function(d, i){ var a = document.createElement("a"); a.href = d; a.download = "casal-firmino-" + (i+1) + ".jpg"; document.body.appendChild(a); a.click(); a.remove(); });
    });
  });
  $("cfCelebra").addEventListener("click", function(){ this.classList.remove("show"); });
}


function colecaoPids(semId){
  var out = {};
  listRegs().forEach(function(r){ if(r.id === semId) return; (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p) out[p] = true; }); });
  return out;
}
function statsPeixe(pid){
  var st = { n: 0, vezes: 0, maiorPeso: null, maiorTam: null, primeira: null, fotos: [], quem: {}, regs: [] };
  listRegs().forEach(function(r){
    var achou = false;
    (r.capturas || []).forEach(function(c){
      if(pidDe(c) !== pid) return;
      achou = true; st.n += (+c.qtd || 1);
      if(c.quem) st.quem[c.quem] = (st.quem[c.quem] || 0) + (+c.qtd || 1);
      if(c.peso && (!st.maiorPeso || c.peso > st.maiorPeso.c.peso)) st.maiorPeso = { c: c, r: r };
      if(c.tam && (!st.maiorTam || c.tam > st.maiorTam.c.tam)) st.maiorTam = { c: c, r: r };
      (c.fotos || []).forEach(function(f){ st.fotos.push({ id: f, rid: r.id, cap: "<b>" + c.qtd + "× " + esc(nomePeixe(c)) + "</b>" + [c.peso ? fmtNum(c.peso, 2) + " kg" : "", c.quem ? "pego por " + esc(c.quem) : "", brDate(r.data)].filter(Boolean).join(" · ") }); });
    });
    if(achou){ st.vezes++; st.regs.push(r); if(!st.primeira || (r.ts || 0) < (st.primeira.ts || 0)) st.primeira = r; }
  });
  return st;
}
var pxTab = "bib", pxFiltro = "todos", pxBusca = "";
function anelProgresso(v, t){
  var p = t ? v / t : 0, c = 2 * Math.PI * 30;
  return "<svg class='px-ring' viewBox='0 0 74 74'><circle cx='37' cy='37' r='30' fill='none' stroke='rgba(255,255,255,.08)' stroke-width='8'/><circle cx='37' cy='37' r='30' fill='none' stroke='#43C5B0' stroke-width='8' stroke-linecap='round' stroke-dasharray='" + (c * p).toFixed(1) + " " + c.toFixed(1) + "' transform='rotate(-90 37 37)'/><text x='37' y='42' text-anchor='middle' fill='#F5F7F7' font-size='16' font-weight='900' font-family='sans-serif'>" + Math.round(p * 100) + "%</text></svg>";
}
function renderPeixes(){
  var col = colecaoPids(), L = CFPeixes.lista, tem = L.filter(function(p){ return col[p.id]; });
  var porR = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
  L.forEach(function(p){ porR[p.r][1]++; if(col[p.id]) porR[p.r][0]++; });
  $("pxProg").innerHTML = anelProgresso(tem.length, L.length) + "<div><b>" + tem.length + " de " + L.length + " na coleção</b><small>" + (tem.length ? "Cada espécie nova pescada entra aqui. <button class='px-story' data-story='colecao'>" + I("share", "i-xs") + "Postar no story</button>" : "Registre a primeira pescaria para começar a coleção.") + "</small><div class='tiers'><span class='tier t1'>Comuns " + porR[1][0] + "/" + porR[1][1] + "</span><span class='tier t2'>Menos comuns " + porR[2][0] + "/" + porR[2][1] + "</span><span class='tier t3'>Raros " + porR[3][0] + "/" + porR[3][1] + "</span></div></div>";
  var tb = $("pxTabs").querySelectorAll("[data-pt]"); for(var i=0;i<tb.length;i++) tb[i].classList.toggle("on", tb[i].getAttribute("data-pt") === pxTab);
  $("pxBib").style.display = pxTab === "bib" ? "block" : "none";
  $("pxMetas").style.display = pxTab === "metas" ? "block" : "none";
  $("pxIscas").style.display = pxTab === "iscas" ? "block" : "none";
  if(pxTab === "metas"){ renderMetas(); return; }
  $("pxEquip").style.display = pxTab === "equip" ? "block" : "none";
  $("pxMedalhas").style.display = pxTab === "bib" ? "block" : "none";
  if(pxTab === "bib") $("pxMedalhas").innerHTML = "<button class='lg-banner' data-legal='1'>" + I("check") + "<div><b>Pesca legal em Ubatuba</b><small>Licença, tamanho mínimo, defesos e espécies proibidas</small></div>" + I("right") + "</button>" + medalhasHtml();
  if(pxTab === "iscas"){ renderIscas(); return; }
  if(pxTab === "equip"){ renderEquips(); return; }
  var ch = function(v, t){ return "<button class='chip " + (pxFiltro === v ? "on" : "") + "' data-pf='" + v + "'>" + t + "</button>"; };
  var nFig = 0; try{ nFig = CF.album.dados().especies; }catch(e){}
  if(!$("pxVista")){ var pv = document.createElement("div"); pv.id = "pxVista"; $("pxBib").insertBefore(pv, $("pxGrid")); pv.addEventListener("click", function(e){ var b = e.target.closest("[data-pxv]"); if(!b) return; haptic(6); var v = b.getAttribute("data-pxv"); if(v === "alb"){ if(CF.album) CF.album.abrir("fig"); return; } pxVista = v; renderPeixes(); }); }
  $("pxVista").innerHTML = "<div class='px-vista'><div class='seg2'><button data-pxv='fotos' class='" + (pxVista === "fotos" ? "on" : "") + "'>" + I("fish", "i-xs") + "Peixes</button><button data-pxv='figs' class='" + (pxVista === "figs" ? "on" : "") + "'>" + I("layers", "i-xs") + "Nossas figurinhas</button></div><button class='px-alb' data-pxv='alb'>" + I("book", "i-xs") + "Álbum <b>" + nFig + "/" + L.length + "</b></button></div>";
  $("pxChips").innerHTML = ch("todos", "Todos") + ch("tem", "Na coleção") + ch("falta", "Faltando") + ch("estacao", "Da estação") + ch("r3", "Raros") + ch("cuidado", "Cuidado ao pegar") + ch("protegido", "Protegidos") + Object.keys(CFPeixes.HAB).map(function(k){ return ch(k, CFPeixes.HAB[k]); }).join("");
  var q = norm(pxBusca);
  var lista = L.filter(function(p){
    if(q && norm(p.nome + " " + (p.outros || "") + " " + p.sci).indexOf(q) < 0) return false;
    if(pxFiltro === "tem") return !!col[p.id];
    if(pxFiltro === "falta") return !col[p.id];
    if(pxFiltro === "r3") return p.r === 3;
    if(pxFiltro === "estacao") return (p.meses || []).indexOf(new Date().getMonth() + 1) >= 0;
    if(pxFiltro === "cuidado" || pxFiltro === "protegido") return p.grupo === pxFiltro;
    if(CFPeixes.HAB[pxFiltro]) return p.hab.indexOf(pxFiltro) >= 0;
    return true;
  });
  lista.sort(function(a, b){ return (col[b.id] ? 1 : 0) - (col[a.id] ? 1 : 0) || a.r - b.r; });
  var cont = {}; listRegs().forEach(function(r){ (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p) cont[p] = (cont[p] || 0) + (+c.qtd || 1); }); });
  var nFotos = {};
  listRegs().forEach(function(r){ (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p && (c.fotos || []).length) nFotos[p] = (nFotos[p] || 0) + c.fotos.length; }); });
  $("pxGrid").classList.toggle("figs", pxVista === "figs");
  if(pxVista === "figs"){ gradeFigsColecao(lista); $("pxNota").textContent = "As figurinhas de vocês. Toque numa para ver de perto, virar e postar."; return; }
  $("pxGrid").innerHTML = lista.length ? lista.map(function(p){
    var ok = !!col[p.id];
    return "<div class='pxc r" + p.r + (ok ? "" : " lock") + "' data-px='" + p.id + "'><div class='pxa'>" + CFPeixes.desenho(p.id) + "</div>" +
      (ok ? "<span class='cnt'>" + cont[p.id] + "</span>" : "<span class='lk'>" + I("lock") + "</span>") +
      (ok && nFotos[p.id] ? "<span class='nf'>" + I("camera") + nFotos[p.id] + "</span>" : "") +
      (p.grupo ? "<span class='gp " + p.grupo + "' title='" + CFPeixes.GRUPO[p.grupo] + "'>" + I(p.grupo === "cuidado" ? "alert" : "heart") + "</span>" : "") +
      "<b>" + esc(p.nome) + "</b><small>" + CFPeixes.RAR[p.r] + "</small></div>";
  }).join("") : "<div class='empty-big' style='grid-column:1/-1'><b>Nenhum peixe</b>Tente outro filtro.</div>";
  var fs = $("pxGrid").querySelectorAll("[data-pxf]");
  for(var k=0;k<fs.length;k++) (function(el){ fotoMini(el.getAttribute("data-pxf")).then(function(src){ if(src){ el.style.backgroundImage = "url(" + src + ")"; el.innerHTML = ""; } }); })(fs[k]);
  $("pxNota").textContent = "Fotos reais de cada espécie, recortadas e no mesmo padrão. Toque num peixe para conhecer.";
}
var pxAtual = null, pxModo = "", pxVista = "fotos", FIGC = {};
/* coleção vista como figurinhas: as que vocês têm em carta, as que faltam em silhueta */
function gradeFigsColecao(lista){
  var D = null; try{ D = CF.album.dados(); }catch(e){} if(!D || !CF.stories){ pxVista = "fotos"; return; }
  $("pxGrid").innerHTML = lista.length ? lista.map(function(p){ var f = D.F[p.id], ft = window.CFPeixesFotos && CFPeixesFotos[p.id];
    return "<button class='pxfig" + (f ? "" : " falta") + "' data-pxfg='" + p.id + "'>" + (f ? "<span class='pxfig-c'></span>" : "<span class='pxfig-s'>" + (ft ? "<img loading='lazy' decoding='async' src='" + ft + "' alt=''>" : "") + "<em>?</em></span><b>" + esc(p.nome) + "</b>") + "</button>"; }).join("") : "<div class='empty-big' style='grid-column:1/-1'><b>Nenhum peixe</b>Tente outro filtro.</div>";
  var els = $("pxGrid").querySelectorAll(".pxfig:not(.falta)");
  Array.prototype.reduce.call(els, function(pr, el){ return pr.then(function(){ if(pxVista !== "figs" || !document.body.contains(el)) return; var pid = el.getAttribute("data-pxfg"), f = D.F[pid], k = pid + ":" + f.q + ":" + f.nv + ":" + Object.keys(f.ed).length + ":" + (f.foto || "");
    if(FIGC[pid] && FIGC[pid].k === k){ el.firstChild.innerHTML = "<img src='" + FIGC[pid].u + "' alt=''>"; return; }
    return CF.stories.cartaImg(pid, { mini: 1 }).then(function(u){ FIGC[pid] = { k: k, u: u }; el.firstChild.innerHTML = "<img src='" + u + "' alt=''>"; }, function(){}); }); }, Promise.resolve());
}
/* figurinhas do peixe na ficha da coleção: a normal e cada edição especial que você tem */
function pxTri(el, id, f){ el.querySelectorAll("[data-tv]").forEach(function(b){ b.addEventListener("click", function(e){ e.stopPropagation(); haptic(6); el.querySelectorAll("[data-tv]").forEach(function(y){ y.classList.toggle("on", y === b); }); var ti = el.querySelector("#albTriI"); if(ti) ti.innerHTML = CF.album.triInfo(id, f, b.getAttribute("data-tv")); }); }); }
function figsPeixe(id){
  var el = $("pxFigs"); if(!el || !CF.album || !CF.stories) return;
  var D = null; try{ D = CF.album.dados(); }catch(e){ return; }
  var f = D.F[id], p = CFPeixes.porId[id], d = CF.album.dificuldade(id), EDI = CF.album.EDI;
  if(!f){
    el.innerHTML = "<div class='px-fig-falta'><i>" + CF.album.silh(id, 0, 0, CF.album.revela(id, D)) + "<em>" + I("lock", "i-xs") + "</em></i><div><b>Falta no seu álbum</b><small>Dificuldade " + d.n + " de 5 · " + esc(d.nome.toLowerCase()) + "</small><button class='btn sm btn-outline' data-pxfig='falta'>" + I("info", "i-xs") + "Dica para pegar</button></div></div>" + CF.album.trilhaHtml(id, null, "");
    pxTri(el, id, null); return; }
  var eds = [""].concat(Object.keys(f.ed)), NV = CF.album.NIVF[f.nv];
  var info = [(f.nv ? NV.n + " · " : "") + "×" + f.q, f.br ? "brilhante" : "", f.solto ? "soltei " + f.solto : "", f.juntos ? "juntos: " + f.juntos.nomes.join(" e ") : "", Object.keys(f.ed).length ? Object.keys(f.ed).length + (Object.keys(f.ed).length > 1 ? " edições" : " edição") : ""].filter(Boolean).join(" · ");
  el.innerHTML = CF.album.trilhaHtml(id, f, "") + "<div class='px-figs-l'>" + eds.map(function(e){ return "<button data-pxfig='" + e + "'><span class='px-fig-img'></span><small>" + (e ? "<s style='background:" + EDI[e].c + "'></s>" + EDI[e].n : "Normal") + "</small></button>"; }).join("") + "</div><p class='px-figs-i'>" + esc(info) + "</p><button class='btn sm btn-outline px-figs-alb' data-pxfig='alb'>" + I("grid", "i-xs") + "Abrir o álbum</button>";
  pxTri(el, id, f);
  var bs = el.querySelectorAll(".px-fig-img");
  eds.reduce(function(pr, e, i){ return pr.then(function(){ if(!$("pxFigs") || pxAtual !== id) return; return CF.stories.cartaImg(id, { ed: e }).then(function(u){ bs[i].innerHTML = "<img src='" + u + "' alt=''>"; }, function(){}); }); }, Promise.resolve());
}
function openPeixe(id){
  var p = CFPeixes.porId[id]; if(!p) return;
  pxAtual = id;
  var st = statsPeixe(id), ok = st.n > 0;
  pxModo = "foto";
  renderPxHero(p, st);
  var h = "<div class='px-title'><div><h2>" + esc(p.nome) + "</h2><i>" + esc(p.sci) + (p.outros ? " · " + esc(p.outros) : "") + "</i></div>" +
    "<span class='px-un " + (ok ? "" : "no") + "'>" + I(ok ? "check" : "lock") + (ok ? "Na coleção" : "Bloqueado") + "</span></div>";
  try{ h += CF.caicara.nomeUba(p); }catch(e){}
  h += "<div class='chipline' style='margin-top:8px;'><span class='tier t" + p.r + "'>" + CFPeixes.RAR[p.r] + "</span>" + p.hab.map(function(k){ return "<span class='tag'>" + CFPeixes.HAB[k] + "</span>"; }).join("") + "</div>";
  h += "<div class='sec-t'>" + I("layers") + "Figurinhas deste peixe</div><div class='px-figs' id='pxFigs'></div>";
  if(st.fotos.length) h += "<div class='sec-t' id='pxNossas'>" + I("camera") + "Fotos de vocês (" + st.fotos.length + ")</div><div class='gal px-nossas'>" + st.fotos.map(function(f, i){ return "<div data-pxg='" + i + "' data-pxgf='" + f.id + "'></div>"; }).join("") + "</div>";
  var ag = null; try{ if(p.prev) ag = CFPrev.speciesNow(p.prev); }catch(e){}
  if(ag && isFinite(ag.score)) h += "<div class='px-agora'>" + I("target") + "<div style='flex:1'>Agora, pela maré e pelo mar de " + esc(CFPrev.place().nome) + "</div><b style='color:" + (ag.score >= 64 ? "#43C5B0" : ag.score >= 40 ? "#E0B85C" : "#E0645A") + "'>" + Math.round(ag.score) + "</b></div>";
  var lin = function(ic, t, v){ return v ? I(ic) + "<div><b>" + t + "</b>" + esc(v) + "</div>" : ""; };
  if(p.grupo) h += "<div class='px-grupo " + p.grupo + "'>" + I(p.grupo === "cuidado" ? "alert" : "heart") + "<div><b>" + CFPeixes.GRUPO[p.grupo] + "</b>" + esc(p.manejo || "") + "</div></div>";
  else if(p.manejo) h += "<div class='px-grupo'>" + I("info") + "<div><b>Como soltar</b>" + esc(p.manejo) + "</div></div>";
  h += legalBloco("peixe", p.id);
  if(p.meses && p.meses.length < 12) h += "<div class='px-meses'>" + ["J","F","M","A","M","J","J","A","S","O","N","D"].map(function(l, k){ return "<i class='" + (p.meses.indexOf(k + 1) >= 0 ? "on" : "") + (new Date().getMonth() === k ? " hoje" : "") + "'>" + l + "</i>"; }).join("") + "<small>quando aparece mais</small></div>";
  h += "<div class='sec-t'>" + I("info") + "Conhecer</div><div class='px-info'>" + lin("fish", "Sobre", p.sobre) + lin("pin", "Onde em Ubatuba", p.onde) + lin("calendar", "Época", p.epoca) + lin("worm", "Isca", p.isca) + lin("ruler", "Tamanho comum", p.tam) + lin("sparkle", "Dica", p.dica) + "</div>";
  var iscasP = CFIscas.lista.filter(function(x){ return (x.peixes || []).indexOf(p.id) >= 0; });
  if(iscasP.length) h += "<div class='sec-t'>" + I("worm") + "Iscas para ele</div><div class='px-iscas'>" + iscasP.map(function(x){ var e = estoque(x.id); return "<button data-pxisca='" + x.id + "'>" + CFIscas.desenho(x.id) + "<b>" + esc(x.nome) + "</b><small class='" + (e.qtd > 0 ? "tem" : "") + "'>" + (e.qtd > 0 ? "na caixa: " + fmtQtd(e.qtd, e.un) : "não tem") + "</small></button>"; }).join("") + "</div>";
  var como = null; try{ if(p.prev) como = CFPrev.speciesHow(p.prev); }catch(e){}
  if(como) h += "<div class='sec-t'>" + I("rod") + "Como pescar</div><div class='px-info'>" + lin("rod", "Montagem", como.montagem) + lin("wave", "Técnica", como.tecnica) + lin("users", "A dois", como.casal) + "</div>";
  var par = (p.parecidos || []).filter(function(x){ return x !== p.id && CFPeixes.porId[x]; });
  if(p.difere) h += "<div class='sec-t'>" + I("search") + "Como diferenciar</div><div class='px-dif'>" + (par.length ? "<div class='px-dif-l'>" + par.map(function(x){ return "<button data-pxpar='" + x + "'>" + CFPeixes.desenho(x) + "<span>" + esc(CFPeixes.porId[x].nome) + "</span></button>"; }).join("") + "</div>" : "") + "<p>" + esc(p.difere) + "</p></div>";
  if(p.cozinha) h += "<div class='sec-t'>" + I("sparkle") + "Na cozinha</div><div class='px-coz'>" + esc(p.cozinha) + "</div>";
  try{ h += CF.caicara.peixeExtra(p); }catch(e){}
  if(p.aviso && !/tamanho|defeso|amea|regra|protegid/i.test(p.aviso)) h += "<div class='px-aviso'>" + I("alert") + "<div>" + esc(p.aviso) + " </div></div>";
  h += "<div class='sec-t'>" + I("heart") + "Vocês e este peixe</div>";
  if(ok){
    var qk = Object.keys(st.quem).sort(function(a, b){ return st.quem[b] - st.quem[a]; });
    h += "<div class='kpis'><div class='kpi'><b>" + st.n + "</b><small>Pescados</small></div><div class='kpi'><b>" + st.vezes + "</b><small>Pescarias</small></div><div class='kpi'><b>" + (st.maiorPeso ? fmtNum(st.maiorPeso.c.peso, 2) : "--") + "</b><small>Maior (kg)</small></div></div>";
    h += "<div class='note' style='font-style:normal;font-size:12px;'>Primeira vez: " + brDate(st.primeira.data) + (st.primeira.local ? " em " + esc(st.primeira.local) : "") + (st.maiorTam ? " · maior: " + fmtNum(st.maiorTam.c.tam) + " cm" : "") + (qk.length ? " · quem mais pegou: " + esc(qk[0]) : "") + "</div>";
  }else h += "<div class='note' style='font-style:normal;font-size:12px;'>Ainda não pescaram. Quando registrarem um " + esc(p.nome.toLowerCase()) + ", ele entra na coleção com a foto de vocês.</div>";
  h += "<div class='px-btns'><button data-pa='diario'" + (ok ? "" : " disabled style='opacity:.4'") + ">" + I("book") + "Pescarias</button><button data-pa='mapa'" + (ok ? "" : " disabled style='opacity:.4'") + ">" + I("map") + "No mapa</button><button data-pa='meta'>" + I("target") + "Criar meta</button>" + (ok ? "<button data-pa='post'>" + I("share") + "Compartilhar</button>" : "") + "</div>";
  $("pxBody").innerHTML = h;
  bgFill($("pxBody"), "data-pxgf");
  figsPeixe(id);
  $("pxBody").scrollTop = 0;
  $("pxBody").onclick = function(e){
    var g = e.target.closest("[data-pxg]"); if(g){ showPhotos(st.fotos, +g.getAttribute("data-pxg")); return; }
    var fg = e.target.closest("[data-pxfig]"); if(fg){ haptic(8); var fe = fg.getAttribute("data-pxfig"); if(fe === "falta") CF.album.dicaFalta(id); else if(fe === "alb"){ closeSheet("sheetPeixe"); CF.album.abrir("fig"); } else CF.album.zoom(id, fe); return; }
    var pp = e.target.closest("[data-pxpar]"); if(pp){ var sb = $("sheetPeixe").querySelector(".sheet-body"); openPeixe(pp.getAttribute("data-pxpar")); if(sb) sb.scrollTop = 0; return; }
    var b = e.target.closest("[data-pa]"); if(!b) return;
    var a = b.getAttribute("data-pa");
    if(a === "diario"){ closeSheet("sheetPeixe"); diaryPeixe = id; diaryFiltro = "todos"; go("diario"); renderDiary(); }
    else if(a === "mapa"){ closeSheet("sheetPeixe"); MapC.f.esp = p.nome; go("mapa"); setTimeout(function(){ MapC.render(); MapC.fit(); }, 400); toast("Mapa mostrando onde pegaram " + p.nome + "."); }
    else if(a === "meta") openMeta({ k: "especie", pid: id, n: 1, periodo: "sempre" });
    else if(a === "post"){ closeSheet("sheetPeixe"); setTimeout(function(){ CF.stories.abrir("figurinha", { pid: id }); }, 220); }
  };
  openSheet("sheetPeixe");
}
function pxFotosHtml(p){
  var L = CFPeixes.fotos ? CFPeixes.fotos(p.id) : []; if(L.length < 2) return "";
  var f = null; try{ f = CF.album.dados().F[p.id]; }catch(e){}
  var RR = CF.album.RAR, rar = function(d){ return d >= 3 ? 3 : d === 2 ? 2 : d === 1 ? 1 : 0; };
  return "<div class='pxf-l'>" + L.map(function(x, i){ var r = rar(x.dif || 0), tem = f && f.vars && f.vars[i];
    return "<button class='pxf" + (i ? "" : " on") + "' data-pxf='" + i + "' style='--rc:" + RR[r].c + "'><img src='" + x.src + "' alt=''><b>" + esc(x.tn || (i ? (x.dif >= 3 ? "Foto rara" : "Foto " + (i + 1)) : p.nome)) + "</b><small>" + RR[r].n + (tem ? " · na figurinha" : "") + "</small></button>"; }).join("") + "</div><p class='pxf-i' id='pxFi'></p>";
}
function pxFotoInfo(p, i){
  var L = CFPeixes.fotos(p.id), x = L[i] || {}, cr = CFPeixes.credito(p.id, i) || {}, ch = i && CF.album.chanceFoto ? CF.album.chanceFoto(p.id, i) : null;
  return (x.sci ? "<i>" + esc(x.sci) + "</i> · " : i ? "" : "<i>" + esc(p.sci) + "</i> · ") + (i ? (x.dif >= 3 ? "figurinha rara: só em peixe raro ou momento raro (" + ch.raro + "%)" : "figurinha: " + ch.comum + "% de chance a cada captura") : "foto principal da figurinha") + (cr.autor ? "<br><small>Foto: " + esc(cr.autor.slice(0, 50)) + " · " + esc(cr.licenca || "") + " · " + esc(cr.fonte || "Wikimedia Commons") + "</small>" : "");
}
function renderPxHero(p, st){
  $("pxHero").innerHTML = "<div class='pxh-svg'>" + CFPeixes.desenho(p.id) + "</div>" + pxFotosHtml(p) +
    (st.fotos.length ? "<button class='pxh-nossas' data-pxir='1'>" + I("camera") + st.fotos.length + " foto" + (st.fotos.length > 1 ? "s" : "") + " de vocês</button>" : "");
  var fi0 = $("pxFi"); if(fi0) fi0.innerHTML = pxFotoInfo(p, 0);
  $("pxHero").onclick = function(e){ var bf = e.target.closest("[data-pxf]"); if(bf){ haptic(6); var i = +bf.getAttribute("data-pxf"), im = $("pxHero").querySelector(".pxh-svg img"); if(im) im.src = CFPeixes.fotos(p.id)[i].src; $("pxHero").querySelectorAll("[data-pxf]").forEach(function(b){ b.classList.toggle("on", b === bf); }); var fi = $("pxFi"); if(fi) fi.innerHTML = pxFotoInfo(p, i); return; }
    if(e.target.closest("[data-pxir]")){ var g = $("pxNossas"); if(g) g.scrollIntoView({ behavior: "smooth", block: "start" }); } };
}

var Wiki = {
  urls: {}, baixando: false,
  get: function(pid){
    if(!DB) return Promise.resolve(null);
    return new Promise(function(res){ try{ var r = DB.transaction("wiki").objectStore("wiki").get(pid); r.onsuccess = function(){ res(r.result || null); }; r.onerror = function(){ res(null); }; }catch(e){ res(null); } });
  },
  put: function(o){ if(!DB) return; try{ DB.transaction("wiki", "readwrite").objectStore("wiki").put(o); }catch(e){} },
  url: function(pid){
    var self = this;
    if(this.urls[pid]) return Promise.resolve(this.urls[pid]);
    return this.get(pid).then(function(o){ if(o && o.b){ self.urls[pid] = { src: URL.createObjectURL(o.b), cred: o.cred, lic: o.lic, pag: o.pag }; return self.urls[pid]; } return null; });
  },
  json: function(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error("http"); return r.json(); }); },
  baixar: function(p){
    var self = this, titulo = encodeURIComponent(p.wiki.replace(/ /g, "_")), img = null, pag = "";
    var resumo = function(lang){ return self.json("https://" + lang + ".wikipedia.org/api/rest_v1/page/summary/" + titulo).then(function(j){ img = (j.thumbnail || j.originalimage || {}).source || null; pag = j.content_urls && j.content_urls.mobile ? j.content_urls.mobile.page : ""; if(!img) throw new Error("sem"); }); };
    return resumo("pt").catch(function(){ return resumo("en"); }).then(function(){
      var arq = decodeURIComponent((img.split("/thumb/")[1] || img.split("/commons/")[1] || "").split("/").slice(2, 3)[0] || "");
      var grande = img.replace(/\/\d+px-/, "/640px-");
      var cred = Promise.resolve({ cred: "Wikimedia Commons", lic: "" });
      if(arq) cred = self.json("https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=extmetadata&titles=File:" + encodeURIComponent(arq)).then(function(j){
        var pg = j.query && j.query.pages ? j.query.pages[Object.keys(j.query.pages)[0]] : null, m = pg && pg.imageinfo ? pg.imageinfo[0].extmetadata : {};
        var txt = function(k){ return m[k] ? String(m[k].value).replace(/<[^>]+>/g, "").trim() : ""; };
        return { cred: txt("Artist") || "Wikimedia Commons", lic: txt("LicenseShortName") };
      }).catch(function(){ return { cred: "Wikimedia Commons", lic: "" }; });
      return Promise.all([fetch(grande).then(function(r){ if(!r.ok) return fetch(img); return r; }).then(function(r){ return r.blob(); }), cred]);
    }).then(function(x){ self.put({ pid: p.id, b: x[0], cred: x[1].cred, lic: x[1].lic, pag: pag, t: Date.now() }); return true; });
  },
  baixarTodas: function(){
    if(this.baixando || !navigator.onLine || !DB) return;
    var self = this, lista = CFPeixes.lista.slice(), i = 0;
    this.baixando = true;
    (function prox(){
      if(i >= lista.length){ self.baixando = false; return; }
      var p = lista[i++];
      self.get(p.id).then(function(o){ if(o) return; return self.baixar(p).catch(function(){}); }).then(function(){ setTimeout(prox, 250); });
    })();
  },
  mostrar: function(p, el, msg, credEl){
    var self = this;
    this.url(p.id).then(function(u){
      if(u) return u;
      if(!navigator.onLine) throw new Error("off");
      return self.baixar(p).then(function(){ return self.url(p.id); });
    }).then(function(u){
      if(!u) throw new Error("sem");
      el.style.backgroundImage = "url(" + u.src + ")"; if(msg) msg.style.display = "none";
      if(credEl){ credEl.textContent = "Foto: " + u.cred + (u.lic ? " · " + u.lic : "") + " · Wikimedia Commons"; credEl.style.display = "block"; }
    }).catch(function(e){ if(msg) msg.textContent = e && e.message === "off" ? "Sem internet: a foto real aparece depois que for baixada uma vez." : "Não encontrei foto deste peixe agora."; });
  }
};

var METAS_K = [["especie","Pescar um peixe"],["total","Total de peixes"],["especies","Espécies diferentes"],["peso","Peixe pesado"],["tamanho","Peixe grande"],["pescarias","Ir pescar"]];
var PERIODOS = [["sempre","Sem prazo"],["ano","Este ano"],["mes","Este mês"]];
var SUGESTOES = [
  { k: "especie", pid: "robalo", n: 1, periodo: "sempre" }, { k: "total", n: 10, periodo: "mes" }, { k: "especies", n: 5, periodo: "ano" },
  { k: "peso", peso: 3, periodo: "sempre" }, { k: "especies", n: 10, periodo: "sempre" }, { k: "pescarias", n: 4, periodo: "mes" },
  { k: "especie", pid: "garoupa", n: 1, periodo: "sempre" }, { k: "tamanho", tam: 60, periodo: "sempre" }, { k: "especie", pid: "lula", n: 20, periodo: "ano" }
];
function listMetas(){ return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return !r.apagado && r.tipo === "meta"; }).sort(function(a, b){ return (a.feita ? 1 : 0) - (b.feita ? 1 : 0) || (b.ts || 0) - (a.ts || 0); }); }
function metaTitulo(m){
  var nome = m.pid && CFPeixes.porId[m.pid] ? CFPeixes.porId[m.pid].nome : "peixe";
  var per = m.periodo === "mes" ? " este mês" : m.periodo === "ano" ? " este ano" : "";
  var quem = m.quem && m.quem !== "casal" ? " (" + m.quem + ")" : "";
  if(m.k === "especie") return (m.n > 1 ? "Pescar " + m.n + " " + nome.toLowerCase() + (/[aeiou]$/i.test(nome) ? "s" : "") : "Pescar um" + (/a$/i.test(nome) ? "a " : " ") + nome.toLowerCase()) + per + quem;
  if(m.k === "total") return "Pescar " + m.n + " peixes" + per + quem;
  if(m.k === "especies") return m.n + " espécies diferentes" + (m.periodo === "sempre" ? " na coleção" : per) + quem;
  if(m.k === "peso") return "Um " + (m.pid ? nome.toLowerCase() : "peixe") + " com mais de " + fmtNum(m.peso, 1) + " kg" + per + quem;
  if(m.k === "tamanho") return "Um " + (m.pid ? nome.toLowerCase() : "peixe") + " com mais de " + fmtNum(m.tam) + " cm" + per + quem;
  if(m.k === "pescarias") return "Ir pescar " + m.n + " vezes" + per + quem;
  return "Meta";
}
function metaProg(m){
  var now = new Date(), ini = 0;
  if(m.periodo === "mes") ini = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  if(m.periodo === "ano") ini = new Date(now.getFullYear(), 0, 1).getTime();
  var rs = listRegs().filter(function(r){ return (r.ts || 0) >= ini; }), v = 0, alvo = m.n || 1, ks = {};
  var vale = function(c){ return !m.quem || m.quem === "casal" || c.quem === m.quem; };
  rs.forEach(function(r){
    (r.capturas || []).forEach(function(c){
      if(!vale(c)) return;
      var p = pidDe(c), q = +c.qtd || 1;
      if(m.k === "especie" && p === m.pid) v += q;
      if(m.k === "total") v += q;
      if(m.k === "especies") ks[chavePeixe(c)] = 1;
      if(m.k === "peso" && c.peso && (!m.pid || p === m.pid)) v = Math.max(v, c.peso);
      if(m.k === "tamanho" && c.tam && (!m.pid || p === m.pid)) v = Math.max(v, c.tam);
    });
    if(m.k === "pescarias" && (!m.quem || m.quem === "casal" || (r.pessoas || []).indexOf(m.quem) >= 0)) v++;
  });
  if(m.k === "especies") v = Object.keys(ks).length;
  if(m.k === "peso") alvo = m.peso || 1;
  if(m.k === "tamanho") alvo = m.tam || 1;
  return { v: v, alvo: alvo, pct: Math.min(1, v / alvo), feito: v >= alvo,
    txt: m.k === "peso" ? (v ? fmtNum(v, 2) : "0") + "/" + fmtNum(alvo, 1) + " kg" : m.k === "tamanho" ? fmtNum(v) + "/" + fmtNum(alvo) + " cm" : Math.min(v, alvo) + "/" + alvo };
}
function metaCard(m, compacto){
  var pr = metaProg(m), ic = m.pid && CFPeixes.porId[m.pid] ? CFPeixes.desenho(m.pid) : I(m.k === "pescarias" ? "calendar" : m.k === "peso" ? "scale" : m.k === "tamanho" ? "ruler" : m.k === "especies" ? "grid" : "target");
  return "<div class='meta" + (pr.feito ? " ok" : "") + "' data-meta='" + m.id + "'><div class='mi'>" + (pr.feito ? I("trophy2") : ic) + "</div><div class='mb'><div class='mt'>" + esc(metaTitulo(m)) + "</div>" +
    "<div class='ms'>" + (pr.feito ? "Cumprida" + (m.feita ? " em " + brDate(isoDate(new Date(m.feita))) : "") + "!" : PERIODOS.filter(function(x){ return x[0] === (m.periodo || "sempre"); })[0][1] + (m.autor ? " · criada por " + esc(m.autor) : "")) + "</div>" +
    "<div class='bar'><i style='width:" + Math.round(pr.pct * 100) + "%'></i></div></div><div class='mv'>" + pr.txt + "</div>" + (compacto ? "" : "<button class='mx' data-mdel='" + m.id + "'>" + I("trash", "i-xs") + "</button>") + "</div>";
}
function renderMetas(){
  var ms = listMetas();
  $("metasList").innerHTML = ms.length ? ms.map(function(m){ return metaCard(m); }).join("") : "<div class='empty-big'><div class='e1'>" + I("target") + "</div><b>Nenhuma meta ainda</b>Crie metas para o casal: pescar um robalo, 10 peixes no mês, completar a coleção...</div>";
  var usadas = ms.map(function(m){ return metaTitulo(m); });
  $("metasSug").innerHTML = SUGESTOES.filter(function(sg){ return usadas.indexOf(metaTitulo(sg)) < 0; }).slice(0, 6).map(function(sg, i){ return "<button class='pchip' data-sug='" + SUGESTOES.indexOf(sg) + "'>" + I("plus") + esc(metaTitulo(sg)) + "</button>"; }).join("");
}
var MT = null;
function openMeta(preset){
  MT = { k: "especie", pid: "robalo", n: 1, peso: 2, tam: 50, periodo: "sempre", quem: "casal" };
  if(preset) for(var k in preset) MT[k] = preset[k];
  renderMetaForm();
  openSheet("sheetMeta");
}
function renderMetaForm(){
  var m = MT, chs = function(campo, lista){ return "<div class='pchips'>" + lista.map(function(o){ return "<button class='pchip " + (m[campo] === o[0] ? "on" : "") + "' data-mf2='" + campo + "' data-v='" + o[0] + "'>" + o[1] + "</button>"; }).join("") + "</div>"; };
  var h = "<div class='field'><label>Tipo de meta</label>" + chs("k", METAS_K) + "</div>";
  if(m.k === "especie" || m.k === "peso" || m.k === "tamanho") h += "<div class='field'><label>Peixe</label><select id='mtPeixe'>" + (m.k !== "especie" ? "<option value=''>Qualquer peixe</option>" : "") + CFPeixes.lista.map(function(p){ return "<option value='" + p.id + "'" + (m.pid === p.id ? " selected" : "") + ">" + esc(p.nome) + "</option>"; }).join("") + "</select></div>";
  if(m.k === "peso") h += "<div class='field'><label>Mais de quantos kg?</label><input type='number' id='mtPeso' step='0.1' min='0.1' value='" + m.peso + "' inputmode='decimal'></div>";
  else if(m.k === "tamanho") h += "<div class='field'><label>Mais de quantos cm?</label><input type='number' id='mtTam' step='1' min='1' value='" + m.tam + "' inputmode='numeric'></div>";
  else h += "<div class='field'><label>Quantos?</label><div class='stepper'><button data-mtn='-1'>" + I("minus") + "</button><input type='number' id='mtN' min='1' value='" + m.n + "' inputmode='numeric'><button data-mtn='1'>" + I("plus") + "</button></div></div>";
  h += "<div class='field'><label>Prazo</label>" + chs("periodo", PERIODOS) + "</div>";
  h += "<div class='field'><label>De quem</label>" + chs("quem", [["casal", modoCasal() ? "Da dupla" : "Minhas"]].concat(modoCasal() ? dupla().map(function(n){ return [n, n]; }) : [])) + "</div>";
  h += "<div class='meta' style='margin:6px 0 0 0;'><div class='mi'>" + I("target") + "</div><div class='mb'><div class='mt'>" + esc(metaTitulo(lerMetaForm())) + "</div><div class='ms'>Prévia da meta</div></div></div>";
  $("mtBody").innerHTML = h;
}
function lerMetaForm(){
  var m = MT;
  if($("mtPeixe")) m.pid = $("mtPeixe").value || null;
  if($("mtN")) m.n = Math.max(1, Math.round(num($("mtN").value) || 1));
  if($("mtPeso")) m.peso = Math.max(0.1, num($("mtPeso").value) || 1);
  if($("mtTam")) m.tam = Math.max(1, num($("mtTam").value) || 1);
  if(m.k === "especie" && !m.pid) m.pid = "robalo";
  return m;
}
function checkMetas(){
  listMetas().forEach(function(m){
    if(m.feita) return;
    if(metaProg(m).feito){
      var c = JSON.parse(JSON.stringify(m)); c.feita = Date.now();
      saveLocal(c);
      try{ if(Ofertas.meta(c, metaTitulo(m))) return; }catch(e){}
      $("ceArte").innerHTML = logoCasal("ce-logo");
      $("ceTxt").textContent = "Meta cumprida!"; $("ceSub").textContent = metaTitulo(m);
      $("cfCelebra").classList.add("show"); haptic(80);
      clearTimeout(celebrar.t); celebrar.t = setTimeout(function(){ $("cfCelebra").classList.remove("show"); }, 3000);
    }
  });
}
function wirePeixes(){
  $("pxTabs").addEventListener("click", function(e){ var b = e.target.closest("[data-pt]"); if(b){ pxTab = b.getAttribute("data-pt"); renderPeixes(); } });
  $("pxChips").addEventListener("click", function(e){ var b = e.target.closest("[data-pf]"); if(b){ pxFiltro = b.getAttribute("data-pf"); renderPeixes(); } });
  $("pxBusca").addEventListener("input", function(){ pxBusca = this.value; renderPeixes(); });
  $("pxGrid").addEventListener("click", function(e){ var g = e.target.closest("[data-pxfg]"); if(g){ haptic(8); var gp = g.getAttribute("data-pxfg"); if(g.classList.contains("falta")) openPeixe(gp); else CF.album.zoom(gp); return; } var c = e.target.closest("[data-px]"); if(c) openPeixe(c.getAttribute("data-px")); });
  $("btnNovaMeta").addEventListener("click", function(){ openMeta(); });
  $("metasSug").addEventListener("click", function(e){ var b = e.target.closest("[data-sug]"); if(!b) return; var sg = JSON.parse(JSON.stringify(SUGESTOES[+b.getAttribute("data-sug")])); sg.id = newId("m"); sg.tipo = "meta"; sg.quem = "casal"; sg.ts = Date.now(); sg.autor = cfg.dono || ""; saveLocal(sg).then(function(){ toast("Meta criada: " + metaTitulo(sg)); checkMetas(); }); });
  $("metasList").addEventListener("click", function(e){
    var d = e.target.closest("[data-mdel]");
    if(d){ var m = regs[d.getAttribute("data-mdel")]; if(!m) return; var copia = JSON.parse(JSON.stringify(m)); saveLocal({ id: m.id, tipo: "meta", apagado: true }).then(function(){ toast("Meta apagada.", "DESFAZER", function(){ saveLocal(copia); }); }); return; }
    var c = e.target.closest("[data-meta]"); if(c){ var mm = regs[c.getAttribute("data-meta")]; if(mm && mm.pid) openPeixe(mm.pid); }
  });
  $("mtBody").addEventListener("click", function(e){
    var b = e.target.closest("button"); if(!b || !MT) return;
    lerMetaForm();
    if(b.hasAttribute("data-mf2")){ MT[b.getAttribute("data-mf2")] = b.getAttribute("data-v"); if(MT.k === "especie" && !MT.pid) MT.pid = "robalo"; }
    else if(b.hasAttribute("data-mtn")) MT.n = Math.max(1, (MT.n || 1) + (+b.getAttribute("data-mtn")));
    else return;
    renderMetaForm();
  });
  $("mtBody").addEventListener("change", function(){ if(MT){ lerMetaForm(); renderMetaForm(); } });
  $("mtSave").addEventListener("click", function(){
    var m = lerMetaForm(), r = { id: newId("m"), tipo: "meta", k: m.k, pid: m.k === "especies" || m.k === "total" || m.k === "pescarias" ? null : m.pid, n: m.n, peso: m.peso, tam: m.tam, periodo: m.periodo, quem: m.quem, ts: Date.now(), autor: cfg.dono || "" };
    MT = null;
    saveLocal(r).then(function(){ closeSheet("sheetMeta"); pxTab = "metas"; if(screen === "peixes") renderPeixes(); toast("Meta criada."); checkMetas(); });
  });
}

function renderHoje(){
  var home = $("screen-home"); if(!home) return;
  var card = $("hojeCard");
  if(!card){ card = document.createElement("div"); card.id = "hojeCard"; home.appendChild(card); }
  var h = new Date().getHours(), oi = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  var regsL = listRegs(), col = colecaoPids(), nCol = Object.keys(col).length, metas = listMetas().filter(function(m){ return !m.feita; });
  var o = "";
  if(!cfg.dicaVista) o += "<div class='dica'>" + I("info") + "<div>Toque no <b>+</b> para registrar uma pescaria: escolha os peixes, tire fotos e pronto. Cada peixe novo entra na coleção da aba <b>Peixes</b>.</div><button id='dicaX'>" + I("close", "i-xs") + "</button></div>";
  o += "<div class='cf-card hoje'><div class='hoje-top'><div class='hav'>" + (cfg.dono ? CFChar.cabeca(cfg.dono, look(cfg.dono)) : I("user")) + "</div><div><b>" + oi + (cfg.dono ? ", " + esc(cfg.dono) : "") + "!</b><small>" + regsL.length + " pescaria" + (regsL.length === 1 ? "" : "s") + " registrada" + (regsL.length === 1 ? "" : "s") + " · " + nCol + " de " + CFPeixes.lista.length + " peixes na coleção</small></div></div>";
  var bons = [];
  try{ CFPeixes.lista.forEach(function(p){ if(!p.prev) return; var s = CFPrev.speciesNow(p.prev); if(s && isFinite(s.score)) bons.push({ p: p, s: s.score }); }); }catch(e){}
  bons.sort(function(a, b){ return b.s - a.s; });
  var vistos = {};
  bons.filter(function(x){ if(vistos[x.p.prev]) return false; vistos[x.p.prev] = 1; return true; }).slice(0, 2).forEach(function(x){
    o += "<div class='hoje-row' data-hpx='" + x.p.id + "'><div class='hr-i'>" + CFPeixes.desenho(x.p.id) + "</div><div class='hr-t'><b>" + esc(x.p.nome) + "</b><span>Bom para pescar agora em " + esc(CFPrev.place().nome) + "</span></div><div class='hr-v'>" + Math.round(x.s) + "</div></div>";
  });
  metas.slice(0, 2).forEach(function(m){ var pr = metaProg(m); o += "<div class='hoje-row' data-hmeta='1'><div class='hr-i' style='width:30px;color:var(--accent)'>" + I("target") + "</div><div class='hr-t'><b>" + esc(metaTitulo(m)) + "</b><div class='bar' style='height:6px;border-radius:3px;background:rgba(255,255,255,.07);margin-top:5px;overflow:hidden;'><i style='display:block;height:100%;width:" + Math.round(pr.pct * 100) + "%;background:var(--accent)'></i></div></div><div class='hr-v' style='font-size:12px'>" + pr.txt + "</div></div>"; });
  try{
    var temI = [], acabI = [];
    CFIscas.lista.forEach(function(x){ var e = estoque(x.id); if(e.qtd > 0) temI.push(fmtQtd(e.qtd, e.un) + " de " + x.nome.toLowerCase()); if(e.min && e.qtd <= e.min) acabI.push(x.nome.toLowerCase()); });
    if(temI.length || acabI.length) o += "<div class='hoje-row' data-hisca='1'><div class='hr-i' style='width:30px;color:var(--accent)'>" + I("box") + "</div><div class='hr-t'><b>Caixa de iscas</b><span>" + esc(acabI.length ? "Acabando: " + acabI.join(", ") : temI.slice(0, 2).join(" · ") + (temI.length > 2 ? " e mais " + (temI.length - 2) : "")) + "</span></div>" + I("right", "i-xs") + "</div>";
    var av = montarAvisos()[0];
    if(av) o += "<div class='hoje-row' data-hav='1'><div class='hr-i' style='width:30px;color:#ffd58a'>" + I("bell") + "</div><div class='hr-t'><b>" + esc(av.titulo) + "</b><span>Lembrete " + quandoTxt(av.t) + "</span></div>" + I("right", "i-xs") + "</div>";
  }catch(e){}
  var ultima = regsL.filter(function(x){ return !x.aberta; })[0];
  if(ultima){ var u = ultima; o += "<div class='hoje-row' data-hrec='" + u.id + "'><div class='hr-i' style='width:30px;color:var(--accent)'>" + I("book") + "</div><div class='hr-t'><b>" + esc(u.titulo || "Pescaria") + "</b><span>Última pescaria · " + brDate(u.data) + (totalPeixes(u) ? " · " + totalPeixes(u) + " peixes" : "") + "</span></div>" + I("right", "i-xs") + "</div>"; }
  try{ o += hojeExtrasHtml(); }catch(e){}
  o += "<div class='hoje-btns'><button class='btn hoje-btn' id='hojeAdd'>" + I("plus") + "REGISTRAR</button><button class='btn hoje-btn vivo-btn' id='hojeComecar' data-vivo='comecar'><i class='vv-dot'></i>COMEÇAR AGORA</button></div></div>";
  card.innerHTML = o;
  vivoUI();
  card.onclick = function(e){
    if(e.target.closest("#dicaX")){ cfg.dicaVista = 1; saveCfg(); renderHoje(); return; }
    if(e.target.closest("#hojeAdd")){ openForm(null); return; }
    var a = e.target.closest("[data-hpx]"); if(a){ openPeixe(a.getAttribute("data-hpx")); return; }
    if(e.target.closest("[data-hmeta]")){ pxTab = "metas"; go("peixes"); return; }
    if(e.target.closest("[data-hisca]")){ pxTab = "iscas"; go("peixes"); return; }
    if(e.target.closest("[data-hav]")){ go("ajustes"); setTimeout(function(){ var el = $("avisosBox"); if(el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 250); return; }
    var r = e.target.closest("[data-hrec]"); if(r) openView(r.getAttribute("data-hrec"));
  };
}

var refreshT = null;
function refreshAll(soft){
  clearTimeout(refreshT);
  refreshT = setTimeout(function(){
    if(screen === "diario") renderDiary();
    if(screen === "nos") renderNos();
    if(screen === "ajustes") renderAjustes();
    if(screen === "peixes") renderPeixes();
    if(screen === "home") renderHoje(); else vivoUI();
    if(MapC.map) MapC.render();
    if(!soft && viewId && regs[viewId] && !regs[viewId].apagado && sheetStack[sheetStack.length-1] === "sheetView") openView(viewId);
  }, 120);
}
function migrateOldPins(){
  var old = null; try{ old = JSON.parse(localStorage.getItem("casal_firmino_pins") || "null"); }catch(e){}
  if(!old || !old.length || localStorage.getItem("cf_pins_migrados")) return Promise.resolve();
  var list = old.map(function(p){ return { id: "rold" + p.id, tipo: "pesca", titulo: p.local || "Pescaria", data: p.data, hora: p.hora, lat: p.lat, lon: p.lon, local: p.local || "",
    pessoas: dupla(), modo: "praia", capturas: p.capturas ? [{ esp: p.capturas, qtd: 1, fotos: [] }] : [], iscas: "", nota: 0, fotos: [], obs: p.observacao || "", cond: null,
    ts: new Date(p.data + "T" + (p.hora || "12:00") + ":00").getTime(), criado: p.criadoEm, alterado: p.criadoEm || 1, dev: cfg.dev, autor: "" }; });
  try{ localStorage.setItem("cf_pins_migrados", "1"); }catch(e){}
  return dbPutRegs(list);
}
function injectHeader(){
  var h = $("header"); if(!h) return;
  var d = document.createElement("div"); d.className = "hdr-actions";
  d.innerHTML = "<button class='hdr-btn hdr-atu' id='btnAtualizar' aria-label='Atualizar clima e mar'>" + I("sync") + "</button><div class='sync-pill' id='syncPill' title='Celular do outro'><i></i>" + I("users") + "<span>...</span></div><button class='hdr-btn' id='btnNos' aria-label='Nós dois'>" + I("heart") + "</button><button class='hdr-btn' id='btnAjustes' aria-label='Ajustes'>" + I("gear") + "</button>";
  h.appendChild(d);
  $("btnAjustes").addEventListener("click", function(){ go(screen === "ajustes" ? "home" : "ajustes"); });
  $("btnNos").addEventListener("click", function(){ go(screen === "nos" ? "home" : "nos"); });
  $("syncPill").addEventListener("click", function(){ if(CF.abrirConexao) CF.abrirConexao(); else go("ajustes"); });
  var hp = $("heroPlace"); if(hp) hp.addEventListener("click", openPlace);
}
function wire(){
  injectHeader();
  var nb = document.querySelectorAll("#cfNav [data-go]");
  for(var i=0;i<nb.length;i++) nb[i].addEventListener("click", function(){ go(this.getAttribute("data-go")); haptic(8); });
  $("navAdd").addEventListener("click", function(){
    haptic(15);
    var ab = pescaAberta();
    if(!ab){ openForm(null); return; }
    pickList("Pescaria em andamento", [
      { a: "peixe", html: "<div class='pk-row'>" + I("fish") + "<b>Peixe pescado agora</b></div>" },
      { a: "midia", html: "<div class='pk-row'>" + I("camera") + "<b>Foto ou vídeo</b></div>" },
      { a: "nota", html: "<div class='pk-row'>" + I("edit") + "<b>Anotação</b></div>" },
      { a: "fim", html: "<div class='pk-row'>" + I("check") + "<b>Finalizar a pescaria</b></div>" },
      { a: "outra", html: "<div class='pk-row'>" + I("plus") + "<b>Registrar outra pescaria</b></div>" }
    ], function(it){ if(it.a === "outra") openForm(null); else if(it.a) setTimeout(function(){ vivoAcao(it.a); }, 250); });
  });
  document.addEventListener("click", function(e){
    var c = e.target.closest("[data-close]"); if(c){ var sh = c.closest(".cfs"); if(sh) closeSheet(sh.id); }
    if(e.target.classList && e.target.classList.contains("cfo")) closeSheet("sheet" + e.target.id.slice(2));
  });
  document.addEventListener("click", function(e){
    var g = e.target.closest && e.target.closest(".cf-pessoa"); if(!g) return;
    g.classList.remove("toque"); void g.getBoundingClientRect(); g.classList.add("toque", "feliz");
    setTimeout(function(){ g.classList.remove("toque"); }, 700);
    clearTimeout(g._feliz); g._feliz = setTimeout(function(){ g.classList.remove("feliz"); }, 1800);
    haptic(10);
    var b = g.getBoundingClientRect(), f = document.createElement("div");
    f.className = "cf-flutua " + (g.getAttribute("data-quem") === "Stefani" ? "ste" : "fer");
    f.innerHTML = g.getAttribute("data-quem") === "Stefani" ? I("heart") : I("fish");
    f.style.left = (b.left + b.width * (0.35 + Math.random() * 0.3)) + "px"; f.style.top = (b.top + b.height * 0.15) + "px";
    document.body.appendChild(f); setTimeout(function(){ f.remove(); }, 1300);
  });
  $("cfPhotoView").addEventListener("click", function(e){
    if(e.target.closest("#pvShare")){ var it = PV.list[PV.i]; if(it) fotoGet(it.id).then(function(f){ if(f) enviarFotos([f.data], (it.cap || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() + "\n\nCasal Firmino", true); }); return; }
    if(e.target.closest("#pvPrev")){ PV.i = (PV.i - 1 + PV.list.length) % PV.list.length; pvShow(); return; }
    if(e.target.closest("#pvNext")){ PV.i = (PV.i + 1) % PV.list.length; pvShow(); return; }
    if(e.target.closest(".pv-cap") || e.target.closest("#cfPhotoVid")) return;
    pvParaVideo();
    this.classList.remove("show");
  });
  var sx = null;
  $("cfPhotoView").addEventListener("touchstart", function(e){ sx = e.touches[0].clientX; }, { passive: true });
  $("cfPhotoView").addEventListener("touchend", function(e){ if(sx === null || PV.list.length < 2 || window.__pvZ > 1 || window.__pvPinca){ sx = null; return; } var dx = e.changedTouches[0].clientX - sx; sx = null; if(Math.abs(dx) > 50){ PV.i = (PV.i + (dx < 0 ? 1 : -1) + PV.list.length) % PV.list.length; pvShow(); } }, { passive: true });
  $("cfConfirmNo").addEventListener("click", function(){ var n = CF._askNo; closeAsk(); if(n) n(); });
  $("cfConfirmYes").addEventListener("click", function(){ var cb = confirmCb, v = $("cfConfirmInput").value; closeAsk(); if(cb) cb(v); });
  $("diaryChips").addEventListener("click", function(e){ var b = e.target.closest("[data-df]"); if(b){ diaryFiltro = b.getAttribute("data-df"); renderDiary(); } });
  $("diarySearch").addEventListener("input", function(){ diaryBusca = this.value; renderDiary(); });
  $("mapChips").addEventListener("click", function(e){ var b = e.target.closest("[data-mf]"); if(!b) return; MapC.f.tipo = b.getAttribute("data-mf"); MapC.render(); MapC.fit(); });
  $("mapMe").addEventListener("click", function(){ MapC.locate(true); });
  $("mapFit").addEventListener("click", function(){ MapC.fit(); });
  $("mapLayers").addEventListener("click", function(){
    $("mapAddMenu").classList.remove("on");
    var m = $("mapLayMenu"), atual = cfg.camada || "sat";
    var bs = m.querySelectorAll("[data-lay]"); for(var i=0;i<bs.length;i++) bs[i].classList.toggle("on", bs[i].getAttribute("data-lay") === atual);
    m.classList.toggle("on");
  });
  $("mapLayMenu").addEventListener("click", function(e){
    var b = e.target.closest("[data-lay]"); if(!b) return;
    $("mapLayMenu").classList.remove("on");
    var v = b.getAttribute("data-lay");
    if(v === "baixar") Offline.area(); else { MapC.setLayer(v); toast(v === "mapa" ? "Mapa" : v === "sat" ? "Satélite" : v === "fundo" ? "Profundidade: azul mais escuro é mais fundo" : "Satélite com nomes"); }
  });
  $("mapAddHere").addEventListener("click", function(){ $("mapLayMenu").classList.remove("on"); if(!MapC.picking) $("mapAddMenu").classList.toggle("on"); });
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
  wireForm(); wireView(); wireAjustes(); wirePerfil(); wireShare(); wirePeixes(); wireIscas(); wireAvisos(); wireVivo(); wirePessoas(); wirePaisagem(); wireEfeitos(); wireMemoria(); wireLivro(); wireExtras4(); wireExtras5(); wireExtras6(); wireExtras7(); wireExtras8(); wireMarVivo(); wireMapaMais(); wireAgua(); wirePescaMais(); wireLuaMapa(); wireGirar(); wireFerramentas(); wireBarraTempo(); wireChuvaDir(); wireFiltros(); wireExtras9(); wireConquistas(); wireMaisPrev(); wireStories(); wireGps(); wireLegal(); wireTermos(); wireUbatuba(); wireUi2(); wireFeriados(); wireAlbum(); wireCaicara(); wireSemana(); wireAjuda(); wireTelas(); try{ Gestos.wire(); }catch(e){ console.log(e); }
  $("diaryView").addEventListener("click", function(e){ var b = e.target.closest("[data-dv]"); if(b){ diaryView = b.getAttribute("data-dv"); renderDiary(); } });
  $("diaryFish").addEventListener("click", function(e){ var b = e.target.closest("[data-fp]"); if(b){ diaryPeixe = b.getAttribute("data-fp"); renderDiary(); } });
  var pvOpen = document.createElement("button"); pvOpen.className = "pv-open"; pvOpen.id = "pvOpen"; pvOpen.innerHTML = I("book") + "<span>Ver pescaria</span>";
  $("cfPhotoView").appendChild(pvOpen);
  pvOpen.addEventListener("click", function(e){ e.stopPropagation(); var it = PV.list[PV.i]; pvParaVideo(); $("cfPhotoView").classList.remove("show"); if(it && it.rid) openView(it.rid); });
  document.addEventListener("visibilitychange", function(){ try{ if(APP && APP.syncFundo) APP.syncFundo(document.hidden); }catch(e){} if(!document.hidden) Sync.tick(); });
}
/*CF_EXTRAS*/
function start(){
  try{ lastChange = +(localStorage.getItem("cf_lastChange") || 0); }catch(e){}
  wire();
  dbOpen().then(function(){ return dbAllRegs(); }).then(function(list){
    list.forEach(function(r){ regs[r.id] = normTipo(r); });
    return migrateOldPins();
  }).then(function(){
    try{ migrarFamilia(); }catch(e){}
    $("welcomeArt").innerHTML = logoCasal("w-logo");
    aplicarModoUI();
    if(window.__cfFundo){ renderHoje(); return; }
    if(!cfg.dono) $("cfWelcome").classList.add("show");
    else if(!cfg.tourVisto && !window.__semTour) setTimeout(tour, 1500);
    if(!cfg.offlineUba && navigator.onLine && (!cfg.offlineErro || Date.now() - cfg.offlineErro > 6*3600*1000)) setTimeout(function(){ Offline.ubatuba(false); }, 6000);
    Sync.start();
    renderHoje(); setTimeout(renderHoje, 4000); setTimeout(renderHoje, 12000);
    if(cfg.fundo && APP && APP.servicoFundo) try{ APP.servicoFundo(true, ""); }catch(e){}
    Sync.ui();
  });
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
CF._debug = { wiki: function(){ return Wiki; }, meta: function(){ return { prog: metaProg, check: checkMetas }; }, regs: function(){ return regs; }, cfg: cfg, save: saveLocal, go: go, openForm: openForm, map: MapC, offline: Offline, card: makeCard, perfil: openPerfil, view: openView };
})();
