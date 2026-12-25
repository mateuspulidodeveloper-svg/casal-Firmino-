
function modos(){ var m = cfg.modos || {}; return { sol: !!m.sol, noite: !!m.noite, telaLigada: m.telaLigada !== false, trilha: m.trilha !== false, economia: m.economia === undefined ? !!window.CF_FRACO : !!m.economia, backupAuto: m.backupAuto !== false, wgFig: !!m.wgFig }; }
function salvarModos(m){ if((cfg.modos || {}).economia === undefined && m.economia === !!window.CF_FRACO) delete m.economia; cfg.modos = m; saveCfg(); aplicarModos(); }
function aplicarModos(){
  var m = modos(), h = document.documentElement;
  h.classList.toggle("sol", m.sol); h.classList.toggle("noite", m.noite); h.classList.toggle("economia", m.economia);
  window.CF_ECONOMIA = m.economia; window.CF_LEVE = m.economia;
  try{ if(window.Ocean && Ocean.pausar) Ocean.pausar(m.economia || m.noite); }catch(e){}
  try{ if(APP && APP.brilho) APP.brilho(m.sol ? 1 : m.noite ? 0.06 : -1); }catch(e){}
}
function alternarModo(k){
  var m = modos(); m[k] = !m[k];
  if(k === "sol" && m.sol) m.noite = false;
  if(k === "noite" && m.noite) m.sol = false;
  salvarModos(m); haptic(15);
  toast({ sol: m.sol ? "Modo sol forte: brilho no máximo e letras maiores." : "Modo sol forte desligado.", noite: m.noite ? "Tela vermelha: não ofusca a vista à noite." : "Tela vermelha desligada.", economia: m.economia ? "Modo economia: fundo e personagens parados." : "Modo economia desligado." }[k] || "Pronto.");
  if(screen === "ajustes") renderModos();
  vivoUI();
}
function renderModos(){
  var el = $("modosBox"); if(!el) return;
  var m = modos();
  var sw = function(k, t, sub){ return "<div class='set-row'><div>" + t + "<small>" + sub + "</small></div><label class='switch'><input type='checkbox' data-modo='" + k + "'" + (m[k] ? " checked" : "") + "><i></i></label></div>"; };
  el.innerHTML = sw("sol", "Modo sol forte", "Brilho no máximo, alto contraste e letras maiores para ver no sol.") +
    sw("noite", "Tela vermelha à noite", "Não ofusca a vista no escuro, como as lanternas de pesca.") +
    sw("telaLigada", "Tela sempre ligada na pescaria", "Enquanto a pescaria estiver em andamento.") +
    sw("trilha", "Gravar o caminho", "Guarda o trajeto da pescaria em andamento (com o app aberto).") +
    sw("economia", "Modo economia", "Para o fundo animado, as animações e os efeitos de vidro, e deixa o mapa mais leve." + ((cfg.modos || {}).economia === undefined && window.CF_FRACO ? " Ligado sozinho: este celular é mais simples ou está economizando bateria." : "")) +
    sw("wgFig", "Figurinha do dia no widget", "Mostra um peixe da época que ainda falta no seu álbum.") +
    sw("backupAuto", "Cópia de segurança toda semana", "Salva sozinha na pasta Downloads." + (cfg.ultimoBackup ? " Última: " + brDate(isoDate(new Date(cfg.ultimoBackup))) + "." : ""));
}

var VOZ = null;
function gravarVoz(){
  var ab = pescaAberta(); if(!ab) return;
  if(VOZ){ VOZ.rec.stop(); return; }
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder){ toast("Gravação de voz não disponível neste celular."); return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function(st){
    var partes = [], rec = new MediaRecorder(st), ini = Date.now();
    VOZ = { rec: rec, ini: ini, st: st };
    rec.ondataavailable = function(e){ if(e.data && e.data.size) partes.push(e.data); };
    rec.onstop = function(){
      st.getTracks().forEach(function(t){ t.stop(); });
      var dur = Math.round((Date.now() - ini) / 1000), blob = new Blob(partes, { type: rec.mimeType || "audio/webm" });
      VOZ = null; vozUI();
      if(dur < 1 || !blob.size){ toast("Gravação muito curta."); return; }
      var id = newId("a");
      fotoPut({ id: id, audio: true, blob: blob, mime: blob.type, dur: dur, tam: blob.size }).then(function(){
        var r = copiaReg(regs[ab.id] || ab); r.notas = r.notas || [];
        r.notas.push({ t: ini, txt: "Anotação de voz (" + Math.floor(dur / 60) + ":" + String(dur % 60).padStart(2, "0") + ")", quem: cfg.dono || "", audio: id });
        return salvarVivo(r);
      }).then(function(){ haptic(25); toast("Anotação de voz guardada."); });
    };
    rec.start(); haptic(20); vozUI();
    VOZ.timer = setInterval(vozUI, 1000);
    setTimeout(function(){ if(VOZ && VOZ.rec === rec) rec.stop(); }, 180000);
  }).catch(function(){
    toast("Permita o microfone para gravar.");
    try{ if(APP && APP.pedirMicrofone) APP.pedirMicrofone(); }catch(e){}
  });
}
function vozUI(){
  var el = $("vozPill");
  if(!el){ el = document.createElement("button"); el.id = "vozPill"; document.body.appendChild(el); el.addEventListener("click", function(){ if(VOZ) VOZ.rec.stop(); }); }
  if(!VOZ){ el.classList.remove("on"); if(el._t) clearInterval(el._t); return; }
  var s = Math.round((Date.now() - VOZ.ini) / 1000);
  el.innerHTML = "<i></i>Gravando " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + "<b>" + I("stop") + "PARAR</b>";
  el.classList.add("on");
}
var tocando = null;
function tocarAudio(id, bt){
  if(tocando){ tocando.a.pause(); tocando.b.classList.remove("on"); var era = tocando.id; tocando = null; if(era === id) return; }
  fotoGet(id).then(function(f){
    if(!f || !f.blob){ toast("Este áudio ainda não chegou neste celular."); return; }
    var a = new Audio(URL.createObjectURL(f.blob)); tocando = { a: a, b: bt, id: id }; bt.classList.add("on");
    a.onended = function(){ bt.classList.remove("on"); tocando = null; };
    a.play().catch(function(){ toast("Não consegui tocar o áudio."); });
  });
}

function proximaVirada(){
  var m = []; try{ m = CFPrev.mares(); }catch(e){}
  var agora = Date.now();
  for(var i=0;i<m.length;i++) if(m[i].t > agora) return { t: m[i].t, txt: m[i].tipo === "alta" ? "maré cheia, depois começa a vazar" : "maré baixa, depois começa a encher" };
  return null;
}
function alertasTempo(horas){
  var out = [], agora = Date.now();
  try{
    for(var h=1;h<=(horas || 6);h++){
      var t = agora + h * 3600000, d = new Date(t); d.setMinutes(0, 0, 0);
      var c = CFPrev.conditions(d.getTime()), m = [];
      if(c.vento >= 30) m.push("vento forte (" + Math.round(c.vento) + " km/h)");
      if(c.chuva >= 70) m.push("chuva (" + Math.round(c.chuva) + "%)");
      if(c.onda >= 1.8) m.push("mar grosso (" + fmtNum(c.onda, 1) + " m)");
      if(m.length){ out.push({ t: d.getTime(), txt: m.join(", ") }); }
    }
  }catch(e){}
  return out;
}
function hmTxt(ms){ var d = new Date(ms); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
function avisosExtras(){
  var out = [], ab = pescaAberta(), agora = Date.now();
  if(ab){
    var mares = []; try{ mares = CFPrev.mares(); }catch(e){}
    mares.filter(function(m){ return m.t > agora && m.t < agora + 12 * 3600000; }).forEach(function(m){
      out.push({ id: "mv" + m.t, t: m.t, titulo: m.tipo === "alta" ? "A maré virou: começa a vazar" : "A maré virou: começa a encher", texto: "Maré " + (m.tipo === "alta" ? "cheia" : "baixa") + " às " + hmTxt(m.t) + ". Boa hora para mudar a isca ou o ponto." });
    });
    alertasTempo(8).slice(0, 2).forEach(function(a){ out.push({ id: "tp" + a.t, t: a.t - 3600000, titulo: "Atenção: o tempo vai mudar", texto: "Previsão de " + a.txt + " por volta das " + hmTxt(a.t) + ". Pensem em voltar com calma." }); });
    if(ab.volta && ab.volta > agora) out.push({ id: "vt" + ab.volta, t: ab.volta - 15 * 60000, titulo: "Hora de voltar", texto: "Vocês combinaram voltar às " + hmTxt(ab.volta) + ". Se for atrasar, avisem quem está esperando." });
  }
  try{ out = out.concat(avisosPlanos(), avisosLembranca()); }catch(e){}
  try{ if(CF.feriados) out = out.concat(Feriados.avisos()); }catch(e){}
  try{ if(CF.album) out = out.concat(CF.album.avisos()); }catch(e){}
  try{ if(CF.stories && CF.stories.lembretes) out = out.concat(CF.stories.lembretes()); }catch(e){}
  return out;
}

function linkMapa(r){ return hasLL(r) ? "https://maps.google.com/?q=" + r.lat.toFixed(5) + "," + r.lon.toFixed(5) : ""; }
function mandarWhats(txt){
  if(APP && APP.whatsTexto){ var r = APP.whatsTexto(txt); if(r && r.indexOf("ok") === 0) return; }
  if(APP && APP.shareText){ APP.shareText(txt); return; }
  if(navigator.share) navigator.share({ text: txt }).catch(function(){}); else window.open("https://wa.me/?text=" + encodeURIComponent(txt));
}
function combinarVolta(){
  var ab = pescaAberta(); if(!ab) return;
  var agora = new Date(), op = [2, 3, 4].map(function(h){ var t = new Date(agora.getTime() + h * 3600000); t.setMinutes(Math.round(t.getMinutes() / 15) * 15, 0, 0); return { t: t.getTime(), html: "<div class='pk-row'>" + I("clock") + "<b>Daqui a " + h + " horas (" + hmTxt(t.getTime()) + ")</b></div>" }; });
  op.push({ outro: 1, html: "<div class='pk-row'>" + I("edit") + "<b>Outro horário</b></div>" });
  pickList("Que horas vocês voltam?", op, function(it){
    var feito = function(t){
      var r = copiaReg(regs[ab.id] || ab); r.volta = t;
      salvarVivo(r).then(function(){
        agendarAvisos(true);
        var txt = "Oi! " + (modoCasal() ? "Estamos" : "Estou") + " pescando" + (r.local ? " em " + r.local : "") + "." + (linkMapa(r) ? "\nOnde estamos: " + linkMapa(r) : "") + "\nCombinamos voltar até as " + hmTxt(t) + ". Se não der notícia, liga pra gente.\n" + (cfg.dono ? cfg.dono : "Stefani e Fernando") + " (Casal Firmino)";
        ask("Volta às " + hmTxt(t) + ". Mandar onde vocês estão para alguém pelo WhatsApp?", function(){ mandarWhats(txt); }, { yes: "MANDAR", no: "AGORA NÃO" });
      });
    };
    if(it.outro) ask("Que horas vocês voltam? (ex: 17:30)", function(v){ var m = String(v || "").match(/(\d{1,2})[:h]?(\d{2})?/); if(!m) return; var t = new Date(); t.setHours(+m[1], +(m[2] || 0), 0, 0); if(t.getTime() < Date.now()) t.setDate(t.getDate() + 1); feito(t.getTime()); }, { input: true, yes: "OK", placeholder: "17:30" });
    else feito(it.t);
  });
}
function avisarBem(){
  var ab = pescaAberta() || {};
  mandarWhats("Está tudo bem por aqui! Ainda pescando" + (ab.local ? " em " + ab.local : "") + ", voltamos um pouco mais tarde. (Casal Firmino)");
}

var TRI = { watch: null, id: null, pts: [], salvo: 0 };
function distKm(pts){ var d = 0; for(var i=1;i<pts.length;i++) d += distM(pts[i-1][0], pts[i-1][1], pts[i][0], pts[i][1]); return d / 1000; }
function trilhaSync(ab){
  var quer = !!ab && modos().trilha && !!navigator.geolocation;
  if(quer && TRI.id === ab.id && TRI.watch !== null) return;
  if(TRI.watch !== null){ try{ navigator.geolocation.clearWatch(TRI.watch); }catch(e){} TRI.watch = null; }
  if(!quer){ TRI.id = null; return; }
  TRI.id = ab.id; TRI.pts = (ab.trilha || []).slice(); TRI.salvo = Date.now();
  TRI.watch = navigator.geolocation.watchPosition(function(p){
    var la = p.coords.latitude, lo = p.coords.longitude, u = TRI.pts[TRI.pts.length - 1], t = Date.now();
    if(p.coords.accuracy > 60) return;
    if(u && distM(u[0], u[1], la, lo) < 20 && t - u[2] < 120000) return;
    TRI.pts.push([+la.toFixed(6), +lo.toFixed(6), t]);
    if(t - TRI.salvo > 120000){
      TRI.salvo = t;
      var r = regs[TRI.id]; if(!r || !r.aberta) return;
      r = copiaReg(r); r.trilha = TRI.pts.slice(-1500);
      if(!hasLL(r)){ r.lat = la; r.lon = lo; }
      salvarVivo(r);
    }
  }, function(){}, { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
}

var CALOR = { on: false, f: "todos" };
function desenharExtrasMapa(M){
  if(!M.map) return;
  if(M.extras) M.map.removeLayer(M.extras);
  M.extras = L.layerGroup().addTo(M.map);
  listRegs().forEach(function(r){
    if((r.trilha || []).length > 1) L.polyline(r.trilha.map(function(p){ return [p[0], p[1]]; }), { color: r.aberta ? "#ff8a80" : "#e9b949", weight: 3.5, opacity: .85, dashArray: r.aberta ? "6 6" : null }).addTo(M.extras);
  });
  var bar = $("calorBar");
  if(bar) bar.style.display = CALOR.on ? "flex" : "none";
  if(!CALOR.on) return;
  var mareAgora = ""; try{ mareAgora = CFPrev.conditions(Date.now()).mare || ""; }catch(e){}
  var mes = new Date().getMonth();
  var pts = listRegs().filter(function(r){
    if(!hasLL(r) || !totalPeixes(r)) return false;
    if(CALOR.f === "mare") return (r.cond || {}).mare === mareAgora;
    if(CALOR.f === "epoca"){ var m = new Date((r.data || "2000-01-01") + "T12:00:00").getMonth(), dm = Math.min(Math.abs(m - mes), 12 - Math.abs(m - mes)); return dm <= 1; }
    return true;
  });
  var mx = 1; pts.forEach(function(r){ mx = Math.max(mx, totalPeixes(r)); });
  pts.forEach(function(r){
    var n = totalPeixes(r), k = n / mx;
    [1, .62, .32].forEach(function(f, i){
      L.circle([r.lat, r.lon], { radius: (120 + 380 * Math.sqrt(k)) * f, stroke: false, fillColor: i === 2 ? "#ffef7a" : i === 1 ? "#ff9f43" : "#ff4d4d", fillOpacity: .16 + .14 * k, interactive: false }).addTo(M.extras);
    });
  });
  var tx = $("calorTxt"); if(tx) tx.textContent = pts.length ? pts.length + (pts.length === 1 ? " lugar" : " lugares") + " com peixe" + (CALOR.f === "mare" ? " nesta maré (" + mareAgora + ")" : CALOR.f === "epoca" ? " nesta época do ano" : "") : "Nenhuma pescaria com peixe nesse filtro.";
}
function wireCalor(){
  var menu = $("mapLayMenu");
  if(menu){ var b = document.createElement("button"); b.setAttribute("data-calor", "1"); b.innerHTML = I("bolt") + "Mapa de calor (onde dá mais peixe)"; menu.insertBefore(b, menu.lastElementChild); }
  var bar = document.createElement("div"); bar.id = "calorBar"; bar.className = "calor-bar";
  bar.innerHTML = "<div class='cb-t'>" + I("bolt") + "<span id='calorTxt'></span><button data-calorx='1'>" + I("close", "i-xs") + "</button></div><div class='cb-f'><button data-calf='todos' class='on'>Todas</button><button data-calf='mare'>Nesta maré</button><button data-calf='epoca'>Nesta época</button></div>";
  var cm = $("cfMap"), mp = cm ? cm.parentNode : $("screen-mapa");
  if(mp){ if(getComputedStyle(mp).position === "static") mp.style.position = "relative"; mp.appendChild(bar); }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("[data-calor],[data-calf],[data-calorx]"); if(!b) return;
    if(b.hasAttribute("data-calor")){ $("mapLayMenu").classList.remove("on"); CALOR.on = true; toast("Mapa de calor: quanto mais quente, mais peixe."); }
    else if(b.hasAttribute("data-calorx")) CALOR.on = false;
    else { CALOR.f = b.getAttribute("data-calf"); var bs = bar.querySelectorAll("[data-calf]"); for(var i=0;i<bs.length;i++) bs[i].classList.toggle("on", bs[i] === b); }
    if(MapC.map) desenharExtrasMapa(MapC);
  });
}

function vivoExtrasHtml(r){
  var h = "", m = modos(), pv = proximaVirada(), al = alertasTempo(3)[0];
  var info = [];
  if(pv) info.push(I("tide") + "<span>Próxima virada às <b>" + hmTxt(pv.t) + "</b>: " + pv.txt + "</span>");
  if(al) info.push("<span class='al'>" + I("alert") + "Atenção às " + hmTxt(al.t) + ": " + esc(al.txt) + "</span>");
  if(r.volta){
    if(Date.now() > r.volta) info.push("<span class='al'>" + I("clock") + "Passou da hora combinada (" + hmTxt(r.volta) + ") <button class='vx-mini' data-vx='bem'>AVISAR QUE ESTÁ TUDO BEM</button></span>");
    else info.push(I("clock") + "<span>Volta combinada às <b>" + hmTxt(r.volta) + "</b></span>");
  }
  if((r.trilha || []).length > 1) info.push(I("route") + "<span>Caminho gravado: <b>" + fmtNum(distKm(r.trilha), 1) + " km</b></span>");
  if(info.length) h += "<div class='vx-info'>" + info.map(function(x){ return "<div>" + x + "</div>"; }).join("") + "</div>";
  h += "<div class='vx-bts'><button data-vx='voz' class='" + (VOZ ? "on" : "") + "'>" + I("mic") + "<span>Voz</span></button><button data-vx='volta'>" + I("shield") + "<span>Volta</span></button><button data-vx='levar'>" + I("list") + "<span>Levar</span></button><button data-vx='sol' class='" + (m.sol ? "on" : "") + "'>" + I("sun") + "<span>Sol forte</span></button><button data-vx='noite' class='" + (m.noite ? "on" : "") + "'>" + I("moon") + "<span>Noite</span></button></div>";
  return h;
}
var vivoAntes = null;
function vivoMudou(ab){
  var id = ab ? ab.id : null;
  trilhaSync(ab);
  try{ if(APP && APP.telaLigada) APP.telaLigada(!!ab && modos().telaLigada); }catch(e){}
  if(id !== vivoAntes){ vivoAntes = id; try{ agendarAvisos(true); }catch(e){} }
}

function desenharWidgetP(){
  var R = null; try{ R = CFPrev.resumo(); }catch(e){}
  var W = 440, H = 440, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  var c = cv.getContext("2d"), F = "Inter, Roboto, sans-serif";
  rr(c, 0, 0, W, H, 48); c.save(); c.clip();
  var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#124554"); g.addColorStop(1, "#061820"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  var t = function(s, x, y, sz, cor, peso, al){ c.font = (peso || 700) + " " + sz + "px " + F; c.fillStyle = cor; c.textAlign = al || "left"; c.fillText(s, x, y); };
  var ab = pescaAberta(), C = R && R.c || {}, mare = R && R.mare;
  t("PRÓXIMA MARÉ", 36, 66, 20, "rgba(143,214,203,.9)", 800);
  t(mare ? (mare.tipo === "alta" ? "Alta " : "Baixa ") + hmTxt(mare.t) : "--", 36, 132, 54, "#ffffff", 900);
  t((C.onda != null ? fmtNum(C.onda, 1) + " m de onda" : "") + (C.vento != null ? " · " + Math.round(C.vento) + " km/h" : ""), 36, 176, 22, "rgba(220,240,238,.7)", 600);
  var n = C.nota, cor = !isFinite(n) ? "#7b9aa3" : n >= 55 ? "#43C5B0" : "#E0B85C";
  c.lineWidth = 14; c.strokeStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.arc(366, 262, 44, 0, 7); c.stroke();
  if(isFinite(n)){ c.strokeStyle = cor; c.lineCap = "round"; c.beginPath(); c.arc(366, 262, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n / 100); c.stroke(); }
  t(isFinite(n) ? String(Math.round(n)) : "--", 366, 275, 34, "#fff", 900, "center");
  try{ var fm = CF.ferramentas.luaWidget(c, 390, 74, 24); if(fm !== null){ t("MARÉ", 390, 124, 14, "rgba(143,214,203,.9)", 800, "center"); t(fm + "%", 390, 146, 18, "#ffe39a", 900, "center"); } }catch(e){}
  t("PESCA AGORA", 36, 250, 18, "rgba(143,214,203,.9)", 800);
  t(C.notaTxt || "sem previsão", 36, 292, C.notaTxt ? 34 : 26, cor, 900);
  rr(c, 28, 336, W - 56, 76, 38); c.fillStyle = ab ? "rgba(255,90,79,.9)" : "#e9b949"; c.fill();
  t(ab ? "EM ANDAMENTO · " + duracaoTxt(Date.now() - inicioDe(ab)).toUpperCase() : "COMEÇAR PESCARIA", W / 2, 384, 24, ab ? "#fff" : "#2a1a06", 900, "center");
  c.restore();
  return cv;
}
function atualizarWidgetP(){ if(!APP || !APP.widgetP) return; try{ APP.widgetP(desenharWidgetP().toDataURL("image/png").split(",")[1]); }catch(e){} }
function acaoPendente(){
  var a = ""; try{ if(APP && APP.acaoPendente) a = APP.acaoPendente(); }catch(e){}
  if(a === "comecar"){ if(pescaAberta()) go("home"); else comecarPescaria(); }
  else if(a === "radio" && CF.radioWidget) CF.radioWidget();
  else if(a === "story" && CF.stories) CF.stories.abrir("mar", { dia: new Date().getHours() >= 16 ? 1 : 0 });
  else if(a === "story_alerta" && CF.stories) CF.stories.abrir("alerta");
  else if(a === "semana" && CF.semana){ go("home"); setTimeout(function(){ CF.semana.entrar(); var v = document.getElementById("daySelector"); if(v) v.scrollIntoView({ block: "start" }); }, 200); }
  else if(a && CF.semana && CF.semana.acao) CF.semana.acao(a);
}
CF.acaoPendente = acaoPendente;

function wireExtras4(){
  aplicarModos();
  wireCalor();
  var mb = $("modosBox");
  if(mb) mb.addEventListener("change", function(e){ var k = e.target.getAttribute("data-modo"); if(!k) return; var m = modos(); m[k] = e.target.checked; if(k === "sol" && m.sol) m.noite = false; if(k === "noite" && m.noite) m.sol = false; salvarModos(m); renderModos(); vivoUI(); if(k === "wgFig") try{ atualizarWidget(true); }catch(er){} });
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("[data-audio]");
    if(a){ e.stopPropagation(); tocarAudio(a.getAttribute("data-audio"), a); return; }
    var b = e.target.closest && e.target.closest("[data-vx]"); if(!b) return;
    e.stopPropagation();
    var x = b.getAttribute("data-vx");
    if(x === "voz") gravarVoz();
    else if(x === "volta") combinarVolta();
    else if(x === "bem") avisarBem();
    else if(x === "levar") openLevar();
    else if(x === "sol" || x === "noite") alternarModo(x);
  }, true);
  document.addEventListener("visibilitychange", function(){ if(!document.hidden){ acaoPendente(); var ab = pescaAberta(); if(ab) vivoUI(); } });
  setTimeout(acaoPendente, 1500);
  setTimeout(function(){ if(modos().backupAuto && APP && APP.saveFile && Object.keys(regs).length && Date.now() - (cfg.ultimoBackup || 0) > 7 * 86400000) backup(true); }, 9000);
}
CF.widgetPPreview = desenharWidgetP;
