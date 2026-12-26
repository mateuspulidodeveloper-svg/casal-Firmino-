var RADIO = {
  url: "https://cast2.hoost.com.br:8490/stream",
  site: "https://www.radiocostaazulfm.com/",
  nome: "Costa Azul FM 103.1",
  audio: null, vigiaOk: false, diag: "", quer: false, estado: "parado", tentativas: 0, timer: null, aberto: false,
  logo: "__CF_RADIO_LOGO__"
};
function radioLigada(){ try{ return localStorage.getItem("cf_radio") !== "0"; }catch(e){ return true; } }
function radioIcone(){ return "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='9' width='18' height='12' rx='3'/><path d='M7 9 17 4'/><circle cx='15.5' cy='15' r='2.6'/><path d='M6.5 13.5h3M6.5 16.5h3'/></svg>"; }
function radioEq(){ return "<span class='rd-eq'><i></i><i></i><i></i><i></i></span>"; }

function radioTemVigia(){ return !!(APP && APP.radioVigiar); }
function radioLigarVigia(){
  if(!radioTemVigia() || RADIO.vigiaOk) return;
  var r = ""; try{ r = String(APP.radioVigiar(RADIO.nome)); }catch(e){ r = "err:" + (e && e.message || e); }
  RADIO.vigiaOk = r.indexOf("ok") === 0; RADIO.vigiaVisto = false;
  RADIO.semNotif = r.indexOf("ok:sem notificacao") === 0;
  RADIO.diag = r.indexOf("ok:sem notificacao") === 0 ? "Toca com o app minimizado. Libere as notificações do app para ver os controles."
    : RADIO.vigiaOk ? "Continua tocando com o app minimizado e a tela apagada"
    : "Só toca com o app aberto (" + r.replace(/^err:/, "") + ")";
  radioNota();
}
function radioDesligarVigia(){ if(RADIO.vigiaOk){ RADIO.vigiaOk = false; try{ APP.radioParar(); }catch(e){} } }
CF.radioVigia = function(e, p){
  if(p === "tocar" && (e === "carregando" || e === "tocando")){ if(!RADIO.quer){ RADIO.vigiaOk = false; radioTocar(); } return; }
  if(e === "parado" || e === "pausado") radioPararPorFora();
};
function radioPararPorFora(){ RADIO.vigiaOk = false; RADIO.vigiaVisto = false; if(RADIO.quer) radioPausar(); }
function radioVigiaConferir(){
  if(!RADIO.quer || !RADIO.vigiaOk || !APP || !APP.radioEstado) return;
  var st = ""; try{ st = String(APP.radioEstado()); }catch(e){ return; }
  if(st === "tocando") RADIO.vigiaVisto = true;
  else if(RADIO.vigiaVisto && (st === "parado" || st === "pausado")) radioPararPorFora();
}
function radioWidget(){
  try{ localStorage.setItem("cf_radio", "1"); }catch(e){}
  var sw = $("swRadio"); if(sw) sw.checked = true;
  radioAplicar();
  RADIO.doWidget = true; clearTimeout(RADIO.wTimer);
  RADIO.wTimer = setTimeout(function(){ RADIO.doWidget = false; }, 30000);
  if(RADIO.quer && RADIO.estado === "tocando"){ radioVoltarFundo(); return; }
  if(!RADIO.quer) radioTocar();
  radioAbrir();
}
function radioVoltarFundo(){
  if(!RADIO.doWidget || !RADIO.vigiaOk || RADIO.semNotif) return;
  RADIO.doWidget = false; clearTimeout(RADIO.wTimer);
  setTimeout(function(){ radioFechar(); try{ if(APP && APP.irParaFundo) APP.irParaFundo(); }catch(e){} }, 900);
}
CF.radioNativo = function(e){ CF.radioVigia(e); };
function radioNota(){ var n = $("rdNota"); if(n) n.textContent = RADIO.diag || (radioTemVigia() ? "Continua tocando com o app minimizado e a tela apagada" : "Rádio ao vivo de Ubatuba e região"); }

function radioAudio(){
  if(RADIO.audio) return RADIO.audio;
  var a = new Audio(); a.preload = "none";
  try{ a.volume = +(localStorage.getItem("cf_radio_vol") || 0.9); }catch(e){}
  a.addEventListener("playing", function(){ RADIO.tentativas = 0; if(!RADIO.desde) RADIO.desde = Date.now(); radioFadeIn(); radioEstado("tocando"); radioLigarVigia(); radioVoltarFundo(); });
  a.addEventListener("waiting", function(){ if(RADIO.quer) radioEstado("carregando"); });
  a.addEventListener("pause", function(){ if(!RADIO.quer) radioEstado("parado"); });
  var caiu = function(){ if(RADIO.quer) radioReconectar(); };
  a.addEventListener("error", caiu); a.addEventListener("stalled", caiu); a.addEventListener("ended", caiu);
  RADIO.audio = a;
  return a;
}
function radioTocar(){
  var a = radioAudio();
  RADIO.quer = true; clearTimeout(RADIO.timer);
  radioEstado("carregando");
  a.src = RADIO.url + (RADIO.url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now();
  var p = a.play();
  if(p && p.catch) p.catch(function(){ if(RADIO.quer) radioReconectar(); });
  radioSessao();
}
function radioPausar(){
  RADIO.quer = false; clearTimeout(RADIO.timer); RADIO.desde = 0; clearInterval(RADIO.fadeT); radioTimerParar(true);
  radioDesligarVigia();
  if(RADIO.audio){ try{ RADIO.audio.pause(); RADIO.audio.removeAttribute("src"); RADIO.audio.load(); }catch(e){} }
  radioEstado("parado");
}
function radioReconectar(){
  clearTimeout(RADIO.timer);
  if(!navigator.onLine){ radioEstado("offline"); RADIO.timer = setTimeout(function(){ if(RADIO.quer) radioTocar(); }, 5000); return; }
  RADIO.tentativas++;
  var espera = Math.min(30000, 2000 * Math.pow(2, RADIO.tentativas - 1));
  radioEstado(RADIO.tentativas > 6 ? "fora" : "reconectando");
  RADIO.timer = setTimeout(function(){ if(RADIO.quer) radioTocar(); }, espera);
}
window.addEventListener("online", function(){ if(RADIO.quer && RADIO.estado !== "tocando") radioTocar(); });
function radioSessao(){
  if(!("mediaSession" in navigator)) return;
  try{
    navigator.mediaSession.metadata = new MediaMetadata({ title: RADIO.nome, artist: "Ao vivo · Ubatuba e região", album: "Casal Firmino", artwork: [{ src: RADIO.logo, sizes: "256x256", type: "image/png" }] });
    navigator.mediaSession.setActionHandler("play", radioTocar);
    navigator.mediaSession.setActionHandler("pause", radioPausar);
    navigator.mediaSession.setActionHandler("stop", radioPausar);
  }catch(e){}
}

function radioVolAlvo(){ var v = 0.9; try{ v = +(localStorage.getItem("cf_radio_vol") || 0.9); }catch(e){} return isFinite(v) ? v : 0.9; }
function radioFadeIn(){
  var a = RADIO.audio; if(!a || RADIO.mudo) return;
  clearInterval(RADIO.fadeT);
  var alvo = radioVolAlvo(), v = Math.min(a.volume, 0.05); a.volume = v;
  RADIO.fadeT = setInterval(function(){ v = Math.min(alvo, v + alvo / 15); try{ a.volume = v; }catch(e){} if(v >= alvo) clearInterval(RADIO.fadeT); }, 100);
}
function radioMudo(){
  var a = radioAudio(), c = $("cfRadioCard");
  RADIO.mudo = !RADIO.mudo; a.muted = RADIO.mudo;
  if(c) c.classList.toggle("rd-mudo", RADIO.mudo);
  haptic(8); toast(RADIO.mudo ? "Rádio no mudo" : "Som ligado");
}
function radioTempoTxt(ms){ var m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + " min" : Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : ""); }
function radioDados(){ try{ var c = navigator.connection; return c && c.type === "cellular"; }catch(e){ return false; } }
function radioStatusTxt(){
  var e = RADIO.estado, t = RADIO_TXT[e] || "";
  if(e === "tocando" && RADIO.desde && Date.now() - RADIO.desde > 60000) t += " · ouvindo há " + radioTempoTxt(Date.now() - RADIO.desde);
  if(e === "tocando" && radioDados()) t += " · dados móveis";
  if(e === "reconectando" || e === "fora" || e === "offline") t += " · tocar para tentar agora";
  return t;
}
var RADIO_TIMER = [0, 15, 30, 60, 90];
function radioTimerCiclo(){
  var i = RADIO_TIMER.indexOf(RADIO.timerMin || 0), prox = RADIO_TIMER[(i + 1) % RADIO_TIMER.length];
  haptic(8);
  if(!prox){ radioTimerParar(false); toast("Timer desligado"); return; }
  RADIO.timerMin = prox; RADIO.timerFim = Date.now() + prox * 60000;
  if(!RADIO.quer) radioTocar();
  toast("A rádio desliga sozinha em " + prox + " min");
  radioTimerUi();
}
function radioTimerParar(silencioso){
  RADIO.timerMin = 0; RADIO.timerFim = 0;
  if(RADIO.audio && RADIO.fadeOut){ RADIO.fadeOut = false; try{ RADIO.audio.volume = radioVolAlvo(); }catch(e){} }
  radioTimerUi();
}
function radioTimerUi(){
  var b = $("rdTimer"), t = $("rdTimerTxt"); if(!b || !t) return;
  var on = !!RADIO.timerFim;
  b.classList.toggle("on", on);
  t.textContent = on ? "Desliga em " + radioTempoTxt(RADIO.timerFim - Date.now()) : "Timer";
  var f = $("cfRadioFab"); if(f) f.classList.toggle("rd-com-timer", on);
}
function radioTimerTick(){
  if(RADIO.timerFim){
    var falta = RADIO.timerFim - Date.now(), a = RADIO.audio;
    if(falta <= 0){ radioPausar(); toast("Timer: rádio desligada. Bom descanso!"); }
    else if(falta < 45000 && a && !RADIO.mudo){ RADIO.fadeOut = true; clearInterval(RADIO.fadeT); try{ a.volume = Math.max(0, radioVolAlvo() * falta / 45000); }catch(e){} }
    radioTimerUi();
  }
  if(RADIO.estado === "tocando"){ var st = $("rdStatus"); if(st) st.textContent = radioStatusTxt(); }
}
function radioIndicar(){
  haptic(8);
  var t = "Estou ouvindo a *Costa Azul FM 103.1*, a rádio de Ubatuba e região, pelo app Pesca CF (Casal Firmino).\n\nOuça também: " + RADIO.site + "\nInstagram da rádio: instagram.com/" + IG_RADIO.user;
  if(APP && APP.shareText){ try{ APP.shareText(t); return; }catch(e){} }
  if(navigator.share){ navigator.share({ text: t }).catch(function(){}); return; }
  try{ navigator.clipboard.writeText(t); toast("Texto copiado."); }catch(e){ toast(t); }
}
var RADIO_TXT = { parado: "Toque para ouvir", carregando: "Conectando…", tocando: "Ao vivo", reconectando: "Sinal caiu, reconectando…", offline: "Sem internet, aguardando…", fora: "Rádio fora do ar, tentando de novo…" };
function radioEstado(e){
  RADIO.estado = e;
  var f = $("cfRadioFab"), c = $("cfRadioCard");
  [f, c].forEach(function(el){ if(!el) return; ["parado", "carregando", "tocando", "reconectando", "offline", "fora"].forEach(function(k){ el.classList.toggle("rd-" + k, k === e); }); });
  var st = $("rdStatus"); if(st) st.textContent = radioStatusTxt();
  var bt = $("rdPlay"); if(bt){ var on = RADIO.quer; bt.innerHTML = on ? "<svg viewBox='0 0 24 24'><rect x='6' y='5' width='4' height='14' rx='1.2' fill='currentColor'/><rect x='14' y='5' width='4' height='14' rx='1.2' fill='currentColor'/></svg>" : "<svg viewBox='0 0 24 24'><path d='M8 5.5v13l11-6.5z' fill='currentColor'/></svg>"; bt.setAttribute("aria-label", on ? "Pausar a rádio" : "Tocar a rádio"); }
}
function radioMontar(){
  if($("cfRadioFab")) return;
  var f = document.createElement("button"); f.id = "cfRadioFab"; f.type = "button"; f.setAttribute("aria-label", "Rádio Costa Azul ao vivo");
  f.innerHTML = "<span class='rd-anel'></span><img class='rd-img' src='" + RADIO.logo + "' alt=''><span class='rd-selo'>" + radioEq() + "</span><span class='rd-tag'>AO VIVO</span>";
  document.body.appendChild(f);
  var c = document.createElement("div"); c.id = "cfRadioCard"; c.setAttribute("role", "dialog"); c.setAttribute("aria-label", "Rádio Costa Azul");
  var vol = 0.9; try{ vol = +(localStorage.getItem("cf_radio_vol") || 0.9); }catch(e){}
  c.innerHTML = "<div class='rd-topo'><div class='rd-logo'><img src='" + RADIO.logo + "' alt='Costa Azul FM 103.1'></div><div class='rd-nome'><small>Rádio · ao vivo</small><b>Costa Azul</b><span><em>FM 103.1</em> · Ubatuba e região</span></div><button class='rd-x' id='rdFechar' aria-label='Minimizar'>" + I("down") + "</button></div>" +
    "<div class='rd-meio'><div class='rd-ondas'>" + new Array(18).join("<i></i>") + "<i></i></div>" +
    "<button class='rd-play' id='rdPlay' aria-label='Tocar a rádio'></button></div>" +
    "<div class='rd-status'><span class='rd-ponto'></span><span id='rdStatus'>Toque para ouvir</span></div>" +
    "<button class='rd-cont' id='rdCont' type='button'></button>" +
    "<label class='rd-vol'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M4 9v6h4l5 4V5L8 9z'/><path d='M16 9a4 4 0 0 1 0 6'/></svg><input type='range' id='rdVol' min='0' max='1' step='0.05' value='" + vol + "' aria-label='Volume'></label>" +
    "<div class='rd-acoes'>" +
      "<button id='rdTimer'>" + I("clock", "i-xs") + "<span id='rdTimerTxt'>Timer</span></button>" +
      "<button id='rdShare'>" + I("share", "i-xs") + "<span>Indicar</span></button>" +
      "<button data-story='radio'>" + I("camera", "i-xs") + "<span>Story</span></button>" +
      "<button id='rdInsta'>" + igIcone() + "<span>Instagram</span></button>" +
      "<button id='rdSite'>" + I("nav", "i-xs") + "<span>Site</span></button></div>" +
    "<div class='rd-pe'><span id='rdNota'></span></div>";
  document.body.appendChild(c);
  $("rdPlay").addEventListener("click", function(){ haptic(12); if(RADIO.quer) radioPausar(); else radioTocar(); });
  $("rdFechar").addEventListener("click", radioFechar);
  $("rdVol").addEventListener("input", function(){ var v = +this.value; RADIO.mudo = false; c.classList.remove("rd-mudo"); clearInterval(RADIO.fadeT); if(RADIO.audio){ RADIO.audio.muted = false; RADIO.audio.volume = v; } try{ localStorage.setItem("cf_radio_vol", v); }catch(e){} });
  $("rdSite").addEventListener("click", function(){ abrirLink(RADIO.site); });
  $("rdInsta").addEventListener("click", function(){ abrirLink(IG_RADIO.url); });
  $("rdShare").addEventListener("click", radioIndicar);
  $("rdTimer").addEventListener("click", radioTimerCiclo);
  $("rdCont").addEventListener("click", function(){ haptic(8); rtAbrir(); });
  rtUi();
  c.querySelector(".rd-vol svg").addEventListener("click", radioMudo);
  $("rdStatus").addEventListener("click", function(){ if(RADIO.quer && RADIO.estado !== "tocando" && RADIO.estado !== "carregando"){ RADIO.tentativas = 0; radioTocar(); } });
  document.addEventListener("click", function(e){ if(RADIO.aberto && !c.contains(e.target) && !f.contains(e.target)) radioFechar(); }, true);
  radioArrastar(f);
  radioEstado("parado");
  radioNota();
  if(APP && APP.radioEstado && APP.radioParar){ try{ if(String(APP.radioEstado()) !== "parado") APP.radioParar(); }catch(e){} }
}
function radioAbrir(){
  var c = $("cfRadioCard"), f = $("cfRadioFab"); if(!c || !f) return;
  RADIO.aberto = true;
  var r = f.getBoundingClientRect(), esq = r.left + r.width / 2 < innerWidth / 2;
  c.style.left = esq ? "12px" : "auto"; c.style.right = esq ? "auto" : "12px";
  c.style.top = "auto"; c.style.bottom = Math.max(96, innerHeight - r.top + 10) + "px";
  c.classList.add("show"); haptic(8);
  /* sem espaço acima do botão: abre para baixo (ou o mais alto que couber) */
  var h = c.offsetHeight; if(innerHeight - Math.max(96, innerHeight - r.top + 10) - h < 8){ c.style.bottom = "auto"; c.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.bottom + 10)) + "px"; }
}
function radioFechar(){ var c = $("cfRadioCard"); if(c) c.classList.remove("show"); RADIO.aberto = false; }

function radioArrastar(f){
  var pos = null; try{ pos = JSON.parse(localStorage.getItem("cf_radio_pos") || "null"); }catch(e){}
  /* recolhida: só a pontinha aparece na borda da tela (arraste até a borda para recolher; toque para abrir) */
  var rec = pos && typeof pos.rec === "boolean" ? pos.rec : (innerWidth < 360 || (innerWidth > innerHeight && innerHeight < 520));
  var aplica = function(lado, y){
    y = Math.max(90, Math.min(innerHeight - 170, y));
    f.style.top = y + "px"; f.style.left = lado === "e" ? "12px" : "auto"; f.style.right = lado === "e" ? "auto" : "12px";
    f.setAttribute("data-lado", lado); f.classList.toggle("rd-recolhida", rec);
    f.setAttribute("aria-label", rec ? "Rádio Costa Azul (recolhida): toque para abrir" : "Rádio Costa Azul ao vivo");
  };
  var guarda = function(lado, y){ try{ localStorage.setItem("cf_radio_pos", JSON.stringify({ lado: lado, y: y / innerHeight, rec: rec })); }catch(er){} };
  aplica(pos ? pos.lado : (innerWidth > innerHeight ? "d" : "e"), pos ? pos.y * innerHeight : innerHeight - 250);
  var ini = null, moveu = false;
  f.addEventListener("pointerdown", function(e){ ini = { x: e.clientX, y: e.clientY, top: f.getBoundingClientRect().top }; moveu = false; try{ f.setPointerCapture(e.pointerId); }catch(er){} });
  f.addEventListener("pointermove", function(e){
    if(!ini) return;
    var dx = e.clientX - ini.x, dy = e.clientY - ini.y;
    if(!moveu && Math.abs(dx) + Math.abs(dy) < 10) return;
    moveu = true; f.classList.add("rd-arrastando"); f.classList.remove("rd-recolhida"); radioFechar();
    f.style.left = (e.clientX - f.offsetWidth / 2) + "px"; f.style.right = "auto";
    f.style.top = Math.max(60, Math.min(innerHeight - 120, ini.top + dy)) + "px";
  });
  var solta = function(e){
    if(!ini) return;
    if(moveu){
      var lado = e.clientX < innerWidth / 2 ? "e" : "d", y = f.getBoundingClientRect().top;
      rec = e.clientX < 26 || e.clientX > innerWidth - 26;
      f.classList.remove("rd-arrastando"); aplica(lado, y); guarda(lado, y);
      if(rec) try{ toast("Rádio recolhida no canto. Toque nela para abrir."); }catch(er){}
    }else if(rec){ rec = false; aplica(f.getAttribute("data-lado") || "e", f.getBoundingClientRect().top); guarda(f.getAttribute("data-lado") || "e", f.getBoundingClientRect().top); radioAbrir(); }
    else { if(RADIO.aberto) radioFechar(); else radioAbrir(); }
    ini = null;
  };
  f.addEventListener("pointerup", solta); f.addEventListener("pointercancel", function(){ ini = null; f.classList.remove("rd-arrastando"); });
  window.addEventListener("resize", function(){ var l = f.getAttribute("data-lado") || "e"; aplica(l, f.getBoundingClientRect().top); });
}

function radioAjusteHtml(){
  return "<div class='set-row'><div>Rádio Costa Azul (teste)<small>Botão flutuante para ouvir a rádio ao vivo. Arraste para mudar de lugar ou até a borda da tela para recolher.</small></div><label class='switch'><input type='checkbox' id='swRadio'" + (radioLigada() ? " checked" : "") + "><i></i></label></div>";
}
function radioAplicar(){
  var f = $("cfRadioFab");
  if(radioLigada()){ radioMontar(); $("cfRadioFab").style.display = ""; }
  else { radioPausar(); radioFechar(); if(f) f.style.display = "none"; }
}
function wireExtras8(){
  var mb = $("modosBox");
  if(mb && !$("radioBox")){
    var d = document.createElement("div"); d.id = "radioBox"; d.innerHTML = radioAjusteHtml(); mb.parentNode.insertBefore(d, mb);
    d.addEventListener("change", function(e){ if(e.target.id !== "swRadio") return; try{ localStorage.setItem("cf_radio", e.target.checked ? "1" : "0"); }catch(er){} radioAplicar(); toast(e.target.checked ? "Rádio ligada: toque no botão flutuante." : "Rádio desligada."); });
  }
  radioAplicar();
  if(!RADIO.conferindo){ var vg = function(){ radioVigiaConferir(); radioTimerTick(); radioContar(); }; vg.cfSempre = 1; RADIO.conferindo = setInterval(vg, 2000); }
}
function radioOuvir(){
  try{ localStorage.setItem("cf_radio", "1"); }catch(e){}
  var sw = $("swRadio"); if(sw) sw.checked = true;
  radioAplicar();
  if(!RADIO.quer) radioTocar();
  radioAbrir();
}
CF.radioOuvir = radioOuvir;
CF.radio = RADIO; CF.radioWidget = radioWidget; CF.radioTocar = radioTocar; CF.radioPausar = radioPausar;

/* ===== Tempo ouvindo a Costa Azul =====
   Só conta com o play ligado e o som chegando (estado "tocando", conectado e sem mudo).
   Fica tudo no celular: total, por dia, por hora do dia e a maior sessão. Vira conquistas e posts. */
var RT_K = "cf_radio_tempo", RT = { ult: 0, ses: 0, o: null, sujo: 0 };
function rtDados(){
  if(RT.o) return RT.o;
  var o = null; try{ o = JSON.parse(localStorage.getItem(RT_K) || "null"); }catch(e){}
  o = o && typeof o === "object" ? o : {};
  o.tot = +o.tot || 0; o.maior = +o.maior || 0; o.ses = +o.ses || 0; o.dias = o.dias || {}; o.h = o.h || {}; o.cq = o.cq || {};
  RT.o = o; return o;
}
function rtGravar(){
  var o = rtDados(), lim = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  Object.keys(o.dias).forEach(function(k){ if(k < lim) delete o.dias[k]; });
  try{ localStorage.setItem(RT_K, JSON.stringify(o)); }catch(e){}
  RT.sujo = 0;
}
function rtIso(t){ var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function radioContar(){
  var agora = Date.now(), toc = RADIO.estado === "tocando" && RADIO.quer && !RADIO.mudo;
  if(!toc){ if(RT.ult){ RT.ult = 0; RT.ses = 0; rtGravar(); rtUi(); } return; }
  if(!RT.ult){ RT.ult = agora; return; }
  var d = agora - RT.ult; RT.ult = agora; if(d <= 0) return;
  /* app congelado em segundo plano: só vale o tempo todo se o serviço da rádio confirma que segue tocando */
  if(d > 15000){ var nat = false; try{ nat = !!(APP && APP.radioEstado && String(APP.radioEstado()) === "tocando"); }catch(e){} d = nat ? Math.min(d, 8 * 3600e3) : 15000; }
  var o = rtDados(), ini = agora - d, dia = rtIso(agora), hr = new Date(agora).getHours();
  if(!RT.ses) o.ses++;
  if(!o.ini) o.ini = ini;
  o.tot += d; o.dias[dia] = (o.dias[dia] || 0) + d; o.h[hr] = (o.h[hr] || 0) + d;
  RT.ses += d; if(RT.ses > o.maior) o.maior = RT.ses;
  if(++RT.sujo >= 5) rtGravar();
  rtConquistas();
  rtUi();
}
document.addEventListener("visibilitychange", function(){ if(document.hidden && RT.sujo) rtGravar(); });
function rtTempo(ms, curto){
  var m = Math.floor(ms / 60000), h = Math.floor(m / 60);
  if(h >= 1) return h + "h" + (m % 60 ? ("0" + (m % 60)).slice(-2) : (curto ? "" : "00"));
  return m + " min";
}
function rtSeguidos(){
  var o = rtDados(), n = 0, d = new Date(); d.setHours(12, 0, 0, 0);
  if((o.dias[rtIso(d.getTime())] || 0) < 300000) d.setDate(d.getDate() - 1);
  while((o.dias[rtIso(d.getTime())] || 0) >= 300000){ n++; d.setDate(d.getDate() - 1); }
  return n;
}
function rtSomaDias(n){ var o = rtDados(), s = 0, d = new Date(); for(var i = 0; i < n; i++){ s += o.dias[rtIso(d.getTime())] || 0; d.setDate(d.getDate() - 1); } return s; }
function rtDiasPescando(){
  var o = rtDados(), set = {}; try{ listRegs().forEach(function(r){ if(r.data) set[r.data] = 1; }); }catch(e){}
  return Object.keys(o.dias).filter(function(k){ return set[k] && o.dias[k] >= 900000; }).length;
}
function rtResumo(){
  var o = rtDados();
  return { tot: o.tot, hoje: o.dias[rtIso(Date.now())] || 0, semana: rtSomaDias(7), mes: rtSomaDias(30), maior: o.maior, ses: o.ses, seguidos: rtSeguidos(), pescando: rtDiasPescando(),
    cedo: (o.h[4] || 0) + (o.h[5] || 0), dias: Object.keys(o.dias).filter(function(k){ return o.dias[k] >= 300000; }).length, ini: o.ini || 0, cq: o.cq };
}
var RCQ = [
  { id: "m15", n: "Primeira sintonia", d: "15 minutos ouvindo a Costa Azul", v: function(R){ return R.tot / 60000; }, meta: 15, un: "min", ic: "play" },
  { id: "h1", n: "Uma hora de rádio", d: "1 hora ouvindo no app", v: function(R){ return R.tot / 36e5; }, meta: 1, un: "h", ic: "clock" },
  { id: "h5", n: "Ouvinte fiel", d: "5 horas de Costa Azul", v: function(R){ return R.tot / 36e5; }, meta: 5, un: "h", ic: "clock" },
  { id: "h10", n: "Dez horas no ar", d: "10 horas ouvindo", v: function(R){ return R.tot / 36e5; }, meta: 10, un: "h", ic: "clock" },
  { id: "h24", n: "Um dia inteiro de rádio", d: "24 horas somadas", v: function(R){ return R.tot / 36e5; }, meta: 24, un: "h", ic: "sun", grande: 1 },
  { id: "h50", n: "Cinquenta horas", d: "50 horas de Costa Azul", v: function(R){ return R.tot / 36e5; }, meta: 50, un: "h", ic: "star" },
  { id: "h100", n: "Cem horas de 103.1", d: "100 horas ouvindo", v: function(R){ return R.tot / 36e5; }, meta: 100, un: "h", ic: "trophy", grande: 1 },
  { id: "h250", n: "Ouvinte de carteirinha", d: "250 horas ouvindo", v: function(R){ return R.tot / 36e5; }, meta: 250, un: "h", ic: "trophy", grande: 1 },
  { id: "h500", n: "Lenda da Costa Azul", d: "500 horas ouvindo", v: function(R){ return R.tot / 36e5; }, meta: 500, un: "h", ic: "trophy", grande: 1 },
  { id: "s2", n: "Maratona", d: "2 horas seguidas sem desligar", v: function(R){ return R.maior / 36e5; }, meta: 2, un: "h", ic: "flag" },
  { id: "s4", n: "Maré inteira", d: "4 horas seguidas, o tempo de uma maré virar", v: function(R){ return R.maior / 36e5; }, meta: 4, un: "h", ic: "tide", grande: 1 },
  { id: "d3", n: "Três dias seguidos", d: "Ouviu 5 min ou mais 3 dias seguidos", v: function(R){ return R.seguidos; }, meta: 3, un: "dias", ic: "calendar" },
  { id: "d7", n: "Semana na 103.1", d: "7 dias seguidos ouvindo", v: function(R){ return R.seguidos; }, meta: 7, un: "dias", ic: "calendar", grande: 1 },
  { id: "d30", n: "Mês inteiro sintonizado", d: "30 dias seguidos ouvindo", v: function(R){ return R.seguidos; }, meta: 30, un: "dias", ic: "calendar", grande: 1 },
  { id: "cedo", n: "Madrugada caiçara", d: "30 min ouvindo entre 4h e 6h da manhã", v: function(R){ return R.cedo / 60000; }, meta: 30, un: "min", ic: "moon" },
  { id: "p1", n: "Trilha da pescaria", d: "Ouviu 15 min num dia de pescaria registrada", v: function(R){ return R.pescando; }, meta: 1, un: "dia", ic: "fish" },
  { id: "p10", n: "Pescador de rádio ligada", d: "10 dias de pescaria com a rádio tocando", v: function(R){ return R.pescando; }, meta: 10, un: "dias", ic: "fish", grande: 1 }
];
function rtConquistas(){
  var o = rtDados(), R = rtResumo(), novas = [];
  RCQ.forEach(function(c){ if(!o.cq[c.id] && c.v(R) >= c.meta){ o.cq[c.id] = Date.now(); novas.push(c); } });
  if(!novas.length) return;
  rtGravar();
  novas.forEach(function(c){
    try{ Ofertas.oferecer({ k: "radio", grande: !!c.grande, chave: "rcq:" + c.id, ic: c.ic, cor: "#2f8fd8", sub: "Conquista da rádio", tit: c.n, txt: c.d + ". Já são " + rtTempo(o.tot) + " de Costa Azul no app.",
      bts: [{ t: "Postar a conquista", ic: "share", f: function(){ CF.stories.abrir("ouvinte", { cq: c.id }); } }, { t: "Indicar a rádio", ic: "chat", f: radioIndicar }] }) || toast("Conquista da rádio: " + c.n + "!"); }catch(e){}
  });
}
function rtUi(){
  var el = $("rdCont"); if(!el) return;
  var R = rtResumo(), n = RCQ.filter(function(c){ return R.cq[c.id]; }).length;
  el.innerHTML = I("clock", "i-xs") + "<span><b>" + (R.tot >= 60000 ? rtTempo(R.tot) : "0 min") + "</b> ouvindo" + (R.hoje >= 60000 ? " · hoje " + rtTempo(R.hoje, 1) : "") + "</span><em>" + I("medal", "i-xs") + n + "/" + RCQ.length + "</em>";
}
function rtAbrir(){
  var id = "sheetRadioCq";
  if(!$(id)){
    var ov = document.createElement("div"); ov.className = "cfo z2"; ov.id = "fo" + id; document.body.appendChild(ov);
    ov.addEventListener("click", function(){ closeSheet(id); });
    var s = document.createElement("div"); s.className = "cfs z2 tall"; s.id = id;
    s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Ouvindo a Costa Azul</div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body' id='rtBody'></div>";
    document.body.appendChild(s);
    s.querySelector("[data-close]").addEventListener("click", function(){ closeSheet(id); });
    s.addEventListener("click", function(e){
      var b = e.target.closest("[data-rtp]"); if(!b) return; haptic(8); var v = b.getAttribute("data-rtp");
      closeSheet(id); setTimeout(function(){ if(v === "indicar") radioIndicar(); else CF.stories.abrir("ouvinte", v === "total" ? {} : { cq: v }); }, 220);
    });
  }
  radioFechar();
  rtGravar();
  var R = rtResumo(), sem = [], d = new Date(), o = rtDados();
  for(var i = 6; i >= 0; i--){ var dd = new Date(d); dd.setDate(d.getDate() - i); sem.push({ l: "DSTQQSS".charAt(dd.getDay()), v: o.dias[rtIso(dd.getTime())] || 0 }); }
  var mx = Math.max(1800000, Math.max.apply(null, sem.map(function(x){ return x.v; })));
  var h = "<div class='rt-topo'><div class='rt-big'><small>Tempo total ouvindo</small><b>" + rtTempo(R.tot) + "</b><span>só conta com o play ligado e a rádio conectada</span></div>" +
    "<div class='rt-nums'><div><b>" + rtTempo(R.hoje, 1) + "</b><small>hoje</small></div><div><b>" + rtTempo(R.semana, 1) + "</b><small>7 dias</small></div><div><b>" + rtTempo(R.maior, 1) + "</b><small>maior sessão</small></div><div><b>" + R.seguidos + "</b><small>dias seguidos</small></div></div>" +
    "<div class='rt-sem'>" + sem.map(function(x){ return "<div><i style='height:" + Math.max(3, Math.round(x.v / mx * 60)) + "px'></i><small>" + x.l + "</small></div>"; }).join("") + "</div>" +
    "<div class='rt-bts'><button class='btn' data-rtp='total'>" + I("camera", "i-xs") + "Postar meu tempo de rádio</button><button class='btn btn-outline' data-rtp='indicar'>" + I("chat", "i-xs") + "Indicar a rádio</button></div></div>";
  var feitas = RCQ.filter(function(c){ return R.cq[c.id]; }).length;
  h += "<div class='cp-sec'>Conquistas da rádio<em>" + feitas + " de " + RCQ.length + "</em></div><div class='rt-cqs'>" + RCQ.map(function(c){
    var ok = !!R.cq[c.id], v = Math.min(c.meta, c.v(R)), pc = Math.round(v / c.meta * 100);
    return "<div class='rt-cq" + (ok ? " ok" : "") + "'><i class='rt-med'>" + I(c.ic) + "</i><span><b>" + esc(c.n) + "</b><small>" + esc(c.d) + "</small>" +
      (ok ? "<em>Conquistada em " + new Date(R.cq[c.id]).toLocaleDateString("pt-BR") + "</em>" : "<u><s style='width:" + pc + "%'></s></u><em>" + (c.un === "h" ? (Math.floor(v * 10) / 10).toString().replace(".", ",") : Math.floor(v)) + " de " + c.meta + " " + c.un + "</em>") + "</span>" +
      (ok ? "<button class='rt-post' data-rtp='" + c.id + "' aria-label='Postar'>" + I("share", "i-xs") + "</button>" : "") + "</div>";
  }).join("") + "</div>";
  h += "<div class='note' style='font-style:normal;font-size:11px'>O tempo fica guardado só neste celular. Com o app minimizado, conta enquanto a rádio segue tocando.</div>";
  $("rtBody").innerHTML = h;
  openSheet(id);
}
CF.radioTempo = { resumo: rtResumo, RCQ: RCQ, tempo: rtTempo, abrir: rtAbrir, contar: radioContar, gravar: rtGravar, _rt: RT, _reset: function(){ RT.o = null; } };
