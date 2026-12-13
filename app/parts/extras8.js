/* =====================================================================
   v4.6 (teste) — Rádio Costa Azul FM ao vivo
   Botão flutuante (dá para arrastar e fica onde a pessoa deixar).
   Toque abre o player: play/pausa, volume, equalizador e status.
   Reconecta sozinho se a transmissão cair. Liga/desliga nos Ajustes.
   Link da transmissão: o mesmo do projeto "Rádio Costa Azul".
   ===================================================================== */
var RADIO = {
  url: "https://cast2.hoost.com.br:8490/stream",
  site: "https://www.radiocostaazulfm.com/",
  nome: "Costa Azul FM 103.1",
  audio: null, modoWeb: false, erroNativo: "", vigia: null, quer: false, estado: "parado", tentativas: 0, timer: null, aberto: false,
  logo: "__CF_RADIO_LOGO__" /* logo da Costa Azul (ícone do projeto da rádio) */
};
function radioLigada(){ try{ return localStorage.getItem("cf_radio") !== "0"; }catch(e){ return true; } }
function radioIcone(){ return "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='9' width='18' height='12' rx='3'/><path d='M7 9 17 4'/><circle cx='15.5' cy='15' r='2.6'/><path d='M6.5 13.5h3M6.5 16.5h3'/></svg>"; }
function radioEq(){ return "<span class='rd-eq'><i></i><i></i><i></i><i></i></span>"; }

/* ---------- no app instalado: serviço nativo (CfRadio), que toca com o app em segundo plano ---------- */
function radioNativa(){ return !!(APP && APP.radioTocar) && !RADIO.modoWeb; }
/* se o serviço do Android não tocar em 15 s, toca direto na página (como na v4.6) e mostra o erro */
function radioVigiar(){
  clearTimeout(RADIO.vigia);
  RADIO.vigia = setTimeout(function(){
    if(!RADIO.quer || RADIO.estado === "tocando" || !radioNativa()) return;
    var er = ""; try{ er = APP.radioErro ? APP.radioErro() : ""; }catch(e){}
    radioModoWeb(er || "sem resposta");
  }, 15000);
}
function radioModoWeb(motivo){
  clearTimeout(RADIO.vigia);
  RADIO.erroNativo = motivo; RADIO.modoWeb = true;
  try{ APP.radioParar(); }catch(e){}
  try{ toast("Rádio no modo simples (" + motivo + "). Ela pausa se você sair do app."); }catch(e){}
  RADIO.quer = true; radioTocar();
}
/* o serviço avisa quando o estado muda */
CF.radioNativo = function(e){
  if(RADIO.modoWeb) return;
  if(e === "tocando") clearTimeout(RADIO.vigia);
  if(e === "pausado" || e === "parado"){ RADIO.quer = false; radioEstado("parado"); return; }
  RADIO.quer = true; radioEstado(e === "tocando" ? "tocando" : e === "reconectando" ? "reconectando" : "carregando");
};
/* ao abrir o app de novo, a rádio pode estar tocando desde antes */
function radioSincronizar(){ if(!radioNativa() || RADIO.modoWeb) return; try{ CF.radioNativo(APP.radioEstado()); }catch(e){} }
document.addEventListener("visibilitychange", function(){ if(!document.hidden) radioSincronizar(); });

/* ---------- no navegador: elemento de áudio, com reconexão ---------- */
function radioAudio(){
  if(RADIO.audio) return RADIO.audio;
  var a = new Audio(); a.preload = "none";
  try{ a.volume = +(localStorage.getItem("cf_radio_vol") || 0.9); }catch(e){}
  a.addEventListener("playing", function(){ RADIO.tentativas = 0; radioEstado("tocando"); });
  a.addEventListener("waiting", function(){ if(RADIO.quer) radioEstado("carregando"); });
  a.addEventListener("pause", function(){ if(!RADIO.quer) radioEstado("parado"); });
  var caiu = function(){ if(RADIO.quer) radioReconectar(); };
  a.addEventListener("error", caiu); a.addEventListener("stalled", caiu); a.addEventListener("ended", caiu);
  RADIO.audio = a;
  return a;
}
function radioTocar(){
  if(radioNativa()){
    RADIO.quer = true; radioEstado("carregando");
    var r = ""; try{ r = APP.radioTocar(RADIO.url, RADIO.nome); }catch(e){ r = "err"; }
    if(String(r).indexOf("ok") === 0){ try{ APP.radioVolume(+(localStorage.getItem("cf_radio_vol") || 0.9)); }catch(e){} radioVigiar(); return; }
    /* serviço indisponível: toca pelo navegador mesmo */
    RADIO.modoWeb = true; RADIO.erroNativo = String(r);
  }
  var a = radioAudio();
  RADIO.quer = true; clearTimeout(RADIO.timer);
  radioEstado("carregando");
  /* endereço novo a cada vez: sempre pega o "ao vivo", sem atraso de cache */
  a.src = RADIO.url + (RADIO.url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now();
  var p = a.play();
  if(p && p.catch) p.catch(function(){ if(RADIO.quer) radioReconectar(); });
  radioSessao();
}
function radioPausar(){
  RADIO.quer = false; clearTimeout(RADIO.timer); clearTimeout(RADIO.vigia);
  if(radioNativa()){ try{ APP.radioParar(); }catch(e){} }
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
/* controles na tela de bloqueio / notificação (navegadores que suportam) */
function radioSessao(){
  if(!("mediaSession" in navigator)) return;
  try{
    navigator.mediaSession.metadata = new MediaMetadata({ title: RADIO.nome, artist: "Ao vivo · Ubatuba e região", album: "Casal Firmino", artwork: [{ src: RADIO.logo, sizes: "256x256", type: "image/png" }] });
    navigator.mediaSession.setActionHandler("play", radioTocar);
    navigator.mediaSession.setActionHandler("pause", radioPausar);
    navigator.mediaSession.setActionHandler("stop", radioPausar);
  }catch(e){}
}

/* ---------- aparência ---------- */
var RADIO_TXT = { parado: "Toque para ouvir", carregando: "Conectando…", tocando: "Ao vivo", reconectando: "Sinal caiu, reconectando…", offline: "Sem internet, aguardando…", fora: "Rádio fora do ar, tentando de novo…" };
function radioEstado(e){
  RADIO.estado = e;
  var f = $("cfRadioFab"), c = $("cfRadioCard");
  [f, c].forEach(function(el){ if(!el) return; ["parado", "carregando", "tocando", "reconectando", "offline", "fora"].forEach(function(k){ el.classList.toggle("rd-" + k, k === e); }); });
  var st = $("rdStatus"); if(st) st.textContent = RADIO_TXT[e] || "";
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
    "<div class='rd-pe'><button id='rdSite'>Site da rádio</button><span>Continua tocando com o app minimizado e a tela apagada</span></div>";
  document.body.appendChild(c);
  $("rdPlay").addEventListener("click", function(){ haptic(12); if(RADIO.quer) radioPausar(); else radioTocar(); });
  $("rdFechar").addEventListener("click", radioFechar);
  $("rdVol").addEventListener("input", function(){ var v = +this.value; if(RADIO.audio) RADIO.audio.volume = v; if(radioNativa()){ try{ APP.radioVolume(v); }catch(e){} } try{ localStorage.setItem("cf_radio_vol", v); }catch(e){} });
  $("rdSite").addEventListener("click", function(){ abrirLink(RADIO.site); });
  document.addEventListener("click", function(e){ if(RADIO.aberto && !c.contains(e.target) && !f.contains(e.target)) radioFechar(); }, true);
  radioArrastar(f);
  radioEstado("parado");
  radioSincronizar();
}
function radioAbrir(){
  var c = $("cfRadioCard"), f = $("cfRadioFab"); if(!c || !f) return;
  RADIO.aberto = true;
  /* o cartão abre do lado em que o botão está */
  var r = f.getBoundingClientRect(), esq = r.left + r.width / 2 < innerWidth / 2;
  c.style.left = esq ? "12px" : "auto"; c.style.right = esq ? "auto" : "12px";
  c.style.bottom = Math.max(96, innerHeight - r.top + 10) + "px";
  c.classList.add("show"); haptic(8);
}
function radioFechar(){ var c = $("cfRadioCard"); if(c) c.classList.remove("show"); RADIO.aberto = false; }

/* ---------- botão flutuante que dá para arrastar ---------- */
function radioArrastar(f){
  var pos = null; try{ pos = JSON.parse(localStorage.getItem("cf_radio_pos") || "null"); }catch(e){}
  var aplica = function(lado, y){
    y = Math.max(90, Math.min(innerHeight - 170, y));
    f.style.top = y + "px"; f.style.left = lado === "e" ? "12px" : "auto"; f.style.right = lado === "e" ? "auto" : "12px";
    f.setAttribute("data-lado", lado);
  };
  aplica(pos ? pos.lado : "e", pos ? pos.y * innerHeight : innerHeight - 250);
  var ini = null, moveu = false;
  f.addEventListener("pointerdown", function(e){ ini = { x: e.clientX, y: e.clientY, top: f.getBoundingClientRect().top }; moveu = false; try{ f.setPointerCapture(e.pointerId); }catch(er){} });
  f.addEventListener("pointermove", function(e){
    if(!ini) return;
    var dx = e.clientX - ini.x, dy = e.clientY - ini.y;
    if(!moveu && Math.abs(dx) + Math.abs(dy) < 10) return;
    moveu = true; f.classList.add("rd-arrastando"); radioFechar();
    f.style.left = (e.clientX - f.offsetWidth / 2) + "px"; f.style.right = "auto";
    f.style.top = Math.max(60, Math.min(innerHeight - 120, ini.top + dy)) + "px";
  });
  var solta = function(e){
    if(!ini) return;
    if(moveu){
      var lado = e.clientX < innerWidth / 2 ? "e" : "d", y = f.getBoundingClientRect().top;
      f.classList.remove("rd-arrastando"); aplica(lado, y);
      try{ localStorage.setItem("cf_radio_pos", JSON.stringify({ lado: lado, y: y / innerHeight })); }catch(er){}
    }else{ if(RADIO.aberto) radioFechar(); else radioAbrir(); }
    ini = null;
  };
  f.addEventListener("pointerup", solta); f.addEventListener("pointercancel", function(){ ini = null; f.classList.remove("rd-arrastando"); });
  window.addEventListener("resize", function(){ var l = f.getAttribute("data-lado") || "e"; aplica(l, f.getBoundingClientRect().top); });
}

/* ---------- liga/desliga nos Ajustes (é um teste) ---------- */
function radioAjusteHtml(){
  return "<div class='set-row'><div>Rádio Costa Azul (teste)<small>Botão flutuante para ouvir a rádio ao vivo. Arraste para mudar de lugar.</small></div><label class='switch'><input type='checkbox' id='swRadio'" + (radioLigada() ? " checked" : "") + "><i></i></label></div>";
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
}
CF.radio = RADIO; CF.radioTocar = radioTocar; CF.radioPausar = radioPausar;
