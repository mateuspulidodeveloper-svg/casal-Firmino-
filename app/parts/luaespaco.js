var LuaEspaco = (function(){
  var S = { t: Date.now(), play: false, raf: 0, vel: 4, ult: 0, estrelas: null, cv: null, cm: null };
  var RAD = Math.PI / 180, SOL = 0.46, D0 = 384400;
  function p2(n){ return String(n).padStart(2, "0"); }
  function hm(t){ var d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); }
  var DS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function dataTxt(t){ var d = new Date(t); return DS[d.getDay()] + " " + p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + " · " + hm(t); }
  function lugar(){ try{ return CFPrev.place(); }catch(e){ return { lat: -23.45, lon: -45.07, nome: "Ubatuba" }; } }
  function forca(E, dist){
    var m = Math.pow(D0 / dist, 3), a = Math.sqrt(m * m + SOL * SOL + 2 * m * SOL * Math.cos(2 * E)), mx = Math.pow(D0 / 356500, 3) + SOL, mn = Math.pow(D0 / 406700, 3) - SOL;
    return { m: m, v: Math.max(0, Math.min(1, (a - mn) / (mx - mn))) };
  }
  function nivel(t){
    try{ var m = CFPrev._t.state.marine.hourly.time, a = new Date(m[0]).getTime(), b = new Date(m[m.length - 1]).getTime(); if(t < a || t > b) return null; return CFPrev.nivel(t); }catch(e){ return null; }
  }
  function faixa(){ var a = Date.now() - 12 * 3600000, b = Date.now() + 6.5 * 86400000; return [a, b]; }

  /* desenho do espaço, visto de cima do polo sul */
  function estrelas(w, h){
    if(S.estrelas && S.estrelas.w === w) return S.estrelas;
    var r = 7, a = [];
    for(var i = 0; i < 90; i++){ r = (r * 9301 + 49297) % 233280; var x = r / 233280 * w; r = (r * 9301 + 49297) % 233280; var y = r / 233280 * h; r = (r * 9301 + 49297) % 233280; a.push([x, y, 0.3 + r / 233280 * 0.9]); }
    S.estrelas = { w: w, a: a }; return S.estrelas;
  }
  function desenhar(){
    var cv = S.cv; if(!cv) return;
    var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if(!w) return;
    if(cv.width !== Math.round(w * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var pl = lugar(), X = LuaMapa.espaco(S.t, pl.lon), E = X.elong, f = forca(E, X.dist);
    var cx = w * 0.44, cy = h * 0.5, Re = Math.min(w, h) * 0.17, Ro = Math.min(w * 0.4, h * 0.44);
    var P = function(r, a){ return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    g.fillStyle = "#03090f"; g.fillRect(0, 0, w, h);
    estrelas(w, h).a.forEach(function(s){ g.fillStyle = "rgba(220,230,255," + (s[2] * 0.55) + ")"; g.fillRect(s[0], s[1], s[2] * 1.3, s[2] * 1.3); });
    var sg = g.createRadialGradient(w + 30, cy, 4, w + 30, cy, w * 0.42);
    sg.addColorStop(0, "rgba(255,224,140,.95)"); sg.addColorStop(0.18, "rgba(255,190,90,.45)"); sg.addColorStop(1, "rgba(255,170,60,0)");
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,226,160,.9)"; g.font = "800 10px sans-serif"; g.textAlign = "right"; g.fillText("SOL", w - 8, cy - 8);
    g.font = "600 9px sans-serif"; g.fillStyle = "rgba(255,226,160,.6)"; g.fillText("luz e 46% da força", w - 8, cy + 4); g.fillText("da maré vêm daqui", w - 8, cy + 15);
    g.setLineDash([2, 5]); g.strokeStyle = "rgba(200,215,255,.25)"; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, Ro, 0, 7); g.stroke(); g.setLineDash([]);
    var amp = Re * 0.16, base = Re * 1.12, pts = [];
    for(var k = 0; k <= 120; k++){
      var a = k / 120 * 2 * Math.PI, cm = Math.cos(a - E), cs = Math.cos(a);
      var hh = f.m * (3 * cm * cm - 1) / 2 + SOL * (3 * cs * cs - 1) / 2;
      pts.push(P(base + amp * hh, a));
    }
    var bg = g.createRadialGradient(cx, cy, Re, cx, cy, base + amp * 1.3);
    bg.addColorStop(0, "rgba(64,200,255,.55)"); bg.addColorStop(1, "rgba(64,200,255,.12)");
    g.fillStyle = bg; g.beginPath(); pts.forEach(function(p, i){ i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fill();
    g.strokeStyle = "rgba(140,225,255,.8)"; g.lineWidth = 1.3; g.stroke();
    var eg = g.createRadialGradient(cx + Re * 0.35, cy - Re * 0.2, Re * 0.1, cx, cy, Re);
    eg.addColorStop(0, "#2f7fb6"); eg.addColorStop(1, "#0d3352");
    g.fillStyle = eg; g.beginPath(); g.arc(cx, cy, Re, 0, 7); g.fill();
    g.fillStyle = "rgba(235,242,250,.85)"; g.beginPath(); g.arc(cx, cy, Re * 0.2, 0, 7); g.fill();
    g.fillStyle = "rgba(0,4,12,.55)"; g.beginPath(); g.arc(cx, cy, Re, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fill();
    g.fillStyle = "rgba(0,4,12,.42)"; g.beginPath(); g.arc(cx, cy, base + amp * 1.2, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fill();
    var aU = X.hSol, rU = Re * Math.cos(Math.abs(pl.lat) * RAD), u = P(rU, aU);
    var cmU = Math.cos(aU - E), csU = Math.cos(aU), hU = f.m * (3 * cmU * cmU - 1) / 2 + SOL * (3 * csU * csU - 1) / 2, bU = P(base + amp * hU, aU);
    g.strokeStyle = "rgba(255,236,170,.85)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(u[0], u[1]); g.lineTo(bU[0], bU[1]); g.stroke();
    g.fillStyle = "#ffd36b"; g.beginPath(); g.arc(u[0], u[1], 4, 0, 7); g.fill();
    g.strokeStyle = "#03090f"; g.lineWidth = 1.5; g.stroke();
    g.font = "800 10px sans-serif"; g.textAlign = Math.cos(aU) > 0.2 ? "left" : Math.cos(aU) < -0.2 ? "right" : "center";
    var lp = P(base + amp + 14, aU); g.lineWidth = 3; g.strokeStyle = "rgba(3,9,15,.85)"; g.strokeText(pl.nome ? pl.nome.split(",")[0] : "Você", lp[0], lp[1] + 3); g.fillStyle = "#ffe39a"; g.fillText(pl.nome ? pl.nome.split(",")[0] : "Você", lp[0], lp[1] + 3);
    var mo = P(Ro, E), rL = Math.max(8, Re * 0.27);
    g.setLineDash([3, 4]); g.strokeStyle = "rgba(230,236,255,.35)"; g.lineWidth = 1; g.beginPath(); var e0 = P(base + amp, E); g.moveTo(e0[0], e0[1]); g.lineTo(mo[0] - Math.cos(E) * (rL + 3), mo[1] - Math.sin(E) * (rL + 3)); g.stroke(); g.setLineDash([]);
    var mg = g.createRadialGradient(mo[0], mo[1], rL * 0.5, mo[0], mo[1], rL * 2.6); mg.addColorStop(0, "rgba(255,246,216,.35)"); mg.addColorStop(1, "rgba(255,246,216,0)");
    g.fillStyle = mg; g.beginPath(); g.arc(mo[0], mo[1], rL * 2.6, 0, 7); g.fill();
    g.fillStyle = "#2a3242"; g.beginPath(); g.arc(mo[0], mo[1], rL, 0, 7); g.fill();
    g.fillStyle = "#fff4d6"; g.beginPath(); g.arc(mo[0], mo[1], rL, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill();
    g.font = "800 10px sans-serif"; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "rgba(3,9,15,.85)";
    var ty = mo[1] + (Math.sin(E) > 0 ? rL + 14 : -rL - 7);
    g.strokeText("LUA", mo[0], ty); g.fillStyle = "#fff4d6"; g.fillText("LUA", mo[0], ty);
    g.textAlign = "left"; g.font = "700 9px sans-serif"; g.fillStyle = "rgba(200,215,255,.5)";
    g.fillText("visto de cima do Polo Sul · fora de escala", 8, h - 8);
    var mesmo = Math.abs(Math.cos(E)) > 0.92;
    g.fillStyle = "rgba(200,215,255,.75)"; g.font = "800 10px sans-serif";
    g.fillText(mesmo ? "Sol e Lua alinhados: os puxões se somam" : Math.abs(Math.cos(E)) < 0.4 ? "Sol e Lua em ângulo reto: puxões se anulam" : "", 8, h - 22);
    desenharCurva(f);
    painel(X, f);
  }
  function desenharCurva(f){
    var cv = S.cm; if(!cv) return;
    var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if(!w) return;
    if(cv.width !== Math.round(w * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    var a = S.t - 18 * 3600000, b = S.t + 18 * 3600000, pts = [], mn = 9, mx = -9;
    for(var t = a; t <= b; t += 15 * 60000){ var v = nivel(t); if(v === null) continue; pts.push([t, v]); if(v < mn) mn = v; if(v > mx) mx = v; }
    if(pts.length < 3){ g.fillStyle = "rgba(200,215,255,.6)"; g.font = "600 11px sans-serif"; g.textAlign = "left"; g.fillText("Sem previsão de maré para este horário (a previsão vai até 7 dias).", 8, h / 2); return; }
    mn = Math.min(mn, -0.1); mx = Math.max(mx, 1.2);
    var X = function(t){ return (t - a) / (b - a) * w; }, Y = function(v){ return h - 14 - (v - mn) / (mx - mn) * (h - 26); };
    for(var d = new Date(a); d.getTime() < b; d.setHours(d.getHours() + 1)){
      if(d.getMinutes() || d.getHours() % 6) continue; var x = X(d.getTime());
      g.strokeStyle = d.getHours() ? "rgba(255,255,255,.06)" : "rgba(255,255,255,.18)"; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h - 12); g.stroke();
      g.fillStyle = "rgba(200,215,255,.5)"; g.font = "700 9px sans-serif"; g.textAlign = "center"; g.fillText(d.getHours() ? p2(d.getHours()) + "h" : DS[d.getDay()], x, h - 2);
    }
    var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(64,200,255,.45)"); gr.addColorStop(1, "rgba(64,200,255,.03)");
    g.beginPath(); pts.forEach(function(p, i){ var x = X(p[0]), y = Y(p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.lineTo(X(pts[pts.length - 1][0]), h - 12); g.lineTo(X(pts[0][0]), h - 12); g.closePath(); g.fillStyle = gr; g.fill();
    g.beginPath(); pts.forEach(function(p, i){ var x = X(p[0]), y = Y(p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = "#5fd3ff"; g.lineWidth = 2; g.stroke();
    var v0 = nivel(S.t), x0 = X(S.t);
    g.strokeStyle = "rgba(255,227,154,.7)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0, h - 12); g.stroke();
    if(v0 !== null){ g.fillStyle = "#ffe39a"; g.beginPath(); g.arc(x0, Y(v0), 4.5, 0, 7); g.fill(); g.strokeStyle = "#03090f"; g.lineWidth = 1.5; g.stroke(); }
  }
  function painel(X, f){
    var el = $("leInfo"); if(!el) return;
    var fs = LuaMapa.fase(S.t), il = Math.round((1 - Math.cos(2 * Math.PI * fs)) / 2 * 100), v = nivel(S.t), v2 = nivel(S.t + 30 * 60000);
    var nm = fs < 0.03 || fs > 0.97 ? "Lua nova" : fs < 0.47 ? "Lua crescente" : fs < 0.53 ? "Lua cheia" : "Lua minguante";
    var pct = Math.round(f.v * 100), nivelF = pct >= 75 ? "maré grande" : pct <= 30 ? "maré pequena" : "maré média";
    var dist = Math.round(X.dist / 100) * 100, pg = X.dist < 362000 ? " · perto (perigeu): puxa mais" : X.dist > 403000 ? " · longe (apogeu): puxa menos" : "";
    var mov = v !== null && v2 !== null ? (Math.abs(v2 - v) < 0.01 ? "parada, virando" : v2 > v ? "enchendo" : "vazando") : "";
    $("leHora").textContent = dataTxt(S.t);
    el.innerHTML =
      "<div class='le-forca'><div><b>Força da Lua e do Sol</b><span>" + pct + "% · " + nivelF + "</span></div><i><em style='width:" + pct + "%'></em></i></div>" +
      "<div class='le-g'>" +
      "<div><small>Lua</small><b>" + nm + " " + il + "%</b><span>" + dist.toLocaleString("pt-BR") + " km" + pg + "</span></div>" +
      "<div><small>Maré aqui</small><b>" + (v !== null ? fmtNum(v, 2) + " m" : "--") + "</b><span>" + mov + "</span></div></div>";
  }
  function anima(ts){
    if(!S.play) return;
    var dt = S.ult ? Math.min(100, ts - S.ult) : 16; S.ult = ts;
    S.t += S.vel * 60000 * dt / 16.7;
    var F = faixa(); if(S.t > F[1]){ S.t = F[1]; parar(); }
    sincronizarSlider(); desenhar();
    if(S.play) S.raf = requestAnimationFrame(anima);
  }
  function tocar(){ if(S.play) return; var F = faixa(); if(S.t >= F[1] - 3600000) S.t = Date.now(); S.play = true; S.ult = 0; botoes(); S.raf = requestAnimationFrame(anima); }
  function parar(){ S.play = false; cancelAnimationFrame(S.raf); botoes(); }
  function botoes(){ var b = $("lePlay"); if(b) b.innerHTML = S.play ? I("pause") + "Pausar" : I("play") + "Ver passar"; }
  function sincronizarSlider(){ var r = $("leTempo"); if(r){ var F = faixa(); r.value = Math.round((S.t - F[0]) / 600000); } }
  function criar(){
    if($("sheetLe")) return;
    var o = document.createElement("div"); o.className = "cfo z2"; o.id = "foLe"; document.body.appendChild(o);
    o.addEventListener("click", fechar);
    var s = document.createElement("div"); s.className = "cfs z2 tall"; s.id = "sheetLe";
    var F = faixa();
    s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>A Lua e a maré</div><button class='close' id='leFechar'>" + I("close") + "</button></div>" +
      "<div class='sheet-body le-body'><div class='le-esp'><canvas id='leCv'></canvas><div class='le-hora' id='leHora'></div></div>" +
      "<div class='le-ctl'><button class='btn sm' id='lePlay'></button><button class='btn sm ghost' id='leAgora'>" + I("clock") + "Agora</button><div class='pchips le-vel'><button class='pchip' data-lev='1'>1×</button><button class='pchip on' data-lev='4'>4×</button><button class='pchip' data-lev='12'>12×</button></div></div>" +
      "<input type='range' id='leTempo' min='0' max='" + Math.round((F[1] - F[0]) / 600000) + "' step='1'>" +
      "<div class='le-cap'>Maré em " + esc((lugar().nome || "Ubatuba").split(",")[0]) + " (36 horas)</div><canvas id='leCm'></canvas>" +
      "<div id='leInfo'></div>" +
      "<div class='le-exp'><b>Como a Lua mexe no mar</b>" +
      "<p>A Lua puxa a água do planeta e forma dois \"bojos\" de mar mais alto: um virado para a Lua e outro do lado oposto (a faixa azul em volta da Terra, exagerada no desenho). A Terra gira por dentro deles, então cada lugar passa por duas marés cheias e duas baixas por dia.</p>" +
      "<p>O Sol também puxa, com menos da metade da força. Na lua nova e na cheia os dois puxam na mesma linha: maré grande, correnteza forte. Nos quartos eles puxam em ângulo reto: maré pequena.</p>" +
      "<p>No litoral a cheia não chega na hora exata em que a Lua passa: a água demora para entrar nas baías e canais, por isso a curva de maré do app vem da previsão do mar, não só do desenho.</p></div></div>";
    document.body.appendChild(s);
    S.cv = $("leCv"); S.cm = $("leCm");
    $("leFechar").addEventListener("click", fechar);
    $("lePlay").addEventListener("click", function(){ haptic && haptic(8); S.play ? parar() : tocar(); });
    $("leAgora").addEventListener("click", function(){ parar(); S.t = Date.now(); sincronizarSlider(); desenhar(); });
    $("leTempo").addEventListener("input", function(e){ parar(); S.t = faixa()[0] + (+e.target.value) * 600000; desenhar(); });
    s.querySelector(".le-vel").addEventListener("click", function(e){ var b = e.target.closest("[data-lev]"); if(!b) return; S.vel = +b.getAttribute("data-lev"); s.querySelectorAll("[data-lev]").forEach(function(x){ x.classList.toggle("on", x === b); }); });
    window.addEventListener("resize", function(){ if(s.classList.contains("show")) desenhar(); });
  }
  function abrir(t){
    criar();
    S.t = t || (CF.marVivo ? CF.marVivo.tempo() : Date.now());
    var F = faixa(); S.t = Math.max(F[0], Math.min(F[1], S.t));
    botoes(); sincronizarSlider();
    openSheet("sheetLe");
    setTimeout(desenhar, 60); setTimeout(desenhar, 400);
  }
  function fechar(){ parar(); closeSheet("sheetLe"); }
  return { abrir: abrir, fechar: fechar, desenhar: desenhar, _S: S, forca: forca };
})();
CF.luaEspaco = LuaEspaco;
