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
  c.style.bottom = Math.max(96, innerHeight - r.top + 10) + "px";
  c.classList.add("show"); haptic(8);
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
  if(!RADIO.conferindo){ var vg = function(){ radioVigiaConferir(); radioTimerTick(); }; vg.cfSempre = 1; RADIO.conferindo = setInterval(vg, 2000); }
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
