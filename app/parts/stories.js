/* Posts para stories e feed (1080 x 1920 ou 1080 x 1350). Todo post leva a marca do app e pode sair como imagem ou como vídeo curto. */
var Stories = (function(){
  var W = 1080, DUR = 7.5, FPS = 24, TAU = Math.PI * 2;
  var NV = [{ n: "Limpa", c: "#3fd28a" }, { n: "Turva", c: "#f2c45a" }, { n: "Suja", c: "#c98042" }];
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var S = { tipo: null, op: {}, D: null, chave: "", gerando: 0 };
  /* relógio da animação: t em segundos desde o começo; numa imagem parada t é grande e tudo aparece pronto */
  var AN = { t: 99, video: false, ph: 0.25 };

  /* ---------- utilidades ---------- */
  function cl(v, a, b){ return v < a ? a : v > b ? b : v; }
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  var GR = 1; /* letra maior no tema alto contraste (só nos textos pequenos) */
  function fnt(c, tam, peso, fam){ if(GR > 1 && tam < 34) tam = Math.min(34, tam * GR); c.font = (peso || 700) + " " + Math.round(tam) + "px " + (fam || "sans-serif"); }
  function esp(c, v){ if("letterSpacing" in c) c.letterSpacing = (v || 0) + "px"; }
  function tx(c, s, x, y, tam, cor, peso, al, fam, e){ fnt(c, tam, peso, fam); if(e) esp(c, e); c.fillStyle = cor || "#fff"; c.textAlign = al || "left"; c.fillText(s, x, y); c.textAlign = "left"; if(e) esp(c, 0); }
  function larg(c, s, tam, peso, e, fam){ fnt(c, tam, peso, fam); if(e) esp(c, e); var w = c.measureText(s).width; if(e) esp(c, 0); return w; }
  function ajusta(c, s, max, tam, peso){ while(tam > 18 && larg(c, s, tam, peso) > max) tam -= 2; return tam; }
  function quebra(c, s, max){ var p = String(s || "").split(/\s+/), l = [], a = ""; p.forEach(function(w){ var t = a ? a + " " + w : w; if(c.measureText(t).width > max && a){ l.push(a); a = w; } else a = t; }); if(a) l.push(a); return l; }
  /* parágrafo; devolve a linha de base da última linha */
  function par(c, s, x, y, max, tam, cor, peso, lh, maxL, al, fam){ fnt(c, tam, peso, fam); var l = quebra(c, s, max).slice(0, maxL || 9); l.forEach(function(t, i){ tx(c, t, x, y + i * lh, tam, cor, peso, al, fam); }); return y + Math.max(0, l.length - 1) * lh; }
  function rot(c, s, x, y, cor, al, tam){ tx(c, String(s).toUpperCase(), x, y, tam || 22, cor, 800, al, null, 3); }
  function img(src){ return new Promise(function(res){ if(!src){ res(null); return; } var i = new Image(); i.onload = function(){ res(i); }; i.onerror = function(){ res(null); }; i.src = src; }); }
  function svg(s, w){ return img("data:image/svg+xml;charset=utf-8," + encodeURIComponent(s.replace("<svg ", "<svg width='" + w + "' height='" + w + "' "))); }
  function capa(c, im, x, y, w, h){ var k = Math.max(w / im.width, h / im.height), a = im.width * k, b = im.height * k; c.drawImage(im, x + (w - a) / 2, y + (h - b) / 2, a, b); }
  function hm(ms){ var d = new Date(ms); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function hh(ms){ var d = new Date(ms); return d.getHours() + "h" + (d.getMinutes() ? String(d.getMinutes()).padStart(2, "0") : ""); }
  function dia0(off){ var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (off || 0)); return d.getTime(); }
  function nomeDia(off){ if(!off) return "hoje"; if(off === 1) return "amanhã"; return DIAS[new Date(dia0(off)).getDay()]; }
  function dataTxt(ms){ var d = new Date(ms), m = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]; return DIAS[d.getDay()] + ", " + d.getDate() + " de " + m[d.getMonth()]; }
  function cap(s){ s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
  function corNota(s){ return s >= 75 ? "#3fd28a" : s >= 55 ? "#5fd6c2" : s >= 35 ? "#f2c45a" : "#ff6b6b"; }
  function txtNota(s){ return s >= 75 ? "Ótima" : s >= 55 ? "Boa" : s >= 35 ? "Regular" : "Fraca"; }
  function n(v){ return v !== null && v !== undefined && isFinite(v); }
  function semente(k){ var x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function mixc(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgba(c, a){ return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + (a === undefined ? 1 : a) + ")"; }
  function hexRgb(h){ h = String(h).replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function lua(c, x, y, r, f){
    c.save(); c.translate(x, y);
    c.fillStyle = "#1d3138"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
    if((f > 0.5) !== true) c.scale(-1, 1); /* hemisfério sul: crescente iluminada à esquerda */
    var co = Math.cos(2 * Math.PI * f), rx = Math.abs(co) * r;
    c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); c.ellipse(0, 0, Math.max(0.01, rx), r, 0, Math.PI / 2, -Math.PI / 2, co > 0); c.fill();
    c.restore(); c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  }
  function fase(ms){ try{ return LuaMapa.fase(ms); }catch(e){ var f = ((ms - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1; return f < 0 ? f + 1 : f; } }

  /* ---------- dados ---------- */
  /* ---------- dados ---------- */
  function st(){ try{ return CFPrev._t.state; }catch(e){ return null; } }
  function resumoDia(off){
    var s = st(), a = dia0(off), b = a + 86400000, o = { vMax: null, rMax: null, dir: null, oMax: null, chuva: 0, tMax: null, tMin: null, agua: null, nota: null, notaH: null, mares: [], jan: null };
    if(!s || !s.weather) return o;
    var w = s.weather.hourly, m = s.marine && s.marine.hourly;
    w.time.forEach(function(t, i){
      var ms = new Date(t).getTime(), h = new Date(ms).getHours(); if(ms < a || ms >= b) return;
      if(h >= 5 && h <= 19){
        var v = w.wind_speed_10m[i]; if(n(v) && (o.vMax === null || v > o.vMax)){ o.vMax = v; o.dir = w.wind_direction_10m[i]; }
        var r = w.wind_gusts_10m && w.wind_gusts_10m[i]; if(n(r) && (o.rMax === null || r > o.rMax)) o.rMax = r;
      }
      var p = w.precipitation && w.precipitation[i]; if(n(p)) o.chuva += p;
      var te = w.temperature_2m[i]; if(n(te)){ o.tMax = o.tMax === null ? te : Math.max(o.tMax, te); o.tMin = o.tMin === null ? te : Math.min(o.tMin, te); }
      if(h >= 4 && h <= 20){ try{ var cd = CFPrev.conditions(ms); if(n(cd.nota) && (o.nota === null || cd.nota > o.nota)){ o.nota = cd.nota; o.notaH = ms; } }catch(e){} }
    });
    if(m) m.time.forEach(function(t, i){ var ms = new Date(t).getTime(), h = new Date(ms).getHours(); if(ms < a || ms >= b || h < 5 || h > 19) return; var hs = m.wave_height[i]; if(n(hs) && (o.oMax === null || hs > o.oMax)) o.oMax = hs; var sst = m.sea_surface_temperature && m.sea_surface_temperature[i]; if(n(sst)) o.agua = sst; });
    try{ o.mares = CFPrev.mares().filter(function(x){ return x.t >= a && x.t < b; }); }catch(e){}
    try{ o.jan = CFPrev.janelas().filter(function(j){ return j.tipo === "pesca" && j.ini >= a && j.ini < b; }).sort(function(x, y){ return y.nota - x.nota; })[0] || null; }catch(e){}
    return o;
  }
  /* cena 2 dos stories longos: o dia hora a hora, com maré, sol, lua e a melhor janela */
  function cenaDia(o, off){
    var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 6, r = resumoDia(off), hs = [5, 7, 9, 11, 13, 15, 17, 19, 21], a = dia0(off);
    var cols = [["hora", 150], ["nota", 300], ["vento", 500], ["onda", 660], ["chuva", 800], ["maré", W - 100]], rh = Math.min(80, (L.fim - y - (o.feed ? 300 : 400)) / (hs.length + 0.6));
    entra(c, 0.8, function(){ vidro(o, 80, y, W - 160, rh * (hs.length + 0.6) + 20, 32); cols.forEach(function(k, i){ rot(c, k[0], k[1], y + 44, P.f3, i ? "right" : "left", 18); }); });
    hs.forEach(function(h, i){
      var ms = a + h * 36e5, cd = {}; try{ cd = CFPrev.conditions(ms) || {}; }catch(e){} var yy = y + 20 + rh * (i + 0.6) + rh * 0.62;
      entra(c, 1 + i * 0.12, function(){
        if(i % 2){ c.fillStyle = P.claro ? "rgba(12,29,36,.035)" : "rgba(255,255,255,.035)"; c.fillRect(84, yy - rh * 0.68, W - 168, rh); }
        tx(c, h + "h", 150, yy, 32, P.fg, 800);
        if(n(cd.nota)){ c.fillStyle = corNota(cd.nota); c.beginPath(); c.arc(232, yy - 10, 10, 0, TAU); c.fill(); tx(c, String(Math.round(cd.nota)), 300, yy, 34, P.fg, 800, "right"); } else tx(c, "--", 300, yy, 30, P.f3, 700, "right");
        var gd = String(cd.ventoDir || "").match(/(\d+)\s*°/); tx(c, n(cd.vento) ? Math.round(cd.vento) + (gd ? " " + rosa(+gd[1]) : "") : "--", 500, yy, 27, P.f2, 700, "right");
        tx(c, n(cd.onda) ? fmtNum(cd.onda, 1) + " m" : "--", 660, yy, 27, P.f2, 700, "right");
        tx(c, n(cd.chuva) ? Math.round(cd.chuva) + "%" : "--", 800, yy, 27, P.f2, 700, "right");
        tx(c, cd.mare ? String(cd.mare).split(/[ (]/)[0].toLowerCase() : "--", W - 100, yy, 25, P.f2, 700, "right");
      });
    });
    var yb = y + rh * (hs.length + 0.6) + 44, bw = (W - 160 - 20) / 2, nasc = null, por = null;
    try{ var dl = st().weather.daily, ix = dl.time.indexOf(new Date(a - new Date(a).getTimezoneOffset() * 6e4).toISOString().slice(0, 10)); if(ix >= 0){ nasc = dl.sunrise && dl.sunrise[ix]; por = dl.sunset && dl.sunset[ix]; } }catch(e){}
    var alt = r.mares.filter(function(x){ return x.tipo === "alta"; }).map(function(x){ return hh(x.t); }).join(" · "), bx = r.mares.filter(function(x){ return x.tipo !== "alta"; }).map(function(x){ return hh(x.t); }).join(" · "), lua2 = ""; try{ lua2 = CFPrev.conditions(a + 12 * 36e5).lua || ""; }catch(e){}
    var cx = [["Maré cheia", alt || "--"], ["Maré seca", bx || "--"], ["Sol", nasc && por ? hh(new Date(nasc).getTime()) + " às " + hh(new Date(por).getTime()) : "--"], ["Lua", lua2 || "--"]];
    cx.forEach(function(q, i){ var x = 80 + (i % 2) * (bw + 20), yy = yb + Math.floor(i / 2) * 120; entra(c, 2.4 + i * 0.15, function(){ vidro(o, x, yy, bw, 104, 26); rot(c, q[0], x + 26, yy + 38, P.f3, "left", 17); tx(c, q[1], x + 26, yy + 82, ajusta(c, q[1], bw - 52, 32, 800), P.fg, 800); }); });
    if(r.jan) entra(c, 3, function(){ var jy = yb + 244; gancho(o, "Melhor janela: " + hh(r.jan.ini) + " às " + hh(r.jan.fim) + (n(r.jan.nota) ? " · nota " + Math.round(r.jan.nota) : ""), jy, 3); });
    rodape(o, { aviso: "Nota da pesca de 0 a 100. Vento em km/h, onda em metros, chance de chuva.", cta: "Previsão completa no app Pesca CF" });
  }
  function cenaAgua(o, D){
    var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 6, l = D.l.slice().sort(function(a, b){ return b.nv - a.nv || b.risco - a.risco; }), cols = 2, rows = Math.ceil(l.length / cols), cw = (W - 160 - 20) / cols, rh = Math.min(76, (L.fim - y) / rows);
    l.forEach(function(a, i){ var x = 80 + Math.floor(i / rows) * (cw + 20), yy = y + (i % rows) * rh, Pr = PRAIAS_AGUA[a.i];
      entra(c, 1 + i * 0.03, function(){ c.fillStyle = P.claro ? "rgba(12,29,36,.04)" : "rgba(255,255,255,.05)"; rr(c, x, yy, cw, rh - 8, 18); c.fill(); c.fillStyle = NV[a.nv].c; c.beginPath(); c.arc(x + 28, yy + (rh - 8) / 2, 11, 0, TAU); c.fill();
        var nm = Pr.n.split(" e ")[0]; tx(c, nm, x + 52, yy + (rh - 8) / 2 + 9, ajusta(c, nm, cw - 190, 26, 800), P.fg, 800); tx(c, NV[a.nv].n, x + cw - 20, yy + (rh - 8) / 2 + 9, 22, NV[a.nv].c, 900, "right"); }); });
    rodape(o, { aviso: "Estimativa pela chuva na serra, ondas, maré e barcos perto dos píeres.", cta: "Mapa da água no app Pesca CF" });
  }
  function rosa(g){ return n(g) ? ["N", "NE", "L", "SE", "S", "SO", "O", "NO"][Math.round(((g % 360) + 360) % 360 / 45) % 8] : ""; }
  function frase(s, off){
    var q = off === 1 ? "amanhã" : off ? nomeDia(off) : "hoje";
    if(!n(s)) return "Como está o mar " + q + " em Ubatuba";
    if(s >= 75) return "O mar tá ótimo pra pescar " + q + "!";
    if(s >= 55) return "Dá pra pescar " + q + ": mar bom";
    if(s >= 35) return "Mar meio chato " + q + ": escolha bem o lugar";
    return (off ? q.charAt(0).toUpperCase() + q.slice(1) + " é" : "Hoje é") + " dia de ficar em casa";
  }
  function agua(){ return CF.agua; }
  function carregarAgua(){
    var mv = Promise.resolve(); try{ if(CF.marVivo && !CF.marVivo._D.dados) mv = CF.marVivo.carregar(false).catch(function(){}); }catch(e){}
    try{ return Promise.all([agua().carregar(false), mv]).then(function(){ return true; }, function(){ return !!agua()._A.dados; }); }catch(e){ return Promise.resolve(false); }
  }
  function avaliar(t){ try{ return agua().avaliarTodas(t) || []; }catch(e){ return []; } }
  function regsMes(ref){ var d = new Date(ref || Date.now()), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); return listRegs().filter(function(r){ return String(r.data || "").indexOf(k) === 0; }); }
  function mesNome(ref){ var d = new Date(ref || Date.now()); return ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][d.getMonth()]; }
  function regiao(la, lo){
    var bp = null, bd = 1e9; try{ PRAIAS_AGUA.forEach(function(P){ var d = Math.pow(P.la - la, 2) + Math.pow(P.lo - lo, 2); if(d < bd){ bd = d; bp = P; } }); }catch(e){}
    return bp ? bp.reg + " de Ubatuba" : "Ubatuba";
  }
  /* nome do lugar da previsão: um ponto tocado no mapa vira a região (nunca "Ponto no mapa") */
  function nomeLugar(vazio){
    var pl = null; try{ pl = CFPrev.place(); }catch(e){}
    if(!pl) return vazio === undefined ? "Ubatuba" : vazio;
    var nm = String(pl.nome || "").trim();
    if(!nm || /ponto no mapa|ponto escolhido|local escolhido|minha localiza|onde estou|^gps|^\s*-?\d+[.,]\d+/i.test(nm)) return n(pl.lat) && n(pl.lon) ? regiao(pl.lat, pl.lon) : (vazio === undefined ? "Ubatuba" : vazio);
    return nm;
  }
  function capturas(){
    var out = []; listRegs().forEach(function(r){ (r.capturas || []).forEach(function(c, i){ out.push({ r: r, c: c, i: i }); }); });
    return out;
  }
  function primeiras(){ var p = {}; listRegs().slice().reverse().forEach(function(r){ (r.capturas || []).forEach(function(c){ var id = pidDe(c); if(id && !p[id]) p[id] = r.ts || 0; }); }); return p; }
  var VUSADA = {};
  function fotoPeixe(pid, v){ var fv = v ? (((window.CFPeixesFotosVar || {})[pid] || [])[v - 1] || {}).src : null; VUSADA[pid] = fv ? v : 0; var f = fv || (window.CFPeixesFotos && CFPeixesFotos[pid]); return f ? img(f) : desenhoPeixe(pid, 560); }
  function creditoPeixes(ids){
    var l = [], fo = {}; (ids || []).forEach(function(id){ var cr = CFPeixes.credito ? CFPeixes.credito(id, VUSADA[id] || 0) : null; if(cr && cr.autor && window.CFPeixesFotos && CFPeixesFotos[id]){ fo[cr.fonte || "Wikimedia Commons"] = 1; l.push((CFPeixes.porId[id] ? CFPeixes.porId[id].nome + ": " : "") + cr.autor.replace(/\s+/g, " ").slice(0, 40) + " (" + (cr.licenca || "licença livre") + ")"); } });
    return l.length ? "Foto " + l.join(" · ") + ", " + Object.keys(fo).join(" e ") : "";
  }
  /* fundo do peixe recortado: sem branco, só um brilho suave e a sombra no chão */
  function palcoPx(c, x, y, w, h, r, cor, claro){
    c.save(); if(r) { rr(c, x, y, w, h, r); c.clip(); }
    c.fillStyle = claro ? "rgba(12,29,36,.05)" : "rgba(255,255,255,.05)"; c.fillRect(x, y, w, h);
    var cc = hexRgb(cor && cor.charAt(0) === "#" ? cor : "#43c5b0"), g = c.createRadialGradient(x + w / 2, y + h * 0.48, 2, x + w / 2, y + h * 0.48, Math.max(w, h) * 0.62);
    g.addColorStop(0, rgba(cc, claro ? 0.22 : 0.3)); g.addColorStop(1, rgba(cc, 0)); c.fillStyle = g; c.fillRect(x, y, w, h);
    var gs = c.createRadialGradient(x + w / 2, y + h * 0.86, 2, x + w / 2, y + h * 0.86, w * 0.36); gs.addColorStop(0, "rgba(0,0,0," + (claro ? 0.12 : 0.3) + ")"); gs.addColorStop(1, "rgba(0,0,0,0)");
    c.save(); c.translate(x + w / 2, y + h * 0.86); c.scale(1, 0.18); c.translate(-(x + w / 2), -(y + h * 0.86)); c.fillStyle = gs; c.fillRect(x, y + h * 0.86 - w * 0.36, w, w * 0.72); c.restore();
    c.restore();
  }
  function sombraPx(c, s){ c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = s; c.shadowOffsetY = s * 0.4; }
  /* peixe recortado em cima de um palco com brilho e sombra */
  function palco(c, im, cx, cy, w, cor){
    if(!im) return;
    var g = c.createRadialGradient(cx, cy, 10, cx, cy, w * 0.62); g.addColorStop(0, cor || "rgba(242,196,90,.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, w * 0.62, 0, 7); c.fill();
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(cx, cy + w * 0.27, w * 0.36, w * 0.045, 0, 0, 7); c.fill();
    var h = w * im.height / im.width; c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 30; c.shadowOffsetY = 14; c.drawImage(im, cx - w / 2, cy - h / 2, w, h); c.restore();
  }
  var RAR = ["", "Comum", "Menos comum", "Raro"], RARC = ["", "#8fd9cb", "#7fb6ff", "#f2c45a"];
  function desenhoPeixe(pid, w){ try{ var s = CFPeixes.desenhoSvg ? CFPeixes.desenhoSvg(pid) : ""; return s ? svg(s, w) : Promise.resolve(null); }catch(e){ return Promise.resolve(null); } }
  function alertas(){
    var l = []; try{ l = CF.pescaMais.itens().filter(function(x){ return x.g === "seg" && x.n >= 2; }); }catch(e){}
    if(!l.length) try{ l = CF.pescaMais.itens().filter(function(x){ return x.g === "seg" && x.n >= 1; }); }catch(e){}
    try{ var r = agua().raio(Date.now()); if(r) l.unshift({ n: r.n, tit: r.n === 2 ? "Risco de raio" : "Pode ter trovoada", txt: r.txt }); }catch(e){}
    return l.slice(0, 3);
  }
  function tainha(){ try{ return CF.maisPrev.itens().filter(function(x){ return /corrida da tainha/i.test(x.tit); })[0] || null; }catch(e){ return null; } }

  /* ---------- movimento: uma curva só (sai rápido e freia no fim) ---------- */
  function ease(p){ p = cl(p, 0, 1); return 1 - Math.pow(1 - p, 3); }
  function sai(){ return AN.video ? 1 - ease((AN.t - (DUR - 0.5)) / 0.45) : 1; }
  function pk(k, d){ return ease((AN.t - 0.15 - k * 0.1) / (d || 0.35)); }
  /* cada elemento sobe 22 px e aparece, um depois do outro */
  function entra(c, k, fn){ var p = pk(k), a = p * sai(); if(a <= 0.002) return; c.save(); c.globalAlpha *= a; c.translate(0, 22 * (1 - p)); fn(); c.restore(); }
  function conta(v, k){ return v * ease((AN.t - 0.3 - k * 0.1) / 0.8); }
  function traco(k){ return ease((AN.t - 0.35 - k * 0.1) / 0.9); }
  /* o único destaque que segue mexendo depois da entrada (5 pulsos por volta, sem emenda) */
  function pulso(){ return AN.t > 50 ? 0 : 0.5 - 0.5 * Math.cos(TAU * AN.ph * 5); }

  /* ---------- cores: um destaque por post, conforme o estado ---------- */
  var COR = { bom: "#3fd28a", atencao: "#f2b84b", perigo: "#ff6b6b", ouro: "#f2c45a", info: "#43C5B0", radio: "#4fb3ff" };
  function paleta(tema, est){
    if(tema === "contraste") return { tema: tema, claro: false, contraste: true, a: "#ffd23f", ar: [255, 210, 63], at: "#ffd23f", fg: "#ffffff", f2: "#ffffff", f3: "rgba(255,255,255,.9)", vid: "rgba(255,255,255,.1)", lin: "rgba(255,255,255,.35)", tri: "rgba(255,255,255,.25)", pilF: "#ffd23f", pilT: "#000000", sobre: "#000000" };
    var a = COR[est] || COR.info, ar = hexRgb(a), claro = tema === "claro", cor = tema === "cor";
    return { tema: tema, claro: claro, a: a, ar: ar,
      at: claro ? rgba(mixc(ar, [10, 30, 38], 0.45)) : cor ? "#fff" : a,
      fg: claro ? "#0c1d24" : "#ffffff", f2: claro ? "rgba(12,29,36,.68)" : "rgba(255,255,255,.76)", f3: claro ? "rgba(12,29,36,.46)" : "rgba(255,255,255,.5)",
      vid: claro ? "rgba(255,255,255,.74)" : cor ? "rgba(4,18,24,.34)" : "rgba(255,255,255,.06)",
      lin: claro ? "rgba(12,29,36,.07)" : "rgba(255,255,255,.17)", tri: claro ? "rgba(12,29,36,.08)" : "rgba(255,255,255,.13)",
      pilF: claro ? rgba(ar, 0.16) : cor ? "rgba(255,255,255,.2)" : rgba(ar, 0.18), pilT: claro ? rgba(mixc(ar, [10, 30, 38], 0.45)) : cor ? "#fff" : a, sobre: "#06161c" };
  }
  /* margens e alturas: nada importante nos 250 px de cima e de baixo do story */
  function layout(feed, wa){ if(wa) return { hdr: 340, top: 500, fim: 1360, cta: 1460, rod: 1540, cred: 1588 }; return feed ? { hdr: 92, top: 236, fim: 1130, cta: 1212, rod: 1274, cred: 1314 } : { hdr: 300, top: 450, fim: 1470, cta: 1572, rod: 1648, cred: 1696 }; }

  /* ---------- fundo calmo ---------- */
  function fundo(o){
    var c = o.c, P = o.P, H = o.H, ph = AN.ph, a = P.ar, g = c.createLinearGradient(0, 0, 0, H);
    if(o.cena){ o.cena(c, ph); return; }
    if(P.contraste){ c.fillStyle = "#000"; c.fillRect(0, 0, W, H); return; }
    if(P.claro){ g.addColorStop(0, "#f7f4ee"); g.addColorStop(1, rgba(mixc([232, 240, 238], a, 0.16))); }
    else if(P.tema === "cor"){ g.addColorStop(0, rgba(mixc(a, [10, 44, 54], 0.3))); g.addColorStop(0.6, rgba(mixc(a, [6, 26, 34], 0.7))); g.addColorStop(1, rgba(mixc(a, [3, 14, 18], 0.88))); }
    else { g.addColorStop(0, rgba(mixc([11, 42, 51], a, 0.14))); g.addColorStop(0.55, "#071c24"); g.addColorStop(1, "#030d11"); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    [[0.2 + 0.05 * Math.sin(TAU * ph), 0.18 + 0.025 * Math.cos(TAU * ph), 620, a], [0.86 + 0.04 * Math.cos(TAU * ph + 1), 0.64 + 0.03 * Math.sin(TAU * ph), 700, mixc(a, [255, 255, 255], 0.25)]].forEach(function(b){
      var x = b[0] * W, y = b[1] * H, r = b[2], gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(b[3], P.claro ? 0.14 : P.tema === "cor" ? 0.24 : 0.17)); gr.addColorStop(1, rgba(b[3], 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
    });
    c.lineWidth = 2; c.strokeStyle = P.claro ? "rgba(12,29,36,.05)" : "rgba(255,255,255,.05)";
    for(var k = 0; k < 3; k++){ c.beginPath(); for(var x = 0; x <= W; x += 20){ var y = H - 340 + k * 48 + Math.sin(x / 150 + TAU * ph * (k % 2 ? 1 : -1) + k) * 12; if(x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  }
  /* cartão de vidro: desfoca o que está atrás */
  function vidro(o, x, y, w, h, r){
    var c = o.c, P = o.P; r = r || 40;
    c.save();
    if(P.claro){ c.shadowColor = "rgba(12,29,36,.10)"; c.shadowBlur = 50; c.shadowOffsetY = 16; c.fillStyle = P.vid; rr(c, x, y, w, h, r); c.fill(); }
    else {
      if(!o.bl){ var s = document.createElement("canvas"); s.width = Math.max(8, Math.round(o.cv.width / 18)); s.height = Math.max(8, Math.round(o.cv.height / 18)); s.getContext("2d").drawImage(o.cv, 0, 0, s.width, s.height); o.bl = s; }
      if(o.medir){ c.fillStyle = "#fff"; rr(c, x, y, w, h, r); c.fill(); c.restore(); return; }
      rr(c, x, y, w, h, r); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(o.bl, 0, 0, o.cv.width, o.cv.height);
      c.setTransform(o.k, 0, 0, o.k, 0, o.k * (o.dy || 0)); c.fillStyle = P.vid; c.fillRect(x, y - 40, w, h + 80);
      var gl = c.createLinearGradient(0, y, 0, y + h); gl.addColorStop(0, "rgba(255,255,255,.08)"); gl.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gl; c.fillRect(x, y - 40, w, h + 80);
    }
    c.restore();
    c.strokeStyle = P.lin; c.lineWidth = 2; rr(c, x + 1, y + 1, w - 2, h - 2, r); c.stroke();
  }

  /* ---------- moldura comum ---------- */
  var LOGO = null;
  function cabecalho(o){
    var c = o.c, P = o.P, y = o.L.hdr;
    entra(c, 0, function(){
      if(LOGO){ c.save(); c.beginPath(); c.arc(114, y, 34, 0, TAU); c.clip(); c.drawImage(LOGO, 80, y - 34, 68, 68); c.restore(); }
      tx(c, "Pesca CF", 164, y - 3, 30, P.fg, 800); tx(c, "Ubatuba · app grátis", 164, y + 29, 22, P.f2, 600);
      if(o.vivo){
        var w = larg(c, o.vivo, 22, 800) + 76, x = W - 80 - w;
        c.fillStyle = P.claro ? "rgba(12,29,36,.06)" : "rgba(0,0,0,.22)"; rr(c, x, y - 26, w, 52, 26); c.fill();
        c.fillStyle = "rgba(63,210,138,.3)"; c.beginPath(); c.arc(x + 29, y, 14, 0, TAU); c.fill(); c.fillStyle = "#3fd28a"; c.beginPath(); c.arc(x + 29, y, 8, 0, TAU); c.fill();
        tx(c, o.vivo, x + 52, y + 8, 22, P.fg, 800);
      }
    });
  }
  function titulo(o, y, max){
    var c = o.c, P = o.P, s = o.frase, tam = 80; if(!s) return y; max = max || W - 160;
    fnt(c, tam, 800); var l = quebra(c, s, max); if(l.length > 2){ tam = 64; fnt(c, tam, 800); l = quebra(c, s, max).slice(0, 3); }
    var lh = Math.round(tam * 1.08);
    entra(c, 0, function(){ c.save(); if(o.sombra){ c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 24; } l.forEach(function(t, i){ tx(c, t, 80, y + i * lh, tam, P.fg, 800); }); c.restore(); });
    return y + (l.length - 1) * lh + 34;
  }
  function linha(o, s, y, k){ var c = o.c, P = o.P; if(!s) return y; entra(c, k || 0.5, function(){ c.save(); if(o.sombra){ c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 16; } tx(c, s, 80, y + 26, 30, P.f2, 700); c.restore(); }); return y + 56; }
  /* pílula de gancho (comparação, novidade) */
  function gancho(o, s, y, k, centro){
    if(!s) return y; var c = o.c, P = o.P, w = larg(c, s, 27, 800) + 52, x = centro ? (W - w) / 2 : 80;
    entra(c, k || 1, function(){ c.fillStyle = P.pilF; rr(c, x, y, w, 58, 29); c.fill(); tx(c, s, x + 26, y + 39, 27, P.pilT, 800); });
    return y + 58 + 34;
  }
  function selo(o, s, x, y, k, fundo, cor){ var c = o.c, w = larg(c, s, 24, 900, 2) + 44; entra(c, k, function(){ c.fillStyle = fundo || o.P.a; rr(c, x, y, w, 50, 25); c.fill(); tx(c, s, x + 22, y + 34, 24, cor || o.P.sobre, 900, "left", null, 2); }); return w; }
  function rodape(o, f){
    f = f || {}; var c = o.c, P = o.P, L = o.L; if(o.medir) return;
    c.save(); if(o.dy) c.translate(0, -o.dy);
    entra(c, 9, function(){
      if(f.cta && !o.op.adesivo) tx(c, f.cta, W / 2, L.cta, 28, P.f2, 700, "center");
      if(f.aviso){ fnt(c, 20, 600); var l = quebra(c, f.aviso, W - 240).slice(0, 2); l.forEach(function(t, i){ tx(c, t, W / 2, L.cta - 64 - (l.length - 1 - i) * 26, 20, P.f3, 600, "center"); }); }
      var t = "Pesca CF  ·  @firminocasal", tw = larg(c, t, 25, 800), x = (W - tw - 54) / 2;
      if(LOGO){ c.save(); c.beginPath(); c.arc(x + 21, L.rod - 13, 21, 0, TAU); c.clip(); c.drawImage(LOGO, x, L.rod - 34, 42, 42); c.restore(); }
      tx(c, t, x + 54, L.rod - 4, 25, P.f2, 800);
      if(f.cred) par(c, f.cred, W / 2, L.cred, W - 200, 17, P.f3, 600, 21, 2, "center");
    });
    c.restore();
  }
  /* figurinha opcional no lugar da chamada final */
  function adesivo(o){
    var s = o.op.adesivo; if(!s) return;
    var c = o.c, q = AN.t > 50 ? 1 : cl((AN.t - 1.3) / 0.4, 0, 1), p = ease(q); if(p <= 0) return;
    var e = 0.6 + 0.4 * p + 0.1 * Math.sin(Math.PI * q), w = larg(c, s, 46, 900) + 80;
    c.save(); c.globalAlpha *= p * sai(); c.translate(W / 2, o.L.cta - 16); c.rotate(-0.06); c.scale(e, e);
    c.shadowColor = "rgba(0,0,0,.3)"; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = "#fff"; rr(c, -w / 2 - 8, -48, w + 16, 96, 48); c.fill();
    c.shadowColor = "transparent"; c.fillStyle = o.P.a; rr(c, -w / 2, -40, w, 80, 40); c.fill(); tx(c, s, 0, 16, 46, "#06161c", 900, "center");
    c.restore();
  }
  /* brilho que passa uma vez por volta */
  function brilho(c, x, y, w, h, r){
    if(AN.t > 50) return; var p = (AN.t - 2.4) / 0.9; if(p < 0 || p > 1) return;
    c.save(); rr(c, x, y, w, h, r); c.clip(); var bx = x - w * 0.6 + (w * 2.2) * ease(p), g = c.createLinearGradient(bx - 120, 0, bx + 120, 0);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.translate(bx, y + h / 2); c.rotate(0.35); c.translate(-bx, -(y + h / 2)); c.fillRect(bx - 120, y - h, 240, h * 3); c.restore();
  }
  /* confete dourado: cai uma vez, por um segundo e pouco */
  function confete(o){
    if(AN.t > 50) return; var c = o.c, cores = ["#f2c45a", "#fff1c2", "#e0a84a", "#ffffff", "#43C5B0"];
    for(var i = 0; i < 48; i++){
      var tt = AN.t - 0.5 - semente(i + 100) * 0.5; if(tt < 0 || tt > 2.4) continue;
      var y = -40 + tt * (620 + semente(i + 200) * 520), x = semente(i) * W + Math.sin(tt * 3 + i) * 40, a = 1 - cl((tt - 1.7) / 0.7, 0, 1);
      c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(tt * 6 * (semente(i + 300) - 0.5) * 2); c.fillStyle = cores[i % cores.length]; c.fillRect(-7, -12, 14, 24); c.restore();
    }
  }
  /* medidor da nota em arco */
  function medidor(o, cx, cy, r, v, k, rotulo){
    var c = o.c, P = o.P, a0 = Math.PI * 0.75, sw = Math.PI * 1.5, p = traco(k), vv = n(v) ? v : 0, lw = Math.round(r * 0.13);
    c.lineCap = "round"; c.lineWidth = lw; c.strokeStyle = P.tri; c.beginPath(); c.arc(cx, cy, r, a0, a0 + sw); c.stroke();
    if(n(v)){
      var cn = hexRgb(corNota(vv)), g = c.createLinearGradient(cx - r, 0, cx + r, 0); g.addColorStop(0, rgba(cn, 0.5)); g.addColorStop(1, rgba(cn, 1));
      var ae = a0 + sw * Math.max(0.01, vv / 100 * p); c.strokeStyle = g; c.beginPath(); c.arc(cx, cy, r, a0, ae); c.stroke();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(cx + Math.cos(ae) * r, cy + Math.sin(ae) * r, lw * 0.36, 0, TAU); c.fill();
    }
    c.lineCap = "butt";
    tx(c, n(v) ? String(Math.round(conta(vv, k))) : "--", cx, cy + r * 0.26, r * 0.8, P.fg, 200, "center");
    rot(c, rotulo || "nota da pesca", cx, cy + r * 0.6, P.f2, "center", Math.max(16, Math.round(r * 0.1)));
    if(n(v)) tx(c, txtNota(vv), cx, cy + r * 0.92, Math.round(r * 0.16), corNota(vv), 800, "center");
  }
  /* ícones de traço fino, todos do mesmo jeito */
  function ico(c, t, x, y, s, cor, ang){
    var h = s / 2; c.save(); c.translate(x, y); c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = Math.max(2, s * 0.085); c.lineCap = "round"; c.lineJoin = "round";
    if(t === "temp"){ c.beginPath(); c.moveTo(-h * 0.2, h * 0.2); c.lineTo(-h * 0.2, -h * 0.7); c.arc(0, -h * 0.7, h * 0.2, Math.PI, 0); c.lineTo(h * 0.2, h * 0.2); c.stroke(); c.beginPath(); c.arc(0, h * 0.5, h * 0.36, 0, TAU); c.stroke(); }
    else if(t === "vento"){ c.rotate(((ang || 0) + 180) * Math.PI / 180); c.beginPath(); c.moveTo(0, h * 0.8); c.lineTo(0, -h * 0.8); c.moveTo(-h * 0.42, -h * 0.36); c.lineTo(0, -h * 0.8); c.lineTo(h * 0.42, -h * 0.36); c.stroke(); }
    else if(t === "onda" || t === "mare"){ for(var i = 0; i < 2; i++){ c.beginPath(); for(var k = -h * 0.85; k <= h * 0.85; k += 2){ var yy = (t === "mare" ? h * 0.35 : -h * 0.15) + i * h * 0.45 + Math.sin(k / h * 3.6) * h * 0.14; if(k === -h * 0.85) c.moveTo(k, yy); else c.lineTo(k, yy); } c.stroke(); if(t === "mare") break; }
      if(t === "mare"){ c.beginPath(); c.moveTo(0, h * 0.05); c.lineTo(0, -h * 0.8); c.moveTo(-h * 0.3, -h * 0.5); c.lineTo(0, -h * 0.8); c.lineTo(h * 0.3, -h * 0.5); c.stroke(); } }
    else if(t === "gota"){ c.beginPath(); c.moveTo(0, -h * 0.85); c.bezierCurveTo(h * 0.75, -h * 0.05, h * 0.6, h * 0.8, 0, h * 0.8); c.bezierCurveTo(-h * 0.6, h * 0.8, -h * 0.75, -h * 0.05, 0, -h * 0.85); c.stroke(); }
    else if(t === "lua"){ c.beginPath(); c.arc(0, 0, h * 0.75, Math.PI * 0.3, Math.PI * 1.7); c.arc(h * 0.3, -h * 0.05, h * 0.55, Math.PI * 1.5, Math.PI * 0.55, true); c.closePath(); c.stroke(); }
    else if(t === "pin"){ c.beginPath(); c.arc(0, -h * 0.25, h * 0.55, Math.PI * 0.8, Math.PI * 0.2); c.lineTo(0, h * 0.85); c.closePath(); c.stroke(); c.beginPath(); c.arc(0, -h * 0.25, h * 0.2, 0, TAU); c.stroke(); }
    else if(t === "relogio"){ c.beginPath(); c.arc(0, 0, h * 0.8, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(0, -h * 0.45); c.lineTo(0, 0); c.lineTo(h * 0.35, h * 0.2); c.stroke(); }
    else if(t === "peixe"){ c.beginPath(); c.moveTo(h * 0.85, 0); c.quadraticCurveTo(h * 0.2, -h * 0.6, -h * 0.45, 0); c.quadraticCurveTo(h * 0.2, h * 0.6, h * 0.85, 0); c.moveTo(-h * 0.45, 0); c.lineTo(-h * 0.85, -h * 0.4); c.lineTo(-h * 0.85, h * 0.4); c.closePath(); c.stroke(); }
    else if(t === "cal"){ rr(c, -h * 0.78, -h * 0.6, h * 1.56, h * 1.4, h * 0.2); c.stroke(); c.beginPath(); c.moveTo(-h * 0.78, -h * 0.15); c.lineTo(h * 0.78, -h * 0.15); c.moveTo(-h * 0.35, -h * 0.85); c.lineTo(-h * 0.35, -h * 0.45); c.moveTo(h * 0.35, -h * 0.85); c.lineTo(h * 0.35, -h * 0.45); c.stroke(); }
    else if(t === "alerta"){ c.beginPath(); c.moveTo(0, -h * 0.85); c.lineTo(h * 0.9, h * 0.75); c.lineTo(-h * 0.9, h * 0.75); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(0, -h * 0.25); c.lineTo(0, h * 0.2); c.stroke(); c.beginPath(); c.arc(0, h * 0.48, c.lineWidth * 0.6, 0, TAU); c.fill(); }
    else if(t === "chuva"){ c.beginPath(); c.arc(-h * 0.25, -h * 0.2, h * 0.38, Math.PI * 0.6, Math.PI * 1.6); c.arc(h * 0.15, -h * 0.35, h * 0.45, Math.PI * 1.1, Math.PI * 0.05); c.arc(h * 0.5, -h * 0.05, h * 0.28, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); c.stroke(); c.beginPath(); [-0.35, 0.05, 0.45].forEach(function(dx){ c.moveTo(h * dx, h * 0.4); c.lineTo(h * (dx - 0.12), h * 0.8); }); c.stroke(); }
    c.restore();
  }
  /* item com ícone, valor e rótulo */
  function item(o, t, val, rotulo, x, y, w, k, ang){
    var c = o.c, P = o.P;
    entra(c, k, function(){ c.fillStyle = P.pilF; c.beginPath(); c.arc(x + 40, y + 40, 40, 0, TAU); c.fill(); ico(c, t, x + 40, y + 40, 44, P.contraste ? "#000" : P.at, ang); var tam = ajusta(c, val, w - 104, 42, 800); tx(c, val, x + 100, y + 40, tam, P.fg, 800); tx(c, rotulo, x + 100, y + 72, 22, P.f2, 600); });
  }
  /* número grande e fino, com unidade pequena */
  function numero(c, v, un, x, y, tam, cor, al, cor2){
    var w1 = larg(c, v, tam, 200), w2 = un ? larg(c, un, tam * 0.3, 700) + 12 : 0, x0 = al === "center" ? x - (w1 + w2) / 2 : al === "right" ? x - w1 - w2 : x;
    tx(c, v, x0, y, tam, cor, 200); if(un) tx(c, un, x0 + w1 + 12, y, tam * 0.3, cor2 || cor, 700);
  }

  /* ---------- mapa da costa, desenho limpo ---------- */
  var MASC = {}, CIMG = null, REG = { la0: -23.62, la1: -23.30, lo0: -45.32, lo1: -44.80 };
  function costa(){ if(CIMG || typeof COSTA_UBA === "undefined") return Promise.resolve(); return img(COSTA_UBA.png).then(function(im){ CIMG = im; }); }
  function mascara(cor){
    if(MASC[cor]) return MASC[cor]; if(!CIMG) return null;
    var C = COSTA_UBA, cv = document.createElement("canvas"); cv.width = C.w; cv.height = C.h; var c = cv.getContext("2d"); c.drawImage(CIMG, 0, 0);
    var d = c.getImageData(0, 0, C.w, C.h), p = d.data, rgb = hexRgb(cor);
    for(var k = 0; k < p.length; k += 4){ var v = p[k] / 255; p[k] = rgb[0]; p[k + 1] = rgb[1]; p[k + 2] = rgb[2]; p[k + 3] = Math.round((1 - v) * 255); }
    c.putImageData(d, 0, 0); MASC[cor] = cv; return cv;
  }
  function altMapa(w){ return Math.round(w * (REG.la1 - REG.la0) / ((REG.lo1 - REG.lo0) * Math.cos(23.45 * Math.PI / 180))); }
  function mapa(o, x, y, w, lista, op){
    op = op || {}; var c = o.c, P = o.P, hgt = altMapa(w), k = w / 1000, porId = {}, kk = op.k || 2;
    var Q = function(la, lo){ return [x + (lo - REG.lo0) / (REG.lo1 - REG.lo0) * w, y + (REG.la1 - la) / (REG.la1 - REG.la0) * hgt]; };
    lista.forEach(function(a){ porId[PRAIAS_AGUA[a.i].id] = a; });
    c.save(); rr(c, x, y, w, hgt, 28); c.clip();
    c.fillStyle = P.claro ? "#cde6e9" : "#0f4352"; c.fillRect(x, y, w, hgt);
    var m = mascara(P.claro ? "#ece7db" : "#0a1a20");
    if(m){ var C = COSTA_UBA, px = (C.lo1 - C.lo0) / C.w, py = (C.la1 - C.la0) / C.h; c.drawImage(m, (REG.lo0 - C.lo0) / px, (C.la1 - REG.la1) / py, (REG.lo1 - REG.lo0) / px, (REG.la1 - REG.la0) / py, x, y, w, hgt); }
    var pm = traco(kk);
    lista.forEach(function(a){
      if(a.nv < 1) return; var Pr = PRAIAS_AGUA[a.i], q = Q(Pr.la, Pr.lo), s = Q(Pr.sla, Pr.slo), dx = q[0] - s[0], dy = q[1] - s[1], dd = Math.hypot(dx, dy) || 1;
      var cx = q[0] + dx / dd * 16 * k, cy = q[1] + dy / dd * 16 * k, r = (26 + a.risco * 0.75) * k * pm, g = c.createRadialGradient(cx, cy, 1, cx, cy, Math.max(2, r));
      g.addColorStop(0, a.nv === 2 ? "rgba(170,105,50,.9)" : "rgba(205,160,80,.8)"); g.addColorStop(1, "rgba(170,105,50,0)"); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, Math.max(2, r), 0, TAU); c.fill();
    });
    try{ RIOS_UBA.r.forEach(function(r){ if(!(porId[r.p] && porId[r.p].nv >= 1)) return; r.l.forEach(function(l){ c.beginPath(); l.forEach(function(pt, i){ var q = Q(pt[0], pt[1]); if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = "rgba(255,159,67," + (0.9 * pm) + ")"; c.lineWidth = 4 * k; c.stroke(); }); }); }catch(e){}
    var nomes = [];
    lista.forEach(function(a, i){
      var Pr = PRAIAS_AGUA[a.i], q = Q(Pr.la, Pr.lo), p = ease((AN.t - 0.5 - kk * 0.1 - i * 0.04) / 0.3); if(p <= 0) return;
      if(a.nv >= 1 && AN.t < 50){ var pu = pulso(); c.fillStyle = rgba(hexRgb(NV[a.nv].c), 0.35 * (1 - pu)); c.beginPath(); c.arc(q[0], q[1], (12 + 18 * pu) * k * 1.4, 0, TAU); c.fill(); }
      c.fillStyle = P.claro ? "#fff" : "#04131a"; c.beginPath(); c.arc(q[0], q[1], 13 * k * 1.3 * p, 0, TAU); c.fill();
      c.fillStyle = NV[a.nv].c; c.beginPath(); c.arc(q[0], q[1], 9 * k * 1.3 * p, 0, TAU); c.fill();
      if(op.nomes !== false && (a.nv >= 1 || op.todos)) nomes.push([Pr.n.split(" e ")[0], q, p]);
    });
    nomes.slice(0, 6).forEach(function(z){ var tam = Math.round(24 * k * 1.2), tw = larg(c, z[0], tam, 800), lx = z[1][0] + 20 * k, ly = z[1][1] + 8 * k; if(lx + tw > x + w - 8) lx = z[1][0] - 20 * k - tw;
      c.save(); c.globalAlpha *= z[2]; c.lineWidth = 6 * k; c.strokeStyle = P.claro ? "rgba(255,255,255,.9)" : "rgba(4,19,26,.9)"; c.strokeText(z[0], lx, ly); c.fillStyle = P.fg; c.fillText(z[0], lx, ly); c.restore(); });
    c.restore();
    c.strokeStyle = P.lin; c.lineWidth = 2; rr(c, x, y, w, hgt, 28); c.stroke();
    if(op.rot){ var tw2 = larg(c, op.rot, 26, 900); c.fillStyle = P.claro ? "rgba(255,255,255,.9)" : "rgba(4,19,26,.82)"; rr(c, x + 16, y + 16, tw2 + 36, 48, 24); c.fill(); tx(c, op.rot, x + 34, y + 49, 26, P.fg, 900); }
    return y + hgt;
  }
  function legenda(o, y, x0){
    var c = o.c, P = o.P, x = x0 || 80;
    NV.forEach(function(v){ c.fillStyle = v.c; c.beginPath(); c.arc(x + 11, y - 8, 11, 0, TAU); c.fill(); tx(c, v.n, x + 30, y, 24, P.f2, 700); x += 30 + larg(c, v.n, 24, 700) + 30; });
    c.strokeStyle = "#ff9f43"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 36, y - 8); c.stroke(); c.lineCap = "butt"; tx(c, "rio com barro", x + 48, y, 24, P.f2, 700);
  }

  /* ---------- cena do clima (mesmas cores do fundo da tela inicial) ---------- */
  var KEYS = [
    { h: 0, sT: [5, 13, 24], sB: [10, 29, 44], wT: [10, 42, 58], wB: [5, 15, 24] },
    { h: 5, sT: [11, 26, 46], sB: [29, 47, 74], wT: [16, 53, 74], wB: [7, 19, 30] },
    { h: 6.5, sT: [42, 58, 92], sB: [201, 118, 90], wT: [27, 74, 92], wB: [8, 32, 44] },
    { h: 9, sT: [18, 74, 99], sB: [79, 163, 168], wT: [15, 90, 107], wB: [7, 48, 64] },
    { h: 12, sT: [14, 92, 122], sB: [87, 184, 178], wT: [13, 106, 122], wB: [8, 52, 74] },
    { h: 16, sT: [15, 84, 112], sB: [74, 166, 166], wT: [13, 94, 112], wB: [7, 47, 66] },
    { h: 18, sT: [43, 63, 107], sB: [217, 133, 90], wT: [22, 74, 94], wB: [7, 28, 42] },
    { h: 19.5, sT: [22, 34, 63], sB: [90, 63, 99], wT: [14, 51, 70], wB: [6, 21, 32] },
    { h: 21, sT: [5, 13, 24], sB: [10, 29, 44], wT: [10, 42, 58], wB: [5, 15, 24] },
    { h: 24, sT: [5, 13, 24], sB: [10, 29, 44], wT: [10, 42, 58], wB: [5, 15, 24] }
  ];
  function paletaHora(h){ h = ((h % 24) + 24) % 24; for(var i = 0; i < KEYS.length - 1; i++){ var a = KEYS[i], b = KEYS[i + 1]; if(h >= a.h && h <= b.h){ var t = (h - a.h) / (b.h - a.h); t = t * t * (3 - 2 * t); return { sT: mixc(a.sT, b.sT, t), sB: mixc(a.sB, b.sB, t), wT: mixc(a.wT, b.wT, t), wB: mixc(a.wB, b.wB, t) }; } } return KEYS[0]; }
  function nuvem(c, x, y, w, cor, sombra){
    var h = w * 0.36, g = c.createLinearGradient(0, y - h, 0, y + h * 0.5); g.addColorStop(0, cor); g.addColorStop(1, sombra);
    c.fillStyle = g; c.beginPath();
    c.arc(x - w * 0.28, y, h * 0.55, 0, TAU); c.arc(x - w * 0.05, y - h * 0.35, h * 0.75, 0, TAU); c.arc(x + w * 0.22, y - h * 0.12, h * 0.6, 0, TAU); c.arc(x + w * 0.38, y + h * 0.08, h * 0.42, 0, TAU);
    c.rect(x - w * 0.28, y, w * 0.66, h * 0.5); c.fill("nonzero");
  }
  /* desenha o céu e o mar; ph de 0 a 1 é a fase da animação (o vídeo repete sem emenda) */
  function cena(c, W0, H0, E, ph){
    var P = paletaHora(E.h), HY = Math.round(H0 * 0.53), nub = Math.max(0, Math.min(1, (E.cloud || 0) / 100)), chuva = E.chuva ? 1 : 0;
    var cinza = [92, 104, 112], fosco = nub * 0.55 + chuva * 0.25 + (E.trov ? 0.2 : 0);
    var dia = E.h >= E.sr - 0.3 && E.h <= E.ss + 0.3, noite = E.h < E.sr - 0.6 || E.h > E.ss + 0.9;
    var escuro = noite ? 0.55 : 1;
    var sT = mixc(P.sT, mixc(cinza, [30, 36, 44], noite ? 1 : 0.2), Math.min(0.85, fosco)), sB = mixc(P.sB, mixc(cinza, [40, 46, 54], noite ? 1 : 0), Math.min(0.8, fosco));
    var g = c.createLinearGradient(0, 0, 0, HY); g.addColorStop(0, rgba(sT)); g.addColorStop(1, rgba(sB)); c.fillStyle = g; c.fillRect(0, 0, W0, HY + 2);
    /* estrelas e lua */
    if(noite){
      var vis = 1 - Math.min(0.9, nub * 1.1);
      for(var i = 0; i < 110; i++){ var sx = semente(i) * W0, sy = semente(i + 500) * HY * 0.85, tw = 0.45 + 0.55 * Math.sin(TAU * (ph + semente(i + 900))); c.fillStyle = "rgba(255,255,255," + (vis * Math.max(0.1, tw) * 0.85).toFixed(3) + ")"; var r = 2 + semente(i + 77) * 3.4; c.beginPath(); c.arc(sx, sy, r / 2, 0, TAU); c.fill(); }
      var mx = W0 * 0.76, my = HY * 0.3, gl = c.createRadialGradient(mx, my, 20, mx, my, 260); gl.addColorStop(0, "rgba(200,220,255," + (0.35 * vis + 0.08) + ")"); gl.addColorStop(1, "rgba(200,220,255,0)");
      c.fillStyle = gl; c.beginPath(); c.arc(mx, my, 260, 0, TAU); c.fill();
      lua(c, mx, my, 62, E.fase);
    }
    /* sol */
    if(dia){
      var p = Math.max(0, Math.min(1, (E.h - E.sr) / Math.max(1, E.ss - E.sr))), sxs = W0 * (0.14 + 0.72 * p), sys = HY - (HY - 300) * Math.sin(Math.PI * p) - 10, baixo = 1 - Math.sin(Math.PI * p);
      var cs = [255, 232 - 80 * baixo, 170 - 90 * baixo], forca = Math.max(0.12, 1 - nub * 0.9 - chuva * 0.4), pul = 1 + 0.04 * Math.sin(TAU * ph * 2);
      var rg = c.createRadialGradient(sxs, sys, 10, sxs, sys, 520 * pul); rg.addColorStop(0, rgba(cs, 0.6 * forca)); rg.addColorStop(0.22, rgba(cs, 0.22 * forca)); rg.addColorStop(1, rgba(cs, 0));
      c.fillStyle = rg; c.fillRect(0, 0, W0, HY);
      c.fillStyle = rgba([255, 248 - 40 * baixo, 220 - 100 * baixo], Math.min(1, 0.4 + forca)); c.beginPath(); c.arc(sxs, sys, 64, 0, TAU); c.fill();
      E._sol = { x: sxs, f: forca, c: cs };
    }else E._sol = null;
    /* nuvens: quantidade pela cobertura do céu, andam devagar a favor do vento */
    var nN = Math.round(nub * 6), dirv = (E.wdir || 0) < 180 ? -1 : 1, desl = Math.min(50, 12 + (E.vento || 0) * 1.5);
    var cb = noite ? [70, 80, 96] : mixc([255, 255, 255], [150, 160, 168], Math.min(1, fosco)), cs2 = noite ? [30, 36, 48] : mixc([210, 222, 230], [90, 100, 108], Math.min(1, fosco));
    if(nub > 0.85 || chuva){ var gt = c.createLinearGradient(0, 0, 0, HY * 0.7); gt.addColorStop(0, rgba(cs2, noite ? 0.8 : 0.75)); gt.addColorStop(1, rgba(cs2, 0)); c.fillStyle = gt; c.fillRect(0, 0, W0, HY * 0.7); }
    for(var k = 0; k < nN; k++){
      var cw = 280 + semente(k + 40) * 340, x0 = (semente(k + 10) * 1.2 - 0.1) * W0, y0 = 230 + semente(k + 20) * (HY - 420), dx = dirv * desl * Math.sin(TAU * ph + k);
      c.globalAlpha = noite ? 0.7 : 0.92; nuvem(c, x0 + dx, y0, cw, rgba(cb), rgba(cs2)); c.globalAlpha = 1;
    }
    /* relâmpago */
    if(E.trov){ var fl = ph > 0.6 && ph < 0.64 ? 1 : ph > 0.68 && ph < 0.7 ? 0.6 : 0; if(fl){ c.fillStyle = "rgba(230,235,255," + (0.35 * fl) + ")"; c.fillRect(0, 0, W0, HY); c.strokeStyle = "rgba(255,255,240," + fl + ")"; c.lineWidth = 6; c.beginPath(); c.moveTo(W0 * 0.3, 260); c.lineTo(W0 * 0.27, 420); c.lineTo(W0 * 0.33, 420); c.lineTo(W0 * 0.28, 620); c.stroke(); } }
    /* mar */
    var gw = c.createLinearGradient(0, HY, 0, H0); gw.addColorStop(0, rgba(mixc(P.wT, cinza, fosco * 0.5))); gw.addColorStop(1, rgba(P.wB)); c.fillStyle = gw; c.fillRect(0, HY, W0, H0 - HY);
    var gh = c.createLinearGradient(0, HY - 40, 0, HY + 30); gh.addColorStop(0, rgba(sB, 0)); gh.addColorStop(0.5, rgba(mixc(sB, [255, 255, 255], 0.15), 0.5)); gh.addColorStop(1, rgba(sB, 0)); c.fillStyle = gh; c.fillRect(0, HY - 40, W0, 70);
    /* reflexo do sol na água */
    if(E._sol && E._sol.f > 0.2){ for(var r2 = 0; r2 < 26; r2++){ var ry = HY + 12 + r2 * 26 * (1 + r2 * 0.04), lw = (30 + r2 * 9) * (0.6 + 0.4 * Math.sin(TAU * (ph * 2 + r2 * 0.37))); c.fillStyle = rgba(E._sol.c, (0.55 - r2 * 0.018) * E._sol.f); c.fillRect(E._sol.x - lw / 2 + Math.sin(TAU * (ph + r2 * 0.2)) * 14, ry, lw, 5); } }
    if(noite && !nN){ c.fillStyle = "rgba(220,230,255,.18)"; for(var r3 = 0; r3 < 14; r3++){ var lw3 = 20 + r3 * 6; c.fillRect(W0 * 0.76 - lw3 / 2 + Math.sin(TAU * (ph + r3 * 0.3)) * 8, HY + 14 + r3 * 30, lw3, 4); } }
    /* ondas: altura e velocidade pelo mar do dia */
    var amp = 4 + Math.min(2.5, E.onda || 0.6) * 9, cic = (E.onda || 0) > 1.2 ? 2 : 1;
    for(var l = 0; l < 6; l++){
      var yl = HY + 30 + Math.pow(l, 1.45) * 34, al = amp * (0.5 + l * 0.22), fr = 0.006 / (1 + l * 0.25);
      c.strokeStyle = "rgba(255,255,255," + (0.07 + l * 0.012) + ")"; c.lineWidth = 2 + l * 0.5; c.beginPath();
      for(var x = 0; x <= W0; x += 12){ var y = yl + al * Math.sin(x * fr + TAU * ph * cic * (l % 2 ? 1 : -1) + l) + al * 0.35 * Math.sin(x * fr * 2.3 - TAU * ph * cic + l * 2); if(x) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke();
    }
    /* neblina */
    if(E.neblina){ for(var b = 0; b < 3; b++){ var by = HY - 140 + b * 90, gn = c.createLinearGradient(0, by - 80, 0, by + 80); gn.addColorStop(0, "rgba(230,236,240,0)"); gn.addColorStop(0.5, "rgba(230,236,240," + (0.32 - b * 0.06) + ")"); gn.addColorStop(1, "rgba(230,236,240,0)"); c.fillStyle = gn; c.save(); c.translate(Math.sin(TAU * (ph + b * 0.3)) * 40, 0); c.fillRect(-60, by - 80, W0 + 120, 160); c.restore(); } }
    /* chuva: as gotas caem e voltam ao topo (3 voltas por ciclo) */
    if(chuva){ var nd = Math.min(140, 50 + (E.mm || 0) * 30), inc = ((E.wdir || 0) < 180 ? -1 : 1) * Math.min(0.5, (E.vento || 0) / 60);
      c.strokeStyle = "rgba(210,225,235,.45)"; c.lineWidth = 2.4; c.beginPath();
      for(var d = 0; d < nd; d++){ var dl = 30 + semente(d + 3) * 30, xx = semente(d + 1) * W0, yy = ((semente(d + 2) + ph * 3) % 1) * (H0 + 60) - 60; c.moveTo(xx, yy); c.lineTo(xx + inc * dl, yy + dl); }
      c.stroke(); }
    /* escurece o topo para o texto aparecer bem */
    var gtx = c.createLinearGradient(0, 0, 0, 760); gtx.addColorStop(0, "rgba(0,0,0,.42)"); gtx.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gtx; c.fillRect(0, 0, W0, 760);
    var gbx = c.createLinearGradient(0, H0 - 1000, 0, H0); gbx.addColorStop(0, "rgba(0,0,0,0)"); gbx.addColorStop(1, "rgba(0,0,0,.45)"); c.fillStyle = gbx; c.fillRect(0, H0 - 1000, W0, 1000);
    if(escuro < 1){}
  }
  function idxW(ms){ try{ return CFPrev._t.hora(ms); }catch(e){ return null; } }
  function vw(campo, ms){ var s = st(), i = idxW(ms); if(!s || !s.weather || i === null || i === undefined) return null; var a = s.weather.hourly[campo]; return a && n(a[i]) ? a[i] : null; }
  function solDia(ms){
    var s = st(), d = new Date(ms), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"), sr = 6, ss = 18.5;
    try{ var D = s.weather.daily, i = D.time.indexOf(k); if(i >= 0){ var a = D.sunrise[i], b = D.sunset[i]; sr = +a.substr(11, 2) + a.substr(14, 2) / 60; ss = +b.substr(11, 2) + b.substr(14, 2) / 60; } }catch(e){}
    return { sr: sr, ss: ss };
  }
  /* valores num lugar escolhido: vento e ondas da grade do mapa, quando houver */
  function noLugar(ms, op){
    var L = op.lugar ? PRAIAS_AGUA.filter(function(p){ return p.id === op.lugar; })[0] : null, cd = {}; try{ cd = CFPrev.conditions(ms) || {}; }catch(e){}
    var o = { vento: cd.vento, dir: vw("wind_direction_10m", ms), onda: cd.onda, nome: nomeLugar() };
    if(L){
      o.nome = L.n.split(" e ")[0];
      try{ var V = CF.marVivo, D = V._D.dados, d = new Date(ms), key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + "T" + String(d.getHours()).padStart(2, "0") + ":00";
        if(D && D.tempos.indexOf(key) >= 0){ var pt = V.posTempoEm(ms), a = V.amostra("vento", L.la, L.lo, pt), b = V.amostra("ondas", L.la, L.lo, pt); if(a){ o.vento = a.v; o.dir = a.d; } if(b) o.onda = b.v; } }catch(e){}
    }
    return o;
  }
  function horaCena(off){
    if(!off){ var d = new Date(); return d.getTime(); }
    var r = resumoDia(off); return r.jan ? r.jan.ini : dia0(off) + 8 * 3600000;
  }
  function envMar(op){
    var off = op.dia || 0, ms = horaCena(off), d = new Date(ms), sd = solDia(ms), mm = vw("precipitation", ms) || 0, prob = vw("precipitation_probability", ms) || 0, vis = vw("visibility", ms), L = noLugar(ms, op);
    var trov = false; if(!off) try{ trov = !!(CF.agua && CF.agua.raio(ms) && CF.agua.raio(ms).n === 2); }catch(e){}
    return { ms: ms, h: d.getHours() + d.getMinutes() / 60, sr: sd.sr, ss: sd.ss, cloud: vw("cloud_cover", ms) || 0, mm: mm, chuva: mm >= 0.3 || prob >= 70, trov: trov, neblina: n(vis) && vis < 2500,
      vento: L.vento, wdir: L.dir, onda: L.onda, fase: fase(ms), temp: vw("temperature_2m", ms), lugar: L.nome };
  }
  function descCeu(E){
    var noite = E.h < E.sr - 0.6 || E.h > E.ss + 0.9;
    if(E.trov) return "Trovoada"; if(E.chuva) return E.mm >= 3 ? "Chuva forte" : "Chuva"; if(E.neblina) return "Neblina";
    if(E.cloud < 20) return noite ? "Noite estrelada" : "Céu limpo"; if(E.cloud < 50) return "Poucas nuvens"; if(E.cloud < 85) return "Parcialmente nublado"; return "Nublado";
  }
  /* ícones simples */




  function escolherCaptura(op){
    var l = capturas(); if(!l.length) return null;
    if(op.rid){ var x = l.filter(function(k){ return k.r.id === op.rid && (op.ci === undefined || k.i === op.ci); }); if(x.length) return x.sort(function(a, b){ return (+b.c.peso || 0) - (+a.c.peso || 0); })[0]; }
    return l.filter(function(k){ return (k.c.fotos || []).length; })[0] || l[0];
  }
  function fotoCaptura(k){
    var id = (k.c.fotos || [])[0] || capaFoto(k.r);
    return id ? fotoGet(id).then(function(f){ return img(f ? f.data : null); }) : Promise.resolve(null);
  }
  function lugarTxt(r, op){ if(op.lugar && r.local) return r.local; return hasLL(r) ? regiao(r.lat, r.lon) : "Ubatuba"; }
  function condTxt(r){ var cd = r.cond || {}, l = []; if(cd.mare) l.push("Maré " + String(cd.mare).toLowerCase()); if(cd.lua) l.push(cd.lua); if(n(cd.onda)) l.push(fmtNum(cd.onda, 1) + " m de onda"); return l.join(" · "); }
  function recordes(){
    var R = {}; capturas().forEach(function(k){ var p = pidDe(k.c), v = +k.c.peso || 0; if(!p || !v) return; if(!R[p] || v > R[p].v) R[p] = { v: v, k: k }; });
    return Object.keys(R).map(function(p){ return { pid: p, v: R[p].v, k: R[p].k }; }).sort(function(a, b){ return (b.k.r.ts || 0) - (a.k.r.ts || 0); });
  }
  function ultimoLugar(){
    try{ var E = CF.conquistas.estado(), l = Object.keys(E).map(function(k){ return E[k]; }).filter(function(e){ return e.nivel > 0; }); l.sort(function(a, b){ return String(b.ini).localeCompare(String(a.ini)); }); return l[0] || null; }catch(e){ return null; }
  }
  var NIVEL = [["", "#56656b"], ["Bronze", "#c98b4f"], ["Prata", "#cfd8dc"], ["Ouro", "#f2c45a"]];
  function estrelaS(c, x, y, r, cor){ c.fillStyle = cor; c.beginPath(); for(var i = 0; i < 10; i++){ var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }

  function statMes(ref){
    var l = regsMes(ref), s = { regs: l.length, peixes: 0, esp: {}, dias: {}, melhor: null, maior: null, quem: {} };
    l.forEach(function(r){
      var t = totalPeixes(r); s.peixes += t; s.dias[r.data] = 1; if(!s.melhor || t > totalPeixes(s.melhor)) s.melhor = r;
      (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p) s.esp[p] = (s.esp[p] || 0) + (+c.qtd || 1); if(c.peso && (!s.maior || +c.peso > +s.maior.peso)) s.maior = c; if(c.quem) s.quem[c.quem] = (s.quem[c.quem] || 0) + (+c.qtd || 1); });
    });
    return s;
  }
  function refMes(){ var a = Date.now(); if(regsMes(a).length) return a; var d = new Date(); d.setDate(0); return d.getTime(); }
  function tConvite(op){ var t = dia0(op.dia === undefined ? 1 : op.dia) + (op.hora === undefined ? 6 : op.hora) * 3600000; return t; }

  /* ---------- mar de hoje ---------- */
  function mareDia(off){
    var a = dia0(off), Ms = []; try{ Ms = CFPrev.mares() || []; }catch(e){}
    var nivel = function(t){ for(var i = 0; i < Ms.length - 1; i++) if(t >= Ms[i].t && t <= Ms[i + 1].t){ var f = (t - Ms[i].t) / (Ms[i + 1].t - Ms[i].t); return Ms[i].nivel + (Ms[i + 1].nivel - Ms[i].nivel) * (1 - Math.cos(Math.PI * f)) / 2; } return null; };
    var pts = [], lo = 1e9, hi = -1e9; for(var t = a; t <= a + 86400000; t += 1800000){ var v = nivel(t); if(v !== null){ pts.push([t, v]); lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    return { a: a, pts: pts, lo: lo, hi: hi, M: Ms.filter(function(x){ return x.t >= a && x.t < a + 86400000; }), agora: off ? null : nivel(Date.now()) };
  }
  function periodo(off, h0, h1, op){
    var a = dia0(off), v = null, o = null;
    for(var k = h0; k < h1; k++){ var L = noLugar(a + k * 3600000, op); if(n(L.vento)) v = v === null ? L.vento : Math.max(v, L.vento); if(n(L.onda)) o = o === null ? L.onda : Math.max(o, L.onda); }
    return (v !== null ? Math.round(v) + " km/h" : "--") + " · " + (o !== null ? fmtNum(o, 1) + " m" : "--");
  }
  function faixaHoras(o, x, y, w, D, k){
    var c = o.c, P = o.P, r = D.r, a = dia0(D.off), p = traco(k), X = function(ms){ return x + cl(((ms - a) / 3600000 - 5) / 14, 0, 1) * w; };
    rot(c, "melhor hora", x, y + 22, P.f2);
    var txt = r.jan ? hh(r.jan.ini) + " às " + (r.jan.fim < dia0(D.off + 1) ? hh(r.jan.fim) : "fim do dia") : r.notaH ? "por volta das " + hh(r.notaH) : "sem janela boa";
    tx(c, txt, x + w, y + 24, 30, P.fg, 800, "right");
    c.fillStyle = P.tri; rr(c, x, y + 48, w, 28, 14); c.fill();
    c.save(); c.beginPath(); c.rect(x - 20, y + 30, (w + 40) * p, 70); c.clip();
    D.horas.forEach(function(v, i){ if(!n(v)) return; c.fillStyle = rgba(hexRgb(corNota(v)), 0.4); c.fillRect(x + i * w / 14, y + 48, w / 14 + 1, 28); });
    if(r.jan){ var xa = Math.min(x + w - 28, X(r.jan.ini)), xb = Math.min(x + w, X(Math.min(r.jan.fim, a + 19 * 3600000))); c.fillStyle = P.claro ? P.at : P.a; rr(c, xa, y + 44, Math.max(28, xb - xa), 36, 18); c.fill(); }
    c.restore();
    if(!D.off && p >= 0.99){ var nx = X(Date.now()), pu = pulso(); c.fillStyle = "rgba(255,255,255," + (0.4 * (1 - pu)) + ")"; c.beginPath(); c.arc(nx, y + 62, 12 + 16 * pu, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(nx, y + 62, 11, 0, TAU); c.fill(); c.strokeStyle = "#06161c"; c.lineWidth = 3; c.stroke(); }
    [5, 9, 12, 15, 19].forEach(function(h){ tx(c, h + "h", X(a + h * 3600000), y + 110, 21, P.f3, 700, "center"); });
  }
  function curvaMare(o, x, y, w, h, D, k){
    var c = o.c, P = o.P, T = D.mare, cor = P.claro ? P.at : P.tema === "cor" ? "#fff" : P.a;
    rot(c, "maré", x, y + 22, P.f2);
    if(T.pts.length < 4){ tx(c, "sem dados de maré", x + w, y + 24, 22, P.f3, 700, "right"); return; }
    var X = function(t){ return x + (t - T.a) / 86400000 * w; }, Y = function(v){ return y + h - 40 - (v - T.lo) / Math.max(0.01, T.hi - T.lo) * (h - 110); }, p = traco(k);
    c.save(); c.beginPath(); c.rect(x - 30, y, (w + 60) * p, h); c.clip();
    var gr = c.createLinearGradient(0, y + 40, 0, y + h); gr.addColorStop(0, P.claro ? rgba(P.ar, 0.3) : "rgba(255,255,255,.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    c.beginPath(); T.pts.forEach(function(q, i){ if(i) c.lineTo(X(q[0]), Y(q[1])); else c.moveTo(X(q[0]), Y(q[1])); }); c.lineTo(X(T.pts[T.pts.length - 1][0]), y + h); c.lineTo(X(T.pts[0][0]), y + h); c.closePath(); c.fillStyle = gr; c.fill();
    c.beginPath(); T.pts.forEach(function(q, i){ if(i) c.lineTo(X(q[0]), Y(q[1])); else c.moveTo(X(q[0]), Y(q[1])); }); c.strokeStyle = cor; c.lineWidth = 5; c.stroke();
    c.restore();
    T.M.forEach(function(m){ var px = X(m.t), py = Y(m.nivel); if(px > x + (w + 30) * p) return; c.fillStyle = P.fg; c.beginPath(); c.arc(px, py, 7, 0, TAU); c.fill(); tx(c, (m.tipo === "alta" ? "cheia " : "seca ") + hm(m.t), cl(px, x + 60, x + w - 60), m.tipo === "alta" ? py - 18 : py + 36, 21, P.fg, 800, "center"); });
    if(T.agora !== null && p >= 0.99){ var nx = X(Date.now()), ny = Y(T.agora); c.fillStyle = "#ffd166"; c.beginPath(); c.arc(nx, ny, 10, 0, TAU); c.fill(); c.strokeStyle = "#06161c"; c.lineWidth = 3; c.stroke(); }
  }
  function tituloMar(D, op){
    var r = D.r, q = D.off === 1 ? "amanhã" : D.off ? nomeDia(D.off) : "hoje", s = r.nota;
    if(op && op.detalhe === "leigo" && n(s)) return s >= 55 ? "Bora pescar " + q + "?" : s >= 35 ? "O mar " + q : D.off ? cap(q) + " é dia de casa" : "Hoje é dia de casa";
    if(D.E.trov) return "Risco de raio " + q;
    if(!n(s)) return "O mar " + q;
    if(D.E.chuva && s >= 55) return "Pesca boa, mas chove";
    if(s >= 75) return (D.off ? cap(q) + " é dia" : "Hoje é dia") + ": nota " + Math.round(s); if(s >= 55) return "Dá pra pescar " + q + ": nota " + Math.round(s); if(s >= 35) return "Mar chato " + q;
    return D.off ? cap(q) + " é dia de casa" : "Hoje é dia de casa";
  }
  var M = {};
  M.mar = { extraTitulo: function(D, op){ return "Hora a hora: " + nomeDia(+op.dia || 0); }, extra: function(o, D){ cenaDia(o, +o.op.dia || 0); }, nome: "Mar de hoje", ic: "wave", desc: "Céu e mar do dia, nota da pesca, melhor hora e maré.", tema0: "cor", pode: function(){ return !!(st() && st().weather); },
    prep: function(op){
      var off = +op.dia || 0, a = dia0(off), D = { off: off, E: envMar(op), r: resumoDia(off) }, best = -1, bi = -1;
      for(var d = 0; d < 7; d++){ var v = d === off ? D.r.nota : resumoDia(d).nota; if(n(v) && v > best){ best = v; bi = d; } }
      D.gancho = D.E.trov ? "Fique em terra até passar" : !n(D.r.nota) ? "" : bi === off ? "Melhor dia da semana" : bi >= 0 ? "Melhor dia: " + nomeDia(bi) + " (" + Math.round(best) + ")" : "";
      D.horas = []; for(var h = 5; h < 19; h++){ var cd = {}; try{ cd = CFPrev.conditions(a + h * 3600000) || {}; }catch(e){} D.horas.push(n(cd.nota) ? cd.nota : null); }
      D.mare = mareDia(off); D.manha = periodo(off, 6, 12, op); D.tarde = periodo(off, 12, 18, op);
      try{ D.lua = CFPrev.moon(new Date(a + 21 * 3600000)); }catch(e){ D.lua = null; } D.fase = fase(a + 21 * 3600000);
      return D;
    },
    est: function(D){ var s = D.r.nota; return D.E.trov ? "perigo" : !n(s) ? "info" : s >= 55 ? "bom" : s >= 35 ? "atencao" : "perigo"; },
    titulo: tituloMar,
    frases: function(D, op){ var s = D.r.nota; return [tituloMar(D, op), n(s) && s >= 75 ? "Larga tudo e vem pescar" : "Partiu pescaria!", "O mar tá pra peixe", "Quem vem amanhã cedo?"]; },
    vivo: function(D){ return D.off ? "Previsão de " + nomeDia(D.off) : "Atualizado " + hh(Date.now()); },
    texto: function(op, D){ return (op.frase || tituloMar(D, op)) + " (" + D.E.lugar + ", " + dataTxt(dia0(D.off)) + ")."; },
    cena: function(c, D, ph, H){ cena(c, W, H, D.E, ph); },
    cont: function(o, D){
      var c = o.c, P = o.P, E = D.E, r = D.r, L = o.L, modo = o.op.detalhe || "completo", data = cap(dataTxt(dia0(D.off)));
      if(modo === "ceu"){
        entra(c, 0, function(){ c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 20; tx(c, E.lugar, 80, L.top, 56, P.fg, 800); tx(c, data, 80, L.top + 52, 30, P.f2, 700); c.restore(); });
        entra(c, 1, function(){ c.save(); c.shadowColor = "rgba(0,0,0,.3)"; c.shadowBlur = 30; numero(c, n(E.temp) ? String(Math.round(conta(E.temp, 1))) : "--", "°C", 64, 1200, 300, P.fg); c.restore(); });
        entra(c, 2, function(){ c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 16; tx(c, descCeu(E), 80, 1290, 54, P.fg, 800); tx(c, [n(E.vento) ? "vento " + Math.round(E.vento) + " km/h" : "", n(E.onda) ? "ondas " + fmtNum(E.onda, 1) + " m" : ""].filter(Boolean).join("  ·  "), 80, 1350, 32, P.f2, 700); c.restore(); });
        rodape(o, { cta: "Previsão completa no app Pesca CF" });
        return;
      }
      var y = titulo(o, L.top); y = linha(o, E.lugar + " · " + data, y - 8, 0.5); y = gancho(o, D.gancho, y, 1);
      if(modo === "leigo"){
        var sn = r.nota, frase0 = !n(sn) ? "Confira o mar antes de ir" : sn >= 75 ? "Mar bom pra pescar" : sn >= 55 ? "Dá pra pescar" : sn >= 35 ? "Mar meio chato" : "Melhor ficar em casa", cr0 = n(sn) ? corNota(sn) : P.a, R0 = o.feed ? 150 : 200, cy0 = y + R0 + 20;
        entra(c, 1.5, function(){ var pu = pulso(); c.fillStyle = rgba(hexRgb(cr0), 0.18 + 0.06 * pu); c.beginPath(); c.arc(W / 2, cy0, R0 + 10 * pu, 0, TAU); c.fill(); c.fillStyle = cr0; c.beginPath(); c.arc(W / 2, cy0, R0 * 0.66, 0, TAU); c.fill(); ico(c, n(sn) && sn < 35 ? "alerta" : "peixe", W / 2, cy0, R0 * 0.62, "#06161c"); });
        var y0 = cy0 + R0 + 90;
        entra(c, 2.2, function(){ tx(c, frase0, W / 2, y0, ajusta(c, frase0, W - 160, 76, 900), P.fg, 900, "center"); });
        var lsI = []; if(r.jan && n(sn) && sn >= 35) lsI.push("Melhor hora: " + (r.jan.fim >= dia0((+o.op.dia || 0) + 1) ? "a partir das " + hh(r.jan.ini) : hh(r.jan.ini) + " às " + hh(r.jan.fim))); try{ lsI.push(cap(descCeu(E))); }catch(e){} if(r.chuva >= 5) lsI.push("Leve capa: chove no dia");
        lsI.forEach(function(t, i){ entra(c, 3 + i * 0.4, function(){ tx(c, t, W / 2, y0 + 90 + i * 60, 38, P.f2, 700, "center"); }); });
        rodape(o, { aviso: "Previsão do app (Open-Meteo). Confira antes de sair.", cta: "Previsão completa no app Pesca CF" });
        return;
      }
      if(modo === "simples"){
        var rg = 230, cy = y + rg + 20;
        entra(c, 2, function(){ medidor(o, W / 2, cy, rg, r.nota, 2); });
        var yb = cy + rg + 40; entra(c, 3, function(){ vidro(o, 80, yb, W - 160, 170); faixaHoras(o, 120, yb + 26, W - 240, D, 3); });
        rodape(o, { aviso: "Previsão do app (Open-Meteo). Confira antes de sair.", cta: "Qual é a sua nota hoje?" });
        return;
      }
      var hA = 330, yA = y;
      entra(c, 2, function(){
        vidro(o, 80, yA, W - 160, hA);
        medidor(o, 250, yA + 178, 124, r.nota, 2);
        if(D.lua){ lua(c, W - 128, yA + 48, 20, D.fase); tx(c, D.lua.name.replace("Lua ", ""), W - 160, yA + 56, 21, P.f2, 700, "right"); }
      });
      var cw = (W - 160 - 400) / 2, cols = [["temp", n(r.tMax) ? Math.round(r.tMin) + "–" + Math.round(r.tMax) + "°" : "--", "temperatura"], ["vento", n(E.vento) ? Math.round(E.vento) + " km/h" : "--", "vento de " + rosa(E.wdir)], ["onda", n(E.onda) ? fmtNum(E.onda, 1) + " m" : "--", "ondas"], ["gota", r.chuva >= 1 ? Math.round(r.chuva) + " mm" : "sem chuva", "chuva no dia"]];
      cols.forEach(function(q, i){ item(o, q[0], q[1], q[2], 430 + (i % 2) * cw, yA + 70 + Math.floor(i / 2) * 120, cw - 10, 2.5 + i * 0.5, E.wdir); });
      var yB = yA + hA + 24, hB = Math.min(450, L.fim - yB), comMT = hB >= 440;
      entra(c, 4, function(){
        vidro(o, 80, yB, W - 160, hB);
        faixaHoras(o, 120, yB + 28, W - 240, D, 4);
        c.fillStyle = P.tri; c.fillRect(120, yB + 160, W - 240, 2);
        curvaMare(o, 120, yB + 178, W - 240, hB - 178 - (comMT ? 66 : 14), D, 5);
        if(comMT){ tx(c, "Manhã  " + D.manha, 120, yB + hB - 26, 24, P.f2, 700); tx(c, "Tarde  " + D.tarde, W - 120, yB + hB - 26, 24, P.f2, 700, "right"); }
      });
      rodape(o, { aviso: "Previsão do app (Open-Meteo). Confira antes de sair e siga os avisos da Marinha.", cta: "Previsão completa no app Pesca CF" });
    } };

  /* ---------- água das praias ---------- */
  var AVISO_AGUA = "Estimativa do app pela chuva, ondas e maré. Não é boletim da CETESB.";
  function nTurvas(l){ return l.filter(function(a){ return a.nv >= 1; }).length; }
  M.agua = { extraTitulo: function(){ return "Todas as praias hoje"; }, extra: function(o, D){ cenaAgua(o, D); }, nome: "Água das praias", ic: "drop", desc: "Mapa limpo com as praias de água turva hoje.", precisa: carregarAgua, pode: function(){ return !!(agua() && agua()._A && agua()._A.dados); },
    prep: function(){ var l = avaliar(Date.now()), on = avaliar(Date.now() - 86400000); return { l: l, suj: nTurvas(l), ontem: on.length ? nTurvas(on) : null }; },
    est: function(D){ return !D.suj ? "bom" : D.l.some(function(a){ return a.nv >= 2; }) ? "perigo" : "atencao"; },
    titulo: function(D){ return D.suj ? "Água turva em " + D.suj + " praia" + (D.suj > 1 ? "s" : "") : "Água limpa hoje"; },
    frases: function(D){ return [M.agua.titulo(D), "Bora de praia limpa?", "Antes de entrar, olha isso"]; },
    vivo: function(){ return "Atualizado " + hh(Date.now()); },
    texto: function(){ return "Como está a água das praias de Ubatuba hoje (estimativa pela chuva, não é boletim da CETESB)."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, tot = D.l.length, limpas = tot - D.suj, dif = D.ontem === null ? null : D.suj - D.ontem;
      var y = titulo(o, L.top);
      y = gancho(o, dif === null ? "Ubatuba · " + dataTxt(Date.now()) : dif < 0 ? "Limpando: " + (-dif) + " a menos que ontem" : dif > 0 ? dif + " a mais que ontem" : "Igual a ontem", y, 1);
      entra(c, 2, function(){ numero(c, String(Math.round(conta(limpas, 2))), "de " + tot, 72, y + 150, 190, P.fg, "left", P.f2); tx(c, "praias com água limpa", 84, y + 200, 30, P.f2, 700); });
      var yc = y + 240, wm = Math.min(800, Math.round((L.fim - yc - 110) / altMapa(1000) * 1000)), hm2 = altMapa(wm), xm = (W - wm) / 2;
      entra(c, 3, function(){ vidro(o, 80, yc, W - 160, hm2 + 110); mapa(o, xm, yc + 24, wm, D.l, { k: 3 }); legenda(o, yc + hm2 + 82, 120); });
      rodape(o, { aviso: AVISO_AGUA, cta: "Veja a sua praia no app Pesca CF" });
    } };
  M.chuva = { extraTitulo: function(){ return "Hora a hora: hoje"; }, extra: function(o){ cenaDia(o, 0); }, nome: "Choveu na serra", ic: "rain", desc: "Quanto choveu e quais rios descem barro.", precisa: carregarAgua,
    pode: function(){ return avaliar(Date.now()).some(function(a){ return a.c48 >= 15; }); },
    prep: function(){ var l = avaliar(Date.now()), ord = l.slice().sort(function(a, b){ return b.c48 - a.c48; }), rios = [], vis = {};
      ord.forEach(function(a){ var Pr = PRAIAS_AGUA[a.i]; if(Pr.rio.indexOf("Rio") === 0 && !vis[Pr.rio] && rios.length < 4){ vis[Pr.rio] = 1; rios.push({ rio: Pr.rio, mm: a.c48, praia: Pr.n.split(" e ")[0], nv: a.nv }); } });
      return { l: l, mx: ord[0] ? ord[0].c48 : 0, lim: Math.max.apply(null, l.map(function(a){ return a.limpaEm || 0; }).concat([0])), rios: rios }; },
    est: function(D){ return D.mx >= 40 ? "perigo" : "atencao"; },
    titulo: function(D){ return "Choveu " + Math.round(D.mx) + " mm na serra"; },
    frases: function(D){ return [M.chuva.titulo(D), "Água turva perto dos rios", "Melhor esperar a água limpar"]; },
    vivo: function(){ return "Atualizado " + hh(Date.now()); },
    texto: function(op, D){ return "Choveu " + Math.round(D.mx) + " mm na serra em Ubatuba: água turva nas praias perto dos rios (estimativa, não é boletim da CETESB)."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, dias = Math.max(1, Math.round(D.lim / 24)), y = titulo(o, L.top);
      y = gancho(o, D.lim > 0 ? "Deve limpar em ~" + dias + " dia" + (dias > 1 ? "s" : "") : "A água já está limpando", y, 1);
      entra(c, 2, function(){ ico(c, "chuva", 140, y + 90, 110, P.at); numero(c, String(Math.round(conta(D.mx, 2))), "mm", 230, y + 160, 200, P.fg, "left", P.f2); tx(c, "de chuva na serra em 48 horas", 84, y + 214, 30, P.f2, 700); });
      var yc = y + 260, mx = Math.max(1, D.rios.length ? D.rios[0].mm : 1), hr = 128;
      entra(c, 3, function(){
        vidro(o, 80, yc, W - 160, 90 + D.rios.length * hr);
        rot(c, "rios que mais descem barro", 120, yc + 56, P.f2);
        D.rios.forEach(function(q, i){ var yy = yc + 90 + i * hr, p = traco(4 + i * 0.6), bw = (W - 240) * q.mm / mx * p;
          tx(c, q.rio, 120, yy + 36, 32, P.fg, 800); tx(c, Math.round(q.mm * p) + " mm", W - 120, yy + 36, 30, P.fg, 800, "right");
          c.fillStyle = P.tri; rr(c, 120, yy + 56, W - 240, 16, 8); c.fill(); c.fillStyle = "#ff9f43"; rr(c, 120, yy + 56, Math.max(16, bw), 16, 8); c.fill();
          tx(c, "deságua perto de " + q.praia, 120, yy + 104, 22, P.f3, 600); });
      });
      rodape(o, { aviso: AVISO_AGUA, cta: "Mapa completo no app Pesca CF" });
    } };
  M.antes = { extraTitulo: function(D){ return "Todas as praias hoje"; }, extra: function(o, D){ cenaAgua(o, { l: avaliar(Date.now()) }); }, nome: "Antes e depois", ic: "clock", desc: "A água hoje e daqui a dois dias, lado a lado.", precisa: carregarAgua,
    pode: function(){ var l = avaliar(Date.now()); return l.some(function(a){ return a.nv >= 1; }) && avaliar(Date.now() + 48 * 3600000).length > 0; },
    prep: function(){ var a = avaliar(Date.now()), b = avaliar(Date.now() + 48 * 3600000); return { a: a, b: b, na: nTurvas(a), nb: nTurvas(b), nome: cap(dataTxt(Date.now() + 48 * 3600000).split(",")[0]) }; },
    est: function(D){ return D.nb < D.na ? "bom" : "atencao"; },
    titulo: function(D){ return D.nb < D.na ? "A água está limpando" : "Água turva até " + D.nome.toLowerCase(); },
    frases: function(D){ return [M.antes.titulo(D), "Paciência: o mar limpa", "Hoje não, " + D.nome.toLowerCase() + " sim"]; },
    vivo: function(){ return "Atualizado " + hh(Date.now()); },
    texto: function(){ return "A água das praias de Ubatuba hoje e daqui a 2 dias (estimativa pela chuva, não é boletim da CETESB)."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, cx = W / 2;
      entra(c, 1, function(){ numero(c, String(Math.round(conta(D.na, 1))), "", cx - 170, y + 170, 200, P.fg, "center"); rot(c, "hoje", cx - 170, y + 214, P.f2, "center");
        c.strokeStyle = P.at; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(cx - 50, y + 100); c.lineTo(cx + 50, y + 100); c.moveTo(cx + 20, y + 72); c.lineTo(cx + 50, y + 100); c.lineTo(cx + 20, y + 128); c.stroke(); c.lineCap = "butt"; });
      entra(c, 2, function(){ numero(c, String(Math.round(conta(D.nb, 2))), "", cx + 170, y + 170, 200, P.at, "center"); rot(c, D.nome, cx + 170, y + 214, P.f2, "center"); });
      entra(c, 2.5, function(){ tx(c, "praias com água turva", cx, y + 270, 30, P.f2, 700, "center"); });
      var yc = y + 320, wm = (W - 160 - 72) / 2, hm2 = altMapa(wm);
      entra(c, 3, function(){ vidro(o, 80, yc, W - 160, hm2 + 120); mapa(o, 104, yc + 24, wm, D.a, { nomes: false, rot: "Hoje", k: 3 }); mapa(o, 128 + wm, yc + 24, wm, D.b, { nomes: false, rot: D.nome, k: 4 }); legenda(o, yc + hm2 + 86, 120); });
      rodape(o, { aviso: AVISO_AGUA, cta: "Acompanhe no app Pesca CF" });
    } };

  /* ---------- alertas, tainha e semana ---------- */
  M.alerta = { extraTitulo: function(){ return "Hora a hora: hoje"; }, extra: function(o){ cenaDia(o, 0); }, nome: "Alerta do mar", ic: "alert", desc: "Raio, ressaca ou vento forte: avise a turma.", pode: function(){ return alertas().length > 0; },
    prep: function(){ var l = alertas(); return { l: l, fazer: fazerDe(l) }; },
    est: function(D){ return D.l.some(function(a){ return a.n >= 2; }) ? "perigo" : "atencao"; },
    titulo: function(){ return "Atenção no mar hoje"; },
    frases: function(){ return ["Atenção no mar hoje", "Hoje não é dia de sair", "Avisa quem vai pescar"]; },
    vivo: function(){ return "Atualizado " + hh(Date.now()); },
    texto: function(op, D){ var a = D.l[0]; return "Atenção, pescador: " + (a ? a.tit : "mudança no mar") + ". " + (D.fazer && D.fazer.length ? D.fazer.slice(0, 2).join(". ") + ". " : "") + "Avise quem vai pescar."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top); y = gancho(o, "Avise quem vai pescar", y, 1);
      var cy = y + 130; entra(c, 2, function(){ var pu = pulso(); c.fillStyle = rgba(P.ar, 0.14 + 0.1 * pu); c.beginPath(); c.arc(W / 2, cy, 110 + 14 * pu, 0, TAU); c.fill(); c.fillStyle = rgba(P.ar, 0.22); c.beginPath(); c.arc(W / 2, cy, 84, 0, TAU); c.fill(); ico(c, "alerta", W / 2, cy, 100, P.at); });
      y = cy + 160;
      D.l.slice(0, 2).forEach(function(a, i){
        fnt(c, 30, 600); var lin = quebra(c, a.txt, W - 300).slice(0, D.l.length > 1 ? 3 : 5), h = 110 + lin.length * 40, yy = y, cor = a.n >= 2 ? "#ff6b6b" : "#f2b84b";
        if(yy + h > L.fim) return;
        entra(c, 3 + i, function(){ vidro(o, 80, yy, W - 160, h); c.fillStyle = cor; rr(c, 80, yy + 28, 10, h - 56, 5); c.fill(); par(c, a.tit, 124, yy + 58, W - 280, 38, P.fg, 800, 44, 1); lin.forEach(function(t, j){ tx(c, t, 124, yy + 106 + j * 40, 30, P.f2, 600); }); });
        y += h + 24;
      });
      if(D.fazer && y + 140 < L.fim){ var yf = y, lf = D.fazer.slice(0, Math.max(1, Math.floor((L.fim - y - 70) / 56)));
        entra(c, 5, function(){ c.fillStyle = P.pilF; rr(c, 80, yf, W - 160, 70 + lf.length * 56, 30); c.fill(); rot(c, "O que fazer", 116, yf + 46, P.pilT, "left", 20); lf.forEach(function(t, j){ fnt(c, 27, 700); tx(c, "• " + (quebra(c, t, W - 260)[0] || ""), 116, yf + 98 + j * 56, 27, P.pilT, 700); }); }); }
      rodape(o, { aviso: "Na dúvida, não saia. Siga a Marinha e a Defesa Civil.", cta: "Alertas no celular com o app Pesca CF" });
    } };
  M.tainha = { nome: "Corrida da tainha", ic: "fish", desc: "Aviso de que a tainha está chegando.", pode: function(){ return !!tainha(); },
    prep: function(){ var t = tainha(); return fotoPeixe("tainha").then(function(im){ return { t: t, im: im, cred: creditoPeixes(["tainha"]) }; }); },
    est: function(){ return "info"; },
    titulo: function(){ return "A tainha tá chegando"; },
    frases: function(){ return ["A tainha tá chegando", "Prepara a tarrafa", "Bora atrás da tainha?"]; },
    vivo: function(){ return "Previsão " + hh(Date.now()); },
    texto: function(){ return "Corrida da tainha provável em Ubatuba! Previsão do app Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top); y = gancho(o, D.t ? D.t.tit : "Ubatuba", y, 1);
      var cy = y + 230, dx = AN.t > 50 ? 0 : (1 - pk(2, 0.9)) * -180;
      entra(c, 2, function(){ c.save(); c.translate(dx, 0); palco(c, D.im, W / 2, cy, 900, rgba(P.ar, 0.3)); c.restore(); });
      var yc = cy + 260; fnt(c, 32, 600); var lin = quebra(c, D.t ? D.t.txt : "", W - 240).slice(0, Math.max(1, Math.floor((L.fim - yc - 60) / 44)));
      if(lin.length && lin[0]) entra(c, 3, function(){ vidro(o, 80, yc, W - 160, 60 + lin.length * 44); lin.forEach(function(t, i){ tx(c, t, 120, yc + 62 + i * 44, 32, P.fg, 600); }); });
      rodape(o, { aviso: "Previsão pela frente fria e pela água. Pesque dentro das regras da época.", cta: "Aviso da tainha no app Pesca CF", cred: D.cred });
    } };
  M.semana = { nome: "Lua e maré da semana", ic: "moon", desc: "Sete dias de lua, maré e nota. Bom para salvar.", pode: function(){ return !!(st() && st().weather); },
    prep: function(){ var l = [], best = -1, bi = -1; for(var d = 0; d < 7; d++){ var r = resumoDia(d), a = dia0(d); l.push({ d: d, a: a, r: r, f: fase(a + 21 * 3600000) }); if(n(r.nota) && r.nota > best){ best = r.nota; bi = d; } } return { l: l, bi: bi }; },
    est: function(){ return "info"; },
    titulo: function(D){ return D.bi >= 0 ? "Melhor dia: " + nomeDia(D.bi) : "Lua e maré da semana"; },
    frases: function(D){ return [M.semana.titulo(D), "Lua e maré da semana", "Já marca a pescaria"]; },
    vivo: function(){ return "Atualizado " + hh(Date.now()); },
    texto: function(){ return "Lua, maré e pesca da semana em Ubatuba. Salve pra consultar!"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top); y = gancho(o, "Salve para consultar", y, 1);
      var hr = Math.min(116, Math.floor((L.fim - y - 30) / 7));
      entra(c, 1.5, function(){ vidro(o, 80, y, W - 160, hr * 7 + 24); });
      D.l.forEach(function(q, i){
        var yy = y + 12 + i * hr, dd = new Date(q.a), al = q.r.mares.filter(function(x){ return x.tipo === "alta"; }).map(function(x){ return hm(x.t); });
        entra(c, 2 + i * 0.6, function(){
          if(q.d === D.bi){ c.fillStyle = P.pilF; rr(c, 96, yy + 4, W - 192, hr - 8, 28); c.fill(); }
          tx(c, (q.d ? DIAS[dd.getDay()].slice(0, 3) : "hoje").toUpperCase(), 130, yy + hr / 2 - 2, 28, q.d === D.bi ? P.at : P.fg, 900);
          tx(c, dd.getDate() + "/" + (dd.getMonth() + 1), 130, yy + hr / 2 + 28, 22, P.f3, 700);
          lua(c, 300, yy + hr / 2, 28, q.f);
          tx(c, "cheia " + (al.join(" · ") || "--"), 360, yy + hr / 2 + 10, 27, P.f2, 700);
          if(n(q.r.nota)){ var cn = corNota(q.r.nota); c.fillStyle = cn; c.beginPath(); c.arc(W - 200, yy + hr / 2, 9, 0, TAU); c.fill(); tx(c, String(Math.round(q.r.nota)), W - 130, yy + hr / 2 + 12, 34, P.fg, 800, "right"); }
          else tx(c, "--", W - 130, yy + hr / 2 + 12, 30, P.f3, 700, "right");
        });
      });
      rodape(o, { aviso: "Marés aproximadas, calculadas pelo app. A nota soma maré, lua, mar e vento.", cta: "Previsão de 16 dias no app Pesca CF" });
    } };

  /* ================= gamificação: figurinhas, álbum, conquistas, carteirinha ================= */
  function alb(){ return CF.album.dados(); }
  function temAlb(){ try{ return alb().especies > 0; }catch(e){ return false; } }
  function ordemEsp(){ var D = alb(), l = D.Fl.slice().sort(function(a, b){ return a.ini - b.ini; }), o = {}; l.forEach(function(f, i){ o[f.pid] = i + 1; }); return o; }
  function ultimaFig(){ var D = alb(); return D.Fl.slice().sort(function(a, b){ return Math.max(b.fotoT, b.ini) - Math.max(a.fotoT, a.ini); })[0] || null; }
  function corFig(f, p){ return f && f.br ? "#f2c45a" : f && f.nv ? CF.album.NIVF[f.nv].c : RARC[p.r || 1]; }
  /* ícone do app (símbolo SVG da página) virando imagem para o canvas */
  function icone(ic, cor, w){ var s = document.getElementById("i-" + ic); if(!s) return Promise.resolve(null); return svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='" + (s.getAttribute("viewBox") || "0 0 24 24") + "' fill='none' stroke='" + cor + "' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>" + s.innerHTML + "</svg>", w || 240); }
  /* faixa de brilho que passa pela figurinha brilhante (no vídeo ela corre sem parar) */
  function reflexo(c, x, y, w, h, r, holo){ reflexoFaixa(c, x, y, w, h, r, ((AN.video ? AN.ph : 0.35) * 2) % 1, true, !!holo); }
  function cantoSeq(o){ var op = o.op; if(!op.idx || !op.tot) return; var c = o.c, P = o.P, s = op.idx + "/" + op.tot, w = larg(c, s, 22, 900) + 34;
    entra(c, 0, function(){ c.fillStyle = P.claro ? "rgba(12,29,36,.08)" : "rgba(0,0,0,.3)"; rr(c, W - 80 - w, o.L.hdr - 24, w, 48, 24); c.fill(); tx(c, s, W - 80 - w / 2, o.L.hdr + 8, 22, P.fg, 900, "center"); }); }
  /* a carta da figurinha: moldura pela raridade ou nível, foto, nome e número */
  function carta(o, q, x, y, w, h, k){
    var c = o.c, P = o.P, p = CFPeixes.porId[q.pid], f = q.f, cor = q.falta ? (P.claro ? "#b9c6ca" : "#33464c") : corFig(f, p), rad = Math.max(16, w * 0.07);
    entra(c, k, function(){
      c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = w * 0.08; c.shadowOffsetY = w * 0.03;
      var hc = HABC[p.hab[0]] || HABC.praia, g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, q.falta ? (P.claro ? "#e8eef0" : "#0e2229") : rgba(mixc(hc, [8, 30, 38], 0.5))); g.addColorStop(1, q.falta ? (P.claro ? "#dfe7ea" : "#0a1a20") : rgba(mixc(hc, [4, 16, 20], 0.82)));
      c.fillStyle = g; rr(c, x, y, w, h, rad); c.fill(); c.restore();
      c.strokeStyle = cor; c.lineWidth = Math.max(3, w * 0.018); rr(c, x + 2, y + 2, w - 4, h - 4, rad); c.stroke();
      var ih = h * 0.62, pad = w * 0.06;
      c.save(); rr(c, x + pad, y + pad, w - pad * 2, ih, rad * 0.6); c.clip();
      if(q.falta){ c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(x + pad, y + pad, w - pad * 2, ih); } else if(!q.cap) palcoPx(c, x + pad, y + pad, w - pad * 2, ih, 0, cor);
      if(q.cap) capa(c, q.cap, x + pad, y + pad, w - pad * 2, ih);
      else if(q.im){ var iw = (w - pad * 2) * 0.88, hh2 = iw * q.im.height / q.im.width; if(hh2 > ih * 0.85){ hh2 = ih * 0.85; iw = hh2 * q.im.width / q.im.height; } if(q.falta){ c.filter = "brightness(0)"; c.globalAlpha *= P.claro ? 0.22 : 0.5; } else sombraPx(c, w * 0.03); c.drawImage(q.im, x + (w - iw) / 2, y + pad + (ih - hh2) / 2, iw, hh2); c.filter = "none"; }
      c.restore();
      var tn = Math.max(14, w * 0.075), ny = y + pad + ih + tn * 1.5;
      if(q.falta) tx(c, "?", x + w / 2, ny + tn * 0.3, tn * 1.4, P.f3, 900, "center");
      else { tx(c, p.nome, x + w / 2, ny, ajusta(c, p.nome, w - pad * 2, tn, 800), "#fff", 800, "center"); tx(c, (q.num ? "Nº " + q.num + " · " : "") + RAR[p.r].toUpperCase(), x + w / 2, ny + tn * 1.15, Math.max(11, tn * 0.55), cor, 900, "center", null, 2); }
      var dd = CF.album.dificuldade(q.pid); anzois(c, x + w / 2, y + h - pad - tn * 0.35, tn * 0.8, dd.n, "center");
      if(f && !q.falta){ var tg = q.tag || "×" + f.q, tw = larg(c, tg, Math.max(12, tn * 0.6), 900) + tn; c.fillStyle = cor; rr(c, x + w - pad - tw, y + pad * 1.3, tw, tn * 1.2, tn * 0.6); c.fill(); tx(c, tg, x + w - pad - tw / 2, y + pad * 1.3 + tn * 0.85, Math.max(12, tn * 0.6), "#1a1206", 900, "center"); }
      if(f && f.br && !q.falta){ estrelaS(c, x + pad * 2.2, y + pad * 2.4, tn * 0.55, "#f2c45a"); reflexo(c, x, y, w, h, rad); }
    });
  }
  function fotosFig(pids, comCap){
    var D = alb();
    return Promise.all(pids.map(function(pid){ var f = D.F[pid]; return Promise.all([fotoPeixe(pid), comCap && f && f.foto ? fotoGet(f.foto).then(function(x){ return img(x ? x.data : null); }, function(){ return null; }) : null]); }));
  }

  /* ================= figurinha completa: frente com os dados do peixe, verso com dicas ================= */
  var HABC = { praia: [201, 166, 107], costao: [125, 134, 139], pier: [111, 138, 150], mangue: [79, 138, 94], barco: [42, 100, 150] };
  var HABI = { praia: ["sun", "Praia"], costao: ["mount", "Costão"], pier: ["anchor", "Píer"], mangue: ["leaf", "Rio"], barco: ["boat", "Barco"] };
  var DIFC = ["", "#8fd9cb", "#7fd38a", "#f2c45a", "#ff9f43", "#ff6b9a"];
  function anzolC(c, x, y, s, cor, cheio){
    c.save(); c.strokeStyle = cor; c.lineWidth = Math.max(2, s * 0.14); c.lineCap = "round"; c.globalAlpha *= cheio ? 1 : 0.28;
    c.beginPath(); c.arc(x, y - s * 0.42, s * 0.09, 0, TAU); c.stroke();
    c.beginPath(); c.moveTo(x, y - s * 0.33); c.lineTo(x, y + s * 0.12); c.arc(x - s * 0.22, y + s * 0.12, s * 0.22, 0, Math.PI, false); c.lineTo(x - s * 0.44, y - s * 0.05); c.lineTo(x - s * 0.32, y + s * 0.02); c.stroke(); c.restore();
  }
  function anzois(c, x, y, s, n, al){ var w = s * 0.9, x0 = al === "right" ? x - 5 * w : al === "center" ? x - 2.5 * w : x; for(var i = 0; i < 5; i++) anzolC(c, x0 + i * w + w * 0.6, y, s, DIFC[n] || "#fff", i < n); }
  function legalDe(pid){
    var p = CFPeixes.porId[pid] || {}, L = (typeof LEGAL_PEIXES !== "undefined" && LEGAL_PEIXES[pid]) || null;
    if((L && (L.n === "proibido" || L.n === "ameacado")) || p.grupo === "protegido") return { t: "Protegido: solte", cor: "#ff6b6b", solte: true };
    if(L && L.n === "tamanho") return { t: "Mínimo " + String(L.min).split(" · ")[0].replace(/^.*?: /, ""), cor: "#f2c45a" };
    if(L && L.n === "defeso") return { t: "Tem defeso", cor: "#f2b84b" };
    if((L && L.n === "cuidado") || p.grupo === "cuidado") return { t: "Cuidado ao pegar", cor: "#f2b84b" };
    return null;
  }
  function faixaTam(p){ var m = String(p.tam || "").replace(",", ".").match(/([\d.]+)\D+([\d.]+)\s*(cm|m)/); if(!m) return null; var k = m[3] === "m" ? 100 : 1; return [+m[1] * k, +m[2] * k]; }
  function slug(s){ return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, ""); }
  function prepCartaEd(pid, ed, v, un){ return prepCarta(pid, v).then(function(q){ if(ed && q.f && q.f.ed && q.f.ed[ed]) q.ed = ed; if(un && q.f && q.f.un && q.f.un[un]) q.un = un; return q; }); }
  function prepCarta(pid, v){
    var A = CF.album, D = A.dados(), f = D.F[pid] || null, p = CFPeixes.porId[pid], vv = v !== undefined && v !== null ? v : f ? f.v : 0;
    return Promise.all([fotoPeixe(pid, vv), costa(), f && f.foto ? fotoGet(f.foto).then(function(x){ return img(x ? x.data : null); }, function(){ return null; }) : null].concat(p.hab.slice(0, 4).map(function(h){ return HABI[h] ? icone(HABI[h][0], "#ffffff", 64) : null; }))).then(function(r){
      var ic = {}; p.hab.slice(0, 4).forEach(function(h, i){ ic[h] = r[3 + i]; });
      return Promise.resolve(null).then(function(){
      return { v: vv, pid: pid, p: p, f: f, im: r[0], cap: r[2], ic: ic, num: f ? ordemEsp()[pid] : 0, tot: CFPeixes.lista.length, dif: A.dificuldade(pid), lg: legalDe(pid) }; });
    });
  }
  /* textura de papel (ruído fino), feita uma vez */
  var PAPEL = null;
  function papel(c){ if(!PAPEL){ var cv = document.createElement("canvas"); cv.width = cv.height = 96; var g = cv.getContext("2d"), d = g.createImageData(96, 96); for(var i = 0; i < d.data.length; i += 4){ var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 14; } g.putImageData(d, 0, 0); PAPEL = cv; } return c.createPattern(PAPEL, "repeat"); }
  /* 12: moldura com desenho próprio para cada dificuldade: corda, rede, ondas, escamas e coroa */
  function bordaPts(x, y, w, h, rad, passo, fn){
    var lados = [[x + rad, y, x + w - rad, y, 0], [x + w, y + rad, x + w, y + h - rad, Math.PI / 2], [x + w - rad, y + h, x + rad, y + h, Math.PI], [x, y + h - rad, x, y + rad, -Math.PI / 2]];
    lados.forEach(function(L){ var len = Math.hypot(L[2] - L[0], L[3] - L[1]), n = Math.max(1, Math.floor(len / passo)); for(var i = 0; i <= n; i++){ var t = i / n; fn(L[0] + (L[2] - L[0]) * t, L[1] + (L[3] - L[1]) * t, L[4], i, n); } });
  }
  function ornamento(c, x, y, w, h, rad, u, n, cor){
    var m = 9 * u, X = x + m, Y = y + m, Wd = w - 2 * m, Hd = h - 2 * m, R = rad * 0.8;
    c.save(); c.strokeStyle = cor; c.fillStyle = cor; c.globalAlpha = 0.75;
    if(n <= 1){ c.lineWidth = 3 * u; c.setLineDash([9 * u, 5 * u]); rr(c, X, Y, Wd, Hd, R); c.stroke(); c.lineDashOffset = 7 * u; c.globalAlpha = 0.35; c.stroke(); c.setLineDash([]); }
    else if(n === 2){ c.lineWidth = 1.6 * u; bordaPts(X, Y, Wd, Hd, R, 16 * u, function(px, py, a){ c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.moveTo(-6 * u, -4 * u); c.lineTo(6 * u, 4 * u); c.moveTo(-6 * u, 4 * u); c.lineTo(6 * u, -4 * u); c.stroke(); c.restore(); }); }
    else if(n === 3){ c.lineWidth = 2.4 * u; bordaPts(X, Y, Wd, Hd, R, 22 * u, function(px, py, a){ c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.moveTo(-11 * u, 0); c.quadraticCurveTo(-5.5 * u, -6 * u, 0, 0); c.quadraticCurveTo(5.5 * u, 6 * u, 11 * u, 0); c.stroke(); c.restore(); }); }
    else if(n === 4){ c.lineWidth = 1.8 * u; bordaPts(X, Y, Wd, Hd, R, 14 * u, function(px, py, a){ c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.arc(0, -2 * u, 7 * u, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.restore(); }); }
    else { c.lineWidth = 2 * u; rr(c, X, Y, Wd, Hd, R); c.stroke(); c.globalAlpha = 1; var cx = x + w / 2, cy = y + 4 * u, k = 1.1 * u; c.beginPath(); c.moveTo(cx - 30 * k, cy + 18 * k); c.lineTo(cx - 34 * k, cy - 8 * k); c.lineTo(cx - 16 * k, cy + 4 * k); c.lineTo(cx, cy - 16 * k); c.lineTo(cx + 16 * k, cy + 4 * k); c.lineTo(cx + 34 * k, cy - 8 * k); c.lineTo(cx + 30 * k, cy + 18 * k); c.closePath(); c.fill(); c.fillStyle = "#1a1206"; [-17, 0, 17].forEach(function(o){ c.beginPath(); c.arc(cx + o * k, cy + 10 * k, 3 * k, 0, TAU); c.fill(); }); }
    c.restore();
  }
  /* 7: reflexo em faixa diagonal que atravessa a carta (vídeo e imagens) */
  function reflexoFaixa(c, x, y, w, h, rad, pos, forte, holo){
    c.save(); rr(c, x, y, w, h, rad); c.clip(); c.globalCompositeOperation = "screen";
    var cx = x - w * 0.6 + pos * w * 2.2, g = c.createLinearGradient(cx - w * 0.45, y, cx + w * 0.45, y + h * 0.5), a = forte ? 0.32 : 0.12;
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.3, "rgba(255,255,255," + (a * 0.3) + ")"); g.addColorStop(0.5, "rgba(255,255,255," + a + ")"); g.addColorStop(0.7, "rgba(255,255,255," + (a * 0.3) + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
    if(holo){ var g2 = c.createLinearGradient(cx - w * 0.35, y, cx + w * 0.35, y + h * 0.5); ["rgba(255,90,170,0)", "rgba(255,90,170,.14)", "rgba(110,210,255,.16)", "rgba(255,230,120,.14)", "rgba(255,230,120,0)"].forEach(function(s, i){ g2.addColorStop(i / 4, s); }); c.fillStyle = g2; c.fillRect(x, y, w, h); }
    c.restore();
  }
  function fundoCarta(c, q, x, y, w, h, rad, u){
    var hc = HABC[q.p.hab[0]] || HABC.praia, g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
    g.addColorStop(0, rgba(mixc(hc, [10, 34, 42], 0.45))); g.addColorStop(0.5, rgba(mixc(hc, [6, 22, 28], 0.72))); g.addColorStop(1, rgba(mixc(hc, [3, 12, 16], 0.86)));
    c.save(); if(q.dif.n >= 5){ c.shadowColor = DIFC[5]; c.shadowBlur = 40 * u; } else { c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 30 * u; c.shadowOffsetY = 12 * u; }
    c.fillStyle = g; rr(c, x, y, w, h, rad); c.fill(); c.restore();
    var cor = q.un ? "#ffd36a" : q.ed ? CF.album.EDI[q.ed].c : q.f && q.f.br ? "#f2c45a" : DIFC[q.dif.n];
    if(q.ed){ c.save(); rr(c, x, y, w, h, rad); c.clip(); var ge = c.createRadialGradient(x + w / 2, y + h * 0.3, 10, x + w / 2, y + h * 0.3, h * 0.8); ge.addColorStop(0, rgba(hexRgb(cor), 0.28)); ge.addColorStop(1, rgba(hexRgb(cor), 0)); c.fillStyle = ge; c.fillRect(x, y, w, h);
      if(q.ed === "noite"){ for(var si = 0; si < 40; si++){ var sx0 = x + ((si * 97) % 100) / 100 * w, sy0 = y + ((si * 61) % 100) / 100 * h * 0.5; c.fillStyle = "rgba(255,255,255," + (0.25 + (si % 3) * 0.2) + ")"; c.beginPath(); c.arc(sx0, sy0, (1 + si % 2) * u * 1.6, 0, TAU); c.fill(); } }
      if(q.ed === "chuva"){ c.strokeStyle = "rgba(160,210,240,.22)"; c.lineWidth = 2 * u; for(var ri = 0; ri < 46; ri++){ var rx0 = x + ((ri * 53) % 100) / 100 * w, ry0 = y + ((ri * 37) % 100) / 100 * h; c.beginPath(); c.moveTo(rx0, ry0); c.lineTo(rx0 - 8 * u, ry0 + 26 * u); c.stroke(); } }
      if(q.ed === "mar"){ c.strokeStyle = "rgba(120,230,210,.2)"; c.lineWidth = 3 * u; for(var wi = 0; wi < 4; wi++){ c.beginPath(); for(var wx = 0; wx <= w; wx += 10 * u){ var wy = y + h * (0.62 + wi * 0.09) + Math.sin(wx / (40 * u) + wi) * 10 * u; if(wx) c.lineTo(x + wx, wy); else c.moveTo(x, wy); } c.stroke(); } }
      if(q.ed === "lua"){ c.fillStyle = "rgba(255,248,220,.16)"; c.beginPath(); c.arc(x + w * 0.78, y + h * 0.16, 90 * u, 0, TAU); c.fill(); }
      c.restore(); }
    c.save(); rr(c, x, y, w, h, rad); c.clip(); c.fillStyle = papel(c); c.fillRect(x, y, w, h);
    c.lineWidth = 3 * u; c.strokeStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.moveTo(x + 8 * u, y + h * 0.5); c.lineTo(x + 8 * u, y + rad); c.quadraticCurveTo(x + 8 * u, y + 8 * u, x + rad, y + 8 * u); c.lineTo(x + w * 0.5, y + 8 * u); c.stroke();
    c.strokeStyle = "rgba(0,0,0,.28)"; c.beginPath(); c.moveTo(x + w - 8 * u, y + h * 0.5); c.lineTo(x + w - 8 * u, y + h - rad); c.quadraticCurveTo(x + w - 8 * u, y + h - 8 * u, x + w - rad, y + h - 8 * u); c.lineTo(x + w * 0.5, y + h - 8 * u); c.stroke(); c.restore();
    c.strokeStyle = cor; c.lineWidth = 6 * u; rr(c, x + 3 * u, y + 3 * u, w - 6 * u, h - 6 * u, rad); c.stroke();
    ornamento(c, x, y, w, h, rad, u, q.dif.n, cor);
    if(q.dif.n >= 3){ c.globalAlpha = 0.5; c.lineWidth = 2 * u; rr(c, x + 14 * u, y + 14 * u, w - 28 * u, h - 28 * u, rad * 0.7); c.stroke(); c.globalAlpha = 1; }
    if(q.dif.n >= 4 || q.ed) [[x + 14 * u, y + 14 * u], [x + w - 14 * u, y + 14 * u], [x + 14 * u, y + h - 14 * u], [x + w - 14 * u, y + h - 14 * u]].forEach(function(o){ c.fillStyle = cor; c.save(); c.translate(o[0], o[1]); c.rotate(Math.PI / 4); c.fillRect(-9 * u, -9 * u, 18 * u, 18 * u); c.restore(); });
    return cor;
  }
  function frente(c, q, x, y, w, h){
    var u = w / 760, rad = 40 * u, p = q.p, f = q.f, cor = fundoCarta(c, q, x, y, w, h, rad, u), px = x + 34 * u, pw = w - 68 * u;
    /* número e dificuldade */
    var nT = q.num ? "Nº " + q.num : "Nº ?", nW = larg(c, nT, 40 * u, 900) + larg(c, "/" + q.tot, 20 * u, 800) + 44 * u;
    c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 10 * u; c.fillStyle = cor; rr(c, px - 6 * u, y + 38 * u, nW, 58 * u, 29 * u); c.fill(); c.restore();
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2 * u; rr(c, px - 1 * u, y + 43 * u, nW - 10 * u, 48 * u, 24 * u); c.stroke();
    tx(c, nT, px + 14 * u, y + 81 * u, 40 * u, "#10181b", 900); tx(c, "/" + q.tot, px + 18 * u + larg(c, nT, 40 * u, 900), y + 81 * u, 20 * u, "rgba(16,24,27,.7)", 800);
    anzois(c, x + w - 30 * u, y + 64 * u, 34 * u, q.dif.n, "right"); tx(c, q.dif.nome.toUpperCase(), x + w - 36 * u, y + 102 * u, 17 * u, DIFC[q.dif.n], 900, "right", null, 2 * u);
    /* foto: a sua captura, com a espécie no canto; sem foto, a espécie */
    var fy = y + 122 * u, fh = 380 * u;
    c.save(); rr(c, px, fy, pw, fh, 26 * u); c.clip(); if(!q.cap){ palcoPx(c, px, fy, pw, fh, 0, cor); c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 2 * u; rr(c, px + 1, fy + 1, pw - 2, fh - 2, 26 * u); c.stroke(); }
    if(q.cap){ capa(c, q.cap, px, fy, pw, fh); c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = rgba(hexRgb(cor), 0.45); c.fillRect(px, fy, pw, fh); c.restore();
      var vg = c.createRadialGradient(px + pw / 2, fy + fh * 0.45, Math.min(pw, fh) * 0.35, px + pw / 2, fy + fh * 0.45, Math.max(pw, fh) * 0.75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.5)"); c.fillStyle = vg; c.fillRect(px, fy, pw, fh); } else if(q.im){ var iw = pw * 0.86, ih = iw * q.im.height / q.im.width; if(ih > fh * 0.86){ ih = fh * 0.86; iw = ih * q.im.width / q.im.height; } sombraPx(c, 22 * u); c.drawImage(q.im, px + (pw - iw) / 2, fy + (fh - ih) / 2, iw, ih); }
    c.restore();
    if(q.cap && q.im){ var cr = 70 * u, cx2 = px + pw - cr - 14 * u, cy2 = fy + fh - cr - 14 * u; c.fillStyle = "rgba(6,22,28,.88)"; c.beginPath(); c.arc(cx2, cy2, cr, 0, TAU); c.fill(); c.strokeStyle = cor; c.lineWidth = 4 * u; c.stroke(); var iw2 = cr * 1.6, ih2 = iw2 * q.im.height / q.im.width; c.drawImage(q.im, cx2 - iw2 / 2, cy2 - ih2 / 2, iw2, ih2); }
    var tg = f ? (q.lg && q.lg.solte ? "SOLTO ×" + f.q : (f.nv ? CF.album.NIVF[f.nv].n.toUpperCase() + " " : "") + "×" + f.q) : "AINDA NÃO PEGUEI";
    var tw = larg(c, tg, 20 * u, 900) + 30 * u; c.fillStyle = f ? cor : "rgba(0,0,0,.55)"; rr(c, px + pw - tw - 14 * u, fy + 14 * u, tw, 40 * u, 20 * u); c.fill(); tx(c, tg, px + pw - tw / 2 - 14 * u, fy + 41 * u, 20 * u, f ? "#1a1206" : "#fff", 900, "center");
    if(f && f.br){ estrelaS(c, px + 34 * u, fy + 34 * u, 22 * u, "#f2c45a"); }
    if(q.ed){ var en = "EDIÇÃO " + CF.album.EDI[q.ed].n.toUpperCase(), ew = larg(c, en, 19 * u, 900, 2 * u) + 34 * u, ex = px + (f && f.br ? 66 : 14) * u; c.fillStyle = cor; rr(c, ex, fy + 14 * u, ew, 40 * u, 20 * u); c.fill(); tx(c, en, ex + 17 * u, fy + 41 * u, 19 * u, "#10161a", 900, "left", null, 2 * u); }
    else if(f && f.ed){ var ek = Object.keys(f.ed); ek.forEach(function(e, i){ c.fillStyle = CF.album.EDI[e].c; c.beginPath(); c.arc(px + (f.br ? 70 : 30) * u + i * 24 * u, fy + 34 * u, 8 * u, 0, TAU); c.fill(); c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 2 * u; c.stroke(); }); }
    /* foto rara */
    if(f && CF.album.fotoRara(q.pid, q.v)){ var fr = "FOTO RARA", fw = larg(c, fr, 16 * u, 900, 2 * u) + 30 * u, fy0 = fy + fh - 48 * u; c.save(); var gr = c.createLinearGradient(px + pw - fw - 14 * u, 0, px + pw - 14 * u, 0); gr.addColorStop(0, "#ff7ab6"); gr.addColorStop(0.5, "#8fd7ff"); gr.addColorStop(1, "#ffe27a"); c.fillStyle = gr; rr(c, px + pw - fw - 14 * u, fy0, fw, 34 * u, 17 * u); c.fill(); c.restore(); tx(c, fr, px + pw - fw / 2 - 14 * u, fy0 + 23 * u, 16 * u, "#10181b", 900, "center", null, 2 * u); }
    /* Única: faixa dourada 1 de 1 */
    if(f && q.un && CF.album.UNI[q.un]){ var uo = CF.album.UNI[q.un], ut = "ÚNICA · 1 DE 1", ut2 = uo.n.toUpperCase(), uw = Math.max(larg(c, ut, 15 * u, 900, 2 * u), larg(c, ut2, 20 * u, 900, 1 * u)) + 40 * u, ux = px + (pw - uw) / 2, uy = fy + 12 * u;
      c.save(); var gu = c.createLinearGradient(ux, uy, ux + uw, uy + 64 * u); gu.addColorStop(0, "#fff1b8"); gu.addColorStop(0.5, "#ffd36a"); gu.addColorStop(1, "#d99a2b"); c.fillStyle = gu; c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 12 * u; rr(c, ux, uy, uw, 64 * u, 16 * u); c.fill(); c.restore();
      tx(c, ut, ux + uw / 2, uy + 24 * u, 15 * u, "#6a4405", 900, "center", null, 2 * u); tx(c, ut2, ux + uw / 2, uy + 50 * u, 20 * u, "#2a1a02", 900, "center", null, 1 * u); }
    /* primeira juntos: borda dupla e os dois nomes; soltei: selo verde */
    if(f && f.juntos){ c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3 * u; rr(c, x + 12 * u, y + 12 * u, w - 24 * u, h - 24 * u, rad - 8 * u); c.stroke(); c.strokeStyle = cor; c.lineWidth = 2 * u; rr(c, x + 20 * u, y + 20 * u, w - 40 * u, h - 40 * u, rad - 14 * u); c.stroke();
      var jn = "JUNTOS: " + f.juntos.nomes.join(" & ").toUpperCase(), jw = Math.min(pw - 28 * u, larg(c, jn, 17 * u, 900, 2 * u) + 34 * u); c.fillStyle = "rgba(255,255,255,.92)"; rr(c, px + pw - jw - 14 * u, fy + 62 * u, jw, 36 * u, 18 * u); c.fill(); tx(c, jn, px + pw - jw / 2 - 14 * u, fy + 86 * u, ajusta(c, jn, jw - 24 * u, 17 * u, 900), "#0c1d24", 900, "center", null, 2 * u); }
    if(f && f.solto){ var sn = "SOLTEI " + f.solto, sw2 = larg(c, sn, 17 * u, 900, 2 * u) + 34 * u, sy = fy + (f.juntos ? 106 : 62) * u; c.fillStyle = "#3fbf7f"; rr(c, px + pw - sw2 - 14 * u, sy, sw2, 36 * u, 18 * u); c.fill(); tx(c, sn, px + pw - sw2 / 2 - 14 * u, sy + 24 * u, 17 * u, "#06221a", 900, "center", null, 2 * u); }
    /* carimbo com a data e a assinatura de quem pegou */
    if(f){ var dtC = q.un && f.un[q.un] ? f.un[q.un].t : q.ed && f.ed[q.ed] ? f.ed[q.ed].t : f.ini, dC = new Date(dtC), crr = 62 * u, ccx = px + crr + 20 * u, ccy = fy + fh - crr - 18 * u;
      c.save(); c.translate(ccx, ccy); c.rotate(-0.22); c.globalAlpha = 0.9; c.fillStyle = "rgba(8,20,26,.55)"; c.beginPath(); c.arc(0, 0, crr, 0, TAU); c.fill();
      c.strokeStyle = cor; c.lineWidth = 3 * u; c.setLineDash([6 * u, 4 * u]); c.beginPath(); c.arc(0, 0, crr - 4 * u, 0, TAU); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(0, 0, crr - 14 * u, 0, TAU); c.stroke();
      tx(c, "UBATUBA", 0, -18 * u, 13 * u, cor, 900, "center", null, 2 * u); tx(c, String(dC.getDate()).padStart(2, "0") + "/" + String(dC.getMonth() + 1).padStart(2, "0"), 0, 10 * u, 26 * u, "#fff", 900, "center"); tx(c, String(dC.getFullYear()), 0, 32 * u, 15 * u, cor, 900, "center", null, 2 * u); c.restore();
      var qn = q.un && f.un[q.un] && f.un[q.un].quem && f.un[q.un].quem.indexOf(" e ") < 0 ? f.un[q.un].quem : Object.keys(f.quem).sort(function(a, b){ return f.quem[b] - f.quem[a]; })[0];
      if(qn){ c.save(); c.translate(ccx + crr + 14 * u, ccy + 30 * u); c.rotate(-0.08); c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = 8 * u; tx(c, qn, 0, 0, 40 * u, "#fff", 700, "left", "'CF Playfair', serif"); c.shadowBlur = 0; c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2 * u; var lw0 = larg(c, qn, 40 * u, 700, null, "'CF Playfair', serif"); c.beginPath(); c.moveTo(-4 * u, 10 * u); c.quadraticCurveTo(lw0 * 0.5, 18 * u, lw0 + 12 * u, 4 * u); c.stroke(); c.restore(); } }
    /* nome */
    var ny = fy + fh + 62 * u; tx(c, p.nome, px, ny, ajusta(c, p.nome, pw, 54 * u, 800), "#fff", 800);
    tx(c, p.sci || "", px, ny + 34 * u, ajusta(c, p.sci || "", pw, 23 * u, 600), "rgba(255,255,255,.75)", 600, "left", "'CF Playfair', serif");
    if(p.outros) tx(c, "Também: " + p.outros, px, ny + 62 * u, ajusta(c, "Também: " + p.outros, pw, 18 * u, 700), "rgba(255,255,255,.55)", 700);
    /* ambientes */
    var hy = ny + 100 * u, hx = px;
    p.hab.slice(0, 4).forEach(function(hb){ var lb = HABI[hb] ? HABI[hb][1] : hb, bw = larg(c, lb, 18 * u, 800) + 62 * u; c.fillStyle = "rgba(255,255,255,.1)"; rr(c, hx, hy - 22 * u, bw, 44 * u, 22 * u); c.fill(); if(q.ic[hb]) c.drawImage(q.ic[hb], hx + 10 * u, hy - 14 * u, 28 * u, 28 * u); tx(c, lb, hx + 44 * u, hy + 7 * u, 18 * u, "#fff", 800); hx += bw + 10 * u; });
    if(q.lg){ var lw = larg(c, q.lg.t, 18 * u, 900) + 28 * u; if(hx + lw <= px + pw){ c.fillStyle = q.lg.cor; rr(c, hx, hy - 22 * u, lw, 44 * u, 22 * u); c.fill(); tx(c, q.lg.t, hx + 14 * u, hy + 7 * u, 18 * u, "#1a1206", 900); } }
    /* régua de tamanho com o seu maior */
    var fx = faixaTam(p), ry = hy + 66 * u;
    if(fx){ var mx2 = Math.max(fx[1] * 1.2, f && f.tam ? f.tam * 1.1 : 0), sx = function(v){ return px + pw * Math.min(1, v / mx2); };
      rot(c, "tamanho", px, ry, "rgba(255,255,255,.55)", "left", 15 * u); tx(c, String(p.tam).replace(/\s*\(.*\)/, ""), px + pw, ry, 17 * u, "rgba(255,255,255,.75)", 800, "right");
      c.fillStyle = "rgba(255,255,255,.12)"; rr(c, px, ry + 14 * u, pw, 14 * u, 7 * u); c.fill(); c.fillStyle = cor; rr(c, sx(fx[0]), ry + 14 * u, Math.max(14 * u, sx(fx[1]) - sx(fx[0])), 14 * u, 7 * u); c.fill();
      if(f && f.tam){ var mk = sx(f.tam); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(mk, ry + 30 * u); c.lineTo(mk - 10 * u, ry + 44 * u); c.lineTo(mk + 10 * u, ry + 44 * u); c.closePath(); c.fill(); var mt = "seu: " + Math.round(f.tam) + " cm"; tx(c, mt, Math.min(px + pw - larg(c, mt, 17 * u, 900) / 2, Math.max(px + larg(c, mt, 17 * u, 900) / 2, mk)), ry + 64 * u, 17 * u, "#fff", 900, "center"); } }
    /* meses */
    var my = ry + (fx ? 92 : 0) * u, mw = pw / 12, MS = "JFMAMJJASOND", hoje = new Date().getMonth() + 1;
    rot(c, "melhor época", px, my, "rgba(255,255,255,.55)", "left", 15 * u);
    for(var i = 0; i < 12; i++){ var on = (p.meses || []).indexOf(i + 1) >= 0, bx = px + i * mw; c.fillStyle = on ? rgba(hexRgb(cor), 0.9) : "rgba(255,255,255,.08)"; rr(c, bx + 2 * u, my + 12 * u, mw - 4 * u, 34 * u, 8 * u); c.fill(); if(i + 1 === hoje){ c.strokeStyle = "#fff"; c.lineWidth = 2.5 * u; rr(c, bx + 2 * u, my + 12 * u, mw - 4 * u, 34 * u, 8 * u); c.stroke(); } tx(c, MS[i], bx + mw / 2, my + 36 * u, 16 * u, on ? "#1a1206" : "rgba(255,255,255,.45)", 900, "center"); }
    /* isca */
    var iy = my + 84 * u, isc = "Isca: " + (p.isca || "").replace(/\.$/, ""); fnt(c, 19 * u, 700); var il = quebra(c, isc, pw).slice(0, 2); il.forEach(function(t, k){ tx(c, t, px, iy + k * 25 * u, 19 * u, "rgba(255,255,255,.85)", 700); });
    /* a sua história com o peixe */
    var hy2 = y + h - 108 * u; c.fillStyle = "rgba(0,0,0,.28)"; rr(c, x + 20 * u, hy2, w - 40 * u, 88 * u, 22 * u); c.fill();
    if(f){ var qm = Object.keys(f.quem).sort(function(a, b){ return f.quem[b] - f.quem[a]; }).slice(0, 2).map(function(k){ return k + " " + f.quem[k]; }).join(" · ");
      var l1 = "×" + f.q + (qm ? " · " + qm : "") + (f.peso ? " · maior " + fmtNum(f.peso, 2) + " kg" : f.tam ? " · maior " + Math.round(f.tam) + " cm" : "");
      var dt = function(t){ var d = new Date(t); return d.getDate() + "/" + (d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); };
      var l2 = "1ª " + dt(f.ini) + (f.ult && f.n > 1 ? " · última " + dt(f.ult) : "") + (f.ate ? " · " + f.ate + (f.ate > 1 ? " saídas" : " saída") + " até a 1ª" : "");
      tx(c, l1, x + w / 2, hy2 + 38 * u, ajusta(c, l1, w - 80 * u, 21 * u, 800), "#fff", 800, "center"); tx(c, l2, x + w / 2, hy2 + 70 * u, ajusta(c, l2, w - 80 * u, 18 * u, 700), "rgba(255,255,255,.7)", 700, "center"); }
    else tx(c, q.dif.porque ? q.dif.porque.split(";")[0] : "Ainda não está no álbum", x + w / 2, hy2 + 54 * u, ajusta(c, q.dif.porque ? q.dif.porque.split(";")[0] : "Ainda não está no álbum", w - 80 * u, 20 * u, 800), "#fff", 800, "center");
    if((f && f.br) || q.dif.n >= 5 || q.ed || q.un) reflexo(c, x, y, w, h, rad, true); else reflexoFaixa(c, x, y, w, h, rad, ((AN.video ? AN.ph : 0.35) * 2) % 1, false, false);
  }
  function verso(c, q, x, y, w, h){
    var u = w / 760, rad = 40 * u, p = q.p, f = q.f, cor = fundoCarta(c, q, x, y, w, h, rad, u), px = x + 40 * u, pw = w - 80 * u, yy = y + 74 * u;
    tx(c, (q.num ? "Nº " + q.num + " · " : "") + p.nome, px, yy, ajusta(c, (q.num ? "Nº " + q.num + " · " : "") + p.nome, pw - 200 * u, 36 * u, 900), "#fff", 900); anzois(c, x + w - 34 * u, yy - 12 * u, 28 * u, q.dif.n, "right");
    yy += 22 * u; c.fillStyle = rgba(hexRgb(cor), 0.6); c.fillRect(px, yy, pw, 3 * u); yy += 14 * u;
    var secs = [["Por que é " + q.dif.nome.toLowerCase(), q.dif.porque]];
    if(f && f.melhor){ var m = f.melhor, cd = [m.tam ? Math.round(m.tam) + " cm" : "", m.peso ? fmtNum(m.peso, 2) + " kg" : "", m.mare ? "maré " + String(m.mare).toLowerCase() : "", m.lua ? String(m.lua).toLowerCase() : "", m.hora ? m.hora.replace(":00", "h") : ""].filter(Boolean).join(" · "); if(cd) secs.push(["O seu melhor", cd + (f.ate ? ". Levou " + f.ate + (f.ate > 1 ? " saídas" : " saída") + " até o primeiro." : "")]); }
    secs = secs.concat([["Dica do caiçara", p.dica], ["Como diferenciar", p.difere], ["Onde achar", p.onde], ["Época", p.epoca], ["Na cozinha", p.cozinha], ["Curiosidade", p.sobre]]).filter(function(s){ return s[1]; });
    if(q.im){ var rh = 128 * u, ry0 = yy + 6 * u; c.fillStyle = "rgba(0,0,0,.3)"; rr(c, px, ry0, pw, rh, 18 * u); c.fill();
      c.save(); rr(c, px, ry0, pw, rh, 18 * u); c.clip(); c.strokeStyle = "rgba(120,220,255,.08)"; c.lineWidth = 1 * u; for(var gx2 = px; gx2 < px + pw; gx2 += 16 * u){ c.beginPath(); c.moveTo(gx2, ry0); c.lineTo(gx2, ry0 + rh); c.stroke(); } c.restore();
      var dw = pw * 0.6, dh = dw * q.im.height / q.im.width; if(dh > rh - 14 * u){ dh = rh - 14 * u; dw = dh * q.im.width / q.im.height; } var dx = px + (pw - dw) / 2, dy = ry0 + (rh - dh) / 2;
      /* raio-X sobre a foto real: negativo em tons de azul, com brilho nas bordas do corpo */
      var xr = document.createElement("canvas"); xr.width = Math.max(1, Math.round(dw)); xr.height = Math.max(1, Math.round(dh)); var xc = xr.getContext("2d");
      xc.filter = "grayscale(1) invert(1) contrast(1.7) brightness(1.05)"; xc.drawImage(q.im, 0, 0, xr.width, xr.height); xc.filter = "none";
      xc.globalCompositeOperation = "source-atop"; xc.fillStyle = "rgba(90,200,255,.38)"; xc.fillRect(0, 0, xr.width, xr.height);
      /* contorno do peixe pela transparência da foto: ponta da boca, topo da nadadeira e ponta da cauda */
      var bx0 = 0, bx1 = xr.width - 1, my0 = xr.height / 2, my1 = xr.height / 2, nx = xr.width * 0.45, ny = 0;
      try{ var dd = xc.getImageData(0, 0, xr.width, xr.height).data, W2 = xr.width, H2 = xr.height, col = function(xx){ var a = -1, b = -1; for(var yy2 = 0; yy2 < H2; yy2++){ if(dd[(yy2 * W2 + xx) * 4 + 3] > 60){ if(a < 0) a = yy2; b = yy2; } } return a < 0 ? null : [a, b]; };
        while(bx0 < W2 - 1 && !col(bx0)) bx0++; while(bx1 > 0 && !col(bx1)) bx1--; var c0 = col(bx0), c1 = col(bx1); if(c0) my0 = (c0[0] + c0[1]) / 2; if(c1) my1 = (c1[0] + c1[1]) / 2;
        ny = H2; for(var xx2 = Math.round(bx0 + (bx1 - bx0) * 0.3); xx2 < bx0 + (bx1 - bx0) * 0.7; xx2 += 2){ var cc = col(xx2); if(cc && cc[0] < ny){ ny = cc[0]; nx = xx2; } } }catch(e){}
      var kx = dw / xr.width, PT = { boca: [dx + bx0 * kx, dy + my0 * kx], nad: [dx + nx * kx, dy + ny * kx], cauda: [dx + bx1 * kx, dy + my1 * kx] };
      c.save(); c.shadowColor = "rgba(120,220,255,.8)"; c.shadowBlur = 14 * u; c.globalAlpha = 0.85; c.globalCompositeOperation = "screen"; c.drawImage(xr, dx, dy, dw, dh); c.restore();
      rot(c, "raio-x", px + 14 * u, ry0 + 24 * u, cor, "left", 14 * u);
      [["boca", PT.boca[0], PT.boca[1], px + 14 * u, ry0 + rh - 14 * u, "left"], ["nadadeira", PT.nad[0], PT.nad[1], px + pw * 0.5 + 120 * u, ry0 + 24 * u, "left"], ["cauda", PT.cauda[0], PT.cauda[1], px + pw - 14 * u, ry0 + rh - 14 * u, "right"]].forEach(function(L){ c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 1.5 * u; c.beginPath(); c.moveTo(L[1], L[2]); c.lineTo(L[0] === "nadadeira" ? L[3] - 6 * u : L[3] + (L[5] === "left" ? 30 : -30) * u, L[0] === "nadadeira" ? L[4] - 6 * u : L[4] - 8 * u); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(L[1], L[2], 3 * u, 0, TAU); c.fill(); tx(c, L[0], L[3], L[4], 14 * u, "rgba(255,255,255,.8)", 800, L[5]); });
      yy = ry0 + rh; }
    var tira = f ? 200 * u : 0, lim = y + h - 60 * u - tira;
    if(tira) tiraVerso(c, q, x + 30 * u, lim + 10 * u, w - 60 * u, tira - 20 * u, u, cor);
    secs.forEach(function(s){ if(yy + 80 * u > lim) return; yy += 34 * u; rot(c, s[0], px, yy, cor, "left", 17 * u); fnt(c, 22 * u, 600); var l = quebra(c, s[1], pw), cab = Math.max(1, Math.floor((lim - yy - 10 * u) / (29 * u))); l = l.slice(0, Math.min(4, cab)); l.forEach(function(t, k){ tx(c, t, px, yy + 32 * u + k * 29 * u, 22 * u, "rgba(255,255,255,.88)", 600); }); yy += 32 * u + (l.length - 1) * 29 * u + 12 * u; });
    tx(c, "Pesca CF · álbum de peixes de Ubatuba", x + w / 2, y + h - 30 * u, 16 * u, "rgba(255,255,255,.45)", 800, "center");
  }
  /* verso: o tamanho em palmos e as regiões da cidade onde já pegou (só a região, nunca o ponto) */
  function tiraVerso(c, q, x, y, w, h, u, cor){
    var f = q.f, mw = w * 0.42, rx = x + mw + 24 * u, rw = w - mw - 24 * u;
    c.fillStyle = "rgba(0,0,0,.25)"; rr(c, x, y, w, h, 20 * u); c.fill();
    /* mapa */
    rot(c, "onde já peguei", x + 16 * u, y + 30 * u, cor, "left", 15 * u);
    var my0 = y + 42 * u, mh0 = h - 54 * u, m = mascara("#2a4a52");
    if(m && typeof COSTA_UBA !== "undefined"){ var C = COSTA_UBA, pxl = (C.lo1 - C.lo0) / C.w, pyl = (C.la1 - C.la0) / C.h, ar = (REG.lo1 - REG.lo0) / (REG.la1 - REG.la0) * Math.cos(23.45 * Math.PI / 180), dw = Math.min(mw - 24 * u, mh0 * ar), dh = dw / ar, dx = x + 12 * u + (mw - 24 * u - dw) / 2, dy = my0 + (mh0 - dh) / 2;
      c.fillStyle = "rgba(20,70,85,.6)"; rr(c, dx, dy, dw, dh, 10 * u); c.fill();
      c.drawImage(m, (REG.lo0 - C.lo0) / pxl, (C.la1 - REG.la1) / pyl, (REG.lo1 - REG.lo0) / pxl, (REG.la1 - REG.la0) / pyl, dx, dy, dw, dh);
      ["Norte", "Centro", "Sul"].forEach(function(rg){ var ps = PRAIAS_AGUA.filter(function(P){ return P.reg === rg; }); if(!ps.length) return; var la = ps.reduce(function(s2, P){ return s2 + P.la; }, 0) / ps.length, lo = ps.reduce(function(s2, P){ return s2 + P.lo; }, 0) / ps.length, qx = dx + (lo - REG.lo0) / (REG.lo1 - REG.lo0) * dw, qy = dy + (REG.la1 - la) / (REG.la1 - REG.la0) * dh, on = f.regs && f.regs[rg];
        if(on){ var gg = c.createRadialGradient(qx, qy, 1, qx, qy, 34 * u); gg.addColorStop(0, rgba(hexRgb(cor), 0.75)); gg.addColorStop(1, rgba(hexRgb(cor), 0)); c.fillStyle = gg; c.beginPath(); c.arc(qx, qy, 34 * u, 0, TAU); c.fill(); }
        c.fillStyle = on ? "#fff" : "rgba(255,255,255,.3)"; c.beginPath(); c.arc(qx, qy, 6 * u, 0, TAU); c.fill(); tx(c, rg, qx + (rg === "Norte" ? -10 : 10) * u, qy + (rg === "Norte" ? -12 : 6) * u, 15 * u, on ? "#fff" : "rgba(255,255,255,.45)", 900, rg === "Norte" ? "right" : "left"); }); }
    /* palmos */
    var tam = f.tam || (f.melhor && f.melhor.tam) || 0, fx = faixaTam(q.p), ref = tam || (fx ? (fx[0] + fx[1]) / 2 : 0);
    rot(c, tam ? "o seu maior" : "tamanho comum", rx, y + 30 * u, cor, "left", 15 * u);
    if(ref){ var pal = ref / 20, txp = (tam ? Math.round(tam) + " cm" : Math.round(ref) + " cm") + " = " + fmtNum(pal, pal < 10 ? 1 : 0) + (pal >= 2 ? " palmos" : " palmo"); tx(c, txp, rx, y + 64 * u, ajusta(c, txp, rw - 10 * u, 24 * u, 900), "#fff", 900);
      var n2 = Math.min(12, Math.ceil(pal)), pw2 = Math.min(42 * u, (rw - 10 * u) / Math.max(4, n2)); for(var i = 0; i < n2; i++){ var fr = Math.min(1, pal - i), bx = rx + i * pw2, by = y + 86 * u; c.save(); c.globalAlpha = 0.9; c.fillStyle = rgba(hexRgb(cor), 0.25); rr(c, bx + 2 * u, by, pw2 - 4 * u, 46 * u, 8 * u); c.fill(); c.fillStyle = cor; rr(c, bx + 2 * u, by, (pw2 - 4 * u) * fr, 46 * u, 8 * u); c.fill(); c.restore(); }
      if(f.hist && f.hist.length >= 2){ var Hs = f.hist.slice(-10), hm = Math.max.apply(null, Hs.map(function(z){ return z[1]; })), hn = Math.min.apply(null, Hs.map(function(z){ return z[1]; })), gx0 = rx + 4 * u, gw = rw - 20 * u, gy0 = y + 146 * u, gh = 36 * u;
        tx(c, "evolução", gx0, gy0 - 2 * u, 13 * u, "rgba(255,255,255,.55)", 800); c.strokeStyle = cor; c.lineWidth = 3 * u; c.beginPath();
        Hs.forEach(function(z, i){ var qx = gx0 + 70 * u + i * (gw - 70 * u) / (Hs.length - 1), qy = gy0 + gh - 6 * u - (hm === hn ? 0.5 : (z[1] - hn) / (hm - hn)) * (gh - 10 * u) - 14 * u; if(i) c.lineTo(qx, qy); else c.moveTo(qx, qy); }); c.stroke();
        Hs.forEach(function(z, i){ var qx = gx0 + 70 * u + i * (gw - 70 * u) / (Hs.length - 1), qy = gy0 + gh - 6 * u - (hm === hn ? 0.5 : (z[1] - hn) / (hm - hn)) * (gh - 10 * u) - 14 * u; c.fillStyle = "#fff"; c.beginPath(); c.arc(qx, qy, 4 * u, 0, TAU); c.fill(); }); }
      else tx(c, "1 palmo ≈ 20 cm · vara de 2 m = 10 palmos", rx, y + 160 * u, ajusta(c, "1 palmo ≈ 20 cm · vara de 2 m = 10 palmos", rw - 10 * u, 15 * u, 700), "rgba(255,255,255,.6)", 700); }
    else tx(c, "Anote o tamanho na próxima", rx, y + 64 * u, 19 * u, "rgba(255,255,255,.7)", 700);
  }
  /* desenha a carta virando (no vídeo: frente, gira, verso, gira de volta) */
  function cartaGira(c, q, x, y, w, h, lado){
    var ang = 0;
    if(AN.video){ var t = AN.ph; ang = t < 0.4 ? 0 : t < 0.5 ? (t - 0.4) / 0.1 * Math.PI : t < 0.88 ? Math.PI : t < 0.98 ? Math.PI + (t - 0.88) / 0.1 * Math.PI : TAU; }
    else if(lado === "verso") ang = Math.PI;
    var sx = Math.cos(ang), atras = sx < 0; c.save(); c.translate(x + w / 2, 0); c.scale(Math.max(0.02, Math.abs(sx)), 1); c.translate(-(x + w / 2), 0);
    if(atras) verso(c, q, x, y, w, h); else { frente(c, q, x, y, w, h); } c.restore();
  }
  /* imagem só da carta: adesivo PNG transparente ou quadrado 1:1 para carrossel */
  function cartaImg(pid, op){
    op = op || {};
    return prepCartaEd(pid, op.ed, op.v, op.un).then(function(q){
      var quad = op.fundo === "quadrado", cv = document.createElement("canvas"), c = cv.getContext("2d");
      if(quad){ cv.width = 1080; cv.height = 1080; var P = paleta("escuro", "info"), g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, rgba(mixc([11, 42, 51], hexRgb(DIFC[q.dif.n]), 0.18))); g.addColorStop(1, "#030d11"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);
        var h = 960, w = h / 1.4; AN.t = 99; AN.video = false; AN.ph = 0.35; (op.lado === "verso" ? verso : frente)(c, q, (1080 - w) / 2, 40, w, h);
        tx(c, "Pesca CF", 1040, 1060, 22, "rgba(255,255,255,.5)", 800, "right"); return cv.toDataURL("image/jpeg", 0.92); }
      var k = op.mini ? 0.4 : 1; cv.width = 820 * k; cv.height = 1148 * k; c.scale(k, k); AN.t = 99; AN.video = false; AN.ph = 0.35; (op.lado === "verso" ? verso : frente)(c, q, 30, 30, 760, 1064 + 24);
      return cv.toDataURL("image/png");
    });
  }

  /* página do álbum em alta resolução (2160 × 2880) para salvar ou imprimir */
  function paginaHD(i){
    var PG = CF.album.paginas(), pg = PG[i] || PG[0], D = alb();
    return Promise.all([fontes(), fotosFig(pg.l.map(function(p){ return p.id; }), false)]).then(function(r){
      var Wd = 2160, Hd = 2880, cv = document.createElement("canvas"); cv.width = Wd; cv.height = Hd; var c = cv.getContext("2d"), k = Wd / W, P = paleta("escuro", "info");
      var g = c.createLinearGradient(0, 0, 0, Hd); g.addColorStop(0, "#0d3340"); g.addColorStop(1, "#04131a"); c.fillStyle = g; c.fillRect(0, 0, Wd, Hd);
      c.setTransform(k, 0, 0, k, 0, 0); AN.t = 99; AN.video = false; AN.ph = 0.25;
      var o = { c: c, cv: cv, k: k, P: P, L: layout(false), op: {}, feed: false }, t = pg.l.filter(function(p){ return D.F[p.id]; }).length, Hk = Hd / k;
      tx(c, "Página " + pg.n, 70, 120, 70, "#fff", 800); tx(c, t + " de " + pg.l.length + " figurinhas · álbum " + D.especies + " de " + CFPeixes.lista.length, 70, 172, 30, "rgba(255,255,255,.7)", 700);
      if(t === pg.l.length){ var cw0 = larg(c, "PÁGINA COMPLETA", 26, 900, 3) + 50; c.fillStyle = "#f2c45a"; rr(c, W - 70 - cw0, 90, cw0, 54, 27); c.fill(); tx(c, "PÁGINA COMPLETA", W - 70 - cw0 / 2, 126, 26, "#1a1206", 900, "center", null, 3); }
      var gp = 22, cols = 3, rows = Math.ceil(pg.l.length / cols), cw = (W - 140 - gp * 2) / 3, chh = Math.min(cw * 1.36, (Hk - 300 - gp * (rows - 1)) / rows);
      pg.l.forEach(function(p, j){ var f = D.F[p.id]; carta(o, { pid: p.id, f: f, im: r[1][j][0], falta: !f, num: f ? ordemEsp()[p.id] : 0 }, 70 + (j % 3) * (cw + gp), 230 + Math.floor(j / 3) * (chh + gp), cw, chh, 0); });
      tx(c, "Pesca CF · álbum de peixes de Ubatuba · fotos: Wikimedia Commons e iNaturalist", W / 2, Hk - 40, 22, "rgba(255,255,255,.5)", 700, "center");
      return cv.toDataURL("image/jpeg", 0.92);
    });
  }
  /* 12: livro do ano: capa, páginas com as figurinhas do ano, recordes e contracapa (1080 × 1350 cada) */
  function livroAno(ano){
    var D = alb(), A = D.X.anos[ano]; if(!A) return Promise.reject("sem");
    var pids = Object.keys(A.pids).sort(function(a, b){ return (ordemEsp()[a] || 0) - (ordemEsp()[b] || 0); });
    return Promise.all([fontes(), fotosFig(pids, false)]).then(function(r){
      var ims = {}; pids.forEach(function(p, i){ ims[p] = r[1][i][0]; });
      var out = [], Wd = 1080, Hd = 1350, P = paleta("escuro", "ouro"), nova = function(){ var cv = document.createElement("canvas"); cv.width = Wd; cv.height = Hd; var c = cv.getContext("2d"), g = c.createLinearGradient(0, 0, 0, Hd); g.addColorStop(0, "#0d3340"); g.addColorStop(1, "#04131a"); c.fillStyle = g; c.fillRect(0, 0, Wd, Hd); AN.t = 99; AN.video = false; AN.ph = 0.25; return { c: c, cv: cv, k: 1, P: P, L: layout(true), op: {}, feed: true }; };
      var pe = function(o, n){ tx(o.c, "Pesca CF · livro de " + ano + (n ? " · " + n : ""), W / 2, Hd - 36, 20, "rgba(255,255,255,.45)", 700, "center"); out.push(o.cv.toDataURL("image/jpeg", 0.9)); };
      /* capa */
      var o = nova(), c = o.c; raios(c, W / 2, 560, W * 0.8, [242, 196, 90], 30);
      tx(c, "MEU ANO DE PESCA", W / 2, 200, 34, "#f2c45a", 900, "center", null, 6); tx(c, String(ano), W / 2, 380, 190, "#fff", 900, "center");
      var top3 = pids.slice().sort(function(a, b){ return CF.album.dificuldade(b).n - CF.album.dificuldade(a).n; }).slice(0, 3);
      top3.forEach(function(p, i){ var im = ims[p]; if(!im) return; var iw = 300, ih = iw * im.height / im.width, cx = W / 2 + (i - 1) * 320; c.save(); sombraPx(c, 20); c.drawImage(im, cx - iw / 2, 600 - ih / 2, iw, ih); c.restore(); });
      [[pids.length, "espécies"], [A.q, "peixes"], [Object.keys(A.saidas).length, "saídas"]].forEach(function(x, i){ var cx = W / 2 + (i - 1) * 300; tx(c, String(x[0]), cx, 860, 96, "#fff", 900, "center"); tx(c, x[1], cx, 910, 30, "rgba(255,255,255,.7)", 800, "center"); });
      if(A.maior){ var mp = CFPeixes.porId[A.maior.pid].nome, mt = "Maior do ano: " + mp + (A.maior.tam ? " de " + Math.round(A.maior.tam) + " cm" : "") + (A.maior.peso ? " · " + fmtNum(A.maior.peso, 1) + " kg" : ""); tx(c, mt, W / 2, 1030, ajusta(c, mt, W - 160, 36, 800), "#f2c45a", 800, "center"); }
      tx(c, "Álbum de peixes de Ubatuba", W / 2, 1120, 30, "rgba(255,255,255,.75)", 700, "center"); pe(o, "capa");
      /* páginas: 9 figurinhas cada */
      for(var i = 0; i < pids.length; i += 9){ o = nova(); c = o.c; var l = pids.slice(i, i + 9), gp = 20, chh = (Hd - 200 - 90 - gp * 2) / 3, cw = chh / 1.36, gx0 = (W - cw * 3 - gp * 2) / 2;
        tx(c, "Figurinhas de " + ano, 60, 110, 52, "#fff", 800); tx(c, (i + 1) + " a " + (i + l.length) + " de " + pids.length, 60, 156, 26, "rgba(255,255,255,.65)", 700);
        l.forEach(function(p, j){ carta(o, { pid: p, f: D.F[p], im: ims[p], falta: false, num: ordemEsp()[p] }, gx0 + (j % 3) * (cw + gp), 200 + Math.floor(j / 3) * (chh + gp), cw, chh, 0); });
        pe(o, "página " + (i / 9 + 1)); }
      /* recordes e contracapa */
      o = nova(); c = o.c; var X = D.X, rec = pids.map(function(p){ return D.F[p]; }).filter(function(f){ return f && (f.tam || f.peso); }).sort(function(a, b){ return (b.tam || 0) - (a.tam || 0); }).slice(0, 6);
      tx(c, "Recordes de " + ano, 60, 120, 56, "#fff", 800); var yy = 190;
      rec.forEach(function(f, j){ var p = CFPeixes.porId[f.pid], im = ims[f.pid], ry = yy + j * 112; c.fillStyle = "rgba(255,255,255,.06)"; rr(c, 60, ry, W - 120, 96, 24); c.fill(); if(im){ var iw = 150, ih = Math.min(80, iw * im.height / im.width); c.drawImage(im, 80, ry + 48 - ih / 2, ih * im.width / im.height, ih); } tx(c, p.nome, 260, ry + 58, 34, "#fff", 800); tx(c, [f.tam ? Math.round(f.tam) + " cm" : "", f.peso ? fmtNum(f.peso, 1) + " kg" : ""].filter(Boolean).join(" · "), W - 90, ry + 60, 32, "#f2c45a", 900, "right"); });
      yy += Math.max(1, rec.length) * 112 + 40; tx(c, "Contracapa", 60, yy, 40, "#fff", 800); yy += 30;
      var ic = X.iscaTop && window.CFIscas ? (CFIscas.lista.filter(function(x){ return x.id === X.iscaTop.k; })[0] || {}).nome : "";
      [[Math.round(X.mins / 60) + "h", "pescando"], [X.soltos, "devolvidos"], [D.edicoes, "edições"], [ic || "--", "melhor isca"], [X.mareTop ? X.mareTop.k : "--", "melhor maré"], [X.horaTop ? String(X.horaTop.k).padStart(2, "0") + "h" : "--", "melhor hora"]].forEach(function(x, j){ var bx = 60 + (j % 3) * ((W - 120) / 3), by = yy + Math.floor(j / 3) * 150; c.fillStyle = "rgba(255,255,255,.06)"; rr(c, bx + 6, by, (W - 120) / 3 - 12, 136, 24); c.fill(); var t0 = String(x[0]); tx(c, t0, bx + (W - 120) / 6, by + 70, ajusta(c, t0, (W - 120) / 3 - 40, 46, 900), "#fff", 900, "center"); tx(c, x[1], bx + (W - 120) / 6, by + 108, 24, "rgba(255,255,255,.65)", 700, "center"); });
      pe(o, "recordes");
      return out;
    });
  }
  /* folhas A4 (300 dpi) com as figurinhas que você tem, 9 por folha, com marcas de corte */
  function folhaA4(){
    var l = alb().Fl.slice().sort(function(a, b){ return (ordemEsp()[a.pid] || 0) - (ordemEsp()[b.pid] || 0); });
    return l.reduce(function(pr, f){ return pr.then(function(out){ return cartaImg(f.pid, {}).then(function(d){ return img(d).then(function(im){ out.push(im); return out; }); }, function(){ return out; }); }); }, Promise.resolve([])).then(function(ims){
      var folhas = [], PW = 2480, PH = 3508, cw = 744, chh = 1039, mx = (PW - cw * 3) / 2, my = (PH - chh * 3) / 2 - 40;
      for(var i = 0; i < ims.length; i += 9){
        var cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; var c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, PW, PH);
        ims.slice(i, i + 9).forEach(function(im, j){ var x = mx + (j % 3) * cw, y = my + Math.floor(j / 3) * chh; c.drawImage(im, 30, 30, 760, 1088, x, y, cw, chh); });
        c.strokeStyle = "#999"; c.lineWidth = 2; c.setLineDash([18, 14]);
        for(var a = 0; a <= 3; a++){ c.beginPath(); c.moveTo(mx + a * cw, my - 50); c.lineTo(mx + a * cw, my + chh * 3 + 50); c.stroke(); c.beginPath(); c.moveTo(mx - 50, my + a * chh); c.lineTo(mx + cw * 3 + 50, my + a * chh); c.stroke(); }
        c.setLineDash([]); tx(c, "Pesca CF · figurinhas para recortar · folha " + (i / 9 + 1) + " de " + Math.ceil(ims.length / 9) + " · imprima em A4, tamanho real (100%): cada carta sai com 6,3 × 8,8 cm", PW / 2, PH - 90, 34, "#666", 700, "center");
        folhas.push(cv.toDataURL("image/jpeg", 0.9));
      }
      return folhas;
    });
  }
  M.figurinha = { extraTitulo: function(D){ return "O verso: dicas do " + D.p.nome.toLowerCase(); }, extra: function(o, D){ var c = o.c, L = o.L, y = titulo(o, L.top), ch = L.fim + 60 - y, cw = ch / 1.4; if(cw > W - 160){ cw = W - 160; ch = cw * 1.4; } entra(c, 1, function(){ verso(c, D, (W - cw) / 2, y, cw, ch); }); rodape(o, { cta: "Monte o seu álbum no app Pesca CF" }); }, nome: "Figurinha do peixe", ic: "fish", desc: "Card de colecionador: dados do peixe, dificuldade e a sua história.", feed: true, pode: temAlb,
    prep: function(op){ var D = alb(), f = op.pid && D.F[op.pid] ? D.F[op.pid] : ultimaFig(); if(!f) return Promise.reject("sem");
      return prepCartaEd(f.pid, op.ed, undefined, op.un).then(function(q){ q.estreia = f.n === 1 && Date.now() - f.ini < 14 * 864e5; q.cred = !q.cap && window.CFPeixesFotos && CFPeixesFotos[f.pid] ? creditoPeixes([f.pid]) : ""; return q; }); },
    est: function(D){ return D.f && (D.f.br || D.dif.n >= 4) ? "ouro" : "info"; },
    titulo: function(D){ var n = D.p.nome.toLowerCase(); if(D.ed) return CF.album.EDI[D.ed].n + ": " + n; return D.estreia ? "Meu primeiro " + n + "!" : D.f.br ? "Figurinha brilhante: " + n : "Figurinha: " + n; },
    frases: function(D){ return [M.figurinha.titulo(D), D.dif.n + (D.dif.n > 1 ? " anzóis" : " anzol") + ": " + D.dif.nome.toLowerCase(), "Mais uma no álbum", "Quem tem essa?"]; },
    vivo: function(D){ return D.f.br ? "Brilhante" : D.estreia ? "Estreia" : D.dif.nome; },
    tags: function(D){ return ["#" + slug(D.p.nome), "#albumdepeixes"]; },
    texto: function(op, D){ var p = D.p; return (D.estreia ? "Meu primeiro " + p.nome.toLowerCase() + "!" : "Figurinha de " + p.nome.toLowerCase() + " no meu álbum.") + " Dificuldade: " + D.dif.n + " de 5 (" + D.dif.nome.toLowerCase() + ")" + (D.dif.porque ? ", " + D.dif.porque.split(";")[0].toLowerCase() : "") + ". Já são " + D.f.q + "." + (p.tam ? " Tamanho da espécie: " + p.tam + "." : "") + (D.lg ? " " + D.lg.t + "." : ""); },
    opcoes: [],
    cont: function(o, D){
      var c = o.c, L = o.L, y = titulo(o, L.top), sl = [], lado = o.op.lado || "frente";
      if(D.estreia) sl.push(["ESTREIA", o.P.a]); if(D.f.br) sl.push(["BRILHANTE", "#f2c45a"]);
      var ch = L.fim + 60 - y - (sl.length ? 70 : 0), cw = ch / 1.4; if(cw > W - 160){ cw = W - 160; ch = cw * 1.4; } var x = (W - cw) / 2;
      entra(c, 0.8, function(){ raios(c, W / 2, y + ch / 2, cw * 1.15, hexRgb(DIFC[D.dif.n]), 28); });
      entra(c, 1.2, function(){ cartaGira(c, D, x, y, cw, ch, lado); });
      var sx = x; sl.forEach(function(s, i){ sx += selo(o, s[0], sx, y + ch + 18, 2.4 + i * 0.2, s[1], "#1a1206") + 12; });
      if(D.estreia || D.f.br) confete(o);
      rodape(o, { cta: "Monte o seu álbum no app Pesca CF", cred: D.cred });
    } };

  M.figdia = { extraTitulo: function(D){ return "Como pegar " + D.p.nome.toLowerCase(); }, extra: function(o, D){ M.figurinha.extra(o, D); }, nome: "Figurinha do dia", ic: "sparkle", desc: "Um peixe da época, com dificuldade e dica. Igual para todo mundo hoje.", feed: true, pode: function(){ return !!CF.album; },
    prep: function(){ return prepCarta(CF.album.doDia()); },
    est: function(D){ return D.dif.n >= 4 ? "ouro" : "info"; },
    titulo: function(D){ return "Hoje é dia de " + D.p.nome.toLowerCase(); },
    frases: function(D){ return [M.figdia.titulo(D), "Figurinha do dia", D.f ? "Essa eu já tenho" : "Essa ainda me falta"]; },
    vivo: function(){ return "Figurinha do dia"; },
    tags: function(D){ return ["#" + slug(D.p.nome)]; },
    texto: function(op, D){ return "Figurinha do dia: " + D.p.nome + ". Dificuldade " + D.dif.n + " de 5. Dica: " + (D.p.dica || "") + " Isca: " + (D.p.isca || ""); },
    cont: function(o, D){
      var c = o.c, L = o.L, y = titulo(o, L.top); y = gancho(o, D.dif.n + (D.dif.n > 1 ? " anzóis · " : " anzol · ") + D.dif.nome + (D.f ? " · já tenho" : " · ainda falta"), y, 1);
      var ch = L.fim + 60 - y, cw = ch / 1.4; if(cw > W - 160){ cw = W - 160; ch = cw * 1.4; }
      entra(c, 1.4, function(){ cartaGira(c, D, (W - cw) / 2, y, cw, ch, o.op.lado); });
      rodape(o, { cta: "Uma figurinha nova por dia no app Pesca CF" });
    } };

  M.dificeis = { nome: "Meus peixes mais difíceis", ic: "target", desc: "As 5 figurinhas de maior dificuldade que você tem.", feed: true,
    pode: function(){ try{ return alb().especies >= 2; }catch(e){ return false; } },
    prep: function(){ var l = CF.album.dificeis().slice(0, 5); return Promise.all(l.map(function(f){ return fotoPeixe(f.pid); })).then(function(ims){ return { l: l, ims: ims }; }); },
    est: function(){ return "ouro"; },
    titulo: function(){ return "Meus peixes mais difíceis"; },
    frases: function(D){ return ["Meus peixes mais difíceis", "Top " + D.l.length + " de dificuldade", "Esse deu trabalho"]; },
    texto: function(op, D){ return "Meus peixes mais difíceis: " + D.l.map(function(f){ return CFPeixes.porId[f.pid].nome + " (" + f.dif.n + "/5)"; }).join(", ") + ". App Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, n = D.l.length, lh = Math.min(200, (L.fim - y) / n);
      D.l.forEach(function(f, i){ var yy = y + i * lh, p = CFPeixes.porId[f.pid], im = D.ims[i], hh3 = lh - 18;
        entra(c, 1.2 + i * 0.25, function(){
          vidro(o, 80, yy, W - 160, hh3, 30); palcoPx(c, 96, yy + 14, hh3 * 1.5 - 28, hh3 - 28, 20, DIFC[f.dif ? f.dif.n : 3], P.claro);
          if(im){ var iw = (hh3 * 1.5 - 28) * 0.85, ih = iw * im.height / im.width; if(ih > hh3 - 40){ ih = hh3 - 40; iw = ih * im.width / im.height; } c.save(); sombraPx(c, 10); c.drawImage(im, 96 + (hh3 * 1.5 - 28 - iw) / 2, yy + 14 + (hh3 - 28 - ih) / 2, iw, ih); c.restore(); }
          var tx0 = 96 + hh3 * 1.5; tx(c, (i + 1) + "º  " + p.nome, tx0, yy + hh3 * 0.36, ajusta(c, (i + 1) + "º  " + p.nome, W - 120 - tx0, 36, 800), P.fg, 800);
          anzois(c, tx0 - 6, yy + hh3 * 0.62, 30, f.dif.n, "left"); tx(c, f.dif.nome, tx0 + 150, yy + hh3 * 0.62 + 8, 22, DIFC[f.dif.n], 900);
          tx(c, (f.peso ? fmtNum(f.peso, 2) + " kg · " : f.tam ? Math.round(f.tam) + " cm · " : "") + "×" + f.q, tx0, yy + hh3 * 0.88, 21, P.f2, 700); }); });
      rodape(o, { aviso: "Dificuldade de 1 a 5 anzóis: raridade, onde vive, época e força do peixe.", cta: "Monte o seu álbum no app Pesca CF" });
    } };

  M.trocas = { nome: "Tenho e preciso", ic: "layers", desc: "As repetidas e as que faltam da época, como álbum de verdade.", feed: true,
    pode: function(){ try{ return alb().especies > 0; }catch(e){ return false; } },
    prep: function(){ var T = CF.album.trocas(), r = T.rep.slice(0, 5), f = T.falta.slice(0, 5); return Promise.all(r.map(function(x){ return fotoPeixe(x.pid); }).concat(f.map(function(p){ return fotoPeixe(p.id); }))).then(function(ims){ return { rep: r, falta: f, imR: ims.slice(0, r.length), imF: ims.slice(r.length) }; }); },
    est: function(){ return "info"; },
    titulo: function(){ return "Tenho repetida, preciso dessas"; },
    frases: function(){ return ["Tenho repetida, preciso dessas", "Quem me dá a dica?", "Bora trocar dica"]; },
    texto: function(op, D){ return "Tenho repetida: " + D.rep.map(function(f){ return CFPeixes.porId[f.pid].nome + " ×" + f.q; }).join(", ") + ". Preciso: " + D.falta.map(function(p){ return p.nome; }).join(", ") + ". Quem tem dica de onde pegar?"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, cw = (W - 160 - 24) / 2, rows = Math.max(D.rep.length, D.falta.length, 1), lh = Math.min(170, (L.fim - y - 70) / rows);
      [[D.rep, D.imR, "TENHO REPETIDA", true], [D.falta, D.imF, "PRECISO (DA ÉPOCA)", false]].forEach(function(col, j){ var x = 80 + j * (cw + 24);
        entra(c, 1 + j * 0.3, function(){ tx(c, col[2], x + 8, y + 24, 20, j ? P.at : "#f2c45a", 900, "left", null, 2); });
        if(!col[0].length) entra(c, 1.3, function(){ tx(c, j ? "Nada da época faltando" : "Nenhuma repetida ainda", x + 8, y + 80, 24, P.f3, 700); });
        col[0].forEach(function(it, i){ var yy = y + 50 + i * lh, pid = it.pid || it.id, p = CFPeixes.porId[pid], im = col[1][i];
          entra(c, 1.3 + j * 0.3 + i * 0.15, function(){ vidro(o, x, yy, cw, lh - 14, 24); if(col[3]) palcoPx(c, x + 12, yy + 12, lh * 0.95, lh - 38, 16, null, P.claro); else { c.fillStyle = "rgba(0,0,0,.25)"; rr(c, x + 12, yy + 12, lh * 0.95, lh - 38, 16); c.fill(); }
            if(im){ c.save(); if(!col[3]){ c.filter = "brightness(0)"; c.globalAlpha = 0.5; } else sombraPx(c, 8); var iw = lh * 0.85, ih = iw * im.height / im.width; if(ih > lh - 50){ ih = lh - 50; iw = ih * im.width / im.height; } c.drawImage(im, x + 12 + (lh * 0.95 - iw) / 2, yy + 12 + (lh - 38 - ih) / 2, iw, ih); c.restore(); }
            var tx0 = x + 24 + lh * 0.95; tx(c, p.nome, tx0, yy + lh * 0.38, ajusta(c, p.nome, cw - (tx0 - x) - 12, 28, 800), P.fg, 800);
            if(col[3]) tx(c, "×" + it.q, tx0, yy + lh * 0.7, 30, "#f2c45a", 300); else { var dd = CF.album.dificuldade(pid); anzois(c, tx0 - 6, yy + lh * 0.66, 22, dd.n, "left"); } }); }); });
      rodape(o, { cta: "Monte o seu álbum no app Pesca CF" });
    } };

  M.compara = { nome: "Comparar álbuns", ic: "users", desc: "O seu álbum lado a lado com o do seu par ou de quem pesca com você.", feed: true,
    pode: function(){ try{ return CF.album.turma().length > 0 && alb().especies > 0; }catch(e){ return false; } },
    prep: function(op){ var X = CF.album.comparar(op.amigo); if(!X) return Promise.reject("sem"); var eu = "Eu"; try{ eu = cfg.dono || nomeEu() || "Eu"; }catch(e){} X.eu = eu;
      var mostra = X.so_eu.slice(0, 4).concat(X.so_ele.slice(0, 4)); return Promise.all(mostra.map(fotoPeixe)).then(function(ims){ X.im = {}; mostra.forEach(function(p, i){ X.im[p] = ims[i]; }); return X; }); },
    est: function(){ return "info"; },
    titulo: function(D){ return D.eu + " × " + D.a.n; },
    frases: function(D){ return [D.eu + " × " + D.a.n, "Quem tem mais figurinha?", "Duelo de álbum"]; },
    texto: function(op, D){ return "Meu álbum × o de " + D.a.n + ": eu tenho " + D.so_eu.length + " que ele não tem, ele tem " + D.so_ele.length + " que eu não tenho, e " + D.ambos.length + " os dois têm."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, bw = (W - 160 - 40) / 3;
      [[D.so_eu.length, "só " + D.eu], [D.ambos.length, "os dois"], [D.so_ele.length, "só " + D.a.n]].forEach(function(v, i){ var x = 80 + i * (bw + 20); entra(c, 1 + i * 0.2, function(){ vidro(o, x, y, bw, 200, 30); tx(c, String(Math.round(conta(v[0], 1 + i * 0.2))), x + bw / 2, y + 120, 96, i === 1 ? P.at : P.fg, 300, "center"); tx(c, v[1], x + bw / 2, y + 172, ajusta(c, v[1], bw - 30, 22, 800), P.f2, 800, "center"); }); });
      var yy = y + 240, cw = (W - 160 - 24) / 2;
      [[D.so_eu, "Só eu tenho"], [D.so_ele, "Só " + D.a.n + " tem"]].forEach(function(col, j){ var x = 80 + j * (cw + 24);
        entra(c, 2 + j * 0.2, function(){ rot(c, col[1], x + 6, yy + 10, P.f3, "left", 18); col[0].slice(0, 4).forEach(function(p, i){ var by = yy + 30 + i * 96; palcoPx(c, x, by, 120, 80, 14, null, P.claro); var im = D.im[p]; if(im){ var iw = 104, ih = iw * im.height / im.width; if(ih > 70){ ih = 70; iw = ih * im.width / im.height; } c.save(); sombraPx(c, 6); c.drawImage(im, x + (120 - iw) / 2, by + (80 - ih) / 2, iw, ih); c.restore(); } tx(c, CFPeixes.porId[p].nome, x + 136, by + 50, ajusta(c, CFPeixes.porId[p].nome, cw - 140, 26, 800), P.fg, 800); }); }); });
      var dy = yy + 30 + 4 * 96 + 20;
      if(D.duelos.length && dy + 100 < L.fim){ entra(c, 3, function(){ rot(c, "Quem pegou o maior", 86, dy, P.f3, "left", 18); D.duelos.slice(0, Math.floor((L.fim - dy) / 56)).forEach(function(d, i){ var ry = dy + 44 + i * 56, a = d.eu.tam || d.eu.peso, b = d.ele.tam || d.ele.peso, un = d.eu.tam ? " cm" : " kg"; tx(c, CFPeixes.porId[d.pid].nome, 86, ry, 26, P.fg, 800); tx(c, fmtNum(a, d.eu.tam ? 0 : 2) + un + "  ×  " + fmtNum(b, d.eu.tam ? 0 : 2) + un, W - 86, ry, 26, a >= b ? P.at : P.f2, 800, "right"); }); }); }
      rodape(o, { aviso: "Conta pelo \"quem pegou\" de cada captura.", cta: "Monte o seu álbum no app Pesca CF" });
    } };

  M.album = { nome: "Página do álbum", ic: "grid", desc: "9 figurinhas por página: as que tem e as que faltam.", feed: true, pode: temAlb,
    prep: function(op){ var PG = CF.album.paginas(), D = alb(), i = op.pg !== undefined ? +op.pg : (function(){ var b = 0, bt = -1; PG.forEach(function(p, k){ var t = p.l.filter(function(q){ return D.F[q.id]; }).length; if(t > bt){ bt = t; b = k; } }); return b; })(), pg = PG[i] || PG[0];
      return fotosFig(pg.l.map(function(p){ return p.id; }), false).then(function(r){ return { pg: pg, i: i, D: D, ims: r.map(function(x){ return x[0]; }), t: pg.l.filter(function(p){ return D.F[p.id]; }).length, num: ordemEsp() }; }); },
    est: function(D){ return D.t >= D.pg.l.length ? "ouro" : "info"; },
    titulo: function(D){ return D.t >= D.pg.l.length ? "Completei a página " + D.pg.n + "!" : "Página " + D.pg.n + ": " + D.t + " de " + D.pg.l.length; },
    frases: function(D){ return [M.album.titulo(D), D.t >= D.pg.l.length ? "Página completa!" : "Faltam " + (D.pg.l.length - D.t) + " nessa página", "Meu álbum de peixes"]; },
    texto: function(op, D){ return "Página " + D.pg.n + " do meu álbum de peixes de Ubatuba: " + D.t + " de " + D.pg.l.length + ". No total, " + D.D.especies + " de " + CFPeixes.lista.length + "."; },
    cont: function(o, D){
      cantoSeq(o);
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), ok = D.t >= D.pg.l.length; y = gancho(o, ok ? "Página completa! +50 pontos" : "Álbum: " + D.D.especies + " de " + CFPeixes.lista.length + " figurinhas", y, 1);
      if(ok){ entra(c, 0.6, function(){ raios(c, W / 2, (y + L.fim) / 2, W * 0.7, [242, 196, 90], 36); }); confete(o); }
      var g = 16, cols = 3, rows = Math.ceil(D.pg.l.length / cols), cw = (W - 160 - g * (cols - 1)) / cols, chh = Math.min(cw * 1.32, (L.fim + 40 - y - g * (rows - 1)) / rows); cw = Math.min(cw, chh / 1.32);
      var x0 = (W - (cw * cols + g * (cols - 1))) / 2;
      D.pg.l.forEach(function(p, i){ var f = D.D.F[p.id]; carta(o, { pid: p.id, f: f, im: D.ims[i], falta: !f, num: f ? D.num[p.id] : 0 }, x0 + (i % cols) * (cw + g), y + Math.floor(i / cols) * (chh + g), cw, chh, 1.4 + i * 0.12); });
      rodape(o, { cta: "Monte o seu álbum no app Pesca CF", cred: "Fotos dos peixes: Wikimedia Commons e iNaturalist, licenças livres." });
    } };

  /* contagem para completar: a página que falta menos, com as que faltam em silhueta */
  M.faltam = { nome: "Falta pouco", ic: "flag", desc: "A página quase completa e as figurinhas que faltam.", feed: true, pode: function(){ return temAlb() && !!CF.album.quaseCompleta(alb().F); },
    prep: function(){ var Q = CF.album.quaseCompleta(alb().F); if(!Q) return Promise.reject("sem"); var mes = new Date().getMonth() + 1;
      return fotosFig(Q.falta.map(function(p){ return p.id; }), false).then(function(r){ return { Q: Q, ims: r.map(function(x){ return x[0]; }), ep: Q.falta.map(function(p){ return (p.meses || []).indexOf(mes) >= 0; }), D: alb() }; }); },
    est: function(D){ return D.Q.falta.length <= 2 ? "ouro" : "info"; },
    titulo: function(D){ var n = D.Q.falta.length; return "Falta" + (n > 1 ? "m " + n : " 1") + " para completar a página " + D.Q.pg.n; },
    frases: function(D){ return [M.faltam.titulo(D), "Quase lá!", "Só falta" + (D.Q.falta.length > 1 ? "m essas" : " essa")]; },
    texto: function(op, D){ return M.faltam.titulo(D) + " do meu álbum de peixes: " + D.Q.falta.map(function(p){ return p.nome.toLowerCase(); }).join(", ") + "."; },
    tags: function(D){ return D.Q.falta.slice(0, 3).map(function(p){ return "#" + slug(p.nome); }); },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, Q = D.Q, y = titulo(o, L.top), n = Q.falta.length, tot = Q.pg.l.length;
      y = gancho(o, Q.tem + " de " + tot + " na página · " + D.D.especies + " de " + CFPeixes.lista.length + " no álbum", y, 1);
      entra(c, 1, function(){ var bw = W - 160, seg = bw / tot; for(var i = 0; i < tot; i++){ c.fillStyle = i < Q.tem ? P.a : (P.claro ? "rgba(12,29,36,.1)" : "rgba(255,255,255,.12)"); rr(c, 80 + i * seg + 3, y, seg - 6, 26, 13); c.fill(); } });
      y += 70;
      var cols = n <= 2 ? n : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), g = 22, cw = (W - 160 - g * (cols - 1)) / cols, ch = Math.min(cw * 1.1, (L.fim - y - g * (rows - 1)) / rows); cw = Math.min(cw, ch / 0.9 + 40);
      var x0 = (W - (cw * cols + g * (cols - 1))) / 2;
      Q.falta.forEach(function(p, i){ var x = x0 + (i % cols) * (cw + g), yy = y + Math.floor(i / cols) * (ch + g), im = D.ims[i], d = CF.album.dificuldade(p.id);
        entra(c, 1.4 + i * 0.2, function(){ vidro(o, x, yy, cw, ch, 28); palcoPx(c, x + 12, yy + 12, cw - 24, ch * 0.58, 20, null, P.claro);
          if(im){ var iw = (cw - 24) * 0.84, ih = iw * im.height / im.width; if(ih > ch * 0.5){ ih = ch * 0.5; iw = ih * im.width / im.height; } c.save(); c.filter = "brightness(0)"; c.globalAlpha = P.claro ? 0.35 : 0.6; c.drawImage(im, x + (cw - iw) / 2, yy + 12 + (ch * 0.58 - ih) / 2, iw, ih); c.restore(); tx(c, "?", x + cw / 2, yy + 12 + ch * 0.29 + 26, 72, P.claro ? "rgba(12,29,36,.5)" : "rgba(255,255,255,.75)", 900, "center"); }
          var ny = yy + ch * 0.58 + 58; tx(c, p.nome, x + cw / 2, ny, ajusta(c, p.nome, cw - 30, 34, 800), P.fg, 800, "center"); anzois(c, x + cw / 2, ny + 44, 26, d.n, "center");
          tx(c, D.ep[i] ? "na época agora" : "fora de época", x + cw / 2, ny + 86, 22, D.ep[i] ? P.a : P.f3, 800, "center"); }); });
      rodape(o, { cta: "Monte o seu álbum no app Pesca CF" });
    } };
  M.variacoes = { nome: "Caça às variações", ic: "grid", desc: "Todas as variações de uma figurinha: as que tem e as que faltam em silhueta.", feed: true,
    pode: function(){ return temAlb(); },
    prep: function(op){ var D = alb(), f = op.pid && D.F[op.pid] ? D.F[op.pid] : D.Fl.slice().sort(function(a, b){ return b.q - a.q; })[0]; if(!f) return Promise.reject("sem");
      var l = CF.album.variacoes(f.pid, f), vs = [0]; l.forEach(function(x){ if(x.tipo === "foto") vs.push(x.v); });
      return Promise.all(vs.map(function(v){ return fotoPeixe(f.pid, v); })).then(function(ims){ var IM = {}; vs.forEach(function(v, i){ IM[v] = ims[i]; }); VUSADA[f.pid] = f.v || 0; return { pid: f.pid, p: CFPeixes.porId[f.pid], f: f, l: l, IM: IM, tem: l.filter(function(x){ return x.tem; }).length, cred: creditoPeixes([f.pid]) }; }); },
    est: function(D){ return D.l.some(function(x){ return x.tem && x.r === 4; }) ? "ouro" : "info"; },
    titulo: function(D){ return "Caça às variações: " + D.p.nome.toLowerCase(); },
    frases: function(D){ return [M.variacoes.titulo(D), D.tem + " de " + D.l.length + " variações", "Faltam " + (D.l.length - D.tem) + " para fechar o " + D.p.nome.toLowerCase()]; },
    texto: function(op, D){ return "Já tenho " + D.tem + " de " + D.l.length + " variações da figurinha de " + D.p.nome.toLowerCase() + ". As que faltam estão em silhueta."; },
    tags: function(D){ return ["#" + slug(D.p.nome), "#albumdepeixes"]; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), RR = CF.album.RAR;
      y = gancho(o, D.tem + " de " + D.l.length + " variações · dificuldade " + CF.album.dificuldade(D.pid).n + " de 5", y, 1);
      var n = D.l.length, cols = n > 16 ? 5 : 4, rows = Math.ceil(n / cols), g = 14, cw = (W - 120 - g * (cols - 1)) / cols, ch = Math.min(cw * 1.1, (L.fim - y - 10 - g * (rows - 1)) / rows), x0 = 60;
      D.l.forEach(function(x, i){ var xx = x0 + (i % cols) * (cw + g), yy = y + Math.floor(i / cols) * (ch + g), cor = RR[x.r].c, im = D.IM[x.tipo === "foto" ? x.v : x.tem ? D.f.v || 0 : 0] || D.IM[0], nm = x.sec ? "???" : x.n;
        entra(c, 1 + i * 0.05, function(){ vidro(o, xx, yy, cw, ch, 20); c.save(); c.strokeStyle = cor; c.globalAlpha = x.tem ? 1 : 0.5; c.lineWidth = x.tem ? 4 : 2; rr(c, xx + 2, yy + 2, cw - 4, ch - 4, 18); c.stroke(); c.restore();
          if(im){ var iw = cw * 0.86, ih = iw * im.height / im.width; if(ih > ch * 0.46){ ih = ch * 0.46; iw = ih * im.width / im.height; } c.save(); if(!x.tem){ c.filter = "brightness(0) drop-shadow(0 0 6px " + cor + ")"; c.globalAlpha = P.claro ? 0.5 : 0.85; } c.drawImage(im, xx + (cw - iw) / 2, yy + ch * 0.07 + (ch * 0.48 - ih) / 2, iw, ih); c.restore(); }
          var tn = 22; while(tn > 12 && larg(c, nm, tn, 800) > cw - 14) tn--; tx(c, nm, xx + cw / 2, yy + ch * 0.72, tn, x.tem ? P.fg : P.f3, 800, "center");
          tx(c, x.tem ? RR[x.r].n.toUpperCase() : "BLOQUEADA", xx + cw / 2, yy + ch * 0.89, 14, cor, 900, "center", null, 1); }); });
      rodape(o, { cta: "Monte o seu álbum no app Pesca CF", cred: D.cred });
    } };
  M.pacote = { nome: "Pacote da pescaria", ic: "layers", desc: "As figurinhas que vieram na última saída.", feed: true,
    pode: function(){ return !!saidaComPeixe(); },
    prep: function(op){ var r = saidaComPeixe(op.rid); if(!r) return Promise.reject("sem");
      var pids = []; (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p && CFPeixes.porId[p] && pids.indexOf(p) < 0) pids.push(p); });
      var A = CF.album.figs(r.id), B = alb().F;
      return fotosFig(pids.slice(0, 4), false).then(function(rs){ return { r: r, l: pids.slice(0, 4).map(function(p, i){ var a = A[p], b = B[p]; return { pid: p, f: b, im: rs[i][0], tag: !a ? "NOVA" : b.br && !a.br ? "BRILHANTE" : b.nv > a.nv ? CF.album.NIVF[b.nv].n.toUpperCase() : "×" + b.q, nova: !a }; }), n: pids.length, novas: pids.filter(function(p){ return !A[p]; }).length }; }); },
    est: function(D){ return D.novas ? "ouro" : "info"; },
    titulo: function(D){ return D.novas ? (D.novas > 1 ? D.novas + " figurinhas novas hoje" : "Figurinha nova hoje") : "Peguei " + D.n + (D.n > 1 ? " figurinhas hoje" : " figurinha hoje"); },
    frases: function(D){ return [M.pacote.titulo(D), "Abri o pacote da pescaria", "Álbum crescendo"]; },
    texto: function(op, D){ return M.pacote.titulo(D) + " no meu álbum de peixes de Ubatuba. App Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), d = new Date(D.r.data || D.r.ts); y = gancho(o, DIAS[d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1) + " · " + lugarTxt(D.r, o.op), y, 1);
      var n = D.l.length, g = 26, av = L.fim - y - 30, cw, chh, pos = [];
      if(n === 1){ chh = Math.min(av, 1000); cw = chh / 1.32; pos = [[(W - cw) / 2, y]]; }
      else if(n === 2){ cw = (W - 160 - g) / 2; chh = Math.min(cw * 1.32, av); cw = chh / 1.32; var x0 = (W - cw * 2 - g) / 2; pos = [[x0, y], [x0 + cw + g, y + 40]]; }
      else { chh = Math.min((av - g) / 2, (W - 160 - g) / 2 * 1.32); cw = chh / 1.32; var x1 = (W - cw * 2 - g) / 2; pos = [[x1, y], [x1 + cw + g, y], [x1, y + chh + g], [x1 + cw + g, y + chh + g]].slice(0, n); if(n === 3) pos[2][0] = (W - cw) / 2; }
      D.l.forEach(function(q, i){ carta(o, q, pos[i][0], pos[i][1], cw, chh, 1.3 + i * 0.35); });
      if(D.novas) confete(o);
      rodape(o, { cta: "Cada peixe vira figurinha no app Pesca CF" });
    } };
  function saidaComPeixe(rid){ var l = listRegs(); if(rid) return l.filter(function(r){ return r.id === rid; })[0] || null; return l.filter(function(r){ return (r.capturas || []).some(function(c){ return pidDe(c); }); })[0] || null; }

  /* selo, grupo, desafio, nível ou medalha: tudo vira o mesmo post de conquista */
  function conquistaDe(sel){
    var D = alb(), k = String(sel || "").split(":"), t = k[0], id = k.slice(1).join(":"), x;
    if(t === "s"){ x = D.S.filter(function(s){ return s.id === id; })[0]; if(x && x.nv) return { t: t, n: x.n, ic: x.ic, sub: x.max > 1 ? ["", "Bronze", "Prata", "Ouro"][x.nv] : "", txt: x.v + " " + x.txt, cor: NIVEL[Math.min(3, x.nv)][1] }; }
    if(t === "g"){ x = D.G.filter(function(g){ return g.id === id; })[0]; if(x && x.ok) return { t: t, n: x.n, ic: "fish", sub: "Grupo completo", txt: x.l.map(function(p){ return CFPeixes.porId[p].nome; }).join(" · "), cor: "#f2c45a", pids: x.l }; }
    if(t === "d"){ var fd = {}; try{ fd = JSON.parse(localStorage.getItem("cf_alb_des") || "{}"); }catch(e){} if(fd[id]){ var mes = id.charAt(0) === "m"; return { t: t, n: fd[id].n, ic: "flag", sub: mes ? "Desafio do mês" : "Desafio da estação", txt: mes ? "Os mesmos 3 desafios para todo mundo neste mês. E você?" : "Desafio da estação cumprido", cor: "#43C5B0" }; } }
    if(t === "n"){ var nv = D.nv; return { t: t, n: nv.n, ic: "star", sub: "Nível " + (nv.i + 1), txt: nv.xp + " pontos" + (nv.prox ? " · próximo: " + nv.prox : ""), cor: "#f2c45a", nivel: nv.i + 1 }; }
    if(t === "m"){ try{ x = medalhas().filter(function(m){ return m.m.id === id && m.ok; })[0]; }catch(e){} if(x) return { t: t, n: x.m.nome, ic: "medal", sub: "Medalha", txt: x.m.txt, cor: "#f2c45a" }; }
    return null;
  }
  function conquistas(){
    var D = alb(), l = [];
    D.S.forEach(function(s){ if(s.nv) l.push(["s:" + s.id, s.n]); }); D.G.forEach(function(g){ if(g.ok) l.push(["g:" + g.id, g.n]); });
    try{ medalhas().forEach(function(m){ if(m.ok) l.push(["m:" + m.m.id, m.m.nome]); }); }catch(e){}
    var fd = {}; try{ fd = JSON.parse(localStorage.getItem("cf_alb_des") || "{}"); }catch(e){} Object.keys(fd).sort(function(a, b){ return fd[b].t - fd[a].t; }).slice(0, 6).forEach(function(k){ l.push(["d:" + k, fd[k].n]); });
    if(D.nv.i > 0) l.unshift(["n:" + D.nv.i, D.nv.n]);
    return l;
  }
  M.conquista = { nome: "Conquista", ic: "medal", desc: "Selo, desafio, grupo completo ou nível novo.", feed: true,
    pode: function(){ try{ return conquistas().length > 0; }catch(e){ return false; } },
    prep: function(op){ var sel = op.sel || (conquistas()[0] || [])[0], q = conquistaDe(sel); if(!q) return Promise.reject("sem"); q.sel = sel;
      return Promise.all([icone(q.ic, "#1a1206", 260), q.pids ? fotosFig(q.pids.slice(0, 4), false) : null]).then(function(r){ q.icI = r[0]; q.ims = r[1] ? r[1].map(function(x){ return x[0]; }) : null; return q; }); },
    est: function(){ return "ouro"; },
    titulo: function(D){ return D.t === "n" ? "Subi para " + D.n + "!" : D.t === "g" ? "Completei: " + D.n : D.t === "d" ? "Desafio cumprido: " + D.n : D.t === "m" ? "Medalha: " + D.n : "Selo desbloqueado: " + D.n; },
    frases: function(D){ return [M.conquista.titulo(D), "Mais uma conquista", "Bora pra próxima"]; },
    texto: function(op, D){ return M.conquista.titulo(D) + " (" + D.txt + ") no app Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), rad = (o.feed ? 170 : 230) * (D.ims && D.ims.length ? 0.72 : 1), cx = W / 2, cy = y + rad + 40, cor = hexRgb(D.cor);
      entra(c, 1, function(){
        raios(c, cx, cy, rad * 2.4, cor, 30);
        var g = c.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, rad * 0.1, cx, cy, rad); g.addColorStop(0, rgba(mixc(cor, [255, 255, 255], 0.45))); g.addColorStop(1, D.cor);
        c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.fill(); c.restore();
        c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, rad - 20, 0, TAU); c.stroke();
        if(D.nivel) tx(c, String(D.nivel), cx, cy + rad * 0.38, rad * 1.05, "#1a1206", 300, "center");
        else if(D.icI){ var s = rad * 1.05; c.drawImage(D.icI, cx - s / 2, cy - s / 2, s, s); }
        reflexo(c, cx - rad, cy - rad, rad * 2, rad * 2, rad);
      });
      var yy = cy + rad + 60;
      if(D.sub) yy = gancho(o, D.sub, yy, 2, true) - 10;
      fnt(c, 30, 700); var nl = Math.min(3, quebra(c, D.txt, W - 220).length);
      entra(c, 2.4, function(){ tx(c, D.n, W / 2, yy + 60, ajusta(c, D.n, W - 160, 64, 800), P.fg, 800, "center"); par(c, D.txt, W / 2, yy + 120, W - 220, 30, P.f2, 700, 40, 3, "center"); });
      if(D.ims && D.ims.length){ var n = D.ims.length, y2 = yy + 120 + nl * 40 + 10, s2 = Math.min(200, (W - 160 - (n - 1) * 20) / n, L.fim + 40 - y2), x0 = (W - n * s2 - (n - 1) * 20) / 2;
        D.ims.forEach(function(im, i){ entra(c, 3 + i * 0.2, function(){ palcoPx(c, x0 + i * (s2 + 20), y2, s2, s2, 24, null, P.claro); if(im){ var iw = s2 * 0.86, ih = iw * im.height / im.width; c.save(); sombraPx(c, 8); c.drawImage(im, x0 + i * (s2 + 20) + (s2 - iw) / 2, y2 + (s2 - ih) / 2, iw, ih); c.restore(); } }); }); }
      confete(o);
      rodape(o, { cta: "Conquistas e desafios no app Pesca CF" });
    } };

  M.carteira = { nome: "Carteirinha de pescador", ic: "user", desc: "Seu nível, números, maior peixe e selos.", feed: true, pode: temAlb,
    prep: function(){ var D = alb(), fav = D.Fl.slice().sort(function(a, b){ return b.q - a.q; })[0], mai = D.Fl.slice().sort(function(a, b){ return (b.peso || 0) - (a.peso || 0) || (b.tam || 0) - (a.tam || 0); })[0], nome = "Pescador";
      try{ nome = cfg.dono || nomeEu() || nome; }catch(e){}
      var cab = null; try{ cab = cfg.dono && window.CFChar ? CFChar.cabeca(cfg.dono, look(cfg.dono)) : null; }catch(e){}
      var sl = D.S.filter(function(s){ return s.nv; }).slice(0, 6);
      return Promise.all([cab ? svg(cab, 300) : null, fav ? fotoPeixe(fav.pid) : null, mai && mai !== fav ? fotoPeixe(mai.pid) : null].concat(sl.map(function(s){ return icone(s.ic, NIVEL[Math.min(3, s.nv)][1], 90); }))).then(function(r){
        return { D: D, nome: nome, cab: r[0], fav: fav, favI: r[1], mai: mai, maiI: r[2] || r[1], sl: sl, slI: r.slice(3) }; }); },
    est: function(){ return "ouro"; },
    titulo: function(D){ return D.D.nv.n; },
    frases: function(D){ return [D.D.nv.n, "Minha carteirinha de pescador", "Pescador de Ubatuba"]; },
    texto: function(op, D){ return "Minha carteirinha de pescador no app Pesca CF: nível " + D.D.nv.n + ", " + D.D.especies + " espécies e " + D.D.peixes + " peixes. Monte a sua no app Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, A = D.D, y = L.top - 10, x = 80, w = W - 160, h = Math.min(L.fim - y, o.feed ? 980 : 1240);
      entra(c, 0.5, function(){
        c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 50; c.shadowOffsetY = 20; var g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "#0f3a44"); g.addColorStop(1, "#06171d"); c.fillStyle = g; rr(c, x, y, w, h, 44); c.fill(); c.restore();
        c.strokeStyle = "rgba(242,196,90,.7)"; c.lineWidth = 4; rr(c, x + 2, y + 2, w - 4, h - 4, 44); c.stroke();
        c.fillStyle = "rgba(242,196,90,.16)"; rr(c, x, y, w, 96, 44); c.fill(); c.fillRect(x, y + 50, w, 46);
        tx(c, "CARTEIRINHA DE PESCADOR", x + 44, y + 60, 26, "#f2c45a", 900, "left", null, 3); tx(c, "UBATUBA · SP", x + w - 44, y + 60, 22, "rgba(255,255,255,.6)", 800, "right", null, 2);
        var ay = y + 140, as = 200; c.save(); c.beginPath(); c.arc(x + 44 + as / 2, ay + as / 2, as / 2, 0, TAU); c.fillStyle = "rgba(255,255,255,.08)"; c.fill(); c.clip(); if(D.cab) c.drawImage(D.cab, x + 44, ay, as, as); else if(LOGO) c.drawImage(LOGO, x + 44, ay, as, as); c.restore();
        c.strokeStyle = "#f2c45a"; c.lineWidth = 6; c.beginPath(); c.arc(x + 44 + as / 2, ay + as / 2, as / 2 + 4, 0, TAU); c.stroke();
        var tx0 = x + 44 + as + 36; tx(c, D.nome, tx0, ay + 60, ajusta(c, D.nome, w - as - 130, 52, 800), "#fff", 800);
        tx(c, "Nível " + (A.nv.i + 1) + " · " + A.nv.n, tx0, ay + 106, ajusta(c, "Nível " + (A.nv.i + 1) + " · " + A.nv.n, w - as - 130, 30, 800), "#f2c45a", 800);
        var bw = w - as - 130; c.fillStyle = "rgba(255,255,255,.12)"; rr(c, tx0, ay + 136, bw, 16, 8); c.fill(); c.fillStyle = "#f2c45a"; rr(c, tx0, ay + 136, Math.max(16, bw * (A.nv.ate ? (A.xp - A.nv.de) / (A.nv.ate - A.nv.de) : 1) * traco(1)), 16, 8); c.fill();
        tx(c, A.xp + " pontos" + (A.nv.prox ? " · próximo: " + A.nv.prox : ""), tx0, ay + 186, 21, "rgba(255,255,255,.65)", 700);
        var gy = ay + as + 50, it = [[A.especies, "espécies"], [A.peixes, "peixes"], [A.saidas, "saídas"], [A.desbl, "lugares"], [A.brilhantes, "brilhantes"], [A.desafiosFeitos, "desafios"]], cw2 = (w - 88) / 3;
        it.forEach(function(v, i){ var cx = x + 44 + (i % 3) * cw2, yy = gy + Math.floor(i / 3) * 120; c.fillStyle = "rgba(255,255,255,.06)"; rr(c, cx + 6, yy, cw2 - 12, 104, 22); c.fill(); tx(c, String(Math.round(conta(v[0], 1.5))), cx + cw2 / 2, yy + 58, 46, "#fff", 300, "center"); rot(c, v[1], cx + cw2 / 2, yy + 88, "rgba(255,255,255,.55)", "center", 17); });
        var py = gy + 270, ph2 = 170, pw = (w - 88 - 20) / 2;
        [[D.fav, D.favI, "peixe favorito", D.fav ? "×" + D.fav.q : ""], [D.mai, D.maiI, "maior peixe", D.mai ? (D.mai.peso ? fmtNum(D.mai.peso, 2) + " kg" : D.mai.tam ? Math.round(D.mai.tam) + " cm" : "×" + D.mai.q) : ""]].forEach(function(q, i){
          if(!q[0]) return; var px = x + 44 + i * (pw + 20); palcoPx(c, px, py, pw, ph2, 24); c.strokeStyle = "rgba(255,255,255,.14)"; c.lineWidth = 2; rr(c, px + 1, py + 1, pw - 2, ph2 - 2, 24); c.stroke();
          if(q[1]){ var iw = pw * 0.5, ih = iw * q[1].height / q[1].width; if(ih > ph2 * 0.62){ ih = ph2 * 0.62; iw = ih * q[1].width / q[1].height; } c.save(); sombraPx(c, 10); c.drawImage(q[1], px + 16, py + (ph2 - ih) / 2 - 8, iw, ih); c.restore(); }
          tx(c, q[2].toUpperCase(), px + pw - 18, py + 40, 15, "rgba(255,255,255,.6)", 900, "right", null, 2); var nm = CFPeixes.porId[q[0].pid].nome; tx(c, nm, px + pw - 18, py + 92, ajusta(c, nm, pw * 0.48, 30, 800), "#fff", 800, "right"); tx(c, q[3], px + pw - 18, py + 134, 26, "#fff", 300, "right"); });
        if(D.sl.length && py + ph2 + 150 < y + h){ var sy = py + ph2 + 40; tx(c, "SELOS", x + 44, sy + 10, 17, "rgba(255,255,255,.55)", 900, "left", null, 3);
          D.sl.forEach(function(s, i){ var sx = x + 44 + i * 112; c.fillStyle = "rgba(255,255,255,.07)"; c.beginPath(); c.arc(sx + 46, sy + 76, 46, 0, TAU); c.fill(); c.strokeStyle = NIVEL[Math.min(3, s.nv)][1]; c.lineWidth = 4; c.stroke(); if(D.slI[i]) c.drawImage(D.slI[i], sx + 18, sy + 48, 56, 56); }); }
        reflexo(c, x, y, w, h, 44);
      });
      rodape(o, { cta: "Faça a sua no app Pesca CF" });
    } };

  M.mural = { nome: "Mural de troféus", ic: "trophy", desc: "As 6 melhores capturas em grade.", feed: true,
    pode: function(){ return capturas().filter(function(k){ return pidDe(k.c); }).length >= 2; },
    prep: function(){ var l = capturas().filter(function(k){ return pidDe(k.c); }).sort(function(a, b){ return (+b.c.peso || 0) - (+a.c.peso || 0) || (+b.c.tam || 0) - (+a.c.tam || 0) || (b.c.fotos || []).length - (a.c.fotos || []).length; }), vist = {}, top = [];
      l.forEach(function(k){ var key = k.r.id + pidDe(k.c); if(top.length < 6 && !vist[key]){ vist[key] = 1; top.push(k); } });
      return Promise.all(top.map(function(k){ return Promise.all([fotoCaptura(k), fotoPeixe(pidDe(k.c))]); })).then(function(r){ return { l: top.map(function(k, i){ return { k: k, cap: (k.c.fotos || []).length ? r[i][0] : null, im: r[i][1] }; }) }; }); },
    est: function(){ return "ouro"; },
    titulo: function(){ return "Meu mural de troféus"; },
    frases: function(){ return ["Meu mural de troféus", "Os melhores do ano", "Parede de troféus"]; },
    texto: function(){ return "Meu mural de troféus no app Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, n = D.l.length, cols = 2, rows = Math.ceil(n / cols), g = 22, cw = (W - 160 - g) / 2, chh = Math.min(cw * 1.05, (L.fim - y - g * (rows - 1)) / rows);
      D.l.forEach(function(q, i){ var x = 80 + (i % 2) * (cw + g), yy = y + Math.floor(i / 2) * (chh + g), k = q.k, p = CFPeixes.porId[pidDe(k.c)], md = ["#f2c45a", "#cfd8dc", "#c98b4f"][i];
        entra(c, 1.2 + i * 0.25, function(){
          c.save(); rr(c, x, yy, cw, chh, 30); c.clip(); if(q.cap){ c.fillStyle = "#000"; c.fillRect(x, yy, cw, chh); } else palcoPx(c, x, yy, cw, chh, 0, md || null, P.claro);
          if(q.cap) capa(c, q.cap, x, yy, cw, chh); else if(q.im){ var iw = cw * 0.8, ih = iw * q.im.height / q.im.width; sombraPx(c, 14); c.drawImage(q.im, x + (cw - iw) / 2, yy + (chh - ih) / 2 - 30, iw, ih); }
          var gr = c.createLinearGradient(0, yy + chh - 150, 0, yy + chh); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.75)"); c.fillStyle = gr; c.fillRect(x, yy + chh - 150, cw, 150); c.restore();
          if(md){ c.fillStyle = md; c.beginPath(); c.arc(x + 40, yy + 40, 24, 0, TAU); c.fill(); tx(c, (i + 1) + "º", x + 40, yy + 49, 22, "#1a1206", 900, "center"); }
          tx(c, p.nome, x + 22, yy + chh - 52, ajusta(c, p.nome, cw - 44, 34, 800), "#fff", 800);
          var v = [k.c.peso ? fmtNum(+k.c.peso, 2) + " kg" : "", k.c.tam ? Math.round(+k.c.tam) + " cm" : "", brDate(k.r.data)].filter(Boolean).join(" · "); tx(c, v, x + 22, yy + chh - 18, 21, "rgba(255,255,255,.8)", 700);
        }); });
      rodape(o, { cta: "Registre as suas no app Pesca CF" });
    } };

  /* mapa da cidade com os lugares acesos; nunca o ponto exato, só os lugares públicos */
  var TERRA = null;
  function terra(){
    if(TERRA) return Promise.resolve(TERRA); if(typeof COSTA_UBA === "undefined") return Promise.resolve(null);
    return img(COSTA_UBA.png).then(function(im){ if(!im) return null; var C = COSTA_UBA, cv = document.createElement("canvas"); cv.width = C.w; cv.height = C.h; var x = cv.getContext("2d"); x.drawImage(im, 0, 0);
      var d = x.getImageData(0, 0, C.w, C.h), p = d.data; for(var i = 0; i < p.length; i += 4){ var agua = p[i] > 127; p[i] = 74; p[i + 1] = 138; p[i + 2] = 124; p[i + 3] = agua ? 0 : 255; } x.putImageData(d, 0, 0); TERRA = cv; return cv; });
  }
  M.mapa = { nome: "Mapa do caiçara", ic: "map", desc: "Os lugares de Ubatuba onde você já pescou, acesos.", feed: true,
    pode: function(){ try{ return CF.conquistas.resumo().desbl > 0; }catch(e){ return false; } },
    prep: function(){ var E = CF.conquistas.estado(), R = CF.conquistas.resumo(E), l = Object.keys(E).map(function(k){ return E[k]; }), reg = {};
      l.forEach(function(e){ var g = e.L.reg || (function(){ return CF.album.regiaoDe({ lat: e.L.la, lon: e.L.lo }); })() || "Centro"; var x = reg[g] || (reg[g] = { d: 0, t: 0 }); x.t++; if(e.nivel) x.d++; });
      return terra().then(function(T){ return { l: l, R: R, T: T, reg: reg }; }); },
    est: function(){ return "info"; },
    titulo: function(D){ return "Já pesquei em " + D.R.desbl + " de " + D.R.total + " lugares"; },
    frases: function(D){ return [M.mapa.titulo(D), "Meu mapa de Ubatuba", "Falta muito lugar ainda"]; },
    texto: function(op, D){ return M.mapa.titulo(D) + " de Ubatuba. Mapa do caiçara no app Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), C = COSTA_UBA, mw = W - 120, mh = mw * C.h / C.w, mx = 60, k2 = mw / C.w;
      if(y + mh + 200 > L.fim){ mh = L.fim - y - 200; mw = mh * C.w / C.h; mx = (W - mw) / 2; k2 = mw / C.w; }
      var px = function(la, lo){ return [mx + (lo - C.lo0) / (C.lo1 - C.lo0) * mw, y + (C.la1 - la) / (C.la1 - C.la0) * mh]; };
      entra(c, 1, function(){ vidro(o, mx, y, mw, mh, 36); if(D.T){ c.save(); rr(c, mx, y, mw, mh, 36); c.clip(); c.globalAlpha = P.claro ? 0.5 : 0.9; c.drawImage(D.T, mx, y, mw, mh); c.restore(); } });
      D.l.slice().sort(function(a, b){ return a.nivel - b.nivel; }).forEach(function(e, i){ var q = px(e.L.la, e.L.lo); if(q[0] < mx || q[0] > mx + mw || q[1] < y || q[1] > y + mh) return;
        entra(c, 1.6 + Math.min(i, 30) * 0.03, function(){ if(e.nivel){ var cr = hexRgb(NIVEL[e.nivel][1]), gl = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], 34); gl.addColorStop(0, rgba(cr, 0.7)); gl.addColorStop(1, rgba(cr, 0)); c.fillStyle = gl; c.beginPath(); c.arc(q[0], q[1], 34, 0, TAU); c.fill(); c.fillStyle = NIVEL[e.nivel][1]; c.beginPath(); c.arc(q[0], q[1], 11, 0, TAU); c.fill(); }
          else { c.fillStyle = P.claro ? "rgba(12,29,36,.25)" : "rgba(255,255,255,.25)"; c.beginPath(); c.arc(q[0], q[1], 6, 0, TAU); c.fill(); } }); });
      var yy = y + mh + 30, rg = ["Norte", "Centro", "Sul"], bw = (W - 160 - 40) / 3;
      rg.forEach(function(g, i){ var r = D.reg[g] || { d: 0, t: 0 }, x = 80 + i * (bw + 20); entra(c, 3 + i * 0.2, function(){ vidro(o, x, yy, bw, 130, 28); tx(c, g.toUpperCase(), x + bw / 2, yy + 40, 19, P.f3, 900, "center", null, 3); tx(c, r.d + "/" + r.t, x + bw / 2, yy + 102, 52, P.fg, 300, "center"); }); });
      rodape(o, { aviso: "Só lugares públicos da cidade. O seu ponto de pesca nunca aparece.", cta: "Monte o seu mapa no app Pesca CF" });
    } };

  M.desafio = { nome: "Bata o meu recorde", ic: "target", desc: "Seu maior peixe e um desafio para os amigos.", feed: true,
    pode: function(){ return capturas().some(function(k){ return pidDe(k.c) && (+k.c.peso > 0 || +k.c.tam > 0); }); },
    prep: function(op){ var l = capturas().filter(function(k){ return pidDe(k.c) && (+k.c.peso > 0 || +k.c.tam > 0) && (!op.pid || pidDe(k.c) === op.pid); }).sort(function(a, b){ return (+b.c.peso || 0) - (+a.c.peso || 0) || (+b.c.tam || 0) - (+a.c.tam || 0); }), k = l[0];
      if(!k) return Promise.reject("sem"); return Promise.all([fotoCaptura(k), fotoPeixe(pidDe(k.c))]).then(function(r){ return { k: k, p: CFPeixes.porId[pidDe(k.c)], foto: (k.c.fotos || []).length ? r[0] : null, im: r[1] }; }); },
    est: function(){ return "atencao"; },
    titulo: function(D){ return "Bata o meu recorde de " + D.p.nome.toLowerCase(); },
    frases: function(D){ return [M.desafio.titulo(D), "Duvido você pegar maior", "Quem bate esse?"]; },
    texto: function(op, D){ return M.desafio.titulo(D) + ": " + (D.k.c.peso ? fmtNum(+D.k.c.peso, 2) + " kg" : Math.round(+D.k.c.tam) + " cm") + ". Marca aqui quem consegue! App Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), k = D.k, h = Math.min(o.feed ? 440 : 640, L.fim - y - 400);
      entra(c, 1, function(){ c.save(); rr(c, 80, y, W - 160, h, 44); c.clip(); if(D.foto) capa(c, D.foto, 80, y, W - 160, h); else { palcoPx(c, 80, y, W - 160, h, 0, P.a, P.claro); if(D.im){ var iw = (W - 160) * 0.8, ih = iw * D.im.height / D.im.width; sombraPx(c, 24); c.drawImage(D.im, (W - iw) / 2, y + (h - ih) / 2, iw, ih); } } c.restore(); });
      var yy = y + h + 40, v = k.c.peso ? [fmtNum(+k.c.peso, 2), "kg"] : [String(Math.round(+k.c.tam)), "cm"];
      entra(c, 2, function(){ numero(c, v[0], v[1], W / 2, yy + 140, 170, P.a, "center", P.f2); tx(c, D.p.nome + " · " + brDate(k.r.data), W / 2, yy + 200, 30, P.f2, 700, "center"); });
      var by = Math.min(yy + 240, L.fim - 110); entra(c, 3, function(){ c.setLineDash([16, 12]); c.strokeStyle = P.a; c.lineWidth = 4; rr(c, 160, by, W - 320, 120, 60); c.stroke(); c.setLineDash([]); tx(c, "Marque aqui quem bate: @", W / 2, by + 74, 34, P.fg, 800, "center"); });
      rodape(o, { cta: "Registre o seu no app Pesca CF" });
    } };

  M.placar = { nome: "Placar de casa", ic: "users", desc: "Quem pesca com você neste celular, pelos pontos do álbum.", feed: true,
    pode: function(){ try{ return CF.album.placar().length > 1; }catch(e){ return false; } },
    prep: function(){ return Promise.resolve({ l: CF.album.placar().slice(0, 8), mes: new Date().getMonth() }); },
    est: function(){ return "ouro"; },
    titulo: function(){ return "Placar de casa"; },
    frases: function(D){ return ["Placar de casa", D.l[0].n + " na frente", "Quem passa?"]; },
    texto: function(D2, D){ return "Placar de casa no app Pesca CF: " + D.l.map(function(p){ return p.n + " " + p.x; }).join(", ") + "."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), n = D.l.length, lh = Math.min(130, (L.fim - y - 20) / n), md = ["#f2c45a", "#cfd8dc", "#c98b4f"], mx = Math.max.apply(null, D.l.map(function(p){ return p.x; })) || 1;
      D.l.forEach(function(p, i){ var yy = y + i * lh; entra(c, 1.2 + i * 0.2, function(){
        if(p.eu){ c.fillStyle = P.pilF; rr(c, 80, yy, W - 160, lh - 14, 30); c.fill(); } else vidro(o, 80, yy, W - 160, lh - 14, 30);
        var cy = yy + (lh - 14) / 2; c.fillStyle = md[i] || (P.claro ? "rgba(12,29,36,.1)" : "rgba(255,255,255,.12)"); c.beginPath(); c.arc(140, cy, 30, 0, TAU); c.fill(); tx(c, (i + 1) + "º", 140, cy + 10, 26, md[i] ? "#1a1206" : P.fg, 900, "center");
        tx(c, p.n, 200, cy - 6, ajusta(c, p.n, 460, 36, 800), P.fg, 800); var nv = CF.album.NIVEIS[p.lv] ? CF.album.NIVEIS[p.lv][0] : ""; tx(c, nv + " · " + p.e + " espécies · " + p.p + " peixes", 200, cy + 30, 20, P.f3, 700);
        c.fillStyle = P.tri; rr(c, 200, cy + 44, 460, 8, 4); c.fill(); c.fillStyle = P.a; rr(c, 200, cy + 44, Math.max(8, 460 * p.x / mx * traco(1.5 + i * 0.2)), 8, 4); c.fill();
        tx(c, String(Math.round(conta(p.x, 1.5))), W - 120, cy + 16, 52, P.fg, 300, "right"); }); });
      rodape(o, { aviso: "Pontos do álbum: espécies, figurinhas, lugares, selos e desafios.", cta: "Placar de casa no app Pesca CF" });
    } };

  /* duelo de espécie: o maior de cada pessoa deste celular na estação */
  function duelosPx(){
    var es = CF.album.estacao(Date.now()), P2 = {};
    capturas().forEach(function(k){ var p = pidDe(k.c), t = k.r.ts || 0, v = +k.c.tam || 0, w = +k.c.peso || 0; if(!p || t < es.ini || t >= es.fim || (!v && !w)) return; var q = k.c.quem || (function(){ try{ return nomeEu(); }catch(e){ return "Eu"; } })() || "Eu"; var m = P2[p] || (P2[p] = {}); if(!m[q] || v > m[q].tam || (v === m[q].tam && w > m[q].peso)) m[q] = { tam: v, peso: w }; });
    return { es: es, P2: P2, l: Object.keys(P2).filter(function(p){ return Object.keys(P2[p]).length >= 2; }) };
  }
  M.duelopx = { nome: "Duelo de espécie", ic: "users", desc: "Quem pegou o maior da espécie na estação.", feed: true,
    pode: function(){ try{ return duelosPx().l.length > 0; }catch(e){ return false; } },
    prep: function(op){ var X = duelosPx(), pid = op.pid && X.l.indexOf(op.pid) >= 0 ? op.pid : X.l[0], m = X.P2[pid];
      var l = Object.keys(m).map(function(q){ return { n: q, tam: m[q].tam, peso: m[q].peso, amigo: m[q].amigo }; }).sort(function(a, b){ return b.tam - a.tam || b.peso - a.peso; }).slice(0, 5);
      return fotoPeixe(pid).then(function(im){ return { pid: pid, p: CFPeixes.porId[pid], l: l, es: X.es, im: im, op: X.l }; }); },
    est: function(){ return "ouro"; },
    titulo: function(D){ return "Quem pega o maior " + D.p.nome.toLowerCase() + " do " + D.es.n + "?"; },
    frases: function(D){ return [M.duelopx.titulo(D), D.l[0].n + " na frente", "Duelo de " + D.p.nome.toLowerCase()]; },
    texto: function(op, D){ return M.duelopx.titulo(D) + " Por enquanto: " + D.l[0].n + " com " + (D.l[0].tam ? D.l[0].tam + " cm" : fmtNum(D.l[0].peso, 2) + " kg") + ". App Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), ih = o.feed ? 220 : 320;
      entra(c, 1, function(){ raios(c, W / 2, y + ih / 2, ih * 1.4, P.ar, 24); palco(c, D.im, W / 2, y + ih / 2, Math.min(720, ih * 2.4), rgba(P.ar, 0.3)); });
      var yy = y + ih + 30, mx = Math.max.apply(null, D.l.map(function(q){ return q.tam || q.peso; })) || 1, lh = Math.min(130, (L.fim - yy) / D.l.length);
      D.l.forEach(function(q, i){ var by = yy + i * lh, v = q.tam || q.peso, s = q.tam ? Math.round(q.tam) + " cm" : fmtNum(q.peso, 2) + " kg";
        entra(c, 2 + i * 0.25, function(){ tx(c, (i + 1) + "º  " + q.n, 80, by + 40, 32, i ? P.fg : P.at, 800); tx(c, s, W - 80, by + 40, 34, P.fg, 800, "right");
          c.fillStyle = P.tri; rr(c, 80, by + 60, W - 160, 22, 11); c.fill(); c.fillStyle = i ? P.f3 : P.a; rr(c, 80, by + 60, Math.max(22, (W - 160) * v / mx * traco(2 + i * 0.25)), 22, 11); c.fill(); }); });
      rodape(o, { aviso: "Vale o maior de cada um nesta estação, pelo \"quem pegou\" de cada captura.", cta: "Duelo de casa no app Pesca CF" });
    } };

  M.linha = { nome: "Linha do tempo do álbum", ic: "chart", desc: "Como o álbum cresceu mês a mês.", feed: true,
    pode: function(){ try{ var t = CF.album.linhaTempo(); return !!t && t.pts.length >= 2; }catch(e){ return false; } },
    prep: function(){ var T = CF.album.linhaTempo(); return Promise.all([fotoPeixe(T.primeira.pid), fotoPeixe(T.ultima.pid)]).then(function(r){ T.imA = r[0]; T.imB = r[1]; return T; }); },
    est: function(){ return "info"; },
    titulo: function(D){ return "Meu álbum cresceu: " + D.total + " figurinhas"; },
    frases: function(D){ return [M.linha.titulo(D), "De 1 para " + D.total, "Mês a mês"]; },
    texto: function(op, D){ return "Meu álbum de peixes cresceu mês a mês: " + D.total + " figurinhas no app Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, gh = Math.min(o.feed ? 400 : 560, L.fim - y - 90 - 40 - 280), x0 = 120, gw = W - 240, n = D.pts.length, mx = D.pts[n - 1].tot || 1, MS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
      entra(c, 1, function(){ vidro(o, 80, y, W - 160, gh + 90); });
      var p = traco(1.5), pts = D.pts.map(function(q, i){ return [x0 + (n > 1 ? i / (n - 1) : 0.5) * gw, y + 30 + gh - q.tot / mx * (gh - 40)]; });
      entra(c, 1.5, function(){
        var g = c.createLinearGradient(0, y, 0, y + gh); g.addColorStop(0, rgba(P.ar, 0.45)); g.addColorStop(1, rgba(P.ar, 0)); c.save(); c.beginPath(); c.rect(x0 - 10, y, (gw + 20) * p, gh + 40); c.clip();
        c.fillStyle = g; c.beginPath(); c.moveTo(pts[0][0], y + 30 + gh); pts.forEach(function(q){ c.lineTo(q[0], q[1]); }); c.lineTo(pts[n - 1][0], y + 30 + gh); c.closePath(); c.fill();
        c.strokeStyle = P.a; c.lineWidth = 7; c.lineJoin = "round"; c.beginPath(); pts.forEach(function(q, i){ if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke();
        D.pts.forEach(function(q, i){ if(q.novos){ c.fillStyle = P.fg; c.beginPath(); c.arc(pts[i][0], pts[i][1], 9, 0, TAU); c.fill(); } }); c.restore();
        var pas = Math.max(1, Math.ceil(n / 6)); D.pts.forEach(function(q, i){ if(i % pas && i !== n - 1) return; tx(c, MS[q.k % 12], pts[i][0], y + gh + 74, 20, P.f3, 800, "center"); });
      });
      var yy = y + gh + 120, bw = (W - 160 - 24) / 2;
      [[D.primeira, D.imA, "Primeira figurinha"], [D.ultima, D.imB, "A mais nova"]].forEach(function(q, i){ var x = 80 + i * (bw + 24); entra(c, 2.6 + i * 0.3, function(){ vidro(o, x, yy, bw, 280, 32);
        if(q[1]){ var iw = bw * 0.7, ih = iw * q[1].height / q[1].width; if(ih > 150){ ih = 150; iw = ih * q[1].width / q[1].height; } c.drawImage(q[1], x + (bw - iw) / 2, yy + 30 + (150 - ih) / 2, iw, ih); }
        rot(c, q[2], x + bw / 2, yy + 208, P.f3, "center", 17); var nm = CFPeixes.porId[q[0].pid].nome; tx(c, nm, x + bw / 2, yy + 250, ajusta(c, nm, bw - 40, 32, 800), P.fg, 800, "center"); }); });
      rodape(o, { cta: "Monte o seu álbum no app Pesca CF" });
    } };

  M.aniver = { nome: "Aniversário de pesca", ic: "calendar", desc: "Quanto tempo de Pesca CF e tudo o que você pescou.", feed: true,
    pode: function(){ try{ var a = CF.album.aniversario(); return !!a && a.dias >= 30; }catch(e){ return false; } },
    prep: function(){ var a = CF.album.aniversario(), D = alb(); return Promise.resolve({ a: a, D: D }); },
    est: function(){ return "ouro"; },
    tempo: function(D){ var a = D.a; return a.anos >= 1 ? a.anos + (a.anos > 1 ? " anos" : " ano") : Math.floor(a.dias / 30) + (a.dias >= 60 ? " meses" : " mês"); },
    titulo: function(D){ return M.aniver.tempo(D) + " de Pesca CF"; },
    frases: function(D){ return [M.aniver.titulo(D), "Faz " + M.aniver.tempo(D) + " que comecei", "Parabéns pra mim"]; },
    texto: function(op, D){ return M.aniver.titulo(D) + ": " + D.D.saidas + " saídas, " + D.D.peixes + " peixes, " + D.D.especies + " espécies e " + D.D.desbl + " lugares."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), d = new Date(D.a.ini); y = gancho(o, "Desde " + d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear(), y, 1);
      var it = [[D.D.saidas, "saídas"], [D.D.peixes, "peixes"], [D.D.especies, "espécies"], [D.D.desbl, "lugares"]], bw = (W - 160 - 24) / 2, bh = o.feed ? 220 : 280;
      it.forEach(function(v, i){ var x = 80 + (i % 2) * (bw + 24), yy = y + Math.floor(i / 2) * (bh + 24); entra(c, 1.5 + i * 0.25, function(){ vidro(o, x, yy, bw, bh, 36); tx(c, String(Math.round(conta(v[0], 1.5 + i * 0.25))), x + bw / 2, yy + bh * 0.6, o.feed ? 110 : 140, P.fg, 300, "center"); rot(c, v[1], x + bw / 2, yy + bh - 34, P.f3, "center", 20); }); });
      var yy2 = y + 2 * (bh + 24) + 20; entra(c, 3, function(){ tx(c, "Nível " + (D.D.nv.i + 1) + ": " + D.D.nv.n, W / 2, yy2 + 40, 40, P.at, 800, "center"); });
      confete(o);
      rodape(o, { cta: "Comece o seu diário no app Pesca CF" });
    } };

  /* ---------- feriado e fim de semana ---------- */
  var SEMC = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];
  function altas(r){ return (r.mares || []).filter(function(x){ return x.tipo === "alta"; }).map(function(x){ return hh(x.t); }); }
  M.feriado = { nome: "Feriado", ic: "calendar", desc: "Como vai estar o mar no feriado, dia a dia.",
    pode: function(){ var b = CF.feriados && Feriados.proximo(); return !!(st() && st().weather && b && Feriados.emDias(b) <= 15); },
    prep: function(op){ var L = Feriados.proximos(8), b = L[+op.fi || 0] || L[0]; return Feriados.previsao(b); },
    est: function(D){ return D.bi >= 0 && D.dias[D.bi].r.nota >= 55 ? "bom" : "info"; },
    titulo: function(){ return "Feriado em Ubatuba: como vai estar o mar"; },
    frases: function(D){ return ["Feriado em Ubatuba: como vai estar o mar", D.b.n + ": previsão de pesca", D.bi >= 0 ? "Melhor dia: " + DIAS[new Date(D.dias[D.bi].t).getDay()] : "Partiu feriado"]; },
    vivo: function(D){ var q = Feriados.quandoTxt(D.b); return q === "é agora" ? "Feriado agora" : "Feriado " + q; },
    texto: function(op, D){ return D.b.n + " (" + Feriados.periodo(D.b) + "): previsão de pesca, maré e água das praias em Ubatuba, dia a dia. Qual dia você vai?"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top); y = gancho(o, D.b.n.split(" e ")[0] + " · " + Feriados.periodo(D.b), y, 1);
      var nd = Math.max(1, D.dias.length), hr = Math.min(210, Math.floor((L.fim - y - 20) / nd));
      entra(c, 1.5, function(){ vidro(o, 80, y, W - 160, hr * nd + 20); });
      D.dias.forEach(function(q, i){
        var yy = y + 10 + i * hr, d = new Date(q.t), r = q.r, mid = yy + hr / 2;
        entra(c, 2 + i * 0.6, function(){
          if(i === D.bi){ c.fillStyle = P.pilF; rr(c, 96, yy + 6, W - 192, hr - 12, 30); c.fill(); }
          tx(c, SEMC[d.getDay()], 130, mid - 6, 40, i === D.bi ? P.at : P.fg, 900);
          tx(c, d.getDate() + "/" + (d.getMonth() + 1) + (q.ponte ? " · ponte" : ""), 130, mid + 30, 22, P.f3, 700);
          if(!r){ tx(c, "previsão sai mais perto", 330, mid + 10, 26, P.f3, 700); return; }
          tx(c, fmtNum(r.chuva, 0) + " mm  ·  " + (n(r.oMax) ? fmtNum(r.oMax, 1) : "--") + " m  ·  " + (n(r.vMax) ? Math.round(r.vMax) : "--") + " km/h", 330, mid - 6, 27, P.f2, 700);
          tx(c, "cheia " + (altas(r).join(" · ") || "--") + (q.ag ? "   água " + q.ag.limpas + "/" + q.ag.total + " limpas" : ""), 330, mid + 30, 23, P.f3, 700);
          if(i === D.bi) tx(c, "MELHOR DIA", W - 130, yy + 40, 18, P.at, 900, "right", null, 2);
          if(n(r.nota)){ c.fillStyle = corNota(r.nota); c.beginPath(); c.arc(W - 186, mid + 10, 9, 0, TAU); c.fill(); tx(c, String(Math.round(r.nota)), W - 130, mid + 24, 46, P.fg, 300, "right"); }
        });
      });
      rodape(o, { aviso: "Nota da pesca de 0 a 100 (maré, lua, mar e vento). Chuva do dia, onda e vento máximos.", cta: "Feriado completo no app Pesca CF" });
    } };
  function fdsOffs(){ var w = new Date().getDay(); return w === 0 ? [0] : w === 6 ? [0, 1] : [6 - w, 7 - w]; }
  function maxDia(){ try{ return st().weather.daily.time.length - 1; }catch(e){ return 0; } }
  M.fds = { nome: "Fim de semana", ic: "calendar", desc: "Sábado ou domingo? Os dois dias lado a lado.",
    pode: function(){ var l = fdsOffs(); return !!(st() && st().weather) && l[l.length - 1] <= maxDia(); },
    prep: function(){ var l = fdsOffs().map(function(off){ return { off: off, a: dia0(off), r: resumoDia(off) }; }), bi = -1, bn = -1; l.forEach(function(q, i){ if(n(q.r.nota) && q.r.nota > bn){ bn = q.r.nota; bi = i; } }); return { l: l, bi: l.length > 1 ? bi : -1 }; },
    est: function(D){ return D.l.some(function(q){ return n(q.r.nota) && q.r.nota >= 55; }) ? "bom" : "info"; },
    titulo: function(D){ return D.l.length > 1 ? "Sábado ou domingo? O mar decide" : "Domingo de pesca em Ubatuba"; },
    frases: function(D){ return [M.fds.titulo(D), "Fim de semana de pesca", D.bi >= 0 ? "Melhor: " + DIAS[new Date(D.l[D.bi].a).getDay()] : "Bora pescar?"]; },
    texto: function(){ return "Fim de semana em Ubatuba: nota da pesca, melhor hora, chuva, onda e maré de cada dia."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, nc = D.l.length, gap = 30, cw = (W - 160 - gap * (nc - 1)) / nc, ch = Math.min(L.fim - y - 10, 860);
      D.l.forEach(function(q, i){
        var x = 80 + i * (cw + gap), r = q.r, d = new Date(q.a), cx = x + cw / 2, bom = i === D.bi;
        entra(c, 1.5 + i * 0.5, function(){
          vidro(o, x, y, cw, ch);
          if(bom){ c.strokeStyle = P.at; c.lineWidth = 5; rr(c, x + 3, y + 3, cw - 6, ch - 6, 38); c.stroke(); tx(c, "MELHOR DIA", cx, y + 54, 20, P.at, 900, "center", null, 2); }
          tx(c, DIAS[d.getDay()].toUpperCase(), cx, y + 110, 38, P.fg, 900, "center");
          tx(c, d.getDate() + "/" + (d.getMonth() + 1), cx, y + 148, 24, P.f3, 700, "center");
          if(n(r.nota)){ tx(c, String(Math.round(r.nota)), cx, y + 320, 170, corNota(r.nota), 300, "center"); tx(c, "nota da pesca", cx, y + 362, 22, P.f3, 700, "center"); }
          var it = [["melhor hora", r.notaH ? hh(r.notaH) : "--"], ["chuva", fmtNum(r.chuva, 0) + " mm"], ["onda", n(r.oMax) ? fmtNum(r.oMax, 1) + " m" : "--"], ["vento", n(r.vMax) ? Math.round(r.vMax) + " km/h" : "--"], ["maré cheia", altas(r).join(" · ") || "--"]];
          it.forEach(function(p, k){ var yy = y + 440 + k * 82; c.fillStyle = P.lin; c.fillRect(x + 30, yy - 44, cw - 60, 2); tx(c, p[0], x + 34, yy, 22, P.f3, 700); tx(c, p[1], x + cw - 34, yy, nc > 1 ? 30 : 34, P.fg, 800, "right"); });
        });
      });
      rodape(o, { cta: "Previsão de 16 dias no app Pesca CF" });
    } };

  /* ---------- a pescaria inteira (colagem) ---------- */
  function saidaCom(rid){ var l = listRegs(); if(rid) return l.filter(function(r){ return r.id === rid; })[0] || null; return l.filter(function(r){ return (r.capturas || []).length || (r.fotos || []).length || (r.paisagem || []).length; })[0] || null; }
  M.pescaria = { nome: "A pescaria inteira", ic: "image", desc: "Colagem com as fotos, os peixes, o lugar e o dia.", feed: true,
    pode: function(){ return !!saidaCom(); },
    opcoes: [["lugar", "Mostrar o nome do lugar"]],
    prep: function(op){
      var r = saidaCom(op.rid); if(!r) return Promise.reject("sem");
      var ids = (r.paisagem || []).concat(r.fotos || []); (r.capturas || []).forEach(function(k){ (k.fotos || []).forEach(function(f){ if(ids.indexOf(f) < 0) ids.push(f); }); });
      var px = {}; (r.capturas || []).forEach(function(k){ var id = pidDe(k) || k.esp || "peixe"; px[id] = (px[id] || 0) + (+k.qtd || 1); });
      return Promise.all(ids.slice(0, 4).map(function(id){ return fotoGet(id).then(function(f){ return img(f ? f.data : null); }, function(){ return null; }); })).then(function(ims){
        ims = ims.filter(Boolean);
        var pids = Object.keys(px), sem = !ims.length && pids.length ? Promise.all(pids.slice(0, 4).map(function(p){ return CFPeixes.porId[p] ? fotoPeixe(p) : Promise.resolve(null); })) : Promise.resolve([]);
        return sem.then(function(ps){ return { r: r, ims: ims, ps: (ps || []).filter(Boolean), px: px, total: pids.reduce(function(s, p){ return s + px[p]; }, 0) }; });
      });
    },
    est: function(D){ return D.total ? "ouro" : "info"; },
    titulo: function(D){ var d = new Date(D.r.data || D.r.ts); return "Pescaria de " + DIAS[d.getDay()]; },
    frases: function(D){ return [M.pescaria.titulo(D), D.total ? D.total + (D.total > 1 ? " peixes no balde" : " peixe no balde") : "Dia de mar", "Que dia!"]; },
    texto: function(op, D){ return M.pescaria.titulo(D) + (D.total ? ": " + D.total + (D.total > 1 ? " peixes" : " peixe") : "") + " em " + lugarTxt(D.r, op) + ". Registrado no app Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), lista = D.ims.length ? D.ims : D.ps, nI = lista.length;
      var gh = Math.max(300, Math.min(o.feed ? 560 : 760, L.fim - y - 250)), x0 = 80, gw = W - 160, g = 14;
      var cel = function(im, x, yy, w, h){ c.save(); rr(c, x, yy, w, h, 30); c.clip(); c.fillStyle = P.claro ? "#dfe8ea" : "#0d2730"; c.fillRect(x, yy, w, h); if(D.ims.length) capa(c, im, x, yy, w, h); else { var k = Math.min(w * 0.8 / im.width, h * 0.8 / im.height); c.drawImage(im, x + (w - im.width * k) / 2, yy + (h - im.height * k) / 2, im.width * k, im.height * k); } c.restore(); };
      entra(c, 1.2, function(){
        if(nI === 1) cel(lista[0], x0, y, gw, gh);
        else if(nI === 2){ var w2 = (gw - g) / 2; cel(lista[0], x0, y, w2, gh); cel(lista[1], x0 + w2 + g, y, w2, gh); }
        else if(nI === 3){ var wa = gw * 0.6, wb = gw - wa - g, hb = (gh - g) / 2; cel(lista[0], x0, y, wa, gh); cel(lista[1], x0 + wa + g, y, wb, hb); cel(lista[2], x0 + wa + g, y + hb + g, wb, hb); }
        else if(nI >= 4){ var w4 = (gw - g) / 2, h4 = (gh - g) / 2; for(var i = 0; i < 4; i++) cel(lista[i], x0 + (i % 2) * (w4 + g), y + Math.floor(i / 2) * (h4 + g), w4, h4); }
        else { vidro(o, x0, y, gw, gh); tx(c, "Dia de mar, sem foto", W / 2, y + gh / 2, 34, P.f2, 800, "center"); }
      });
      y += gh + 30;
      var ch = Object.keys(D.px).map(function(p){ return D.px[p] + " " + (CFPeixes.porId[p] ? CFPeixes.porId[p].nome : p); });
      chipsUma(o, ch.slice(0, 4), y, 2.2); if(ch.length) y += 76;
      var lg = lugarTxt(D.r, o.op), cd = condTxt(D.r), d = new Date(D.r.data || D.r.ts);
      entra(c, 2.6, function(){ tx(c, lg + " · " + d.getDate() + "/" + (d.getMonth() + 1), 80, y + 30, 30, P.fg, 800); if(cd) tx(c, cd, 80, y + 72, 24, P.f2, 700); });
      rodape(o, { cta: "Registre as suas no app Pesca CF" });
    } };

  /* ---------- novidades do app e cartaz para lojas ---------- */
  var NOVIDADES = { v: "5.1", l: ["Mapa que gira com a bússola do celular", "Feriados com a previsão de cada dia", "Água mais escura perto de píer e marina", "Visual novo, mais leve e rápido", "Posts novos para story e feed"] };
  function listaChecks(o, l, y, k, tam){
    var c = o.c, P = o.P, lh = tam * 2.3;
    entra(c, k, function(){ vidro(o, 80, y, W - 160, l.length * lh + 40); });
    l.forEach(function(s, i){ var yy = y + 20 + i * lh + lh / 2; entra(c, k + 0.4 + i * 0.35, function(){ c.fillStyle = P.a; c.beginPath(); c.arc(140, yy, 22, 0, TAU); c.fill(); c.strokeStyle = P.sobre; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(130, yy + 1); c.lineTo(138, yy + 9); c.lineTo(151, yy - 8); c.stroke(); tx(c, s, 186, yy + tam * 0.36, tam, P.fg, 700); }); });
    return y + l.length * lh + 40;
  }
  M.novidades = { nome: "Novidades do app", ic: "sparkle", desc: "Conte o que tem de novo no Pesca CF.", pode: function(){ return true; },
    prep: function(){ return Promise.resolve({ v: NOVIDADES.v, l: NOVIDADES.l }); },
    est: function(){ return "info"; },
    titulo: function(D){ return "Pesca CF " + D.v + " chegou"; },
    frases: function(D){ return [M.novidades.titulo(D), "Novidades no app", "Atualizei o app"]; },
    texto: function(op, D){ return "Pesca CF " + D.v + ": " + D.l.join(", ") + "."; },
    cont: function(o, D){ var y = titulo(o, o.L.top); y = gancho(o, "Grátis · peça o arquivo novo", y, 1); listaChecks(o, D.l, y, 1.5, 32); rodape(o, { cta: "Quer o app? Me chama que eu te mando" }); } };
  M.cartaz = { nome: "Cartaz para lojas", ic: "tag", desc: "Para lojas de pesca e marinas divulgarem o app.", tema0: "claro", pode: function(){ return true; },
    prep: function(op){ return Promise.resolve({ loja: (op.loja || "").trim() }); },
    est: function(){ return "info"; },
    titulo: function(){ return "Previsão de pesca grátis para Ubatuba"; },
    frases: function(){ return ["Previsão de pesca grátis para Ubatuba", "Pescador, é grátis", "O app do pescador caiçara"]; },
    texto: function(op, D){ return "App grátis de previsão de pesca para Ubatuba" + (D.loja ? ", indicado por " + D.loja : "") + ". Peça o app" + (D.loja ? " na loja" : " a quem já tem") + "."; },
    cont: function(o, D){
      var c = o.c, P = o.P, y = titulo(o, o.L.top); y = gancho(o, D.loja ? "Indicado por " + D.loja : "Feito em Ubatuba", y, 1);
      y = listaChecks(o, ["Nota da pesca hora a hora", "Maré, ondas e vento", "Água limpa ou turva nas praias", "Hora de tatuí e corrupto", "Diário das suas pescarias"], y, 1.5, 30) + 50;
      entra(c, 3.5, function(){ tx(c, "Quer o app? É grátis.", W / 2, y, 34, P.f2, 800, "center"); tx(c, D.loja ? "Peça aqui na loja:" : "Peça para quem já tem:", W / 2, y + 58, 38, P.fg, 900, "center"); tx(c, "mandamos o arquivo pelo WhatsApp", W / 2, y + 108, 30, P.fg, 800, "center"); });
      rodape(o, {});
    } };

  /* ---------- conquistas (também em 4:5 para o feed) ---------- */
  function raios(c, cx, cy, r, cor, nR){ nR = nR || 24; for(var i = 0; i < nR; i++){ var a = i * TAU / nR + AN.ph * TAU / nR * 2; c.fillStyle = rgba(cor, i % 2 ? 0.04 : 0.09); c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a, a + TAU / nR / 2); c.closePath(); c.fill(); } }
  /* selo de peixe devolvido ao mar */
  function seloSolto(c, x, y){
    var s = "DEVOLVIDO AO MAR", w = larg(c, s, 24, 900, 2) + 84;
    c.save(); sombraPx(c, 14); c.fillStyle = "#2fbf8f"; rr(c, x, y, w, 56, 28); c.fill(); c.restore();
    c.save(); c.strokeStyle = "#04131a"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.arc(x + 32, y + 28, 11, Math.PI * 0.2, Math.PI * 1.75); c.stroke(); c.beginPath(); c.moveTo(x + 40, y + 13); c.lineTo(x + 43, y + 21); c.lineTo(x + 35, y + 22); c.stroke(); c.restore();
    tx(c, s, x + 56, y + 37, 24, "#04131a", 900, "left", null, 2);
  }
  /* moldura da foto: nenhuma (borda suave), fina, dourada ou polaroid */
  function moldura(c, mo, x, y, w, h, r, P){
    if(mo === "fina"){ c.strokeStyle = "rgba(255,255,255,.92)"; c.lineWidth = 3; rr(c, x + 14, y + 14, w - 28, h - 28, Math.max(4, r - 12)); c.stroke(); return; }
    if(mo === "dourada"){ var g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "#f7dc84"); g.addColorStop(.5, "#c98f2a"); g.addColorStop(1, "#f3cf6a"); c.strokeStyle = g; c.lineWidth = 14; rr(c, x, y, w, h, r); c.stroke(); c.strokeStyle = "rgba(255,240,190,.7)"; c.lineWidth = 2; rr(c, x + 16, y + 16, w - 32, h - 32, Math.max(4, r - 14)); c.stroke(); return; }
    if(mo === "polaroid") return;
    c.strokeStyle = rgba(P.ar, 0.8); c.lineWidth = 4; rr(c, x, y, w, h, r); c.stroke();
  }
  /* chips que quebram linha (lista do que levar) */
  function levaChips(o, l, y, yFim, k){
    var c = o.c, P = o.P;
    entra(c, k, function(){ var x = 80, yy = y; l.forEach(function(t){ var w = larg(c, t, 25, 800) + 40; if(x + w > W - 80){ x = 80; yy += 64; } if(yy + 52 > yFim) return; c.fillStyle = P.claro ? "rgba(12,29,36,.06)" : "rgba(255,255,255,.1)"; rr(c, x, yy, w, 52, 26); c.fill(); tx(c, t, x + 20, yy + 35, 25, P.fg, 800); x += w + 12; }); });
  }
  function chipsUma(o, l, y, k){
    var c = o.c, P = o.P, x = 80; l = l.filter(Boolean);
    entra(c, k, function(){ l.forEach(function(t){ var w = larg(c, t, 25, 800) + 40; if(x + w > W - 80) return; c.fillStyle = P.claro ? "rgba(12,29,36,.06)" : "rgba(255,255,255,.1)"; rr(c, x, y, w, 52, 26); c.fill(); tx(c, t, x + 20, y + 35, 25, P.fg, 800); x += w + 12; }); });
  }
  M.trofeu = { nome: "Troféu", ic: "trophy", desc: "A sua captura com foto, peso e espécie.", feed: true, pode: function(){ return capturas().length > 0; },
    opcoes: [["lugar", "Mostrar o nome do lugar"]],
    prep: function(op){
      var k = escolherCaptura(op); if(!k) return {};
      var pid = pidDe(k.c), Pp = pid ? CFPeixes.porId[pid] : null, pr = primeiras(), ord = Object.keys(pr).sort(function(a, b){ return pr[a] - pr[b]; });
      return Promise.all([fotoCaptura(k), pid ? fotoPeixe(pid) : null]).then(function(ims){ return { k: k, pid: pid, Pp: Pp, nE: pid ? ord.indexOf(pid) + 1 : 0, foto: ims[0], peixe: ims[1], cred: !ims[0] && ims[1] && window.CFPeixesFotos && CFPeixesFotos[pid] ? creditoPeixes([pid]) : "" }; });
    },
    est: function(){ return "ouro"; },
    titulo: function(){ return "Olha o que eu peguei"; },
    frases: function(){ return ["Olha o que eu peguei", "Dia de troféu", "Valeu a madrugada", "Peixe bom no anzol"]; },
    texto: function(op, D){ return D.k ? "Olha o " + nomePeixe(D.k.c).toLowerCase() + " que eu peguei!" : "Minha pescaria"; },
    cont: function(o, D){
      if(!D.k) return; var c = o.c, P = o.P, L = o.L, k = D.k, t0 = o.feed ? 150 : 370, t1 = o.feed ? 600 : 960, x0 = 80, w0 = W - 160;
      /* corte da foto sem esticar: paisagem (largura toda), quadrada ou retrato 4:5, centralizada */
      var hf = t1 - t0; if(D.foto && o.op.corte === "quadrado"){ w0 = hf; x0 = (W - w0) / 2; } else if(D.foto && o.op.corte === "retrato"){ w0 = Math.round(hf * 0.8); x0 = (W - w0) / 2; }
      entra(c, 0.5, function(){
        if(D.foto){ var rf = o.op.moldura === "polaroid" ? 6 : 48; if(o.op.moldura === "polaroid"){ c.save(); sombraPx(c, 30); c.fillStyle = "#fbfaf6"; rr(c, x0 - 22, t0 - 22, w0 + 44, hf + 44 + 0, 10); c.fill(); c.restore(); }
          c.save(); rr(c, x0, t0, w0, hf, rf); c.clip(); capa(c, D.foto, x0, t0, w0, hf); var g = c.createLinearGradient(0, t1 - 300, 0, t1); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.6)"); c.fillStyle = g; c.fillRect(x0, t1 - 300, w0, 300); c.restore();
          moldura(c, o.op.moldura, x0, t0, w0, hf, rf, P); }
        else { raios(c, W / 2, (t0 + t1) / 2, (t1 - t0) * 0.75, P.ar); palco(c, D.peixe, W / 2, (t0 + t1) / 2 - 10, Math.min(880, (t1 - t0) * 1.6), rgba(P.ar, 0.32)); }
      });
      if(k.c && k.c.solto) entra(c, 1.3, function(){ seloSolto(c, x0 + 26, t0 + 26); });
      if(D.foto && o.frase) entra(c, 1, function(){ c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 20; par(c, o.frase, x0 + 40, t1 - 44 - (larg(c, o.frase, w0 < 700 ? 46 : 56, 800) > w0 - 80 ? 60 : 0), w0 - 80, w0 < 700 ? 46 : 56, "#fff", 800, w0 < 700 ? 50 : 60, 2); c.restore(); });
      var y = t1 + 34, x = 80;
      if(D.nE) x += selo(o, "ESPÉCIE Nº " + D.nE, x, y, 1.5) + 12;
      if(D.Pp && D.Pp.r) selo(o, RAR[D.Pp.r].toUpperCase(), x, y, 1.7, P.claro ? "rgba(12,29,36,.07)" : "rgba(255,255,255,.12)", P.claro ? P.fg : RARC[D.Pp.r]);
      entra(c, 1.5, function(){ brilho(c, 80, y, 360, 50, 25); });
      var nm = (k.c.qtd > 1 ? k.c.qtd + " × " : "") + nomePeixe(k.c), tn = ajusta(c, nm, W - 160, 86, 800);
      entra(c, 2, function(){ tx(c, nm, 80, y + 136, tn, P.fg, 800); if(D.Pp && D.Pp.sci) tx(c, D.Pp.sci, 82, y + 182, 30, P.f2, 700, "left", "'CF Playfair', serif"); });
      var st2 = []; if(k.c.peso) st2.push([+k.c.peso, 2, "kg", "peso"]); if(k.c.tam) st2.push([+k.c.tam, 0, "cm", "tamanho"]); if(k.c.hora) st2.push([k.c.hora, null, "", "hora"]); if(!st2.length) st2.push([+(k.c.qtd || 1), 0, "", "quantidade"]);
      var ys = y + 212, bw = (W - 160) / st2.length;
      entra(c, 3, function(){ vidro(o, 80, ys, W - 160, 164); st2.forEach(function(v, i){ var cx = 80 + bw * i + bw / 2, val = v[1] === null ? v[0] : fmtNum(conta(v[0], 3), v[1]); numero(c, val, v[2], cx, ys + 98, 84, P.fg, "center", P.f2); rot(c, v[3], cx, ys + 136, P.f3, "center", 20); if(i){ c.fillStyle = P.tri; c.fillRect(80 + bw * i, ys + 34, 2, 96); } }); });
      var cd = k.r.cond || {};
      chipsUma(o, [lugarTxt(k.r, o.op), brDate(k.r.data), cd.mare ? "Maré " + String(cd.mare).toLowerCase() : "", k.c.isca ? "Isca: " + k.c.isca : "", k.c.solto ? "Devolvido ao mar" : ""], ys + 190, 4);
      confete(o);
      rodape(o, { cta: "Registre as suas no app Pesca CF", cred: D.cred });
    } };
  M.recorde = { nome: "Recorde pessoal", ic: "medal", desc: "O seu maior peixe, com o ranking.", feed: true, pode: function(){ return recordes().length > 0; },
    prep: function(){
      var r = recordes()[0]; if(!r) return {};
      var todas = capturas().filter(function(k){ return pidDe(k.c) === r.pid && +k.c.peso > 0; }), antes = todas.filter(function(k){ return (k.r.ts || 0) < (r.k.r.ts || 0); }).sort(function(a, b){ return b.c.peso - a.c.peso; })[0];
      return Promise.all([fotoCaptura(r.k), fotoPeixe(r.pid)]).then(function(ims){ return { r: r, Pp: CFPeixes.porId[r.pid], antes: antes, top: todas.slice().sort(function(a, b){ return b.c.peso - a.c.peso; }).slice(0, 3), foto: ims[0], peixe: ims[1], cred: !ims[0] && window.CFPeixesFotos && CFPeixesFotos[r.pid] ? creditoPeixes([r.pid]) : "" }; });
    },
    est: function(){ return "ouro"; },
    titulo: function(D){ return D.Pp ? "Meu maior " + D.Pp.nome.toLowerCase() : "Recorde pessoal"; },
    frases: function(D){ return [M.recorde.titulo(D), "Recorde batido", "Esse vai pro quadro"]; },
    texto: function(op, D){ return D.r ? "Novo recorde: meu maior " + D.Pp.nome.toLowerCase() + " tem " + fmtNum(D.r.v, 2) + " kg!" : ""; },
    cont: function(o, D){
      if(!D.r) return; var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), rad = o.feed ? 150 : 200, cx = W / 2, cy = y + rad + 10;
      entra(c, 1, function(){
        raios(c, cx, cy, rad * 2.3, P.ar, 28);
        if(D.foto){ c.save(); c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.clip(); capa(c, D.foto, cx - rad, cy - rad, rad * 2, rad * 2); c.restore(); var mo = o.op.moldura; c.strokeStyle = mo === "fina" ? "rgba(255,255,255,.9)" : mo === "polaroid" ? "#fbfaf6" : mo === "dourada" ? "#e9b949" : P.a; c.lineWidth = mo === "fina" ? 4 : mo === "polaroid" ? 22 : 10; c.beginPath(); c.arc(cx, cy, rad + (mo === "polaroid" ? 11 : 6), 0, TAU); c.stroke(); if(mo === "dourada"){ c.strokeStyle = "rgba(255,236,170,.8)"; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, rad + 20, 0, TAU); c.stroke(); } }
        else palco(c, D.peixe, cx, cy, rad * 4, rgba(P.ar, 0.3));
      });
      var fy = cy + rad - 6;
      entra(c, 1.5, function(){ c.fillStyle = rgba(mixc(P.ar, [0, 0, 0], 0.35)); c.beginPath(); c.moveTo(cx - 280, fy + 8); c.lineTo(cx - 320, fy + 38); c.lineTo(cx - 280, fy + 68); c.lineTo(cx + 280, fy + 68); c.lineTo(cx + 320, fy + 38); c.lineTo(cx + 280, fy + 8); c.closePath(); c.fill();
        c.fillStyle = P.a; rr(c, cx - 270, fy, 540, 68, 12); c.fill(); tx(c, "RECORDE PESSOAL", cx, fy + 46, 32, "#2a1a06", 900, "center", "'CF Cinzel', serif"); brilho(c, cx - 270, fy, 540, 68, 12); });
      y = fy + 68 + (o.feed ? 150 : 180);
      entra(c, 2, function(){ numero(c, fmtNum(conta(D.r.v, 2), 2), "kg", cx, y, o.feed ? 140 : 170, P.fg, "center", P.f2); });
      y += 30; if(D.antes) y = gancho(o, "+" + fmtNum(D.r.v - D.antes.c.peso, 2) + " kg sobre o anterior", y, 2.5, true); else y += 20;
      var hT = 34 + D.top.length * 64;
      if(D.top.length > 1 && y + hT <= L.fim){ var md = ["#f2c45a", "#cfd8dc", "#c98b4f"];
        entra(c, 3, function(){ vidro(o, 160, y, W - 320, hT); D.top.forEach(function(k, i){ var yy = y + 18 + i * 64; c.fillStyle = md[i]; c.beginPath(); c.arc(214, yy + 30, 20, 0, TAU); c.fill(); tx(c, (i + 1) + "º", 214, yy + 39, 20, "#2a1a06", 900, "center"); tx(c, fmtNum(k.c.peso, 2) + " kg", 256, yy + 41, 30, P.fg, 800); tx(c, brDate(k.r.data), W - 200, yy + 41, 25, P.f2, 700, "right"); }); }); }
      confete(o);
      rodape(o, { cta: "Qual é o seu recorde?", cred: D.cred });
    } };
  M.colecao = { nome: "Minha coleção", ic: "fish", desc: "Quantos peixes de Ubatuba você já pegou.", feed: true, pode: function(){ return Object.keys(colecaoPids()).length > 0; },
    prep: function(){ var tem = colecaoPids(), L = CFPeixes.lista.slice().sort(function(a, b){ return (tem[b.id] ? 1 : 0) - (tem[a.id] ? 1 : 0) || (a.r || 1) - (b.r || 1); });
      return Promise.all(L.map(function(p){ return fotoPeixe(p.id); })).then(function(ims){ return { tem: tem, L: L, t: Object.keys(tem).length, ims: ims }; }); },
    est: function(){ return "info"; },
    titulo: function(D){ return "Já peguei " + D.t + " de " + D.L.length + " peixes"; },
    frases: function(D){ return [M.colecao.titulo(D), "Bora completar o álbum", "Faltam " + (D.L.length - D.t) + ". E você?"]; },
    texto: function(op, D){ return "Já peguei " + D.t + " dos " + D.L.length + " peixes de Ubatuba. E você?"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, pc = D.L.length ? D.t / D.L.length : 0, y = titulo(o, L.top); y = gancho(o, Math.round(pc * 100) + "% da coleção · e você?", y, 1);
      var ha = 210;
      entra(c, 2, function(){ vidro(o, 80, y, W - 160, ha); var rx = 200, ry = y + ha / 2, p = traco(2);
        c.lineWidth = 22; c.strokeStyle = P.tri; c.beginPath(); c.arc(rx, ry, 74, 0, TAU); c.stroke(); c.strokeStyle = P.claro ? P.at : P.a; c.lineCap = "round"; c.beginPath(); c.arc(rx, ry, 74, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.01, pc * p)); c.stroke(); c.lineCap = "butt";
        tx(c, Math.round(conta(pc * 100, 2)) + "%", rx, ry + 15, 44, P.fg, 300, "center");
        [1, 2, 3].forEach(function(r, i){ var tot = D.L.filter(function(q){ return (q.r || 1) === r; }), ok = tot.filter(function(q){ return D.tem[q.id]; }).length, by = y + 40 + i * 54, bx = 320, bwid = W - 120 - bx;
          tx(c, RAR[r] + "s", bx, by + 20, 23, RARC[r], 800); tx(c, ok + "/" + tot.length, W - 120, by + 20, 23, P.fg, 800, "right");
          c.fillStyle = P.tri; rr(c, bx, by + 30, bwid, 10, 5); c.fill(); if(ok){ c.fillStyle = RARC[r]; rr(c, bx, by + 30, Math.max(10, bwid * ok / tot.length * p), 10, 5); c.fill(); } }); });
      var yg = y + ha + 24, cols = o.feed ? 9 : 7, rows = Math.ceil(D.L.length / cols), cw = (W - 200) / cols, ch = Math.min(cw * 0.75, (L.fim - yg - 40) / rows);
      entra(c, 3, function(){ vidro(o, 80, yg, W - 160, rows * ch + 40); });
      D.L.forEach(function(q, i){ var x = 100 + (i % cols) * cw, yy = yg + 20 + Math.floor(i / cols) * ch, ok = !!D.tem[q.id], im = D.ims[i], p = ease((AN.t - 0.6 - i * 0.012) / 0.3) * sai(); if(p <= 0) return;
        c.save(); c.globalAlpha *= p; c.fillStyle = ok ? rgba(P.ar, 0.2) : P.claro ? "rgba(12,29,36,.05)" : "rgba(0,0,0,.2)"; rr(c, x + 3, yy + 3, cw - 6, ch - 6, 12); c.fill();
        if(im){ var iw = cw - 14, ih = iw * im.height / im.width; if(ih > ch - 12){ ih = ch - 12; iw = ih * im.width / im.height; } if(!ok){ c.filter = "brightness(0)"; c.globalAlpha *= P.claro ? 0.2 : 0.45; } c.drawImage(im, x + (cw - iw) / 2, yy + (ch - ih) / 2, iw, ih); }
        c.restore(); });
      rodape(o, { cta: "Monte a sua coleção no app Pesca CF", cred: "Fotos dos peixes: Wikimedia Commons e iNaturalist, licenças livres (autores na ficha de cada peixe, no app)." });
    } };
  M.lugar = { nome: "Lugar desbloqueado", ic: "flag", desc: "Medalha de bronze, prata ou ouro do lugar.", feed: true, pode: function(){ return !!ultimoLugar(); },
    prep: function(op){ var e = op.e || ultimoLugar(), R = null; try{ R = CF.conquistas.resumo(); }catch(er){} return { e: e, R: R }; },
    est: function(){ return "ouro"; },
    titulo: function(D){ return D.e ? "Desbloqueei " + D.e.L.n.split(" e ")[0] : "Lugar desbloqueado"; },
    frases: function(D){ return [M.lugar.titulo(D), "Mais um no mapa", "Quem sabe onde é?"]; },
    texto: function(op, D){ var e = D.e; return e ? "Desbloqueei " + e.L.n.split(" e ")[0] + " (" + NIVEL[e.nivel][0].toLowerCase() + ") no app Pesca CF!" : ""; },
    cont: function(o, D){
      var e = D.e; if(!e) return; var c = o.c, P = o.P, L = o.L, cor = NIVEL[e.nivel][1], i;
      var y = titulo(o, L.top); y = gancho(o, NIVEL[e.nivel][0] + (D.R ? " · " + D.R.desbl + " de " + D.R.total + " lugares" : ""), y, 1);
      var rad = o.feed ? 120 : 170, cx = W / 2, cy = y + rad + 30;
      entra(c, 2, function(){
        raios(c, cx, cy, rad * 1.9, hexRgb(cor), 32);
        c.fillStyle = "#8b1e2d"; [-1, 1].forEach(function(s){ c.beginPath(); c.moveTo(cx + s * 30, cy + rad * 0.5); c.lineTo(cx + s * rad * 0.75, cy + rad * 1.45); c.lineTo(cx + s * rad * 0.45, cy + rad * 1.3); c.lineTo(cx + s * rad * 0.3, cy + rad * 1.55); c.lineTo(cx - s * 10, cy + rad * 0.7); c.closePath(); c.fill(); });
        c.fillStyle = cor; c.beginPath(); for(i = 0; i < 32; i++){ var b = i * Math.PI / 16, r2 = i % 2 ? rad * 0.88 : rad; c.lineTo(cx + Math.cos(b) * r2, cy + Math.sin(b) * r2); } c.closePath(); c.fill();
        var gm = c.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, 10, cx, cy, rad * 0.85); gm.addColorStop(0, "rgba(255,255,255,.55)"); gm.addColorStop(1, "rgba(0,0,0,.22)"); c.fillStyle = gm; c.beginPath(); c.arc(cx, cy, rad * 0.8, 0, TAU); c.fill();
        tx(c, NIVEL[e.nivel][0].toUpperCase(), cx, cy + rad * 0.1, rad * 0.3, "#fff", 900, "center", "'CF Cinzel', serif");
        for(i = 0; i < 3; i++) estrelaS(c, cx - rad * 0.28 + i * rad * 0.28, cy + rad * 0.38, rad * 0.1, i < e.nivel ? "#fff" : "rgba(0,0,0,.3)");
        c.save(); c.beginPath(); c.arc(cx, cy, rad * 0.8, 0, TAU); c.clip(); brilho(c, cx - rad, cy - rad, rad * 2, rad * 2, 0); c.restore();
      });
      y = cy + rad * 1.55 + 30;
      var nm = ["Bronze", "Prata", "Ouro"], dsc = ["pescou aqui", "pegou peixe", "3 espécies"], sw = (W - 160 - 24) / 3;
      nm.forEach(function(t, k){ var x = 80 + k * (sw + 12), on = e.nivel >= k + 1; entra(c, 3 + k * 0.4, function(){ c.fillStyle = on ? NIVEL[k + 1][1] : P.tri; rr(c, x, y, sw, 88, 22); c.fill(); tx(c, t, x + sw / 2, y + 40, 28, on ? "#1b1206" : P.f2, 900, "center"); tx(c, dsc[k], x + sw / 2, y + 70, 20, on ? "rgba(27,18,6,.75)" : P.f3, 700, "center"); }); });
      y += 112;
      var ps = Object.keys(e.peixes || {}), bw = (W - 160) / 3, ys = y;
      if(ys + 160 <= L.fim) entra(c, 4.5, function(){ vidro(o, 80, ys, W - 160, 160); [[e.vis, "visitas"], [e.qtd, "peixes"], [ps.length, "espécies"]].forEach(function(v, k){ var x = 80 + bw * k + bw / 2; numero(c, String(Math.round(conta(+v[0] || 0, 4.5))), "", x, ys + 98, 90, P.fg, "center"); rot(c, v[1], x, ys + 136, P.f3, "center", 20); if(k){ c.fillStyle = P.tri; c.fillRect(80 + bw * k, ys + 32, 2, 96); } }); });
      if(ys + 236 <= L.fim) chipsUma(o, ps.slice(0, 4).map(function(p){ return CFPeixes.porId[p] ? CFPeixes.porId[p].nome : p; }), ys + 184, 5);
      confete(o);
      rodape(o, { cta: "Desbloqueie lugares no app Pesca CF" });
    } };
  M.mes = { nome: "Resumo do mês", ic: "calendar", desc: "Pescarias, peixes e o maior do mês.", feed: true, pode: function(){ return statMes(refMes()).regs > 0; },
    prep: function(){ var ref = refMes(), s = statMes(ref), d = new Date(ref); d.setDate(0); var sp = statMes(d.getTime()), top = Object.keys(s.esp).sort(function(a, b){ return s.esp[b] - s.esp[a]; })[0];
      return (top ? fotoPeixe(top) : Promise.resolve(null)).then(function(im){ return { ref: ref, s: s, sp: sp, refAnt: d.getTime(), top: top, im: im }; }); },
    est: function(){ return "info"; },
    titulo: function(D){ return "Meu " + mesNome(D.ref) + " de pesca"; },
    frases: function(D){ return [M.mes.titulo(D), "Que mês!", "Bora bater esse número"]; },
    texto: function(op, D){ return "Meu " + mesNome(D.ref) + " de pesca: " + D.s.regs + " pescarias e " + D.s.peixes + " peixes!"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, s = D.s, dif = s.peixes - D.sp.peixes, y = titulo(o, L.top);
      y = gancho(o, D.sp.regs ? (dif >= 0 ? "+" + dif : String(dif)) + " peixes que " + mesNome(D.refAnt) : "Primeiro mês no app", y, 1);
      entra(c, 2, function(){ numero(c, String(Math.round(conta(s.peixes, 2))), "peixes", 72, y + 190, o.feed ? 200 : 240, P.fg, "left", P.f2); });
      y += o.feed ? 236 : 276;
      var bw = (W - 160 - 20) / 2, ne = Object.keys(s.esp).length, cel = [[String(s.regs), "pescarias"], [String(Object.keys(s.dias).length), "dias no mar"], [String(ne), "espécies"], [s.maior ? fmtNum(s.maior.peso, 1) + " kg" : "--", "maior peixe"]];
      cel.forEach(function(q, i){ var x = 80 + (i % 2) * (bw + 20), yy = y + Math.floor(i / 2) * 150; entra(c, 3 + i * 0.4, function(){ vidro(o, x, yy, bw, 130, 32); tx(c, q[0], x + 36, yy + 74, 56, P.fg, 300); rot(c, q[1], x + 38, yy + 108, P.f3, "left", 20); }); });
      y += 300;
      if(D.top && y + 150 <= L.fim) entra(c, 5, function(){ vidro(o, 80, y, W - 160, 150, 32); if(D.im){ var iw = 220, ih = Math.min(120, iw * D.im.height / D.im.width); c.drawImage(D.im, 110, y + (150 - ih) / 2, iw, ih); } rot(c, "o que mais saiu", 360, y + 58, P.f3); tx(c, CFPeixes.porId[D.top].nome + " · " + s.esp[D.top], 360, y + 106, 38, P.fg, 800); });
      rodape(o, { cta: "Registre as suas no app Pesca CF", cred: D.top && D.im && y + 150 <= L.fim ? creditoPeixes([D.top]) : "" });
    } };
  M.duelo = { nome: "Duelo da dupla", ic: "users", desc: "Quem pescou mais no mês, você ou o seu par.", feed: true,
    pode: function(){ var d = dupla(); if(d.length < 2) return false; var s = statMes(refMes()); return (s.quem[d[0]] || 0) + (s.quem[d[1]] || 0) > 0; },
    prep: function(){ var d = dupla(), ref = refMes(), s = statMes(ref); return { d: d, ref: ref, a: s.quem[d[0]] || 0, b: s.quem[d[1]] || 0 }; },
    est: function(){ return "ouro"; },
    titulo: function(D){ return "Duelo de " + mesNome(D.ref); },
    frases: function(D){ return [M.duelo.titulo(D), "Quem pesca mais aqui?", "Revanche no fim de semana"]; },
    texto: function(op, D){ return D.d[0] + " " + D.a + " × " + D.b + " " + D.d[1] + " em " + mesNome(D.ref) + ". Quem pesca mais aí?"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, a = D.a, b = D.b, y = titulo(o, L.top);
      y = gancho(o, a === b ? "Empate! Bora desempatar" : (a > b ? D.d[0] : D.d[1]) + " na frente por " + Math.abs(a - b), y, 1);
      var h = Math.min(560, L.fim - y - 10), w = (W - 160 - 60) / 2;
      [[D.d[0], a, 80], [D.d[1], b, 80 + w + 60]].forEach(function(q, i){
        var lid = a !== b && q[1] === Math.max(a, b), x = q[2], cx = x + w / 2;
        entra(c, 2 + i * 0.5, function(){
          vidro(o, x, y, w, h); if(lid){ c.strokeStyle = P.a; c.lineWidth = 4; rr(c, x + 2, y + 2, w - 4, h - 4, 40); c.stroke(); }
          if(lid){ var yy = y + h * 0.2, s2 = 1 + 0.06 * pulso(); c.save(); c.translate(cx, yy); c.scale(s2, s2); c.fillStyle = P.a; c.beginPath(); c.moveTo(-64, 34); c.lineTo(-64, -20); c.lineTo(-32, 8); c.lineTo(0, -38); c.lineTo(32, 8); c.lineTo(64, -20); c.lineTo(64, 34); c.closePath(); c.fill(); c.restore(); }
          numero(c, String(Math.round(conta(q[1], 2 + i * 0.5))), "", cx, y + h * 0.66, Math.min(240, h * 0.45), lid ? P.at : P.fg, "center");
          par(c, q[0], cx, y + h * 0.84, w - 40, 40, P.fg, 800, 46, 2, "center"); rot(c, "peixes", cx, y + h * 0.75, P.f3, "center", 20);
        });
      });
      entra(c, 2.5, function(){ c.fillStyle = P.claro ? "#fff" : "#0b2229"; c.beginPath(); c.arc(W / 2, y + h / 2, 44, 0, TAU); c.fill(); tx(c, "×", W / 2, y + h / 2 + 18, 54, P.f2, 800, "center"); });
      rodape(o, { cta: a === b ? "Ainda dá tempo de virar" : "Monte o seu duelo no app Pesca CF" });
    } };

  /* ---------- convite, pescando agora e rádio ---------- */
  M.convite = { extraTitulo: function(D){ return "Hora a hora: " + nomeDia(D.dia); }, extra: function(o, D){ cenaDia(o, D.dia); }, nome: "Convite de pescaria", ic: "chat", desc: "Chame a turma com a previsão da hora.", pode: function(){ return !!(st() && st().weather); },
    prep: function(op){ var t = tConvite(op), cd = {}; try{ cd = CFPrev.conditions(t) || {}; }catch(e){} return { t: t, cd: cd, dia: op.dia === undefined ? 1 : +op.dia, onde: op.onde || nomeLugar(), leva: levarDe(t, cd) }; },
    est: function(D){ var s = D.cd.nota; return !n(s) ? "info" : s >= 55 ? "bom" : s >= 35 ? "atencao" : "perigo"; },
    titulo: function(D){ return "Bora pescar " + nomeDia(D.dia) + "?"; },
    frases: function(D){ return [M.convite.titulo(D), "Quem vem?", "Partiu pesca " + nomeDia(D.dia)]; },
    texto: function(op, D){ return "Bora pescar " + nomeDia(D.dia) + " às " + hh(D.t) + (op.onde ? " em " + op.onde : "") + "? Leva " + D.leva.slice(0, 4).join(", ") + "."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, cd = D.cd, y = titulo(o, L.top);
      entra(c, 1, function(){ numero(c, hh(D.t), "", 72, y + 200, 230, P.fg); });
      entra(c, 1.5, function(){ ico(c, "pin", 98, y + 250, 34, P.at); tx(c, D.onde, 130, y + 262, 34, P.fg, 800); tx(c, cap(dataTxt(D.t)), 82, y + 310, 28, P.f2, 700); });
      var yc = y + 360, h = 380;
      entra(c, 2, function(){ vidro(o, 80, yc, W - 160, h); medidor(o, 250, yc + h / 2 + 6, 124, cd.nota, 2, "previsão"); });
      var cw = (W - 160 - 400) / 2, cols = [["vento", n(cd.vento) ? Math.round(cd.vento) + " km/h" : "--", "vento"], ["onda", n(cd.onda) ? fmtNum(cd.onda, 1) + " m" : "--", "ondas"], ["mare", cd.mare ? String(cd.mare).split(" ")[0] : "--", "maré"], ["lua", cd.lua ? cd.lua.replace("Lua ", "") : "--", "lua"]];
      cols.forEach(function(q, i){ item(o, q[0], q[1], q[2], 430 + (i % 2) * cw, yc + 80 + Math.floor(i / 2) * 130, cw - 10, 2.5 + i * 0.5); });
      var yl = yc + h + 30;
      if(D.leva && yl + 130 < L.fim){ entra(c, 3.5, function(){ rot(c, "Não esquece", 80, yl + 20, P.f3, "left", 20); }); levaChips(o, D.leva, yl + 40, L.fim, 4); }
      rodape(o, { aviso: "Previsão do app Pesca CF. Confira de novo antes de sair.", cta: "Responde aí: vai ou não vai?" });
    } };
  M.agora = { extraTitulo: function(){ return "Hora a hora: hoje"; }, extra: function(o){ cenaDia(o, 0); }, nome: "Pescando agora", ic: "rod", desc: "Mostre que está no mar, só com a região.", pode: function(){ return !!(st() && st().weather); },
    prep: function(){ var t = Date.now(), cd = {}; try{ cd = CFPrev.conditions(t) || {}; }catch(e){} var pl = CFPrev.place() || { lat: -23.45, lon: -45.07 }, u = null; try{ u = JSON.parse(localStorage.getItem("cf_ult_pos") || "null"); }catch(e){}
      return { t: t, cd: cd, reg: u && n(u.la) ? regiao(u.la, u.lo) : regiao(pl.lat, pl.lon) }; },
    est: function(){ return "info"; },
    titulo: function(D){ var s = D.cd.nota; return n(s) && s >= 75 ? "Tô no mar, e o mar tá bom" : "Tô no mar agora"; },
    frases: function(D){ return [M.agora.titulo(D), "Hoje o escritório é aqui", "Pescando agora", "Tá dando peixe?"]; },
    vivo: function(D){ return "Agora · " + hh(D.t); },
    texto: function(){ return "Pescando agora em Ubatuba!"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, cd = D.cd, y = titulo(o, L.top), cy = y + 230;
      entra(c, 1, function(){ var pu = pulso(); for(var k = 3; k >= 1; k--){ c.fillStyle = rgba(P.ar, 0.08 + (3 - k) * 0.04); c.beginPath(); c.arc(W / 2, cy, 60 * k + 30 * pu, 0, TAU); c.fill(); } c.fillStyle = P.a; c.beginPath(); c.arc(W / 2, cy, 60, 0, TAU); c.fill(); ico(c, "pin", W / 2, cy, 64, "#06161c"); });
      entra(c, 2, function(){ tx(c, D.reg, W / 2, cy + 280, 52, P.fg, 800, "center"); tx(c, cap(dataTxt(D.t)), W / 2, cy + 330, 28, P.f2, 700, "center"); });
      var yc = cy + 380, cw = (W - 160 - 40) / 2, cols = [["mare", cd.mare ? String(cd.mare).split(" ")[0] : "--", "maré"], ["vento", n(cd.vento) ? Math.round(cd.vento) + " km/h" : "--", "vento"], ["onda", n(cd.onda) ? fmtNum(cd.onda, 1) + " m" : "--", "ondas"], ["lua", cd.lua ? cd.lua.replace("Lua ", "") : "--", "lua"]];
      if(yc + 290 <= L.fim){ entra(c, 3, function(){ vidro(o, 80, yc, W - 160, 290); }); cols.forEach(function(q, i){ item(o, q[0], q[1], q[2], 120 + (i % 2) * cw, yc + 40 + Math.floor(i / 2) * 120, cw - 20, 3.5 + i * 0.4); }); }
      rodape(o, { aviso: "O lugar aparece só pela região: o seu ponto de pesca fica com você.", cta: "Previsão da hora no app Pesca CF" });
    } };
  M.radio = { nome: "Rádio Costa Azul", ic: "wifi", desc: "Ouvindo a Costa Azul FM 103.1 no app.", pode: function(){ return true; },
    prep: function(){ return img(CF.radio && CF.radio.logo).then(function(im){ return { im: im }; }); },
    est: function(){ return "radio"; },
    titulo: function(){ return "Trilha sonora da pescaria"; },
    frases: function(){ var b = CF.feriados && Feriados.proximo(), l = ["Trilha sonora da pescaria", "Ouvindo Costa Azul", "Pescando com som", "Rádio boa no mar"]; if(b && Feriados.emDias(b) <= 3) l.splice(1, 0, "Ouça a Costa Azul na estrada"); return l; },
    vivo: function(){ return "Ao vivo"; },
    texto: function(){ return "Ouvindo a Costa Azul FM 103.1, a rádio de Ubatuba e região, no app Pesca CF."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top); y = gancho(o, "FM 103.1 · Ubatuba e região", y, 1);
      var cx = W / 2, cy = y + 260;
      entra(c, 2, function(){ c.fillStyle = rgba(P.ar, 0.14); c.beginPath(); c.arc(cx, cy, 260, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, cy, 210, 0, TAU); c.fill(); if(D.im){ c.save(); c.beginPath(); c.arc(cx, cy, 200, 0, TAU); c.clip(); capa(c, D.im, cx - 200, cy - 200, 400, 400); c.restore(); } });
      var yb = cy + 360;
      entra(c, 3, function(){ for(var i = 0; i < 21; i++){ var ba = 0.5 + 0.5 * Math.sin(TAU * (AN.ph * (2 + i % 3)) + i * 1.7), hb = AN.t > 50 ? 30 + Math.abs(Math.sin(i * 1.7)) * 80 : 24 + ba * 90; c.fillStyle = P.claro ? P.at : P.a; rr(c, 150 + i * 38, yb - hb / 2, 20, hb, 10); c.fill(); } });
      entra(c, 4, function(){ tx(c, "@costaazulfm", cx, yb + 150, 56, P.fg, 800, "center"); });
      rodape(o, { cta: "Ouça no app Pesca CF" });
    } };
  /* ---------- ouvinte da Costa Azul: tempo ouvindo a rádio no app e as conquistas ---------- */
  function rtR(){ try{ return CF.radioTempo.resumo(); }catch(e){ return null; } }
  M.ouvinte = { nome: "Ouvinte da Costa Azul", ic: "clock", desc: "Quanto tempo você já ouviu a rádio no app e as conquistas.", feed: true,
    pode: function(){ var R = rtR(); return !!(R && R.tot >= 60000); },
    prep: function(op){
      var R = rtR(); if(!R) return Promise.reject("sem");
      var cq = op.cq ? CF.radioTempo.RCQ.filter(function(c){ return c.id === op.cq && R.cq[c.id]; })[0] : null;
      var ok = CF.radioTempo.RCQ.filter(function(c){ return R.cq[c.id]; });
      return Promise.all([img(CF.radio && CF.radio.logo), cq ? icone(cq.ic, "#0b2a3e", 200) : null]).then(function(r){ return { R: R, cq: cq, im: r[0], icI: r[1], n: ok.length, de: CF.radioTempo.RCQ.length, ult: ok.sort(function(a, b){ return R.cq[b.id] - R.cq[a.id]; }).slice(0, 3) }; });
    },
    est: function(){ return "radio"; },
    titulo: function(D){ return D.cq ? "Conquista: " + D.cq.n : CF.radioTempo.tempo(D.R.tot, 1) + " ouvindo a Costa Azul"; },
    frases: function(D){ return [M.ouvinte.titulo(D), "Minha trilha sonora tem nome", "Ouvinte da Costa Azul", "Rádio ligada, linha na água"]; },
    vivo: function(){ return "FM 103.1"; },
    texto: function(op, D){ return (D.cq ? "Ganhei a conquista " + D.cq.n + " (" + D.cq.d.toLowerCase() + "). " : "") + "Já são " + CF.radioTempo.tempo(D.R.tot) + " ouvindo a Costa Azul FM 103.1, a rádio de Ubatuba e região, no app Pesca CF. Ouça você também!"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), R = D.R, cx = W / 2, T = CF.radioTempo.tempo;
      y = gancho(o, "Costa Azul FM 103.1 · Ubatuba e região", y, 1);
      var feed = L.top < 300, rad = feed ? (D.cq ? 95 : 115) : (D.cq ? 125 : 145), cy = y + rad + 40;
      entra(c, 2, function(){
        for(var i = 0; i < 3; i++){ var pr = (AN.ph + i / 3) % 1; c.strokeStyle = rgba(P.ar, 0.5 * (1 - pr)); c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, rad + 20 + pr * 90, 0, TAU); c.stroke(); }
        c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.fill();
        if(D.cq){ c.fillStyle = "#f2c45a"; c.beginPath(); c.arc(cx, cy, rad - 10, 0, TAU); c.fill(); if(D.icI) c.drawImage(D.icI, cx - rad * 0.55, cy - rad * 0.55, rad * 1.1, rad * 1.1); }
        else if(D.im){ c.save(); c.beginPath(); c.arc(cx, cy, rad - 8, 0, TAU); c.clip(); capa(c, D.im, cx - rad + 8, cy - rad + 8, (rad - 8) * 2, (rad - 8) * 2); c.restore(); }
      });
      y = cy + rad + (feed ? 60 : 90);
      if(D.cq){
        entra(c, 3, function(){ tx(c, "CONQUISTA DA RÁDIO", cx, y, 30, P.a, 900, "center", null, 3); tx(c, D.cq.n, cx, y + 70, 64, P.fg, 900, "center"); tx(c, D.cq.d, cx, y + 124, 32, P.f2, 700, "center"); });
        y += feed ? 170 : 200;
      }
      var tt = T(R.tot);
      entra(c, D.cq ? 4 : 3, function(){ tx(c, tt, cx, y + (D.cq ? 60 : 110), D.cq ? 96 : 170, P.fg, 900, "center"); tx(c, "ouvindo a Costa Azul no app", cx, y + (D.cq ? 112 : 180), 34, P.f2, 800, "center"); });
      y += D.cq ? 150 : 225;
      var nums = [[T(R.hoje, 1), "hoje"], [R.seguidos + (R.seguidos === 1 ? " dia" : " dias"), "seguidos"], [T(R.maior, 1), "maior sessão"]], bw = 290;
      if(y + 130 <= L.cta - 40) entra(c, 5, function(){ nums.forEach(function(n, i){ var x = cx - bw * 1.5 - 15 + i * (bw + 15); c.fillStyle = P.claro ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.09)"; rr(c, x, y, bw, 130, 26); c.fill(); tx(c, n[0], x + bw / 2, y + 62, 44, P.fg, 900, "center"); tx(c, n[1], x + bw / 2, y + 104, 26, P.f2, 700, "center"); }); });
      y += 170;
      if(!feed && y < L.fim - 120) entra(c, 6, function(){ tx(c, D.n + " de " + D.de + " conquistas da rádio", cx, y + 30, 32, P.a, 900, "center"); if(D.ult.length && !D.cq) tx(c, D.ult.map(function(x){ return x.n; }).join(" · "), cx, y + 80, 26, P.f2, 700, "center"); });
      rodape(o, { cta: "Ouça a Costa Azul no app Pesca CF" });
    } };
  function dlR(){ try{ var eu = CF.downloads && CF.downloads.eu(); if(!eu) return null; return { eu: eu, T: CF.downloads.total(), f: CF.downloads.faixa(eu.n), fmt: CF.downloads.fmt }; }catch(e){ return null; } }
  M.numero = { nome: "Pescador nº", ic: "star", desc: "O seu número de chegada no app: quem baixou antes tem número menor.", feed: true,
    pode: function(){ return !!dlR(); },
    prep: function(){ var R = dlR(); return R ? Promise.resolve(R) : Promise.reject("sem"); },
    est: function(){ return "ouro"; },
    titulo: function(D){ return "Pescador nº " + D.fmt(D.eu.n) + " do Pesca CF"; },
    frases: function(D){ return [M.numero.titulo(D), D.f.nome, "Cheguei cedo no Pesca CF", "Qual é o seu número?"]; },
    vivo: function(D){ return D.f.sel || "Pesca CF"; },
    texto: function(op, D){ return "Sou o pescador nº " + D.fmt(D.eu.n) + " do Pesca CF, o app de pesca de Ubatuba" + (D.f.sel ? " (" + D.f.sel.toLowerCase() + ")" : "") + ". Cada pessoa ganha o número da ordem em que chegou: quem baixa antes fica com número menor. Qual vai ser o seu?"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), cx = W / 2, feed = L.top < 300, n = D.fmt(D.eu.n);
      y = gancho(o, "O app de pesca de Ubatuba · Casal Firmino", y, 1);
      var rad = feed ? 160 : 215, cy = y + rad + 50;
      entra(c, 2, function(){
        for(var i = 0; i < 3; i++){ var pr = (AN.ph + i / 3) % 1; c.strokeStyle = "rgba(242,196,90," + (0.5 * (1 - pr)).toFixed(3) + ")"; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, rad + 20 + pr * 90, 0, TAU); c.stroke(); }
        var g = c.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad); g.addColorStop(0, "#f8e6b8"); g.addColorStop(0.5, "#e9b949"); g.addColorStop(1, "#c98a32");
        c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.fill();
        c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 4; c.setLineDash([8, 10]); c.beginPath(); c.arc(cx, cy, rad - 22, 0, TAU); c.stroke(); c.setLineDash([]);
        tx(c, "PESCADOR", cx, cy - rad * 0.36, rad * 0.16, "#3a2a06", 900, "center", null, 4);
        var fs = n.length <= 2 ? rad * 0.78 : n.length <= 3 ? rad * 0.62 : n.length <= 5 ? rad * 0.46 : rad * 0.36;
        tx(c, "nº " + n, cx, cy + fs * 0.36, fs, "#1d1503", 900, "center");
      });
      y = cy + rad + (feed ? 70 : 110);
      entra(c, 3, function(){ tx(c, D.f.nome, cx, y, feed ? 54 : 64, P.fg, 900, "center"); if(D.f.sel) tx(c, D.f.sel.toUpperCase(), cx, y + (feed ? 56 : 70), 30, "#f2c45a", 900, "center", null, 3); });
      y += feed ? 120 : 160;
      if(y < L.cta - 120) entra(c, 4, function(){ tx(c, "Quem baixa antes fica com número menor.", cx, y, 32, P.f2, 700, "center"); if(D.T && D.T.site) tx(c, "Hoje o app já tem " + D.fmt(D.T.site) + " downloads.", cx, y + 48, 32, P.f2, 700, "center"); });
      rodape(o, { cta: "Baixe o Pesca CF e pegue o seu número" });
    } };
  /* ---------- "Você sabia?": 30 temas que explicam o app, o mar e os peixes, com os números do dia ---------- */
  function cargaH(h){ return Math.exp(-h / 36); }
  function riscoC(C){ return 100 * (1 - Math.exp(-C / 30)); }
  function riscoO(Hs){ return Math.max(0, Math.min(1, (Hs - 0.7) / 1.3)) * 70; }
  function nomeP(i){ return PRAIAS_AGUA[i].n.split(" e ")[0].replace(/ \(.*\)/, ""); }
  function pior(l, k){ return l.slice().sort(function(a, b){ return (b[k || "risco"] || 0) - (a[k || "risco"] || 0); })[0] || null; }
  function hojeX(X){ return X && X.l && X.l.length; }
  var SAB = [
    /* série 1: a água turva */
    { id: "serra", n: "Chuva na serra", s: 1, ic: "chuva", viz: "mapa", q: "A chuva que suja a praia cai na serra, não na praia",
      r: "O barro desce pelos rios da Serra do Mar e chega ao mar pela boca do rio.", t2: "Por que o app olha a serra",
      pts: ["Para cada uma das 13 praias, o app mede a chuva na serra logo acima dela.", "A chuva na própria praia conta menos: 40% da chuva da serra.", "Por isso pode fazer sol na praia e a água estar marrom: choveu lá em cima."],
      hoje: function(X){ if(!hojeX(X)) return null; var p = pior(X.l, "c48"); return p && p.c48 >= 1 ? "Hoje: " + Math.round(p.c48) + " mm na serra em 48 h acima de " + nomeP(p.i) + "." : "Hoje: quase nada de chuva na serra nas últimas 48 h."; } },
    { id: "rios", n: "Cada praia, um rio", s: 1, ic: "pin", viz: "mapa", q: "Cada praia de Ubatuba tem o seu rio",
      r: "Uma praia pode estar suja e a vizinha limpa: depende de qual rio recebeu a chuva.", t2: "Os rios que o app acompanha",
      pts: ["Itaguá recebe o Rio Acaraú; Iperoig, o Rio Grande e o Rio Lagoa.", "Perequê-Açu recebe o Rio Indaiá; Itamambuca, o rio do mesmo nome.", "No Sul, Lagoinha, Maranduba e Tabatinga têm cada uma o seu rio."],
      hoje: function(X){ if(!hojeX(X)) return null; var r = X.l.filter(function(a){ return a.R >= 25; }).map(function(a){ return PRAIAS_AGUA[a.i].rio; }); return r.length ? "Hoje descem barro: " + r.slice(0, 3).join(", ") + (r.length > 3 ? " e mais " + (r.length - 3) : "") + "." : "Hoje nenhum rio está levando muito barro."; } },
    { id: "ontem", n: "A chuva de ontem", s: 1, ic: "relogio", viz: "decai", q: "A chuva de ontem ainda suja a água hoje",
      r: "O app soma a chuva dos últimos 7 dias, mas cada hora vale menos com o tempo.", t2: "Quanto cada chuva ainda pesa",
      pts: ["Chuva de agora vale 100%.", "Chuva de um dia e meio atrás vale cerca de um terço (37%).", "Chuva de 3 dias atrás vale só 14%, e depois de uma semana quase nada."],
      hoje: function(X){ if(!hojeX(X)) return null; var p = pior(X.l, "C"); return p ? "Hoje a chuva acumulada que ainda pesa em " + nomeP(p.i) + " equivale a " + Math.round(p.C) + " mm." : null; } },
    { id: "limite", n: "O limite do barro", s: 1, ic: "gota", viz: "satura", q: "Os primeiros milímetros de chuva são os que mais sujam",
      r: "Depois de uns 30 mm, a água já está marrom: cada milímetro a mais muda pouco.", t2: "A conta da chuva",
      pts: ["10 mm de chuva que ainda pesam já dão 28 pontos de 100.", "30 mm dão 63 pontos.", "60 mm dão 86: a curva vai deitando, porque a água não fica mais marrom do que marrom."],
      hoje: function(X){ if(!hojeX(X)) return null; var p = pior(X.l, "R"); return p ? "Hoje: " + Math.round(p.C) + " mm acumulados em " + nomeP(p.i) + " = " + Math.round(p.R) + " pontos pela chuva." : null; } },
    { id: "onda", n: "Onda turva", s: 1, ic: "onda", viz: "onda", q: "Onda também turva o mar, mesmo sem chuva",
      r: "Acima de 0,7 m a onda revira a areia e o barro do fundo.", t2: "A conta da onda",
      pts: ["Até 0,7 m de onda: nada muda na água.", "Com 1,3 m: a onda sozinha já soma 32 pontos.", "Com 2 m ou mais: 70 pontos, praia suja só de mar mexido."],
      hoje: function(X){ if(!hojeX(X)) return null; var p = pior(X.l, "Hs"); return p && n(p.Hs) ? "Hoje: ondas de até " + fmtNum(p.Hs, 1) + " m em " + nomeP(p.i) + " = " + Math.round(p.O) + " pontos pela onda." : null; } },
    { id: "junta", n: "Chuva + onda", s: 1, ic: "alerta", viz: "junta", q: "Chuva e onda juntas não se somam inteiras",
      r: "O app pega o maior dos dois e soma um terço do outro.", t2: "Como as duas se juntam",
      pts: ["Exemplo: chuva 60 e onda 30 dão 60 + um terço de 30 = 70, e não 90.", "Isso porque a água já turva pela chuva não fica o dobro mais turva com a onda.", "Depois entram a maré, os barcos e a praia cheia."],
      hoje: function(X){ if(!hojeX(X)) return null; var p = pior(X.l); if(!p) return null; var j = Math.round(Math.max(p.R, p.O) + 0.35 * Math.min(p.R, p.O)); return "Hoje em " + nomeP(p.i) + ": chuva " + Math.round(p.R) + " e onda " + Math.round(p.O) + " dão " + j + (p.risco !== j ? "; com maré, barcos e praia cheia, a nota fica " + p.risco + "." : "."); } },
    { id: "mare", n: "Maré e rio", s: 1, ic: "mare", viz: "mare", q: "A maré muda a cor da água perto do rio",
      r: "Na vazante, a maré puxa a água do rio para a praia. Na enchente, o mar empurra o barro de volta.", t2: "O que a maré faz",
      pts: ["Maré vazando: a água barrenta do rio se espalha pela praia e a nota piora um pouco.", "Maré enchendo: entra água limpa do mar e a nota melhora.", "Só faz diferença quando o rio está levando barro."],
      hoje: function(X){ var m = X && X.cd && X.cd.mare; return m ? "Agora a maré está " + String(m).toLowerCase() + "." : null; } },
    { id: "barcos", n: "Barcos parados", s: 1, ic: "pin", viz: "barcos", q: "Barco parado escurece a água, mesmo sem chuva",
      r: "Óleo, combustível e tinta de casco deixam a água mais escura perto dos píeres e marinas.", t2: "Onde o app soma sujeira de barco",
      pts: ["Píer do Itaguá: soma 20 pontos.", "Marinas do Saco da Ribeira: 18. Barra do Rio Grande: 12.", "Bagre e parati rondam os barcos atrás de restos, mas não tire isca nem marisco da areia ali."],
      hoje: null },
    { id: "cheia", n: "Praia cheia", s: 1, ic: "cal", viz: "icone", q: "Praia cheia deixa a água mais suja",
      r: "Em feriado e na temporada, mais gente e mais barcos turvam a água das praias da cidade.", t2: "Quem sente mais",
      pts: ["Iperoig, Itaguá e Enseada são as que mais sentem a lotação.", "Maranduba e Perequê-Açu vêm logo depois.", "O app soma até 8 pontos nos dias de praia lotada."],
      hoje: function(X){ var lo = 0, f = null; try{ lo = Feriados.lotacao(Date.now()); f = Feriados.proximo(); }catch(e){} return lo >= 0.5 ? "Hoje as praias da cidade estão cheias: o app já está somando." : f && f.n ? "Próximo feriado: " + f.n.split(" e ")[0] + "." : null; } },
    { id: "cores", n: "As 3 cores", s: 1, ic: "gota", viz: "escala", q: "A cor da praia no app vem de uma nota de 0 a 100",
      r: "Abaixo de 35 é limpa, de 35 a 64 é meio turva e de 65 para cima é suja.", t2: "De onde vem a nota",
      pts: ["Chuva na serra e ondas são a base da nota.", "Maré, barcos parados, praia cheia e os seus avisos ajustam para cima ou para baixo.", "Quem quiser pode deixar o app mais ou menos exigente nos filtros."],
      hoje: function(X){ if(!hojeX(X)) return null; var c = [0, 0, 0]; X.l.forEach(function(a){ c[a.nv]++; }); return "Hoje: " + c[0] + " limpas, " + c[1] + " meio turvas e " + c[2] + " sujas."; } },
    { id: "volta", n: "Quando limpa", s: 1, ic: "relogio", viz: "decai", q: "Dá para saber quando a água volta a ficar limpa",
      r: "Pela chuva que ainda pesa, o app calcula em quantas horas o barro baixa.", t2: "A contagem do app",
      pts: ["Se não chover de novo, a chuva acumulada vai perdendo força hora a hora.", "Quando ela cai abaixo de 12 mm, a praia volta a ficar limpa.", "Chuva nova reinicia a conta, por isso vale olhar de novo."],
      hoje: function(X){ if(!hojeX(X)) return null; var p = pior(X.l, "limpaEm"); return p && p.limpaEm > 0 ? nomeP(p.i) + ": limpa em cerca de " + p.limpaEm + " h, se não chover." : "Hoje nenhuma praia está esperando o barro baixar."; } },
    { id: "avise", n: "O app aprende", s: 1, ic: "pin", viz: "icone", q: "O app aprende com os seus avisos sobre a água",
      r: "Cada aviso seu ajusta a nota daquela praia, neste celular, pelos próximos 45 dias.", t2: "Como avisar",
      pts: ["Abra o mapa da água e toque na praia.", "Diga se está limpa, turva ou suja, ou se tem água-viva.", "Quanto mais você avisa, mais a estimativa se ajusta às praias onde você pesca."],
      hoje: null },
    { id: "impropria", n: "Turva não é imprópria", s: 1, ic: "alerta", viz: "icone", q: "Água turva não é o mesmo que água imprópria",
      r: "O app estima a visibilidade para a pesca. Se dá para nadar é outra medida, feita pela CETESB.", t2: "Duas coisas diferentes",
      pts: ["Turbidez: quanto barro tem na água. É o que o app estima.", "Balneabilidade: se a água tem esgoto (bactérias). Quem mede é a CETESB, toda semana.", "Água limpa pode estar imprópria e água turva pode estar própria. Para nadar, veja a CETESB."],
      hoje: null },
    { id: "pescaturva", n: "Pescar na turva", s: 1, ic: "peixe", viz: "icone", q: "Água turva nem sempre é ruim para pescar",
      r: "Muitos pescadores procuram o robalo na boca do rio com a água um pouco turva.", t2: "Cada água, um jeito",
      pts: ["Água um pouco turva: o peixe enxerga menos a linha e chega mais perto.", "Água muito suja: a isca some; use isca com cheiro ou que faça barulho.", "Água limpa: linha mais fina e isca mais natural."],
      hoje: function(X){ if(!hojeX(X)) return null; var t = X.l.filter(function(a){ return a.nv === 1; }).map(function(a){ return nomeP(a.i); }); return t.length ? "Hoje um pouco turvas: " + t.slice(0, 3).join(", ") + "." : null; } },
    /* série 2: mar e previsão */
    { id: "nota", n: "Nota da pesca", s: 2, ic: "peixe", viz: "nota", q: "A nota da pesca junta 4 coisas",
      r: "Lua e sol (35%), ondas (25%), vento (20%) e chance de chuva (20%).", t2: "Como sai a nota",
      pts: ["Lua e sol: a atividade solunar, as horas em que o peixe costuma comer mais.", "Mar calmo, vento fraco e pouca chance de chuva somam pontos.", "75 ou mais é ótima, 55 boa, 35 regular e abaixo disso fraca."],
      hoje: function(X){ var cd = X && X.cd; return cd && n(cd.nota) ? "Agora: nota " + Math.round(cd.nota) + (cd.notaTxt ? " (" + String(cd.notaTxt).toLowerCase() + ")" : "") + "." : null; } },
    { id: "atraso", n: "A maré atrasa", s: 2, ic: "mare", viz: "mare", q: "A maré atrasa uns 50 minutos por dia",
      r: "São duas cheias e duas secas por dia, e cada uma chega mais tarde que na véspera.", t2: "Por que atrasa",
      pts: ["A maré segue a Lua, e a Lua passa pelo mesmo ponto do céu uns 50 minutos mais tarde a cada dia.", "Se a cheia foi às 6h hoje, amanhã deve ser perto das 7h.", "No app, a maré do dia aparece no topo e no gráfico."],
      hoje: function(X){ return X && X.mares && X.mares.length ? "Hoje: cheia " + X.mares.filter(function(m){ return m.tipo === "alta"; }).map(function(m){ return hh(m.t); }).join(" e ") + "; seca " + X.mares.filter(function(m){ return m.tipo !== "alta"; }).map(function(m){ return hh(m.t); }).join(" e ") + "." : null; } },
    { id: "lua", n: "Lua e maré", s: 2, ic: "lua", viz: "icone", q: "Na lua cheia e na lua nova a maré é maior",
      r: "Sol e Lua alinhados puxam juntos: é a maré de sizígia, com mais corrente.", t2: "As fases e a maré",
      pts: ["Lua cheia e nova: maré mais alta na cheia e mais baixa na seca, água correndo mais.", "Quarto crescente e minguante: maré pequena, mar mais parado.", "Corrente forte mexe a isca e a comida do peixe: muitos gostam dessas luas."],
      hoje: function(X){ var cd = X && X.cd; return cd && cd.lua ? "Hoje: " + cd.lua + (n(cd.luaIlum) ? ", " + cd.luaIlum + "% iluminada" : "") + "." : null; } },
    { id: "vento", n: "Direção do vento", s: 2, ic: "vento", viz: "icone", q: "A direção do vento muda o mar de Ubatuba",
      r: "Vento sul costuma chegar com frente fria e ressaca. Vento nordeste é o do tempo bom.", t2: "Os ventos daqui",
      pts: ["Nordeste (NE): o mais comum no tempo firme, à tarde.", "Sul e sudoeste (S, SO): chegam com frente fria, mar grosso e queda de temperatura.", "Terral (do continente para o mar, de madrugada): mar liso perto da praia."],
      hoje: function(X){ var cd = X && X.cd, g = cd && String(cd.ventoDir || "").match(/(\d+)\s*°/); return cd && n(cd.vento) ? "Agora: " + Math.round(cd.vento) + " km/h" + (g ? " de " + rosa(+g[1]) : "") + "." : null; } },
    { id: "altura", n: "Altura da onda", s: 2, ic: "onda", viz: "onda2", q: "Onda de 1 m na previsão pode trazer ondas de 2 m",
      r: "A previsão mostra a altura média das maiores ondas. Algumas vêm quase o dobro.", t2: "Como ler a onda",
      pts: ["A altura da previsão é a média do terço das ondas mais altas.", "Na série, uma em cada mil ondas pode chegar a quase o dobro.", "No costão isso importa: fique longe da borda molhada."],
      hoje: function(X){ var cd = X && X.cd; return cd && n(cd.onda) ? "Agora: " + fmtNum(cd.onda, 1) + " m na previsão; ondas de até " + fmtNum(cd.onda * 1.8, 1) + " m podem aparecer." : null; } },
    { id: "chuvapct", n: "Chance de chuva", s: 2, ic: "chuva", viz: "icone", q: "30% de chuva não é chuva em 30% do dia",
      r: "É a chance de chover pelo menos um pouco naquela hora, naquele lugar.", t2: "Como ler a porcentagem",
      pts: ["30%: em 10 dias com essa previsão, em uns 3 chove naquela hora.", "Não diz quanto vai chover: para isso veja os milímetros.", "Na serra a chance costuma ser maior que na praia."],
      hoje: function(X){ var r = X && X.dia; return r && r.chuva >= 0 ? "Hoje: " + (r.chuva >= 1 ? Math.round(r.chuva) + " mm previstos no dia." : "pouca ou nenhuma chuva prevista.") : null; } },
    { id: "raio", n: "Raio no mar", s: 2, ic: "alerta", viz: "icone", q: "Se dá para ouvir o trovão, o raio já pode te alcançar",
      r: "Raio cai a mais de 10 km da nuvem. Vara de pesca e costão molhado são perigosos.", t2: "O que fazer",
      pts: ["Ouviu trovão: saia do mar, da areia aberta e do costão.", "Deite a vara no chão e espere 30 minutos depois do último trovão.", "O app avisa quando a previsão mostra risco de trovoada."],
      hoje: null },
    { id: "viva", n: "Água-viva", s: 2, ic: "temp", viz: "icone", q: "Água-viva aparece mais com mar quente e vento para a praia",
      r: "No calor elas se multiplicam, e o vento do mar empurra para a areia.", t2: "Se aparecer",
      pts: ["Não esfregue a pele nem lave com água doce.", "Lave com água do mar e tire os pedaços com cuidado.", "Marque no mapa da água: o aviso fica 3 dias no seu mapa."],
      hoje: function(X){ var cd = X && X.cd; return cd && n(cd.agua) ? "Agora o mar está a " + Math.round(cd.agua) + " °C." : null; } },
    /* série 3: peixes */
    { id: "dificil", n: "Peixe difícil", s: 3, ic: "peixe", viz: "peixe", q: "", r: "", t2: "", pts: [], hoje: null, px: "dif" },
    { id: "regra", n: "Tamanho mínimo", s: 3, ic: "peixe", viz: "peixe", q: "", r: "", t2: "", pts: [], hoje: null, px: "regra" },
    { id: "parecidos", n: "Peixes parecidos", s: 3, ic: "peixe", viz: "peixe", q: "", r: "", t2: "", pts: [], hoje: null, px: "difere" },
    { id: "epoca", n: "Época dos peixes", s: 3, ic: "cal", viz: "meses", q: "Cada estação traz peixes diferentes", r: "", t2: "Na época agora", pts: [], hoje: null, px: "epoca" },
    { id: "curioso", n: "Curiosidade", s: 3, ic: "peixe", viz: "peixe", q: "", r: "", t2: "", pts: [], hoje: null, px: "sobre" },
    /* série 4: o app */
    /* série 2 (mais): mar e previsão */
    { id: "sul", n: "Vento sul", s: 2, ic: "vento", viz: "icone", q: "Vento sul em Ubatuba quase sempre traz mar grosso",
      r: "O sul chega com a frente fria e empurra a onda de frente para muitas praias.", t2: "Como ler o vento",
      pts: ["Nordeste é o vento do tempo firme no verão.", "Sul e sudoeste chegam com a frente fria e o mar vira rápido.", "Praias viradas para o norte ficam mais protegidas do sul."],
      hoje: function(X){ var v = X.cd || {}; return n(v.vento) ? "Agora: vento de " + Math.round(v.vento) + " km/h" + (v.ventoDir ? " do " + v.ventoDir : "") + "." : null; } },
    { id: "terral", n: "Terral", s: 2, ic: "vento", viz: "icone", q: "O terral da madrugada deixa a beira lisinha",
      r: "De noite a terra esfria mais que o mar e o vento corre da serra para a água.", t2: "Vento da terra e vento do mar",
      pts: ["Terral: de madrugada e cedo, da terra para o mar.", "Viração: de tarde, do mar para a terra, nos dias quentes.", "Por isso o mar da manhã costuma ser o mais calmo."], hoje: null },
    { id: "periodo", n: "Intervalo da onda", s: 2, ic: "onda", viz: "onda", q: "O intervalo entre as ondas diz tanto quanto a altura",
      r: "Onda com intervalo longo vem de longe e chega organizada; intervalo curto deixa o mar picado.", t2: "Altura e intervalo",
      pts: ["Intervalo longo (mais de 10 s): ondulação forte, quebra pesada no costão.", "Intervalo curto (menos de 7 s): mar mexido pelo vento local.", "Mesmo com 1 m, intervalo longo pede cuidado na pedra."],
      hoje: function(X){ var v = X.cd || {}; return n(v.onda) ? "Agora: ondas de " + fmtNum(v.onda, 1) + " m." : null; } },
    { id: "pressao", n: "Pressão do ar", s: 2, ic: "temp", viz: "icone", q: "Pressão do ar caindo avisa que o tempo vai mudar",
      r: "Quando a pressão cai rápido, frente fria ou chuva costuma estar chegando.", t2: "O que a pressão conta",
      pts: ["Muito pescador diz que o peixe come antes da frente chegar.", "Depois que a frente passa e a pressão sobe, o mar acalma.", "Pressão estável por dias costuma ser tempo firme."],
      hoje: function(X){ var v = X.cd || {}; return n(v.pressao) ? "Agora: pressão de " + Math.round(v.pressao) + " hPa." : null; } },
    { id: "ressurg", n: "Água gelada no verão", s: 2, ic: "temp", viz: "icone", q: "A água da praia pode gelar de repente no verão",
      r: "Com nordeste firme por vários dias, a água fria do fundo sobe perto da costa.", t2: "Ressurgência",
      pts: ["A água pode cair vários graus de um dia para o outro.", "A água fria vem cheia de nutriente e atrai peixe pequeno.", "Peixe de água quente some por uns dias."],
      hoje: function(X){ var v = X.cd || {}; return n(v.agua) ? "Hoje a água está em " + Math.round(v.agua) + "°." : null; } },
    { id: "estofo", n: "Estofo", s: 2, ic: "mare", viz: "mare", q: "Na virada da maré a água quase para",
      r: "O estofo é a parada entre a enchente e a vazante. Muita gente espera passar.", t2: "As fases da maré",
      pts: ["Enchente: a água sobe e traz comida para a beira.", "Estofo: parada curta, o peixe costuma dar uma pausa.", "Vazante: a água desce e o peixe sai dos cantos rasos."], hoje: null },
    { id: "previsao", n: "Previsão de longe", s: 2, ic: "cal", viz: "icone", q: "Previsão de 3 dias acerta bem mais que a de 10",
      r: "Quanto mais longe o dia, maior a chance de mudar. Confira de novo na véspera.", t2: "Quanto confiar",
      pts: ["Até 3 dias: boa para marcar a pescaria.", "De 4 a 7 dias: serve para ter uma ideia.", "Mais de 7 dias: só tendência, muda bastante."], hoje: null },
    { id: "nuvem", n: "Céu nublado", s: 2, ic: "chuva", viz: "icone", q: "Dia nublado pode ser dia bom de peixe",
      r: "Com pouca luz o peixe fica menos desconfiado e chega mais perto da beira.", t2: "Luz e peixe",
      pts: ["Sol forte: o peixe procura fundo e sombra.", "Nublado, amanhecer e fim de tarde: horas de mais ação.", "Água muito clara pede linha mais fina."], hoje: null },
    { id: "frio", n: "Frente fria", s: 2, ic: "alerta", viz: "icone", q: "Depois da frente fria, o mar demora uns dias para assentar",
      r: "O vento sul mexe o fundo e a água fica revirada mesmo com sol.", t2: "Antes, durante e depois",
      pts: ["Antes: calor, nordeste e pressão caindo.", "Durante: vento sul, chuva e mar grosso.", "Depois: frio, céu limpo e mar baixando aos poucos."], hoje: null },
    { id: "sinal", n: "Sem sinal no mar", s: 2, ic: "alerta", viz: "icone", q: "No costão e no barco, o celular pode ficar sem sinal",
      r: "Avise alguém de onde vai e a que horas volta antes de sair.", t2: "Antes de sair",
      pts: ["Baixe a previsão e o mapa em casa, com internet.", "Emergência no mar: Marinha 185. Bombeiros: 193.", "Bateria extra no bolso faz diferença."], hoje: null },
    /* série 5: Ubatuba e o mar */
    { id: "praias", n: "Mais de 100 praias", s: 5, ic: "pin", viz: "icone", q: "Ubatuba tem mais de 100 praias",
      r: "Do Félix ao sul de Lagoinha, cada praia tem o seu mar, o seu rio e os seus peixes.", t2: "Norte, Centro e Sul",
      pts: ["Norte: praias mais isoladas e muito costão.", "Centro: baía, píer e rios chegando ao mar.", "Sul: enseadas abrigadas e muita ilha por perto."], hoje: null },
    { id: "ilhas", n: "Ilhas", s: 5, ic: "pin", viz: "icone", q: "As ilhas de Ubatuba seguram muito peixe",
      r: "Em volta das ilhas tem pedra, correnteza e comida: lugar de garoupa, sargo e badejo.", t2: "Por que perto da ilha",
      pts: ["Pedra no fundo vira casa para peixe e polvo.", "A correnteza bate na ilha e junta comida.", "Muitas áreas têm regras de parque: confira antes."], hoje: null },
    { id: "parque", n: "Áreas protegidas", s: 5, ic: "alerta", viz: "icone", q: "Parte do mar de Ubatuba tem regras de área protegida",
      r: "Em algumas ilhas e trechos a pesca é limitada ou proibida.", t2: "Antes de pescar",
      pts: ["A Ilha Anchieta é parque estadual.", "Existe uma área de proteção marinha no litoral norte.", "Na dúvida, pergunte na marina ou à fiscalização."], hoje: null },
    { id: "tainhaby", n: "Tainha no inverno", s: 5, ic: "peixe", viz: "icone", q: "A corrida da tainha passa por Ubatuba no inverno",
      r: "Os cardumes sobem do sul para desovar, acompanhando a água fria.", t2: "A safra da tainha",
      pts: ["Maio a julho é a época mais forte.", "Frente fria costuma empurrar os cardumes.", "O vigia no morro avisa quando a manta chega."], hoje: null },
    { id: "caicara2", n: "Cultura caiçara", s: 5, ic: "peixe", viz: "icone", q: "Ubatuba é terra caiçara",
      r: "Caiçara é o morador tradicional do litoral, que vive da pesca, da roça e do mar.", t2: "Um jeito de viver",
      pts: ["Canoa de um tronco só, tocada a remo.", "Cerco, tarrafa e linha de mão passados de pai para filho.", "Palavras próprias: estofo, vala, terral, manta."], hoje: null },
    { id: "saopedro", n: "São Pedro Pescador", s: 5, ic: "cal", viz: "icone", q: "Ubatuba festeja São Pedro, o padroeiro dos pescadores",
      r: "A festa acontece no fim de junho, com procissão de barcos no mar.", t2: "A festa",
      pts: ["Os barcos saem enfeitados em procissão.", "É a festa mais tradicional dos pescadores da cidade.", "Cai em plena safra da tainha."], hoje: null },
    { id: "tartaruga", n: "Tartarugas", s: 5, ic: "onda", viz: "icone", q: "Tartarugas marinhas se alimentam no mar de Ubatuba",
      r: "Ubatuba tem uma base do Projeto Tamar. Tartaruga no anzol: não puxe pela linha.", t2: "Se fisgar uma",
      pts: ["Traga devagar, sem puxar com força.", "Corte a linha o mais perto possível.", "Machucada? Avise o Projeto Tamar."], hoje: null },
    { id: "mangue", n: "Mangue", s: 5, ic: "peixe", viz: "icone", q: "O mangue é berçário de peixe",
      r: "Robalo, tainha e muitos outros crescem nos mangues e nas bocas de rio.", t2: "Por que proteger",
      pts: ["Raízes protegem os filhotes dos predadores.", "A água do mangue é rica em comida.", "Sem mangue, falta peixe no mar."], hoje: null },
    { id: "costao", n: "Costão", s: 5, ic: "onda", viz: "icone", q: "O costão é o lugar mais rico e mais perigoso para pescar",
      r: "Muito peixe mora na pedra, mas onda grande derruba quem está nela.", t2: "Costão com segurança",
      pts: ["Nunca de costas para o mar.", "Pedra escura e com limo escorrega.", "Mar grosso: hoje é dia de praia."], hoje: null },
    { id: "chuvoso", n: "Cidade chuvosa", s: 5, ic: "chuva", viz: "icone", q: "Ubatuba é uma das cidades mais chuvosas de SP",
      r: "A Serra do Mar segura as nuvens que vêm do oceano e a chuva cai na encosta.", t2: "Por que chove tanto",
      pts: ["O ar úmido do mar sobe a serra e vira chuva.", "Verão é a época mais chuvosa.", "Por isso o app acompanha a chuva na serra."], hoje: null },
    /* série 3 (mais): peixes, sem peixe escolhido */
    { id: "olho", n: "Olho do peixe", s: 3, ic: "peixe", viz: "icone", q: "Peixe de olho grande costuma caçar com pouca luz",
      r: "Olho grande capta mais luz: muitos comem de madrugada e ao anoitecer.", t2: "O que o olho conta",
      pts: ["Olho-de-boi e cioba caçam muito na meia-luz.", "Peixes de superfície enxergam bem de dia.", "Pouca luz: use isca com brilho ou cor forte."], hoje: null },
    { id: "linha", n: "Linha lateral", s: 3, ic: "peixe", viz: "icone", q: "O peixe sente a isca pela vibração antes de ver",
      r: "A linha lateral, ao longo do corpo, percebe movimento e pressão na água.", t2: "Por que mexer a isca",
      pts: ["Isca viva vibra e chama atenção de longe.", "Na água turva, a vibração vale mais que a cor.", "Passos pesados no píer espantam o peixe."], hoje: null },
    { id: "cardume", n: "Cardume", s: 3, ic: "peixe", viz: "icone", q: "Peixe pequeno anda em cardume para se proteger",
      r: "Muitos juntos confundem o predador. Onde tem cardume, tem peixe grande por perto.", t2: "Ler o mar",
      pts: ["Pássaro mergulhando: cardume na superfície.", "Água fervendo: peixe grande atacando.", "Siga a isca, não só o peixe."], hoje: null },
    { id: "devolver", n: "Pesque e solte", s: 3, ic: "peixe", viz: "icone", q: "Peixe bem solto sobrevive e volta a crescer",
      r: "Mão molhada, pouco tempo fora da água e alicate fazem toda a diferença.", t2: "Soltar bem",
      pts: ["Não segure pelas guelras nem aperte a barriga.", "Foto rápida, peixe na água logo.", "Anzol sem farpa facilita."], hoje: null },
    { id: "ovos", n: "Peixe com ovas", s: 3, ic: "peixe", viz: "icone", q: "Os defesos existem para o peixe se reproduzir",
      r: "Na época da desova, pescar menos garante peixe nos anos seguintes.", t2: "Por que respeitar",
      pts: ["Fêmea grande produz muito mais ovos que a pequena.", "Tamanho mínimo deixa o peixe desovar ao menos uma vez.", "Siri e lagosta com ovas sempre voltam."], hoje: null },
    /* série 4 (mais): o app */
    { id: "legenda", n: "Legenda pronta", s: 4, ic: "cal", viz: "icone", q: "O app escreve a legenda do post para você",
      r: "Curta, média ou longa, com hashtags do peixe e da estação.", t2: "Como usar",
      pts: ["Escolha o tamanho na tela do post.", "Toque em Outra versão para trocar o texto.", "Tem também a descrição da imagem para leitor de tela."], hoje: null },
    { id: "widget", n: "Widgets", s: 4, ic: "cal", viz: "icone", q: "Dá para ver a maré e a previsão sem abrir o app",
      r: "Os widgets da tela inicial atualizam sozinhos.", t2: "Os widgets",
      pts: ["Clima da semana, hoje e amanhã, próxima boa pescaria.", "Maré, alerta do mar e contagem para a hora boa.", "Toque num dia do widget e o app abre nele."], hoje: null },
    { id: "offline", n: "Sem internet", s: 4, ic: "pin", viz: "icone", q: "O app funciona sem internet",
      r: "A previsão baixada fica guardada e as pescarias ficam no celular.", t2: "No mar sem sinal",
      pts: ["Abra o app com internet antes de sair.", "Registros e fotos ficam no aparelho.", "Nada vai para a internet sem você mandar."], hoje: null },
    { id: "album2", n: "Álbum de peixes", s: 4, ic: "peixe", viz: "icone", q: "Cada peixe registrado vira figurinha",
      r: "São 68 espécies de Ubatuba para completar, com edições especiais.", t2: "Como funciona",
      pts: ["Registre a captura com a espécie.", "A figurinha aparece no álbum.", "Peixe raro e difícil vale mais pontos."], hoje: null },
    { id: "radio2", n: "Rádio no app", s: 4, ic: "cal", viz: "icone", q: "Dá para ouvir a Costa Azul FM dentro do app",
      r: "A rádio de Ubatuba e região, FM 103.1, toca enquanto você vê a previsão.", t2: "Rádio parceira",
      pts: ["Botão da rádio no canto da tela.", "Arraste para o lado se atrapalhar.", "Tem widget só com o play."], hoje: null },
    { id: "privado", n: "Seu ponto é seu", s: 4, ic: "pin", viz: "icone", q: "O seu ponto de pesca nunca aparece nos posts",
      r: "Os stories mostram só a região: Norte, Centro ou Sul de Ubatuba.", t2: "O que fica com você",
      pts: ["O lugar exato das pescarias fica só no seu celular.", "Nos posts aparece a região, ou o nome de uma praia pública se você quiser.", "O mapa de conquistas acende lugares públicos, nunca o seu pesqueiro."],
      hoje: null },
    { id: "nivel", n: "Figurinhas e nível", s: 4, ic: "peixe", viz: "icone", q: "Peixe difícil vale mais pontos no álbum",
      r: "Cada espécie nova dá pontos pela dificuldade: de 1 a 5 anzóis.", t2: "Como subir de nível",
      pts: ["Espécie nova: 6 pontos por anzol de dificuldade.", "Desafios da estação, saídas seguidas e figurinhas brilhantes também somam.", "São 68 figurinhas para completar."],
      hoje: function(X){ var A = null; try{ A = CF.album.dados(); }catch(e){} return A && A.Fl ? "No meu álbum: " + A.Fl.length + " de 68 figurinhas, " + A.xp + " pontos." : null; } },
    { id: "semnet", n: "Mapa sem internet", s: 4, ic: "pin", viz: "icone", q: "Dá para baixar o mapa de Ubatuba e usar sem internet",
      r: "No mar ou no costão sem sinal, o mapa continua aparecendo.", t2: "Como deixar pronto",
      pts: ["Em casa, com wi-fi, baixe o mapa de Ubatuba nas configurações do app.", "Seus pontos e pescarias ficam guardados no celular.", "O app é grátis, feito em Ubatuba para o pescador daqui."],
      hoje: null }
  ];
  var SABI = {}; SAB.forEach(function(x, i){ SABI[x.id] = i; });
  /* tema do dia: troca todo dia e não repete um tema postado nos últimos 30 dias */
  function sabHist(){ try{ var h = JSON.parse(localStorage.getItem("cf_sab_hist") || "{}"); return h && typeof h === "object" ? h : {}; }catch(e){ return {}; } }
  function sabMarcar(id){ var h = sabHist(), lim = Date.now() - 30 * 864e5; h[id] = Date.now(); Object.keys(h).forEach(function(k){ if(h[k] < lim) delete h[k]; }); try{ localStorage.setItem("cf_sab_hist", JSON.stringify(h)); }catch(e){} }
  function sabDia(){
    var d = new Date(), a = new Date(d.getFullYear(), 0, 0), i0 = Math.floor((d - a) / 864e5) % SAB.length, h = sabHist(), lim = Date.now() - 30 * 864e5;
    for(var k = 0; k < SAB.length; k++){ var x = SAB[(i0 + k * 7) % SAB.length]; if(!(h[x.id] > lim)) return x.id; }
    return SAB[i0].id;
  }
  /* peixes da série 3: preenche o texto pelo peixe escolhido */
  function sabPeixe(x, q){
    var p = q.p, nm = p.nome, L = (typeof LEGAL_PEIXES !== "undefined" && LEGAL_PEIXES[p.id]) || null, o = {};
    if(x.px === "dif"){ o.q = nm + " é " + q.dif.nome.toLowerCase(); o.r = q.dif.porque || ""; o.t2 = "Como pegar " + nm.toLowerCase(); o.pts = [p.onde, p.isca ? "Isca: " + p.isca : "", p.dica].filter(Boolean); }
    else if(x.px === "regra"){ o.q = nm + (L && L.min ? " tem tamanho mínimo" : " tem regra para a pesca"); o.r = L && L.min ? "Mínimo: " + L.min + "." : (p.aviso || "Confira a regra no app."); o.t2 = "Por que existe a regra"; o.pts = ["O tamanho mínimo deixa o peixe crescer e se reproduzir pelo menos uma vez.", "No defeso, a época da desova, a pesca da espécie fica proibida ou limitada.", "As regras mudam: confira sempre a regra atual na ficha do peixe no app."]; }
    else if(x.px === "difere"){ var pr = (p.parecidos || []).filter(function(z){ return z !== p.id && CFPeixes.porId[z]; }).map(function(z){ return CFPeixes.porId[z].nome.toLowerCase(); }); o.q = nm + (pr.length ? " e " + pr[0] + " confundem muita gente" : " tem parentes parecidos"); o.r = "Dá para separar olhando o corpo, as listras e a boca."; o.t2 = "Como diferenciar"; o.pts = [p.difere, p.tam ? "Tamanho: " + p.tam : ""].filter(Boolean); }
    else if(x.px === "sobre"){ o.q = "Curiosidade: " + nm.toLowerCase(); o.r = p.sobre || ""; o.t2 = "Mais sobre o " + nm.toLowerCase(); o.pts = [p.onde ? "Onde achar: " + p.onde : "", p.epoca ? "Época: " + p.epoca : "", p.cozinha ? "Na cozinha: " + p.cozinha : ""].filter(Boolean); }
    return o;
  }
  function sabEpoca(){
    var m = new Date().getMonth() + 1, agora = [], depois = [], m6 = ((m + 5) % 12) + 1;
    CFPeixes.lista.forEach(function(p){ var ms = p.meses || []; if(ms.indexOf(m) >= 0) agora.push(p); else if(ms.indexOf(m6) >= 0) depois.push(p); });
    return { m: m, agora: agora, depois: depois, m6: m6 };
  }
  var MESN = ["", "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  /* desenhos simples para explicar cada tema */
  function sabViz(o, D, x, y, w, h){
    var c = o.c, P = o.P, X = D.X || {}, viz = D.x.viz, i, k = ease((AN.t - 1.4) / 1.6);
    var eixo = function(){ c.strokeStyle = P.lin; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.stroke(); };
    if(viz === "mapa" && hojeX(X)){ mapa(o, x, y, w, X.l, { k: 3 }); return; }
    if(viz === "decai"){
      eixo(); var n2 = 14, bw = w / n2;
      for(i = 0; i < n2; i++){ var hgt = cargaH((n2 - 1 - i) * 12) * (h - 60) * k; c.fillStyle = i === n2 - 1 ? P.a : rgba(P.ar, 0.35 + 0.5 * i / n2); rr(c, x + i * bw + 4, y + h - hgt, bw - 8, hgt, 8); c.fill(); }
      tx(c, "7 dias atrás", x, y + h + 34, 22, P.f3, 700); tx(c, "agora", x + w, y + h + 34, 22, P.f2, 800, "right"); return;
    }
    if(viz === "satura" || viz === "onda" || viz === "onda2"){
      eixo(); var on = viz !== "satura", mx = on ? 2.5 : 80, f = on ? riscoO : riscoC, cur = null;
      if(viz === "onda2"){ var xs = []; for(i = 0; i < 60; i++) xs.push(1 + 0.45 * Math.sin(i * 1.7) * Math.sin(i * 0.37) + (i === 41 ? 0.8 : 0)); c.strokeStyle = P.a; c.lineWidth = 8; c.lineCap = "round"; xs.forEach(function(v, j){ var px = x + j / 60 * w; if(j / 60 > k) return; c.beginPath(); c.moveTo(px, y + h); c.lineTo(px, y + h - v / 2 * (h - 40)); c.stroke(); }); c.lineCap = "butt";
        var ym = y + h - 1 / 2 * (h - 40); c.setLineDash([12, 10]); c.strokeStyle = P.fg; c.lineWidth = 3; c.beginPath(); c.moveTo(x, ym); c.lineTo(x + w, ym); c.stroke(); c.setLineDash([]); tx(c, "a previsão", x + w, ym - 14, 22, P.fg, 800, "right"); return; }
      c.strokeStyle = P.a; c.lineWidth = 7; c.beginPath(); for(i = 0; i <= 60 * k; i++){ var v = mx * i / 60, px2 = x + i / 60 * w, py = y + h - f(v) / 100 * (h - 20); if(i) c.lineTo(px2, py); else c.moveTo(px2, py); } c.stroke();
      tx(c, on ? "altura da onda (m)" : "chuva que ainda pesa (mm)", x, y + h + 34, 22, P.f3, 700); tx(c, on ? "2,5" : "80", x + w, y + h + 34, 22, P.f3, 700, "right");
      if(hojeX(X)){ var p = pior(X.l, on ? "Hs" : "C"), vv = p ? (on ? p.Hs : p.C) : null; if(n(vv) && k >= 1){ vv = Math.min(mx, vv); var qx = x + vv / mx * w, qy = y + h - f(vv) / 100 * (h - 20); c.fillStyle = "#fff"; c.beginPath(); c.arc(qx, qy, 14, 0, TAU); c.fill(); c.fillStyle = P.a; c.beginPath(); c.arc(qx, qy, 8, 0, TAU); c.fill(); tx(c, "hoje", qx, qy - 26, 24, P.fg, 900, qx > x + w - 60 ? "right" : "center"); } }
      return;
    }
    if(viz === "junta"){
      var ex = hojeX(X) ? pior(X.l) : null, a1 = ex ? ex.R : 60, b1 = ex ? ex.O : 30, tot = Math.min(100, Math.max(a1, b1) + 0.35 * Math.min(a1, b1)), rot2 = [["chuva", a1, "#c98042"], ["onda", b1, "#5fb3d9"], ["juntas", tot, P.a]], bh = (h - 40) / 3;
      rot2.forEach(function(q, j){ var yy = y + j * (bh + 20); tx(c, q[0], x, yy + bh / 2 + 9, 28, P.fg, 800); c.fillStyle = P.claro ? "rgba(12,29,36,.06)" : "rgba(255,255,255,.08)"; rr(c, x + 160, yy, w - 160, bh, bh / 2); c.fill(); c.fillStyle = q[2]; rr(c, x + 160, yy, Math.max(bh, (w - 160) * q[1] / 100 * k), bh, bh / 2); c.fill(); tx(c, String(Math.round(q[1])), x + 180, yy + bh / 2 + 10, 28, "#fff", 900); });
      return;
    }
    if(viz === "mare"){
      eixo(); var ym2 = y + h / 2; c.strokeStyle = P.a; c.lineWidth = 7; c.beginPath(); for(i = 0; i <= 100 * k; i++){ var px3 = x + i / 100 * w, py3 = ym2 - Math.cos(i / 100 * TAU * 1.9) * (h / 2 - 30); if(i) c.lineTo(px3, py3); else c.moveTo(px3, py3); } c.stroke();
      [[0, "cheia"], [0.263, "seca"], [0.526, "cheia"], [0.79, "seca"]].forEach(function(q){ if(q[0] > k) return; var px4 = x + q[0] * w, py4 = ym2 - Math.cos(q[0] * TAU * 1.9) * (h / 2 - 30); tx(c, q[1], Math.max(x + 40, Math.min(x + w - 40, px4)), q[1] === "cheia" ? py4 - 18 : py4 + 40, 22, P.f2, 800, "center"); });
      tx(c, "≈ 12h25 entre duas cheias", x + w / 2, y + h + 34, 22, P.f3, 700, "center"); return;
    }
    if(viz === "escala"){
      var gy = y + h / 2 - 30, gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, NV[0].c); gr.addColorStop(0.35, NV[0].c); gr.addColorStop(0.36, NV[1].c); gr.addColorStop(0.64, NV[1].c); gr.addColorStop(0.65, NV[2].c); gr.addColorStop(1, NV[2].c);
      c.save(); rr(c, x, gy, w * k, 60, 30); c.clip(); c.fillStyle = gr; c.fillRect(x, gy, w, 60); c.restore();
      [[0, "0"], [35, "35"], [65, "65"], [100, "100"]].forEach(function(q){ tx(c, q[1], x + q[0] / 100 * w, gy + 100, 24, P.f2, 800, q[0] === 0 ? "left" : q[0] === 100 ? "right" : "center"); });
      [["Limpa", 17], ["Meio turva", 50], ["Suja", 82]].forEach(function(q){ tx(c, q[0], x + q[1] / 100 * w, gy - 22, 26, P.fg, 800, "center"); });
      if(hojeX(X) && k >= 1) X.l.forEach(function(a){ var px5 = x + a.risco / 100 * w; c.fillStyle = "#fff"; c.beginPath(); c.moveTo(px5, gy + 60); c.lineTo(px5 - 9, gy + 76); c.lineTo(px5 + 9, gy + 76); c.closePath(); c.fill(); });
      return;
    }
    if(viz === "barcos"){
      var bl = [["Píer do Itaguá", 20], ["Saco da Ribeira", 18], ["Barra do Rio Grande", 12], ["Barra do Perequê-Açu", 8], ["Vila de Picinguaba", 8]], bh2 = (h - 20) / bl.length;
      bl.forEach(function(q, j){ var yy = y + j * bh2; tx(c, q[0], x, yy + bh2 / 2 + 8, 26, P.fg, 800); c.fillStyle = "#8a6a4a"; rr(c, x + w - 260, yy + bh2 / 2 - 14, 220 * q[1] / 20 * k, 28, 14); c.fill(); tx(c, "+" + q[1], x + w, yy + bh2 / 2 + 9, 26, P.f2, 900, "right"); });
      return;
    }
    if(viz === "nota"){
      var nl = [["Lua e sol", 35], ["Ondas", 25], ["Vento", 20], ["Chuva", 20]], a0 = -Math.PI / 2, cx = x + w / 2, cy = y + h / 2, rad = Math.min(w, h) / 2 - 10, cores = [P.a, "#5fb3d9", "#9fd8c8", "#f2c45a"];
      nl.forEach(function(q, j){ var a2 = a0 + q[1] / 100 * TAU * k; c.fillStyle = cores[j]; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, rad, a0, a2); c.closePath(); c.fill(); var am = (a0 + a2) / 2; if(k >= 1) tx(c, q[1] + "%", cx + Math.cos(am) * rad * 0.66, cy + Math.sin(am) * rad * 0.66 + 10, 28, "#06161c", 900, "center"); a0 = a2; });
      c.fillStyle = P.claro ? "#fff" : "#0b2229"; c.beginPath(); c.arc(cx, cy, rad * 0.38, 0, TAU); c.fill(); var cd = X.cd || {}; tx(c, n(cd.nota) ? String(Math.round(cd.nota)) : "?", cx, cy + 22, 64, P.fg, 900, "center");
      return;
    }
    if(viz === "peixe" && D.q){
      palcoPx(c, x, y, w, h, 34, DIFC[D.q.dif.n], P.claro); c.save(); rr(c, x, y, w, h, 34); c.clip(); sombraPx(c, 24); if(D.q.im){ var r2 = Math.min((w - 60) / D.q.im.width, (h - 80) / D.q.im.height); c.drawImage(D.q.im, x + (w - D.q.im.width * r2) / 2, y + (h - 40 - D.q.im.height * r2) / 2, D.q.im.width * r2, D.q.im.height * r2); } c.restore();
      anzois(c, x + w - 24, y + h - 26, 34, D.q.dif.n, "right"); tx(c, D.q.dif.nome, x + 26, y + h - 22, 24, P.f2, 900);
      return;
    }
    if(viz === "meses"){
      var E = D.E, cols = 3, lst = E.agora.slice(0, 9), cw = (w - 20 * (cols - 1)) / cols, rh = Math.min(110, (h - 20) / 3);
      lst.forEach(function(p, j){ var px6 = x + (j % cols) * (cw + 20), py6 = y + Math.floor(j / cols) * (rh + 14); entra(c, 1.4 + j * 0.12, function(){ c.fillStyle = P.claro ? "rgba(12,29,36,.06)" : "rgba(255,255,255,.08)"; rr(c, px6, py6, cw, rh, 22); c.fill(); tx(c, p.nome, px6 + cw / 2, py6 + rh / 2 + 10, ajusta(c, p.nome, cw - 24, 28, 800), P.fg, 800, "center"); }); });
      return;
    }
    /* ícone grande */
    var cx2 = x + w / 2, cy2 = y + h / 2, pu = pulso(), R0 = Math.min(w, h) / 2 - 20;
    for(i = 3; i >= 1; i--){ c.fillStyle = rgba(P.ar, 0.06 + (3 - i) * 0.04); c.beginPath(); c.arc(cx2, cy2, R0 * (0.45 + i * 0.17) + 14 * pu, 0, TAU); c.fill(); }
    c.fillStyle = P.a; c.beginPath(); c.arc(cx2, cy2, R0 * 0.45 * (0.6 + 0.4 * k), 0, TAU); c.fill(); ico(c, D.x.ic, cx2, cy2, R0 * 0.42, "#fff");
  }
  M.sabia = { nome: "Você sabia?", ic: "sparkle", desc: "60 explicações: água turva, mar, peixes, Ubatuba e o app, com os números de hoje.", feed: true, pode: function(){ return true; },
    extraTitulo: function(D){ return D.t2; },
    prep: function(op){
      var id = SABI[op.sab] !== undefined ? op.sab : sabDia(), x = SAB[SABI[id]], X = { cd: {}, l: [] };
      try{ X.cd = CFPrev.conditions(Date.now()) || {}; }catch(e){} try{ X.mares = CFPrev.mares().filter(function(m){ return m.t >= dia0(0) && m.t < dia0(1); }); }catch(e){} try{ X.dia = resumoDia(0); }catch(e){}
      var pid = op.pid && CFPeixes.porId[op.pid] ? op.pid : null;
      if(!pid && x.px){ var dl = CFPeixes.lista.filter(function(p){ return x.px === "regra" ? typeof LEGAL_PEIXES !== "undefined" && LEGAL_PEIXES[p.id] && LEGAL_PEIXES[p.id].min : x.px === "difere" ? p.difere && (p.parecidos || []).some(function(z){ return z !== p.id; }) : x.px === "dif" ? CF.album.dificuldade(p.id).n >= 4 : true; }); var d0x = op.sorte !== undefined && isFinite(+op.sorte) ? +op.sorte : Math.floor(Date.now() / 864e5); pid = (dl[d0x % dl.length] || CFPeixes.lista[0]).id; }
      var esp = x.s === 1 ? carregarAgua().then(function(){ X.l = avaliar(Date.now()); }) : Promise.resolve();
      return Promise.all([esp, pid && x.px !== "epoca" ? prepCarta(pid) : null]).then(function(r){
        var D = { id: id, x: x, X: X, q: r[1], pid: pid, num: SABI[id] + 1 };
        var t = { q: x.q, r: x.r, t2: x.t2, pts: x.pts };
        if(x.px === "epoca"){ var E = sabEpoca(); D.E = E; t.r = "Agora em " + MESN[E.m] + " estão na época " + E.agora.length + " das 68 espécies."; t.pts = ["Agora: " + E.agora.slice(0, 6).map(function(p){ return p.nome; }).join(", ") + (E.agora.length > 6 ? " e outras" : "") + ".", E.depois.length ? "Em " + MESN[E.m6] + " chegam: " + E.depois.slice(0, 5).map(function(p){ return p.nome; }).join(", ") + "." : "", "No app, cada figurinha mostra os meses de cada peixe."].filter(Boolean); }
        else if(x.px && D.q){ var o2 = sabPeixe(x, D.q); t.q = o2.q; t.r = o2.r; t.t2 = o2.t2; t.pts = o2.pts; }
        D.qq = t.q; D.r = t.r; D.t2 = t.t2; D.pts = t.pts;
        try{ D.hoje = x.hoje ? x.hoje(X) : null; }catch(e){ D.hoje = null; }
        return D;
      });
    },
    est: function(){ return "info"; },
    vivo: function(D){ return "Você sabia? " + D.num + "/" + SAB.length; },
    titulo: function(D){ return D.qq; },
    frases: function(D){ return [D.qq, "Você sabia?", "Pouca gente sabe disso"]; },
    texto: function(op, D){ return "Você sabia? " + D.qq + ". " + D.r; },
    tags: function(D){ return ["#vocesabia"].concat(D.x.s === 1 ? ["#aguaturva"] : D.x.s === 3 && D.q ? ["#" + slug(D.q.p.nome)] : []); },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = gancho(o, "Você sabia?", L.top - 40, 0.3); y = titulo(o, y + 50);
      var c2 = c; fnt(c2, 34, 700); var lr = quebra(c2, D.r, W - 220).slice(0, 4), rh = lr.length * 46 + 56;
      entra(c, 0.9, function(){ vidro(o, 80, y, W - 160, rh, 30); lr.forEach(function(t, i){ tx(c, t, 110, y + 62 + i * 46, 34, P.fg, 700); }); });
      y += rh + 40;
      var vh = L.fim - y - (D.hoje ? 140 : 30); if(vh > 200) entra(c, 1.3, function(){ sabViz(o, D, 100, y, W - 200, vh - 40); });
      if(D.hoje) entra(c, 2.6, function(){ var yh = L.fim - 110; c.fillStyle = P.pilF; rr(c, 80, yh, W - 160, 96, 30); c.fill(); fnt(c, 27, 800); var lh2 = quebra(c, D.hoje, W - 230).slice(0, 2); lh2.forEach(function(t, i){ tx(c, t, 110, yh + (lh2.length > 1 ? 40 : 58) + i * 34, 27, P.pilT, 800); }); });
      rodape(o, { aviso: D.x.s === 1 ? "Estimativa do app pela chuva, ondas, maré e barcos. Para nadar, veja a CETESB." : D.x.s === 3 ? "Confira sempre a regra atual na ficha do peixe no app." : "", cta: "Mais no app grátis Pesca CF" });
    },
    extra: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, n2 = D.pts.length, fh = (L.fim - y - (D.hoje ? 130 : 0)) / Math.max(3, n2);
      D.pts.forEach(function(s, i){ var yy = y + i * fh; entra(c, 0.8 + i * 0.5, function(){ vidro(o, 80, yy, W - 160, fh - 24, 30); c.fillStyle = P.a; c.beginPath(); c.arc(140, yy + 56, 30, 0, TAU); c.fill(); tx(c, String(i + 1), 140, yy + 68, 32, "#06161c", 900, "center");
        fnt(c, 31, 700); var lp = quebra(c, s, W - 340).slice(0, Math.max(2, Math.floor((fh - 60) / 42))); lp.forEach(function(t, j){ tx(c, t, 196, yy + 66 + j * 42, 31, P.fg, 700); }); }); });
      if(D.hoje) entra(c, 0.8 + n2 * 0.5, function(){ var yh = L.fim - 110; c.fillStyle = P.pilF; rr(c, 80, yh, W - 160, 96, 30); c.fill(); fnt(c, 27, 800); var lh2 = quebra(c, D.hoje, W - 230).slice(0, 2); lh2.forEach(function(t, i){ tx(c, t, 110, yh + (lh2.length > 1 ? 40 : 58) + i * 34, 27, P.pilT, 800); }); });
      rodape(o, { aviso: D.x.s === 1 ? "Estimativa do app. Balneabilidade (se dá para nadar) é medida pela CETESB." : "", cta: "Mais no app grátis Pesca CF" });
    } };
  /* ================= posts novos ================= */
  /* lista numerada em cartões (dicas, regras) */
  function pontos(o, l, y, yFim, k){
    var c = o.c, P = o.P, nn = l.length; if(!nn) return y;
    var fh = Math.min(250, (yFim - y) / nn);
    l.forEach(function(s, i){ var yy = y + i * fh; entra(c, (k || 1) + i * 0.4, function(){ vidro(o, 80, yy, W - 160, fh - 20, 30); c.fillStyle = P.a; c.beginPath(); c.arc(140, yy + 54, 28, 0, TAU); c.fill(); tx(c, String(i + 1), 140, yy + 65, 30, "#06161c", 900, "center");
      fnt(c, 30, 700); var lp = quebra(c, s, W - 340).slice(0, Math.max(1, Math.floor((fh - 50) / 40))); lp.forEach(function(t, j){ tx(c, t, 194, yy + 64 + j * 40, 30, P.fg, 700); }); }); });
    return y + nn * fh;
  }
  /* o que fazer em cada alerta */
  function fazerDe(l){
    var f = [], txt = (l || []).map(function(a){ return (a.tit || "") + " " + (a.txt || ""); }).join(" ").toLowerCase();
    if(/raio|trovoad/.test(txt)) f.push("Saia da água e da areia aberta ao primeiro trovão", "Vara de pesca atrai raio: guarde e espere 30 minutos depois do último trovão");
    if(/ressaca|mar grosso|onda|ondas/.test(txt)) f.push("Fique longe do costão e da pedra molhada", "Nunca pesque de costas para o mar");
    if(/vento|rajada|frente/.test(txt)) f.push("Barco pequeno e caiaque ficam em terra", "Leve casaco: a temperatura cai rápido");
    if(/chuva|turva/.test(txt)) f.push("Água turva perto dos rios: prefira praia longe da boca do rio");
    if(!f.length) f.push("Confira de novo antes de sair", "Avise alguém de onde vai pescar");
    f.push("Emergência no mar: Marinha 185");
    return f.filter(function(x, i, a){ return a.indexOf(x) === i; }).slice(0, 4);
  }
  /* o que levar no convite, pelo tempo da hora */
  function levarDe(t, cd){
    var h = new Date(t).getHours(), l = ["isca", "água"];
    if(n(cd.chuva) && cd.chuva >= 40) l.push("capa de chuva");
    if(h >= 8 && h <= 16) l.push("protetor solar", "boné");
    if(h < 6 || h >= 18) l.push("lanterna", "casaco");
    else if(n(cd.vento) && cd.vento >= 20) l.push("corta-vento");
    if(n(cd.onda) && cd.onda >= 1.2) l.push("chumbada mais pesada");
    l.push("licença de pesca");
    return l.filter(function(x, i, a){ return a.indexOf(x) === i; });
  }

  /* 1. clima da semana, no desenho do widget */
  function semanaV(){ try{ return CF.semana && CF.semana.dados(); }catch(e){ return null; } }
  M.clima = { nome: "Clima da semana", ic: "calendar", desc: "Os 7 dias com temperatura, chuva e nota da pesca.", feed: true,
    pode: function(){ return !!semanaV(); },
    prep: function(){ var V = semanaV(); if(!V) return Promise.reject("sem"); return { V: V, lugar: nomeLugar(), cvs: {} }; },
    est: function(D){ return D.V.dias.some(function(d){ return d.frente || d.marGrosso; }) ? "atencao" : "info"; },
    titulo: function(D){ return D.V.melhor ? "Melhor dia da semana: " + D.V.melhor.nome : "O tempo da semana"; },
    frases: function(D){ var f = D.V.dias.filter(function(d){ return d.frente; })[0]; return [M.clima.titulo(D), "O tempo da semana", f ? "Frente fria " + (f.i === 1 ? "amanhã" : (f.dow % 6 ? "na " : "no ") + f.nome) : "Salve para consultar"]; },
    vivo: function(){ return "Atualizado " + hh(Date.now()); },
    texto: function(op, D){ return "Clima da semana em " + D.lugar + ": " + D.V.dias.map(function(d){ return d.nome + " " + Math.round(d.tmin) + " a " + Math.round(d.tmax) + "°" + (d.prob >= 40 ? " (chuva " + d.prob + "%)" : ""); }).join(", ") + "."; },
    textos: function(op, D){ var b = D.V.melhor, f = D.V.dias.filter(function(d){ return d.frente; })[0], t = M.clima.texto(op, D);
      return [t, (b ? "O melhor dia pra pescar é " + b.nome + ", nota " + b.nota + ". " : "") + t, f ? "Atenção: frente fria " + (f.i === 1 ? "amanhã" : (f.dow % 6 ? "na " : "no ") + f.nome) + ". " + t : t]; },
    tags: function(){ return ["#climadasemana", "#previsaodotempo"]; },
    alt: function(D){ return "Sete colunas, uma por dia: " + D.V.dias.map(function(d){ return d.nome + ", " + Math.round(d.tmin) + " a " + Math.round(d.tmax) + " graus" + (d.prob >= 30 ? ", chuva " + d.prob + "%" : "") + (n(d.nota) ? ", nota " + d.nota : ""); }).join("; ") + "."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), V = D.V, f = V.dias.filter(function(d){ return d.frente; })[0];
      y = gancho(o, f ? "Frente fria " + (f.i === 1 ? "amanhã" : (f.dow % 6 ? "na " : "no ") + f.nome) : "Previsão de 7 dias · " + D.lugar.split(",")[0], y, 1);
      var w = W - 160, h = Math.max(320, Math.min(o.feed ? 560 : 820, L.fim - y - 110)), kk = o.feed + "|" + h;
      if(!D.cvs[kk]) try{ D.cvs[kk] = CF.semana.desenhar("semana", 430, Math.round(430 * h / w)); }catch(e){ D.cvs[kk] = null; }
      var cv = D.cvs[kk];
      entra(c, 1.5, function(){ if(cv) c.drawImage(cv, 80, y, w, h); else { vidro(o, 80, y, w, h); tx(c, "Abra a previsão no app", W / 2, y + h / 2, 32, P.f2, 800, "center"); } });
      var chv = V.dias.filter(function(d){ return d.prob >= 50; }).length, mn = Math.min.apply(null, V.dias.map(function(d){ return n(d.tmin) ? d.tmin : 99; })), mx = Math.max.apply(null, V.dias.map(function(d){ return n(d.tmax) ? d.tmax : -99; }));
      chipsUma(o, ["Mínima " + Math.round(mn) + "°", "Máxima " + Math.round(mx) + "°", chv ? "Chuva em " + chv + (chv > 1 ? " dias" : " dia") : "Semana seca"], y + h + 24, 2.5);
      rodape(o, { aviso: "Previsão calculada pelo app. Muda a cada dia: confira antes de sair.", cta: "Clima da semana no app Pesca CF" });
    } };

  /* 2. palavra caiçara do dia */
  function dicC(){ try{ return Caicara.DIC || []; }catch(e){ return []; } }
  M.caicara = { nome: "Palavra caiçara", ic: "chat", desc: "Uma palavra do pescador de Ubatuba, com o significado.", feed: true,
    pode: function(){ return dicC().length > 0; },
    prep: function(op){ var L = dicC(), i = op.pal !== undefined && L[+op.pal] ? +op.pal : diaAno() % L.length, dt = ""; try{ dt = Caicara.fraseDia(); }catch(e){} return { i: i, w: L[i], dito: dt }; },
    est: function(){ return "info"; },
    titulo: function(){ return "Palavra caiçara do dia"; },
    frases: function(D){ return ["Palavra caiçara do dia", "Você conhece essa?", "Fala de pescador"]; },
    vivo: function(D){ return "Palavra " + (D.i + 1) + " de " + dicC().length; },
    texto: function(op, D){ return "Palavra caiçara: " + D.w[0].toLowerCase() + ". " + D.w[1]; },
    textos: function(op, D){ return [M.caicara.texto(op, D), "Você conhece \"" + D.w[0].toLowerCase() + "\"? " + D.w[1], "Fala de pescador de Ubatuba: " + D.w[0].toLowerCase() + ". " + D.w[1]]; },
    tags: function(){ return ["#caicara", "#faladepescador", "#culturacaicara"]; },
    alt: function(D){ return "A palavra " + D.w[0] + " em letras grandes e o significado embaixo."; },
    opcoesHtml: function(op, D){ return grupo("Palavra", dicC().map(function(w, i){ return chip("data-stos", "pal:" + i, esc(w[0]), D.i === i); }), "st-rola"); },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 40, tam = 150;
      fnt(c, tam, 700, "'CF Playfair', serif"); while(tam > 70 && c.measureText(D.w[0]).width > W - 200) { tam -= 8; fnt(c, tam, 700, "'CF Playfair', serif"); }
      entra(c, 1, function(){ c.save(); fnt(c, tam, 700, "'CF Playfair', serif"); c.fillStyle = P.at; c.textAlign = "center"; c.fillText(D.w[0], W / 2, y + tam * 0.8); c.restore(); });
      y += tam + 60;
      fnt(c, 36, 600); var ld = quebra(c, D.w[1], W - 260).slice(0, 7), hd = ld.length * 50 + 70;
      entra(c, 2, function(){ vidro(o, 80, y, W - 160, hd, 34); ld.forEach(function(t, i){ tx(c, t, 130, y + 70 + i * 50, 36, P.fg, 600); }); });
      y += hd + 36;
      if(D.dito && y + 150 < L.fim){ fnt(c, 28, 800); var l2 = quebra(c, D.dito, W - 240).slice(0, 2); entra(c, 3, function(){ c.fillStyle = P.pilF; rr(c, 80, y, W - 160, 60 + l2.length * 36, 30); c.fill(); l2.forEach(function(t, i){ tx(c, t, 120, y + 48 + i * 36, 28, P.pilT, 800); }); }); }
      rodape(o, { aviso: "Do jeito que se fala no litoral norte. Cada família tem o seu jeito.", cta: "Ubatuba de pescador no app Pesca CF" });
    } };

  /* 3. peixe da estação */
  M.estacao = { nome: "Peixe da estação", ic: "fish", desc: "Os peixes que estão dando neste mês, com isca e onde achar.", feed: true,
    pode: function(){ try{ return sabEpoca().agora.length > 0; }catch(e){ return false; } },
    prep: function(op){
      var E = sabEpoca(), l = E.agora.slice().sort(function(a, b){ return (a.r || 1) - (b.r || 1) || a.nome.localeCompare(b.nome); }), off = l.length > 3 ? (Math.floor(diaAno() / 7) * 3 + (+op.pg || 0) * 3) % l.length : 0, ls = [];
      for(var i = 0; i < Math.min(3, l.length); i++) ls.push(l[(off + i) % l.length]);
      return Promise.all(ls.map(function(p){ return fotoPeixe(p.id); })).then(function(ims){ return { m: E.m, ls: ls, ims: ims, total: E.agora.length, cred: creditoPeixes(ls.map(function(p){ return p.id; })) }; });
    },
    est: function(){ return "info"; },
    titulo: function(D){ return "O que está dando em " + MESN[D.m]; },
    frases: function(D){ return [M.estacao.titulo(D), "Peixe da estação", "Tá na época"]; },
    vivo: function(D){ return D.total + " espécies na época"; },
    texto: function(op, D){ return "Peixes na época em Ubatuba em " + MESN[D.m] + ": " + D.ls.map(function(p){ return p.nome.toLowerCase() + (p.isca ? " (isca: " + p.isca.replace(/\.$/, "").toLowerCase() + ")" : ""); }).join("; ") + "."; },
    tags: function(){ return ["#peixedaestacao"]; },
    alt: function(D){ return "Três cartões com foto, nome, isca e onde achar: " + D.ls.map(function(p){ return p.nome; }).join(", ") + "."; },
    opcoesHtml: function(op, D){ return D.total > 3 ? grupo("Quais peixes", [0, 1, 2, 3].map(function(i){ return chip("data-sto", "pg:" + i, i ? "Outros " + (i + 1) : "Desta semana", (+op.pg || 0) === i); })) : ""; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), nl = D.ls.length, ch = Math.min(o.feed ? 280 : 360, (L.fim - y - 10) / nl);
      D.ls.forEach(function(p, i){ var yy = y + i * ch, im = D.ims[i];
        entra(c, 1 + i * 0.6, function(){
          vidro(o, 80, yy, W - 160, ch - 24, 32);
          var bw = Math.min(300, ch * 1.1), bh = ch - 64; c.save(); rr(c, 104, yy + 20, bw, bh, 24); c.clip(); c.fillStyle = P.claro ? "#e8f0f1" : "rgba(255,255,255,.07)"; c.fillRect(104, yy + 20, bw, bh);
          if(im){ var kk = Math.min((bw - 20) / im.width, (bh - 20) / im.height); c.drawImage(im, 104 + (bw - im.width * kk) / 2, yy + 20 + (bh - im.height * kk) / 2, im.width * kk, im.height * kk); } c.restore();
          var tx0 = 104 + bw + 30, tw = W - 120 - tx0; tx(c, p.nome, tx0, yy + 66, ajusta(c, p.nome, tw, 44, 800), P.fg, 800);
          var yl = yy + 110; [["Isca", p.isca], ["Onde", p.onde]].forEach(function(q){ if(!q[1] || yl > yy + ch - 50) return; fnt(c, 25, 600); var ll = quebra(c, q[0] + ": " + q[1], tw).slice(0, 2); ll.forEach(function(t){ if(yl > yy + ch - 40) return; tx(c, t, tx0, yl, 25, P.f2, 600); yl += 33; }); yl += 6; });
        });
      });
      rodape(o, { aviso: "Época aproximada pela experiência de quem pesca. Muda com a água e o vento.", cta: "68 peixes de Ubatuba no app Pesca CF", cred: D.cred });
    } };

  /* 4. o tempo vai virar (agora e depois) */
  function virada(){
    var V = semanaV(); if(!V || V.dias.length < 2) return null; var a = V.dias[0];
    for(var i = 1; i < Math.min(5, V.dias.length); i++){ var b = V.dias[i]; if(b.frente || b.marGrosso || (n(a.nota) && n(b.nota) && Math.abs(a.nota - b.nota) >= 25)) return { a: a, b: b, V: V }; }
    return null;
  }
  M.virou = { nome: "O tempo vai virar", ic: "wind", desc: "Hoje e o dia da mudança lado a lado: frente fria, mar grosso ou melhora.",
    pode: function(){ return !!virada(); },
    prep: function(){ var X = virada(); if(!X) return Promise.reject("sem"); var t = X.b.frente ? "frente fria" : X.b.marGrosso ? "mar grosso" : ""; X.fazer = t ? fazerDe([{ tit: t, txt: X.b.frente ? "vento frente" : "ondas" }]) : []; return X; },
    est: function(D){ return D.b.frente || D.b.marGrosso ? "atencao" : D.b.nota > D.a.nota ? "bom" : "info"; },
    titulo: function(D){ return D.b.frente ? "O tempo vai virar" : D.b.marGrosso ? "O mar vai engrossar" : D.b.nota > D.a.nota ? "O mar vai melhorar" : "O mar vai piorar"; },
    frases: function(D){ return [M.virou.titulo(D), "Hoje e " + D.b.nome + ": olha a diferença", D.b.frente ? "Frente fria chegando" : "Se programa"]; },
    vivo: function(){ return "Previsão " + hh(Date.now()); },
    texto: function(op, D){ var b = D.b; return M.virou.titulo(D) + " " + (b.i === 1 ? "amanhã" : (b.dow % 6 ? "na " : "no ") + b.nome) + " em Ubatuba: " + (b.frente ? "a temperatura cai " + b.queda + "° e o vento vira pro sul" : b.marGrosso ? "ondas de " + fmtNum(b.onda || 0, 1) + " m e vento até " + Math.round(b.ventoMax || 0) + " km/h" : "a nota da pesca vai de " + D.a.nota + " para " + b.nota) + "."; },
    tags: function(D){ return D.b.frente ? ["#frentefria"] : []; },
    alt: function(D){ var f = function(d){ return d.nome + ": " + Math.round(d.tmin) + " a " + Math.round(d.tmax) + " graus, vento até " + Math.round(d.ventoMax || 0) + " km/h, ondas " + fmtNum(d.onda || 0, 1) + " m, chuva " + d.prob + "%, nota " + d.nota; }; return "Duas colunas comparando " + f(D.a) + "; e " + f(D.b) + "."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), a = D.a, b = D.b;
      y = gancho(o, "Hoje × " + cap(b.nome) + " " + b.data, y, 1);
      var rows = [["temp", "Temperatura", function(d){ return Math.round(d.tmin) + "–" + Math.round(d.tmax) + "°"; }], ["vento", "Vento", function(d){ return n(d.ventoMax) ? Math.round(d.ventoMax) + " km/h" : "--"; }], ["onda", "Ondas", function(d){ return n(d.onda) ? fmtNum(d.onda, 1) + " m" : "--"; }], ["chuva", "Chuva", function(d){ return (d.prob || 0) + "%"; }], ["peixe", "Nota", function(d){ return n(d.nota) ? String(d.nota) : "--"; }]];
      var rh = Math.min(110, (L.fim - y - 300) / rows.length), cw = (W - 160) / 2, hh2 = rh * rows.length + 90;
      entra(c, 1.5, function(){ vidro(o, 80, y, W - 160, hh2, 32); tx(c, "HOJE", 80 + cw / 2, y + 56, 28, P.f2, 900, "center"); tx(c, b.curto, 80 + cw * 1.5, y + 56, 28, P.at, 900, "center"); c.fillStyle = P.tri || "rgba(255,255,255,.12)"; c.fillRect(W / 2 - 1, y + 30, 2, hh2 - 60); });
      rows.forEach(function(q, i){ var yy = y + 90 + i * rh;
        entra(c, 2 + i * 0.3, function(){ rot(c, q[1], W / 2, yy + 16, P.f3, "center", 18);
          var va = q[2](a), vb = q[2](b), cb = q[0] === "peixe" && n(b.nota) ? corNota(b.nota) : P.fg, ca = q[0] === "peixe" && n(a.nota) ? corNota(a.nota) : P.fg;
          tx(c, va, 80 + cw / 2, yy + rh / 2 + 24, 44, ca, 800, "center"); tx(c, vb, 80 + cw * 1.5, yy + rh / 2 + 24, 44, cb, 800, "center"); });
      });
      y += hh2 + 30;
      if(D.fazer.length && y + 120 < L.fim){ var lf = D.fazer.slice(0, Math.max(1, Math.floor((L.fim - y) / 60))); entra(c, 4, function(){ lf.forEach(function(t, i){ c.fillStyle = P.a; c.beginPath(); c.arc(100, y + 22 + i * 58, 9, 0, TAU); c.fill(); fnt(c, 27, 700); tx(c, quebra(c, t, W - 220)[0], 124, y + 32 + i * 58, 27, P.fg, 700); }); }); }
      rodape(o, { aviso: "Comparação da previsão de hoje com a do dia da mudança.", cta: "Avisos de frente fria no app Pesca CF" });
    } };

  /* 5. dica rápida de pesca */
  var DICAS = [
    { t: "Nó palomar", ic: "peixe", p: ["Dobre a linha e passe a dobra pelo olho do anzol.", "Dê um nó simples com a dobra, sem apertar.", "Passe o anzol por dentro da dobra, molhe e aperte devagar."] },
    { t: "Nó clinch melhorado", ic: "peixe", p: ["Passe a linha no olho e dê de 5 a 7 voltas em torno dela mesma.", "Volte a ponta pelo primeiro laço, perto do olho, e depois pelo laço grande.", "Molhe com água antes de apertar: o nó não esquenta nem enfraquece."] },
    { t: "Molhe o nó antes de apertar", ic: "gota", p: ["Nó apertado a seco esquenta e enfraquece a linha.", "Um pouco de água ou saliva resolve.", "Corte a sobra deixando uns 3 mm."] },
    { t: "Regule a fricção", ic: "peixe", p: ["Puxe a linha com a mão: ela deve sair antes de arrebentar.", "Uma regra simples: cerca de um terço da resistência da linha.", "Peixe grande na ponta? Não mexa na fricção no meio da briga."] },
    { t: "Camarão vivo dura mais", ic: "gota", p: ["Use água do mar e troque de tempos em tempos.", "Sombra sempre: sol mata a isca rápido.", "Uma pedrinha de gelo num saco fechado ajuda no calor."] },
    { t: "Como iscar o camarão", ic: "peixe", p: ["Passe o anzol por baixo do chifre da cabeça, sem tocar a mancha escura.", "Assim ele fica vivo e nadando.", "Para fundo com peixe miúdo, isque pelo rabo e esconda a ponta."] },
    { t: "Soltar o peixe do jeito certo", ic: "peixe", p: ["Molhe as mãos antes de pegar: protege a pele dele.", "Não aperte a barriga nem ponha o dedo nas guelras.", "Use alicate e devolva logo, de cabeça para a correnteza."] },
    { t: "Anzol circular", ic: "peixe", p: ["Fisga mais no canto da boca e menos na garganta.", "Ótimo para quem pesca e solta.", "Não dê puxão forte: só recolha a linha firme que ele crava."] },
    { t: "Costão com segurança", ic: "alerta", p: ["Nunca pesque de costas para o mar.", "Calçado que não escorrega e nada de pedra com limo.", "Mar grosso? Hoje é dia de praia ou de casa."] },
    { t: "Chumbada certa", ic: "onda", p: ["Correnteza forte pede chumbada mais pesada ou formato que agarra.", "Água parada: use o mínimo de chumbo, a isca fica natural.", "Se a linha corre de lado, aumente o peso."] },
    { t: "Peixe de dente corta a linha", ic: "peixe", p: ["Espada, anchova e bicuda cortam linha fina.", "Use um líder mais grosso ou um pedaço de aço curto.", "Confira o líder depois de cada peixe."] },
    { t: "Peixe fresco no gelo", ic: "temp", p: ["Gelo e um pouco de água do mar gelam mais rápido.", "Peixe no sol perde a qualidade em minutos.", "Limpe logo que chegar em casa."] },
    { t: "Cor da isca artificial", ic: "gota", p: ["Água limpa: cores naturais, prata e transparente.", "Água turva: cores fortes, amarelo, laranja, branco.", "Pouca luz: escuras fazem sombra e chamam atenção."] },
    { t: "Maré enchendo, peixe comendo", ic: "mare", p: ["Na enchente a água traz comida para a beira.", "O estofo, a parada da maré, costuma ser fraco.", "Veja no app a hora da maré e chegue antes."] },
    { t: "Vala da praia", ic: "onda", p: ["A vala é a parte mais funda entre os bancos de areia.", "Ali a água fica mais escura e a onda quebra menos.", "Jogue a isca na beira da vala, onde o peixe passa."] },
    { t: "Leve o lixo de volta", ic: "pin", p: ["Linha largada prende ave, tartaruga e peixe.", "Guarde sobras de linha num saquinho no bolso.", "Pesqueiro limpo continua bom."] },
    { t: "Tartaruga no anzol", ic: "alerta", p: ["Não puxe pela linha: arranca o anzol por dentro.", "Puxe devagar até perto e corte a linha o mais curto possível.", "Avise o Projeto Tamar se ela estiver machucada."] },
    { t: "Linha embaraçada", ic: "peixe", p: ["Não puxe as pontas: afrouxe o bolo com calma.", "Linha muito torcida? Solte sem isca atrás do barco ou numa correnteza.", "Encha o carretel só até 2 mm da borda."] },
    { t: "Lanterna na pesca da noite", ic: "lua", p: ["Use luz vermelha para não espantar o peixe nem ofuscar.", "Luz forte na água atrai lula e isca, mas incomoda o vizinho.", "Pilha de reserva sempre."] },
    { t: "Ferrar na hora certa", ic: "peixe", p: ["Peixe que belisca está provando: espere a puxada firme.", "Ferre com um puxão curto, não um arranco.", "Com anzol circular, só recolha a linha."] },
    { t: "Tamanho mínimo", ic: "cal", p: ["Peixe abaixo do tamanho volta para o mar.", "Leve uma régua ou marque a vara com fita.", "O app mostra o mínimo na ficha de cada peixe."] },
    { t: "Licença de pesca", ic: "cal", p: ["Com vara e molinete ou carretilha, precisa da licença amadora.", "Só com linha de mão, sem molinete, é diferente: confira as regras.", "Tira pelo gov.br e anda no celular."] },
    { t: "Vento e mar", ic: "vento", p: ["Vento contra a onda deixa o mar picado.", "Vento sul em Ubatuba costuma trazer mar grosso.", "Terral de madrugada deixa a beira lisinha."] },
    { t: "Lua e maré", ic: "lua", p: ["Lua cheia e lua nova dão maré grande: a água corre forte.", "Quarto crescente e minguante dão maré pequena.", "Muito peixe come melhor com a água mexendo."] },
    { t: "Depois da chuva forte", ic: "chuva", p: ["A água fica turva perto da boca dos rios.", "Alguns peixes gostam: robalo caça na água barrenta.", "Para nadar, veja a CETESB."] },
    { t: "Pescar de caiaque", ic: "onda", p: ["Colete sempre, mesmo perto da praia.", "Não saia com vento forte nem com mar subindo.", "Avise alguém da hora de volta."] },
    { t: "Sangrar o peixe", ic: "peixe", p: ["Um corte nas guelras logo que tirar da água.", "A carne fica mais clara e mais gostosa.", "Depois, direto para o gelo."] },
    { t: "Protetor e água", ic: "temp", p: ["No mar o sol queima o dobro: reflexo da água.", "Passe protetor a cada duas horas.", "Leve mais água do que acha que vai beber."] },
    { t: "Siri com ovas volta", ic: "peixe", p: ["Fêmea com a esponja alaranjada embaixo está com ovos.", "Devolva para o mar: são os siris do ano que vem.", "Vale para outros bichos com ovas também."] },
    { t: "Paciência no pesqueiro", ic: "relogio", p: ["Troque de isca antes de trocar de lugar.", "Mude a profundidade aos poucos.", "Anote o que deu certo: o app guarda tudo da pescaria."] }
  ];
  M.dica = { nome: "Dica rápida", ic: "info", desc: "30 dicas: nós, iscas, soltura, segurança e regras.", feed: true, pode: function(){ return true; },
    prep: function(op){ var i = op.dica !== undefined && DICAS[+op.dica] ? +op.dica : diaAno() % DICAS.length; return { i: i, x: DICAS[i], pts: DICAS[i].p }; },
    est: function(D){ return D.x.ic === "alerta" ? "atencao" : "info"; },
    titulo: function(D){ return D.x.t; },
    frases: function(D){ return [D.x.t, "Dica de pescador", "Salve pra próxima pescaria"]; },
    vivo: function(D){ return "Dica " + (D.i + 1) + " de " + DICAS.length; },
    texto: function(op, D){ return "Dica de pesca: " + D.x.t.toLowerCase() + ". " + D.x.p.join(" "); },
    tags: function(){ return ["#dicadepesca"]; },
    alt: function(D){ return "Ícone e três passos numerados: " + D.x.p.join(" "); },
    opcoesHtml: function(op, D){ return grupo("Dica", DICAS.map(function(x, i){ return chip("data-stos", "dica:" + i, (i + 1) + ". " + esc(x.t), D.i === i); }), "st-rola"); },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = gancho(o, "Dica rápida", L.top - 40, 0.3); y = titulo(o, y + 50);
      var R0 = o.feed ? 80 : 110, cy = y + R0 + 10;
      entra(c, 0.8, function(){ var pu = pulso(); c.fillStyle = rgba(P.ar, 0.14 + 0.06 * pu); c.beginPath(); c.arc(W / 2, cy, R0 + 12 * pu, 0, TAU); c.fill(); c.fillStyle = P.a; c.beginPath(); c.arc(W / 2, cy, R0 * 0.7, 0, TAU); c.fill(); ico(c, D.x.ic, W / 2, cy, R0 * 0.62, "#fff"); });
      pontos(o, D.x.p, cy + R0 + 40, L.fim, 1.5);
      rodape(o, { aviso: D.x.ic === "cal" ? "Confira sempre a regra atual na ficha do peixe no app." : "", cta: "Mais dicas no app grátis Pesca CF" });
    } };

  /* 6. regras e defeso (3 imagens) */
  function nomeIsca(id){ try{ var x = (CFIscas.lista || []).filter(function(i){ return i.id === id; })[0]; if(x) return x.nome; }catch(e){} return cap(id); }
  function mesesTxt(ms){ var MC = ["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]; return ms && ms.length ? MC[ms[0]] + " a " + MC[ms[ms.length - 1]] : ""; }
  M.regras = { nome: "Regras e defeso", ic: "shield", desc: "Tamanho mínimo, peixes que não podem ser levados, defeso e cota.", feed: true, partesChip: true,
    pode: function(){ return typeof LEGAL_PEIXES !== "undefined"; },
    nCenas: function(){ return 3; },
    prep: function(){
      var tam = [], sol = [], def = [];
      Object.keys(LEGAL_PEIXES).forEach(function(id){ var r = LEGAL_PEIXES[id], nm = CFPeixes.porId[id] ? CFPeixes.porId[id].nome : cap(id); if(r.min && r.n !== "proibido" && r.n !== "ameacado") tam.push([nm, r.min]); if(r.n === "proibido" || r.n === "ameacado") sol.push([nm, r.n === "proibido" ? "pesca proibida" : "ameaçado: solte"]); });
      Object.keys(LEGAL_ISCAS).forEach(function(id){ var r = LEGAL_ISCAS[id]; if(r.n === "defeso" && r.meses) def.push([nomeIsca(id), mesesTxt(r.meses), legalEmDefeso(r)]); });
      return { tam: tam, sol: sol, def: def };
    },
    est: function(){ return "info"; },
    titulo: function(){ return "Tamanho mínimo: confira"; },
    extraTitulo: function(D, op, i){ return i === 2 ? "Esses voltam pro mar" : "Defeso e cota"; },
    frases: function(){ return ["Tamanho mínimo: confira", "Peixe pequeno volta pro mar", "Pesca legal em Ubatuba"]; },
    vivo: function(){ return "Conferido em " + LEGAL_DATA; },
    texto: function(){ return "Pesca legal em Ubatuba: tamanho mínimo, espécies que não podem ser levadas, defeso e cota. Conferido em " + LEGAL_DATA + ". As regras mudam: confira a norma oficial."; },
    tags: function(){ return ["#pescalegal", "#pescaresponsavel", "#defeso"]; },
    alt: function(D){ return "Três imagens. Tamanhos mínimos: " + D.tam.slice(0, 8).map(function(x){ return x[0] + " " + x[1]; }).join("; ") + ". Devolver ao mar: " + D.sol.map(function(x){ return x[0]; }).join(", ") + ". Defeso: " + D.def.map(function(x){ return x[0] + " de " + x[1]; }).join("; ") + "."; },
    cont: function(o, D){ regrasLista(o, D.tam.slice(0, o.feed ? 6 : 9), "TAMANHO MÍNIMO"); },
    cenaN: function(o, D, i){
      if(i === 2){ regrasLista(o, D.sol, "SOLTE NA HORA"); return; }
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top);
      var l = D.def.map(function(x){ return [x[0] + (x[2] ? " · em defeso agora" : ""), x[1] + " (as datas mudam a cada ano)"]; });
      y = regrasLista(o, l, "DEFESO", y);
      var txs = [LEGAL_COTA, "Com vara e molinete ou carretilha, precisa da Licença de Pesca Amadora (gov.br)."];
      txs.forEach(function(t, j){ fnt(c, 28, 700); var ll = quebra(c, t, W - 240).slice(0, 3), hh3 = 40 + ll.length * 38; if(y + hh3 > L.fim) return; var yy = y; entra(c, 3 + j, function(){ c.fillStyle = P.pilF; rr(c, 80, yy, W - 160, hh3, 26); c.fill(); ll.forEach(function(s, k){ tx(c, s, 110, yy + 46 + k * 38, 28, P.pilT, 700); }); }); y += hh3 + 20; });
      rodape(o, { aviso: "Conferido em " + LEGAL_DATA + ". As regras mudam: confira a norma oficial.", cta: "Regras de cada peixe no app Pesca CF" });
    } };
  function regrasLista(o, l, rotulo, y0){
    var c = o.c, P = o.P, L = o.L, y = y0 || titulo(o, L.top), rh = Math.min(96, (L.fim - y - 60) / Math.max(1, l.length));
    entra(c, 1, function(){ vidro(o, 80, y, W - 160, l.length * rh + 70, 30); rot(c, rotulo, 116, y + 46, P.at, "left", 20); });
    l.forEach(function(x, i){ var yy = y + 70 + i * rh; entra(c, 1.4 + i * 0.15, function(){ tx(c, x[0], 116, yy + rh * 0.45, ajusta(c, x[0], W - 300, 32, 800), P.fg, 800); fnt(c, 24, 600); tx(c, quebra(c, x[1], W - 260)[0] || "", 116, yy + rh * 0.45 + 34, 24, P.f2, 600); }); });
    if(!y0) rodape(o, { aviso: "Conferido em " + LEGAL_DATA + ". As regras mudam: confira a norma oficial.", cta: "Regras de cada peixe no app Pesca CF" });
    return y + l.length * rh + 90;
  }

  /* 7. resumo do ano (carrossel) */
  function anoAlvo(){ var d = new Date(); return d.getMonth() === 0 && d.getDate() <= 20 ? d.getFullYear() - 1 : d.getFullYear(); }
  function regsAno(a){ return listRegs().filter(function(r){ var d = new Date(r.data ? r.data + "T12:00:00" : r.ts); return d.getFullYear() === a; }); }
  M.ano = { nome: "Resumo do ano", ic: "trophy", desc: "O ano de pesca em até 6 imagens: números, maior peixe, espécies, meses e regiões.", feed: true, partesChip: true,
    pode: function(){ return regsAno(anoAlvo()).length > 0; },
    nCenas: function(D){ return (D.cs || []).length || 1; },
    prep: function(){
      var a = anoAlvo(), R = regsAno(a), esp = {}, meses = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], reg = {}, modos = {}, peixes = 0, maior = null;
      R.forEach(function(r){ var d = new Date(r.data ? r.data + "T12:00:00" : r.ts); meses[d.getMonth()]++; var rg = hasLL(r) ? regiao(r.lat, r.lon).replace(" de Ubatuba", "") : "Ubatuba"; reg[rg] = (reg[rg] || 0) + 1; if(r.modo) modos[r.modo] = (modos[r.modo] || 0) + 1;
        (r.capturas || []).forEach(function(c){ var q = +c.qtd || 1, p = pidDe(c); peixes += q; if(p) esp[p] = (esp[p] || 0) + q; if(+c.peso > 0 && (!maior || +c.peso > +maior.c.peso)) maior = { r: r, c: c }; }); });
      var top = Object.keys(esp).map(function(p){ return [p, esp[p]]; }).sort(function(x, y){ return y[1] - x[1]; });
      var cs = ["capa"]; if(maior) cs.push("maior"); if(top.length) cs.push("especies"); cs.push("meses"); if(Object.keys(reg).length) cs.push("lugares"); cs.push("fim");
      var D = { a: a, R: R, saidas: R.length, peixes: peixes, top: top, nEsp: top.length, meses: meses, reg: reg, modos: modos, maior: maior, cs: cs };
      return Promise.all([maior ? fotoCaptura({ r: maior.r, c: maior.c }) : null, maior && pidDe(maior.c) ? fotoPeixe(pidDe(maior.c)) : null]).then(function(ims){ D.foto = ims[0]; D.peixe = ims[1]; return D; });
    },
    est: function(){ return "ouro"; },
    titulo: function(D){ return "Nosso " + D.a + " de pesca"; },
    extraTitulo: function(D, op, i){ var k = D.cs[i - 1]; return k === "maior" ? "O maior do ano" : k === "especies" ? "Os que mais vieram" : k === "meses" ? "Mês a mês" : k === "lugares" ? "Onde a gente pescou" : "Que venha " + (D.a + 1); },
    frases: function(D){ return [M.ano.titulo(D), "Retrospectiva " + D.a, "Que ano de mar"]; },
    vivo: function(D){ return "Retrospectiva " + D.a; },
    texto: function(op, D){ return "Nosso " + D.a + " de pesca em Ubatuba: " + D.saidas + (D.saidas > 1 ? " pescarias, " : " pescaria, ") + D.peixes + " peixes e " + D.nEsp + (D.nEsp === 1 ? " espécie" : " espécies") + "." + (D.maior ? " O maior: " + nomePeixe(D.maior.c).toLowerCase() + " de " + fmtNum(+D.maior.c.peso, 2) + " kg." : ""); },
    tags: function(D){ return ["#retrospectiva" + D.a, "#pescaamadora"]; },
    alt: function(D){ return D.cs.length + " imagens: os números do ano, " + (D.maior ? "o maior peixe, " : "") + "as espécies, os meses e as regiões."; },
    cont: function(o, D){ anoCena(o, D, "capa"); },
    cenaN: function(o, D, i){ anoCena(o, D, D.cs[i - 1]); } };
  function anoCena(o, D, k){
    var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), MC = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
    if(k === "capa"){
      var st2 = [[D.saidas, "pescarias"], [D.peixes, "peixes"], [D.nEsp, "espécies"]], bh = Math.min(230, (L.fim - y - 40) / 3);
      st2.forEach(function(q, i){ var yy = y + 20 + i * bh; entra(c, 1 + i * 0.5, function(){ vidro(o, 80, yy, W - 160, bh - 24, 34); numero(c, String(Math.round(conta(q[0], 1 + i * 0.5))), "", 140, yy + bh / 2 + 30, Math.min(130, bh * 0.6), P.at); tx(c, q[1], W - 130, yy + bh / 2 + 10, 44, P.fg, 800, "right"); }); });
      rodape(o, { cta: "Arraste para ver o ano todo" }); return;
    }
    if(k === "maior"){
      var cm = D.maior.c, t0 = y + 10, t1 = Math.min(L.fim - 220, y + (o.feed ? 520 : 760));
      entra(c, 1, function(){ if(D.foto){ c.save(); rr(c, 80, t0, W - 160, t1 - t0, 44); c.clip(); capa(c, D.foto, 80, t0, W - 160, t1 - t0); c.restore(); } else if(D.peixe) palco(c, D.peixe, W / 2, (t0 + t1) / 2, 820, rgba(P.ar, 0.3)); });
      entra(c, 2, function(){ tx(c, nomePeixe(cm), 80, t1 + 80, ajusta(c, nomePeixe(cm), W - 160, 70, 800), P.fg, 800); numero(c, fmtNum(+cm.peso, 2), "kg", 80, t1 + 180, 90, P.at, "left", P.f2); });
      rodape(o, { cta: brDate(D.maior.r.data) + " · " + lugarTxt(D.maior.r, {}) }); return;
    }
    if(k === "especies"){
      var tp = D.top.slice(0, 6), mx = tp[0][1], rh = Math.min(120, (L.fim - y - 20) / tp.length);
      tp.forEach(function(q, i){ var yy = y + 10 + i * rh, nm = CFPeixes.porId[q[0]] ? CFPeixes.porId[q[0]].nome : q[0]; entra(c, 1 + i * 0.3, function(){ tx(c, nm, 80, yy + 40, 36, P.fg, 800); var bw = (W - 300) * q[1] / mx * traco(1 + i * 0.3); c.fillStyle = P.a; rr(c, 80, yy + 56, Math.max(20, bw), 30, 15); c.fill(); tx(c, String(q[1]), W - 80, yy + 84, 36, P.fg, 900, "right"); }); });
      rodape(o, { cta: D.nEsp + (D.nEsp === 1 ? " espécie " : " espécies ") + (D.per || "no ano") }); return;
    }
    if(k === "meses"){
      var mxm = Math.max.apply(null, D.meses) || 1, gh = Math.min(o.feed ? 520 : 760, L.fim - y - 120), bw2 = (W - 160) / 12, best = D.meses.indexOf(mxm);
      entra(c, 1, function(){ vidro(o, 80, y, W - 160, gh + 90, 30); });
      D.meses.forEach(function(v, i){ entra(c, 1.3 + i * 0.08, function(){ var hb = (gh - 40) * v / mxm * traco(1.3), x = 80 + i * bw2; c.fillStyle = i === best ? P.at : rgba(P.ar, 0.7); rr(c, x + 12, y + gh - hb, bw2 - 24, Math.max(6, hb), 10); c.fill(); if(v) tx(c, String(v), x + bw2 / 2, y + gh - hb - 14, 24, P.f2, 800, "center"); tx(c, MC[i], x + bw2 / 2, y + gh + 50, 26, P.f2, 800, "center"); }); });
      rodape(o, { cta: "Mês mais forte: " + MESN[best + 1] }); return;
    }
    if(k === "lugares"){
      var rg = Object.keys(D.reg).sort(function(a, b){ return D.reg[b] - D.reg[a]; }), tot = D.saidas, MN = { praia: "Praia", costao: "Costão", barco: "Barco", pier: "Píer", rio: "Rio", pesqueiro: "Pesqueiro", caiaque: "Caiaque" };
      rg.forEach(function(r, i){ var yy = y + 10 + i * 130; entra(c, 1 + i * 0.4, function(){ vidro(o, 80, yy, W - 160, 110, 28); tx(c, r, 120, yy + 70, 40, P.fg, 800); tx(c, Math.round(D.reg[r] / tot * 100) + "%", W - 120, yy + 72, 44, P.at, 900, "right"); }); });
      var md = Object.keys(D.modos).sort(function(a, b){ return D.modos[b] - D.modos[a]; }).map(function(m){ return (MN[m] || m) + " " + D.modos[m]; });
      if(md.length) chipsUma(o, md.slice(0, 4), y + 20 + rg.length * 130, 2.5);
      rodape(o, { aviso: "Só a região aparece: os pesqueiros ficam com a gente.", cta: "Pescarias registradas no app Pesca CF" }); return;
    }
    entra(c, 1, function(){ var cy = y + 220; raios(c, W / 2, cy, 360, P.ar, 24); ico(c, "peixe", W / 2, cy, 170, P.at); });
    entra(c, 2, function(){ par(c, "Obrigado, mar de Ubatuba. Ano que vem tem mais.", 80, y + 560, W - 160, 52, P.fg, 800, 62, 3); });
    rodape(o, { cta: "Registre o seu ano no app Pesca CF" });
  }

  /* 8. a pescaria inteira em carrossel: uma imagem por peixe */
  (function(){
    var p0 = M.pescaria.prep;
    M.pescaria.prep = function(op){ return p0(op).then(function(D){ if(!op.carr) return D; var ks = (D.r.capturas || []).slice(0, 9);
      return Promise.all(ks.map(function(cc){ var k = { r: D.r, c: cc }, pid = pidDe(cc); return Promise.all([fotoCaptura(k), pid && CFPeixes.porId[pid] ? fotoPeixe(pid) : null]).then(function(ims){ return { c: cc, pid: pid, foto: ims[0], peixe: ims[1] }; }, function(){ return { c: cc, pid: pid }; }); })).then(function(cs){ D.cards = cs; return D; }); }); };
    M.pescaria.nCenas = function(D, op){ return op.carr ? 1 + Math.min(9, (D.cards || []).length) : 1; };
    M.pescaria.extraTitulo = function(D, op, i){ var q = (D.cards || [])[i - 2]; return q ? ((+q.c.qtd || 1) > 1 ? q.c.qtd + " × " : "") + nomePeixe(q.c) : "A pescaria"; };
    M.pescaria.cenaN = function(o, D, i){
      var q = (D.cards || [])[i - 2]; if(!q) return; var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), t1 = Math.min(L.fim - 200, y + (o.feed ? 560 : 820));
      entra(c, 0.8, function(){ if(q.foto){ c.save(); rr(c, 80, y, W - 160, t1 - y, 44); c.clip(); capa(c, q.foto, 80, y, W - 160, t1 - y); c.restore(); } else if(q.peixe){ raios(c, W / 2, (y + t1) / 2, (t1 - y) * 0.7, P.ar); palco(c, q.peixe, W / 2, (y + t1) / 2, Math.min(860, (t1 - y) * 1.5), rgba(P.ar, 0.3)); } });
      if(q.c.solto) entra(c, 1.2, function(){ seloSolto(c, 106, y + 26); });
      var ch = []; if(+q.c.peso) ch.push(fmtNum(+q.c.peso, 2) + " kg"); if(+q.c.tam) ch.push(Math.round(+q.c.tam) + " cm"); if(q.c.isca) ch.push("Isca: " + q.c.isca); if(q.c.hora) ch.push(q.c.hora); if(q.c.solto) ch.push("Devolvido ao mar");
      chipsUma(o, ch, t1 + 30, 1.6);
      rodape(o, { cta: (i - 1) + " de " + (D.cards.length) + " · " + lugarTxt(D.r, o.op) });
    };
    M.pescaria.opcoesHtml = function(op, D){ return grupo("Formato do post", [chip("data-stos", "carr:", "1 imagem", !op.carr), chip("data-stos", "carr:1", "Carrossel: uma por peixe", !!op.carr)]); };
  })();
  /* ================= posts novos (lista 2) ================= */
  /* silhueta preta de uma foto de peixe (para o quiz) */
  function silh(im, cor){
    if(!im) return null; var cv = document.createElement("canvas"); cv.width = im.width; cv.height = im.height; var g = cv.getContext("2d");
    g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = cor || "#02090c"; g.fillRect(0, 0, cv.width, cv.height); return cv;
  }
  /* 5. qual é esse peixe? */
  function quizLista(){ var F = window.CFPeixesFotos || {}; return CFPeixes.lista.filter(function(p){ return F[p.id] && (p.r || 1) <= 3; }); }
  M.quiz = { nome: "Qual é esse peixe?", ic: "fish", desc: "A silhueta numa imagem e a resposta na outra. Bom para comentários.", feed: true, partesChip: true,
    pode: function(){ return quizLista().length > 0; },
    nCenas: function(){ return 2; },
    prep: function(op){
      var L = quizLista(), p = op.pid && CFPeixes.porId[op.pid] ? CFPeixes.porId[op.pid] : L[(diaAno() * 7) % L.length];
      return fotoPeixe(p.id).then(function(im){ if(!im) return Promise.reject("sem foto"); return { p: p, pid: p.id, im: im, sil: silh(im), cred: creditoPeixes([p.id]) }; });
    },
    est: function(){ return "info"; },
    titulo: function(){ return "Qual é esse peixe?"; },
    extraTitulo: function(D){ return "Resposta: " + D.p.nome; },
    frases: function(){ return ["Qual é esse peixe?", "Acerta esse aí?", "Só pescador acerta"]; },
    vivo: function(){ return "Responda nos comentários"; },
    texto: function(op, D){ return "Qual é esse peixe? Responde aí nos comentários e arrasta pro lado pra ver a resposta."; },
    textos: function(op, D){ return [M.quiz.texto(op, D), "Desafio de pescador: qual peixe de Ubatuba é esse? A resposta está na segunda imagem.", "Só pela silhueta, você acerta? Comenta antes de arrastar."]; },
    tags: function(){ return ["#quizdepesca", "#qualpeixe"]; },
    alt: function(D){ return "Primeira imagem: silhueta escura de um peixe e um ponto de interrogação. Segunda imagem: a foto do peixe, que é " + D.p.nome + "."; },
    opcoesHtml: function(op, D){ return grupo("Peixe", quizLista().map(function(p){ return chip("data-stos", "pid:" + p.id, esc(p.nome), D.pid === p.id); }), "st-rola"); },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), cy = y + (L.fim - y) * 0.42;
      entra(c, 1, function(){ raios(c, W / 2, cy, 460, P.ar); palco(c, D.sil, W / 2, cy, 860, rgba(P.ar, 0.25)); });
      entra(c, 2, function(){ c.save(); fnt(c, 200, 900); c.fillStyle = rgba(P.ar, 0.9); c.textAlign = "center"; c.fillText("?", W / 2 + 330, cy - 120); c.restore(); });
      var dc = []; if(D.p.onde) dc.push("Onde vive: " + D.p.onde.split(/[.,;]/)[0].toLowerCase()); if(D.p.isca) dc.push("Come: " + D.p.isca.split(/[.,;]/)[0].toLowerCase());
      var yd = cy + 300; dc.forEach(function(t, i){ entra(c, 3 + i * 0.4, function(){ fnt(c, 30, 700); tx(c, quebra(c, t, W - 200)[0], W / 2, yd + i * 50, 30, P.f2, 700, "center"); }); });
      rodape(o, { cta: "Comenta e arrasta pra ver a resposta" });
    },
    cenaN: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), cy = y + (L.fim - y) * 0.36;
      entra(c, 0.6, function(){ raios(c, W / 2, cy, 460, P.ar); palco(c, D.im, W / 2, cy, 860, rgba(P.ar, 0.3)); });
      var yb = cy + 260; if(D.p.sci) entra(c, 1.5, function(){ c.save(); fnt(c, 30, 600, "'CF Playfair', serif"); c.fillStyle = P.f2; c.textAlign = "center"; c.font = "italic 600 30px serif"; c.fillText(D.p.sci.split("/")[0].trim(), W / 2, yb); c.restore(); });
      var so = D.p.sobre || D.p.dica || ""; if(so){ fnt(c, 30, 600); var l = quebra(c, so, W - 260).slice(0, o.feed ? 3 : 5); entra(c, 2.2, function(){ vidro(o, 80, yb + 40, W - 160, l.length * 44 + 60, 30); l.forEach(function(t, i){ tx(c, t, 120, yb + 100 + i * 44, 30, P.fg, 600); }); }); }
      rodape(o, { cta: "Ficha completa no app Pesca CF", cred: D.cred });
    } };

  /* 5b. conheça o peixe: a ficha de um peixe de Ubatuba, só com o que está na ficha do app (sem inventar) */
  var RARN = ["", "Comum", "Menos comum", "Raro", "Muito raro"];
  var HABN = { praia: "Praia", costao: "Costão", pier: "Píer", mangue: "Mangue", rio: "Rio e canal", barco: "Barco", mar: "Mar aberto" };
  function conhecaLista(){ var F = window.CFPeixesFotos || {}; return CFPeixes.lista.filter(function(p){ return F[p.id] && p.sobre; }); }
  function conhecaLinhas(p){
    var L = (typeof LEGAL_PEIXES !== "undefined" && LEGAL_PEIXES[p.id]) || null, l = [];
    if(p.onde) l.push(["Onde vive", p.onde]);
    if(p.epoca) l.push(["Época", p.epoca]);
    if(p.isca) l.push(["Isca", p.isca]);
    /* a regra vem antes do tamanho comum: é a informação mais importante se faltar espaço */
    if(L && (L.n === "proibido" || L.n === "ameacado")) l.push(["Regra", "Não pode ser levado: devolva ao mar."]);
    else if(L && L.min) l.push(["Tamanho mínimo", L.min]);
    else if(L && L.obs) l.push(["Atenção", L.obs]);
    else if(p.aviso) l.push(["Atenção", p.aviso]);
    if(p.tam) l.push(["Tamanho", p.tam]);
    return l;
  }
  M.conheca = { nome: "Conheça o peixe", ic: "fish", desc: "A ficha de um peixe de Ubatuba: onde vive, época, isca e tamanho. Use Sortear para trocar o peixe.", feed: true,
    pode: function(){ return conhecaLista().length > 0; },
    prep: function(op){
      var L = conhecaLista(), p = op.pid && CFPeixes.porId[op.pid] ? CFPeixes.porId[op.pid] : L[(diaAno() * 11 + 5) % L.length];
      return fotoPeixe(p.id).then(function(im){ return { p: p, pid: p.id, im: im, l: conhecaLinhas(p), cred: creditoPeixes([p.id]) }; });
    },
    est: function(){ return "info"; },
    titulo: function(D){ return D.p.nome; },
    frases: function(D){ return [D.p.nome, "Conheça esse peixe", "Peixe de Ubatuba"]; },
    vivo: function(D){ return RARN[D.p.r || 1] || "Peixe de Ubatuba"; },
    texto: function(op, D){ var p = D.p; return "Conheça: " + p.nome + (p.sci ? " (" + p.sci.split("/")[0].trim() + ")" : "") + ". " + (p.sobre || "") + " " + D.l.map(function(x){ return x[0] + ": " + x[1].replace(/\.$/, "") + "."; }).join(" ") + (D.l.some(function(x){ return x[0] === "Tamanho mínimo" || x[0] === "Regra"; }) ? " Regras conferidas em " + LEGAL_DATA + "; confira a norma atual antes de pescar." : ""); },
    textos: function(op, D){ return [M.conheca.texto(op, D), "Você conhece: " + D.p.nome.toLowerCase() + "? " + (D.p.sobre || "") + " Ficha completa no app grátis Pesca CF.", D.p.nome + ": onde achar, época e isca em Ubatuba. Salva pra próxima pescaria."]; },
    tags: function(D){ return ["#peixesdeubatuba", "#conhecaopeixe", "#" + semAcento(D.p.nome).replace(/[^a-z0-9]/g, "")]; },
    alt: function(D){ return "Foto recortada (" + D.p.nome + "), com o nome em cima e a ficha embaixo: " + D.l.map(function(x){ return x[0] + ": " + x[1]; }).join("; ") + "."; },
    opcoesHtml: function(op, D){ return grupo("Peixe", conhecaLista().map(function(p){ return chip("data-stos", "pid:" + p.id, esc(p.nome), D.pid === p.id); }), "st-rola"); },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, p = D.p, y = gancho(o, p.tipo === "outro" ? "Conheça a espécie" : "Conheça o peixe", L.top - 40, 0.3); y = titulo(o, y + 46);
      y += 6;
      if(p.sci) entra(c, 0.5, function(){ c.save(); c.font = "italic 600 30px 'CF Playfair', Georgia, serif"; c.fillStyle = P.f2; c.textAlign = "left"; c.fillText(p.sci.split("/")[0].trim(), 80, y); c.restore(); });
      y += 30;
      /* raridade e onde aparece: só o que está na ficha */
      var sx = 80; sx += selo(o, (RARN[p.r || 1] || "Comum").toUpperCase(), sx, y, 0.7) + 12;
      (p.hab || []).slice(0, 3).forEach(function(h, i){ if(HABN[h] && sx < W - 260) sx += selo(o, HABN[h].toUpperCase(), sx, y, 0.8 + i * 0.1, P.claro ? "rgba(12,29,36,.08)" : "rgba(255,255,255,.1)", P.fg) + 12; });
      y += 74;
      var fh = o.feed ? 270 : 360, cy = y + fh / 2;
      entra(c, 1, function(){ palco(c, D.im, W / 2, cy, o.feed ? 640 : 780, rgba(P.ar, 0.28)); });
      y += fh + 16;
      fnt(c, 27, 600);
      /* cada item entra inteiro ou não entra: nada cortado no meio da frase (a legenda leva todos) */
      var lb = 230, tw = W - 160 - lb - 40, rows = [], hT = 0, fim = L.fim - 10, maxL = o.feed ? 3 : 4;
      D.l.forEach(function(x){ var ls = quebra(c, x[1], tw); if(ls.length > maxL) return; var h = ls.length * 36 + 26; if(y + 30 + hT + h > fim) return; rows.push([x[0], ls, h]); hT += h; });
      if(rows.length) entra(c, 1.6, function(){
        vidro(o, 80, y, W - 160, hT + 34, 32);
        var yy = y + 22;
        rows.forEach(function(r, i){
          if(i){ c.strokeStyle = P.lin; c.lineWidth = 2; c.beginPath(); c.moveTo(112, yy - 4); c.lineTo(W - 112, yy - 4); c.stroke(); }
          fnt(c, 25, 800); quebra(c, r[0], lb - 16).forEach(function(t, j){ tx(c, t, 112, yy + 36 + j * 30, 25, P.a, 800); });
          r[1].forEach(function(t, j){ tx(c, t, 112 + lb, yy + 36 + j * 36, 27, P.fg, 600); });
          yy += r[2];
        });
      });
      var regra = rows.some(function(x){ return x[0] === "Tamanho mínimo" || x[0] === "Regra"; });
      rodape(o, { aviso: regra ? "Regra conferida em " + LEGAL_DATA + ". Confira a norma atual antes de pescar." : "", cta: "68 peixes de Ubatuba no app Pesca CF", cred: D.cred });
    } };

  /* ---- sorteio: o mesmo modelo com outro conteúdo, sem repetir os últimos sorteados ---- */
  function sortIdx(chave, n){
    if(n <= 1) return 0;
    var h = lerLS("cf_sorteio", {}); if(!h || typeof h !== "object") h = {};
    var l = Array.isArray(h[chave]) ? h[chave] : [], rec = l.slice(-Math.min(n - 1, 15)), livres = [];
    for(var i = 0; i < n; i++) if(rec.indexOf(i) < 0) livres.push(i);
    var k = livres.length ? livres[Math.floor(Math.random() * livres.length)] : Math.floor(Math.random() * n);
    l.push(k); h[chave] = l.slice(-30); try{ localStorage.setItem("cf_sorteio", JSON.stringify(h)); }catch(e){}
    return k;
  }
  var SORTEIO = {
    sabia: function(){ var x = SAB[sortIdx("sabia", SAB.length)], o = { sab: x.id }; if(x.px && x.px !== "epoca") o.sorte = String(Math.floor(Math.random() * 997)); return o; },
    quiz: function(){ var L = quizLista(); return { pid: L[sortIdx("quiz", L.length)].id }; },
    conheca: function(){ var L = conhecaLista(); return { pid: L[sortIdx("conheca", L.length)].id }; },
    mito: function(){ return { mito: String(sortIdx("mito", MITOS.length)) }; },
    dica: function(){ return { dica: String(sortIdx("dica", DICAS.length)) }; }
  };
  var SORT_O = { sabia: "outro assunto", quiz: "outro peixe", conheca: "outro peixe", mito: "outro ditado", dica: "outra dica" };
  function sortear(t){ return SORTEIO[t] ? SORTEIO[t]() : {}; }
  /* post surpresa: sorteia o modelo e o conteúdo */
  function surpresa(){
    var ks = Object.keys(SORTEIO).filter(function(k){ return M[k] && podeK(k); }); if(!ks.length) return;
    var t = ks[Math.floor(Math.random() * ks.length)]; abrir(t, sortear(t));
  }

  /* 6. verdade ou mito de pescador */
  var MITOS = [
    { q: "Peixe não come na lua cheia", v: "Depende", r: "Na lua cheia a maré é grande e a água corre forte. Tem peixe que come melhor à noite com a claridade e tem dia ruim em qualquer lua. Maré e vento pesam mais." },
    { q: "Chuva espanta o peixe", v: "Mito", r: "Chuva fina e céu nublado costumam ser bons: pouca luz deixa o peixe menos desconfiado. O problema é a água muito turva perto dos rios e o raio." },
    { q: "Peixe solto morre de qualquer jeito", v: "Mito", r: "Com mão molhada, pouco tempo fora da água e anzol tirado com alicate, a maioria sobrevive e volta a crescer." },
    { q: "Quanto mais grossa a linha, mais peixe", v: "Mito", r: "Em água clara a linha grossa aparece e espanta. Use a mais fina que aguenta o peixe e um líder mais grosso só na ponta." },
    { q: "Tainha só dá no inverno", v: "Depende", r: "Tem tainha o ano todo em Ubatuba. No inverno passam os cardumes grandes da corrida, que sobem do sul para desovar." },
    { q: "Vento sul derruba a pesca", v: "Verdade", r: "Em Ubatuba o vento sul chega com a frente fria e vira o mar. Depois que a frente passa e o mar baixa, a pesca volta." },
    { q: "Mar mexido é sempre melhor", v: "Depende", r: "Um pouco de onda mexe o fundo e solta comida. Mar grosso demais derruba a isca, enrosca a linha e é perigoso no costão." },
    { q: "Isca artificial não pega na praia", v: "Mito", r: "Colher, jig e plug pegam anchova, espada, robalo e outros. Funciona melhor com água limpa e cardume por perto." },
    { q: "Camarão morto não pega nada", v: "Mito", r: "Camarão morto e fresco pega muito peixe de fundo. O vivo é melhor para robalo e peixes mais desconfiados." },
    { q: "Licença é só para quem pesca de barco", v: "Mito", r: "Com vara e molinete ou carretilha precisa da licença amadora também na praia, no píer e no costão. Tira pelo gov.br." },
    { q: "Passarinho mergulhando é sinal de peixe", v: "Verdade", r: "Ave mergulhando mostra cardume de isca na superfície. Embaixo dele costuma ter peixe grande caçando." },
    { q: "Peixe grande só fica no fundo", v: "Mito", r: "Anchova, bonito, espada e robalo sobem para caçar. Tem hora que o peixe grande está a um palmo da superfície." },
    { q: "Madrugada é sempre a melhor hora", v: "Depende", r: "Amanhecer e fim de tarde costumam ser bons. Mas maré enchendo e mar ajeitado valem mais do que a hora do relógio." },
    { q: "Peixe vê a cor da linha", v: "Verdade", r: "Em água clara muitos peixes enxergam bem. Linha transparente ou da cor da água ajuda; na água turva faz menos diferença." },
    { q: "Água fria tira o peixe da beira", v: "Depende", r: "Uma queda forte de temperatura afasta alguns peixes por uns dias. Outros, como a tainha, chegam justamente com a água fria." }
  ];
  M.mito = { nome: "Verdade ou mito", ic: "sparkle", desc: "Um ditado de pescador e a resposta na segunda imagem.", feed: true, partesChip: true, pode: function(){ return true; },
    nCenas: function(){ return 2; },
    prep: function(op){ var i = op.mito !== undefined && MITOS[+op.mito] ? +op.mito : (diaAno() + 3) % MITOS.length; return { i: i, x: MITOS[i] }; },
    est: function(){ return "info"; },
    titulo: function(){ return "Verdade ou mito?"; },
    extraTitulo: function(D){ return D.x.v === "Depende" ? "Depende!" : D.x.v + "!"; },
    frases: function(){ return ["Verdade ou mito?", "Fala de pescador", "Você acredita nisso?"]; },
    vivo: function(D){ return "Ditado " + (D.i + 1) + " de " + MITOS.length; },
    texto: function(op, D){ return "Verdade ou mito: \"" + D.x.q.toLowerCase() + "\"? " + D.x.v + ". " + D.x.r; },
    textos: function(op, D){ return [M.mito.texto(op, D), "Todo pescador já ouviu: \"" + D.x.q.toLowerCase() + "\". Verdade ou mito? Comenta antes de arrastar.", "Ditado de pescador na mesa: \"" + D.x.q.toLowerCase() + "\". A resposta está na segunda imagem."]; },
    tags: function(){ return ["#verdadeoumito", "#dicadepesca"]; },
    alt: function(D){ return "Primeira imagem: a frase \"" + D.x.q + "\" e a pergunta verdade ou mito. Segunda imagem: " + D.x.v + ". " + D.x.r; },
    opcoesHtml: function(op, D){ return grupo("Ditado", MITOS.map(function(x, i){ return chip("data-stos", "mito:" + i, (i + 1) + ". " + esc(x.q), D.i === i); }), "st-rola"); },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 30;
      fnt(c, 64, 800, "'CF Playfair', serif"); var l = quebra(c, "“" + D.x.q + "”", W - 240).slice(0, 5), hh3 = l.length * 80 + 90;
      entra(c, 1, function(){ vidro(o, 80, y, W - 160, hh3, 40); l.forEach(function(t, i){ tx(c, t, W / 2, y + 100 + i * 80, 64, P.fg, 800, "center", "'CF Playfair', serif"); }); });
      y += hh3 + 60;
      [["VERDADE", "#2fbf8f"], ["MITO", "#ef6f5e"]].forEach(function(q, i){ var x = i ? W / 2 + 20 : 80, w = W / 2 - 100; entra(c, 2 + i * 0.4, function(){ c.fillStyle = q[1]; rr(c, x, y, w, 120, 60); c.fill(); tx(c, q[0], x + w / 2, y + 78, 44, "#fff", 900, "center", null, 3); }); });
      rodape(o, { cta: "Comenta e arrasta pra ver a resposta" });
    },
    cenaN: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), cor = D.x.v === "Verdade" ? "#2fbf8f" : D.x.v === "Mito" ? "#ef6f5e" : "#f2c45a";
      entra(c, 0.8, function(){ c.fillStyle = cor; rr(c, 80, y, 360, 90, 45); c.fill(); tx(c, D.x.v.toUpperCase(), 260, y + 60, 38, "#06161c", 900, "center", null, 3); });
      y += 130; fnt(c, 30, 700); var lq = quebra(c, "“" + D.x.q + "”", W - 160).slice(0, 2);
      entra(c, 1.2, function(){ lq.forEach(function(t, i){ tx(c, t, 80, y + i * 42, 30, P.f2, 700); }); }); y += lq.length * 42 + 40;
      fnt(c, 38, 600); var lr = quebra(c, D.x.r, W - 240).slice(0, 9), hr = lr.length * 54 + 70;
      entra(c, 2, function(){ vidro(o, 80, y, W - 160, hr, 34); lr.forEach(function(t, i){ tx(c, t, 120, y + 72 + i * 54, 38, P.fg, 600); }); });
      rodape(o, { cta: "Mais dicas no app grátis Pesca CF" });
    } };

  /* 7. enquete com espaço para a figurinha do Instagram */
  function enqDias(){ try{ var V = semanaV(); if(!V) return null; var f = V.dias.filter(function(d){ return d.dow === 6 || d.dow === 0; }).slice(0, 2); return f.length === 2 ? f : null; }catch(e){ return null; } }
  var ENQ = [["Sábado ou domingo?", "Sábado", "Domingo"], ["Praia ou costão?", "Praia", "Costão"], ["Madrugada ou fim de tarde?", "Madrugada", "Fim de tarde"], ["Pesca e solta ou pro almoço?", "Solta", "Almoço"], ["Camarão vivo ou artificial?", "Camarão vivo", "Artificial"], ["Robalo ou anchova?", "Robalo", "Anchova"], ["Molinete ou carretilha?", "Molinete", "Carretilha"], ["Peixe frito ou azul-marinho?", "Frito", "Azul-marinho"]];
  M.enquete = { nome: "Enquete", ic: "chat", desc: "Pergunta com duas opções e espaço livre para a figurinha de enquete do Instagram.", pode: function(){ return true; },
    prep: function(op){ var i = op.enq !== undefined && ENQ[+op.enq] ? +op.enq : 0; return { i: i, q: ENQ[i], fds: i === 0 ? enqDias() : null }; },
    est: function(){ return "info"; },
    titulo: function(D){ return D.q[0]; },
    frases: function(D){ return [D.q[0], "Vota aí", "Me ajuda a decidir"]; },
    vivo: function(){ return "Enquete"; },
    texto: function(op, D){ return D.q[0] + " Vota aí na enquete do story."; },
    tags: function(){ return ["#enquete"]; },
    alt: function(D){ return "A pergunta \"" + D.q[0] + "\" com as opções " + D.q[1] + " e " + D.q[2] + ", e um espaço vazio para a figurinha de enquete."; },
    opcoesHtml: function(op, D){ return grupo("Pergunta", ENQ.map(function(q, i){ return chip("data-stos", "enq:" + i, esc(q[0]), D.i === i); }), "st-rola") + "<div class='note' style='font-style:normal;font-size:11px'>No Instagram, ponha a figurinha Enquete no espaço tracejado.</div>"; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 20, w = (W - 200) / 2;
      [1, 2].forEach(function(k, i){ var x = 80 + i * (w + 40), sub = D.fds ? "nota " + D.fds[i].nota + " · " + Math.round(D.fds[i].tmax) + "°" : "";
        entra(c, 1 + i * 0.4, function(){ vidro(o, x, y, w, sub ? 200 : 160, 36); tx(c, D.q[k], x + w / 2, y + (sub ? 90 : 96), ajusta(c, D.q[k], w - 40, 46, 800), P.fg, 800, "center"); if(sub) tx(c, sub, x + w / 2, y + 150, 28, D.fds[i].nota >= 60 ? P.at : P.f2, 800, "center"); }); });
      y += (D.fds ? 200 : 160) + 60;
      var hs = Math.min(360, L.fim - y - 20);
      entra(c, 2.2, function(){ c.save(); c.setLineDash([18, 14]); c.strokeStyle = P.f3; c.lineWidth = 4; rr(c, 120, y, W - 240, hs, 34); c.stroke(); c.restore(); tx(c, "figurinha de enquete aqui", W / 2, y + hs / 2 + 12, 30, P.f3, 700, "center"); });
      rodape(o, { cta: D.fds ? "Previsão do fim de semana no app Pesca CF" : "Pesca CF · app grátis de Ubatuba" });
    } };

  /* 8. resumo do mês (usa as cenas do resumo do ano) */
  function resumoRegs(R){
    var esp = {}, meses = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], reg = {}, modos = {}, peixes = 0, maior = null;
    R.forEach(function(r){ var d = new Date(r.data ? r.data + "T12:00:00" : r.ts); meses[d.getMonth()]++; var rg = hasLL(r) ? regiao(r.lat, r.lon).replace(" de Ubatuba", "") : "Ubatuba"; reg[rg] = (reg[rg] || 0) + 1; if(r.modo) modos[r.modo] = (modos[r.modo] || 0) + 1;
      (r.capturas || []).forEach(function(c){ var q = +c.qtd || 1, p = pidDe(c); peixes += q; if(p) esp[p] = (esp[p] || 0) + q; if(+c.peso > 0 && (!maior || +c.peso > +maior.c.peso)) maior = { r: r, c: c }; }); });
    var top = Object.keys(esp).map(function(p){ return [p, esp[p]]; }).sort(function(x, y){ return y[1] - x[1]; });
    return { R: R, saidas: R.length, peixes: peixes, top: top, nEsp: top.length, meses: meses, reg: reg, modos: modos, maior: maior };
  }
  /* 8. resumo do mês vira carrossel: maior peixe, espécies e regiões */
  (function(){
    var p0 = M.mes.prep;
    M.mes.partesChip = true;
    M.mes.prep = function(op){ return p0(op).then(function(D){ var Z = resumoRegs(regsMes(D.ref)); Z.per = "no mês"; Z.cs = []; if(Z.maior) Z.cs.push("maior"); if(Z.top.length) Z.cs.push("especies"); if(Object.keys(Z.reg).length) Z.cs.push("lugares"); D.Z = Z;
      return Promise.all([Z.maior ? fotoCaptura({ r: Z.maior.r, c: Z.maior.c }) : null, Z.maior && pidDe(Z.maior.c) ? fotoPeixe(pidDe(Z.maior.c)) : null]).then(function(ims){ Z.foto = ims[0]; Z.peixe = ims[1]; return D; }); }); };
    M.mes.nCenas = function(D){ return 1 + ((D.Z && D.Z.cs) || []).length; };
    M.mes.extraTitulo = function(D, op, i){ var k = D.Z.cs[i - 2]; return k === "maior" ? "O maior do mês" : k === "especies" ? "Os que mais vieram" : "Onde a gente pescou"; };
    M.mes.cenaN = function(o, D, i){ anoCena(o, D.Z, D.Z.cs[i - 2]); };
    M.mes.alt = function(D){ return (1 + D.Z.cs.length) + " imagens: os números do mês" + (D.Z.maior ? ", o maior peixe" : "") + ", as espécies e as regiões (sem o ponto exato)."; };
  })();
  /* 9. duelo da dupla ganha a segunda imagem: espécies e maior peixe de cada um */
  function placarDe(ref, nomes){
    var P = {}; nomes.forEach(function(q){ P[q] = { n: q, peixes: 0, esp: {}, maior: null }; });
    regsMes(ref).forEach(function(r){ (r.capturas || []).forEach(function(c){ var q = P[String(c.quem || "").trim()]; if(!q) return; q.peixes += +c.qtd || 1; var pid = pidDe(c); if(pid) q.esp[pid] = 1; if(+c.peso > 0 && (!q.maior || +c.peso > +q.maior.peso)) q.maior = c; }); });
    return nomes.map(function(q){ var p = P[q]; p.nEsp = Object.keys(p.esp).length; return p; });
  }
  (function(){
    var p0 = M.duelo.prep;
    M.duelo.partesChip = true;
    M.duelo.prep = function(op){ var D = p0(op); D.l = placarDe(D.ref, D.d); return D; };
    M.duelo.nCenas = function(){ return 2; };
    M.duelo.extraTitulo = function(){ return "Os detalhes do duelo"; };
    M.duelo.alt = function(D){ return "Placar " + D.d[0] + " " + D.a + " a " + D.b + " " + D.d[1] + ". Segunda imagem: " + D.l.map(function(p){ return p.n + " com " + p.nEsp + " espécies" + (p.maior ? " e maior peixe " + nomePeixe(p.maior).toLowerCase() + " de " + fmtNum(+p.maior.peso, 2) + " kg" : ""); }).join("; ") + "."; };
    M.duelo.tags = function(){ return ["#casalquepesca", "#pescaemcasal"]; };
    M.duelo.cenaN = function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top) + 10, w = (W - 200) / 2, rows = [["peixes", function(p){ return String(p.peixes); }], ["espécies", function(p){ return String(p.nEsp); }], ["maior peixe", function(p){ return p.maior ? fmtNum(+p.maior.peso, 1) + " kg" : "--"; }]];
      var hb = Math.min(o.feed ? 620 : 860, L.fim - y - 40);
      D.l.forEach(function(p, i){ var x = 80 + i * (w + 40);
        entra(c, 1 + i * 0.4, function(){ vidro(o, x, y, w, hb, 36);
          tx(c, p.n, x + w / 2, y + 90, ajusta(c, p.n, w - 40, 50, 800), P.fg, 800, "center");
          rows.forEach(function(q, j){ var yy = y + 140 + j * ((hb - 200) / 3); tx(c, q[1](p), x + w / 2, yy + 70, 70, j ? P.fg : P.at, 900, "center"); rot(c, q[0], x + w / 2, yy + 108, P.f3, "center", 20); });
          if(p.maior){ fnt(c, 24, 700); tx(c, quebra(c, nomePeixe(p.maior), w - 40)[0], x + w / 2, y + hb - 30, 24, P.f2, 700, "center"); } });
      });
      rodape(o, { aviso: "Contado só com as pescarias registradas neste celular.", cta: "Duelo da dupla no app Pesca CF" });
    };
  })();

  /* 10. lua e marés do mês */
  function luaIco(c, x, y, r, age, P){
    var k = age / 29.530588853, lit = "#f3ecd2", esc2 = P && P.claro ? "#c9d3d6" : "#1f3a42", fr = Math.cos(k * TAU), cres = k < 0.5;
    c.save(); c.fillStyle = esc2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    /* hemisfério sul: na crescente a parte iluminada fica do lado esquerdo */
    c.fillStyle = lit; c.beginPath(); c.arc(x, y, r, cres ? Math.PI / 2 : -Math.PI / 2, cres ? Math.PI * 1.5 : Math.PI / 2); c.closePath(); c.fill();
    c.fillStyle = fr > 0 ? esc2 : lit; c.beginPath(); c.ellipse(x, y, Math.max(0.5, r * Math.abs(fr)), r, 0, 0, TAU); c.fill();
    c.strokeStyle = P && P.claro ? "rgba(12,29,36,.25)" : "rgba(255,255,255,.3)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore();
  }
  function luaMes(){ var d = new Date(); if(d.getDate() >= 25) d.setMonth(d.getMonth() + 1, 1); return { a: d.getFullYear(), m: d.getMonth() }; }
  M.lua = { nome: "Lua e marés do mês", ic: "moon", desc: "O calendário da lua do mês com os dias de maré grande.", feed: true, pode: function(){ return !!(CFPrev && CFPrev.moon); },
    prep: function(){
      var X = luaMes(), nd = new Date(X.a, X.m + 1, 0).getDate(), dias = [], fases = [];
      for(var i = 1; i <= nd; i++){ var mo = CFPrev.moon(new Date(X.a, X.m, i, 21)); var ag = mo.age, gr = Math.min(ag, 29.53 - ag) < 1.6 || Math.abs(ag - 14.77) < 1.6; dias.push({ d: i, age: ag, nome: mo.name, gr: gr }); }
      dias.forEach(function(x, i){ var pv = i ? dias[i - 1].age : CFPrev.moon(new Date(X.a, X.m, 0, 21)).age; [[0, "Lua nova"], [7.38, "Quarto crescente"], [14.77, "Lua cheia"], [22.15, "Quarto minguante"]].forEach(function(f){ var a = pv, b = x.age; if(b < a) b += 29.53; var t = f[0] < a ? f[0] + 29.53 : f[0]; if(t > a && t <= b) fases.push({ d: x.d, n: f[1] }); }); });
      return { X: X, dias: dias, fases: fases, w0: new Date(X.a, X.m, 1).getDay() };
    },
    est: function(){ return "info"; },
    titulo: function(D){ return "A lua de " + MESN[D.X.m + 1]; },
    frases: function(D){ return [M.lua.titulo(D), "Calendário da lua", "Marés grandes do mês"]; },
    vivo: function(D){ return cap(MESN[D.X.m + 1]) + " " + D.X.a; },
    texto: function(op, D){ return "A lua de " + MESN[D.X.m + 1] + " em Ubatuba: " + D.fases.map(function(f){ return f.n.toLowerCase() + " dia " + f.d; }).join(", ") + ". Perto da lua nova e da cheia a maré é grande e a água corre mais."; },
    tags: function(){ return ["#fasesdalua", "#tabuademare"]; },
    alt: function(D){ return "Calendário do mês com o desenho da lua em cada dia. " + D.fases.map(function(f){ return f.n + " no dia " + f.d; }).join(", ") + ". Os dias de maré grande estão marcados."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), cw = (W - 160) / 7, nl = Math.ceil((D.w0 + D.dias.length) / 7), ch = Math.min(cw * 1.08, (L.fim - y - 170) / nl), r = Math.min(cw, ch) * 0.3, DI = ["D", "S", "T", "Q", "Q", "S", "S"];
      entra(c, 0.8, function(){ DI.forEach(function(s, i){ tx(c, s, 80 + cw * i + cw / 2, y + 10, 24, P.f3, 800, "center"); }); });
      D.dias.forEach(function(x, i){ var p = D.w0 + i, cx = 80 + cw * (p % 7) + cw / 2, cy = y + 40 + Math.floor(p / 7) * ch + ch / 2 - 10;
        entra(c, 1 + Math.floor(p / 7) * 0.2, function(){ if(x.gr){ c.fillStyle = rgba(P.ar, 0.22); rr(c, cx - cw / 2 + 4, cy - ch / 2 + 4, cw - 8, ch - 8, 18); c.fill(); } luaIco(c, cx, cy - 8, r, x.age, P); tx(c, String(x.d), cx, cy + r + 22, 22, x.gr ? P.at : P.f2, 800, "center"); }); });
      var yl = y + 40 + nl * ch + 10;
      entra(c, 3, function(){ c.fillStyle = rgba(P.ar, 0.22); rr(c, 80, yl, 44, 36, 10); c.fill(); tx(c, "Maré grande: perto da lua nova e da cheia", 140, yl + 27, 26, P.f2, 700); });
      if(yl + 110 < L.fim) chipsUma(o, D.fases.map(function(f){ return f.n.replace("Quarto ", "Q. ") + " " + f.d; }), yl + 60, 3.5);
      rodape(o, { aviso: "Fase calculada para a noite de cada dia.", cta: "Tábua de marés no app Pesca CF" });
    } };

  /* 11. isca da semana */
  function iscaSemana(){
    var cont = {}, peixe = {};
    capturas().forEach(function(k){ if(Date.now() - (k.r.ts || 0) > 30 * 864e5 || !k.c.isca) return; var s = String(k.c.isca).trim().toLowerCase(); cont[s] = (cont[s] || 0) + (+k.c.qtd || 1); (peixe[s] = peixe[s] || {})[nomePeixe(k.c)] = 1; });
    var t = Object.keys(cont).sort(function(a, b){ return cont[b] - cont[a]; })[0];
    if(t) return { nome: t, fonte: "nossa", n: cont[t], px: Object.keys(peixe[t]).slice(0, 4) };
    var E; try{ E = sabEpoca(); }catch(e){ return null; } var best = null;
    (CFIscas.lista || []).forEach(function(i){ var w = i.nome.toLowerCase().split(/[ (]/)[0], px = E.agora.filter(function(p){ return p.isca && p.isca.toLowerCase().indexOf(w) >= 0; }); if(px.length && (!best || px.length > best.px.length)) best = { nome: i.nome.toLowerCase(), id: i.id, fonte: "epoca", px: px.map(function(p){ return p.nome; }).slice(0, 4) }; });
    return best;
  }
  M.isca = { nome: "Isca da semana", ic: "box", desc: "A isca que mais funcionou nas suas pescarias ou a da época, com os peixes.", feed: true,
    pode: function(){ try{ return !!iscaSemana(); }catch(e){ return false; } },
    prep: function(){ var X = iscaSemana(); if(!X) return Promise.reject("sem"); var id = X.id; if(!id) (CFIscas.lista || []).forEach(function(i){ if(!id && X.nome.indexOf(i.nome.toLowerCase().split(/[ (]/)[0]) >= 0) id = i.id; }); X.id = id;
      return img(id ? CFIscas.foto(id) : null).then(function(im){ X.im = im; var cr = id && CFIscas.credito ? CFIscas.credito(id) : null; X.cred = cr && cr.autor ? "Foto da isca: " + cr.autor + " (" + (cr.licenca || "") + "), Wikimedia Commons" : ""; return X; }); },
    est: function(){ return "bom"; },
    titulo: function(D){ return "Isca da semana: " + D.nome; },
    frases: function(D){ return [M.isca.titulo(D), "Tá pegando com essa", "Isca que funcionou"]; },
    vivo: function(D){ return D.fonte === "nossa" ? "Das nossas pescarias" : "Da época"; },
    texto: function(op, D){ return D.fonte === "nossa" ? "A isca que mais deu peixe pra gente no último mês: " + D.nome + " (" + D.n + " peixes: " + D.px.join(", ").toLowerCase() + ")." : "Isca da semana em Ubatuba: " + D.nome + ". Na época, ela pega " + D.px.join(", ").toLowerCase() + "."; },
    tags: function(){ return ["#iscadepesca"]; },
    alt: function(D){ return "Foto ou desenho da isca " + D.nome + " e a lista dos peixes: " + D.px.join(", ") + "."; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top), cy = y + (o.feed ? 200 : 290);
      entra(c, 1, function(){ c.fillStyle = rgba(P.ar, 0.16); c.beginPath(); c.arc(W / 2, cy, o.feed ? 180 : 250, 0, TAU); c.fill(); if(D.im){ var s = (o.feed ? 300 : 420) / Math.max(D.im.width, D.im.height); c.drawImage(D.im, W / 2 - D.im.width * s / 2, cy - D.im.height * s / 2, D.im.width * s, D.im.height * s); } else ico(c, "peixe", W / 2, cy, 200, P.at); });
      var yy = cy + (o.feed ? 220 : 300);
      if(D.fonte === "nossa") entra(c, 2, function(){ numero(c, String(D.n), D.n > 1 ? "peixes" : "peixe", W / 2 - 120, yy + 20, 90, P.at, "left", P.f2); });
      chipsUma(o, D.px, yy + (D.fonte === "nossa" ? 70 : 0), 2.5);
      rodape(o, { aviso: D.fonte === "nossa" ? "Contado nas pescarias registradas neste celular nos últimos 30 dias." : "Pela época dos peixes. Confira se a isca está em defeso.", cta: "Caixa de iscas no app Pesca CF", cred: D.cred });
    } };

  /* 12. receita caiçara */
  var RECEITAS = [
    { n: "Azul-marinho", px: "cavala, garoupa, robalo ou outro peixe de posta", i: ["Postas de peixe", "Banana-nanica bem verde", "Tomate e cebola", "Alho, limão e sal", "Cheiro-verde e coentro", "Farinha de mandioca para o pirão"], p: ["Tempere o peixe com limão, alho e sal.", "Refogue cebola e tomate, junte água e as bananas verdes descascadas. Cozinhe até amaciar: o caldo fica azulado.", "Ponha o peixe por cima e cozinhe uns 15 minutos. Faça o pirão com o caldo e a farinha."] },
    { n: "Peixe frito na farinha", px: "pescada, parati, sardinha ou espada", i: ["Peixe limpo, inteiro ou em filé", "Limão, alho e sal", "Farinha de mandioca fina", "Óleo para fritar"], p: ["Tempere com limão, alho e sal e deixe 15 minutos.", "Passe na farinha de mandioca, apertando bem.", "Frite em óleo bem quente até dourar e escorra no papel."] },
    { n: "Pirão de peixe", px: "cabeça e espinha do peixe do dia", i: ["Cabeça e espinha do peixe", "Cebola, tomate e alho", "Cheiro-verde", "Farinha de mandioca", "Sal"], p: ["Cozinhe cabeça e espinha com os temperos e coe o caldo.", "Com o caldo fervendo, jogue a farinha aos poucos mexendo sem parar.", "Cozinhe até soltar da panela e acerte o sal."] },
    { n: "Peixe na folha de bananeira", px: "peixe inteiro, como robalo ou pampo", i: ["Peixe inteiro limpo", "Folha de bananeira", "Limão, alho e sal", "Cebola, tomate e pimentão", "Azeite"], p: ["Tempere o peixe por dentro e por fora.", "Recheie com cebola, tomate e pimentão e embrulhe na folha.", "Asse na brasa ou no forno de 30 a 40 minutos, conforme o tamanho."] },
    { n: "Escabeche de sardinha", px: "sardinha", i: ["Sardinhas limpas", "Farinha de trigo", "Cebola em rodelas e pimentão", "Vinagre, louro e azeite", "Sal"], p: ["Passe as sardinhas na farinha e frite.", "Refogue cebola e pimentão no azeite, junte vinagre e louro.", "Cubra as sardinhas com o molho e deixe descansar algumas horas."] },
    { n: "Lula à dorê", px: "lula", i: ["Lula limpa em anéis", "Limão e sal", "Farinha de trigo", "Ovo batido", "Óleo para fritar"], p: ["Tempere os anéis com limão e sal.", "Passe na farinha, no ovo e de novo na farinha.", "Frite rápido em óleo quente: lula frita demais fica dura."] }
  ];
  M.receita = { nome: "Receita caiçara", ic: "book", desc: "Uma receita do litoral: ingredientes e modo de fazer, em 2 imagens.", feed: true, partesChip: true, pode: function(){ return true; },
    nCenas: function(){ return 2; },
    prep: function(op){ var i = op.rec !== undefined && RECEITAS[+op.rec] ? +op.rec : Math.floor(diaAno() / 7) % RECEITAS.length; return { i: i, x: RECEITAS[i], pts: RECEITAS[i].p }; },
    est: function(){ return "ouro"; },
    titulo: function(D){ return D.x.n; },
    extraTitulo: function(){ return "Modo de fazer"; },
    frases: function(D){ return [D.x.n, "Receita de pescador", "Do mar pra panela"]; },
    vivo: function(){ return "Receita caiçara"; },
    texto: function(op, D){ return "Receita caiçara: " + D.x.n.toLowerCase() + ", com " + D.x.px + ". Ingredientes: " + D.x.i.join(", ").toLowerCase() + ". " + D.x.p.join(" "); },
    tags: function(){ return ["#receitacaicara", "#comidacaicara", "#receitadepeixe"]; },
    alt: function(D){ return "Duas imagens com ilustração de panela. Ingredientes: " + D.x.i.join(", ") + ". Modo de fazer: " + D.x.p.join(" "); },
    opcoesHtml: function(op, D){ return grupo("Receita", RECEITAS.map(function(x, i){ return chip("data-stos", "rec:" + i, esc(x.n), D.i === i); }), "st-rola"); },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top); y = linha(o, "Com " + D.x.px, y - 10, 0.5);
      var cy = y + 190; entra(c, 0.9, function(){ panela(c, W / 2, cy, P); });
      listaChecks(o, D.x.i, cy + 110, 1.5, o.feed ? 30 : 36);
      rodape(o, { cta: "Arraste para o modo de fazer" });
    },
    cenaN: function(o, D){ var c = o.c, P = o.P, L = o.L, y = titulo(o, L.top); pontos(o, D.x.p, y + 10, L.fim, 1); rodape(o, { aviso: "Receita do jeito de casa. Cada família tem a sua.", cta: "Mais Ubatuba de pescador no app Pesca CF" }); } };
  function panela(c, x, y, P){
    c.save(); c.fillStyle = P.a; rr(c, x - 150, y - 40, 300, 110, 30); c.fill(); c.fillRect(x - 170, y - 50, 340, 24);
    c.fillRect(x - 220, y - 30, 70, 18); c.fillRect(x + 150, y - 30, 70, 18);
    c.strokeStyle = rgba(P.ar, 0.6); c.lineWidth = 6; c.lineCap = "round"; [-60, 0, 60].forEach(function(dx, i){ var ph = AN.t * 2 + i; c.beginPath(); c.moveTo(x + dx, y - 80); c.bezierCurveTo(x + dx + 20 * Math.sin(ph), y - 110, x + dx - 20, y - 130, x + dx + 10 * Math.cos(ph), y - 160); c.stroke(); });
    c.restore();
  }

  /* 13. contagem regressiva */
  function alvosConta(){
    var l = [], hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    try{ var pl = listPlanos()[0]; if(pl) l.push({ k: "plano", n: "Próxima pescaria", t: new Date(pl.data + "T" + (pl.hora || "06:00") + ":00").getTime(), sub: pl.titulo && pl.titulo !== "Pescaria" ? pl.titulo : "" }); }catch(e){}
    try{ var b = Feriados.proximo(); if(b) l.push({ k: "feriado", n: b.n.split(" e ")[0], t: hoje.getTime() + Feriados.emDias(b) * 864e5, sub: "Feriado com pesca" }); }catch(e){}
    var ta = new Date(hoje.getFullYear(), 4, 1); if(hoje.getMonth() > 6) ta = new Date(hoje.getFullYear() + 1, 4, 1); if(hoje.getMonth() < 4 || hoje.getMonth() > 6) l.push({ k: "tainha", n: "Temporada da tainha", t: ta.getTime(), sub: "Os cardumes chegam com a água fria" });
    var vr = new Date(hoje.getFullYear(), 11, 21), mm = hoje.getMonth(); if(mm >= 3 && hoje < vr) l.push({ k: "verao", n: "Verão", t: vr.getTime(), sub: "Água quente e dias longos" });
    return l.filter(function(x){ return x.t > Date.now() - 864e5; });
  }
  M.conta = { nome: "Contagem regressiva", ic: "clock", desc: "Faltam N dias: pescaria planejada, feriado, tainha ou verão.", feed: true, pode: function(){ return alvosConta().length > 0; },
    prep: function(op){ var l = alvosConta(), i = Math.min(+op.alvo || 0, l.length - 1), x = l[i], hoje = new Date(); hoje.setHours(0, 0, 0, 0); var d0 = new Date(x.t); d0.setHours(0, 0, 0, 0); var dias = Math.round((d0 - hoje) / 864e5), r = null; if(dias >= 0 && dias <= 6) try{ r = resumoDia(dias); }catch(e){} return { l: l, i: i, x: x, dias: dias, r: r }; },
    est: function(D){ return D.dias <= 3 ? "bom" : "info"; },
    titulo: function(D){ return D.dias <= 0 ? "É hoje!" : D.dias === 1 ? "Falta 1 dia" : "Faltam " + D.dias + " dias"; },
    frases: function(D){ return [M.conta.titulo(D), "Contando os dias", "Já tá chegando"]; },
    vivo: function(D){ return D.x.n; },
    texto: function(op, D){ return (D.dias <= 0 ? "É hoje: " : (D.dias === 1 ? "Falta 1 dia" : "Faltam " + D.dias + " dias") + " para: ") + D.x.n.toLowerCase() + (D.r && n(D.r.nota) ? ". A previsão dá nota " + Math.round(D.r.nota) + " para o dia." : "."); },
    tags: function(D){ return D.x.k === "tainha" ? ["#temporadadatainha"] : []; },
    alt: function(D){ return "Número grande " + Math.max(0, D.dias) + " com a palavra dias e o nome: " + D.x.n + "."; },
    opcoesHtml: function(op, D){ return D.l.length > 1 ? grupo("Contar até", D.l.map(function(x, i){ return chip("data-sto", "alvo:" + i, esc(x.n), D.i === i); })) : ""; },
    cont: function(o, D){
      var c = o.c, P = o.P, L = o.L, y = gancho(o, D.x.n, titulo(o, L.top), 0.8), cy = y + (o.feed ? 230 : 330), dd = Math.max(0, D.dias);
      entra(c, 0.8, function(){ var pu = pulso(); c.fillStyle = rgba(P.ar, 0.12 + 0.05 * pu); c.beginPath(); c.arc(W / 2, cy, (o.feed ? 240 : 320) + 10 * pu, 0, TAU); c.fill(); c.strokeStyle = P.a; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.arc(W / 2, cy, o.feed ? 240 : 320, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.04, 1 - Math.min(1, dd / 60)) * traco(1)); c.stroke(); });
      entra(c, 1.2, function(){ tx(c, String(Math.round(conta(dd, 1.2))), W / 2, cy + (dd > 99 ? 70 : 90), dd > 99 ? 220 : 280, P.fg, 900, "center"); tx(c, dd === 1 ? "DIA" : "DIAS", W / 2, cy + 170, 40, P.f2, 900, "center", null, 6); });
      var yy = cy + (o.feed ? 290 : 380);
      if(D.x.sub) entra(c, 2, function(){ tx(c, D.x.sub, W / 2, yy, 34, P.f2, 700, "center"); });
      if(D.r && n(D.r.nota)) entra(c, 2.6, function(){ tx(c, "Previsão para o dia: nota " + Math.round(D.r.nota), W / 2, yy + 60, 32, corNota(D.r.nota), 800, "center"); });
      rodape(o, { cta: "Planeje a pescaria no app Pesca CF" });
    } };
  /* ================= "Por dentro do Pesca CF": séries educativas de várias telas, para explicar como o app funciona ================= */
  var DEN_SER = ["", "Maré e pesca", "Como o app calcula", "Rios e água turva", "Conheça o app"];
  function denMareDia(){ try{ return CFPrev.mares().filter(function(m){ return m.t >= dia0(0) && m.t < dia0(1); }); }catch(e){ return []; } }
  function denFases(){
    var l = []; try{ l = CFPrev.mares().filter(function(m){ return m.t >= dia0(0) - 8 * 3600000 && m.t < dia0(1) + 8 * 3600000; }); }catch(e){}
    var out = []; for(var i = 0; i < l.length - 1; i++){ var a = l[i], b = l[i + 1]; if(b.t < dia0(0) || a.t > dia0(1)) continue; if(Math.max(a.t, dia0(0)) >= Math.min(b.t, dia0(1))) continue; out.push({ ini: a.t, fim: b.t, tipo: b.tipo === "alta" ? "enchente" : "vazante" }); }
    return out;
  }
  function denCoef(off){
    var a = dia0(off), b = a + 86400000, l = []; try{ l = CFPrev.mares().filter(function(m){ return m.t >= a && m.t < b && n(m.nivel); }); }catch(e){}
    if(l.length < 2) return null; var hi = Math.max.apply(null, l.map(function(m){ return m.nivel; })), lo = Math.min.apply(null, l.map(function(m){ return m.nivel; }));
    return Math.max(20, Math.min(120, Math.round(90 * (hi - lo) - 2)));
  }
  function denComparar(){
    try{ var e = CF.pescaMais && CF.pescaMais._X && CF.pescaMais._X.extra; if(!e || !e.time || !e.time.length) return null;
      var d = {}; e.time.forEach(function(t, k){ var h = +t.slice(11, 13), dd = t.slice(0, 10); if(h < 5 || h > 19) return; var a = d[dd] || (d[dd] = { e: 0, g: 0, n: 0, pe: 0, pg: 0, dv: 0 }); if(n(e.we[k]) && n(e.wg[k])){ a.e += e.we[k]; a.g += e.wg[k]; a.dv += Math.abs(e.we[k] - e.wg[k]); a.n++; } a.pe += e.pe[k] || 0; a.pg += e.pg[k] || 0; });
      var hj = new Date(), hs = hj.getFullYear() + "-" + String(hj.getMonth() + 1).padStart(2, "0") + "-" + String(hj.getDate()).padStart(2, "0"), dias = Object.keys(d).sort().filter(function(k){ return k >= hs; }).slice(0, 5).filter(function(k){ return d[k].n; }).map(function(k){ var a = d[k]; return { d: k, e: a.e / a.n, g: a.g / a.n, dv: a.dv / a.n, pe: a.pe, pg: a.pg }; });
      return dias.length ? dias : null;
    }catch(er){ return null; }
  }
  function denPressao(){
    var s = st(), w = s && s.weather && s.weather.hourly; if(!w || !w.pressure_msl) return null;
    var a = Date.now() - 3600000, l = []; w.time.forEach(function(t, i){ var ms = new Date(t).getTime(); if(ms >= a && ms <= a + 49 * 3600000 && n(w.pressure_msl[i])) l.push([ms, w.pressure_msl[i]]); });
    return l.length > 6 ? l : null;
  }
  var DEN = [
    { id: "maremexe", n: "A maré e o peixe", s: 1, ic: "mare", q: "A maré manda no horário do peixe",
      telas: [{ txt: "Duas vezes por dia o mar enche e esvazia. Quando a água corre, ela leva comida, e o peixe sai para comer.", viz: "fases" },
        { t: "Enchente e vazante", txt: "Na enchente a água sobe e traz comida para a beira. Na vazante ela desce e tira o peixe dos cantos rasos. É quando mais se pega.", viz: "mareHoje" },
        { t: "O estofo", txt: "Na virada da maré a água quase para por alguns minutos. É o estofo: o peixe costuma dar uma pausa.", viz: "estofo" },
        { t: "No app", txt: "O gráfico mostra a hora de cada cheia e seca, e se a maré está enchendo ou vazando agora.", viz: "mareHoje" }],
      hoje: function(){ var f = denFases().filter(function(x){ return x.tipo === "enchente"; })[0]; return f ? "Hoje: maré enchendo das " + hh(Math.max(f.ini, dia0(0))) + " às " + hh(f.fim) + "." : null; } },
    { id: "luas", n: "Maré de lua", s: 1, ic: "lua", q: "Lua cheia e lua nova trazem as maiores marés",
      telas: [{ txt: "Quando o Sol e a Lua ficam alinhados, os dois puxam a água juntos.", viz: "luas" },
        { t: "Maré de lua (sizígia)", txt: "Lua nova e lua cheia: a água sobe mais, desce mais e corre mais forte.", viz: "amplitude", forte: 1 },
        { t: "Maré morta", txt: "Quarto crescente e minguante: Sol e Lua puxam para lados diferentes. A maré fica pequena e o mar mais parado.", viz: "amplitude" },
        { t: "A lua de hoje", txt: "O app mostra a fase da lua e quanto ela está iluminada, junto com a maré do dia.", viz: "luaHoje" }],
      hoje: function(X){ var cd = X.cd || {}; return cd.lua ? "Hoje: " + cd.lua + (n(cd.luaIlum) ? ", " + cd.luaIlum + "% iluminada" : "") + "." : null; } },
    { id: "coef", n: "Coeficiente de maré", s: 1, ic: "mare", q: "Um número diz a força da maré do dia",
      telas: [{ txt: "O coeficiente vai de uns 20, maré bem fraca, a uns 120, maré muito forte.", viz: "coefEscala" },
        { t: "Como o app calcula", txt: "Pela diferença entre a cheia e a seca do dia: coeficiente ≈ 90 × variação − 2. Conferido com marés de Ubatuba: diferença média de uns 3 pontos.", viz: "coefConta" },
        { t: "A semana", txt: "Cada barra é um dia. A maré forte costuma vir perto da lua nova e da lua cheia.", viz: "coef7" }],
      hoje: function(){ var c = denCoef(0); return c ? "Hoje: coeficiente " + c + "." : null; } },
    { id: "lugares", n: "Cada pesqueiro, uma maré", s: 1, ic: "pin", q: "O melhor horário muda com o lugar",
      telas: [{ txt: "A mesma maré pode ser boa num pesqueiro e fraca no outro. É o que contam os pescadores mais antigos.", viz: "lugares" },
        { t: "Costão e praia", txt: "No costão e na praia, a enchente costuma ser a melhor hora: a água cobre as pedras e o banco de areia e traz comida para perto.", viz: "lugares", sel: [0, 1] },
        { t: "Rio e píer", txt: "Na boca do rio, a vazante leva para o mar o que vem do mangue, e o robalo costuma esperar ali. No píer, a água correndo nas pilastras junta isca.", viz: "lugares", sel: [2, 3] },
        { t: "A maré de hoje", txt: "Veja no app quando a maré enche e quando vaza, e escolha o pesqueiro pela hora.", viz: "mareHoje" }],
      hoje: function(){ var f = denFases(); return f.length ? "Hoje: " + f.slice(0, 3).map(function(x){ return x.tipo + " até " + hh(x.fim); }).join(", ") + "." : null; } },
    { id: "fontes", n: "De onde vêm os dados", s: 2, ic: "pin", q: "De onde vêm os números do app",
      telas: [{ txt: "Cada número do Pesca CF vem de um centro de pesquisa do tempo e do mar, e é ajustado para Ubatuba.", viz: "fontes" },
        { t: "Tempo, vento e chuva", txt: "De dois institutos usados no mundo todo: o centro europeu (ECMWF) e o serviço americano (GFS, da NOAA).", viz: "doisModelos" },
        { t: "Ondas e água", txt: "As ondas vêm do modelo de ondas do centro europeu. A cor do mar vem de imagens de satélite da NASA, que mostram onde a água está mais verde.", viz: "fontes", sel: [2, 3] },
        { t: "A maré", txt: "Vem de um modelo do oceano, ajustado no app para ficar na escala da tábua da Marinha em Ubatuba.", viz: "calibra" },
        { t: "Como chega no celular", txt: "Os dados chegam pelo Open-Meteo, um serviço aberto de previsão. O app junta tudo e faz as contas no seu celular.", viz: "fontes", sel: [4] }],
      hoje: null },
    { id: "compara", n: "Europeu × americano", s: 2, ic: "vento", q: "O app compara duas previsões antes de te mostrar",
      telas: [{ txt: "Cada instituto faz a sua conta do tempo. Quando os dois dizem a mesma coisa, dá para confiar mais.", viz: "doisModelos" },
        { t: "O vento nos próximos dias", txt: "As duas linhas são o vento previsto por cada modelo. Quanto mais juntas, mais confiável.", viz: "compara" },
        { t: "Quando discordam", txt: "Se o vento ou a chuva dos dois ficam bem diferentes num dia, o app avisa: previsão incerta. Aí vale conferir de novo na véspera.", viz: "incerto" }],
      hoje: function(){ var d = denComparar(); if(!d) return null; var r = d.filter(function(x){ return x.dv > 5 || Math.abs(x.pe - x.pg) > 4; }); return r.length ? "Agora: os dois discordam no dia " + r[0].d.slice(8, 10) + "/" + r[0].d.slice(5, 7) + "." : "Agora: os dois modelos concordam nos próximos dias."; } },
    { id: "calibra", n: "Maré ajustada à Marinha", s: 2, ic: "mare", q: "A maré do app foi ajustada para Ubatuba",
      telas: [{ txt: "O modelo do oceano calcula a maré do mundo todo, mas cada lugar da costa tem o seu jeito.", viz: "calibra" },
        { t: "O ajuste", txt: "Em Ubatuba o modelo chega uns 40 minutos adiantado e com outra régua. O app atrasa o horário e corrige a altura (1,02 × modelo + 0,67 m), na escala da tábua da Marinha.", viz: "calibra", fim: 1 },
        { t: "Conferido", txt: "Comparado com 19 horários reais de maré em Ubatuba: erro médio de 5 cm. Em 18 dos 19, acertou se a maré subia ou descia.", viz: "acerto" },
        { t: "Para navegar", txt: "O app é para planejar a pescaria. Para navegar, use sempre a tábua oficial da Marinha.", viz: "icone", ic: "alerta" }],
      hoje: function(){ var l = denMareDia(); return l.length ? "Hoje: cheia " + l.filter(function(m){ return m.tipo === "alta"; }).map(function(m){ return hh(m.t); }).join(" e ") + "; seca " + l.filter(function(m){ return m.tipo !== "alta"; }).map(function(m){ return hh(m.t); }).join(" e ") + "." : null; } },
    { id: "nota", n: "A nota da pesca", s: 2, ic: "peixe", q: "A nota de 0 a 100 junta 4 coisas",
      telas: [{ txt: "Lua e sol (35%), ondas (25%), vento (20%) e chance de chuva (20%), hora a hora.", viz: "nota" },
        { t: "Lua e sol", txt: "É a atividade solunar: as horas em que, pela posição da Lua e do Sol, o peixe costuma comer mais.", viz: "luas" },
        { t: "Mar, vento e chuva", txt: "Mar calmo, vento fraco e pouca chance de chuva somam pontos. Mar grosso e vento forte tiram.", viz: "pesos" },
        { t: "As cores", txt: "75 ou mais é ótima, 55 boa, 35 regular e abaixo disso fraca.", viz: "notaEscala" }],
      hoje: function(){ var r = resumoDia(0); return n(r.nota) ? "Hoje: a melhor nota é " + Math.round(r.nota) + ", às " + hh(r.notaH) + "." : null; } },
    { id: "pressao", n: "Pressão do ar", s: 2, ic: "temp", q: "A pressão do ar avisa quando o tempo vai virar",
      telas: [{ txt: "O app acompanha a pressão do ar hora a hora, pelos próximos dois dias.", viz: "pressao" },
        { t: "Pressão caindo", txt: "Quando cai rápido, frente fria ou chuva costuma estar chegando. Muito pescador diz que o peixe come antes da frente.", viz: "pressaoSeta", desce: 1 },
        { t: "Pressão subindo", txt: "Depois que a frente passa e a pressão sobe, o tempo firma e o mar acalma em alguns dias.", viz: "pressaoSeta" },
        { t: "No app", txt: "O app mostra a pressão de cada hora e avisa quando ela cai rápido, o sinal de que uma frente fria pode estar chegando.", viz: "pressao" }],
      hoje: function(X){ var v = X.cd || {}; return n(v.pressao) ? "Agora: " + Math.round(v.pressao) + " hPa." : null; } },
    { id: "costa", n: "Mar aberto × costa", s: 2, ic: "onda", q: "A onda da previsão é a do mar aberto",
      telas: [{ txt: "O modelo de ondas mede longe da praia, onde nada atrapalha o mar.", viz: "costa" },
        { t: "Perto da praia", txt: "Ilhas, costões e enseadas quebram a onda antes de chegar. Na beira ela costuma ser menor que o número da previsão.", viz: "costa", perto: 1 },
        { t: "Nos Ajustes", txt: "Em Ajustes, Na pescaria, dá para trocar para Perto da costa: um modelo mais fino, com o ponto de mar mais perto da praia.", viz: "icone", ic: "onda" }],
      hoje: function(X){ var v = X.cd || {}; return n(v.onda) ? "Agora: ondas de " + String(Math.round(v.onda * 10) / 10).replace(".", ",") + " m no mar aberto." : null; } },
    { id: "barro", n: "Por que a água fica marrom", s: 3, ic: "chuva", q: "A água marrom começa lá na serra",
      telas: [{ txt: "A chuva que suja a praia cai na Serra do Mar, não na praia.", viz: "serra" },
        { t: "O caminho do barro", txt: "O barro desce pelos rios e chega ao mar pela boca do rio. Por isso pode fazer sol na praia e a água estar marrom.", viz: "serra", rio: 1 },
        { t: "A chuva de ontem", txt: "O app soma a chuva dos últimos 7 dias, mas cada hora vale menos com o tempo.", viz: "decai" },
        { t: "Hoje", txt: "O mapa mostra onde o barro está chegando agora, pela chuva na serra acima de cada praia.", viz: "mapa" }],
      hoje: function(X){ if(!hojeX(X)) return null; var p = pior(X.l, "c48"); return p && p.c48 >= 1 ? "Hoje: " + Math.round(p.c48) + " mm na serra em 48 h acima de " + nomeP(p.i) + "." : "Hoje: quase nada de chuva na serra nas últimas 48 h."; } },
    { id: "rios", n: "Os rios de cada praia", s: 3, ic: "pin", q: "Cada praia de Ubatuba tem o seu rio",
      telas: [{ txt: "O app acompanha " + PRAIAS_AGUA.length + " praias, e cada uma recebe a água de um rio diferente.", viz: "mapa" },
        { t: "Norte", txt: "As praias do Norte e os rios que chegam nelas.", viz: "rios", reg: "Norte" },
        { t: "Centro", txt: "As praias do Centro e os rios que chegam nelas.", viz: "rios", reg: "Centro" },
        { t: "Sul", txt: "As praias do Sul e os rios que chegam nelas.", viz: "rios", reg: "Sul" }],
      hoje: function(X){ if(!hojeX(X)) return null; var r = X.l.filter(function(a){ return a.R >= 25; }).map(function(a){ return PRAIAS_AGUA[a.i].rio; }); return r.length ? "Hoje descem barro: " + r.slice(0, 3).join(", ") + (r.length > 3 ? " e mais " + (r.length - 3) : "") + "." : "Hoje nenhum rio está levando muito barro."; } },
    { id: "conta", n: "A conta da água turva", s: 3, ic: "gota", q: "Como o app estima a água de cada praia",
      telas: [{ txt: "Cada praia ganha uma nota de 0 a 100, feita com a chuva, as ondas, a maré e os barcos.", viz: "escala" },
        { t: "A chuva", txt: "A chuva na serra conta inteira. A que cai na própria praia conta 40%. Os primeiros 30 mm são os que mais sujam.", viz: "satura" },
        { t: "O tempo", txt: "Chuva de agora vale 100%. De um dia e meio atrás, 37%. De 3 dias atrás, só 14%.", viz: "decai" },
        { t: "Onda e maré", txt: "Onda forte levanta a areia do fundo. Chuva e onda juntas não se somam inteiras, e a maré muda a cor perto do rio.", viz: "junta" },
        { t: "Hoje", txt: "O resultado aparece no mapa das praias do app.", viz: "mapa" }],
      hoje: function(X){ if(!hojeX(X)) return null; var o = X.l.slice().sort(function(a, b){ return a.risco - b.risco; }); return "Hoje: mais limpa " + nomeP(o[0].i) + ", mais turva " + nomeP(o[o.length - 1].i) + "."; } },
    { id: "cetesb", n: "Turva não é imprópria", s: 3, ic: "alerta", q: "Água turva e água imprópria são coisas diferentes",
      telas: [{ txt: "Uma é o que você vê. A outra só o laboratório mostra.", viz: "cetesb" },
        { t: "Água turva", txt: "É barro e areia na água. É isso que o app estima, pela chuva, ondas e maré.", viz: "cetesb", lado: 0 },
        { t: "Água imprópria", txt: "É esgoto: bactérias que não aparecem a olho nu. Quem mede em Ubatuba é a CETESB, toda semana.", viz: "cetesb", lado: 1 },
        { t: "Antes de nadar", txt: "Água limpa pode estar imprópria, e água turva pode estar própria. Para nadar, consulte a CETESB.", viz: "icone", ic: "alerta" }],
      hoje: null },
    { id: "diaapp", n: "Um dia de pesca com o app", s: 4, ic: "cal", q: "Como usar o Pesca CF numa pescaria",
      telas: [{ txt: "Da véspera até a volta, o app ajuda em cada parte da pescaria.", viz: "dia" },
        { t: "Na véspera", txt: "Olhe a semana e o melhor horário. Se os modelos discordam, confira de novo de manhã.", viz: "dia", passo: 0 },
        { t: "Antes de sair", txt: "Confira a maré, o vento e a água das praias. No mar sem sinal, a última previsão continua salva no celular.", viz: "dia", passo: 1 },
        { t: "Na volta", txt: "Salve a pescaria com a foto. O app guarda as condições do dia e, com o tempo, mostra o que funciona para vocês.", viz: "dia", passo: 2 }],
      hoje: function(){ var r = resumoDia(0); return r.jan ? "Hoje: melhor janela das " + hh(r.jan.ini) + (hhJ(r.jan.fim) === "meia-noite" ? " até a meia-noite." : " às " + hh(r.jan.fim) + ".") : null; } },
    { id: "ubatuba", n: "Feito em Ubatuba", s: 4, ic: "pin", q: "Um app de pesca feito em Ubatuba, para Ubatuba",
      telas: [{ txt: "Nasceu da paixão do Casal Firmino pelo mar, pelas marés e pelas pescarias juntos.", viz: "selos" },
        { t: "Grátis e sem cadastro", txt: "Não pede login, e-mail nem cartão. É só instalar e usar.", viz: "selos", sel: 0 },
        { t: "Funciona sem internet", txt: "No mar sem sinal, a última previsão, o mapa já visto e o diário continuam funcionando.", viz: "selos", sel: 1 },
        { t: "Seu ponto é seu", txt: "As pescarias e os pontos ficam só no seu celular. O app não manda para ninguém.", viz: "selos", sel: 2 }],
      hoje: null },
    { id: "antes", n: "Antes × depois", s: 4, ic: "relogio", q: "Tudo o que o pescador olha, numa tela só",
      telas: [{ txt: "Maré, vento, ondas, chuva, pressão, água das praias e a melhor hora para pescar.", viz: "antes" },
        { t: "Antes", txt: "Tábua de maré num lugar, vento num site, chuva em outro, e a água da praia ninguém sabia.", viz: "antes", lado: 0 },
        { t: "Com o Pesca CF", txt: "Tudo junto, ajustado para Ubatuba, com uma nota que resume o dia.", viz: "antes", lado: 1 }],
      hoje: null },
    { id: "pergunta", n: "Qual a melhor hora hoje?", s: 4, ic: "relogio", q: "Qual a melhor hora para pescar hoje?",
      telas: [{ txt: "Perguntamos para o app. A resposta sai das contas que ele faz com os dados do dia.", viz: "notaHoje" },
        { t: "A resposta", txt: "A faixa amarela é a melhor janela do dia, com a maré por cima.", viz: "mareHoje", jan: 1 },
        { t: "Por quê", txt: "A nota junta lua e sol, ondas, vento e chuva de cada hora. A maré mostra se a água está correndo.", viz: "nota" }],
      hoje: function(){ var r = resumoDia(0); return r.jan ? "Hoje: das " + hh(r.jan.ini) + (hhJ(r.jan.fim) === "meia-noite" ? " até a meia-noite" : " às " + hh(r.jan.fim)) + ", nota " + Math.round(r.jan.nota) + "." : n(r.nota) ? "Hoje: nota " + Math.round(r.nota) + " às " + hh(r.notaH) + "." : null; } }
  ];
  function hhJ(ms){ var d = new Date(ms); return d.getHours() === 0 && d.getMinutes() === 0 ? "meia-noite" : hh(ms); }
  var DENI = {}; DEN.forEach(function(x, i){ DENI[x.id] = i; });
  function denDia(){ var d = Math.floor(Date.now() / 86400000); return DEN[d % DEN.length].id; }
  function denCx(o, x, y, w, h, r, sel){ var c = o.c, P = o.P; c.fillStyle = sel ? rgba(P.ar, 0.22) : (P.claro ? "rgba(12,29,36,.06)" : "rgba(255,255,255,.08)"); rr(c, x, y, w, h, r || 26); c.fill(); if(sel){ c.strokeStyle = P.a; c.lineWidth = 4; rr(c, x, y, w, h, r || 26); c.stroke(); } }
  function denCurva(o, x, y, w, h, f, cor, lw, k, tr){ var c = o.c; c.strokeStyle = cor; c.lineWidth = lw || 7; c.lineCap = "round"; if(tr) c.setLineDash(tr); c.beginPath(); for(var i = 0; i <= 120 * (k === undefined ? 1 : k); i++){ var px = x + i / 120 * w, py = y + h / 2 - f(i / 120) * (h / 2 - 20); if(i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); c.setLineDash([]); }
  function denViz(o, D, tl, x, y, w, h){
    var c = o.c, P = o.P, X = D.X || {}, v = tl.viz, k = ease((AN.t - 1.2) / 1.6), i;
    var claro = P.claro, fundo = claro ? "rgba(12,29,36,.06)" : "rgba(255,255,255,.08)";
    if(["decai", "satura", "onda", "junta", "escala", "nota"].indexOf(v) >= 0 || (v === "mapa" && hojeX(X))){ var X2 = X; if(v === "junta" && hojeX(X) && (function(e){ return !e || Math.max(e.R || 0, e.O || 0) < 25; })(pior(X.l))) X2 = { cd: X.cd, l: [] }; sabViz(o, { x: { viz: v, ic: D.x.ic }, X: X2 }, x, y, w, h); return; }
    if(v === "mareHoje"){
      var a0 = dia0(0), pts = [], mn = 1e9, mx = -1e9;
      for(i = 0; i <= 96; i++){ var lv = null; try{ lv = CFPrev.nivel(a0 + i * 900000); }catch(e){} if(n(lv)){ pts.push([i / 96, lv]); mn = Math.min(mn, lv); mx = Math.max(mx, lv); } }
      if(pts.length < 20){ sabViz(o, { x: { viz: "mare" }, X: X }, x, y, w, h); return; }
      var Y = function(lv){ return y + 80 + (1 - (lv - mn) / Math.max(0.1, mx - mn)) * (h - 190); };
      var jn = tl.jan ? resumoDia(0).jan : null; if(jn){ var j1 = x + Math.max(0, (jn.ini - a0) / 86400000) * w, j2 = x + Math.min(1, (jn.fim - a0) / 86400000) * w; c.fillStyle = "rgba(242,196,90,.22)"; c.fillRect(j1, y + 40, j2 - j1, h - 100); tx(c, "melhor janela", (j1 + j2) / 2, y + h - 74, 24, "#f2c45a", 900, "center"); }
      denFases().forEach(function(f){ var x1 = x + Math.max(0, (f.ini - a0) / 86400000) * w, x2 = x + Math.min(1, (f.fim - a0) / 86400000) * w; c.fillStyle = f.tipo === "enchente" ? rgba(P.ar, 0.16) : (claro ? "rgba(12,29,36,.04)" : "rgba(255,255,255,.05)"); c.fillRect(x1, y, x2 - x1, h - 60); if(x2 - x1 > 150) tx(c, f.tipo, (x1 + x2) / 2, y + 26, 22, P.f2, 800, "center"); });
      c.strokeStyle = P.a; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); pts.forEach(function(p, j){ if(p[0] > k) return; var px = x + p[0] * w, py = Y(p[1]); if(j) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
      if(k >= 1){ denMareDia().forEach(function(m){ var px = x + (m.t - a0) / 86400000 * w, py = Y(m.nivel); c.fillStyle = "#fff"; c.beginPath(); c.arc(px, py, 10, 0, TAU); c.fill(); tx(c, hh(m.t), Math.max(x + 40, Math.min(x + w - 40, px)), m.tipo === "alta" ? py - 22 : py + 46, 26, P.fg, 900, "center"); });
        var ag = (Date.now() - a0) / 86400000; if(ag >= 0 && ag <= 1){ var pa = x + ag * w; c.strokeStyle = P.fg; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(pa, y); c.lineTo(pa, y + h - 60); c.stroke(); c.setLineDash([]); tx(c, "agora", pa, y + h - 34, 22, P.fg, 900, "center"); } }
      [["0h", 0], ["6h", 0.25], ["12h", 0.5], ["18h", 0.75], ["24h", 1]].forEach(function(q){ tx(c, q[0], x + q[1] * w, y + h - 4, 20, P.f3, 700, q[1] === 0 ? "left" : q[1] === 1 ? "right" : "center"); });
      return;
    }
    if(v === "fases" || v === "estofo"){
      var f1 = function(t){ return Math.sin(t * TAU * 1.0 - Math.PI / 2); };
      denCurva(o, x, y, w, h - 120, f1, P.a, 8, k);
      if(k >= 1){
        var zon = v === "estofo" ? [[0.5, "estofo", P.fg]] : [[0.25, "enchente", P.a], [0.5, "estofo", P.f2], [0.75, "vazante", P.a]];
        zon.forEach(function(q){ var px = x + q[0] * w, py = y + (h - 120) / 2 - f1(q[0]) * ((h - 120) / 2 - 20); c.fillStyle = q[2]; c.beginPath(); c.arc(px, py, 12, 0, TAU); c.fill(); tx(c, q[1], px, q[1] === "estofo" ? py - 26 : py + 50, 28, P.fg, 900, "center"); });
        var at = [["comendo", 0.85], ["pausa", 0.25], ["comendo", 0.8]]; if(v === "estofo") at = [["corre", 0.8], ["parada", 0.2], ["corre", 0.8]];
        at.forEach(function(q, j){ var bx = x + j * w / 3 + 20, bw = w / 3 - 40, by = y + h - 90; c.fillStyle = fundo; rr(c, bx, by, bw, 26, 13); c.fill(); c.fillStyle = j === 1 ? P.f3 : P.a; rr(c, bx, by, bw * q[1], 26, 13); c.fill(); tx(c, q[0], bx + bw / 2, by + 66, 24, P.f2, 800, "center"); });
      }
      return;
    }
    if(v === "luas" || v === "luaHoje"){
      var fs = [["nova", 0, 1], ["crescente", 0.5, 0], ["cheia", 1, 1], ["minguante", 0.5, 0]], cd = X.cd || {}, hoje = String(cd.lua || "").toLowerCase();
      var lw2 = w / 4, rr2 = Math.min(lw2 / 2 - 20, h / 4);
      fs.forEach(function(q, j){ var cx = x + lw2 * (j + 0.5), cy = y + rr2 + 20, ehH = v === "luaHoje" && hoje.indexOf(q[0]) >= 0;
        entra(c, 1.2 + j * 0.25, function(){ c.fillStyle = claro ? "#c9d3d6" : "#26404a"; c.beginPath(); c.arc(cx, cy, rr2, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(cx, cy, rr2, 0, TAU); c.clip(); c.fillStyle = "#f4ecd0";
          if(q[1] === 1) c.fillRect(cx - rr2, cy - rr2, rr2 * 2, rr2 * 2); else if(q[1] === 0.5){ if(j === 1) c.fillRect(cx - rr2, cy - rr2, rr2, rr2 * 2); else c.fillRect(cx, cy - rr2, rr2, rr2 * 2); } c.restore();
          if(ehH){ c.strokeStyle = P.a; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, rr2 + 10, 0, TAU); c.stroke(); }
          tx(c, q[0], cx, cy + rr2 + 44, 26, P.fg, 800, "center");
          var bh = q[2] ? h * 0.32 : h * 0.14, by = y + h - 30; c.fillStyle = q[2] ? P.a : rgba(P.ar, 0.4); rr(c, cx - 26, by - bh * k, 52, bh * k, 14); c.fill(); });
      });
      tx(c, "tamanho da maré", x + w / 2, y + h + 4, 22, P.f3, 700, "center");
      return;
    }
    if(v === "amplitude"){
      var ff = function(t){ return Math.cos(t * TAU * 2); }, g = function(t){ return 0.4 * Math.cos(t * TAU * 2); }, fo = !!tl.forte;
      denCurva(o, x, y, w, h - 60, fo ? g : ff, P.f3, 4, 1, [10, 10]); denCurva(o, x, y, w, h - 60, fo ? ff : g, P.a, 9, k);
      tx(c, fo ? "lua nova e cheia" : "quarto crescente e minguante", x + w / 2, y + h - 10, 26, P.fg, 800, "center");
      return;
    }
    if(v === "coefEscala" || v === "coefConta"){
      var cf = denCoef(0), gy = y + h / 2 - 40, gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, "#3a6f86"); gr.addColorStop(0.5, P.a); gr.addColorStop(1, "#f2c45a");
      c.save(); rr(c, x, gy, w * k, 56, 28); c.clip(); c.fillStyle = gr; c.fillRect(x, gy, w, 56); c.restore();
      [[20, "20"], [70, "70"], [120, "120"]].forEach(function(q){ tx(c, q[1], x + (q[0] - 20) / 100 * w, gy + 96, 26, P.f2, 800, q[0] === 20 ? "left" : q[0] === 120 ? "right" : "center"); });
      [["fraca", 0.12], ["média", 0.5], ["forte", 0.88]].forEach(function(q){ tx(c, q[0], x + q[1] * w, gy - 20, 28, P.fg, 800, "center"); });
      if(cf && k >= 1){ var px = x + (cf - 20) / 100 * w; c.fillStyle = "#fff"; c.beginPath(); c.moveTo(px, gy + 56); c.lineTo(px - 12, gy + 78); c.lineTo(px + 12, gy + 78); c.closePath(); c.fill(); tx(c, "hoje " + cf, px, gy + 140, 30, P.fg, 900, "center"); }
      if(v === "coefConta" && h > 360) entra(c, 1.8, function(){ var yb = y + h - 80; c.fillStyle = P.pilF; rr(c, x, yb, w, 80, 40); c.fill(); tx(c, "90 × variação − 2", x + w / 2, yb + 54, 38, P.pilT, 900, "center"); });
      return;
    }
    if(v === "coef7"){
      var cs = [], ds = []; for(i = 0; i < 7; i++){ var cv0 = denCoef(i); if(cv0){ cs.push(cv0); ds.push(i); } } if(!cs.length){ cs = [null]; ds = [0]; } var bw = w / Math.max(3, cs.length);
      cs.forEach(function(cv, j){ var bx = x + j * bw + 10, val = cv || 0, bh = (h - 110) * Math.min(1, val / 120) * k, d = new Date(dia0(ds[j])); c.fillStyle = fundo; rr(c, bx, y, bw - 20, h - 110, 16); c.fill(); c.fillStyle = val >= 70 ? P.a : rgba(P.ar, 0.5); if(bh > 0) { rr(c, bx, y + h - 110 - bh, bw - 20, bh, 16); c.fill(); }
        tx(c, cv ? String(cv) : "–", bx + (bw - 20) / 2, y + h - 70, 28, P.fg, 900, "center"); tx(c, ds[j] ? ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][d.getDay()] : "hoje", bx + (bw - 20) / 2, y + h - 30, 22, P.f2, 800, "center"); });
      return;
    }
    if(v === "lugares"){
      var LG = [["Costão", "enchente", "onda"], ["Praia", "enchente", "mare"], ["Boca do rio", "vazante", "gota"], ["Píer", "água correndo", "pin"]], cw = (w - 24) / 2, ch = (h - 24) / 2;
      LG.forEach(function(q, j){ var bx = x + (j % 2) * (cw + 24), by = y + Math.floor(j / 2) * (ch + 24), s = tl.sel ? tl.sel.indexOf(j) >= 0 : true;
        entra(c, 1.1 + j * 0.2, function(){ c.globalAlpha = s ? 1 : 0.35; denCx(o, bx, by, cw, ch, 30, !!tl.sel && s); ico(c, q[2], bx + cw / 2, by + ch * 0.34, Math.min(cw, ch) * 0.26, P.a); tx(c, q[0], bx + cw / 2, by + ch * 0.66, 34, P.fg, 900, "center"); tx(c, q[1], bx + cw / 2, by + ch * 0.66 + 44, 26, P.f2, 800, "center"); c.globalAlpha = 1; }); });
      return;
    }
    if(v === "fontes"){
      var FT = [["Europeu", "ECMWF · tempo, vento, chuva", "temp"], ["Americano", "GFS, da NOAA · tempo, vento, chuva", "chuva"], ["Ondas", "modelo de ondas do centro europeu", "onda"], ["Satélite", "NASA · cor da água do mar", "gota"], ["Open-Meteo", "serviço aberto que entrega os dados", "relogio"]], rh = (h - 4 * 16) / 5;
      FT.forEach(function(q, j){ var by = y + j * (rh + 16), s = tl.sel ? tl.sel.indexOf(j) >= 0 : true;
        entra(c, 1.0 + j * 0.18, function(){ c.globalAlpha = s ? 1 : 0.35; denCx(o, x, by, w, rh, 26, !!tl.sel && s); ico(c, q[2], x + rh / 2 + 10, by + rh / 2, rh * 0.5, P.a); tx(c, q[0], x + rh + 30, by + rh / 2 - 4, 34, P.fg, 900); tx(c, q[1], x + rh + 30, by + rh / 2 + 36, ajusta(c, q[1], w - rh - 60, 25, 700), P.f2, 700); c.globalAlpha = 1; }); });
      return;
    }
    if(v === "doisModelos"){
      var half = (w - 30) / 2;
      [["Europeu", "ECMWF", "#5fb3d9"], ["Americano", "GFS · NOAA", "#f2c45a"]].forEach(function(q, j){ var bx = x + j * (half + 30);
        entra(c, 1.1 + j * 0.3, function(){ denCx(o, bx, y, half, h - 90, 34); c.fillStyle = q[2]; c.beginPath(); c.arc(bx + half / 2, y + (h - 90) * 0.38, Math.min(half, h) * 0.2, 0, TAU); c.fill(); ico(c, j ? "chuva" : "temp", bx + half / 2, y + (h - 90) * 0.38, Math.min(half, h) * 0.2, "#06161c"); tx(c, q[0], bx + half / 2, y + (h - 90) * 0.72, 38, P.fg, 900, "center"); tx(c, q[1], bx + half / 2, y + (h - 90) * 0.72 + 44, 26, P.f2, 800, "center"); }); });
      entra(c, 2, function(){ c.fillStyle = P.pilF; rr(c, x + w / 2 - 210, y + h - 66, 420, 66, 33); c.fill(); tx(c, "o app compara os dois", x + w / 2, y + h - 22, 28, P.pilT, 900, "center"); });
      return;
    }
    if(v === "compara" || v === "incerto"){
      var dd = denComparar(), ex = !dd;
      if(ex) dd = [{ d: "", e: 12, g: 13 }, { d: "", e: 15, g: 14 }, { d: "", e: 18, g: 26 }, { d: "", e: 10, g: 11 }, { d: "", e: 9, g: 9 }];
      var mxv = Math.max.apply(null, dd.map(function(q){ return Math.max(q.e, q.g); })) * 1.2 + 2, nn = dd.length, Yv = function(val){ return y + 20 + (1 - val / mxv) * (h - 150); }, Xd = function(j){ return x + 40 + j / Math.max(1, nn - 1) * (w - 80); };
      dd.forEach(function(q, j){ if(v === "incerto" && Math.abs(q.e - q.g) > 5){ c.fillStyle = "rgba(242,196,90,.18)"; rr(c, Xd(j) - 50, y, 100, h - 120, 20); c.fill(); } });
      [["e", "#5fb3d9"], ["g", "#f2c45a"]].forEach(function(s){ c.strokeStyle = s[1]; c.lineWidth = 8; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); dd.forEach(function(q, j){ if(j / Math.max(1, nn - 1) > k + 0.001) return; var px = Xd(j), py = Yv(q[s[0]]); if(j) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke(); });
      dd.forEach(function(q, j){ tx(c, q.d ? q.d.slice(8, 10) + "/" + q.d.slice(5, 7) : "dia " + (j + 1), Xd(j), y + h - 86, 22, P.f2, 800, "center"); });
      tx(c, "europeu", x + 40, y + h - 30, 26, "#5fb3d9", 900); tx(c, "americano", x + 230, y + h - 30, 26, "#f2c45a", 900); tx(c, ex ? "exemplo" : "vento médio, km/h", x + w - 10, y + h - 30, 22, P.f3, 700, "right");
      return;
    }
    if(v === "calibra"){
      var fm = function(t){ return 0.7 * Math.cos((t + 0.06) * TAU * 1.6); }, fa = function(t){ return Math.cos(t * TAU * 1.6); }, hh2 = h - 70;
      denCurva(o, x, y, w, hh2, fm, P.f3, 5, 1, [12, 10]); if(tl.fim || k >= 1) denCurva(o, x, y, w, hh2, fa, P.a, 9, k);
      tx(c, "modelo do oceano", x, y + h - 20, 24, P.f2, 800); tx(c, "ajustado para Ubatuba", x + w, y + h - 20, 24, P.a, 900, "right");
      if(tl.fim && k >= 1){ var px = x + w * (1 / 1.6 - 0.06), py = y + hh2 / 2 - fm(1 / 1.6 - 0.06) * (hh2 / 2 - 20); tx(c, "+40 min", px + 70, py - 30, 30, P.fg, 900, "center"); }
      return;
    }
    if(v === "acerto"){
      var bw3 = (w - 30) / 2;
      [["5 cm", "erro médio na altura"], ["18 de 19", "acertou se subia ou descia"]].forEach(function(q, j){ var bx = x + j * (bw3 + 30);
        entra(c, 1.1 + j * 0.4, function(){ denCx(o, bx, y + 20, bw3, h - 40, 36); tx(c, q[0], bx + bw3 / 2, y + h / 2 + 10, ajusta(c, q[0], bw3 - 40, 96, 900), P.a, 900, "center"); var l3 = quebra(c, q[1], bw3 - 50); fnt(c, 28, 800); quebra(c, q[1], bw3 - 50).forEach(function(t, z){ tx(c, t, bx + bw3 / 2, y + h / 2 + 70 + z * 36, 28, P.fg, 800, "center"); }); }); });
      return;
    }
    if(v === "pesos" || v === "notaEscala"){
      if(v === "pesos"){ var PS = [["Lua e sol", 35, P.a], ["Ondas", 25, "#5fb3d9"], ["Vento", 20, "#9fd8c8"], ["Chuva", 20, "#f2c45a"]], rh2 = (h - 3 * 22) / 4;
        PS.forEach(function(q, j){ var by = y + j * (rh2 + 22); tx(c, q[0], x, by + rh2 / 2 + 11, 32, P.fg, 900); c.fillStyle = fundo; rr(c, x + 240, by + rh2 / 2 - 22, w - 340, 44, 22); c.fill(); c.fillStyle = q[2]; rr(c, x + 240, by + rh2 / 2 - 22, Math.max(44, (w - 340) * q[1] / 35 * k), 44, 22); c.fill(); tx(c, q[1] + "%", x + w, by + rh2 / 2 + 12, 32, P.fg, 900, "right"); }); return; }
      var ES = [["fraca", 0, 35, "#6b7d84"], ["regular", 35, 55, "#c9a04a"], ["boa", 55, 75, "#5fb3d9"], ["ótima", 75, 100, P.a]], gy2 = y + h / 2 - 40, nt = resumoDia(0).nota;
      ES.forEach(function(q){ var x1 = x + q[1] / 100 * w, x2 = x + q[2] / 100 * w; c.fillStyle = q[3]; c.globalAlpha = k; c.fillRect(x1 + 3, gy2, x2 - x1 - 6, 60); c.globalAlpha = 1; tx(c, q[0], (x1 + x2) / 2, gy2 - 20, 28, P.fg, 900, "center"); tx(c, String(q[1]), x1, gy2 + 100, 24, P.f2, 800, "center"); });
      if(n(nt) && k >= 1){ var pn = x + nt / 100 * w; c.fillStyle = "#fff"; c.beginPath(); c.moveTo(pn, gy2 + 60); c.lineTo(pn - 12, gy2 + 82); c.lineTo(pn + 12, gy2 + 82); c.closePath(); c.fill(); tx(c, "hoje " + Math.round(nt), pn, gy2 + 150, 30, P.fg, 900, "center"); }
      return;
    }
    if(v === "notaHoje"){
      var r = resumoDia(0), jn2 = r.jan, nt2 = jn2 && n(jn2.nota) ? Math.round(jn2.nota) : n(r.nota) ? Math.round(r.nota) : null, cx = x + w / 2, cy = y + h / 2 - 30, rad = Math.min(w, h) / 2 - 60;
      c.strokeStyle = fundo; c.lineWidth = 34; c.lineCap = "round"; c.beginPath(); c.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * 2.25); c.stroke();
      if(nt2 !== null){ c.strokeStyle = P.a; c.beginPath(); c.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * nt2 / 100 * k); c.stroke(); }
      tx(c, nt2 !== null ? String(Math.round(nt2 * k)) : "?", cx, cy + 40, 150, P.fg, 900, "center"); tx(c, nt2 === null ? "abra o app com internet" : jn2 ? "das " + hh(jn2.ini) + (hhJ(jn2.fim) === "meia-noite" ? " à meia-noite" : " às " + hh(jn2.fim)) : "às " + hh(r.notaH), cx, cy + rad + 40, 34, P.f2, 800, "center");
      return;
    }
    if(v === "pressao" || v === "pressaoSeta"){
      if(v === "pressaoSeta"){ var dsc = !!tl.desce, cx3 = x + w / 2, cy3 = y + (h - 70) / 2; c.fillStyle = dsc ? "rgba(242,196,90,.2)" : rgba(P.ar, 0.2); c.beginPath(); c.arc(cx3, cy3, Math.min(w, h - 70) / 2 - 20, 0, TAU); c.fill();
        c.save(); c.translate(cx3, cy3 + (dsc ? -1 : 1) * 40 * (1 - k)); c.fillStyle = dsc ? "#f2c45a" : P.a; c.beginPath(); var s = Math.min(w, h) * 0.18; if(dsc){ c.moveTo(-s, -s * 0.4); c.lineTo(s, -s * 0.4); c.lineTo(0, s * 1.1); } else { c.moveTo(-s, s * 0.4); c.lineTo(s, s * 0.4); c.lineTo(0, -s * 1.1); } c.closePath(); c.fill(); c.restore();
        tx(c, dsc ? "frente fria chegando" : "tempo firmando", cx3, y + h - 10, 30, P.fg, 900, "center"); return; }
      var pl = denPressao(), exP = !pl; if(exP){ pl = []; for(i = 0; i < 48; i++) pl.push([Date.now() + i * 3600000, 1016 - (i > 18 && i < 34 ? (i - 18) * 0.5 : i >= 34 ? 8 - (i - 34) * 0.3 : 0)]); }
      var mnP = Math.min.apply(null, pl.map(function(q){ return q[1]; })) - 1, mxP = Math.max.apply(null, pl.map(function(q){ return q[1]; })) + 1, t0 = pl[0][0], t1 = pl[pl.length - 1][0];
      c.strokeStyle = P.a; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); pl.forEach(function(q, j){ var fx = (q[0] - t0) / (t1 - t0); if(fx > k) return; var px = x + fx * w, py = y + 30 + (1 - (q[1] - mnP) / (mxP - mnP)) * (h - 120); if(j) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
      tx(c, Math.round(mxP - 1) + " hPa", x, y + 20, 22, P.f3, 700); tx(c, Math.round(mnP + 1) + " hPa", x, y + h - 80, 22, P.f3, 700); tx(c, exP ? "exemplo: queda antes da frente fria" : "agora", x, y + h - 30, 24, P.f2, 800); if(!exP) tx(c, "+48 h", x + w, y + h - 30, 24, P.f2, 800, "right");
      return;
    }
    if(v === "costa"){
      var pt = !!tl.perto, sea = function(t, amp){ return amp * Math.sin(t * TAU * 3); };
      c.fillStyle = claro ? "#e8dcc0" : "#5a4a32"; c.beginPath(); c.moveTo(x + w * 0.82, y + h - 60); c.lineTo(x + w, y + h * 0.35); c.lineTo(x + w, y + h - 60); c.closePath(); c.fill();
      c.fillStyle = claro ? "#8aa0a6" : "#2c4a54"; c.beginPath(); c.ellipse(x + w * 0.55, y + h * 0.62, 60, 34, 0, 0, TAU); c.fill(); tx(c, "ilha", x + w * 0.55, y + h * 0.62 + 70, 22, P.f3, 700, "center");
      c.strokeStyle = P.a; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); for(i = 0; i <= 100 * k; i++){ var tt = i / 100, amp = tt < 0.45 ? 60 : (pt ? 60 - (tt - 0.45) / 0.37 * 40 : 60), px = x + tt * w * 0.82, py = y + h * 0.4 + sea(tt, Math.max(14, amp)); if(i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke();
      tx(c, "mar aberto", x, y + 30, 28, P.fg, 900); tx(c, "praia", x + w, y + 30, 28, P.fg, 900, "right"); if(pt && k >= 1) tx(c, "onda menor na beira", x + w * 0.62, y + h - 14, 28, P.a, 900, "center");
      return;
    }
    if(v === "serra"){
      var pior1 = hojeX(X) ? pior(X.l, "c48") : null, mmS = pior1 && pior1.c48 >= 1 ? Math.round(pior1.c48) + " mm em 48 h" : "chuva na serra";
      c.fillStyle = claro ? "#6f8f6a" : "#2f5a3c"; c.beginPath(); c.moveTo(x, y + h * 0.75); c.lineTo(x + w * 0.18, y + h * 0.18); c.lineTo(x + w * 0.32, y + h * 0.4); c.lineTo(x + w * 0.45, y + h * 0.12); c.lineTo(x + w * 0.62, y + h * 0.75); c.closePath(); c.fill();
      c.fillStyle = claro ? "rgba(90,110,130,.55)" : "rgba(180,200,215,.45)"; c.beginPath(); c.ellipse(x + w * 0.3, y + h * 0.06, w * 0.18, 34, 0, 0, TAU); c.fill();
      c.strokeStyle = "#5fb3d9"; c.lineWidth = 4; for(i = 0; i < 9; i++){ var rx = x + w * 0.16 + i * w * 0.035, ry = y + h * 0.1 + ((AN.ph * 5 + i * 0.37) % 1) * 60; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 22); c.stroke(); }
      c.fillStyle = claro ? "#cde6e9" : "#0f4352"; c.fillRect(x + w * 0.62, y + h * 0.72, w * 0.38, h * 0.28 - 50);
      if(tl.rio || D.ci > 1){ c.strokeStyle = "#a36a32"; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(x + w * 0.4, y + h * 0.35); c.quadraticCurveTo(x + w * 0.5, y + h * 0.6, x + w * (0.4 + 0.3 * k), y + h * 0.78); c.stroke();
        if(k >= 1){ var gp = c.createRadialGradient(x + w * 0.72, y + h * 0.8, 4, x + w * 0.72, y + h * 0.8, w * 0.2); gp.addColorStop(0, "rgba(170,105,50,.85)"); gp.addColorStop(1, "rgba(170,105,50,0)"); c.fillStyle = gp; c.beginPath(); c.arc(x + w * 0.72, y + h * 0.8, w * 0.2, 0, TAU); c.fill(); } }
      tx(c, "Serra do Mar", x + w * 0.28, y + h * 0.82, 26, P.fg, 900, "center"); tx(c, "praia", x + w * 0.85, y + h * 0.68, 26, P.fg, 900, "center"); tx(c, mmS, x + w * 0.62, y + 30, 26, P.f2, 800, "left");
      return;
    }
    if(v === "rios"){
      var LR = PRAIAS_AGUA.map(function(p, j){ return [p, j]; }).filter(function(q){ return q[0].reg === tl.reg; }), rh3 = Math.min(120, (h - 10) / Math.max(1, LR.length) - 12);
      LR.forEach(function(q, j){ var p = q[0], av = hojeX(X) ? X.l.filter(function(a){ return a.i === q[1]; })[0] : null, by = y + j * (rh3 + 12);
        entra(c, 1 + j * 0.15, function(){ denCx(o, x, by, w, rh3, 24); c.fillStyle = av ? (av.nv === 2 ? "#a36a32" : av.nv === 1 ? "#c9a04a" : P.a) : P.a; c.beginPath(); c.arc(x + 44, by + rh3 / 2, 16, 0, TAU); c.fill();
          tx(c, p.n.split(" e ")[0], x + 80, by + rh3 / 2 - 4, ajusta(c, p.n.split(" e ")[0], w * 0.5, 32, 900), P.fg, 900); tx(c, p.rio, x + 80, by + rh3 / 2 + 32, 25, P.f2, 700); });
      });
      return;
    }
    if(v === "cetesb"){
      var cw2 = (w - 30) / 2, ld = tl.lado;
      [["Turva", "barro e areia", "o app estima", "#a36a32", "gota"], ["Imprópria", "esgoto (bactérias)", "a CETESB mede", "#c0392b", "alerta"]].forEach(function(q, j){ var bx = x + j * (cw2 + 30), s = ld === undefined || ld === j;
        entra(c, 1.1 + j * 0.3, function(){ c.globalAlpha = s ? 1 : 0.35; denCx(o, bx, y, cw2, h, 36, ld === j); c.fillStyle = q[3]; c.beginPath(); c.arc(bx + cw2 / 2, y + h * 0.3, Math.min(cw2, h) * 0.18, 0, TAU); c.fill(); ico(c, q[4], bx + cw2 / 2, y + h * 0.3, Math.min(cw2, h) * 0.18, "#fff");
          tx(c, q[0], bx + cw2 / 2, y + h * 0.6, 40, P.fg, 900, "center"); tx(c, q[1], bx + cw2 / 2, y + h * 0.6 + 48, ajusta(c, q[1], cw2 - 30, 28, 800), P.f2, 800, "center"); tx(c, q[2], bx + cw2 / 2, y + h * 0.6 + 98, 28, j ? "#f2c45a" : P.a, 900, "center"); c.globalAlpha = 1; }); });
      return;
    }
    if(v === "dia"){
      var PA = [["Véspera", "semana e melhor hora", "cal"], ["Antes de sair", "maré, vento e água", "mare"], ["Na volta", "salvar a pescaria", "peixe"]], rh4 = (h - 2 * 26) / 3;
      PA.forEach(function(q, j){ var by = y + j * (rh4 + 26), s = tl.passo === undefined || tl.passo === j;
        entra(c, 1 + j * 0.25, function(){ c.globalAlpha = s ? 1 : 0.35; denCx(o, x, by, w, rh4, 30, tl.passo === j); c.fillStyle = P.a; c.beginPath(); c.arc(x + rh4 / 2 + 6, by + rh4 / 2, rh4 * 0.32, 0, TAU); c.fill(); ico(c, q[2], x + rh4 / 2 + 6, by + rh4 / 2, rh4 * 0.3, "#06161c");
          tx(c, q[0], x + rh4 + 30, by + rh4 / 2 - 6, 38, P.fg, 900); tx(c, q[1], x + rh4 + 30, by + rh4 / 2 + 38, 28, P.f2, 800); c.globalAlpha = 1; }); });
      return;
    }
    if(v === "selos"){
      var SL = [["Grátis", "sem cadastro", "peixe"], ["Sem internet", "funciona no mar", "onda"], ["Privado", "seu ponto é seu", "pin"]], rh5 = (h - 2 * 26) / 3;
      SL.forEach(function(q, j){ var by = y + j * (rh5 + 26), s = tl.sel === undefined || tl.sel === j;
        entra(c, 1 + j * 0.25, function(){ c.globalAlpha = s ? 1 : 0.35; denCx(o, x, by, w, rh5, 30, tl.sel === j); c.fillStyle = "#f2c45a"; c.beginPath(); c.arc(x + rh5 / 2 + 6, by + rh5 / 2, rh5 * 0.32, 0, TAU); c.fill(); ico(c, q[2], x + rh5 / 2 + 6, by + rh5 / 2, rh5 * 0.3, "#1d1503");
          tx(c, q[0], x + rh5 + 30, by + rh5 / 2 - 6, 40, P.fg, 900); tx(c, q[1], x + rh5 + 30, by + rh5 / 2 + 38, 28, P.f2, 800); c.globalAlpha = 1; }); });
      return;
    }
    if(v === "antes"){
      var cw3 = (w - 30) / 2, la = tl.lado;
      entra(c, 1.1, function(){ c.globalAlpha = la === 1 ? 0.35 : 1; denCx(o, x, y, cw3, h, 34, la === 0); tx(c, "Antes", x + cw3 / 2, y + 60, 34, P.f2, 900, "center");
        ["Tábua de maré", "Site do vento", "App de chuva", "Água da praia?"].forEach(function(s, j){ var by = y + 100 + j * ((h - 140) / 4); c.fillStyle = fundo; rr(c, x + 20, by, cw3 - 40, (h - 140) / 4 - 16, 18); c.fill(); tx(c, s, x + cw3 / 2, by + ((h - 140) / 4 - 16) / 2 + 10, ajusta(c, s, cw3 - 70, 26, 800), P.f2, 800, "center"); });
        c.globalAlpha = 1; });
      entra(c, 1.6, function(){ var bx = x + cw3 + 30; c.globalAlpha = la === 0 ? 0.35 : 1; denCx(o, bx, y, cw3, h, 34, la === 1); tx(c, "Pesca CF", bx + cw3 / 2, y + 60, 34, P.a, 900, "center");
        var ph = Math.min(h - 140, cw3 * 1.6), pw = ph / 1.9, px = bx + (cw3 - pw) / 2, py = y + 100; c.fillStyle = claro ? "#0c1d24" : "#03161b"; rr(c, px, py, pw, ph, 26); c.fill();
        ["maré", "vento", "ondas", "chuva", "água", "nota"].forEach(function(s, j){ var yy = py + 24 + j * (ph - 40) / 6; c.fillStyle = rgba(P.ar, 0.3 + j * 0.08); rr(c, px + 16, yy, pw - 32, (ph - 40) / 6 - 10, 10); c.fill(); tx(c, s, px + pw / 2, yy + ((ph - 40) / 6 - 10) / 2 + 8, 22, "#fff", 800, "center"); });
        c.globalAlpha = 1; });
      return;
    }
    /* ícone grande */
    var cx4 = x + w / 2, cy4 = y + h / 2, R0 = Math.min(w, h) / 2 - 20, pu = pulso();
    for(i = 3; i >= 1; i--){ c.fillStyle = rgba(P.ar, 0.06 + (3 - i) * 0.04); c.beginPath(); c.arc(cx4, cy4, R0 * (0.45 + i * 0.17) + 14 * pu, 0, TAU); c.fill(); }
    c.fillStyle = P.a; c.beginPath(); c.arc(cx4, cy4, R0 * 0.45 * (0.6 + 0.4 * k), 0, TAU); c.fill(); ico(c, tl.ic || D.x.ic, cx4, cy4, R0 * 0.42, "#fff");
  }
  function denTela(o, D, tl, cena, ult){
    var c = o.c, P = o.P, L = o.L, y;
    if(cena === 1){ y = gancho(o, "Por dentro do Pesca CF · " + DEN_SER[D.x.s], L.top - 40, 0.3); y = titulo(o, y + 40); }
    else { y = gancho(o, cena + " de " + D.nc, L.top - 40, 0.3); y = titulo(o, y + 40); }
    fnt(c, 34, 700); var lr = quebra(c, tl.txt, W - 220).slice(0, 5), rh = lr.length * 46 + 56;
    entra(c, 0.8, function(){ vidro(o, 80, y, W - 160, rh, 30); lr.forEach(function(t, i){ tx(c, t, 110, y + 62 + i * 46, 34, P.fg, 700); }); });
    y += rh + 40;
    var hj = ult && D.hoje ? D.hoje : null, vh = L.fim - y - (hj ? 140 : 30);
    if(vh > 180) entra(c, 1.2, function(){ denViz(o, D, tl, 100, y, W - 200, vh - 40); });
    if(hj) entra(c, 2.6, function(){ var yh = L.fim - 110; c.fillStyle = P.pilF; rr(c, 80, yh, W - 160, 96, 30); c.fill(); fnt(c, 27, 800); var lh2 = quebra(c, hj, W - 230).slice(0, 2); lh2.forEach(function(t, i){ tx(c, t, 110, yh + (lh2.length > 1 ? 40 : 58) + i * 34, 27, P.pilT, 800); }); });
    rodape(o, { aviso: D.x.s === 3 ? "Estimativa do app pela chuva, ondas e maré. Não é dado da CETESB. Para saber se dá para nadar, consulte a CETESB." : D.x.id === "calibra" ? "Para navegar, use a tábua oficial da Marinha." : "", cta: "Entenda o mar no app grátis Pesca CF" });
  }
  function denConvite(o, D){
    var c = o.c, P = o.P, L = o.L, cx = W / 2, y = gancho(o, "Por dentro do Pesca CF", L.top - 40, 0.3, true);
    var rad = o.feed ? 110 : 150, cy = y + rad + 30;
    entra(c, 0.6, function(){ for(var i = 0; i < 3; i++){ var pr = (AN.ph + i / 3) % 1; c.strokeStyle = rgba(P.ar, 0.5 * (1 - pr)); c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, rad + 16 + pr * 80, 0, TAU); c.stroke(); }
      if(LOGO){ c.save(); c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.clip(); c.drawImage(LOGO, cx - rad, cy - rad, rad * 2, rad * 2); c.restore(); } else { c.fillStyle = P.a; c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.fill(); } });
    y = cy + rad + (o.feed ? 60 : 90);
    entra(c, 1, function(){ tx(c, "Agora você sabe", cx, y, o.feed ? 56 : 66, P.fg, 900, "center"); tx(c, "como o app chega nesses números", cx, y + (o.feed ? 52 : 62), 34, P.f2, 800, "center"); });
    y += o.feed ? 110 : 140;
    var LS = ["Feito em Ubatuba, com dados de institutos do mundo todo", "Grátis, sem cadastro e funciona sem internet no mar", "Quer o app? Peça para quem já tem ou chame o @firminocasal"], rh = o.feed ? 92 : 112;
    LS.forEach(function(s, i){ var yy = y + i * (rh + 16); if(yy + rh > L.fim) return; entra(c, 1.4 + i * 0.35, function(){ vidro(o, 80, yy, W - 160, rh, 30); c.fillStyle = P.a; c.beginPath(); c.arc(140, yy + rh / 2, 22, 0, TAU); c.fill(); fnt(c, 30, 800); var l = quebra(c, s, W - 320).slice(0, 2); l.forEach(function(t, j){ tx(c, t, 186, yy + rh / 2 + 10 - (l.length - 1) * 18 + j * 36, 30, P.fg, 800); }); }); });
    rodape(o, { cta: "Pesca CF · grátis para Android", aviso: D.x.s === 3 ? "Estimativa do app pela chuva, ondas e maré. Não é dado da CETESB. Para saber se dá para nadar, consulte a CETESB." : "" });
  }
  M.dentro = { nome: "Por dentro do app", ic: "info", desc: "18 explicações de várias telas: maré e pesca, como o app calcula, rios e água turva, e o app.", feed: true, partesChip: true,
    pode: function(){ return true; },
    nCenas: function(D){ return D && D.x ? D.x.telas.length + 1 : 4; },
    prep: function(op){
      var id = DENI[op.den] !== undefined ? op.den : denDia(), x = DEN[DENI[id]], X = { cd: {}, l: [] };
      try{ X.cd = CFPrev.conditions(Date.now()) || {}; }catch(e){}
      var esp = x.s === 3 ? carregarAgua().then(function(){ X.l = avaliar(Date.now()); }) : Promise.resolve();
      return esp.then(function(){ var D = { id: id, x: x, X: X, num: DENI[id] + 1, nc: x.telas.length + 1 }; try{ D.hoje = x.hoje ? x.hoje(X) : null; }catch(e){ D.hoje = null; } return D; });
    },
    est: function(D){ return D && D.x && D.x.s === 3 ? "info" : "bom"; },
    vivo: function(D){ return "Série " + DEN_SER[D.x.s]; },
    titulo: function(D){ return D.x.q; },
    extraTitulo: function(D, op, i){ var tl = D.x.telas[i - 1]; return tl ? tl.t : "Agora você sabe"; },
    frases: function(D){ return [D.x.q, "Por dentro do Pesca CF", "Como o app funciona"]; },
    texto: function(op, D){ return "Por dentro do Pesca CF: " + D.x.q.toLowerCase() + ". " + D.x.telas.map(function(t){ return t.txt; }).join(" ") + (D.x.s === 3 ? " (Estimativa do app, não é dado da CETESB.)" : ""); },
    tags: function(D){ return ["#pescacf", "#comofunciona"].concat(D.x.s === 1 ? ["#mare"] : D.x.s === 3 ? ["#aguaturva"] : D.x.s === 2 ? ["#previsaodotempo"] : []); },
    cont: function(o, D){ denTela(o, D, D.x.telas[0], 1, D.x.telas.length === 1); },
    cenaN: function(o, D, cena){ D.ci = cena; var tl = D.x.telas[cena - 1]; if(tl) denTela(o, D, tl, cena, cena === D.x.telas.length); else denConvite(o, D); },
    extra: function(o, D){ M.dentro.cenaN(o, D, 2); } };
  var ORDEM = ["mar", "feriado", "fds", "virou", "agua", "alerta", "chuva", "antes", "clima", "semana", "sabia", "conheca", "dentro", "dica", "caicara", "estacao", "regras", "isca", "lua", "conta", "quiz", "mito", "enquete", "receita", "tainha", "pescaria", "ano", "pacote", "figurinha", "figdia", "variacoes", "album", "faltam", "dificeis", "compara", "conquista", "carteira", "mural", "mapa", "placar", "duelopx", "linha", "aniver", "trofeu", "recorde", "colecao", "lugar", "mes", "duelo", "convite", "agora", "numero", "radio", "ouvinte", "novidades", "cartaz"];

  /* ---------- desenho de um quadro ---------- */
  function preparar(){ return LOGO ? Promise.resolve() : svg(LOGO_CF, 256).then(function(i){ LOGO = i; }); }
  function fontes(){ try{ return Promise.all([document.fonts.load("600 30px 'CF Cinzel'"), document.fonts.load("italic 700 30px 'CF Playfair'")]).catch(function(){}); }catch(e){ return Promise.resolve(); } }
  function prep(tipo, op){
    var m = M[tipo]; if(!m) return Promise.reject("tipo");
    return Promise.all([preparar(), fontes(), costa(), m.precisa ? m.precisa() : null]).then(function(){ return m.prep ? m.prep(op || {}) : {}; }).then(function(D){ return D || {}; });
  }
  function ehFeed(tipo, op){ return !!(op && op.feed && M[tipo] && M[tipo].feed); }
  /* stories longos: quem tem cena de detalhes vira 2 cenas (vídeo de 15 s ou 2 imagens) */
  /* quantas imagens (cenas) o post tem: 1, 2 (stories longos) ou várias (carrossel) */
  function nCenas(tipo, op, D){
    var m = M[tipo]; if(!m || String((op || {}).partes || "") === "1") return 1;
    if(m.nCenas){ try{ return Math.max(1, Math.min(10, m.nCenas(D || S.D || {}, op || {}) || 1)); }catch(e){ return 1; } }
    return m.extra ? 2 : 1;
  }
  function longo(tipo, op){ return nCenas(tipo, op) > 1; }
  /* Reels: o carrossel inteiro cabe em 15 s */
  function durCena(tipo, op, nc){ nc = nc || nCenas(tipo, op); return op && op.reels && nc > 1 ? Math.max(2.5, 15 / nc) : DUR; }
  function durDe(tipo, op){ var nc = nCenas(tipo, op); return durCena(tipo, op, nc) * nc; }
  function cenaDe(m, o, D, cena){ if(cena >= 2){ if(m.cenaN) m.cenaN(o, D, cena); else m.extra(o, D); } else m.cont(o, D); }
  function desenhaEm(cv, tipo, D, op, t, video){
    var m = M[tipo], feed = ehFeed(tipo, op), H = feed ? 1350 : 1920, k = cv.width / W, c = cv.getContext("2d"), tema = op.tema || m.tema0 || "escuro", est = "info", cena = op.cena || 1;
    try{ est = m.est ? m.est(D) : "info"; }catch(e){}
    var nc = nCenas(tipo, op, D), dc = durCena(tipo, op, nc);
    if(video && nc > 1 && t >= dc){ cena = Math.min(nc, 1 + Math.floor(t / dc)); t -= (cena - 1) * dc; }
    if(cena >= 2 && !m.extra && !m.cenaN) cena = 1;
    AN.t = t; AN.video = !!video; AN.ph = video ? (t % DUR) / DUR : 0.25;
    var o = { cv: cv, c: c, k: k, H: H, feed: feed, L: layout(feed, !feed && op.wa), P: paleta(tema, est), op: op, D: D, bl: null, vivo: null, frase: "" };
    GR = tema === "contraste" ? 1.18 : 1;
    try{ o.frase = cena >= 2 ? m.extraTitulo(D, op, cena) : op.frase || m.titulo(D, op); }catch(e){ o.frase = m.nome; }
    try{ o.vivo = m.vivo ? m.vivo(D, op) : null; }catch(e){}
    if(m.cena && tema === "cor" && D.E){ o.cena = function(cc, ph){ m.cena(cc, D, ph, H); }; o.sombra = true; }
    o.dy = respiro(m, D, op, o, cena);
    c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1;
    try{ fundo(o); cabecalho(o); c.save(); if(o.dy) c.translate(0, o.dy); cenaDe(m, o, D, cena); c.restore(); if(cena < 2) adesivo(o); }catch(e){ try{ console.warn("story", tipo, e); }catch(x){} }
    if(video && nc > 1){ var fa = Math.max(cena > 1 ? 1 - t / 0.3 : 0, cena < nc ? (t - (dc - 0.3)) / 0.3 : 0); if(fa > 0){ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, fa) * 0.85; c.fillStyle = "#000"; c.fillRect(0, 0, cv.width, cv.height); c.restore(); } }
    c.restore(); AN.t = 99; AN.video = false; AN.ph = 0.25; GR = 1;
  }
  /* conteúdo curto não fica grudado no topo: mede onde ele termina e desce até o meio do espaço livre */
  function respiro(m, D, op, o, cena){
    if(!D || typeof D !== "object" || m.semRespiro) return 0;
    var ch = cena + "|" + o.feed + "|" + o.frase + "|" + (op.detalhe || "") + "|" + (op.lado || "") + "|" + (op.adesivo ? 1 : 0);
    if(!D._dy) try{ Object.defineProperty(D, "_dy", { value: {}, enumerable: false }); }catch(e){ return 0; }
    if(D._dy[ch] !== undefined) return D._dy[ch];
    var dy = 0, sv = { t: AN.t, v: AN.video, ph: AN.ph };
    try{
      var es = 0.2, H = o.H, cv = document.createElement("canvas"); cv.width = Math.round(W * es); cv.height = Math.round(H * es);
      var c = cv.getContext("2d"), q = { cv: cv, c: c, k: es, H: H, feed: o.feed, L: o.L, P: o.P, op: op, D: D, bl: null, vivo: null, frase: o.frase, medir: true, dy: 0 };
      AN.t = 99; AN.video = false; AN.ph = 0.25;
      c.setTransform(es, 0, 0, es, 0, 0); cenaDe(m, q, D, cena);
      var px = c.getImageData(0, 0, cv.width, cv.height).data, lim = Math.min(cv.height - 1, Math.round((o.L.cta - 110) * es)), fimY = 0;
      for(var y = cv.height - 1; y >= 0 && !fimY; y--){ for(var x = 0; x < cv.width; x++){ if(px[(y * cv.width + x) * 4 + 3] > 24){ fimY = y; break; } } }
      fimY = fimY / es;
      var livre = (o.L.cta - 110) - fimY;
      if(fimY > 0 && livre > 60) dy = Math.min(o.feed ? 90 : 190, Math.round(livre * 0.45));
      if(fimY > lim / es) dy = 0;
    }catch(e){ dy = 0; }
    AN.t = sv.t; AN.video = sv.v; AN.ph = sv.ph;
    D._dy[ch] = dy; return dy;
  }
  function gerar(tipo, op){
    op = op || {};
    return prep(tipo, op).then(function(D){ var cv = document.createElement("canvas"); cv.width = W; cv.height = ehFeed(tipo, op) ? 1350 : 1920; desenhaEm(cv, tipo, D, op, 99, false); return cv.toDataURL("image/jpeg", 0.92); });
  }
  function disponiveis(){ return ORDEM.filter(function(k){ try{ return M[k].pode(); }catch(e){ return false; } }); }

  /* ---------- folha de criar o post ---------- */
  var VIS = ["frase", "tema", "adesivo", "video", "feed", "detalhe", "partes", "corte", "moldura", "wa", "reels"];
  function chaveDe(tipo, op){ var o = {}; Object.keys(op || {}).forEach(function(k){ if(VIS.indexOf(k) < 0) o[k] = k === "e" && op.e ? (op.e.L ? op.e.L.n : "") : op[k]; }); return tipo + JSON.stringify(o); }
  function grupo(rot2, itens, cls){ return "<div class='st-rot'>" + rot2 + "</div><div class='st-chips" + (cls ? " " + cls : "") + "'>" + itens.join("") + "</div>"; }
  function chip(attr, val, txt, on){ return "<button class='pchip" + (on ? " on" : "") + "' " + attr + "='" + val + "'>" + txt + "</button>"; }
  var ADESIVOS = ["Partiu pesca", "Hoje não", "Quem vem?", "Bora!", "Feriado de pesca", "Fui!", "Peguei!", "Água limpa"];
  function opcoesHtml(){
    var m = M[S.tipo], op = S.op, h = "", D = S.D || {};
    if(SORTEIO[S.tipo]) h += "<button class='st-sorteia' data-stsor='1'>" + I("sync") + "<span><b>Sortear outro</b><small>Mesmo modelo, " + SORT_O[S.tipo] + ". Não repete os últimos.</small></span></button>";
    if(S.tipo === "mar"){
      h += grupo("Dia", [0, 1, 2].map(function(d){ return chip("data-sto", "dia:" + d, cap(nomeDia(d)), (+op.dia || 0) === d); }));
      h += grupo("Quanto mostrar", [["leigo", "Sem números"], ["simples", "Simples"], ["completo", "Completo"], ["ceu", "Só o céu"]].map(function(x){ return chip("data-stos", "detalhe:" + x[0], x[1], (op.detalhe || "completo") === x[0]); }));
      h += grupo("Lugar", [["", nomeLugar()]].concat(PRAIAS_AGUA.map(function(p){ return [p.id, p.n.split(" e ")[0]]; })).map(function(x){ return chip("data-stos", "lugar:" + x[0], esc(x[1]), (op.lugar || "") === x[0]); }), "st-rola");
    }
    try{
      var AD = CF.album.dados();
      if(S.tipo === "figurinha" && AD.Fl.length > 1) h += grupo("Qual figurinha", AD.Fl.slice().sort(function(a, b){ return b.ini - a.ini; }).map(function(f){ return chip("data-stos", "pid:" + f.pid, esc(CFPeixes.porId[f.pid].nome) + (f.br ? " (brilhante)" : ""), (op.pid || (D.f && D.f.pid)) === f.pid); }), "st-rola");
      if(S.tipo === "figurinha" && D.f && D.f.ed && Object.keys(D.f.ed).length) h += grupo("Edição", [chip("data-stos", "ed:", "Normal", !op.ed)].concat(Object.keys(D.f.ed).map(function(e){ return chip("data-stos", "ed:" + e, CF.album.EDI[e].n, op.ed === e); })), "st-rola");
      if(S.tipo === "figurinha" || S.tipo === "figdia") h += grupo("Lado", [["frente", "Frente"], ["verso", "Verso (dicas)"]].map(function(x){ return chip("data-stos", "lado:" + x[0], x[1], (op.lado || "frente") === x[0]); }));
      if(S.tipo === "compara"){ var TM = CF.album.turma(); if(TM.length > 1) h += grupo("Com quem", TM.map(function(a){ return chip("data-stos", "amigo:" + a.n, esc(a.n), (op.amigo || (D.a && D.a.n)) === a.n); }), "st-rola"); }
      if(S.tipo === "album") h += grupo("Página", CF.album.paginas().map(function(pg, i){ var t = pg.l.filter(function(q){ return AD.F[q.id]; }).length; return chip("data-sto", "pg:" + i, esc(pg.n) + " " + t + "/" + pg.l.length, D.i === i); }), "st-rola");
      if(S.tipo === "conquista"){ var CQ = conquistas(); if(CQ.length > 1) h += grupo("Qual conquista", CQ.map(function(x){ return chip("data-stos", "sel:" + x[0], esc(x[1]), (op.sel || D.sel) === x[0]); }), "st-rola"); }
      if(S.tipo === "duelopx" && D.op && D.op.length > 1) h += grupo("Espécie", D.op.map(function(p){ return chip("data-stos", "pid:" + p, esc(CFPeixes.porId[p].nome), D.pid === p); }), "st-rola");
      if(S.tipo === "desafio"){ var DP = {}; capturas().forEach(function(k){ var p = pidDe(k.c); if(p && (+k.c.peso > 0 || +k.c.tam > 0)) DP[p] = 1; }); var dl = Object.keys(DP); if(dl.length > 1) h += grupo("Espécie", dl.map(function(p){ return chip("data-stos", "pid:" + p, esc(CFPeixes.porId[p].nome), (D.p && D.p.id) === p); }), "st-rola"); }
    }catch(er){}
    if(S.tipo === "dentro" && D && D.x){
      [1, 2, 3, 4].forEach(function(sr){ h += grupo(DEN_SER[sr], DEN.filter(function(x){ return x.s === sr; }).map(function(x){ return chip("data-stos", "den:" + x.id, (DENI[x.id] + 1) + ". " + esc(x.n), D.id === x.id); }), "st-rola"); });
      h += "<div class='note' style='font-style:normal;font-size:11px'>" + D.nc + " telas. Sem escolher, o app troca o tema a cada dia." + (D.x.s === 3 ? " Toda tela leva o aviso de que não é dado da CETESB." : "") + "</div>";
    }
    if(S.tipo === "sabia" && D && D.x){
      var SR = ["", "Água turva", "Mar e previsão", "Peixes", "O app", "Ubatuba e o mar"];
      h += grupo("Tema", SAB.map(function(x, i){ return chip("data-stos", "sab:" + x.id, (i + 1) + ". " + esc(x.n), D.id === x.id); }), "st-rola");
      h += "<div class='note' style='font-style:normal;font-size:11px'>Série: " + SR[D.x.s] + ". Sem escolher, o app troca o tema a cada dia.</div>";
      if(D.x.px && D.x.px !== "epoca") h += grupo("Peixe", CFPeixes.lista.map(function(p){ return chip("data-stos", "pid:" + p.id, esc(p.nome), D.pid === p.id); }), "st-rola");
    }
    if(S.tipo === "cartaz") h += "<div class='st-rot'>Nome da loja ou marina</div><input class='st-onde' id='stLoja' maxlength='34' placeholder='Ex.: Loja do Pescador' value='" + esc(op.loja || "") + "'><div class='note' style='font-style:normal;font-size:11px'>Salve na galeria e imprima em A4, ou mande para a loja postar.</div>";
    if(S.tipo === "feriado"){ var FL = Feriados.proximos(6).filter(function(b){ return Feriados.emDias(b) <= 15; }); if(FL.length > 1) h += grupo("Qual feriado", FL.map(function(b, i){ return chip("data-sto", "fi:" + i, esc(b.n.split(" e ")[0]), (+op.fi || 0) === i); }), "st-rola"); }
    if(S.tipo === "convite"){
      var dd = op.dia === undefined ? 1 : op.dia, hr = op.hora === undefined ? 6 : op.hora;
      h += grupo("Quando", [0, 1, 2, 3].map(function(d){ return chip("data-sto", "dia:" + d, cap(nomeDia(d)), dd === d); }));
      h += grupo("Hora", [5, 6, 7, 8, 15, 16, 17, 18].map(function(x){ return chip("data-sto", "hora:" + x, x + "h", hr === x); }), "st-rola");
      h += "<input class='st-onde' id='stOnde' maxlength='40' placeholder='Onde? (ex.: Praia do Lázaro)' value='" + esc(op.onde || "") + "'>";
    }
    try{ if(m.opcoesHtml) h += m.opcoesHtml(op, D) || ""; }catch(e){}
    if((S.tipo === "trofeu" && D.foto) || (S.tipo === "recorde" && D.foto)){
      if(S.tipo === "trofeu") h += grupo("Corte da foto", [["", "Paisagem"], ["quadrado", "Quadrada"], ["retrato", "Retrato 4:5"]].map(function(x){ return chip("data-stos", "corte:" + x[0], x[1], (op.corte || "") === x[0]); }));
      h += grupo("Moldura", [["", "Suave"], ["fina", "Fina"], ["dourada", "Dourada"], ["polaroid", "Polaroid"]].map(function(x){ return chip("data-stos", "moldura:" + x[0], x[1], (op.moldura || "") === x[0]); }));
    }
    if(m.partesChip){ var nc0 = nCenas(S.tipo, Object.assign({}, op, { partes: "" }), D); h += grupo("Imagens", [chip("data-stos", "partes:", "Carrossel: " + nc0 + " imagens", String(op.partes || "") !== "1"), chip("data-stos", "partes:1", "Só a primeira", String(op.partes || "") === "1")]); }
    var tema = op.tema || m.tema0 || "escuro";
    h += grupo("Tema", [["escuro", "Escuro"], ["claro", "Claro"], ["cor", "Cor do dia"], ["contraste", "Alto contraste"]].map(function(x){ return chip("data-stos", "tema:" + x[0], x[1], tema === x[0]); }));
    var sug = []; try{ sug = m.frases ? m.frases(D, op) : []; }catch(e){}
    h += "<div class='st-rot'>Frase do topo</div><input class='st-onde' id='stFrase' maxlength='42' placeholder='" + esc(sug[0] || m.nome) + "' value='" + esc(op.frase || "") + "'>";
    var FT = favs().filter(function(f){ return f.length <= 42; });
    h += "<div class='st-chips st-rola'>" + FT.map(function(f){ return "<button class='pchip" + (op.frase === f ? " on" : "") + "' data-stfr='" + esc(f) + "'>" + I("star", "i-xs") + esc(f) + "</button>"; }).join("") + (op.frase && FT.indexOf(op.frase) < 0 ? "<button class='pchip' data-stfav='top'>" + I("star", "i-xs") + "Salvar esta frase</button>" : "") + "</div>";
    if(sug.length) h += "<div class='st-chips st-rola'>" + sug.map(function(s, i){ return "<button class='pchip" + ((op.frase || (i ? "" : sug[0])) === s ? " on" : "") + "' data-stfr='" + esc(i ? s : "") + "'>" + esc(s) + "</button>"; }).join("") + "</div>";
    h += grupo("Figurinha", [chip("data-stos", "adesivo:", "Nenhuma", !op.adesivo)].concat(ADESIVOS.map(function(s){ return chip("data-stos", "adesivo:" + s, s, op.adesivo === s); })), "st-rola");
    h += grupo("Formato", [chip("data-stos", "video:", I("image", "i-xs") + " Imagem", !op.video), chip("data-stos", "video:1", I("play", "i-xs") + " Vídeo curto", !!op.video)]);
    if(m.extra && !m.nCenas) h += grupo("Tamanho do story", [chip("data-stos", "partes:", "Longo: 2 partes" + (op.video ? " (15 s)" : ""), longo(S.tipo, op)), chip("data-stos", "partes:1", "Curto: 1 parte", !longo(S.tipo, op))]);
    var ncv = nCenas(S.tipo, op, D); if(op.video && ncv > 1) h += grupo("Duração do vídeo", [chip("data-stos", "reels:", "Normal (" + Math.round(DUR * ncv) + " s)", !op.reels), chip("data-stos", "reels:1", "Reels: 15 s", !!op.reels)]);
    (m.opcoes || []).forEach(function(x){ h += "<div class='set-row'><div>" + x[1] + "<small>Se desligado, mostra só a região (Norte, Centro ou Sul).</small></div><label class='switch'><input type='checkbox' data-stck='" + x[0] + "'" + (op[x[0]] ? " checked" : "") + "><i></i></label></div>"; });
    try{ var de = $("stDest"); if(de) de.innerHTML = destHtml(); }catch(e){}
    return "<div data-ab='img'>" + h + "<button class='btn btn-outline st-proxab' data-stab='txt'>Próximo: texto " + I("right", "i-xs") + "</button></div><div data-ab='txt'>" + legendaHtml() + "<button class='btn btn-outline st-proxab' data-stab='env'>Próximo: enviar " + I("right", "i-xs") + "</button></div>";
  }
  /* ---------- destino primeiro: define tamanho, margens e o botão principal ---------- */
  var DESTS = [["story", "Story IG", "camera"], ["feed", "Feed IG", "grid"], ["status", "Status WhatsApp", "chat"], ["conversa", "Conversa", "users"], ["salvar", "Salvar", "download"]];
  function destAtual(){ var op = S.op || {}; if(S.dest) return S.dest; return op.wa ? "status" : op.feed ? "feed" : "story"; }
  function destHtml(){
    var m = M[S.tipo] || {}, d = destAtual();
    return "<div class='st-rot'>Para onde vai?</div><div class='st-chips st-destc'>" + DESTS.map(function(x){ var off = x[0] === "feed" && !m.feed; return "<button class='pchip" + (d === x[0] ? " on" : "") + "' data-stdest='" + x[0] + "'" + (off ? " disabled title='Este modelo é só para story'" : "") + ">" + I(x[2], "i-xs") + x[1] + "</button>"; }).join("") + "</div>";
  }
  function aplicarDest(d){
    var m = M[S.tipo] || {}; if(d === "feed" && !m.feed) d = "story";
    S.dest = d; delete S.op.feed; delete S.op.wa;
    if(d === "feed" || (d === "conversa" && m.feed)) S.op.feed = "1";
    if(d === "status") S.op.wa = "1";
    botaoPrincipal();
  }
  function botaoPrincipal(){
    var b = $("stIg"); if(!b) return; var d = destAtual();
    var L = { story: ["camera", "Postar no story"], feed: ["grid", "Postar no feed"], status: ["chat", "Pôr no status do WhatsApp"], conversa: ["chat", "Mandar numa conversa"], salvar: ["download", "Salvar na galeria"] }[d] || ["camera", "Postar no Instagram"];
    b.innerHTML = I(L[0]) + "<span>" + L[1] + "</span>"; b.setAttribute("data-dest", d);
  }
  function enviarPrincipal(){ var d = destAtual(); enviar(d === "story" || d === "feed" ? "ig" : d === "status" || d === "conversa" ? "wa" : "gal"); }
  function aba(a){ S.aba = a; var f = $("sheetStory"); if(!f) return; f.setAttribute("data-staba", a); Array.prototype.forEach.call(f.querySelectorAll("[data-stab]"), function(b){ b.classList.toggle("on", b.getAttribute("data-stab") === a); }); }
  /* ---------- escolhas lembradas por modelo (tema, formato, destino) ---------- */
  function prefs(){ var o = lerLS("cf_st_pref", {}); return o && typeof o === "object" ? o : {}; }
  function lembrarPref(){ try{ var o = prefs(), op = S.op || {}; o[S.tipo] = { tema: op.tema || "", video: op.video ? 1 : 0, dest: destAtual(), detalhe: op.detalhe || "", moldura: op.moldura || "" }; gravarLS("cf_st_pref", o); }catch(e){} }
  function usarPref(tipo, op){
    var p = prefs()[tipo]; if(!p) return op;
    if(op.tema === undefined && p.tema) op.tema = p.tema;
    if(op._gal && tipo !== "convite") op.video = p.video ? "1" : undefined;
    if(op.detalhe === undefined && p.detalhe && tipo === "mar") op.detalhe = p.detalhe;
    if(op.moldura === undefined && p.moldura) op.moldura = p.moldura;
    if(op.video === undefined) delete op.video;
    if(op.feed === undefined && op.wa === undefined && p.dest){ S.dest = p.dest; if(p.dest === "feed" || p.dest === "conversa"){ if(M[tipo].feed) op.feed = "1"; } if(p.dest === "status") op.wa = "1"; }
    return op;
  }
  function tiposHtml(){ return disponiveis().map(function(k){ return "<button class='st-tipo" + (k === S.tipo ? " on" : "") + "' data-stt='" + k + "'>" + I(M[k].ic, "i-xs") + M[k].nome + "</button>"; }).join(""); }
  function render(){
    var tipos = disponiveis(); if(tipos.indexOf(S.tipo) < 0) S.tipo = tipos[0];
    $("stTipos").innerHTML = tiposHtml(); $("stOpc").innerHTML = opcoesHtml();
    var on = $("stTipos").querySelector(".on"); if(on && on.scrollIntoView) try{ on.scrollIntoView({ inline: "center", block: "nearest" }); }catch(e){}
    desenhar();
  }
  var PV = { raf: 0 };
  function pararAnim(){ if(PV.raf) cancelAnimationFrame(PV.raf); PV.raf = 0; }
  function animar(cv, tipo, D, op, vivo){
    var t0 = performance.now(), ult = 0;
    (function q(t){ if(!vivo()){ PV.raf = 0; return; } if(t - ult > 30){ ult = t; desenhaEm(cv, tipo, D, op, ((t - t0) / 1000) % durDe(tipo, op), true); } PV.raf = requestAnimationFrame(q); })(t0);
  }
  function preparaD(){
    var ch = chaveDe(S.tipo, S.op); if(S.D && S.chave === ch) return Promise.resolve(S.D);
    var id = ++S.gerando; S.D = null;
    return prep(S.tipo, S.op).then(function(D){ if(id !== S.gerando) throw "velho"; S.D = D; S.chave = ch; return D; });
  }
  function desenhar(){
    pararAnim();
    var novo = !S.D || S.chave !== chaveDe(S.tipo, S.op), feed = ehFeed(S.tipo, S.op);
    if(novo) $("stPrev").innerHTML = "<div class='st-cel" + (feed ? " feed" : "") + "'><div class='st-carr'>" + I(M[S.tipo] ? M[S.tipo].ic : "share") + "Montando o post…</div></div>";
    preparaD().then(function(){ if(novo){ var so = $("stOpc"); if(so && document.activeElement && document.activeElement.id !== "stFrase" && document.activeElement.id !== "stOnde") so.innerHTML = opcoesHtml(); } montarPrevia(); preparaFinal(); }, function(e){ if(e !== "velho") $("stPrev").innerHTML = "<div class='st-carr'>Não deu para montar agora. Abra a previsão e tente de novo.</div>"; });
  }
  function montarPrevia(){
    var feed = ehFeed(S.tipo, S.op), vid = !!S.op.video;
    $("stPrev").innerHTML = "<div class='st-cel" + (feed ? " feed" : "") + "' id='stCel'>" + (feed ? "" : "<div class='st-barras'><i></i><i></i><i></i></div><div class='st-perfil'><b></b>você · agora</div>") + "<canvas id='stCv' width='432' height='" + (feed ? 540 : 768) + "'></canvas>" + (vid ? "<em class='st-play'>" + I("play", "i-xs") + "vídeo " + String(DUR).replace(".", ",") + " s</em>" : "") + "<em class='st-zoom'>" + I("search", "i-xs") + "ampliar</em><div class='st-prog' id='stProg'></div></div>";
    var cv = $("stCv"), tipo = S.tipo, D = S.D, op = S.op;
    if(vid && S.auto){ var au = S.auto; S.auto = ""; setTimeout(function(){ enviarVideo(au); }, 400); }
    else if(S.auto && !vid){ var au2 = S.auto; S.auto = ""; setTimeout(function(){ enviar(au2); }, 400); }
    if(vid){ preVideo(); var pe = document.createElement("div"); pe.id = "stPre"; pe.className = "st-pre"; $("stPrev").appendChild(pe); if(PRE.k === chaveVideo() && PRE.st) estadoPre(PRE.st === "pronto" ? 1 : 0); } else cancelaPre();
    if(vid) animar(cv, tipo, D, op, function(){ return !VID.on && !document.querySelector(".st-tela") && $("sheetStory").classList.contains("show") && document.body.contains(cv); });
    else desenhaEm(cv, tipo, D, op, 99, false);
  }
  /* prévia em tela cheia */
  function telaCheia(){
    if(!S.D) return; var feed = ehFeed(S.tipo, S.op), r = feed ? 1.25 : 16 / 9, hgt = Math.min(window.innerHeight * 0.9, window.innerWidth * 0.94 * r), d = document.createElement("div");
    d.className = "st-tela"; d.innerHTML = "<canvas width='540' height='" + (feed ? 675 : 960) + "' style='width:" + Math.round(hgt / r) + "px;height:" + Math.round(hgt) + "px'></canvas><small>Toque para fechar</small>";
    document.body.appendChild(d); var cv = d.querySelector("canvas"), aberto = true, tipo = S.tipo, D = S.D, op = S.op;
    d.addEventListener("click", function(){ aberto = false; d.remove(); montarPrevia(); });
    pararAnim();
    if(op.video) animar(cv, tipo, D, op, function(){ return aberto; }); else desenhaEm(cv, tipo, D, op, 99, false);
  }
  var TAGS = { base: ["#ubatuba", "#pescaubatuba", "#pescaria", "#litoralnorte"], figurinha: ["#albumdepeixes"], album: ["#albumdepeixes"], pacote: ["#albumdepeixes"], desafio: ["#desafiodepesca"], placar: ["#desafiodepesca"], duelopx: ["#desafiodepesca"], feriado: ["#feriado"], fds: ["#fimdesemana"], agua: ["#praiasdeubatuba"], tainha: ["#tainha"], trofeu: ["#pescaesportiva"], recorde: ["#pescaesportiva"], radio: ["#costaazulfm"], alerta: ["#previsaodotempo"] };
  /* ================= legendas: 3 tamanhos, versões que mudam, jeito caiçara, pergunta, hashtags, texto alternativo ================= */
  var CAT = { prev: ["mar", "semana", "fds", "feriado", "agua", "chuva", "antes", "alerta", "tainha", "convite", "agora", "clima", "virou"],
    pesca: ["pescaria", "trofeu", "recorde", "pacote", "mes", "ano", "duelo", "placar", "desafio", "duelopx", "aniver", "lugar", "colecao", "mural", "mapa", "carteira", "conquista"],
    album: ["figurinha", "figdia", "album", "faltam", "dificeis", "trocas", "compara", "variacoes", "linha"],
    saber: ["sabia", "dentro", "dica", "caicara", "regras", "estacao"], app: ["novidades", "cartaz", "radio"] };
  function catDe(t){ for(var k in CAT) if(CAT[k].indexOf(t) >= 0) return k; return "app"; }
  var ABRE = {
    prev: ["Previsão fresquinha para quem vai pro mar.", "Antes de sair de casa, olha isso.", "Quem vai pescar já pode se programar.", "O mar de Ubatuba, do jeito que o pescador quer saber.", "Pra quem gosta de chegar no pesqueiro na hora certa.", "Bom dia, pescador! Como está o mar:"],
    pesca: ["Dia bom de mar não se esquece.", "Mais uma pro caderno de pescaria.", "Valeu cada minuto de espera.", "Pescaria boa é a que tem história pra contar.", "O mar foi generoso.", "Aqui é Ubatuba, aqui é pesca."],
    album: ["O álbum de peixes de Ubatuba está crescendo.", "Cada figurinha é uma pescaria.", "Colecionar peixe é assim: um de cada vez.", "Quem completa primeiro?", "Mais uma página do álbum."],
    saber: ["Coisa de pescador, explicada.", "Aprendi isso e quis passar adiante.", "Fica a dica pra próxima pescaria.", "Pouca gente sabe, mas faz diferença.", "Do jeito que os antigos ensinam."],
    app: ["Feito em Ubatuba, para o pescador daqui.", "App grátis, sem propaganda, funciona sem internet.", "Pra quem vive o mar de Ubatuba."]
  };
  var PERG = {
    prev: ["Quem vai pro mar?", "Vocês vão pescar quando?", "Qual o pesqueiro de vocês nesse tempo?", "Maré de lua ou maré morta: qual vocês preferem?", "Bora junto?"],
    pesca: ["Qual foi a melhor pescaria de vocês esse ano?", "Que isca vocês usariam aí?", "Alguém já pegou um desses?", "Qual peixe falta pra vocês?", "Pesca e solta ou pro almoço?"],
    album: ["Quantas figurinhas vocês têm?", "Qual peixe falta no álbum de vocês?", "Bora trocar experiência?", "Qual foi o mais difícil de pegar?"],
    saber: ["Vocês já sabiam disso?", "Qual dica vocês acrescentam?", "Conhece outra palavra de pescador?", "Quem ensinou vocês a pescar?"],
    app: ["Já conhecem o app?", "O que vocês querem ver no app?", "Qual a rádio de vocês no mar?"]
  };
  var LEG = { tam: "media", cai: false, v: 0, com: false, lang: "", fx: "" };
  try{ var _lg = JSON.parse(localStorage.getItem("cf_leg") || "{}"); if(_lg.tam) LEG.tam = _lg.tam; LEG.cai = !!_lg.cai; LEG.com = !!_lg.com; LEG.lang = _lg.lang || ""; }catch(e){}
  function salvarLeg(){ try{ localStorage.setItem("cf_leg", JSON.stringify({ tam: LEG.tam, cai: LEG.cai, com: LEG.com, lang: LEG.lang })); }catch(e){} }
  /* frases favoritas do casal e @ de quem pescou junto (ficam só neste celular) */
  function lerLS(k, def){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? def : v; }catch(e){ return def; } }
  function gravarLS(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function favs(){ var l = lerLS("cf_st_fav", []); return Array.isArray(l) ? l.filter(function(x){ return typeof x === "string" && x; }) : []; }
  function salvarFav(t){ t = String(t || "").trim(); if(!t){ toast("Escreva a frase primeiro."); return false; } var l = favs().filter(function(x){ return x !== t; }); l.unshift(t); gravarLS("cf_st_fav", l.slice(0, 12)); toast("Frase salva nas favoritas."); return true; }
  function arrobas(){ var o = lerLS("cf_st_arr", {}); return o && typeof o === "object" ? o : {}; }
  function pessoasPost(D){ var r = D && (D.r && D.r.pessoas ? D.r : D.k && D.k.r); var l = r && Array.isArray(r.pessoas) ? r.pessoas.slice() : []; if(D && D.d && Array.isArray(D.d) && S.tipo === "duelo") l = D.d.slice(); return l.filter(function(x, i, a){ return x && a.indexOf(x) === i; }).slice(0, 4); }
  function linhaArroba(D){ var A = arrobas(), l = pessoasPost(D).map(function(p){ var a = String(A[p] || "").trim().replace(/^@*/, ""); return a ? "@" + a : ""; }).filter(Boolean); return l.length ? "Com " + (l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l[0]) + "." : ""; }
  /* versão curta em espanhol ou inglês, para os turistas */
  function traduz(lang, t, op, D){
    if(!lang) return ""; var es = lang === "es", c = catDe(t), p = [];
    if(c === "prev"){ var r = null; try{ r = resumoDia(diaDoPost(t, op, D)); }catch(e){} var q = [];
      if(r && n(r.nota)) q.push((es ? "nota " : "score ") + Math.round(r.nota) + "/100"); if(r && n(r.oMax)) q.push((es ? "olas de " : "waves ") + fmtNum(r.oMax, 1) + " m"); if(r && n(r.vMax)) q.push((es ? "viento hasta " : "wind up to ") + Math.round(r.vMax) + " km/h");
      p.push((es ? "Pronóstico de pesca en Ubatuba, Brasil" : "Fishing forecast for Ubatuba, Brazil") + (q.length ? ": " + q.join(", ") : "") + "."); }
    else if(c === "pesca" || c === "album"){ var px = peixesDoPost(D).map(function(x){ return CFPeixes.porId[x].nome.toLowerCase(); }); p.push((es ? "Pesca en Ubatuba, Brasil" : "Fishing in Ubatuba, Brazil") + (px.length ? (es ? ". Peces: " : ". Fish: ") + px.join(", ") : "") + "."); }
    else p.push(es ? "Pesca y cultura caiçara en Ubatuba, Brasil." : "Fishing and caiçara culture in Ubatuba, Brazil.");
    p.push(es ? "App gratis (en portugués): Pesca CF." : "Free app (in Portuguese): Pesca CF.");
    return (es ? "ES · " : "EN · ") + p.join(" ");
  }
  function diaAno(){ var d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); }
  function hashS(s){ var h = 0; s = String(s); for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function escolhe(l, sal){ return l && l.length ? l[(diaAno() + LEG.v + hashS(sal || "")) % l.length] : ""; }
  /* números do dia em uma linha (posts de previsão) */
  function linhaDia(off){
    try{
      var r = resumoDia(off || 0), p = [];
      if(n(r.nota)) p.push("nota " + Math.round(r.nota) + " (" + txtNota(r.nota).toLowerCase() + ")");
      var al = (r.mares || []).filter(function(x){ return x.tipo === "alta"; }).map(function(x){ return hh(x.t); }), bx = (r.mares || []).filter(function(x){ return x.tipo !== "alta"; }).map(function(x){ return hh(x.t); });
      if(al.length) p.push("maré cheia às " + al.join(" e ")); if(bx.length) p.push("seca às " + bx.join(" e "));
      if(n(r.vMax)) p.push("vento até " + Math.round(r.vMax) + " km/h"); if(n(r.oMax)) p.push("ondas de " + fmtNum(r.oMax, 1) + " m");
      return p.length ? cap(nomeDia(off || 0)) + ": " + p.join(", ") + "." : "";
    }catch(e){ return ""; }
  }
  function diaDoPost(t, op, D){ if(t === "convite") return D && D.dia !== undefined ? D.dia : 1; if(t === "mar") return +op.dia || 0; if(t === "feriado" || t === "fds") return 1; return 0; }
  /* peixes que aparecem no post (para hashtags e créditos) */
  function peixesDoPost(D){
    var l = []; if(!D) return l;
    [D.pid, D.p && D.p.id, D.Pp && D.Pp.id, D.r && D.r.pid, D.q && D.q.p && D.q.p.id].forEach(function(x){ if(x && CFPeixes.porId[x] && l.indexOf(x) < 0) l.push(x); });
    if(D.k && D.k.c){ var a = pidDe(D.k.c); if(a && l.indexOf(a) < 0) l.push(a); }
    if(D.px) Object.keys(D.px).forEach(function(x){ if(CFPeixes.porId[x] && l.indexOf(x) < 0) l.push(x); });
    if(D.ls) D.ls.forEach(function(p){ if(p && p.id && l.indexOf(p.id) < 0) l.push(p.id); });
    return l.slice(0, 4);
  }
  var TAGMODO = { praia: "#pescadepraia", costao: "#pescadecostao", barco: "#pescaembarcada", pier: "#pescanopier", rio: "#pescaderio", caiaque: "#pescadecaiaque", pesqueiro: "#pesqueiro" };
  function tagsPost(t, D, max){
    var tg = ["#ubatuba", "#pescaubatuba"], c = catDe(t), mz = new Date().getMonth() + 1;
    try{ if(M[t].tags) tg = tg.concat(M[t].tags(D || {})); }catch(e){}
    tg = tg.concat(TAGS[t] || []);
    peixesDoPost(D).forEach(function(p){ tg.push("#" + slug(CFPeixes.porId[p].nome)); });
    var r = D && (D.r && D.r.modo ? D.r : D.k && D.k.r);
    if(r && r.modo && TAGMODO[r.modo]) tg.push(TAGMODO[r.modo]);
    if(t === "tainha" || (mz >= 5 && mz <= 7 && peixesDoPost(D).indexOf("tainha") >= 0)) tg.push("#temporadadatainha");
    if(c === "pesca") tg.push("#pescaamadora"); if(c === "prev") tg.push("#previsaodotempo"); if(c === "saber") tg.push("#dicasdepesca");
    if(t === "radio") tg.push("#costaazulfm");
    tg.push("#pescaria", "#litoralnorte", "#litoralnortesp");
    tg = tg.filter(function(x, i, a){ return x && a.indexOf(x) === i; });
    return tg.slice(0, max || 10);
  }
  function creditosPost(t, D){
    var l = []; if(D && D.cred) l.push(D.cred);
    if(D && D.q && D.q.cred && l.indexOf(D.q.cred) < 0) l.push(D.q.cred);
    if(t === "radio") l.push("Rádio: Costa Azul FM 103.1 (@costaazulfm)");
    return l.join("\n");
  }
  function caicaraDia(){ try{ var L = Caicara.DIC; return L[(diaAno() + LEG.v) % L.length]; }catch(e){ return null; } }
  function longaExtra(t, op, D){
    var out = [], c = catDe(t);
    if(c === "prev"){ var d0 = diaDoPost(t, op, D); for(var i = d0; i < d0 + 3; i++){ var l = linhaDia(i); if(l) out.push(l); } }
    if(D && D.pts && D.pts.length) D.pts.forEach(function(x){ if(typeof x === "string" && x) out.push("• " + x); });
    if(D && D.fazer && D.fazer.length) out.push("O que fazer: " + D.fazer.join("; ") + ".");
    if(D && D.leva && D.leva.length) out.push("Leve: " + D.leva.join(", ") + ".");
    var r = D && (D.r && D.r.cond ? D.r : D.k && D.k.r);
    if(r && r.cond){ var cd = r.cond, q = []; if(cd.mare) q.push("maré " + String(cd.mare).toLowerCase()); if(cd.lua) q.push(String(cd.lua).toLowerCase()); if(n(cd.vento)) q.push("vento " + Math.round(cd.vento) + " km/h"); if(q.length) out.push("Condições na hora: " + q.join(", ") + "."); }
    if(D && D.k && D.k.c && D.k.c.isca) out.push("Isca: " + D.k.c.isca + ".");
    if(D && D.k && D.k.c && D.k.c.solto) out.push("Esse voltou pro mar.");
    return out;
  }
  function legendaPost(tam){
    var t = S.tipo, m = M[t], D = S.D || {}, op = S.op || {}, c = catDe(t), base = "";
    try{ base = m.texto(op, D) || ""; }catch(e){}
    try{ if(m.textos){ var vs = m.textos(op, D).filter(Boolean); if(vs.length) base = escolhe(vs, t); } }catch(e){}
    tam = tam || LEG.tam;
    if(tam === "curta") return [(base.match(/^[^.!?]*[.!?]?/) || [base])[0], LEG.fx, linhaArroba(D), traduz(LEG.lang, t, op, D), LEG.com ? "" : tagsPost(t, D, 3).join(" ")].filter(Boolean).join("\n\n");
    var p = [escolhe(ABRE[c], t + "a"), LEG.fx, base, linhaArroba(D)];
    if(c === "prev"){ var ld = linhaDia(diaDoPost(t, op, D)); if(ld && tam !== "longa") p.push(ld); }
    if(tam === "longa"){ var ex = longaExtra(t, op, D); if(ex.length) p.push(ex.join("\n")); }
    if(LEG.cai){ var w = caicaraDia(); if(w) p.push("Palavra caiçara: " + w[0].toLowerCase() + ". " + w[1]); }
    p.push(escolhe(PERG[c], t + "p"));
    var cr = creditosPost(t, D); if(cr) p.push(cr);
    p.push("App grátis Pesca CF (Casal Firmino). Quer o app? Me chama que eu te mando.\n@firminocasal");
    p.push(traduz(LEG.lang, t, op, D));
    if(!LEG.com) p.push(tagsPost(t, D, tam === "longa" ? 10 : 8).join(" "));
    return p.filter(Boolean).join("\n\n");
  }
  function legendaTxt(){ return legendaPost(); }
  /* texto alternativo (descrição da imagem para quem usa leitor de tela) */
  function altTxt(){
    var t = S.tipo, m = M[t], D = S.D || {}, op = S.op || {}, tit = "", base = "";
    try{ tit = op.frase || m.titulo(D, op); }catch(e){ tit = m.nome; }
    try{ base = m.texto(op, D) || ""; }catch(e){}
    var p = ["Imagem do app Pesca CF, " + (ehFeed(t, op) ? "post de feed" : "story") + " \"" + m.nome + "\".", "Título: " + tit + ".", base];
    try{ if(m.alt){ var a = m.alt(D, op); if(a) p.push(a); } }catch(e){}
    if(catDe(t) === "prev"){ var ld = linhaDia(diaDoPost(t, op, D)); if(ld) p.push(ld); }
    var nc = nCenas(t, op); if(nc > 1) p.push("São " + nc + " imagens em sequência.");
    p.push("No rodapé, a logo do app.");
    return p.filter(Boolean).join(" ").replace(/\s+/g, " ");
  }
  function legendaHtml(){
    var h = grupo("Legenda", [["curta", "Curta"], ["media", "Média"], ["longa", "Longa"]].map(function(x){ return chip("data-stleg", x[0], x[1], LEG.tam === x[0]); }).concat([chip("data-stleg", "cai", "Jeito caiçara", LEG.cai), chip("data-stleg", "outra", I("sync", "i-xs") + " Outra versão", false)]));
    h += grupo("Hashtags e idioma", [chip("data-stleg", "com", "Hashtags no comentário", LEG.com), chip("data-stleg", "lang:", "Só português", !LEG.lang), chip("data-stleg", "lang:es", "+ Español", LEG.lang === "es"), chip("data-stleg", "lang:en", "+ English", LEG.lang === "en")]);
    h += "<div class='st-rot'>Sua frase na legenda</div><div class='st-fxrow'><input class='st-onde' id='stLegFx' maxlength='120' placeholder='Ex.: Pescar com você é o melhor do dia' value='" + esc(LEG.fx) + "'><button class='pchip' data-stfav='leg' aria-label='Salvar nas favoritas'>" + I("star", "i-xs") + "Salvar</button></div>";
    var FV = favs(); if(FV.length) h += "<div class='st-chips st-rola'>" + FV.map(function(f, i){ return "<span class='st-fav'><button class='pchip" + (LEG.fx === f ? " on" : "") + "' data-stlfx='" + i + "'>" + esc(f.length > 34 ? f.slice(0, 33) + "…" : f) + "</button><button class='st-favx' data-stfavx='" + i + "' aria-label='Apagar frase'>" + I("close", "i-xs") + "</button></span>"; }).join("") + "</div>";
    var PS = pessoasPost(S.D), AR = arrobas(); if(PS.length) h += "<div class='st-rot'>Instagram de quem pescou junto</div>" + PS.map(function(pn){ return "<input class='st-onde st-arr' data-starr='" + esc(pn) + "' maxlength='31' placeholder='@ de " + esc(pn) + "' value='" + esc(AR[pn] ? "@" + String(AR[pn]).replace(/^@*/, "") : "") + "'>"; }).join("");
    h += "<div class='st-legprev' id='stLegPrev'>" + esc(legendaPost()) + "</div>";
    if(LEG.com) h += "<button class='btn sm btn-outline st-altbt' id='stTags'>" + I("copy", "i-xs") + " Copiar hashtags para o comentário</button>";
    h += "<button class='btn sm btn-outline st-altbt' id='stAlt'>" + I("copy", "i-xs") + " Copiar descrição da imagem</button><div class='note' style='font-style:normal;font-size:11px;margin-top:4px'>Para quem usa leitor de tela. No Instagram: Configurações avançadas &gt; Escrever texto alternativo.</div>";
    return h;
  }
  function atualizaLeg(){ var el = $("stLegPrev"); if(el) el.textContent = legendaPost(); }
  var PRONTA = { k: "", d: "", t: 0 };
  function chaveFinal(){ return chaveDe(S.tipo, S.op) + "|" + VIS.map(function(k){ return String(S.op[k] === undefined ? "" : S.op[k]); }).join(","); }
  function preparaFinal(){
    clearTimeout(PRONTA.t); if(!S.D || S.op.video) return;
    var k = chaveFinal(); if(PRONTA.k === k) return;
    PRONTA.t = setTimeout(function(){ if(!S.D || chaveFinal() !== k) return; try{ PRONTA.d = imagemCrua(); PRONTA.k = k; if(longo(S.tipo, S.op)){ PRONTA.d2 = imagemCrua(2); PRONTA.k2 = k; } }catch(e){} }, 450);
  }
  function imagemFinal(){ var k = chaveFinal(); if(PRONTA.k === k && PRONTA.d) return PRONTA.d; PRONTA.d = imagemCrua(); PRONTA.k = k; return PRONTA.d; }
  function imagemCrua(cena){ var cv = document.createElement("canvas"); cv.width = W; cv.height = ehFeed(S.tipo, S.op) ? 1350 : 1920; var op = S.op; if(cena >= 2){ op = {}; for(var k in S.op) op[k] = S.op[k]; op.cena = cena; } desenhaEm(cv, S.tipo, S.D, op, 99, false); return cv.toDataURL("image/jpeg", 0.92); }
  /* as imagens do post: 1 ou 2 partes; a segunda fica pronta junto com a primeira */
  function imagensFinais(){ var a = [imagemFinal()], nc = nCenas(S.tipo, S.op); if(nc > 1){ var k = chaveFinal(); if(PRONTA.k2 !== k || !PRONTA.d2){ PRONTA.d2 = imagemCrua(2); PRONTA.k2 = k; } a.push(PRONTA.d2); for(var i = 3; i <= nc; i++) a.push(imagemCrua(i)); } return a; }
  var VID = { on: false };
  function progresso(p, txt){ var el = $("stProg"); if(!el) return; el.style.display = p === null ? "none" : "flex"; el.innerHTML = p === null ? "" : "<b>" + (txt || "Gerando vídeo") + "</b><i><s style='width:" + Math.round(p * 100) + "%'></s></i>"; }
  function msgEnvio(onde, feed){ return onde === "gal" ? "Salvo na galeria (pasta Casal Firmino)." : onde === "ig" ? (feed ? "No Instagram, escolha Feed (publicação)." : "No Instagram, escolha Story.") : onde === "wa" ? "No WhatsApp, escolha Meu status ou o grupo." : ""; }
  /* o vídeo é gerado sozinho enquanto a pessoa olha a prévia; na hora de enviar já está pronto */
  var PRE = { k: "", st: "", blob: null, tipoV: "", pend: null, id: 0, t: 0 };
  function chaveVideo(){ return chaveFinal() + "|" + (S.D && S.D._h || "") + "|" + Math.floor(Date.now() / 6e5); }
  function preVideo(){
    clearTimeout(PRE.t); if(!S.D || !S.op.video || VID.on) return;
    var k = chaveVideo(); if(PRE.k === k && (PRE.st === "pronto" || PRE.st === "gerando")) return;
    PRE.t = setTimeout(function(){ if(!S.D || !S.op.video || chaveVideo() !== k || VID.on) return; gerarVideo(k); }, 900);
  }
  function cancelaPre(){ clearTimeout(PRE.t); if(PRE.st === "gerando"){ PRE.id++; PRE.st = ""; if(APP && APP.videoCancelar) try{ APP.videoCancelar(); }catch(e){} } }
  function estadoPre(p){ var el = $("stPre"); if(!el) return; el.textContent = p === 1 ? "Vídeo pronto para enviar" : "Preparando o vídeo… " + Math.round(p * 100) + "%"; el.className = "st-pre" + (p === 1 ? " ok" : ""); }
  function gerarVideo(k){
    var id = ++PRE.id, tipo = S.tipo, D = S.D, op = {}, feed = ehFeed(tipo, S.op), VW = 720, VH = feed ? 900 : 1280, total = Math.round(FPS * durDe(tipo, S.op));
    for(var q in S.op) op[q] = S.op[q];
    var cv = document.createElement("canvas"); cv.width = VW; cv.height = VH;
    var vivo = function(){ if(id === PRE.id && !(document.getElementById("sheetStory") || { classList: { contains: function(){ return true; } } }).classList.contains("show")){ PRE.id++; PRE.st = ""; try{ if(APP && APP.videoCancelar) APP.videoCancelar(); }catch(e){} } return id === PRE.id; };
    PRE.k = k; PRE.st = "gerando"; PRE.blob = null; estadoPre(0);
    var pronto = function(){ if(!vivo()) return; PRE.st = "pronto"; estadoPre(1); if(PRE.pend){ var o2 = PRE.pend; PRE.pend = null; enviarPronto(o2); } };
    var falhou = function(){ if(!vivo()) return; PRE.st = "erro"; var el = $("stPre"); if(el) el.textContent = ""; if(PRE.pend){ var o3 = PRE.pend; PRE.pend = null; progresso(null); enviarVideo(o3, true); } };
    if(APP && APP.videoIniciar && APP.videoPronto){
      if(String(APP.videoIniciar(VW, VH, FPS)).indexOf("ok") !== 0){ falhou(); return; }
      var i = 0;
      (function passo(){
        if(!vivo()) return;
        var lim = Math.min(total, i + 2);
        for(; i < lim; i++){ desenhaEm(cv, tipo, D, op, i / FPS, true); if(String(APP.videoQuadro(cv.toDataURL("image/jpeg", 0.86).split(",")[1])).indexOf("ok") !== 0){ try{ APP.videoCancelar(); }catch(e){} falhou(); return; } }
        estadoPre(i / total); if(PRE.pend) progresso(i / total, "Terminando o vídeo");
        if(i < total){ setTimeout(passo, 8); return; }
        String(APP.videoPronto()).indexOf("ok") === 0 ? pronto() : falhou();
      })();
      return;
    }
    if(!window.MediaRecorder || !cv.captureStream){ PRE.st = ""; return; }
    var rec, partes = [], tipoV = MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("video/mp4") ? "video/mp4" : "video/webm";
    try{ rec = new MediaRecorder(cv.captureStream(FPS), { mimeType: tipoV, videoBitsPerSecond: 5000000 }); }catch(e){ PRE.st = ""; return; }
    rec.ondataavailable = function(e){ if(e.data && e.data.size) partes.push(e.data); };
    rec.onstop = function(){ if(!vivo()) return; PRE.blob = new Blob(partes, { type: tipoV }); PRE.tipoV = tipoV; pronto(); };
    var t0 = performance.now(), dur = durDe(tipo, op); rec.start();
    (function q2(t){ if(!vivo()){ try{ rec.stop(); }catch(e){} return; } var p = (t - t0) / 1000 / dur; if(p >= 1){ rec.stop(); return; } desenhaEm(cv, tipo, D, op, p * dur, true); estadoPre(p); requestAnimationFrame(q2); })(t0);
  }
  function enviarPronto(onde){
    var tx2 = legendaTxt(), feed = ehFeed(S.tipo, S.op); progresso(null);
    if(APP && APP.videoEnviarPronto){
      var rf = String(APP.videoEnviarPronto(JSON.stringify({ texto: tx2, pacote: onde === "ig" ? "com.instagram.android" : "", whatsapp: onde === "wa", galeria: onde === "gal" })));
      toast(rf.indexOf("ok") !== 0 ? "Não consegui salvar o vídeo (" + rf + ")." : msgEnvio(onde, feed)); return;
    }
    var nome = "pesca-cf-post." + (PRE.tipoV === "video/mp4" ? "mp4" : "webm"), f = null;
    try{ f = new File([PRE.blob], nome, { type: PRE.tipoV }); }catch(e){}
    if(onde !== "gal" && f && navigator.canShare && navigator.canShare({ files: [f] })){ navigator.share({ files: [f], text: tx2 }).catch(function(){}); return; }
    var a = document.createElement("a"); a.href = URL.createObjectURL(PRE.blob); a.download = nome; a.click(); toast("Vídeo baixado.");
  }
  function enviarVideo(onde, direto){
    if(!direto){
      var k = chaveVideo();
      if(PRE.k === k && PRE.st === "pronto"){ enviarPronto(onde); return; }
      if(PRE.k === k && PRE.st === "gerando"){ PRE.pend = onde; progresso(0.01, "Terminando o vídeo"); return; }
      cancelaPre();
    }
    if(VID.on) return; VID.on = true; pararAnim();
    var tipo = S.tipo, D = S.D, op = S.op, feed = ehFeed(tipo, op), VW = 720, VH = feed ? 900 : 1280, total = Math.round(FPS * durDe(tipo, op));
    var cv = document.createElement("canvas"); cv.width = VW; cv.height = VH;
    var quadro = function(i){ desenhaEm(cv, tipo, D, op, i / FPS, true); };
    var fim = function(msg){ VID.on = false; progresso(null); if(msg) toast(msg); setTimeout(montarPrevia, 300); };
    var tx2 = legendaTxt();
    if(APP && APP.videoIniciar){
      var r = String(APP.videoIniciar(VW, VH, FPS));
      if(r.indexOf("ok") !== 0){ fim("Este celular não conseguiu gerar o vídeo (" + r + "). Use a imagem."); return; }
      var i = 0;
      (function passo(){
        var lim = Math.min(total, i + 3);
        for(; i < lim; i++){ quadro(i); var q = String(APP.videoQuadro(cv.toDataURL("image/jpeg", 0.86).split(",")[1])); if(q.indexOf("ok") !== 0){ try{ APP.videoCancelar(); }catch(e){} fim("Falhou no quadro " + i + ". Use a imagem."); return; } }
        progresso(i / total);
        if(i < total){ setTimeout(passo, 0); return; }
        progresso(1, "Finalizando…");
        setTimeout(function(){
          var rf = String(APP.videoFim(JSON.stringify({ texto: tx2, pacote: onde === "ig" ? "com.instagram.android" : "", whatsapp: onde === "wa", galeria: onde === "gal" })));
          fim(rf.indexOf("ok") !== 0 ? "Não consegui salvar o vídeo (" + rf + ")." : msgEnvio(onde, feed));
        }, 50);
      })();
      return;
    }
    /* navegador: grava a animação em tempo real */
    if(!window.MediaRecorder || !cv.captureStream){ fim("Vídeo disponível no app do celular."); return; }
    var rec, partes = [], tipoV = MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("video/mp4") ? "video/mp4" : "video/webm";
    try{ rec = new MediaRecorder(cv.captureStream(FPS), { mimeType: tipoV, videoBitsPerSecond: 5000000 }); }catch(e){ fim("Vídeo disponível no app do celular."); return; }
    rec.ondataavailable = function(e){ if(e.data && e.data.size) partes.push(e.data); };
    rec.onstop = function(){
      var blob = new Blob(partes, { type: tipoV }), nome = "pesca-cf-post." + (tipoV === "video/mp4" ? "mp4" : "webm"), f = null;
      try{ f = new File([blob], nome, { type: tipoV }); }catch(e){}
      if(onde !== "gal" && f && navigator.canShare && navigator.canShare({ files: [f] })){ navigator.share({ files: [f], text: tx2 }).catch(function(){}); fim(); return; }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; a.click(); fim("Vídeo baixado.");
    };
    var t0 = performance.now(); rec.start();
    (function q(t){ var p = (t - t0) / 1000 / durDe(tipo, op); if(p >= 1){ rec.stop(); return; } quadro(Math.floor(p * total)); progresso(p, "Gravando vídeo"); requestAnimationFrame(q); })(t0);
  }
  /* ---------- histórico local de posts (fica só no aparelho) ---------- */
  var HK = "cf_st_hist";
  function hist(){ try{ var l = JSON.parse(localStorage.getItem(HK) || "[]"); return Array.isArray(l) ? l : []; }catch(e){ return []; } }
  function registrarPost(onde){
    try{ var l = hist(); var oc = {}; try{ Object.keys(S.op || {}).forEach(function(k){ var v = S.op[k]; if(k !== "foto" && (typeof v !== "string" || v.length < 80) && typeof v !== "object") oc[k] = v; }); }catch(e){}
      l.push({ tipo: S.tipo, t: Date.now(), onde: onde, op: oc }); localStorage.setItem(HK, JSON.stringify(l.filter(function(x){ return x.t > Date.now() - 120 * 864e5; }).slice(-200))); }catch(e){}
    if(S.tipo === "sabia" && S.D && S.D.id) sabMarcar(S.D.id);
  }
  function ultimoPost(k){ var l = hist().filter(function(x){ return x.tipo === k; }); return l.length ? l[l.length - 1].t : 0; }
  function haTxt(t){ var d = Math.floor((dia0(0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d <= 0 ? "postado hoje" : d === 1 ? "postado ontem" : "postado há " + d + " dias"; }
  /* ---------- conferência antes de postar ---------- */
  function conferir(){
    var av = [], cat = catDe(S.tipo), r = S.D && S.D.r, idade = 0;
    try{ idade = Date.now() - (CFPrev.atualizado ? CFPrev.atualizado() : 0); }catch(e){}
    if(cat === "prev" && idade > 24 * 3600000 && idade < 3e12) av.push("A previsão foi baixada há " + Math.round(idade / 864e5) + (idade < 2 * 864e5 ? " dia" : " dias") + ". Abra com internet para atualizar.");
    if(S.op.lugar) av.push("O post mostra o nome exato do lugar. Quem vir pode ir até o seu pesqueiro.");
    if(S.tipo === "convite" && S.op.onde && S.op.onde !== nomeLugar("")) av.push("O convite diz onde vocês vão: \"" + S.op.onde + "\".");
    if(S.tipo === "agora") av.push("Post ao vivo: quem vir sabe que vocês estão fora de casa agora.");
    return av;
  }
  var ENV = { on: 0 };
  function enviar(onde, ok){
    if(!S.D){ toast("Espere o post ficar pronto."); return; }
    if(!ok && onde !== "gal"){ var av = conferir(); if(av.length){ ask("Antes de postar:\n\n• " + av.join("\n• "), function(){ enviar(onde, true); }, { yes: "POSTAR ASSIM", no: "VOLTAR" }); return; } }
    haptic(10); registrarPost(onde); lembrarPref();
    if(S.op.video){ enviarVideo(onde); return; }
    if(ENV.on) return; ENV.on = 1;
    var bt = $(onde === "ig" ? "stIg" : onde === "wa" ? "stWa" : onde === "gal" ? "stGal" : "stOutros");
    if(bt) bt.classList.add("st-ocupado");
    var solta = function(){ ENV.on = 0; if(bt) bt.classList.remove("st-ocupado"); };
    requestAnimationFrame(function(){ setTimeout(function(){ try{ enviarJa(onde); }catch(e){ toast("Não consegui compartilhar."); } setTimeout(solta, 900); }, 20); });
  }
  function enviarJa(onde){
    var ds = imagensFinais(), d = ds[0], b64s = ds.map(function(x){ return x.split(",")[1]; }), tx2 = legendaTxt(), feed = ehFeed(S.tipo, S.op);
    if(onde === "gal"){
      if(APP && APP.salvarGaleria){ var r = APP.salvarGaleria(JSON.stringify({ fotos: b64s })); if(!(r && r.indexOf("ok:enviando") === 0)) toast(r && r.indexOf("ok") === 0 ? "Salvo na galeria." : "Não consegui salvar (" + r + ")."); else toast("Salvando na galeria…"); }
      else ds.forEach(function(x, i){ var a = document.createElement("a"); a.href = x; a.download = "pesca-cf-post" + (ds.length > 1 ? "-" + (i + 1) : "") + ".jpg"; a.click(); });
      return;
    }
    if(onde === "ig" && APP && APP.compartilharFotos){
      var r2 = APP.compartilharFotos(JSON.stringify({ texto: tx2, fotos: b64s, pacote: "com.instagram.android" }));
      if(r2 && r2.indexOf("err") === 0) toast("Não consegui abrir o Instagram.");
      else toast(ds.length > 1 ? (feed ? "São " + ds.length + " imagens: no Instagram, escolha Post para virar carrossel." : "São " + ds.length + " partes: no Instagram, escolha Story e poste em sequência.") : msgEnvio("ig", feed));
      return;
    }
    if(onde === "wa") toast(msgEnvio("wa"));
    enviarFotos(ds, tx2, onde === "wa");
  }
  function abrir(tipo, op, auto){
    S.tipo = tipo || S.tipo || "mar"; S.op = op || {}; S.D = null; S.chave = ""; S.auto = auto || ""; LEG.fx = S.fxProx || ""; S.fxProx = ""; S.dest = "";
    if(S.op._gal && M[S.tipo] && S.op.video && (S.tipo === "pescaria" || S.tipo === "trofeu" || S.tipo === "pacote")) delete S.op.video;
    if(M[S.tipo]) usarPref(S.tipo, S.op); delete S.op._gal;
    if(S.tipo === "convite" && !S.op.onde) S.op.onde = nomeLugar("");
    openSheet("sheetStory"); aba(auto ? "env" : "img"); render(); botaoPrincipal();
    carregarAgua().then(function(ok){ if(ok && $("sheetStory").classList.contains("show")) $("stTipos").innerHTML = tiposHtml(); });
  }

  /* ---------- galeria de modelos (botão Compartilhar do topo) ---------- */
  /* ---------- post sugerido para hoje ---------- */
  function pesoSug(k){
    var p = pesoBase(k), u = ultimoPost(k);
    if(u && k !== "alerta" && k !== "aniver"){ var d = (Date.now() - u) / 864e5; if(d < 1) p -= 50; else if(d < 3) p -= 25; else if(d < 6) p -= 10; }
    return p;
  }
  function pesoBase(k){
    try{
      if(k === "virou"){ var vv = virada(); return vv ? (vv.b.frente || vv.b.marGrosso ? 86 : 62) : 0; }
      if(k === "ano"){ var dd = new Date(); return (dd.getMonth() === 11 && dd.getDate() >= 15) || (dd.getMonth() === 0 && dd.getDate() <= 20) ? 85 : 5; }
      if(k === "clima"){ var w0 = new Date().getDay(); return w0 === 0 || w0 === 1 ? 66 : 35; }
      if(k === "estacao") return new Date().getDate() <= 5 ? 64 : 32;
      if(k === "regras"){ var ok = false; Object.keys(LEGAL_ISCAS).forEach(function(i){ var r = LEGAL_ISCAS[i]; if(r.meses && r.meses[0] === new Date().getMonth() + 1) ok = true; }); return ok ? 70 : 20; }
      if(k === "dica" || k === "caicara" || k === "sabia") return 30;
      if(k === "alerta") return 100;
      if(k === "trofeu" || k === "pescaria"){ var r = listRegs()[0]; if(r && Date.now() - (r.ts || 0) < 36 * 3600000 && (r.capturas || []).length) return k === "trofeu" ? 92 : 88; return 0; }
      if(k === "feriado"){ var b = Feriados.proximo(); return b && Feriados.emDias(b) <= 7 ? 90 : 30; }
      if(k === "fds"){ var w = new Date().getDay(); return w === 4 || w === 5 ? 80 : w === 6 ? 70 : 10; }
      if(k === "tainha") return 75;
      if(k === "aniver"){ var an = CF.album.aniversario(); return an && an.hoje ? 99 : 0; }
      if(k === "pacote"){ var r2 = listRegs()[0]; return r2 && Date.now() - (r2.ts || 0) < 36 * 3600000 && (r2.capturas || []).length ? 91 : 0; }
      if(k === "mar") return 60;
      if(k === "agua"){ var A = agua() && agua()._A; return A && A.dados ? 55 : 0; }
    }catch(e){}
    return 0;
  }
  function ordenarSug(l){ return l.map(function(k, i){ return { k: k, i: i, p: pesoSug(k) }; }).sort(function(a, b){ return a.p >= 60 || b.p >= 60 ? (b.p - a.p) || (a.i - b.i) : a.i - b.i; }).map(function(x){ return x.k; }); }
  /* ---------- sequência de 3 stories ---------- */
  function sequencia(wa){
    var d = disponiveis(), pega = function(l){ for(var i = 0; i < l.length; i++) if(d.indexOf(l[i]) >= 0) return l[i]; return null; };
    var seq = [pega(["alerta", "mar"]), pega(["agua", "chuva", "semana"]), pega(["feriado", "fds", "semana", "convite"])].filter(function(x, i, a){ return x && a.indexOf(x) === i; });
    if(!seq.length){ toast("Abra a previsão com internet para montar os posts."); return; }
    closeSheet("sheetCompart"); toast("Montando " + seq.length + " stories…");
    var b = $(wa ? "cpSeqWa" : "cpSeq"); if(b) b.classList.add("st-ocupado");
    seq.reduce(function(p, k){ return p.then(function(l){ return carregarAgua().then(function(){ return gerar(k, wa ? { wa: "1" } : {}); }).then(function(x){ l.push(x); return l; }, function(){ return l; }); }); }, Promise.resolve([])).then(function(l){
      if(b) b.classList.remove("st-ocupado");
      if(!l.length){ toast("Não deu para montar agora."); return; }
      S.tipo = seq[0]; var tx2 = legendaTxt();
      toast(wa ? "No WhatsApp, escolha Meu status: as " + l.length + " imagens entram em sequência." : "No Instagram, escolha Story: as " + l.length + " imagens entram em sequência.");
      try{ seq.forEach(function(k){ var h0 = hist(); h0.push({ tipo: k, t: Date.now(), onde: wa ? "wa" : "ig" }); gravarLS(HK, h0.slice(-200)); }); }catch(e){}
      enviarFotos(l, tx2, !!wa);
    });
  }
  /* ---------- copiar e lembrar de postar ---------- */
  function copiar(t, msg){
    var ok = false; try{ if(APP && APP.copiarTexto){ APP.copiarTexto(t); ok = true; } }catch(e){}
    if(!ok) try{ navigator.clipboard.writeText(t).then(function(){}, function(){}); ok = true; }catch(e){}
    if(!ok){ var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); }catch(e){} ta.remove(); }
    toast(msg);
  }
  var LK = "cf_st_lemb";
  function lembs(){ try{ var l = JSON.parse(localStorage.getItem(LK) || "[]"); return Array.isArray(l) ? l : []; }catch(e){ return []; } }
  function salvarLembs(l){ try{ localStorage.setItem(LK, JSON.stringify(l.filter(function(x){ return x.t > Date.now() - 12 * 3600000; }).slice(-10))); }catch(e){} }
  function quandoLemb(k){ var d = new Date(); if(k === 0){ d.setHours(18, 0, 0, 0); if(d.getTime() < Date.now() + 10 * 60000) d.setDate(d.getDate() + 1); } else if(k === 1){ d.setDate(d.getDate() + 1); d.setHours(7, 0, 0, 0); } else if(k === 2){ d.setDate(d.getDate() + 1); d.setHours(18, 0, 0, 0); } else { var b = CF.feriados && Feriados.proximo(); d = new Date((b ? b.ini : Date.now()) - 86400000); d.setHours(19, 0, 0, 0); } return d.getTime(); }
  function lembrar(k){
    var t = quandoLemb(k); if(t < Date.now() + 5 * 60000){ toast("Esse horário já passou."); return; }
    var l = lembs(); l.push({ t: t, tipo: S.tipo, fi: S.op.fi || 0, feito: false }); salvarLembs(l);
    try{ agendarAvisos(true); }catch(e){}
    var d = new Date(t); toast("Vou te lembrar " + (new Date().toDateString() === d.toDateString() ? "hoje" : DIAS[d.getDay()]) + " às " + hh(t) + ". O post sai com os dados da hora.");
  }
  /* lembrete inteligente: se o mar virou, o post do lembrete vira alerta */
  function tipoLemb(x){
    if(!x || ["convite", "trofeu", "pescaria", "recorde", "aniver", "feriado"].indexOf(x.tipo) >= 0) return x && x.tipo;
    try{ if(M.alerta.pode()) return "alerta"; }catch(e){}
    try{ var vv = virada(); if(vv && (vv.b.frente || vv.b.marGrosso) && vv.b.i <= 1) return "virou"; }catch(e){}
    return x.tipo;
  }
  function lembretes(){ return lembs().filter(function(x){ return !x.feito && x.t > Date.now(); }).map(function(x){ var tp = tipoLemb(x), tr = tp !== x.tipo; return { id: "stl" + x.t, t: x.t, titulo: tr ? "O mar mudou: hora de avisar" : "Hora de postar o story", texto: (M[tp] ? M[tp].nome : "Post") + (tr ? " no lugar de " + (M[x.tipo] ? M[x.tipo].nome : "post") : "") + ": abra o Pesca CF, ele já monta com os dados de agora." }; }); }
  function lembreteVencido(){
    var l = lembs(), v = l.filter(function(x){ return !x.feito && x.t <= Date.now() && x.t > Date.now() - 6 * 3600000; })[0]; if(!v) return;
    v.feito = true; salvarLembs(l);
    var tp = tipoLemb(v), tr = tp !== v.tipo;
    setTimeout(function(){ toast((tr ? "O mar mudou. Melhor postar: " : "Hora de postar: ") + (M[tp] ? M[tp].nome : "story"), "Abrir", function(){ abrir(tp, tp === "feriado" ? { fi: v.fi } : {}); }); }, 2500);
  }
  /* ---------- calendário de posts da semana ---------- */
  var PLANO = { 0: ["clima", "caicara"], 1: ["dica", "sabia"], 2: ["estacao", "sabia"], 3: ["sabia", "dica"], 4: ["fds", "convite"], 5: ["mar", "fds"], 6: ["mar", "convite"] };
  function calendario(){
    var d = disponiveis(), out = [];
    for(var i = 0; i < 7; i++){
      var dt = new Date(dia0(i)), w = dt.getDay(), l = (PLANO[w] || ["mar"]).filter(function(k){ return d.indexOf(k) >= 0; });
      if(i === 0){ var s0 = ordenarSug(d)[0]; if(s0 && pesoSug(s0) >= 60) l.unshift(s0); }
      if(i <= 4){ try{ var vv = virada(); if(vv && vv.b.iso === isoDia(dt) ) l.unshift("alerta"); }catch(e){} }
      var t = l.filter(function(k, j, a){ return a.indexOf(k) === j && d.indexOf(k) >= 0; })[0] || "mar";
      out.push({ i: i, t: t, dt: dt });
    }
    return out;
  }
  function isoDia(d){ return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function lembraEm(t, tipo){
    if(t < Date.now() + 5 * 60000){ toast("Esse horário já passou."); return false; }
    var l = lembs(); if(l.some(function(x){ return x.t === t && x.tipo === tipo && !x.feito; })){ toast("Já tem lembrete para esse dia."); return false; }
    l.push({ t: t, tipo: tipo, fi: 0, feito: false }); salvarLembs(l); try{ agendarAvisos(true); }catch(e){}
    return true;
  }
  /* ---------- rascunhos: o post montado fica guardado para depois ---------- */
  function rascs(){ var l = lerLS("cf_st_rasc", []); return Array.isArray(l) ? l : []; }
  function salvarRasc(){
    if(!S.tipo || !M[S.tipo]) return; var op = {};
    Object.keys(S.op || {}).forEach(function(k){ var v = S.op[k]; if(v === null || typeof v === "object" || typeof v === "function") return; op[k] = v; });
    var l = rascs(); l.unshift({ id: Date.now(), tipo: S.tipo, op: op, fx: LEG.fx || "", t: Date.now() }); gravarLS("cf_st_rasc", l.slice(0, 10));
    toast("Rascunho salvo. Ele fica em Compartilhar, e o post sai com os dados do dia em que você postar.");
  }
  function rascHtml(){
    var l = rascs().filter(function(x){ return M[x.tipo]; }); if(!l.length) return "";
    return "<div class='cp-sec'>Rascunhos<em>monta com os dados de agora</em></div><div class='cp-cal'>" + l.map(function(x){ var d = new Date(x.t);
      return "<div class='cpc-d'><b>" + ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "<small>" + hh(x.t) + "</small></b><span>" + I(M[x.tipo].ic || "star", "i-xs") + esc(M[x.tipo].nome) + (x.op && x.op.frase ? "<i>" + esc(x.op.frase) + "</i>" : "") + "</span><button class='cpc-b' data-cpra='" + x.id + "'>Abrir</button><button class='st-favx' data-cprx='" + x.id + "' aria-label='Apagar rascunho'>" + I("close", "i-xs") + "</button></div>"; }).join("") + "</div>";
  }
  /* resumo do histórico local */
  function histHtml(){
    var l = hist().filter(function(x){ return x.t > Date.now() - 90 * 864e5 && M[x.tipo]; }); if(!l.length) return "";
    var C = {}; l.forEach(function(x){ C[x.tipo] = (C[x.tipo] || 0) + 1; });
    var top = Object.keys(C).sort(function(a, b){ return C[b] - C[a]; }).slice(0, 3).map(function(k){ return esc(M[k].nome) + " (" + C[k] + ")"; });
    var velho = disponiveis().filter(function(k){ return k !== "alerta"; }).map(function(k){ return [k, ultimoPost(k)]; }).sort(function(a, b){ return a[1] - b[1]; })[0];
    return "<div class='cp-hist'>" + I("clock", "i-xs") + "<span><b>" + l.length + (l.length > 1 ? " posts" : " post") + " em 90 dias.</b> Mais feitos: " + top.join(", ") + "." + (velho ? " Há mais tempo sem sair: <b>" + esc(M[velho[0]].nome) + "</b>" + (velho[1] ? " (" + haTxt(velho[1]) + ")" : " (nunca postado)") + "." : "") + "</span></div>";
  }
  function calHtml(){
    var c = calendario(), L = lembs();
    return rascHtml() + histHtml() + "<div class='cp-sec'>Calendário da semana<em>um post por dia, com lembrete</em></div><div class='cp-cal'>" + c.map(function(x){
      var t = new Date(x.dt); t.setHours(x.t === "convite" || x.t === "fds" ? 12 : 18, 0, 0, 0); var tem = L.some(function(q){ return !q.feito && q.t === t.getTime(); }), u = ultimoPost(x.t);
      return "<div class='cpc-d" + (x.i === 0 ? " hj" : "") + "'><b>" + (x.i === 0 ? "Hoje" : x.i === 1 ? "Amanhã" : cap(DIAS[x.dt.getDay()])) + "<small>" + ("0" + x.dt.getDate()).slice(-2) + "/" + ("0" + (x.dt.getMonth() + 1)).slice(-2) + "</small></b><span>" + I(M[x.t].ic || "star", "i-xs") + esc(M[x.t].nome) + (u ? "<i>" + haTxt(u) + "</i>" : "") + "</span>" +
        (x.i === 0 ? "<button class='cpc-b' data-cpt='" + x.t + "'>Fazer</button>" : "<button class='cpc-b" + (tem ? " ok" : "") + "' data-cplb='" + t.getTime() + ":" + x.t + "'>" + (tem ? I("check", "i-xs") + hh(t.getTime()) : I("bell", "i-xs") + "Lembrar") + "</button>") + "</div>";
    }).join("") + "</div>";
  }
  /* ================= central de compartilhamento ================= */
  var GAL = { raf: 0, vis: {}, D: {}, fila: [], io: null };
  function opPadrao(k){ return k === "convite" ? { dia: 1, hora: 6, onde: nomeLugar("") } : {}; }
  var CP = { vista: "ini", aba: "agora", mom: "", busca: "", rid: "", lista: false };
  try{ CP.lista = localStorage.getItem("cf_cp_vista") === "lista"; }catch(e){}
  var ABAS = [["agora", "Para agora", "star"], ["mar", "Hoje no mar", "wave"], ["pesca", "Nossas pescarias", "fish"], ["album", "Álbum e conquistas", "medal"], ["saber", "Saber", "book"], ["convite", "Convites e datas", "calendar"], ["app", "App e rádio", "sparkle"], ["plan", "Planejar", "clock"]];
  var ABA_DE = {
    mar: ["mar", "feriado", "fds", "virou", "agua", "alerta", "chuva", "antes", "clima", "semana", "tainha", "lua"],
    pesca: ["pescaria", "trofeu", "recorde", "pacote", "mes", "ano", "duelo", "mapa", "lugar", "agora", "mural", "desafio"],
    album: ["figurinha", "figdia", "variacoes", "album", "faltam", "dificeis", "compara", "conquista", "carteira", "placar", "duelopx", "linha", "colecao"],
    saber: ["sabia", "conheca", "quiz", "dica", "caicara", "estacao", "regras", "isca", "mito", "receita"],
    convite: ["convite", "enquete", "conta", "aniver"],
    app: ["numero", "radio", "ouvinte", "novidades", "cartaz"]
  };
  var MOMS = [["", "Qualquer hora"], ["antes", "Antes de pescar"], ["pescando", "Pescando"], ["depois", "Depois da pescaria"], ["sem", "Dia sem pesca"]];
  var MOM_DE = {
    antes: ["mar", "fds", "feriado", "clima", "semana", "virou", "agua", "chuva", "antes", "convite", "enquete", "conta", "lua", "alerta", "tainha", "isca"],
    pescando: ["agora", "radio", "ouvinte", "mar", "alerta"],
    depois: ["pescaria", "trofeu", "recorde", "pacote", "figurinha", "conquista", "lugar", "mes", "ano", "duelo", "mapa", "linha", "colecao", "mural", "desafio", "carteira"],
    sem: ["sabia", "conheca", "dentro", "dica", "caicara", "estacao", "regras", "quiz", "mito", "receita", "album", "faltam", "dificeis", "figdia", "variacoes", "compara", "placar", "duelopx", "novidades", "cartaz", "aniver", "lua", "conta", "enquete"]
  };
  var NOVOS = ["conheca", "dentro", "numero", "ouvinte", "quiz", "mito", "enquete", "lua", "isca", "receita", "conta", "clima", "caicara", "estacao", "virou", "dica", "regras", "ano"];
  var MOTIVO = { alerta: "Aparece quando há alerta no mar", virou: "Aparece quando o tempo vai mudar", feriado: "Aparece até 15 dias antes de um feriado", tainha: "Aparece quando a tainha está chegando",
    chuva: "Aparece depois de chuva forte na serra", antes: "Aparece quando a água está turva", agua: "Abra a previsão com internet", aniver: "No dia do aniversário de pesca",
    duelo: "Cadastre a dupla e registre peixes neste mês", placar: "Cadastre outra pessoa neste celular", duelopx: "Registre a mesma espécie com a dupla", recorde: "Registre um peixe com peso",
    lugar: "Desbloqueie um lugar pescando nele", mes: "Registre uma pescaria neste mês", ano: "Registre uma pescaria neste ano", isca: "Anote a isca nas capturas", compara: "Receba o placar da turma",
    conquista: "Ganhe um selo, grupo ou desafio do álbum", ouvinte: "Ouça a rádio pelo menos 1 minuto", numero: "Abra o app com internet depois do primeiro lançamento", agora: "Abra a previsão com internet" };
  var MOTIVO_ABA = { mar: "Abra a previsão com internet", pesca: "Registre uma pescaria com peixe", album: "Registre peixes para montar o álbum", saber: "Ainda não disponível", convite: "Ainda não disponível", app: "Ainda não disponível" };
  function abaDe(k){ for(var a in ABA_DE) if(ABA_DE[a].indexOf(k) >= 0) return a; return "app"; }
  function semAcento(s){ return String(s || "").toLowerCase().normalize ? String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : String(s || "").toLowerCase(); }
  function cpFavs(){ var l = lerLS("cf_cp_fav", []); return Array.isArray(l) ? l : []; }
  function recentes(){ var l = hist().slice().reverse(), out = []; l.forEach(function(x){ if(M[x.tipo] && out.indexOf(x.tipo) < 0) out.push(x.tipo); }); return out.slice(0, 6); }
  function podeK(k){ try{ return !!M[k].pode(); }catch(e){ return false; } }
  function seloHtml(k){
    var m = M[k], s = [];
    if(NOVOS.indexOf(k) >= 0) s.push("<i class='cps nv'>Novo</i>");
    if(m.nCenas || m.extra || m.partesChip) s.push("<i class='cps'>Carrossel</i>");
    if(m.feed) s.push("<i class='cps'>Feed</i>");
    var u = ultimoPost(k); if(u) s.push("<i class='cps hs'>" + haTxt(u) + "</i>");
    return s.length ? "<span class='cp-selos'>" + s.join("") + "</span>" : "";
  }
  function cardHtml(k, sug){
    var m = M[k], ok = podeK(k), fav = cpFavs().indexOf(k) >= 0;
    if(!ok) return "<div class='cp-post off'><div class='cp-ph'>" + I(m.ic || "share") + "</div><div class='cp-txt'><b>" + esc(m.nome) + "</b><small>" + esc(MOTIVO[k] || MOTIVO_ABA[abaDe(k)]) + "</small></div></div>";
    return "<div class='cp-post" + (sug ? " sug" : "") + "' role='button' tabindex='0' data-cpt='" + k + "'>" + (sug ? "<span class='cp-sug'>" + I("star", "i-xs") + "Sugerido hoje</span>" : "") +
      "<button class='cp-fav" + (fav ? " on" : "") + "' data-cpfav='" + k + "' aria-label='" + (fav ? "Tirar dos favoritos" : "Favoritar") + "'>" + I("star", "i-xs") + "</button>" +
      "<canvas id='cpc_" + k + "' width='216' height='384'></canvas><div class='cp-txt'><b>" + esc(m.nome) + "</b><small>" + esc(m.desc || "") + "</small>" + seloHtml(k) + "</div></div>";
  }
  function grade(l, sugK){ return "<div class='cp-grade" + (CP.lista ? " lista" : "") + "'>" + l.map(function(k){ return cardHtml(k, k === sugK); }).join("") + "</div>"; }
  /* ---------- compartilhar o app (só o arquivo: não existe link de download fixo) ---------- */
  function dlLinha(){
    var T = null, eu = null; try{ T = CF.downloads.total(); eu = CF.downloads.eu(); }catch(e){}
    if(!T || !(T.site || T.rel)) return "";
    var F = CF.downloads.fmt;
    return "<button class='cp-dl' data-cpt='" + (eu ? "numero" : "cartaz") + "'>" + I("download", "i-xs") + "<span>Já são <b>" + F(T.site) + "</b> downloads" + (eu ? " · você é o <b>nº " + F(eu.n) + "</b>" : "") + "</span>" + (eu ? "<em>Postar</em>" : "") + "</button>";
  }
  function appHtml(){
    var v = ""; try{ v = APP && APP.versao ? APP.versao() : ""; }catch(e){}
    return "<div class='cp-app'><div class='cp-app-top'><div class='cp-app-logo'>" + (typeof logoCasal === "function" ? logoCasal("cp-app-l") : I("share")) + "</div><div><small>Compartilhar o app</small><b>Pesca CF" + (v ? " " + esc(v) : "") + "</b><span>Mostre o QR Code para o outro celular baixar, ou mande o arquivo do app. Não precisa de loja.</span></div></div>" +
      "<div class='cp-app-bts'><button class='btn cp-app-qr' data-cpapp='qr'>" + I("grid", "i-xs") + "Mostrar QR Code</button><button class='btn cp-app-wa' data-cpapp='whatsapp'>" + I("chat", "i-xs") + "Enviar pelo WhatsApp</button><button class='btn btn-outline' data-cpapp='outros'>" + I("share", "i-xs") + "Bluetooth, Quick Share e outros</button><button class='btn btn-ghost' data-cpapp='convite'>" + I("image", "i-xs") + "Convite com imagem</button></div>" +
      "" + dlLinha() + "<div class='cp-app-nota'>Se o celular pedir, permita instalar apps desta fonte. O app tem uns megas: por Wi-Fi é mais rápido.</div></div>";
  }
  function inicioHtml(){
    var sug = ordenarSug(disponiveis()).filter(function(k){ return pesoSug(k) >= 30; }).slice(0, 3);
    var h = appHtml();
    h += "<button class='cp-big' data-cpv='gal'><i>" + I("layers") + "</i><span><b>Posts e stories</b><small>" + disponiveis().length + " modelos prontos com os dados de hoje, separados por assunto</small></span>" + I("right", "i-xs") + "</button>";
    if(sug.length) h += "<div class='cp-sec'>Para postar agora<em>pelo dia de hoje</em></div><div class='cp-rows'>" + sug.map(function(k){ return "<button class='cp-row' data-cpt='" + k + "'>" + I(M[k].ic || "share") + "<span><b>" + esc(M[k].nome) + "</b><small>" + esc(M[k].desc || "") + "</small></span>" + I("right", "i-xs") + "</button>"; }).join("") + "</div>";
    var pend = [], hj = null; try{ hj = calendario()[0]; }catch(e){}
    var lb = lembs().filter(function(x){ return !x.feito && x.t > Date.now(); });
    if(hj && M[hj.t] && !(ultimoPost(hj.t) > dia0(0))) pend.push("<button class='cp-row' data-cpt='" + hj.t + "'>" + I("calendar") + "<span><b>Hoje no calendário: " + esc(M[hj.t].nome) + "</b><small>O post do dia que vocês planejaram</small></span>" + I("right", "i-xs") + "</button>");
    if(lb.length) pend.push("<button class='cp-row' data-cpaba='plan'>" + I("bell") + "<span><b>" + lb.length + (lb.length > 1 ? " lembretes marcados" : " lembrete marcado") + "</b><small>Próximo: " + (M[lb[0].tipo] ? esc(M[lb[0].tipo].nome) : "post") + " " + (new Date().toDateString() === new Date(lb[0].t).toDateString() ? "hoje" : DIAS[new Date(lb[0].t).getDay()]) + " às " + hh(lb[0].t) + "</small></span>" + I("right", "i-xs") + "</button>");
    var rs = rascs().filter(function(x){ return M[x.tipo]; }); if(rs.length) pend.push("<button class='cp-row' data-cpaba='plan'>" + I("star") + "<span><b>" + rs.length + (rs.length > 1 ? " rascunhos" : " rascunho") + "</b><small>" + esc(M[rs[0].tipo].nome) + (rs.length > 1 ? " e mais" : "") + "</small></span>" + I("right", "i-xs") + "</button>");
    if(pend.length) h += "<div class='cp-sec'>Pendências</div><div class='cp-rows'>" + pend.join("") + "</div>";
    return h;
  }
  function filtrar(){
    var todos = ORDEM.filter(function(k){ return M[k]; }), q = semAcento(CP.busca.trim());
    if(q){ return todos.filter(function(k){ var m = M[k], ab = ABAS.filter(function(a){ return a[0] === abaDe(k); })[0]; return semAcento(m.nome + " " + (m.desc || "") + " " + (ab ? ab[1] : "") + " " + k).indexOf(q) >= 0; }).sort(function(a, b){ return podeK(b) - podeK(a); }); }
    var l = todos.filter(function(k){ return abaDe(k) === CP.aba; });
    if(CP.mom) l = l.filter(function(k){ return (MOM_DE[CP.mom] || []).indexOf(k) >= 0; });
    return l.sort(function(a, b){ return podeK(b) - podeK(a); });
  }
  function registrosRecentes(){ return listRegs().filter(function(r){ return (!r.tipo || r.tipo === "pesca") && (r.capturas || []).length; }).slice(0, 6); }
  function galHtml(){
    var h = "<div class='cp-gtop'><button class='cp-volta' data-cpv='ini' aria-label='Voltar'>" + I("left") + "</button><div class='cp-busca'>" + I("search", "i-xs") + "<input id='cpBusca' type='search' placeholder='Buscar: robalo, lua, receita…' value='" + esc(CP.busca) + "' autocomplete='off'></div><button class='cp-vis' data-cpvis='1' aria-label='" + (CP.lista ? "Ver em grade" : "Ver em lista") + "'>" + I(CP.lista ? "grid" : "list") + "</button></div>";
    h += "<div class='st-chips st-rola cp-abas'>" + ABAS.map(function(a){ return "<button class='pchip" + (CP.aba === a[0] && !CP.busca ? " on" : "") + "' data-cpaba='" + a[0] + "'>" + I(a[2], "i-xs") + a[1] + "</button>"; }).join("") + "</div>";
    h += "<div id='cpConteudo'>" + conteudoHtml() + "</div>";
    return h;
  }
  function conteudoHtml(){
    var h = "";
    if(CP.busca.trim()){ var lb = filtrar(); return lb.length ? grade(lb) : "<div class='cp-vazio'>Nenhum modelo com \"" + esc(CP.busca) + "\".</div>"; }
    if(CP.aba === "plan") return planHtml();
    if(CP.aba === "agora"){
      var d = disponiveis(), sg = ordenarSug(d).slice(0, 4), fv = cpFavs().filter(function(k){ return M[k]; }), rc = recentes();
      h += "<div class='cp-sec'>Sugeridos agora</div>" + grade(sg, sg[0] && pesoSug(sg[0]) >= 60 ? sg[0] : "");
      h += "<div class='cp-sec'>Favoritos<em>toque na estrela de um modelo</em></div>" + (fv.length ? grade(fv) : "<div class='cp-vazio'>Nenhum favorito ainda.</div>");
      if(rc.length) h += "<div class='cp-sec'>Usados por último</div>" + grade(rc);
      return h;
    }
    if(CP.aba !== "plan") h += "<div class='st-chips st-rola cp-moms'>" + MOMS.map(function(x){ return "<button class='pchip" + (CP.mom === x[0] ? " on" : "") + "' data-cpmom='" + x[0] + "'>" + x[1] + "</button>"; }).join("") + "</div>";
    if(CP.aba === "pesca"){
      var R = registrosRecentes();
      if(R.length){
        h += "<div class='cp-sec'>Compartilhar uma pescaria<em>escolha qual</em></div><div class='st-chips st-rola'>" + R.map(function(r){ return "<button class='pchip" + (CP.rid === r.id ? " on" : "") + "' data-cprid='" + r.id + "'>" + esc(brDate(r.data).slice(0, 5)) + " · " + totalPeixes(r) + (totalPeixes(r) > 1 ? " peixes" : " peixe") + "</button>"; }).join("") + "</div>";
        if(CP.rid) return h + "<div class='cp-rows'>" + [["trofeu", "Troféu", "A melhor captura dessa pescaria"], ["pescaria", "A pescaria inteira", "Todos os peixes numa imagem"], ["pescaria:carr", "Pescaria em carrossel", "Uma imagem por peixe"], ["pacote", "Pacote de figurinhas", "As figurinhas que essa pescaria rendeu"]].map(function(x){ return "<button class='cp-row' data-cptr='" + x[0] + "'>" + I(x[0].indexOf("pescaria") === 0 ? "layers" : x[0] === "pacote" ? "medal" : "trophy") + "<span><b>" + x[1] + "</b><small>" + x[2] + "</small></span>" + I("right", "i-xs") + "</button>"; }).join("") + "</div><div class='cp-sec'>Outros posts de pescaria</div>" + grade(filtrar());
      }
    }
    var l = filtrar();
    return h + (l.length ? grade(l) : "<div class='cp-vazio'>Nada para esse momento nesta aba.</div>");
  }
  function planHtml(){
    var h = "<button class='cp-seq' id='cpSeq'><i>" + I("layers") + "</i><span><b>Sequência do dia</b><small>3 stories de uma vez: o mar, a água e o que vem por aí</small></span>" + I("right", "i-xs") + "</button>";
    h += "<button class='cp-seq cp-seqwa' id='cpSeqWa'><i>" + I("chat") + "</i><span><b>Sequência no status</b><small>Os mesmos 3 posts para o status do WhatsApp</small></span>" + I("right", "i-xs") + "</button>";
    h += "<div id='cpCal'>" + calHtml() + "</div>";
    var hs = hist().slice().reverse().filter(function(x){ return M[x.tipo]; }).slice(0, 8);
    if(hs.length) h += "<div class='cp-sec'>Postados por último<em>enviar de novo com os dados de agora</em></div><div class='cp-cal'>" + hs.map(function(x, i){ var d = new Date(x.t); return "<div class='cpc-d'><b>" + ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "<small>" + (x.onde === "wa" ? "WhatsApp" : x.onde === "gal" ? "Galeria" : x.onde === "ig" ? "Instagram" : "Outro") + "</small></b><span>" + I(M[x.tipo].ic || "star", "i-xs") + esc(M[x.tipo].nome) + "</span><button class='cpc-b' data-cpde='" + i + "'>" + I("sync", "i-xs") + "De novo</button></div>"; }).join("") + "</div>";
    return h;
  }
  function galDesenhar(){
    var f = $("sheetCompart"); if(!f) return;
    if(GAL.io) try{ GAL.io.disconnect(); }catch(e){}
    GAL.vis = {}; GAL.io = null; try{ GAL.io = new IntersectionObserver(function(es){ es.forEach(function(e){ GAL.vis[e.target.id.slice(4)] = e.isIntersecting; }); }, { threshold: 0.3 }); }catch(e){}
    var cvs = f.querySelectorAll("canvas[id^='cpc_']"), pend = [];
    Array.prototype.forEach.call(cvs, function(cv){ var k = cv.id.slice(4); if(GAL.io) GAL.io.observe(cv); if(GAL.D[k]) desenhaEm(cv, k, GAL.D[k], opPadrao(k), 99, false); else if(pend.indexOf(k) < 0) pend.push(k); });
    GAL.fila = pend;
    (function prox(){
      if(!GAL.fila.length || !f.classList.contains("show")) return;
      var k = GAL.fila.shift(), op = opPadrao(k);
      if(GAL.D[k]){ prox(); return; }
      prep(k, op).then(function(D){ GAL.D[k] = D; Array.prototype.forEach.call(f.querySelectorAll("#cpc_" + k), function(cv){ desenhaEm(cv, k, D, op, 99, false); }); }, function(){}).then(function(){ setTimeout(prox, 16); });
    })();
    if(!GAL.raf){
      var t0 = performance.now(), ult = 0;
      (function q(t){
        if(!f.classList.contains("show")){ GAL.raf = 0; if(GAL.io) try{ GAL.io.disconnect(); }catch(e){} return; }
        if(t - ult > 50){ ult = t; var tt = ((t - t0) / 1000) % DUR; Object.keys(GAL.vis).forEach(function(k){ if(GAL.vis[k] && GAL.D[k]){ var cv = $("cpc_" + k); if(cv) desenhaEm(cv, k, GAL.D[k], opPadrao(k), tt, true); } }); }
        GAL.raf = requestAnimationFrame(q);
      })(t0);
    }
  }
  function cpRender(soConteudo){
    var b = $("cpBody"); if(!b) return;
    if(soConteudo && CP.vista === "gal" && $("cpConteudo")){ $("cpConteudo").innerHTML = conteudoHtml(); Array.prototype.forEach.call(b.querySelectorAll(".cp-abas .pchip"), function(x){ x.classList.toggle("on", !CP.busca.trim() && x.getAttribute("data-cpaba") === CP.aba); }); }
    else { b.innerHTML = CP.vista === "gal" ? galHtml() : inicioHtml(); b.scrollTop = 0; }
    var tt = $("sheetCompart").querySelector(".sheet-head .title"); if(tt) tt.textContent = CP.vista === "gal" ? "Posts e stories" : "Compartilhar";
    galDesenhar();
  }
  function menu(aba){
    var f = $("sheetCompart"); if(!f) return;
    GAL.D = {}; CP.busca = ""; CP.rid = "";
    if(aba){ CP.vista = "gal"; CP.aba = aba; } else CP.vista = "ini";
    openSheet("sheetCompart"); cpRender();
  }
  function abrirDaCentral(t, op){ closeSheet("sheetCompart"); op = op || {}; op._gal = 1; setTimeout(function(){ abrir(t, op); }, 220); }
  function enviarAppArquivo(modo){
    if(typeof enviarApk === "function"){ enviarApk(modo === "whatsapp" ? "whatsapp" : ""); return; }
    toast("Abra o app instalado no celular para enviar o arquivo.");
  }
  /* convite com a imagem do mar de hoje, sem link (o link de download muda) */
  function conviteApp(){
    var t = "Conheci o app *Pesca CF* (Casal Firmino): maré, ondas, vento e a melhor hora para pescar em Ubatuba. É de graça e funciona sem internet.\n\nMe pede que eu te mando o arquivo do app pelo WhatsApp.\n\nSiga o casal que inspirou o app: @firminocasal";
    var ok = false; try{ ok = !!(st() && st().weather); }catch(e){}
    if(ok){ toast("Montando o convite com o mar de hoje…"); gerar("mar", { detalhe: "simples" }).then(function(d){ enviarFotos([d], t, true); }, function(){ copiar(t, "Convite copiado. Cole no WhatsApp."); }); return; }
    if(typeof indicarTexto === "function") indicarTexto(t); else copiar(t, "Convite copiado. Cole no WhatsApp.");
  }
  function wire(){
    var f = $("sheetStory"); if(!f) return;
    f.addEventListener("click", function(e){
      var b;
      if((b = e.target.closest("[data-stt]"))){ haptic(6); var dAnt = destAtual(); S.tipo = b.getAttribute("data-stt"); S.op = S.tipo === "convite" ? { onde: nomeLugar(""), video: S.op.video } : { video: S.op.video }; if(!S.op.video) delete S.op.video; S.D = null; usarPref(S.tipo, S.op); if(!prefs()[S.tipo]) aplicarDest(dAnt); render(); botaoPrincipal(); return; }
      if((b = e.target.closest("[data-stdest]"))){ haptic(6); aplicarDest(b.getAttribute("data-stdest")); $("stOpc").innerHTML = opcoesHtml(); desenhar(); return; }
      if((b = e.target.closest("[data-stab]"))){ haptic(6); aba(b.getAttribute("data-stab")); return; }
      if((b = e.target.closest("[data-stsor]"))){ haptic(10); var keep = {}; ["tema", "feed", "wa", "video", "partes"].forEach(function(k){ if(S.op[k] !== undefined) keep[k] = S.op[k]; }); S.op = Object.assign(keep, sortear(S.tipo)); $("stOpc").innerHTML = opcoesHtml(); desenhar(); return; }
      if((b = e.target.closest("[data-stos]"))){ haptic(6); var kv = b.getAttribute("data-stos"), i = kv.indexOf(":"), k = kv.slice(0, i), v = kv.slice(i + 1); if(v) S.op[k] = v; else delete S.op[k]; if(k === "feed") delete S.op.wa; if(k === "wa") delete S.op.feed; $("stOpc").innerHTML = opcoesHtml(); desenhar(); return; }
      if((b = e.target.closest("[data-sto]"))){ haptic(6); var kv2 = b.getAttribute("data-sto").split(":"); S.op[kv2[0]] = +kv2[1]; $("stOpc").innerHTML = opcoesHtml(); desenhar(); return; }
      if((b = e.target.closest("[data-stfr]"))){ haptic(6); var fr = b.getAttribute("data-stfr"); if(fr) S.op.frase = fr; else delete S.op.frase; $("stOpc").innerHTML = opcoesHtml(); desenhar(); return; }
      if(e.target.closest("#stCel")){ telaCheia(); return; }
      if((b = e.target.closest("[data-stleg]"))){ haptic(6); var lv = b.getAttribute("data-stleg"); if(lv === "cai") LEG.cai = !LEG.cai; else if(lv === "com") LEG.com = !LEG.com; else if(lv.indexOf("lang:") === 0) LEG.lang = lv.slice(5); else if(lv === "outra") LEG.v++; else LEG.tam = lv; salvarLeg(); $("stOpc").innerHTML = opcoesHtml(); return; }
      if((b = e.target.closest("[data-stfav]"))){ haptic(8); var fw = b.getAttribute("data-stfav"); if(salvarFav(fw === "top" ? S.op.frase : ($("stLegFx") || {}).value)) $("stOpc").innerHTML = opcoesHtml(); return; }
      if((b = e.target.closest("[data-stfavx]"))){ haptic(6); var fl = favs(), fi = +b.getAttribute("data-stfavx"); if(LEG.fx === fl[fi]) LEG.fx = ""; fl.splice(fi, 1); gravarLS("cf_st_fav", fl); $("stOpc").innerHTML = opcoesHtml(); return; }
      if((b = e.target.closest("[data-stlfx]"))){ haptic(6); var fz = favs()[+b.getAttribute("data-stlfx")] || ""; LEG.fx = LEG.fx === fz ? "" : fz; $("stOpc").innerHTML = opcoesHtml(); return; }
      if(e.target.closest("#stTags")){ haptic(8); copiar(tagsPost(S.tipo, S.D || {}, 10).join(" "), "Hashtags copiadas. Cole no primeiro comentário."); return; }
      if(e.target.closest("#stAlt")){ haptic(8); copiar(altTxt(), "Descrição da imagem copiada."); return; }
      if(e.target.closest("#stLeg")){ haptic(8); copiar(legendaTxt(), LEG.com ? "Legenda copiada. As hashtags vão no comentário: use o botão Copiar hashtags." : "Legenda com hashtags copiada. Cole no post."); return; }
      if(e.target.closest("#stRasc")){ haptic(8); salvarRasc(); return; }
      if(e.target.closest("#stLemb")){ haptic(6); var lb = $("stLembOp"); if(lb) lb.hidden = !lb.hidden; return; }
      if((b = e.target.closest("[data-stlemb]"))){ haptic(10); lembrar(+b.getAttribute("data-stlemb")); var lb2 = $("stLembOp"); if(lb2) lb2.hidden = true; return; }
      if(e.target.closest("#stIg")) enviarPrincipal(); else if(e.target.closest("#stWa")) enviar("wa"); else if(e.target.closest("#stOutros")) enviar("out"); else if(e.target.closest("#stGal")) enviar("gal");
    });
    f.addEventListener("change", function(e){ var k = e.target.getAttribute("data-stck"); if(k){ S.op[k] = e.target.checked; desenhar(); } });
    var tmr = 0;
    f.addEventListener("input", function(e){
      if(e.target.id === "stLoja"){ S.op.loja = e.target.value.trim(); clearTimeout(tmr); tmr = setTimeout(desenhar, 500); }
      else if(e.target.id === "stOnde"){ S.op.onde = e.target.value.trim(); clearTimeout(tmr); tmr = setTimeout(desenhar, 600); }
      else if(e.target.id === "stLegFx"){ LEG.fx = e.target.value.trim(); clearTimeout(tmr); tmr = setTimeout(atualizaLeg, 300); }
      else if(e.target.hasAttribute && e.target.hasAttribute("data-starr")){ var Aw = arrobas(), nmA = e.target.getAttribute("data-starr"), vA = e.target.value.trim().replace(/^@*/, ""); if(vA) Aw[nmA] = vA; else delete Aw[nmA]; gravarLS("cf_st_arr", Aw); clearTimeout(tmr); tmr = setTimeout(atualizaLeg, 300); }
      else if(e.target.id === "stFrase"){ var v = e.target.value.trim(); if(v) S.op.frase = v; else delete S.op.frase; clearTimeout(tmr); tmr = setTimeout(desenhar, 250); }
    });
    document.addEventListener("click", function(e){ var b = e.target.closest("[data-story]"); if(!b) return; e.stopPropagation(); var t = b.getAttribute("data-story"), op = {}; if(b.hasAttribute("data-strid")) op.rid = b.getAttribute("data-strid"); abrir(t, op); }, true);
    lembreteVencido(); document.addEventListener("visibilitychange", function(){ if(!document.hidden) lembreteVencido(); });
    var cp = $("sheetCompart");
    if(cp) cp.addEventListener("click", function(e){
      var b = e.target.closest("[data-cpfav]");
      if(b){ e.stopPropagation(); haptic(8); var kf = b.getAttribute("data-cpfav"), fl = cpFavs(), ix = fl.indexOf(kf); if(ix >= 0) fl.splice(ix, 1); else fl.unshift(kf); gravarLS("cf_cp_fav", fl.slice(0, 20)); toast(ix >= 0 ? "Tirado dos favoritos." : "Nos favoritos: " + M[kf].nome + "."); cpRender(true); return; }
      if((b = e.target.closest("[data-cpt]"))){ haptic(8); var t = b.getAttribute("data-cpt"); abrirDaCentral(t, t === "convite" ? undefined : { video: "1" }); return; }
      if((b = e.target.closest("[data-cpapp]"))){ haptic(10); var md = b.getAttribute("data-cpapp"); if(md === "convite") conviteApp(); else if(md === "qr") mostrarQrApp(); else enviarAppArquivo(md); return; }
      if((b = e.target.closest("[data-cpv]"))){ haptic(8); CP.vista = b.getAttribute("data-cpv"); CP.busca = ""; cpRender(); return; }
      if((b = e.target.closest("[data-cpaba]"))){ haptic(6); CP.aba = b.getAttribute("data-cpaba"); CP.busca = ""; CP.mom = ""; CP.rid = ""; if(CP.vista !== "gal"){ CP.vista = "gal"; cpRender(); } else { var bi = $("cpBusca"); if(bi) bi.value = ""; cpRender(true); } return; }
      if((b = e.target.closest("[data-cpmom]"))){ haptic(6); CP.mom = b.getAttribute("data-cpmom"); cpRender(true); return; }
      if((b = e.target.closest("[data-cprid]"))){ haptic(6); var ri = b.getAttribute("data-cprid"); CP.rid = CP.rid === ri ? "" : ri; cpRender(true); return; }
      if((b = e.target.closest("[data-cptr]"))){ haptic(8); var tr = b.getAttribute("data-cptr").split(":"); abrirDaCentral(tr[0], tr[1] === "carr" ? { rid: CP.rid, carr: "1" } : { rid: CP.rid }); return; }
      if((b = e.target.closest("[data-cpvis]"))){ haptic(6); CP.lista = !CP.lista; try{ localStorage.setItem("cf_cp_vista", CP.lista ? "lista" : "grade"); }catch(er){} cpRender(); return; }
      if((b = e.target.closest("[data-cpde]"))){ haptic(8); var hx = hist().slice().reverse().filter(function(x){ return M[x.tipo]; })[+b.getAttribute("data-cpde")]; if(hx) abrirDaCentral(hx.tipo, JSON.parse(JSON.stringify(hx.op || {}))); return; }
      if(e.target.closest("#cpSeq")){ haptic(10); sequencia(); return; }
      if(e.target.closest("#cpSeqWa")){ haptic(10); sequencia(true); return; }
      if((b = e.target.closest("[data-cpra]"))){ haptic(8); var ra = rascs().filter(function(x){ return String(x.id) === b.getAttribute("data-cpra"); })[0]; if(ra && M[ra.tipo]){ closeSheet("sheetCompart"); S.fxProx = ra.fx || ""; setTimeout(function(){ abrir(ra.tipo, JSON.parse(JSON.stringify(ra.op || {}))); }, 220); } return; }
      if((b = e.target.closest("[data-cprx]"))){ haptic(6); var idx = b.getAttribute("data-cprx"); gravarLS("cf_st_rasc", rascs().filter(function(x){ return String(x.id) !== idx; })); $("cpCal").innerHTML = calHtml(); return; }
      if((b = e.target.closest("[data-cplb]"))){ haptic(10); var q = b.getAttribute("data-cplb").split(":"), tt = +q[0]; if(lembraEm(tt, q[1])){ var dd = new Date(tt); toast("Vou te lembrar " + DIAS[dd.getDay()] + " às " + hh(tt) + ": " + M[q[1]].nome + "."); $("cpCal").innerHTML = calHtml(); } return; }
    });
    if(cp){
      cp.addEventListener("input", function(e){ if(e.target.id !== "cpBusca") return; CP.busca = e.target.value; clearTimeout(CP.tb); CP.tb = setTimeout(function(){ cpRender(true); }, 180); });
      cp.addEventListener("keydown", function(e){ if(e.key === "Enter" && e.target.closest("[data-cpt]") && e.target.tagName !== "BUTTON"){ e.target.click(); } });
    }
  }
  /* cartão de sugestão para a tela Hoje (some no dia se dispensado) */
  function sugHoje(){
    try{ Ofertas.checarDia(); }catch(e){}
    try{
      if(localStorage.getItem("cf_sug_x") === isoDia(new Date())) return "";
      var k = ordenarSug(disponiveis())[0]; if(!k || pesoSug(k) < 60 || !M[k]) return "";
      return "<div class='hoje-row st-sugh' data-story='" + k + "'><div class='hr-i' style='width:30px;color:#f2c45a'>" + I("share") + "</div><div class='hr-t'><b>Post sugerido: " + esc(M[k].nome) + "</b><span>" + esc(M[k].desc || "") + "</span></div><button class='st-sughx' data-sugx='1' aria-label='Dispensar hoje'>" + I("close", "i-xs") + "</button></div>";
    }catch(e){ return ""; }
  }
  document.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest("[data-sugx]"); if(!b) return; e.stopImmediatePropagation(); e.preventDefault(); try{ localStorage.setItem("cf_sug_x", isoDia(new Date())); }catch(x){} var r = b.closest(".st-sugh"); if(r) r.remove(); }, true);
  return { _imgs: function(){ return imagensFinais(); }, _alt: function(){ return altTxt(); }, _leg: function(t){ return legendaPost(t); }, _conf: function(){ return conferir(); }, _cal: function(){ return calendario().map(function(x){ return x.t; }); }, sugHoje: sugHoje, livroAno: livroAno, paginaHD: paginaHD, folhaA4: folhaA4, cartaImg: cartaImg, wire: wire, abrir: abrir, menu: menu, sortear: sortear, surpresa: surpresa, gerar: gerar, disponiveis: disponiveis, desenhaEm: desenhaEm, prep: prep, M: M, _S: S, _AN: AN, _resumoDia: resumoDia, lembretes: lembretes, sugestao: function(){ return ordenarSug(disponiveis()); } };
})();
CF.stories = Stories;
function wireStories(){ try{ Stories.wire(); }catch(e){} }
