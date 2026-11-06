/* =====================================================================
   EXTRAS 3 (também entra dentro do cf.js):
   - previsão rápida: escolher dia e hora com um toque (em destaque para o Fernando)
   - o dia e a paisagem: fotos/vídeos do lugar e do momento (pensado para a Stefani)
   - tour de boas-vindas
   - vibração, efeito de toque e transições entre telas
   ===================================================================== */

/* ---------------- previsão rápida ---------------- */
var PR = { d: 0, h: new Date().getHours() };
function corNota(n){ return !isFinite(n) ? "#5c7a82" : n >= 75 ? "#43C5B0" : n >= 55 ? "#8fd16a" : n >= 35 ? "#E0B85C" : "#E0645A"; }
function prevRapidaHtml(){
  var dias = []; try{ dias = CFPrev.dias(); }catch(e){}
  var destaque = cfg.dono === "Fernando";
  var h = "<div class='cf-card prq" + (destaque ? " destaque" : "") + "' id='prevRapida'><div class='prq-top'>" + I("calendar") + "<div><b>Consultar o tempo</b><small>Escolha o dia e a hora da pescaria</small></div></div>";
  if(!dias.length) return h + "<div class='note' style='font-style:normal'>A previsão aparece aqui quando o app abrir com internet.</div></div>";
  if(PR.d >= dias.length) PR.d = 0;
  h += "<div class='prq-dias'>" + dias.map(function(d){ return "<button data-prd='" + d.i + "' class='" + (d.i === PR.d ? "on" : "") + "'>" + d.rotulo + "</button>"; }).join("") + "</div>";
  var horas = "", agoraH = new Date().getHours();
  for(var x=0;x<24;x++){
    var mm = CFPrev.momento(PR.d, x), n = mm && mm.ok ? mm.nota : NaN, alt = isFinite(n) ? Math.max(12, Math.round(n)) : 6;
    horas += "<button data-prh='" + x + "' class='" + (x === PR.h ? "on" : "") + (PR.d === 0 && x < agoraH ? " passou" : "") + "'><i style='height:" + alt + "%;background:" + corNota(n) + "'></i><span>" + x + "h</span></button>";
  }
  h += "<div class='prq-horas' id='prqHoras'>" + horas + "</div>";
  var m = CFPrev.momento(PR.d, PR.h);
  if(!m || !m.ok){ return h + "<div class='note' style='font-style:normal'>Sem previsão para esse horário.</div></div>"; }
  var cor = corNota(m.nota), c = 2 * Math.PI * 26, pct = isFinite(m.nota) ? m.nota / 100 : 0;
  var tile = function(ic, t, v, s){ return "<div class='prq-t'>" + I(ic) + "<small>" + t + "</small><b>" + v + "</b>" + (s ? "<em>" + s + "</em>" : "") + "</div>"; };
  h += "<div class='prq-res'><div class='prq-nota'><svg viewBox='0 0 64 64'><circle cx='32' cy='32' r='26' fill='none' stroke='rgba(255,255,255,.08)' stroke-width='7'/><circle cx='32' cy='32' r='26' fill='none' stroke='" + cor + "' stroke-width='7' stroke-linecap='round' stroke-dasharray='" + (c * pct).toFixed(1) + " " + c.toFixed(1) + "' transform='rotate(-90 32 32)'/></svg><b>" + (isFinite(m.nota) ? Math.round(m.nota) : "--") + "</b><small style='color:" + cor + "'>" + (m.notaTxt || "") + "</small></div>" +
    "<div class='prq-grid'>" + tile("tide", "Maré", m.mare ? m.mare.charAt(0).toUpperCase() + m.mare.slice(1) : "--") + tile("wave", "Ondas", m.onda != null ? fmtNum(m.onda, 1) + " m" : "--", m.agua != null ? "água " + Math.round(m.agua) + "°" : "") +
    tile("wind", "Vento", m.vento != null ? Math.round(m.vento) + " km/h" : "--", m.ventoDir || "") + tile("rain", "Chuva", m.chuva != null ? Math.round(m.chuva) + "%" : "--", m.temp != null ? Math.round(m.temp) + "°" : "") + "</div></div>";
  h += "<div class='prq-lin'>" + I("moon") + "<span>" + esc(m.lua || "") + (m.luaIlum != null ? " · " + m.luaIlum + "% iluminada" : "") + "</span></div>";
  if(m.isca && m.isca.title) h += "<div class='prq-lin'>" + I("worm") + "<span>" + esc(m.isca.title) + "</span></div>";
  h += "<button class='btn btn-ghost sm prq-ver' data-prver='1'>" + I("expand") + "VER DETALHES DESSE HORÁRIO</button></div>";
  return h;
}
function prevRapidaUI(){
  var home = $("screen-home"); if(!home) return;
  var el = $("prevRapidaBox");
  if(!el){ el = document.createElement("div"); el.id = "prevRapidaBox"; }
  /* Fernando usa mais: fica logo no topo. Stefani: depois do resumo do dia */
  var hc = $("hojeCard"), vc = $("vivoCard");
  if(cfg.dono === "Fernando"){ var ref = vc && vc.innerHTML ? vc.nextSibling : (vc || hc); home.insertBefore(el, ref || home.firstChild); }
  else if(hc) home.insertBefore(el, hc.nextSibling);
  var sx = 0, hs = $("prqHoras"); if(hs) sx = hs.scrollLeft;
  el.innerHTML = prevRapidaHtml();
  var nh = $("prqHoras");
  if(nh){ if(sx) nh.scrollLeft = sx; else { var on = nh.querySelector(".on"); if(on) nh.scrollLeft = Math.max(0, on.offsetLeft - nh.clientWidth / 2 + 20); } }
}
function wirePrevRapida(){
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("#prevRapida [data-prd], #prevRapida [data-prh], #prevRapida [data-prver]"); if(!b) return;
    if(b.hasAttribute("data-prd")){ PR.d = +b.getAttribute("data-prd"); if(PR.d > 0 && PR.h < 5) PR.h = 6; }
    else if(b.hasAttribute("data-prh")) PR.h = +b.getAttribute("data-prh");
    else { try{ CFPrev.selecionar(PR.d, PR.h); }catch(err){} var ph = document.querySelector("#screen-home .panel-hero"); if(ph) ph.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    haptic(6);
    var box = $("prevRapida"); if(box) box.classList.add("troca");
    prevRapidaUI();
  });
}

/* ---------------- o dia e a paisagem ---------------- */
/* Stefani gosta de registrar o ambiente: no celular dela a seção vem logo depois dos peixes */
function ordemPaisagem(){
  var box = $("fPaisBox"), fotos = $("fFotosTit"); if(!box || !fotos) return;
  box.classList.toggle("destaque", cfg.dono === "Stefani");
  var corpo = fotos.parentNode;
  if(cfg.dono === "Stefani"){ if(box.nextElementSibling !== fotos) corpo.insertBefore(box, fotos); }
  else { var depois = $("fFotoInput"); if(depois && depois.nextSibling !== box) corpo.insertBefore(box, depois.nextSibling); }
}
function renderPaisagemForm(){
  if(!F) return;
  $("fPaisagem").innerHTML = F.paisagem.map(function(id, i){ return "<div class='ph wide' data-fid='" + id + "'><button data-delp='" + i + "'>" + I("close", "i-xs") + "</button></div>"; }).join("") +
    "<div class='ph add wide' id='fAddPais'><span>" + I("mount") + "</span></div>";
  bgFill($("fPaisagem"), "data-fid");
}
function condLinha(r){
  var c = r.cond || {}, o = [];
  if(c.mare) o.push("maré " + c.mare);
  if(c.onda != null) o.push("ondas " + fmtNum(c.onda, 1) + " m");
  if(c.vento != null) o.push("vento " + Math.round(c.vento) + " km/h");
  if(c.agua != null) o.push("água " + Math.round(c.agua) + "°");
  if(c.lua) o.push(c.lua.toLowerCase());
  return o.join(" · ");
}
function diaHtml(r){
  var ps = r.paisagem || [], cl = (r.clima || []).map(function(k){ var c = CLIMA.filter(function(x){ return x[0] === k; })[0]; return c ? "<span class='tag'>" + I(c[2]) + c[1] + "</span>" : ""; }).join("");
  if(!ps.length && !r.dia) return "";
  var h = "<div class='sec-t'>" + I("mount") + "O dia e a paisagem</div><div class='dia-box'>";
  if(ps.length) h += "<div class='dia-fotos n" + Math.min(ps.length, 3) + "'>" + ps.slice(0, 5).map(function(id, i){ return "<div data-diaf='" + i + "' data-fid='" + id + "'" + (i === 4 && ps.length > 5 ? " data-mais='+" + (ps.length - 5) + "'" : "") + "></div>"; }).join("") + "</div>";
  if(r.dia) h += "<p class='dia-txt'>“" + esc(r.dia) + "”</p>";
  var cond = condLinha(r);
  if(cl || cond) h += (cl ? "<div class='chipline'>" + cl + "</div>" : "") + (cond ? "<div class='dia-cond'>" + esc(cond) + "</div>" : "");
  return h + "</div>";
}
function renderPaisagens(list){
  var com = list.filter(function(r){ return (r.paisagem || []).length || r.dia; });
  if(!com.length){ $("diaryList").innerHTML = "<div class='empty-big'><div class='e1'>" + I("mount") + "</div><b>Nenhuma paisagem ainda</b>Ao registrar, use \"O dia e a paisagem\" para guardar fotos e vídeos do lugar, do céu e do mar.</div>"; return; }
  $("diaryList").innerHTML = com.map(function(r){
    var ps = r.paisagem || [];
    return "<div class='pais-card' data-pr='" + r.id + "'>" + (ps.length ? "<div class='pc-img' data-fid='" + ps[0] + "'>" + (ps.length > 1 ? "<span>+" + (ps.length - 1) + "</span>" : "") + "</div>" : "") +
      "<div class='pc-t'><b>" + esc(r.local || r.titulo || "Pescaria") + "</b><small>" + longDate(r.data) + (r.hora ? " · " + r.hora : "") + "</small>" + (r.dia ? "<p>“" + esc(r.dia) + "”</p>" : "") + (condLinha(r) ? "<em>" + esc(condLinha(r)) + "</em>" : "") + "</div></div>";
  }).join("");
  bgFill($("diaryList"), "data-fid");
  $("diaryList").onclick = function(e){
    var c = e.target.closest("[data-pr]"); if(!c) return;
    var r = regs[c.getAttribute("data-pr")]; if(!r) return;
    if(e.target.closest(".pc-img")) showPhotos((r.paisagem || []).map(function(f){ return { id: f, rid: r.id, cap: "<b>" + esc(r.local || "A paisagem do dia") + "</b>" + longDate(r.data) }; }), 0);
    else openView(r.id);
  };
}
function wirePaisagem(){
  $("vBody").addEventListener("click", function(e){
    var d = e.target.closest("[data-diaf]"); if(!d) return;
    var r = regs[viewId]; if(!r) return;
    showPhotos((r.paisagem || []).map(function(f){ return { id: f, rid: r.id, cap: "<b>A paisagem do dia</b>" + longDate(r.data) + (r.local ? " · " + esc(r.local) : "") }; }), +d.getAttribute("data-diaf"));
  });
}

/* ---------------- tour de boas-vindas ---------------- */
var TOUR = [
  { t: "Bem-vindos ao Casal Firmino", x: "Um passeio rápido pelo app de vocês. Leva menos de um minuto." },
  { el: "#hojeComecar", t: "Começar agora", x: "Chegaram no ponto? Toque aqui e a pescaria fica aberta: vocês vão somando peixes, fotos, paisagens e anotações até finalizar." },
  { el: ["#prqHoras", "#prevRapida"], t: "Consultar o tempo", x: "Escolha o dia e a hora: as barrinhas mostram de longe as melhores horas para pescar, com maré, ondas, vento e chuva." },
  { el: "#navAdd", t: "Registrar", x: "O + registra uma pescaria que já aconteceu. Com uma pescaria aberta, ele vira atalho para somar coisas nela." },
  { el: "#cfNav [data-go='diario']", t: "Diário", x: "Todas as pescarias, as fotos e as paisagens de cada dia." },
  { el: "#cfNav [data-go='peixes']", t: "Peixes", x: "A coleção de Ubatuba para desbloquear, as metas do casal e a caixa de iscas." },
  { el: "#cfNav [data-go='mapa']", t: "Mapa", x: "Toque em qualquer lugar do mapa para salvar um ponto ou registrar uma pescaria ali." },
  { el: "#btnAjustes", t: "Ajustes", x: "Sincronizar os dois celulares, cadastro de pessoas com foto, lembretes de maré e o widget da tela inicial." },
  { t: "Pronto!", x: "Boas pescarias para vocês dois. O tour fica nos Ajustes se quiserem ver de novo." }
];
var tourI = -1;
function tour(){
  tourI = 0; go("home");
  var o = $("cfTour");
  if(!o){
    o = document.createElement("div"); o.id = "cfTour";
    o.innerHTML = "<div class='tr-luz'></div><div class='tr-card'><div class='tr-n'></div><b class='tr-t'></b><p class='tr-x'></p><div class='tr-pts'></div><div class='tr-bts'><button class='tr-pular'>PULAR</button><button class='tr-prox btn sm'>PRÓXIMO</button></div></div>";
    document.body.appendChild(o);
    o.addEventListener("click", function(e){
      if(e.target.closest(".tr-pular")){ fimTour(); return; }
      if(e.target.closest(".tr-prox") || e.target.closest(".tr-luz")){ tourI++; if(tourI >= TOUR.length) fimTour(); else passoTour(); }
    });
  }
  o.classList.add("on");
  setTimeout(passoTour, 350);
}
function passoTour(){
  var p = TOUR[tourI], o = $("cfTour"); if(!p || !o) return;
  var luz = o.querySelector(".tr-luz"), card = o.querySelector(".tr-card");
  haptic(8);
  card.classList.remove("in"); void card.offsetWidth; card.classList.add("in");
  o.querySelector(".tr-n").textContent = (tourI + 1) + " de " + TOUR.length;
  o.querySelector(".tr-t").textContent = p.t; o.querySelector(".tr-x").textContent = p.x;
  o.querySelector(".tr-pts").innerHTML = TOUR.map(function(_, i){ return "<i class='" + (i === tourI ? "on" : "") + "'></i>"; }).join("");
  o.querySelector(".tr-prox").textContent = tourI === TOUR.length - 1 ? "COMEÇAR" : "PRÓXIMO";
  var alvo = null; [].concat(p.el || []).some(function(q){ alvo = document.querySelector(q); return !!alvo; });
  if(alvo && alvo.offsetParent !== null){
    try{ alvo.scrollIntoView({ block: "center" }); }catch(e){}
    setTimeout(function(){
      /* a tela pode ter sido redesenhada: procura o alvo de novo */
      var a2 = null; [].concat(p.el).some(function(q){ a2 = document.querySelector(q); return !!a2; });
      var b = (a2 || alvo).getBoundingClientRect(), m = 8;
      luz.style.cssText = "left:" + (b.left - m) + "px;top:" + (b.top - m) + "px;width:" + (b.width + m * 2) + "px;height:" + (b.height + m * 2) + "px;opacity:1";
      var embaixo = b.top + b.height / 2 < window.innerHeight / 2;
      card.style.top = embaixo ? Math.min(window.innerHeight - 230, b.bottom + 18) + "px" : "auto";
      card.style.bottom = embaixo ? "auto" : Math.max(16, window.innerHeight - b.top + 18) + "px";
    }, 260);
  }else{
    luz.style.cssText = "left:50%;top:42%;width:0;height:0;opacity:1";
    card.style.top = "auto"; card.style.bottom = "34%";
  }
}
function fimTour(){
  var o = $("cfTour"); if(o) o.classList.remove("on");
  cfg.tourVisto = 1; saveCfg(); tourI = -1;
  var sc = $("screen-home"); if(sc) sc.scrollTop = 0;
}

/* ---------------- vibração, toque e transições ---------------- */
var ORDEM_TELAS = ["home", "diario", "peixes", "mapa", "nos", "ajustes"];
function telaEntrou(nova, antiga){
  var el = $("screen-" + nova); if(!el || nova === "mapa") return;
  var dir = ORDEM_TELAS.indexOf(nova) >= ORDEM_TELAS.indexOf(antiga) ? "dir" : "esq";
  el.classList.remove("entra-dir", "entra-esq"); void el.offsetWidth; el.classList.add("entra-" + dir);
  setTimeout(function(){ el.classList.remove("entra-" + dir); }, 420);
}
function wireEfeitos(){
  /* vibração leve em todo toque de botão/chip; o resto do app usa vibrações mais fortes para salvar e comemorar */
  var ult = 0;
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("button, .chip, .pchip, .pxc, .hoje-row, .rec, .isca-row, .ps-row, [data-go]");
    if(!b || b.disabled) return;
    var t = Date.now(); if(t - ult < 60) return; ult = t;
    haptic(6);
  }, true);
  /* onda de luz no ponto do toque (botões grandes e cartões) */
  document.addEventListener("pointerdown", function(e){
    var b = e.target.closest && e.target.closest(".btn, .hoje-row, .vv-acoes button, .rec, .isca-row, .ps-row, .pk-row, .qa button");
    if(!b) return;
    var r = b.getBoundingClientRect(), s = document.createElement("span"), d = Math.max(r.width, r.height) * 2;
    s.className = "cf-ripple"; s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
    if(getComputedStyle(b).position === "static") b.style.position = "relative";
    b.style.overflow = "hidden";
    b.appendChild(s); setTimeout(function(){ s.remove(); }, 650);
  }, { passive: true, capture: true });
}
