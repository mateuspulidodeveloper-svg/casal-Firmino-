/* Stories para Instagram e status do WhatsApp (1080 x 1920). Cada modelo leva a marca do app e o QR Code de download. */
var Stories = (function(){
  var W = 1080, H = 1920;
  var SITE = "https://mateuspulidodeveloper-svg.github.io/casal-Firmino-/";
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
  function rodape(o, aviso, credito){
    var c = o.c, y = 1596;
    if(aviso){ c.fillStyle = "rgba(0,0,0,.32)"; rr(c, 64, y - 104, W - 128, 86, 22); c.fill(); par(c, aviso, 92, y - 68, W - 184, 22, "rgba(255,255,255,.78)", 600, 28, 2); }
    if(credito){ c.font = "600 19px sans-serif"; var nl = Math.min(2, quebra(c, credito, W - 160).length); par(c, credito, W / 2, (aviso ? y - 122 : y - 22) - (nl - 1) * 24, W - 160, 19, "rgba(255,255,255,.5)", 600, 24, 2, "center"); }
    var g = c.createLinearGradient(64, 0, W - 64, 0); g.addColorStop(0, "rgba(255,255,255,.13)"); g.addColorStop(1, "rgba(255,255,255,.05)");
    c.fillStyle = g; rr(c, 64, y, W - 128, 150, 75); c.fill();
    c.strokeStyle = "rgba(255,255,255,.14)"; c.lineWidth = 2; rr(c, 64, y, W - 128, 150, 75); c.stroke();
    c.fillStyle = o.T[3]; c.beginPath(); c.arc(139, y + 75, 58, 0, 7); c.fill();
    if(LOGO) c.drawImage(LOGO, 89, y + 25, 100, 100);
    tx(c, "Pesca CF", 220, y + 64, 44, "#fff", 900);
    tx(c, "app grátis de pesca em Ubatuba", 220, y + 104, 26, "rgba(255,255,255,.72)", 600);
    tx(c, "@firminocasal", W - 110, y + 64, 28, o.T[3], 900, "right");
    tx(c, "por @mateus_pulido", W - 110, y + 104, 22, "rgba(255,255,255,.55)", 700, "right");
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
  function fotoPeixe(pid){ var f = window.CFPeixesFotos && CFPeixesFotos[pid]; return f ? img(f) : desenhoPeixe(pid, 560); }
  function creditoPeixes(ids){
    var l = []; (ids || []).forEach(function(id){ var cr = CFPeixes.credito ? CFPeixes.credito(id) : null; if(cr && cr.autor && window.CFPeixesFotos && CFPeixesFotos[id]) l.push((CFPeixes.porId[id] ? CFPeixes.porId[id].nome + ": " : "") + cr.autor.replace(/\s+/g, " ").slice(0, 40) + " (" + (cr.licenca || "licença livre") + ")"); });
    return l.length ? "Foto " + l.join(" · ") + ", Wikimedia Commons" : "";
  }
  /* peixe recortado em cima de um palco com brilho e sombra */
  function palco(c, im, cx, cy, w, cor){
    if(!im) return;
    var g = c.createRadialGradient(cx, cy, 10, cx, cy, w * 0.62); g.addColorStop(0, cor || "rgba(242,196,90,.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, w * 0.62, 0, 7); c.fill();
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(cx, cy + w * 0.27, w * 0.36, w * 0.045, 0, 0, 7); c.fill();
    var h = w * im.height / im.width; c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 30; c.shadowOffsetY = 14; c.drawImage(im, cx - w / 2, cy - h / 2, w, h); c.restore();
  }
  function selo(c, txt, x, y, fundo, cor, al){
    c.font = "900 26px sans-serif"; var w = c.measureText(txt).width + 44, x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x;
    c.fillStyle = fundo; rr(c, x0, y, w, 50, 25); c.fill(); tx(c, txt, x0 + 22, y + 34, 26, cor, 900); return w;
  }
  function chipsLinha(c, l, x, y, max){
    var cx = x; l.filter(Boolean).forEach(function(t){ c.font = "800 27px sans-serif"; var w = c.measureText(t).width + 40; if(cx + w > x + max){ cx = x; y += 62; } c.fillStyle = "rgba(255,255,255,.1)"; rr(c, cx, y, w, 50, 25); c.fill(); tx(c, t, cx + 20, y + 34, 27, "#fff", 800); cx += w + 12; });
    return y + 62;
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
  function mixc(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgba(c, a){ return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + (a === undefined ? 1 : a) + ")"; }
  function paleta(h){ h = ((h % 24) + 24) % 24; for(var i = 0; i < KEYS.length - 1; i++){ var a = KEYS[i], b = KEYS[i + 1]; if(h >= a.h && h <= b.h){ var t = (h - a.h) / (b.h - a.h); t = t * t * (3 - 2 * t); return { sT: mixc(a.sT, b.sT, t), sB: mixc(a.sB, b.sB, t), wT: mixc(a.wT, b.wT, t), wB: mixc(a.wB, b.wB, t) }; } } return KEYS[0]; }
  function semente(k){ var x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var TAU = Math.PI * 2;
  function nuvem(c, x, y, w, cor, sombra){
    var h = w * 0.36, g = c.createLinearGradient(0, y - h, 0, y + h * 0.5); g.addColorStop(0, cor); g.addColorStop(1, sombra);
    c.fillStyle = g; c.beginPath();
    c.arc(x - w * 0.28, y, h * 0.55, 0, TAU); c.arc(x - w * 0.05, y - h * 0.35, h * 0.75, 0, TAU); c.arc(x + w * 0.22, y - h * 0.12, h * 0.6, 0, TAU); c.arc(x + w * 0.38, y + h * 0.08, h * 0.42, 0, TAU);
    c.rect(x - w * 0.28, y, w * 0.66, h * 0.5); c.fill("nonzero");
  }
  /* desenha o céu e o mar; ph de 0 a 1 é a fase da animação (o vídeo repete sem emenda) */
  function cena(c, W0, H0, E, ph){
    var P = paleta(E.h), HY = Math.round(H0 * 0.53), nub = Math.max(0, Math.min(1, (E.cloud || 0) / 100)), chuva = E.chuva ? 1 : 0;
    var cinza = [92, 104, 112], fosco = nub * 0.55 + chuva * 0.25 + (E.trov ? 0.2 : 0);
    var dia = E.h >= E.sr - 0.3 && E.h <= E.ss + 0.3, noite = E.h < E.sr - 0.6 || E.h > E.ss + 0.9;
    var escuro = noite ? 0.55 : 1;
    var sT = mixc(P.sT, mixc(cinza, [30, 36, 44], noite ? 1 : 0.2), Math.min(0.85, fosco)), sB = mixc(P.sB, mixc(cinza, [40, 46, 54], noite ? 1 : 0), Math.min(0.8, fosco));
    var g = c.createLinearGradient(0, 0, 0, HY); g.addColorStop(0, rgba(sT)); g.addColorStop(1, rgba(sB)); c.fillStyle = g; c.fillRect(0, 0, W0, HY + 2);
    /* estrelas e lua */
    if(noite){
      var vis = 1 - Math.min(0.9, nub * 1.1);
      for(var i = 0; i < 110; i++){ var sx = semente(i) * W0, sy = semente(i + 500) * HY * 0.85, tw = 0.45 + 0.55 * Math.sin(TAU * (ph * (1 + (i % 3)) + semente(i + 900))); c.fillStyle = "rgba(255,255,255," + (vis * Math.max(0.1, tw) * 0.85).toFixed(3) + ")"; var r = 2 + semente(i + 77) * 3.4; c.beginPath(); c.arc(sx, sy, r / 2, 0, TAU); c.fill(); }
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
    var nN = Math.round(nub * 9), dirv = (E.wdir || 0) < 180 ? -1 : 1, desl = Math.min(90, 20 + (E.vento || 0) * 3);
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
    for(var l = 0; l < 9; l++){
      var yl = HY + 30 + Math.pow(l, 1.45) * 34, al = amp * (0.5 + l * 0.22), fr = 0.006 / (1 + l * 0.25);
      c.strokeStyle = "rgba(255,255,255," + (0.07 + l * 0.012) + ")"; c.lineWidth = 2 + l * 0.5; c.beginPath();
      for(var x = 0; x <= W0; x += 12){ var y = yl + al * Math.sin(x * fr + TAU * ph * cic * (l % 2 ? 1 : -1) + l) + al * 0.35 * Math.sin(x * fr * 2.3 - TAU * ph * cic + l * 2); if(x) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke();
    }
    /* neblina */
    if(E.neblina){ for(var b = 0; b < 3; b++){ var by = HY - 140 + b * 90, gn = c.createLinearGradient(0, by - 80, 0, by + 80); gn.addColorStop(0, "rgba(230,236,240,0)"); gn.addColorStop(0.5, "rgba(230,236,240," + (0.32 - b * 0.06) + ")"); gn.addColorStop(1, "rgba(230,236,240,0)"); c.fillStyle = gn; c.save(); c.translate(Math.sin(TAU * (ph + b * 0.3)) * 40, 0); c.fillRect(-60, by - 80, W0 + 120, 160); c.restore(); } }
    /* chuva: as gotas caem e voltam ao topo (3 voltas por ciclo) */
    if(chuva){ var nd = Math.min(220, 60 + (E.mm || 0) * 50), inc = ((E.wdir || 0) < 180 ? -1 : 1) * Math.min(0.5, (E.vento || 0) / 60);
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
    var o = { vento: cd.vento, dir: vw("wind_direction_10m", ms), onda: cd.onda, nome: (CFPrev.place() || {}).nome || "Ubatuba" };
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
  function icone(c, tipo, x, y, s, cor, ang){
    c.save(); c.translate(x, y); c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = s * 0.11; c.lineCap = "round"; c.lineJoin = "round";
    if(tipo === "temp"){ c.beginPath(); c.arc(0, s * 0.28, s * 0.2, 0, TAU); c.fill(); rr(c, -s * 0.09, -s * 0.45, s * 0.18, s * 0.7, s * 0.09); c.stroke(); }
    else if(tipo === "vento"){ c.rotate((ang || 0) * Math.PI / 180); c.beginPath(); c.moveTo(0, -s * 0.45); c.lineTo(0, s * 0.45); c.stroke(); c.beginPath(); c.moveTo(0, s * 0.5); c.lineTo(-s * 0.22, s * 0.2); c.lineTo(s * 0.22, s * 0.2); c.closePath(); c.fill(); }
    else if(tipo === "onda"){ for(var i = 0; i < 2; i++){ c.beginPath(); for(var k = -s * 0.5; k <= s * 0.5; k += 2){ var yy = i * s * 0.3 - s * 0.1 + Math.sin(k / s * 7) * s * 0.1; if(k === -s * 0.5) c.moveTo(k, yy); else c.lineTo(k, yy); } c.stroke(); } }
    else if(tipo === "gota"){ c.beginPath(); c.moveTo(0, -s * 0.48); c.bezierCurveTo(s * 0.42, 0, s * 0.32, s * 0.42, 0, s * 0.42); c.bezierCurveTo(-s * 0.32, s * 0.42, -s * 0.42, 0, 0, -s * 0.48); c.fill(); }
    c.restore();
  }
  function marePontos(a){
    var M = []; try{ M = CFPrev.mares(); }catch(e){}
    var nivel = function(t){ for(var i = 0; i < M.length - 1; i++) if(t >= M[i].t && t <= M[i + 1].t){ var f = (t - M[i].t) / (M[i + 1].t - M[i].t); return M[i].nivel + (M[i + 1].nivel - M[i].nivel) * (1 - Math.cos(Math.PI * f)) / 2; } return null; };
    return { M: M.filter(function(x){ return x.t >= a && x.t < a + 86400000; }), nivel: nivel };
  }
  function graficoMare(c, x, y, w, h, off){
    var a = dia0(off), T = marePontos(a), pts = [], lo = 1e9, hi = -1e9;
    for(var t = a; t <= a + 86400000; t += 1800000){ var v = T.nivel(t); if(v !== null){ pts.push([t, v]); lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    tx(c, "MARÉ", x, y + 24, 22, "rgba(255,255,255,.6)", 800);
    if(pts.length < 4){ tx(c, "sem dados de maré", x + 110, y + 24, 22, "rgba(255,255,255,.5)", 700); return; }
    var X = function(t){ return x + (t - a) / 86400000 * w; }, Y = function(v){ return y + h - 20 - (v - lo) / Math.max(0.01, hi - lo) * (h - 66); };
    var gr = c.createLinearGradient(0, y + 30, 0, y + h); gr.addColorStop(0, "rgba(67,197,176,.45)"); gr.addColorStop(1, "rgba(67,197,176,0)");
    c.beginPath(); pts.forEach(function(p, i){ if(i) c.lineTo(X(p[0]), Y(p[1])); else c.moveTo(X(p[0]), Y(p[1])); }); c.lineTo(X(pts[pts.length - 1][0]), y + h); c.lineTo(X(pts[0][0]), y + h); c.closePath(); c.fillStyle = gr; c.fill();
    c.beginPath(); pts.forEach(function(p, i){ if(i) c.lineTo(X(p[0]), Y(p[1])); else c.moveTo(X(p[0]), Y(p[1])); }); c.strokeStyle = "#43C5B0"; c.lineWidth = 5; c.stroke();
    T.M.forEach(function(m){ var px = X(m.t), py = Y(m.nivel); c.fillStyle = "#fff"; c.beginPath(); c.arc(px, py, 7, 0, TAU); c.fill(); tx(c, (m.tipo === "alta" ? "cheia " : "seca ") + hm(m.t), Math.max(x + 50, Math.min(x + w - 50, px)), m.tipo === "alta" ? py - 16 : py + 34, 21, "#fff", 800, "center"); });
    if(!off){ var vn = T.nivel(Date.now()); if(vn !== null){ var nx = X(Date.now()); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(nx, y + 34); c.lineTo(nx, y + h); c.stroke(); c.setLineDash([]); c.fillStyle = "#ffd166"; c.beginPath(); c.arc(nx, Y(vn), 10, 0, TAU); c.fill(); } }
  }
  function linhaHoras(c, x, y, w, off, r){
    var a = dia0(off), h0 = 5, h1 = 19, X = function(ms){ var hh = (ms - a) / 3600000; return x + Math.max(0, Math.min(1, (hh - h0) / (h1 - h0))) * w; };
    tx(c, "MELHOR HORA", x, y + 24, 22, "rgba(255,255,255,.6)", 800);
    var txt = r.jan ? hh(r.jan.ini) + " às " + (r.jan.fim < dia0(off + 1) ? hh(r.jan.fim) : "fim do dia") : r.notaH ? "por volta das " + hh(r.notaH) : "sem janela boa";
    tx(c, txt, x + w, y + 26, 30, "#fff", 900, "right");
    c.fillStyle = "rgba(255,255,255,.12)"; rr(c, x, y + 48, w, 26, 13); c.fill();
    for(var k = h0; k < h1; k++){ var ms = a + k * 3600000, cd = {}; try{ cd = CFPrev.conditions(ms) || {}; }catch(e){} if(n(cd.nota)){ c.fillStyle = corNota(cd.nota); c.globalAlpha = 0.35; c.fillRect(X(ms), y + 48, w / (h1 - h0) + 1, 26); c.globalAlpha = 1; } }
    if(r.jan){ var xa = Math.min(x + w - 24, X(r.jan.ini)), xb = X(Math.min(r.jan.fim, a + h1 * 3600000)); c.fillStyle = corNota(r.jan.nota || r.nota || 60); rr(c, xa, y + 44, Math.max(24, Math.min(x + w, xb) - xa), 34, 17); c.fill(); }
    if(!off){ var nx = X(Date.now()); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(nx, y + 40); c.lineTo(nx - 10, y + 26); c.lineTo(nx + 10, y + 26); c.closePath(); c.fill(); }
    [5, 9, 12, 15, 19].forEach(function(k){ tx(c, k + "h", X(a + k * 3600000), y + 108, 21, "rgba(255,255,255,.55)", 700, "center"); });
  }
  function periodo(off, h0, h1, op){
    var a = dia0(off), v = null, o = null;
    for(var k = h0; k < h1; k++){ var L = noLugar(a + k * 3600000, op); if(n(L.vento)) v = v === null ? L.vento : Math.max(v, L.vento); if(n(L.onda)) o = o === null ? L.onda : Math.max(o, L.onda); }
    return (v !== null ? Math.round(v) + " km/h" : "--") + " · " + (o !== null ? fmtNum(o, 1) + " m" : "--");
  }
  function vidro(c, x, y, w, h){ c.fillStyle = "rgba(6,22,30,.62)"; rr(c, x, y, w, h, 34); c.fill(); c.strokeStyle = "rgba(255,255,255,.14)"; c.lineWidth = 2; rr(c, x, y, w, h, 34); c.stroke(); }
  /* tudo o que fica por cima do céu (texto, gráficos); no vídeo é desenhado uma vez só */
  function sobreMar(o, op, E){
    var c = o.c, off = op.dia || 0, r = resumoDia(off), modo = op.detalhe || "completo";
    var data = dataTxt(dia0(off)).replace(/^./, function(a){ return a.toUpperCase(); });
    c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 18;
    var y = topo(o, E.trov ? "Risco de raio hoje: fique em terra" : E.chuva && r.nota >= 55 ? frase(r.nota, off).replace(/!$/, "") + ", mas com chuva" : frase(r.nota, off), data + " · " + E.lugar);
    c.restore();
    if(n(r.nota) || E.trov){ c.font = "900 30px sans-serif"; var st2 = E.trov ? "ALERTA DE RAIO E TROVOADA" : "NOTA DA PESCA " + Math.round(r.nota) + " · " + txtNota(r.nota).toUpperCase(), sw = c.measureText(st2).width + 56; c.fillStyle = E.trov ? "#ff6b6b" : corNota(r.nota); rr(c, 64, y - 6, sw, 60, 30); c.fill(); tx(c, st2, 92, y + 35, 30, "#04131a", 900); }
    if(modo === "ceu"){
      c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 24;
      tx(c, n(E.temp) ? Math.round(E.temp) + "°" : "", 64, 1290, 230, "#fff", 900);
      tx(c, descCeu(E), 70, 1370, 46, "#fff", 800);
      tx(c, [n(E.vento) ? "vento " + Math.round(E.vento) + " km/h" : "", n(E.onda) ? "ondas " + fmtNum(E.onda, 1) + " m" : ""].filter(Boolean).join(" · "), 70, 1430, 32, "rgba(255,255,255,.85)", 700);
      c.restore();
      rodape(o, "", "Previsão do app Pesca CF (Open-Meteo). Confira antes de sair.");
      return;
    }
    if(modo === "simples"){
      vidro(c, 48, 1250, W - 96, 220); linhaHoras(c, 84, 1280, W - 168, off, r);
      c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 20; tx(c, (n(E.temp) ? Math.round(E.temp) + "° · " : "") + descCeu(E), 64, 1210, 40, "#fff", 800); c.restore();
      rodape(o, "", "Previsão do app Pesca CF (Open-Meteo). Confira antes de sair.");
      return;
    }
    var py = 860, ph2 = 640;
    vidro(c, 48, py, W - 96, ph2);
    tx(c, descCeu(E), 84, py + 56, 30, "#fff", 900);
    var ml = CFPrev.moon(new Date(dia0(off) + 21 * 3600000)); lua(c, W - 108, py + 46, 24, fase(dia0(off) + 21 * 3600000)); tx(c, ml.name.replace("Lua ", "") + " " + Math.round(ml.illum * 100) + "%", W - 148, py + 56, 24, "rgba(255,255,255,.75)", 700, "right");
    var cols = [["temp", n(r.tMax) ? Math.round(r.tMin) + "–" + Math.round(r.tMax) + "°" : "--", "temperatura"], ["vento", n(E.vento) ? Math.round(E.vento) + " km/h" : "--", "vento de " + rosa(E.wdir)], ["onda", n(E.onda) ? fmtNum(E.onda, 1) + " m" : "--", "ondas"], ["gota", r.chuva >= 1 ? Math.round(r.chuva) + " mm" : "não", "chuva"]];
    var cw = (W - 168) / 4;
    cols.forEach(function(k, i){ var cx = 84 + i * cw + cw / 2; icone(c, k[0], cx, py + 124, 46, k[0] === "gota" && r.chuva >= 1 ? "#7fd8ff" : "#8fd9cb", n(E.wdir) ? E.wdir : 0); tx(c, k[1], cx, py + 200, 38, "#fff", 900, "center"); tx(c, k[2], cx, py + 234, 21, "rgba(255,255,255,.6)", 700, "center"); });
    c.fillStyle = "rgba(255,255,255,.1)"; c.fillRect(84, py + 262, W - 168, 2);
    linhaHoras(c, 84, py + 282, W - 168, off, r);
    graficoMare(c, 84, py + 410, W - 168, 150, off);
    tx(c, "Manhã " + periodo(off, 6, 12, op), 84, py + 606, 25, "rgba(255,255,255,.85)", 800);
    tx(c, "Tarde " + periodo(off, 12, 18, op), W - 84, py + 606, 25, "rgba(255,255,255,.85)", 800, "right");
    rodape(o, "", "Previsão do app Pesca CF (Open-Meteo). Confira antes de sair e respeite os avisos da Marinha.");
  }
  M.mar = { nome: "Mar de hoje", ic: "wave", tema: "mar", video: true, pode: function(){ return !!(st() && st().weather); },
    texto: function(op){ var r = resumoDia(op.dia || 0), E = envMar(op); return frase(r.nota, op.dia || 0) + " (" + E.lugar + ", " + dataTxt(dia0(op.dia || 0)) + ")."; },
    cena: function(c, op, ph, E){ cena(c, W, H, E || envMar(op), ph); },
    sobre: function(o, op, E){ sobreMar(o, op, E || envMar(op)); },
    fazer: function(o, op){ var E = envMar(op); cena(o.c, W, H, E, 0.25); sobreMar(o, op, E); } };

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
      return fotoPeixe("tainha").then(function(im){
        palco(c, im, W / 2, y + 260, 860, "rgba(67,197,176,.3)");
        y += 600; par(c, t ? t.txt : "", 64, y, W - 128, 36, "#fff", 600, 48, 7);
        rodape(o, "Previsão pela frente fria e pela temperatura da água. Pesque dentro das regras da época.", creditoPeixes(["tainha"]));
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
  M.trofeu = { nome: "Troféu", ic: "trophy", tema: "ouro", pode: function(){ return capturas().length > 0; },
    opcoes: [["lugar", "Mostrar o nome do lugar"]],
    texto: function(op){ var k = escolherCaptura(op); return k ? "Olha o " + nomePeixe(k.c).toLowerCase() + " que eu peguei!" : "Minha pescaria"; },
    fazer: function(o, op){
      var c = o.c, k = escolherCaptura(op); if(!k) return;
      var pid = pidDe(k.c), P = pid ? CFPeixes.porId[pid] : null, pr = primeiras(), ord = Object.keys(pr).sort(function(a, b){ return pr[a] - pr[b]; }), nE = pid ? ord.indexOf(pid) + 1 : 0;
      return Promise.all([fotoCaptura(k), pid ? fotoPeixe(pid) : null]).then(function(ims){
        var im = ims[0], cred = "";
        if(im){
          capa(c, im, 0, 0, W, 1000);
          var g = c.createLinearGradient(0, 640, 0, 1000); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, o.T[1]); c.fillStyle = g; c.fillRect(0, 640, W, 360);
          var g2 = c.createLinearGradient(0, 0, 0, 340); g2.addColorStop(0, "rgba(0,0,0,.6)"); g2.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g2; c.fillRect(0, 0, W, 340);
          c.strokeStyle = "rgba(242,196,90,.7)"; c.lineWidth = 6; rr(c, 36, 140, W - 72, 840, 40); c.stroke();
          if(LOGO) c.drawImage(LOGO, 64, 168, 104, 104); tx(c, "CASAL FIRMINO", 186, 212, 30, "#f1e3c4", 600, "left", "'CF Cinzel', serif"); tx(c, "Pesca CF · Ubatuba", 186, 254, 26, "rgba(255,255,255,.8)", 700);
        }else{
          topo(o, "", "");
          for(var i = 0; i < 18; i++){ var a = i * Math.PI / 9; c.fillStyle = "rgba(242,196,90," + (i % 2 ? .05 : .09) + ")"; c.beginPath(); c.moveTo(W / 2, 640); c.arc(W / 2, 640, 620, a, a + Math.PI / 18); c.closePath(); c.fill(); }
          palco(c, ims[1], W / 2, 640, 880);
          if(ims[1] && window.CFPeixesFotos && CFPeixesFotos[pid]) cred = creditoPeixes([pid]);
        }
        var y = 960, x = 64;
        if(nE) x += selo(c, "ESPÉCIE Nº " + nE + " DA COLEÇÃO", x, y, "#f2c45a", "#2a1a06") + 12;
        if(P && P.r) selo(c, RAR[P.r].toUpperCase(), x, y, "rgba(255,255,255,.12)", RARC[P.r]);
        y = par(c, (k.c.qtd > 1 ? k.c.qtd + " × " : "") + nomePeixe(k.c), 64, y + 136, W - 128, 92, "#fff", 900, 96, 2);
        if(P && P.sci) y = par(c, P.sci, 64, y - 30, W - 128, 34, "rgba(255,255,255,.6)", 700, 40, 1, "left", "'CF Playfair', serif") + 10;
        var st = [];
        if(k.c.peso) st.push(["Peso", fmtNum(k.c.peso, 2) + " kg"]); if(k.c.tam) st.push(["Tamanho", fmtNum(k.c.tam) + " cm"]); if(k.c.hora) st.push(["Hora", k.c.hora]);
        if(!st.length) st.push(["Quantidade", String(k.c.qtd || 1)]);
        var bw = (W - 128 - (st.length - 1) * 20) / st.length;
        st.forEach(function(v, i){ var bx = 64 + i * (bw + 20); caixa(c, bx, y, bw, 150, "rgba(242,196,90,.1)"); c.strokeStyle = "rgba(242,196,90,.35)"; c.lineWidth = 2; rr(c, bx, y, bw, 150, 26); c.stroke(); tx(c, v[0].toUpperCase(), bx + bw / 2, y + 46, 22, "rgba(255,255,255,.6)", 800, "center"); tx(c, v[1], bx + bw / 2, y + 112, 54, "#f2c45a", 900, "center"); });
        y += 176;
        var cd = k.r.cond || {};
        y = chipsLinha(c, [lugarTxt(k.r, op), brDate(k.r.data), cd.mare ? "Maré " + String(cd.mare).toLowerCase() : "", cd.lua || "", n(cd.onda) ? fmtNum(cd.onda, 1) + " m de onda" : "", k.c.isca ? "Isca: " + k.c.isca : "", k.c.quem ? "Pescado por " + k.c.quem : "", k.c.solto ? "Devolvido ao mar" : ""].slice(0, 7), 64, y, W - 128);
        rodape(o, "", cred);
      });
    } };

  function recordes(){
    var R = {}; capturas().forEach(function(k){ var p = pidDe(k.c), v = +k.c.peso || 0; if(!p || !v) return; if(!R[p] || v > R[p].v) R[p] = { v: v, k: k }; });
    return Object.keys(R).map(function(p){ return { pid: p, v: R[p].v, k: R[p].k }; }).sort(function(a, b){ return (b.k.r.ts || 0) - (a.k.r.ts || 0); });
  }
  M.recorde = { nome: "Recorde pessoal", ic: "medal", tema: "ouro", pode: function(){ return recordes().length > 0; },
    texto: function(op){ var r = recordes()[0]; return r ? "Novo recorde: meu maior " + CFPeixes.porId[r.pid].nome.toLowerCase() + " tem " + fmtNum(r.v, 2) + " kg!" : ""; },
    fazer: function(o){
      var c = o.c, r = recordes()[0]; if(!r) return;
      var P = CFPeixes.porId[r.pid], todas = capturas().filter(function(k){ return pidDe(k.c) === r.pid && +k.c.peso > 0; });
      var antes = todas.filter(function(k){ return (k.r.ts || 0) < (r.k.r.ts || 0); }).sort(function(a, b){ return b.c.peso - a.c.peso; })[0];
      var top = todas.slice().sort(function(a, b){ return b.c.peso - a.c.peso; }).slice(0, 3);
      var y = topo(o, "Meu maior " + P.nome.toLowerCase(), "Recorde pessoal · " + longDate(r.k.r.data));
      var cx = W / 2, cy = y + 250;
      return Promise.all([fotoCaptura(r.k), fotoPeixe(r.pid)]).then(function(ims){
        for(var i = 0; i < 24; i++){ var a = i * Math.PI / 12; c.fillStyle = "rgba(242,196,90," + (i % 2 ? .04 : .1) + ")"; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 520, a, a + Math.PI / 24); c.closePath(); c.fill(); }
        var cred = "";
        if(ims[0]){ c.save(); c.beginPath(); c.arc(cx, cy, 250, 0, 7); c.clip(); capa(c, ims[0], cx - 250, cy - 250, 500, 500); c.restore(); c.strokeStyle = "#f2c45a"; c.lineWidth = 14; c.beginPath(); c.arc(cx, cy, 257, 0, 7); c.stroke(); c.strokeStyle = "rgba(242,196,90,.35)"; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 282, 0, 7); c.stroke(); }
        else { palco(c, ims[1], cx, cy, 820); if(window.CFPeixesFotos && CFPeixesFotos[r.pid]) cred = creditoPeixes([r.pid]); }
        /* faixa */
        var fy = cy + 250; c.fillStyle = "#b8860b"; c.beginPath(); c.moveTo(cx - 330, fy); c.lineTo(cx - 380, fy + 40); c.lineTo(cx - 330, fy + 80); c.lineTo(cx + 330, fy + 80); c.lineTo(cx + 380, fy + 40); c.lineTo(cx + 330, fy); c.closePath(); c.fill();
        c.fillStyle = "#f2c45a"; rr(c, cx - 320, fy - 6, 640, 80, 12); c.fill(); tx(c, "RECORDE PESSOAL", cx, fy + 48, 36, "#2a1a06", 900, "center", "'CF Cinzel', serif");
        y = fy + 196;
        tx(c, fmtNum(r.v, 2) + " kg", cx, y, 136, "#fff", 900, "center");
        var sub = [r.k.c.tam ? fmtNum(r.k.c.tam) + " cm" : "", lugarTxt(r.k.r, {})].filter(Boolean).join(" · ");
        tx(c, sub, cx, y + 56, 32, "rgba(255,255,255,.75)", 700, "center");
        if(antes) tx(c, "+" + fmtNum(r.v - antes.c.peso, 2) + " kg sobre o anterior (" + fmtNum(antes.c.peso, 2) + " kg)", cx, y + 106, 30, "#3fd28a", 800, "center");
        y += antes ? 140 : 96;
        if(top.length > 1){
          var md = ["#f2c45a", "#cfd8dc", "#c98b4f"];
          top.forEach(function(k, i){ var yy = y + i * 70; caixa(c, 160, yy, W - 320, 58, i ? "rgba(255,255,255,.05)" : "rgba(242,196,90,.14)"); c.fillStyle = md[i]; c.beginPath(); c.arc(200, yy + 29, 18, 0, 7); c.fill(); tx(c, (i + 1) + "º", 200, yy + 38, 20, "#2a1a06", 900, "center"); tx(c, fmtNum(k.c.peso, 2) + " kg", 240, yy + 40, 28, "#fff", 900); tx(c, brDate(k.r.data), W - 190, yy + 40, 26, "rgba(255,255,255,.6)", 700, "right"); });
        }
        rodape(o, "", cred);
      });
    } };

  M.colecao = { nome: "Minha coleção", ic: "fish", tema: "mar", pode: function(){ return Object.keys(colecaoPids()).length > 0; },
    texto: function(){ var t = Object.keys(colecaoPids()).length; return "Já peguei " + t + " dos " + CFPeixes.lista.length + " peixes de Ubatuba. E você?"; },
    fazer: function(o){
      var c = o.c, tem = colecaoPids(), L = CFPeixes.lista.slice().sort(function(a, b){ return (tem[b.id] ? 1 : 0) - (tem[a.id] ? 1 : 0) || (a.r || 1) - (b.r || 1); }), t = Object.keys(tem).length;
      var y = topo(o, "Já peguei " + t + " de " + L.length + " peixes", "Minha coleção de Ubatuba · e você?");
      /* progresso */
      var pc = L.length ? t / L.length : 0, rx = 170, ry = y + 120;
      c.lineWidth = 26; c.strokeStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.arc(rx, ry, 92, 0, 7); c.stroke();
      c.strokeStyle = "#43C5B0"; c.lineCap = "round"; c.beginPath(); c.arc(rx, ry, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, pc)); c.stroke(); c.lineCap = "butt";
      tx(c, Math.round(pc * 100) + "%", rx, ry + 18, 54, "#fff", 900, "center");
      [1, 2, 3].forEach(function(r, i){
        var tot = L.filter(function(p){ return (p.r || 1) === r; }), ok = tot.filter(function(p){ return tem[p.id]; }).length, by = y + 30 + i * 64, bx = 320, bwid = W - 64 - bx;
        tx(c, RAR[r] + "s", bx, by + 24, 25, RARC[r], 800); tx(c, ok + "/" + tot.length, W - 64, by + 24, 25, "#fff", 800, "right");
        c.fillStyle = "rgba(255,255,255,.1)"; rr(c, bx, by + 36, bwid, 12, 6); c.fill(); if(ok){ c.fillStyle = RARC[r]; rr(c, bx, by + 36, Math.max(12, bwid * ok / tot.length), 12, 6); c.fill(); }
      });
      y += 250;
      var cols = 7, cw = (W - 96) / cols, ch = Math.min(98, (1510 - y) / Math.ceil(L.length / cols)), x0 = 48;
      return Promise.all(L.map(function(p){ return fotoPeixe(p.id); })).then(function(ims){
        L.forEach(function(p, i){
          var x = x0 + (i % cols) * cw, yy = y + Math.floor(i / cols) * ch, ok = !!tem[p.id], im = ims[i];
          c.fillStyle = ok ? "rgba(67,197,176,.2)" : "rgba(0,0,0,.22)"; rr(c, x + 3, yy + 3, cw - 6, ch - 6, 14); c.fill();
          if(ok){ c.strokeStyle = "rgba(67,197,176,.8)"; c.lineWidth = 2.5; rr(c, x + 3, yy + 3, cw - 6, ch - 6, 14); c.stroke(); }
          if(im){ var iw = cw - 16, ih = iw * im.height / im.width; if(ih > ch - 14){ ih = ch - 14; iw = ih * im.width / im.height; }
            c.save(); if(!ok){ c.filter = "brightness(0)"; c.globalAlpha = 0.5; } c.drawImage(im, x + (cw - iw) / 2, yy + (ch - ih) / 2, iw, ih); c.restore(); }
          if(!ok) tx(c, "?", x + cw / 2, yy + ch / 2 + 12, 30, "rgba(255,255,255,.35)", 900, "center");
        });
        rodape(o, "", "Fotos dos peixes: Wikimedia Commons, com licenças livres. Autores e licenças de cada foto na ficha do peixe, no app.");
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
      var y = topo(o, "Desbloqueei " + e.L.n.split(" e ")[0], (e.L.tipo === "praia" ? "Praia" : "Pesqueiro") + " · " + (e.L.reg ? e.L.reg + " de Ubatuba" : "Ubatuba") + (R ? " · " + R.desbl + " de " + R.total + " lugares" : ""));
      var cx = W / 2, cy = y + 225, cor = NIVEL[e.nivel][1], i;
      /* raios e medalha */
      for(i = 0; i < 32; i++){ var a = i * Math.PI / 16; c.fillStyle = i % 2 ? "rgba(255,255,255,.03)" : "rgba(255,255,255,.08)"; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 330, a, a + Math.PI / 16); c.closePath(); c.fill(); }
      c.fillStyle = "#8b1e2d"; [[-1], [1]].forEach(function(s){ c.beginPath(); c.moveTo(cx + s[0] * 40, cy + 120); c.lineTo(cx + s[0] * 150, cy + 330); c.lineTo(cx + s[0] * 95, cy + 310); c.lineTo(cx + s[0] * 70, cy + 360); c.lineTo(cx - s[0] * 20, cy + 150); c.closePath(); c.fill(); });
      c.fillStyle = cor; c.beginPath(); for(i = 0; i < 32; i++){ var b = i * Math.PI / 16, rr2 = i % 2 ? 196 : 222; c.lineTo(cx + Math.cos(b) * rr2, cy + Math.sin(b) * rr2); } c.closePath(); c.fill();
      var gm = c.createRadialGradient(cx - 60, cy - 60, 20, cx, cy, 190); gm.addColorStop(0, "rgba(255,255,255,.55)"); gm.addColorStop(1, "rgba(0,0,0,.25)"); c.fillStyle = gm; c.beginPath(); c.arc(cx, cy, 178, 0, 7); c.fill();
      c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 4; c.setLineDash([6, 10]); c.beginPath(); c.arc(cx, cy, 158, 0, 7); c.stroke(); c.setLineDash([]);
      tx(c, NIVEL[e.nivel][0].toUpperCase(), cx, cy + 10, 60, "#fff", 900, "center", "'CF Cinzel', serif");
      for(i = 0; i < 3; i++) estrelaS(c, cx - 56 + i * 56, cy + 70, 20, i < e.nivel ? "#fff" : "rgba(0,0,0,.3)");
      tx(c, (e.L.tipo === "praia" ? "PRAIA" : "PESQUEIRO"), cx, cy - 76, 24, "rgba(255,255,255,.85)", 900, "center");
      y = cy + 335;
      /* níveis */
      var nm = ["Bronze", "Prata", "Ouro"], dsc = ["pescou aqui", "pegou peixe", "3 espécies"], sw = (W - 128 - 24) / 3;
      nm.forEach(function(t, k){ var x = 64 + k * (sw + 12), on = e.nivel >= k + 1; c.fillStyle = on ? NIVEL[k + 1][1] : "rgba(255,255,255,.07)"; rr(c, x, y, sw, 96, 22); c.fill(); tx(c, t, x + sw / 2, y + 42, 30, on ? "#1b1206" : "rgba(255,255,255,.55)", 900, "center"); tx(c, dsc[k], x + sw / 2, y + 76, 21, on ? "rgba(27,18,6,.75)" : "rgba(255,255,255,.4)", 700, "center"); });
      y += 122;
      var ps = Object.keys(e.peixes || {}), bw = (W - 152) / 3;
      bloco(c, 64, y, bw, 150, "Visitas", String(e.vis), e.ini ? "desde " + brDate(e.ini) : "");
      bloco(c, 88 + bw, y, bw, 150, "Peixes", String(e.qtd), "");
      bloco(c, 112 + bw * 2, y, bw, 150, "Espécies", String(ps.length), "");
      y += 172;
      return Promise.all(ps.slice(0, 4).map(fotoPeixe)).then(function(ims){
        var tw = (W - 128 - 36) / 4;
        ps.slice(0, 4).forEach(function(p, k){ var x = 64 + k * (tw + 12); caixa(c, x, y, tw, 124, "rgba(255,255,255,.06)"); var im = ims[k]; if(im){ var iw = tw - 30, ih = iw * im.height / im.width; c.drawImage(im, x + 15, y + 8, iw, Math.min(ih, 80)); } tx(c, CFPeixes.porId[p] ? CFPeixes.porId[p].nome.split(" ")[0] : p, x + tw / 2, y + 112, 22, "#fff", 800, "center"); });
        if(!ps.length) tx(c, "Volte para pegar o primeiro peixe daqui", W / 2, y + 60, 28, "rgba(255,255,255,.6)", 700, "center");
        rodape(o, "", ps.length ? creditoPeixes(ps.slice(0, 4)) : "");
      });
    } };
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
      if(s.melhor) bloco(c, 64, y, W - 128, 200, "Melhor dia", brDate(s.melhor.data) + " · " + totalPeixes(s.melhor) + " peixes", s.melhor.local ? regiao(s.melhor.lat || -23.45, s.melhor.lon || -45.07) : ""), y += 224;
      return (top ? fotoPeixe(top) : Promise.resolve(null)).then(function(d){ var cabe = d && y + 250 < 1520; if(cabe) palco(c, d, W / 2, y + 110, 460, "rgba(67,197,176,.25)"); rodape(o, "", cabe ? creditoPeixes([top]) : ""); });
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
    if(S.tipo === "mar"){
      h += "<div class='st-rot'>Dia</div><div class='st-chips'>" + [0, 1, 2].map(function(d){ return "<button class='pchip" + ((op.dia || 0) === d ? " on" : "") + "' data-sto='dia:" + d + "'>" + nomeDia(d).replace(/^./, function(a){ return a.toUpperCase(); }) + "</button>"; }).join("") + "</div>";
      h += "<div class='st-rot'>Quanto mostrar</div><div class='st-chips'>" + [["simples", "Simples"], ["completo", "Completo"], ["ceu", "Só o céu"]].map(function(x){ return "<button class='pchip" + ((op.detalhe || "completo") === x[0] ? " on" : "") + "' data-stos='detalhe:" + x[0] + "'>" + x[1] + "</button>"; }).join("") + "</div>";
      h += "<div class='st-rot'>Lugar</div><div class='st-chips st-rola'>" + [["", (CFPrev.place() || {}).nome || "Ubatuba"]].concat(PRAIAS_AGUA.map(function(p){ return [p.id, p.n.split(" e ")[0]]; })).map(function(x){ return "<button class='pchip" + ((op.lugar || "") === x[0] ? " on" : "") + "' data-stos='lugar:" + x[0] + "'>" + esc(x[1]) + "</button>"; }).join("") + "</div>";
    }
    if(M[S.tipo] && M[S.tipo].video) h += "<div class='st-rot'>Formato</div><div class='st-chips'><button class='pchip" + (op.video ? "" : " on") + "' data-stos='video:'>" + I("image", "i-xs") + " Imagem</button><button class='pchip" + (op.video ? " on" : "") + "' data-stos='video:1'>" + I("play", "i-xs") + " Vídeo animado (6 s)</button></div>";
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
  var ANIM = { raf: 0 };
  function pararAnim(){ if(ANIM.raf) cancelAnimationFrame(ANIM.raf); ANIM.raf = 0; }
  function animarPrevia(){
    pararAnim();
    var m = M[S.tipo], cv = $("stAnim"); if(!cv || !m.cena) return;
    var E = envMar(S.op), sob = sobreposicao(m, E), c = cv.getContext("2d"), t0 = performance.now(), k = cv.width / W;
    (function q(t){
      if(!document.body.contains(cv) || !$("sheetStory").classList.contains("show")){ ANIM.raf = 0; return; }
      var ph = ((t - t0) / 6000) % 1;
      c.setTransform(k, 0, 0, k, 0, 0); m.cena(c, S.op, ph, E); c.drawImage(sob, 0, 0);
      ANIM.raf = requestAnimationFrame(q);
    })(t0);
  }
  function sobreposicao(m, E){ var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var o = { cv: cv, c: cv.getContext("2d"), T: TEMAS[m.tema] }; m.sobre(o, S.op, E); return cv; }
  function desenhar(){
    var id = ++S.gerando; S.img = null; pararAnim();
    $("stPrev").innerHTML = "<div class='st-cel'><div class='st-carr'>" + I(M[S.tipo] ? M[S.tipo].ic : "share") + "Montando o post…</div></div>";
    gerar(S.tipo, S.op).then(function(d){ if(id !== S.gerando) return; S.img = d;
      var anim = S.op.video && M[S.tipo].cena;
      $("stPrev").innerHTML = "<div class='st-cel'><div class='st-barras'><i></i><i></i><i></i></div><div class='st-perfil'><b></b>você · agora</div>" + (anim ? "<canvas id='stAnim' width='432' height='768'></canvas><em class='st-play'>" + I("play", "i-xs") + "vídeo 6 s</em>" : "<img src='" + d + "' alt='Story'>") + "<div class='st-prog' id='stProg'></div></div>";
      if(anim) Promise.all([preparar(), fontes()]).then(animarPrevia); }, function(){ if(id === S.gerando) $("stPrev").innerHTML = "<div class='st-carr'>Não deu para montar agora. Abra a previsão e tente de novo.</div>"; });
  }
  function legendaTxt(){ var t = ""; try{ t = M[S.tipo].texto(S.op); }catch(e){} return t + "\n\nApp grátis Pesca CF (Casal Firmino): " + SITE; }
  var VID = { on: false };
  function progresso(p, txt){ var el = $("stProg"); if(!el) return; el.style.display = p === null ? "none" : "flex"; el.innerHTML = p === null ? "" : "<b>" + (txt || "Gerando vídeo") + "</b><i><s style='width:" + Math.round(p * 100) + "%'></s></i>"; }
  function enviarVideo(onde){
    if(VID.on) return; VID.on = true; pararAnim();
    var m = M[S.tipo], E = envMar(S.op), sob = sobreposicao(m, E), fps = 24, total = fps * 6, VW = 720, VH = 1280, k = VW / W;
    var cv = document.createElement("canvas"); cv.width = VW; cv.height = VH; var c = cv.getContext("2d");
    var quadro = function(i){ c.setTransform(k, 0, 0, k, 0, 0); m.cena(c, S.op, i / total, E); c.drawImage(sob, 0, 0); };
    var fim = function(msg){ VID.on = false; progresso(null); if(msg) toast(msg); setTimeout(animarPrevia, 300); };
    var tx2 = legendaTxt();
    if(APP && APP.videoIniciar){
      var r = String(APP.videoIniciar(VW, VH, fps));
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
          fim(rf.indexOf("ok") !== 0 ? "Não consegui salvar o vídeo (" + rf + ")." : onde === "gal" ? "Vídeo salvo na galeria (pasta Casal Firmino)." : onde === "ig" ? "No Instagram, escolha Story." : onde === "wa" ? "No WhatsApp, escolha Meu status ou o grupo." : "");
        }, 50);
      })();
      return;
    }
    /* navegador: grava a animação em tempo real */
    if(!window.MediaRecorder || !cv.captureStream){ fim("Vídeo disponível no app do celular."); return; }
    var rec, partes = [], tipo = MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("video/mp4") ? "video/mp4" : "video/webm";
    try{ rec = new MediaRecorder(cv.captureStream(fps), { mimeType: tipo, videoBitsPerSecond: 5000000 }); }catch(e){ fim("Vídeo disponível no app do celular."); return; }
    rec.ondataavailable = function(e){ if(e.data && e.data.size) partes.push(e.data); };
    rec.onstop = function(){
      var blob = new Blob(partes, { type: tipo }), nome = "pesca-cf-story." + (tipo === "video/mp4" ? "mp4" : "webm"), f = null;
      try{ f = new File([blob], nome, { type: tipo }); }catch(e){}
      if(onde !== "gal" && f && navigator.canShare && navigator.canShare({ files: [f] })){ navigator.share({ files: [f], text: tx2 }).catch(function(){}); fim(); return; }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; a.click(); fim("Vídeo baixado.");
    };
    var t0 = performance.now(); rec.start();
    (function q(t){ var p = (t - t0) / 6000; if(p >= 1){ rec.stop(); return; } quadro(Math.floor(p * total)); progresso(p, "Gravando vídeo"); requestAnimationFrame(q); })(t0);
  }
  function enviar(onde){
    if(S.op.video && M[S.tipo].cena){ haptic(10); enviarVideo(onde); return; }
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

  /* menu de compartilhar (botão do topo) */
  var MINI = {};
  function menu(){
    var f = $("sheetCompart"); if(!f) return;
    var tipos = disponiveis();
    $("cpGrade").innerHTML = tipos.map(function(k){ return "<button class='cp-post' data-cpt='" + k + "'><div class='cp-mini' id='cpm_" + k + "'>" + (MINI[k] ? "<img src='" + MINI[k] + "' alt=''>" : I(M[k].ic)) + "</div><span>" + M[k].nome + "</span></button>"; }).join("");
    openSheet("sheetCompart");
    /* miniaturas, uma de cada vez para não travar */
    var fila = tipos.slice();
    (function prox(){
      if(!fila.length || !f.classList.contains("show")) return;
      var k = fila.shift();
      gerar(k, k === "convite" ? { dia: 1, hora: 6, onde: (CFPrev.place() || {}).nome || "" } : {}).then(function(d){ return miniatura(d); }).then(function(m){ MINI[k] = m; var el = $("cpm_" + k); if(el) el.innerHTML = "<img src='" + m + "' alt=''>"; }, function(){}).then(function(){ setTimeout(prox, 30); });
    })();
  }
  function miniatura(d){ return img(d).then(function(im){ var cv = document.createElement("canvas"); cv.width = 216; cv.height = 384; cv.getContext("2d").drawImage(im, 0, 0, 216, 384); return cv.toDataURL("image/jpeg", 0.8); }); }

  function wire(){
    var f = $("sheetStory"); if(!f) return;
    f.addEventListener("click", function(e){
      var b;
      if((b = e.target.closest("[data-stt]"))){ haptic(6); S.tipo = b.getAttribute("data-stt"); S.op = S.tipo === "convite" ? { onde: (CFPrev.place() || {}).nome || "" } : {}; render(); return; }
      if((b = e.target.closest("[data-stos]"))){ haptic(6); var kv2 = b.getAttribute("data-stos").split(":"); S.op[kv2[0]] = kv2[1]; $("stOpc").innerHTML = opcoesHtml(); desenhar(); return; }
      if((b = e.target.closest("[data-sto]"))){ var kv = b.getAttribute("data-sto").split(":"); S.op[kv[0]] = +kv[1]; $("stOpc").innerHTML = opcoesHtml(); desenhar(); return; }
      if(e.target.closest("#stIg")) enviar("ig"); else if(e.target.closest("#stWa")) enviar("wa"); else if(e.target.closest("#stOutros")) enviar("out"); else if(e.target.closest("#stGal")) enviar("gal");
    });
    f.addEventListener("change", function(e){ var k = e.target.getAttribute("data-stck"); if(k){ S.op[k] = e.target.checked; desenhar(); } });
    var tmr = 0; f.addEventListener("input", function(e){ if(e.target.id !== "stOnde") return; S.op.onde = e.target.value.trim(); clearTimeout(tmr); tmr = setTimeout(desenhar, 600); });
    document.addEventListener("click", function(e){ var b = e.target.closest("[data-story]"); if(!b) return; e.stopPropagation(); var t = b.getAttribute("data-story"), op = {}; if(b.hasAttribute("data-strid")) op.rid = b.getAttribute("data-strid"); abrir(t, op); }, true);
    var cp = $("sheetCompart");
    if(cp) cp.addEventListener("click", function(e){
      var b = e.target.closest("[data-cpt]"); if(b){ haptic(8); var t = b.getAttribute("data-cpt"); closeSheet("sheetCompart"); setTimeout(function(){ abrir(t, t === "convite" ? undefined : {}); }, 220); return; }
      if(e.target.closest("#cpApp")){ haptic(10); closeSheet("sheetCompart"); enviarApk(); }
      else if(e.target.closest("#cpMsg")){ haptic(10); closeSheet("sheetCompart"); indicarApp(); }
    });
  }
  return { wire: wire, abrir: abrir, menu: menu, gerar: gerar, disponiveis: disponiveis, M: M, _S: S };
})();
CF.stories = Stories;
function wireStories(){ try{ Stories.wire(); }catch(e){} }
