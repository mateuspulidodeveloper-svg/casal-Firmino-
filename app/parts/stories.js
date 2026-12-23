/* Stories para Instagram e status do WhatsApp (1080 x 1920). Cada modelo leva a marca do app e o QR Code de download. */
var Stories = (function(){
  var W = 1080, H = 1920;
  var SITE = "https://mateuspulidodeveloper-svg.github.io/casal-Firmino-/";
  var QR_HEX = "1fca314df17f,104b47855241,174dbe4c525d,174ac1dca35d,174061f2cf5d,1057131c4041,1fd55555557f,000c7110cf00,12db2fffe2a0,1b9421201095,146e1f2a4709,0c320012ebfb,13efa4253af0,0ca64ffb2489,007471d599d0,152c44973c22,00707ea25aa1,1511c475824c,0e520832322b,0d2416425d22,0bf1e5fb23fc,1910cd1b3113,015a69560755,13116715a918,07fec9ffddf9,10117b0a2595,0ff681adfbb6,14b65b06b9db,1740c2a0d1b0,0e801345b282,04e610b8a85f,110bf822d172,0854e4dde2a8,1fbac162338b,017c36c28569,0f29f8c1a6a8,1341b5f37df1,0012af1d2511,1fc94753915e,10565d1bb113,174ccffafff8,1752987488be,1745695363db,1041257296b0,1fd73253ecea";
  var NV = [{ n: "Limpa", c: "#3fd28a" }, { n: "Turva", c: "#f2c45a" }, { n: "Suja", c: "#b0703a" }];
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var S = { tipo: null, op: {}, img: null, gerando: 0 };

  /* ---------- utilidades de desenho ---------- */
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function tx(c, s, x, y, tam, cor, peso, al, fam){ c.font = (peso || 700) + " " + tam + "px " + (fam || "sans-serif"); c.fillStyle = cor || "#fff"; c.textAlign = al || "left"; c.fillText(s, x, y); c.textAlign = "left"; }
  function quebra(c, s, max){ var p = String(s || "").split(/\s+/), l = [], a = ""; p.forEach(function(w){ var t = a ? a + " " + w : w; if(c.measureText(t).width > max && a){ l.push(a); a = w; } else a = t; }); if(a) l.push(a); return l; }
  function par(c, s, x, y, max, tam, cor, peso, lh, maxL, al, fam){ c.font = (peso || 600) + " " + tam + "px " + (fam || "sans-serif"); var l = quebra(c, s, max).slice(0, maxL || 9); l.forEach(function(t, i){ tx(c, t, x, y + i * (lh || tam * 1.3), tam, cor, peso || 600, al, fam); }); return y + l.length * (lh || tam * 1.3); }
  function img(src){ return new Promise(function(res){ if(!src){ res(null); return; } var i = new Image(); i.onload = function(){ res(i); }; i.onerror = function(){ res(null); }; i.src = src; }); }
  function svg(s, w){ return img("data:image/svg+xml;charset=utf-8," + encodeURIComponent(s.replace("<svg ", "<svg width='" + w + "' height='" + w + "' "))); }
  function capa(c, im, x, y, w, h){ var k = Math.max(w / im.width, h / im.height), a = im.width * k, b = im.height * k; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x + (w - a) / 2, y + (h - b) / 2, a, b); c.restore(); }
  function hm(ms){ var d = new Date(ms); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function hh(ms){ var d = new Date(ms); return d.getHours() + "h" + (d.getMinutes() ? String(d.getMinutes()).padStart(2, "0") : ""); }
  function dia0(off){ var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (off || 0)); return d.getTime(); }
  function nomeDia(off){ if(!off) return "hoje"; if(off === 1) return "amanhã"; return DIAS[new Date(dia0(off)).getDay()]; }
  function dataTxt(ms){ var d = new Date(ms), m = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]; return DIAS[d.getDay()] + ", " + d.getDate() + " de " + m[d.getMonth()]; }
  function corNota(s){ return s >= 75 ? "#3fd28a" : s >= 55 ? "#5fd6c2" : s >= 35 ? "#f2c45a" : "#ff6b6b"; }
  function txtNota(s){ return s >= 75 ? "Ótima" : s >= 55 ? "Boa" : s >= 35 ? "Regular" : "Fraca"; }
  function n(v){ return v !== null && v !== undefined && isFinite(v); }

  var QR = null;
  function qr(){ if(QR) return QR; QR = QR_HEX.split(",").map(function(h){ return h.split("").map(function(ch){ return parseInt(ch, 16).toString(2).padStart(4, "0"); }).join("").slice(-45); }); return QR; }
  function desenharQr(c, x, y, tam){
    var m = qr(), q = tam / (m.length + 4);
    c.fillStyle = "#fff"; rr(c, x, y, tam, tam, 14); c.fill(); c.fillStyle = "#0b2a33";
    m.forEach(function(l, i){ for(var j = 0; j < l.length; j++) if(l[j] === "1") c.fillRect(Math.floor(x + (j + 2) * q), Math.floor(y + (i + 2) * q), Math.ceil(q), Math.ceil(q)); });
  }
  function lua(c, x, y, r, f){
    c.save(); c.translate(x, y);
    c.fillStyle = "#1d3138"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
    if((f > 0.5) !== true) c.scale(-1, 1); /* hemisfério sul: crescente iluminada à esquerda */
    var co = Math.cos(2 * Math.PI * f), rx = Math.abs(co) * r;
    c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); c.ellipse(0, 0, Math.max(0.01, rx), r, 0, Math.PI / 2, -Math.PI / 2, co > 0); c.fill();
    c.restore(); c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  }
  function fase(ms){ try{ return LuaMapa.fase(ms); }catch(e){ var f = ((ms - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1; return f < 0 ? f + 1 : f; } }

  /* fundo, cabeçalho e rodapé com a marca */
  var LOGO = null;
  function base(tema){
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d"), g = c.createLinearGradient(0, 0, 0, H), T = TEMAS[tema || "mar"];
    g.addColorStop(0, T[0]); g.addColorStop(0.55, T[1]); g.addColorStop(1, T[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,.035)";
    for(var k = 0; k < 5; k++){ c.beginPath(); c.moveTo(0, H); for(var x = 0; x <= W; x += 24) c.lineTo(x, 1500 + k * 70 + Math.sin(x / 90 + k * 1.7) * 18); c.lineTo(W, H); c.fill(); }
    return { cv: cv, c: c, T: T };
  }
  var TEMAS = { mar: ["#0d4a5a", "#0a2f3a", "#06171e", "#43C5B0"], agua: ["#3a2a17", "#1d2a2c", "#08161c", "#e0a050"], alerta: ["#5a1616", "#2a1014", "#0d0a0c", "#ff6b6b"], ouro: ["#4a3a12", "#1e2a22", "#08161a", "#f2c45a"], noite: ["#141c3a", "#0b1630", "#050a16", "#ffd166"], radio: ["#0b3a7a", "#0a2250", "#050f22", "#4fb3ff"] };
  function topo(o, titulo, sub){
    var c = o.c;
    if(LOGO) c.drawImage(LOGO, 64, 168, 104, 104);
    tx(c, "CASAL FIRMINO", 186, 212, 30, "#f1e3c4", 600, "left", "'CF Cinzel', serif");
    tx(c, "Pesca CF · Ubatuba", 186, 254, 26, "rgba(255,255,255,.66)", 700);
    var y = 380;
    if(titulo) y = par(c, titulo, 64, y, W - 128, 74, "#fff", 900, 84, 3);
    if(sub) y = par(c, sub, 64, y + 6, W - 128, 34, o.T[3], 700, 44, 2);
    return y + 26;
  }
  function rodape(o, aviso){
    var c = o.c, y = 1612;
    if(aviso){ c.fillStyle = "rgba(0,0,0,.35)"; rr(c, 64, y - 112, W - 128, 92, 22); c.fill(); par(c, aviso, 92, y - 74, W - 184, 23, "rgba(255,255,255,.8)", 600, 29, 2); }
    c.fillStyle = "rgba(255,255,255,.08)"; rr(c, 64, y, W - 128, 196, 30); c.fill();
    desenharQr(c, 84, y + 20, 156);
    tx(c, "Baixe grátis: Pesca CF", 268, y + 70, 40, "#fff", 900);
    tx(c, "Maré, mar, vento e água das praias de Ubatuba", 268, y + 112, 25, "rgba(255,255,255,.72)", 600);
    tx(c, "@firminocasal  ·  app por @mateus_pulido", 268, y + 158, 25, o.T[3], 800);
  }
  function caixa(c, x, y, w, h, cor){ c.fillStyle = cor || "rgba(255,255,255,.07)"; rr(c, x, y, w, h, 26); c.fill(); }
  function bloco(c, x, y, w, h, rot, val, sub, cor){
    caixa(c, x, y, w, h);
    tx(c, rot.toUpperCase(), x + 28, y + 46, 22, "rgba(255,255,255,.55)", 800);
    c.font = "900 46px sans-serif"; var v = String(val); while(c.measureText(v).width > w - 56 && v.length > 4) v = v.slice(0, -2) + "…";
    tx(c, v, x + 28, y + 104, 46, cor || "#fff", 900);
    if(sub) par(c, sub, x + 28, y + 144, w - 56, 24, "rgba(255,255,255,.66)", 600, 30, 2);
  }
  function anel(c, x, y, r, s){
    c.lineWidth = 22; c.strokeStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    c.strokeStyle = corNota(s); c.lineCap = "round"; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, s / 100)); c.stroke(); c.lineCap = "butt";
    tx(c, String(Math.round(s)), x, y + 22, 66, "#fff", 900, "center"); tx(c, "de 100", x, y + 58, 22, "rgba(255,255,255,.6)", 700, "center");
  }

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
  function capturas(){
    var out = []; listRegs().forEach(function(r){ (r.capturas || []).forEach(function(c, i){ out.push({ r: r, c: c, i: i }); }); });
    return out;
  }
  function primeiras(){ var p = {}; listRegs().slice().reverse().forEach(function(r){ (r.capturas || []).forEach(function(c){ var id = pidDe(c); if(id && !p[id]) p[id] = r.ts || 0; }); }); return p; }
  function desenhoPeixe(pid, w){ try{ var s = CFPeixes.desenhoSvg ? CFPeixes.desenhoSvg(pid) : ""; return s ? svg(s, w) : Promise.resolve(null); }catch(e){ return Promise.resolve(null); } }
  function alertas(){
    var l = []; try{ l = CF.pescaMais.itens().filter(function(x){ return x.g === "seg" && x.n >= 2; }); }catch(e){}
    if(!l.length) try{ l = CF.pescaMais.itens().filter(function(x){ return x.g === "seg" && x.n >= 1; }); }catch(e){}
    try{ var r = agua().raio(Date.now()); if(r) l.unshift({ n: r.n, tit: r.n === 2 ? "Risco de raio" : "Pode ter trovoada", txt: r.txt }); }catch(e){}
    return l.slice(0, 3);
  }
  function tainha(){ try{ return CF.maisPrev.itens().filter(function(x){ return /corrida da tainha/i.test(x.tit); })[0] || null; }catch(e){ return null; } }

  /* ---------- mapa da costa ---------- */
  var MAPA = null;
  function mapaBase(){
    if(MAPA) return Promise.resolve(MAPA);
    if(typeof COSTA_UBA === "undefined") return Promise.resolve(null);
    return img(COSTA_UBA.png).then(function(im){
      if(!im) return null;
      var C = COSTA_UBA, cv = document.createElement("canvas"); cv.width = C.w; cv.height = C.h;
      var c = cv.getContext("2d"); c.drawImage(im, 0, 0);
      var d = c.getImageData(0, 0, C.w, C.h), p = d.data;
      for(var k = 0; k < p.length; k += 4){ var v = p[k] / 255; p[k] = 18 + (13 - 18) * v; p[k + 1] = 40 + (79 - 40) * v; p[k + 2] = 32 + (99 - 32) * v; p[k + 3] = 255; }
      c.putImageData(d, 0, 0); MAPA = cv; return cv;
    });
  }
  var REG = { la0: -23.62, la1: -23.30, lo0: -45.32, lo1: -44.80 };
  function desenharMapa(c, x, y, w, lista, o){
    o = o || {};
    var hgt = Math.round(w * (REG.la1 - REG.la0) / ((REG.lo1 - REG.lo0) * Math.cos(23.45 * Math.PI / 180)));
    var P = function(la, lo){ return [x + (lo - REG.lo0) / (REG.lo1 - REG.lo0) * w, y + (REG.la1 - la) / (REG.la1 - REG.la0) * hgt]; };
    c.save(); rr(c, x, y, w, hgt, 30); c.clip();
    c.fillStyle = "#0d4f63"; c.fillRect(x, y, w, hgt);
    if(MAPA){ var C = COSTA_UBA, px = (C.lo1 - C.lo0) / C.w, py = (C.la1 - C.la0) / C.h; c.drawImage(MAPA, (REG.lo0 - C.lo0) / px, (C.la1 - REG.la1) / py, (REG.lo1 - REG.lo0) / px, (REG.la1 - REG.la0) / py, x, y, w, hgt); }
    var k = w / 1000, porId = {}; lista.forEach(function(a){ porId[PRAIAS_AGUA[a.i].id] = a; });
    /* manchas de água suja na saída dos rios */
    lista.forEach(function(a){
      if(a.nv < 1) return; var Pr = PRAIAS_AGUA[a.i], q = P(Pr.la, Pr.lo), s = P(Pr.sla, Pr.slo), dx = q[0] - s[0], dy = q[1] - s[1], dd = Math.hypot(dx, dy) || 1;
      var cx = q[0] + dx / dd * 16 * k, cy = q[1] + dy / dd * 16 * k, r = (24 + a.risco * 0.75) * k, g = c.createRadialGradient(cx, cy, 2, cx, cy, r);
      g.addColorStop(0, a.nv === 2 ? "rgba(150,95,45,.92)" : "rgba(190,150,70,.8)"); g.addColorStop(1, "rgba(150,95,45,0)");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
    });
    /* rios */
    try{
      RIOS_UBA.r.forEach(function(r){
        var forte = porId[r.p] && porId[r.p].nv >= 1;
        r.l.forEach(function(l){
          c.beginPath(); l.forEach(function(pt, i){ var q = P(pt[0], pt[1]); if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); });
          c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = "rgba(4,19,26,.8)"; c.lineWidth = (forte ? 7 : 5) * k; c.stroke();
          c.strokeStyle = forte ? "#ffb35c" : "#7fd8ff"; c.lineWidth = (forte ? 3.6 : 2.4) * k; c.stroke();
        });
      });
    }catch(e){}
    /* praias */
    lista.forEach(function(a){
      var Pr = PRAIAS_AGUA[a.i], q = P(Pr.la, Pr.lo);
      c.fillStyle = "#04131a"; c.beginPath(); c.arc(q[0], q[1], 13 * k, 0, 7); c.fill();
      c.fillStyle = NV[a.nv].c; c.beginPath(); c.arc(q[0], q[1], 9.5 * k, 0, 7); c.fill();
      if(o.nomes !== false){
        var nome = Pr.n.split(" e ")[0]; c.font = "800 " + Math.round(21 * k) + "px sans-serif";
        var tw = c.measureText(nome).width, lx = q[0] + 18 * k, ly = q[1] + 8 * k;
        if(lx + tw > x + w - 8) lx = q[0] - 18 * k - tw;
        c.lineWidth = 6 * k; c.strokeStyle = "rgba(4,19,26,.9)"; c.strokeText(nome, lx, ly); c.fillStyle = "#fff"; c.fillText(nome, lx, ly);
      }
    });
    c.restore();
    c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 2; rr(c, x, y, w, hgt, 30); c.stroke();
    if(o.rot){ c.fillStyle = "rgba(4,19,26,.82)"; rr(c, x + 18, y + 18, c.measureText(o.rot).width + 60, 50, 25); c.font = "900 28px sans-serif"; var tw2 = c.measureText(o.rot).width; rr(c, x + 18, y + 18, tw2 + 40, 50, 25); c.fill(); tx(c, o.rot, x + 38, y + 53, 28, "#fff", 900); }
    return y + hgt;
  }
  function legenda(c, y){
    var x = 64; NV.forEach(function(v){ c.fillStyle = v.c; c.beginPath(); c.arc(x + 14, y - 10, 13, 0, 7); c.fill(); tx(c, v.n, x + 38, y, 28, "#fff", 800); x += 70 + c.measureText(v.n).width + 30; });
    c.strokeStyle = "#ffb35c"; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + 44, y - 10); c.stroke(); tx(c, "rio descendo barro", x + 56, y, 26, "rgba(255,255,255,.8)", 700);
  }
  var AVISO_AGUA = "Estimativa do app a partir da chuva, das ondas e da maré. Não é boletim da CETESB. Para balneabilidade, consulte a CETESB.";

  /* ---------- modelos ---------- */
  var M = {};
  M.mar = { nome: "Mar de hoje", ic: "wave", tema: "mar", pode: function(){ return !!(st() && st().weather); },
    texto: function(op){ var r = resumoDia(op.dia || 0); return frase(r.nota, op.dia || 0) + " (Ubatuba, " + dataTxt(dia0(op.dia || 0)) + ")."; },
    fazer: function(o, op){
      var c = o.c, off = op.dia || 0, r = resumoDia(off), y = topo(o, frase(r.nota, off), dataTxt(dia0(off)).replace(/^./, function(a){ return a.toUpperCase(); }) + " · " + ((CFPrev.place() || {}).nome || "Ubatuba"));
      y += 10;
      if(n(r.nota)){ caixa(c, 64, y, W - 128, 270); anel(c, 220, y + 135, 98, r.nota); tx(c, "Nota da pesca", 370, y + 88, 30, "rgba(255,255,255,.66)", 700); tx(c, txtNota(r.nota), 370, y + 160, 76, corNota(r.nota), 900);
        tx(c, r.jan ? "Melhor horário: " + hh(r.jan.ini) + (r.jan.fim < dia0(off + 1) ? " às " + hh(r.jan.fim) : " em diante") : r.notaH ? "Melhor hora: " + hh(r.notaH) : "", 370, y + 216, 30, "#fff", 700); y += 300; }
      var bw = (W - 128 - 24) / 2;
      bloco(c, 64, y, bw, 176, "Vento", n(r.vMax) ? Math.round(r.vMax) + " km/h" : "--", (r.dir !== null ? "de " + rosa(r.dir) : "") + (n(r.rMax) ? " · rajadas " + Math.round(r.rMax) : ""));
      bloco(c, 64 + bw + 24, y, bw, 176, "Ondas", n(r.oMax) ? fmtNum(r.oMax, 1) + " m" : "--", n(r.agua) ? "água a " + Math.round(r.agua) + " °C" : "");
      y += 196;
      var mt = r.mares.map(function(x){ return (x.tipo === "alta" ? "cheia " : "seca ") + hm(x.t); });
      bloco(c, 64, y, bw, 176, "Maré", mt[0] || "--", mt.slice(1, 3).join(" · "));
      var f = fase(dia0(off) + 21 * 3600000), ml = CFPrev.moon(new Date(dia0(off) + 21 * 3600000));
      bloco(c, 64 + bw + 24, y, bw, 176, "Lua", Math.round(ml.illum * 100) + "%", ml.name.replace("Lua ", ""));
      lua(c, 64 + bw * 2 + 24 - 62, y + 62, 34, f);
      y += 196;
      if(y < 1360) bloco(c, 64, y, W - 128, 124, "Tempo", (n(r.tMin) ? Math.round(r.tMin) + "° a " + Math.round(r.tMax) + "°" : "--") + (r.chuva >= 1 ? " · chuva " + Math.round(r.chuva) + " mm" : " · sem chuva forte"), "");
      rodape(o, "Previsão do app Pesca CF com dados do Open-Meteo. Confira antes de sair e respeite os avisos da Marinha.");
    } };

  M.agua = { nome: "Água das praias", ic: "drop", tema: "agua", precisa: carregarAgua, pode: function(){ return !!(agua() && agua()._A && agua()._A.dados); },
    texto: function(){ return "Como está a água das praias de Ubatuba hoje (estimativa pela chuva, não é boletim da CETESB)."; },
    fazer: function(o){
      var c = o.c, l = avaliar(Date.now()), suj = l.filter(function(a){ return a.nv >= 1; }).length;
      var y = topo(o, suj ? "Água das praias: " + suj + " com água turva" : "Água das praias: limpa na maioria", "Ubatuba · " + dataTxt(Date.now()) + " · estimativa pela chuva");
      y = desenharMapa(c, 100, y, W - 200, l) + 58;
      legenda(c, y); y += 44;
      var ord = l.slice().sort(function(a, b){ return b.risco - a.risco; }), col = (W - 128 - 24) / 2;
      ord.slice(0, 4).forEach(function(a, i){
        var x = 64 + (i % 2) * (col + 24), yy = y + Math.floor(i / 2) * 54;
        c.fillStyle = NV[a.nv].c; c.beginPath(); c.arc(x + 12, yy + 18, 11, 0, 7); c.fill();
        c.font = "800 27px sans-serif"; var nm = PRAIAS_AGUA[a.i].n.split(" e ")[0]; tx(c, nm, x + 34, yy + 28, 27, "#fff", 800);
        tx(c, NV[a.nv].n.toLowerCase(), x + col - 4, yy + 28, 25, NV[a.nv].c, 800, "right");
      });
      y += 2 * 54 + 16;
      var rios = l.filter(function(a){ return a.c48 >= 3 && PRAIAS_AGUA[a.i].rio.indexOf("Rio") === 0; }).sort(function(a, b){ return b.c48 - a.c48; }).slice(0, 2);
      if(rios.length) par(c, "Chuva na serra em 48 h: " + rios.map(function(a){ return PRAIAS_AGUA[a.i].rio + " " + Math.round(a.c48) + " mm"; }).join(" · "), 64, y, W - 128, 26, "#ffcf8f", 700, 34, 2);
      rodape(o, AVISO_AGUA);
    } };

  M.chuva = { nome: "Choveu na serra", ic: "rain", tema: "agua", precisa: carregarAgua,
    pode: function(){ return avaliar(Date.now()).some(function(a){ return a.c48 >= 15; }); },
    texto: function(){ var l = avaliar(Date.now()), mx = Math.max.apply(null, l.map(function(a){ return a.c48; }).concat([0])); return "Choveu " + Math.round(mx) + " mm na serra em Ubatuba: água turva nas praias perto dos rios (estimativa, não é boletim da CETESB)."; },
    fazer: function(o){
      var c = o.c, l = avaliar(Date.now()), ord = l.slice().sort(function(a, b){ return b.c48 - a.c48; }), mx = ord[0] ? ord[0].c48 : 0;
      var lim = Math.max.apply(null, l.map(function(a){ return a.limpaEm || 0; }).concat([0]));
      var y = topo(o, "Choveu " + Math.round(mx) + " mm na serra", lim > 0 ? "A água deve limpar em uns " + Math.max(1, Math.round(lim / 24)) + " dia" + (Math.round(lim / 24) > 1 ? "s" : "") : "A água já deve estar limpando");
      y = desenharMapa(c, 140, y, W - 280, l, { nomes: false }) + 50;
      tx(c, "Rios que mais descem barro", 64, y, 34, "#fff", 900); y += 24;
      ord.filter(function(a){ return PRAIAS_AGUA[a.i].rio.indexOf("Rio") === 0; }).slice(0, 3).forEach(function(a){
        var Pr = PRAIAS_AGUA[a.i]; caixa(c, 64, y, W - 128, 76);
        tx(c, Pr.rio, 92, y + 48, 30, "#fff", 800); tx(c, Math.round(a.c48) + " mm · " + Pr.n.split(" e ")[0], W - 92, y + 48, 27, "#ffcf8f", 800, "right"); y += 90;
      });
      rodape(o, AVISO_AGUA);
    } };

  M.antes = { nome: "Antes e depois", ic: "clock", tema: "agua", precisa: carregarAgua,
    pode: function(){ var l = avaliar(Date.now()); return l.some(function(a){ return a.nv >= 1; }) && avaliar(Date.now() + 48 * 3600000).length > 0; },
    texto: function(){ return "A água das praias de Ubatuba hoje e daqui a 2 dias (estimativa pela chuva, não é boletim da CETESB)."; },
    fazer: function(o){
      var c = o.c, a = avaliar(Date.now()), b = avaliar(Date.now() + 48 * 3600000), na = a.filter(function(x){ return x.nv; }).length, nb = b.filter(function(x){ return x.nv; }).length;
      var y = topo(o, nb < na ? "A água está limpando" : "Água turva nos próximos dias", "Hoje: " + na + " praia" + (na === 1 ? "" : "s") + " turva" + (na === 1 ? "" : "s") + "  →  em 2 dias: " + nb);
      y = desenharMapa(c, 260, y, W - 520, a, { nomes: false, rot: "Hoje" }) + 24;
      y = desenharMapa(c, 260, y, W - 520, b, { nomes: false, rot: dataTxt(Date.now() + 48 * 3600000).split(",")[0].replace(/^./, function(z){ return z.toUpperCase(); }) }) + 50;
      legenda(c, Math.min(y, 1478));
      rodape(o, AVISO_AGUA);
    } };

  M.alerta = { nome: "Alerta do mar", ic: "alert", tema: "alerta", pode: function(){ return alertas().length > 0; },
    texto: function(){ var a = alertas()[0]; return "Atenção, pescador: " + (a ? a.tit : "mudança no mar") + ". Avise quem vai pescar."; },
    fazer: function(o){
      var c = o.c, l = alertas(), y = topo(o, "Atenção, pescador", "Avise quem vai pescar em Ubatuba");
      c.fillStyle = "#ff6b6b"; c.beginPath(); c.moveTo(W - 160, 380); c.lineTo(W - 90, 500); c.lineTo(W - 230, 500); c.closePath(); c.fill(); tx(c, "!", W - 160, 488, 80, "#2a1014", 900, "center");
      l.forEach(function(a){
        var fz = l.length === 1 ? 38 : 30; c.font = "600 " + fz + "px sans-serif"; var lin = quebra(c, a.txt, W - 200).slice(0, 7), h = 110 + lin.length * (fz + 10);
        caixa(c, 64, y, W - 128, h, a.n >= 2 ? "rgba(255,90,80,.18)" : "rgba(242,196,90,.14)");
        c.fillStyle = a.n >= 2 ? "#ff6b6b" : "#f2c45a"; rr(c, 64, y, 12, h, 6); c.fill();
        par(c, a.tit, 104, y + 58, W - 200, 38, "#fff", 900, 44, 2);
        lin.forEach(function(t, i){ tx(c, t, 104, y + 108 + i * (fz + 10), fz, "rgba(255,255,255,.82)", 600); });
        y += h + 24;
      });
      rodape(o, "Na dúvida, não saia. Siga os avisos da Marinha e da Defesa Civil.");
    } };

  M.tainha = { nome: "Corrida da tainha", ic: "fish", tema: "mar", pode: function(){ return !!tainha(); },
    texto: function(){ return "Corrida da tainha provável em Ubatuba! Previsão do app Pesca CF."; },
    fazer: function(o){
      var c = o.c, t = tainha(), y = topo(o, t ? t.tit : "Corrida da tainha", "Ubatuba · " + dataTxt(Date.now()));
      return desenhoPeixe("tainha", 760).then(function(im){
        if(im) c.drawImage(im, 160, y - 40, 760, 760);
        y += 700; par(c, t ? t.txt : "", 64, y, W - 128, 36, "#fff", 600, 48, 7);
        rodape(o, "Previsão pela frente fria e pela temperatura da água. Pesque dentro das regras da época.");
      });
    } };

  M.semana = { nome: "Lua e maré da semana", ic: "moon", tema: "noite", pode: function(){ return !!(st() && st().weather); },
    texto: function(){ return "Lua, maré e pesca da semana em Ubatuba. Salve pra consultar!"; },
    fazer: function(o){
      var c = o.c, y = topo(o, "Lua e maré da semana", "Ubatuba · salve pra consultar");
      for(var d = 0; d < 7; d++){
        var r = resumoDia(d), a = dia0(d), f = fase(a + 21 * 3600000), dd = new Date(a), hgt = 132;
        caixa(c, 64, y, W - 128, hgt - 12, d ? "rgba(255,255,255,.06)" : "rgba(255,209,102,.13)");
        tx(c, (d ? DIAS[dd.getDay()].slice(0, 3) : "hoje").toUpperCase(), 92, y + 52, 28, d ? "#fff" : "#ffd166", 900);
        tx(c, dd.getDate() + "/" + (dd.getMonth() + 1), 92, y + 90, 24, "rgba(255,255,255,.6)", 700);
        lua(c, 252, y + 60, 34, f);
        var al = r.mares.filter(function(x){ return x.tipo === "alta"; }).map(function(x){ return hm(x.t); }), bx = r.mares.filter(function(x){ return x.tipo !== "alta"; }).map(function(x){ return hm(x.t); });
        tx(c, "Cheia " + (al.join(" · ") || "--"), 316, y + 50, 27, "#fff", 800);
        tx(c, "Seca " + (bx.join(" · ") || "--"), 316, y + 88, 27, "rgba(255,255,255,.72)", 700);
        if(n(r.nota)){ c.fillStyle = corNota(r.nota); rr(c, W - 250, y + 32, 162, 56, 28); c.fill(); tx(c, txtNota(r.nota), W - 169, y + 70, 27, "#04131a", 900, "center"); }
        else tx(c, "sem previsão", W - 92, y + 70, 22, "rgba(255,255,255,.45)", 700, "right");
        y += hgt;
      }
      rodape(o, "Marés calculadas pelo app (aproximadas). Nota da pesca pela maré, lua, mar e vento.");
    } };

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
  function fotoGrande(o, im, pid, y0, alt){
    var c = o.c;
    if(im){ capa(c, im, 0, 0, W, alt); var g = c.createLinearGradient(0, alt - 420, 0, alt); g.addColorStop(0, "rgba(6,23,30,0)"); g.addColorStop(1, o.T[1]); c.fillStyle = g; c.fillRect(0, alt - 420, W, 420); var g2 = c.createLinearGradient(0, 0, 0, 330); g2.addColorStop(0, "rgba(0,0,0,.55)"); g2.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g2; c.fillRect(0, 0, W, 330); return Promise.resolve(); }
    return desenhoPeixe(pid, 820).then(function(d){ if(d) c.drawImage(d, 130, y0, 820, 820); });
  }
  M.trofeu = { nome: "Troféu", ic: "trophy", tema: "ouro", pode: function(){ return capturas().length > 0; },
    opcoes: [["lugar", "Mostrar o nome do lugar"]],
    texto: function(op){ var k = escolherCaptura(op); return k ? "Olha o " + nomePeixe(k.c).toLowerCase() + " que eu peguei!" : "Minha pescaria"; },
    fazer: function(o, op){
      var c = o.c, k = escolherCaptura(op); if(!k) return;
      var pid = pidDe(k.c), pr = primeiras(), ord = Object.keys(pr).sort(function(a, b){ return pr[a] - pr[b]; }), nE = pid ? ord.indexOf(pid) + 1 : 0;
      return fotoCaptura(k).then(function(im){
        return fotoGrande(o, im, pid, 300, 1130).then(function(){
          if(!im){ topo(o, "", ""); }
          else { if(LOGO) c.drawImage(LOGO, 64, 168, 104, 104); tx(c, "CASAL FIRMINO", 186, 212, 30, "#f1e3c4", 600, "left", "'CF Cinzel', serif"); }
          var y = 1130;
          if(nE){ c.fillStyle = "#f2c45a"; rr(c, 64, y - 66, 0, 0, 0); c.font = "900 28px sans-serif"; var et = "ESPÉCIE Nº " + nE + " DA COLEÇÃO", ew = c.measureText(et).width + 48; rr(c, 64, y - 70, ew, 52, 26); c.fill(); tx(c, et, 88, y - 34, 28, "#2a1a06", 900); }
          y = par(c, (k.c.qtd > 1 ? k.c.qtd + " × " : "") + nomePeixe(k.c), 64, y + 70, W - 128, 86, "#fff", 900, 92, 2);
          var med = [k.c.peso ? fmtNum(k.c.peso, 2) + " kg" : "", k.c.tam ? fmtNum(k.c.tam) + " cm" : ""].filter(Boolean).join(" · ");
          if(med) tx(c, med, 64, y + 30, 54, "#f2c45a", 900), y += 74;
          y = par(c, [lugarTxt(k.r, op), longDate(k.r.data)].filter(Boolean).join(" · "), 64, y + 26, W - 128, 32, "rgba(255,255,255,.8)", 700, 42, 2);
          var cd = condTxt(k.r); if(cd) par(c, cd, 64, y + 10, W - 128, 28, "#8fd9cb", 700, 38, 2);
          if(k.c.quem) tx(c, "Pescado por " + k.c.quem, 64, 1560, 28, "rgba(255,255,255,.7)", 700);
          rodape(o);
        });
      });
    } };

  function recordes(){
    var R = {}; capturas().forEach(function(k){ var p = pidDe(k.c), v = +k.c.peso || 0; if(!p || !v) return; if(!R[p] || v > R[p].v) R[p] = { v: v, k: k }; });
    return Object.keys(R).map(function(p){ return { pid: p, v: R[p].v, k: R[p].k }; }).sort(function(a, b){ return (b.k.r.ts || 0) - (a.k.r.ts || 0); });
  }
  M.recorde = { nome: "Recorde pessoal", ic: "medal", tema: "ouro", pode: function(){ return recordes().length > 0; },
    texto: function(op){ var r = recordes()[0]; return r ? "Meu maior " + CFPeixes.porId[r.pid].nome.toLowerCase() + ": " + fmtNum(r.v, 2) + " kg!" : ""; },
    fazer: function(o){
      var c = o.c, r = recordes()[0]; if(!r) return;
      var y = topo(o, "Meu maior " + CFPeixes.porId[r.pid].nome.toLowerCase(), "Recorde pessoal · " + brDate(r.k.r.data));
      return fotoCaptura(r.k).then(function(im){
        if(im){ c.save(); c.beginPath(); c.arc(W / 2, y + 330, 300, 0, 7); c.clip(); capa(c, im, W / 2 - 300, y + 30, 600, 600); c.restore(); c.strokeStyle = "#f2c45a"; c.lineWidth = 14; c.beginPath(); c.arc(W / 2, y + 330, 306, 0, 7); c.stroke(); return null; }
        return desenhoPeixe(r.pid, 640).then(function(d){ if(d) c.drawImage(d, W / 2 - 320, y + 10, 640, 640); });
      }).then(function(){
        y += 700;
        c.fillStyle = "#f2c45a"; c.beginPath(); c.arc(W / 2, y + 40, 80, 0, 7); c.fill(); c.fillStyle = "#8a6216"; c.beginPath(); c.arc(W / 2, y + 40, 62, 0, 7); c.fill();
        tx(c, "1º", W / 2, y + 62, 58, "#ffe9a8", 900, "center");
        tx(c, fmtNum(r.v, 2) + " kg", W / 2, y + 230, 110, "#fff", 900, "center");
        var x = r.k.c.tam ? fmtNum(r.k.c.tam) + " cm · " : ""; tx(c, x + lugarTxt(r.k.r, {}), W / 2, y + 290, 32, "rgba(255,255,255,.75)", 700, "center");
        rodape(o);
      });
    } };

  M.colecao = { nome: "Minha coleção", ic: "fish", tema: "mar", pode: function(){ return Object.keys(colecaoPids()).length > 0; },
    texto: function(){ var t = Object.keys(colecaoPids()).length; return "Já peguei " + t + " dos " + CFPeixes.lista.length + " peixes de Ubatuba. E você?"; },
    fazer: function(o){
      var c = o.c, tem = colecaoPids(), L = CFPeixes.lista.slice().sort(function(a, b){ return (tem[b.id] ? 1 : 0) - (tem[a.id] ? 1 : 0); }), t = Object.keys(tem).length;
      var y = topo(o, "Já peguei " + t + " de " + L.length + " peixes", "Minha coleção de Ubatuba · e você?");
      var cols = 8, cel = (W - 128) / cols, rows = Math.ceil(L.length / cols), y0 = y;
      if(y0 + rows * cel > 1480) cel = (1480 - y0) / rows;
      var x0 = (W - cel * cols) / 2;
      return Promise.all(L.map(function(p){ return desenhoPeixe(p.id, 150); })).then(function(ims){
        L.forEach(function(p, i){
          var x = x0 + (i % cols) * cel, yy = y0 + Math.floor(i / cols) * cel, ok = !!tem[p.id];
          c.fillStyle = ok ? "rgba(67,197,176,.22)" : "rgba(255,255,255,.04)"; rr(c, x + 4, yy + 4, cel - 8, cel - 8, 18); c.fill();
          if(ims[i]){ c.save(); c.globalAlpha = ok ? 1 : 0.3; if(!ok) c.filter = "grayscale(1) brightness(.6)"; c.drawImage(ims[i], x + 8, yy + 8, cel - 16, cel - 16); c.restore(); }
          if(ok){ c.strokeStyle = "#43C5B0"; c.lineWidth = 3; rr(c, x + 4, yy + 4, cel - 8, cel - 8, 18); c.stroke(); }
        });
        rodape(o, "Desenhos do app. Cada espécie que você pesca e registra entra colorida na coleção.");
      });
    } };

  function ultimoLugar(){
    try{ var E = CF.conquistas.estado(), l = Object.keys(E).map(function(k){ return E[k]; }).filter(function(e){ return e.nivel > 0; }); l.sort(function(a, b){ return String(b.ini).localeCompare(String(a.ini)); }); return l[0] || null; }catch(e){ return null; }
  }
  var NIVEL = [["", "#56656b"], ["Bronze", "#c98b4f"], ["Prata", "#cfd8dc"], ["Ouro", "#f2c45a"]];
  M.lugar = { nome: "Lugar desbloqueado", ic: "flag", tema: "ouro", pode: function(){ return !!ultimoLugar(); },
    texto: function(op){ var e = op.e || ultimoLugar(); return e ? "Desbloqueei " + e.L.n.split(" e ")[0] + " (" + NIVEL[e.nivel][0].toLowerCase() + ") no app Pesca CF!" : ""; },
    fazer: function(o, op){
      var c = o.c, e = op.e || ultimoLugar(); if(!e) return;
      var R; try{ R = CF.conquistas.resumo(); }catch(er){ R = null; }
      var y = topo(o, "Desbloqueei " + e.L.n.split(" e ")[0], (e.L.tipo === "praia" ? "Praia" : "Pesqueiro") + " · " + (e.L.reg ? e.L.reg + " de Ubatuba" : "Ubatuba"));
      var cx = W / 2, cy = y + 330, cor = NIVEL[e.nivel][1];
      c.fillStyle = "rgba(255,255,255,.06)"; c.beginPath(); c.arc(cx, cy, 290, 0, 7); c.fill();
      c.fillStyle = cor; c.beginPath(); for(var i = 0; i < 12; i++){ var a = i * Math.PI / 6, r = i % 2 ? 210 : 250; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill();
      c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.arc(cx, cy, 170, 0, 7); c.fill();
      tx(c, NIVEL[e.nivel][0].toUpperCase(), cx, cy + 24, 66, "#fff", 900, "center", "'CF Cinzel', serif");
      y = cy + 360;
      var ps = Object.keys(e.peixes || {}).map(function(p){ return CFPeixes.porId[p] ? CFPeixes.porId[p].nome : p; });
      bloco(c, 64, y, (W - 152) / 2, 190, "Visitas", String(e.vis), e.ini ? "desde " + brDate(e.ini) : "");
      bloco(c, 64 + (W - 152) / 2 + 24, y, (W - 152) / 2, 190, "Peixes aqui", String(e.qtd), ps.slice(0, 2).join(", "));
      if(R) tx(c, R.desbl + " de " + R.total + " lugares de Ubatuba desbloqueados", W / 2, y + 262, 30, "rgba(255,255,255,.75)", 700, "center");
      rodape(o);
    } };

  function statMes(ref){
    var l = regsMes(ref), s = { regs: l.length, peixes: 0, esp: {}, dias: {}, melhor: null, maior: null, quem: {} };
    l.forEach(function(r){
      var t = totalPeixes(r); s.peixes += t; s.dias[r.data] = 1; if(!s.melhor || t > totalPeixes(s.melhor)) s.melhor = r;
      (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p) s.esp[p] = (s.esp[p] || 0) + (+c.qtd || 1); if(c.peso && (!s.maior || +c.peso > +s.maior.peso)) s.maior = c; if(c.quem) s.quem[c.quem] = (s.quem[c.quem] || 0) + (+c.qtd || 1); });
    });
    return s;
  }
  function refMes(){ var a = Date.now(); if(regsMes(a).length) return a; var d = new Date(); d.setDate(0); return d.getTime(); }
  M.mes = { nome: "Resumo do mês", ic: "calendar", tema: "mar", pode: function(){ return statMes(refMes()).regs > 0; },
    texto: function(){ var s = statMes(refMes()); return "Meu " + mesNome(refMes()) + " de pesca: " + s.regs + " pescarias e " + s.peixes + " peixes!"; },
    fazer: function(o){
      var c = o.c, ref = refMes(), s = statMes(ref), ne = Object.keys(s.esp).length, top = Object.keys(s.esp).sort(function(a, b){ return s.esp[b] - s.esp[a]; })[0];
      var y = topo(o, "Meu " + mesNome(ref) + " de pesca", "Resumo do mês em Ubatuba");
      var bw = (W - 152) / 2;
      bloco(c, 64, y, bw, 200, "Pescarias", String(s.regs), Object.keys(s.dias).length + " dias no mar");
      bloco(c, 88 + bw, y, bw, 200, "Peixes", String(s.peixes), ne + " espécie" + (ne === 1 ? "" : "s"), "#43C5B0"); y += 224;
      if(s.maior) bloco(c, 64, y, W - 128, 200, "Maior peixe", nomePeixe(s.maior) + " · " + fmtNum(s.maior.peso, 2) + " kg", s.maior.quem ? "pescado por " + s.maior.quem : "", "#f2c45a"), y += 224;
      if(top) bloco(c, 64, y, W - 128, 200, "O que mais saiu", CFPeixes.porId[top].nome, s.esp[top] + " peixe" + (s.esp[top] > 1 ? "s" : "")), y += 224;
      if(s.melhor) bloco(c, 64, y, W - 128, 200, "Melhor dia", brDate(s.melhor.data) + " · " + totalPeixes(s.melhor) + " peixes", s.melhor.local ? regiao(s.melhor.lat || -23.45, s.melhor.lon || -45.07) : "");
      return desenhoPeixe(top, 300).then(function(d){ if(d && y < 1200) c.drawImage(d, W - 360, 1220, 300, 300); rodape(o); });
    } };

  M.duelo = { nome: "Duelo da dupla", ic: "users", tema: "noite", pode: function(){ var d = dupla(); if(d.length < 2) return false; var s = statMes(refMes()); return (s.quem[d[0]] || 0) + (s.quem[d[1]] || 0) > 0; },
    texto: function(){ var d = dupla(), s = statMes(refMes()); return d[0] + " " + (s.quem[d[0]] || 0) + " × " + (s.quem[d[1]] || 0) + " " + d[1] + " em " + mesNome(refMes()) + ". Quem pesca mais aí?"; },
    fazer: function(o){
      var c = o.c, d = dupla(), s = statMes(refMes()), a = s.quem[d[0]] || 0, b = s.quem[d[1]] || 0;
      var y = topo(o, "Duelo de " + mesNome(refMes()), "Quem pescou mais peixes no mês");
      var cy = y + 360;
      [[d[0], a, W / 4], [d[1], b, W * 3 / 4]].forEach(function(p){
        var lid = a !== b && p[1] === Math.max(a, b);
        c.fillStyle = lid ? "rgba(255,209,102,.16)" : "rgba(255,255,255,.06)"; rr(c, p[2] - 220, cy - 260, 440, 560, 40); c.fill();
        if(lid){ c.fillStyle = "#ffd166"; c.beginPath(); var x = p[2], yy = cy - 300; c.moveTo(x - 70, yy + 40); c.lineTo(x - 70, yy - 20); c.lineTo(x - 35, yy + 10); c.lineTo(x, yy - 40); c.lineTo(x + 35, yy + 10); c.lineTo(x + 70, yy - 20); c.lineTo(x + 70, yy + 40); c.closePath(); c.fill(); }
        tx(c, String(p[1]), p[2], cy + 80, 220, lid ? "#ffd166" : "#fff", 900, "center");
        par(c, p[0], p[2], cy + 200, 400, 46, "#fff", 900, 52, 2, "center");
      });
      tx(c, "×", W / 2, cy + 40, 90, "rgba(255,255,255,.5)", 900, "center");
      tx(c, a === b ? "Empate! Ainda dá tempo de virar." : "Bora pescar pra desempatar?", W / 2, cy + 420, 34, "rgba(255,255,255,.8)", 700, "center");
      rodape(o, "Monte o seu duelo: registre as pescarias com a sua dupla no app.");
    } };

  function tConvite(op){ var t = dia0(op.dia === undefined ? 1 : op.dia) + (op.hora === undefined ? 6 : op.hora) * 3600000; return t; }
  M.convite = { nome: "Convite de pescaria", ic: "chat", tema: "mar", pode: function(){ return !!(st() && st().weather); },
    campos: true,
    texto: function(op){ var t = tConvite(op); return "Bora pescar " + nomeDia(op.dia === undefined ? 1 : op.dia) + " às " + hh(t) + (op.onde ? " em " + op.onde : "") + "?"; },
    fazer: function(o, op){
      var c = o.c, t = tConvite(op), cd = {}; try{ cd = CFPrev.conditions(t) || {}; }catch(e){}
      var y = topo(o, "Bora pescar " + nomeDia(op.dia === undefined ? 1 : op.dia) + " às " + hh(t) + "?", (op.onde || ((CFPrev.place() || {}).nome) || "Ubatuba") + " · " + dataTxt(t));
      if(n(cd.nota)){ caixa(c, 64, y, W - 128, 270); anel(c, 220, y + 135, 98, cd.nota); tx(c, "Previsão para a hora", 370, y + 100, 30, "rgba(255,255,255,.66)", 700); tx(c, txtNota(cd.nota), 370, y + 175, 76, corNota(cd.nota), 900); y += 300; }
      var bw = (W - 152) / 2;
      bloco(c, 64, y, bw, 196, "Vento", n(cd.vento) ? Math.round(cd.vento) + " km/h" : "--", cd.ventoDir ? "de " + String(cd.ventoDir).split(" ")[0] : "");
      bloco(c, 88 + bw, y, bw, 196, "Ondas", n(cd.onda) ? fmtNum(cd.onda, 1) + " m" : "--", n(cd.agua) ? "água a " + Math.round(cd.agua) + " °C" : ""); y += 220;
      bloco(c, 64, y, bw, 196, "Maré", cd.mare ? String(cd.mare).split(" ")[0] : "--", String(cd.mare || "").split(" ").slice(1).join(" "));
      bloco(c, 88 + bw, y, bw, 196, "Lua", cd.lua ? cd.lua.replace("Lua ", "") : "--", n(cd.luaIlum) ? cd.luaIlum + "% iluminada" : ""); y += 240;
      tx(c, "Responde aí: vai ou não vai?", W / 2, y + 40, 40, "#fff", 900, "center");
      rodape(o, "Previsão do app Pesca CF. Confira de novo antes de sair.");
    } };

  M.agora = { nome: "Pescando agora", ic: "rod", tema: "mar", pode: function(){ return !!(st() && st().weather); },
    texto: function(){ return "Pescando agora em Ubatuba!"; },
    fazer: function(o){
      var c = o.c, t = Date.now(), cd = {}; try{ cd = CFPrev.conditions(t) || {}; }catch(e){}
      var pl = CFPrev.place() || { lat: -23.45, lon: -45.07 }, u = null; try{ u = JSON.parse(localStorage.getItem("cf_ult_pos") || "null"); }catch(e){}
      var reg = u && n(u.la) ? regiao(u.la, u.lo) : regiao(pl.lat, pl.lon);
      var y = topo(o, "Pescando agora", reg + " · " + hm(t));
      c.strokeStyle = "rgba(67,197,176,.5)"; for(var k = 1; k <= 3; k++){ c.lineWidth = 8 - k * 2; c.beginPath(); c.arc(W / 2, y + 230, 60 * k, 0, 7); c.stroke(); }
      c.fillStyle = "#43C5B0"; c.beginPath(); c.arc(W / 2, y + 230, 34, 0, 7); c.fill();
      y += 470;
      var bw = (W - 152) / 2;
      bloco(c, 64, y, bw, 196, "Maré", cd.mare ? String(cd.mare).split(" ")[0] : "--", String(cd.mare || "").split(" ").slice(1).join(" "));
      bloco(c, 88 + bw, y, bw, 196, "Vento", n(cd.vento) ? Math.round(cd.vento) + " km/h" : "--", cd.ventoDir ? "de " + String(cd.ventoDir).split(" ")[0] : ""); y += 220;
      bloco(c, 64, y, bw, 196, "Ondas", n(cd.onda) ? fmtNum(cd.onda, 1) + " m" : "--", n(cd.agua) ? "água a " + Math.round(cd.agua) + " °C" : "");
      bloco(c, 88 + bw, y, bw, 196, "Lua", cd.lua ? cd.lua.replace("Lua ", "") : "--", n(cd.luaIlum) ? cd.luaIlum + "%" : "");
      rodape(o, "O lugar aparece só pela região: o seu ponto de pesca fica com você.");
    } };

  M.radio = { nome: "Rádio Costa Azul", ic: "wifi", tema: "radio", pode: function(){ return true; },
    texto: function(){ return "Ouvindo a Costa Azul FM 103.1, a rádio de Ubatuba e região, no app Pesca CF."; },
    fazer: function(o){
      var c = o.c, y = topo(o, "Ouvindo a Costa Azul FM 103.1", "A rádio de Ubatuba e região, no app Pesca CF");
      return img(CF.radio && CF.radio.logo).then(function(im){
        var cx = W / 2, cy = y + 320;
        c.fillStyle = "rgba(79,179,255,.12)"; c.beginPath(); c.arc(cx, cy, 300, 0, 7); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, cy, 230, 0, 7); c.fill();
        if(im){ c.save(); c.beginPath(); c.arc(cx, cy, 220, 0, 7); c.clip(); capa(c, im, cx - 220, cy - 220, 440, 440); c.restore(); }
        c.fillStyle = "#4fb3ff"; for(var i = 0; i < 24; i++){ var hb = 30 + Math.abs(Math.sin(i * 1.7)) * 90; rr(c, 90 + i * 38, cy + 400 - hb / 2, 20, hb, 10); c.fill(); }
        tx(c, "@costaazulfm", cx, cy + 540, 46, "#fff", 900, "center");
        rodape(o);
      });
    } };

  var ORDEM = ["mar", "agua", "alerta", "chuva", "antes", "semana", "tainha", "trofeu", "recorde", "colecao", "lugar", "mes", "duelo", "convite", "agora", "radio"];

  /* ---------- geração ---------- */
  function preparar(){ return LOGO ? Promise.resolve() : svg(LOGO_CF, 256).then(function(i){ LOGO = i; }); }
  function fontes(){ try{ return Promise.all([document.fonts.load("600 30px 'CF Cinzel'"), document.fonts.load("italic 700 30px 'CF Playfair'")]).catch(function(){}); }catch(e){ return Promise.resolve(); } }
  function gerar(tipo, op){
    var m = M[tipo]; if(!m) return Promise.reject("tipo");
    return Promise.all([preparar(), fontes(), mapaBase(), m.precisa ? m.precisa() : null]).then(function(){
      var o = base(m.tema);
      return Promise.resolve(m.fazer(o, op || {})).then(function(){ return o.cv.toDataURL("image/jpeg", 0.9); });
    });
  }
  function disponiveis(){ return ORDEM.filter(function(k){ try{ return M[k].pode(); }catch(e){ return false; } }); }

  /* ---------- folha ---------- */
  function opcoesHtml(){
    var m = M[S.tipo], op = S.op, h = "";
    if(S.tipo === "mar") h += "<div class='st-chips'>" + [0, 1, 2].map(function(d){ return "<button class='pchip" + ((op.dia || 0) === d ? " on" : "") + "' data-sto='dia:" + d + "'>" + nomeDia(d).replace(/^./, function(a){ return a.toUpperCase(); }) + "</button>"; }).join("") + "</div>";
    if(S.tipo === "convite"){
      var dd = op.dia === undefined ? 1 : op.dia, hr = op.hora === undefined ? 6 : op.hora;
      h += "<div class='st-chips'>" + [0, 1, 2, 3].map(function(d){ return "<button class='pchip" + (dd === d ? " on" : "") + "' data-sto='dia:" + d + "'>" + nomeDia(d).replace(/^./, function(a){ return a.toUpperCase(); }) + "</button>"; }).join("") + "</div>";
      h += "<div class='st-chips'>" + [5, 6, 7, 8, 15, 16, 17, 18].map(function(x){ return "<button class='pchip" + (hr === x ? " on" : "") + "' data-sto='hora:" + x + "'>" + x + "h</button>"; }).join("") + "</div>";
      h += "<input class='st-onde' id='stOnde' maxlength='40' placeholder='Onde? (ex.: Praia do Lázaro)' value='" + esc(op.onde || "") + "'>";
    }
    (m.opcoes || []).forEach(function(x){ h += "<div class='set-row'><div>" + x[1] + "<small>Se desligado, mostra só a região (Norte, Centro ou Sul).</small></div><label class='switch'><input type='checkbox' data-stck='" + x[0] + "'" + (op[x[0]] ? " checked" : "") + "><i></i></label></div>"; });
    return h;
  }
  function render(){
    var tipos = disponiveis(); if(tipos.indexOf(S.tipo) < 0) S.tipo = tipos[0];
    $("stTipos").innerHTML = tipos.map(function(k){ return "<button class='st-tipo" + (k === S.tipo ? " on" : "") + "' data-stt='" + k + "'>" + I(M[k].ic, "i-xs") + M[k].nome + "</button>"; }).join("");
    $("stOpc").innerHTML = opcoesHtml();
    var on = $("stTipos").querySelector(".on"); if(on && on.scrollIntoView) try{ on.scrollIntoView({ inline: "center", block: "nearest" }); }catch(e){}
    desenhar();
  }
  function desenhar(){
    var id = ++S.gerando; S.img = null;
    $("stPrev").innerHTML = "<div class='st-carr'>Montando o story…</div>";
    gerar(S.tipo, S.op).then(function(d){ if(id !== S.gerando) return; S.img = d; $("stPrev").innerHTML = "<img src='" + d + "' alt='Story'>"; }, function(){ if(id === S.gerando) $("stPrev").innerHTML = "<div class='st-carr'>Não deu para montar agora. Abra a previsão e tente de novo.</div>"; });
  }
  function legendaTxt(){ var t = ""; try{ t = M[S.tipo].texto(S.op); }catch(e){} return t + "\n\nApp grátis Pesca CF (Casal Firmino): " + SITE; }
  function enviar(onde){
    if(!S.img){ toast("Espere o story ficar pronto."); return; }
    haptic(10);
    var b64 = S.img.split(",")[1], tx = legendaTxt();
    if(onde === "gal"){
      if(APP && APP.salvarGaleria){ var r = APP.salvarGaleria(JSON.stringify({ fotos: [b64] })); toast(r && r.indexOf("ok") === 0 ? "Salvo na galeria." : "Não consegui salvar (" + r + ")."); }
      else { var a = document.createElement("a"); a.href = S.img; a.download = "pesca-cf-story.jpg"; a.click(); }
      return;
    }
    if(onde === "ig" && APP && APP.compartilharFotos){
      var r2 = APP.compartilharFotos(JSON.stringify({ texto: tx, fotos: [b64], pacote: "com.instagram.android" }));
      if(r2 && r2.indexOf("err") === 0) toast("Não consegui abrir o Instagram.");
      else toast("No Instagram, escolha Story. Dica: use a figurinha de link e cole " + SITE.replace("https://", ""));
      try{ navigator.clipboard.writeText(SITE); }catch(e){}
      return;
    }
    if(onde === "wa") toast("No WhatsApp, escolha Meu status ou o grupo da pesca.");
    enviarFotos([S.img], tx, onde === "wa");
  }
  function abrir(tipo, op){
    S.tipo = tipo || S.tipo || "mar"; S.op = op || {};
    if(tipo === "convite" && !S.op.onde) try{ S.op.onde = CFPrev.place().nome || ""; }catch(e){}
    openSheet("sheetStory"); render();
    if(M[S.tipo] && M[S.tipo].precisa) M[S.tipo].precisa().then(function(){ render(); });
    else carregarAgua().then(function(ok){ if(ok && $("sheetStory").classList.contains("show")) $("stTipos").innerHTML = disponiveis().map(function(k){ return "<button class='st-tipo" + (k === S.tipo ? " on" : "") + "' data-stt='" + k + "'>" + I(M[k].ic, "i-xs") + M[k].nome + "</button>"; }).join(""); });
  }

  /* cartão da tela inicial */
  function cardHome(){
    var home = $("screen-home"); if(!home) return;
    var card = $("stCard");
    if(!card){
      card = document.createElement("div"); card.id = "stCard"; card.className = "cf-card st-card";
      var ref = $("fxCard") || $("hojeCard"); if(ref) home.insertBefore(card, ref); else home.appendChild(card);
      card.addEventListener("click", function(e){ var b = e.target.closest("[data-sth]"); if(!b) return; haptic(8); abrir(b.getAttribute("data-sth")); });
    }
    var al = false; try{ al = M.alerta.pode(); }catch(e){}
    card.innerHTML = "<div class='st-top'><b>" + I("share") + "Mande pro grupo da pesca</b><em>stories prontos</em></div><div class='st-bts'>" +
      "<button data-sth='mar'>" + I("wave") + "<span>Mar de hoje</span></button>" +
      "<button data-sth='agua'>" + I("drop") + "<span>Água das praias</span></button>" +
      (al ? "<button data-sth='alerta' class='al'>" + I("alert") + "<span>Alerta</span></button>" : "<button data-sth='convite'>" + I("chat") + "<span>Convidar</span></button>") +
      "<button data-sth='semana'>" + I("grid") + "<span>Mais</span></button></div>";
  }

  function wire(){
    var f = $("sheetStory"); if(!f) return;
    f.addEventListener("click", function(e){
      var b;
      if((b = e.target.closest("[data-stt]"))){ haptic(6); S.tipo = b.getAttribute("data-stt"); S.op = S.tipo === "convite" ? { onde: (CFPrev.place() || {}).nome || "" } : {}; render(); return; }
      if((b = e.target.closest("[data-sto]"))){ var kv = b.getAttribute("data-sto").split(":"); S.op[kv[0]] = +kv[1]; $("stOpc").innerHTML = opcoesHtml(); desenhar(); return; }
      if(e.target.closest("#stIg")) enviar("ig"); else if(e.target.closest("#stWa")) enviar("wa"); else if(e.target.closest("#stOutros")) enviar("out"); else if(e.target.closest("#stGal")) enviar("gal");
    });
    f.addEventListener("change", function(e){ var k = e.target.getAttribute("data-stck"); if(k){ S.op[k] = e.target.checked; desenhar(); } });
    var tmr = 0; f.addEventListener("input", function(e){ if(e.target.id !== "stOnde") return; S.op.onde = e.target.value.trim(); clearTimeout(tmr); tmr = setTimeout(desenhar, 600); });
    document.addEventListener("click", function(e){ var b = e.target.closest("[data-story]"); if(!b) return; e.stopPropagation(); var t = b.getAttribute("data-story"), op = {}; if(b.hasAttribute("data-strid")) op.rid = b.getAttribute("data-strid"); abrir(t, op); }, true);
    cardHome();
    document.addEventListener("cf:aba", function(){ setTimeout(cardHome, 300); });
    setInterval(cardHome, 10 * 60000);
  }
  return { wire: wire, abrir: abrir, gerar: gerar, disponiveis: disponiveis, M: M, _S: S, cardHome: cardHome };
})();
CF.stories = Stories;
function wireStories(){ try{ Stories.wire(); }catch(e){} }
