/* Mais previsões feitas com os dados que o app já baixa (tempo, mar, maré, lua, costa):
   lado abrigado, arrebentação, vala, costão perigoso, mar cruzado, janela de barco, previsão por peixe,
   ressurgência, pressão, água-viva, maré meteorológica e o que levar. Clorofila vem do satélite (NASA GIBS). */
var MaisPrev = (function(){
  function num(x){ return typeof x === "number" && isFinite(x); }
  function p2(n){ return String(n).padStart(2, "0"); }
  function chave(d){ return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + "T" + p2(d.getHours()) + ":00"; }
  function dia(d){ return chave(d).slice(0, 10); }
  function st(){ try{ return CFPrev._t.state; }catch(e){ return null; } }
  function W(){ var s = st(); return s && s.weather && s.weather.hourly; }
  function MH(){ var s = st(); return s && s.marine && s.marine.hourly; }
  var cacheIx = { h: null, m: null };
  function ix(h, t){
    if(!h || !h.time) return -1;
    if(cacheIx.h !== h){ cacheIx.h = h; cacheIx.m = {}; h.time.forEach(function(x, i){ cacheIx.m[x] = i; }); }
    var k = cacheIx.m[chave(new Date(t))]; return k === undefined ? -1 : k;
  }
  var cacheIx2 = { h: null, m: null };
  function ixM(h, t){
    if(!h || !h.time) return -1;
    if(cacheIx2.h !== h){ cacheIx2.h = h; cacheIx2.m = {}; h.time.forEach(function(x, i){ cacheIx2.m[x] = i; }); }
    var k = cacheIx2.m[chave(new Date(t))]; return k === undefined ? -1 : k;
  }
  function w(key, t){ var h = W(), k = ix(h, t); return k >= 0 && h[key] ? h[key][k] : null; }
  function m(key, t){ var h = MH(), k = ixM(h, t); return k >= 0 && h[key] ? h[key][k] : null; }
  function hm(t){ var d = new Date(t); return p2(d.getHours()) + "h" + (d.getMinutes() ? p2(d.getMinutes()) : ""); }
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], DIAS_C = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function quando(t){ var d = new Date(t), hj = dia(new Date()), am = dia(new Date(Date.now() + 86400000)); return (dia(d) === hj ? "hoje" : dia(d) === am ? "amanhã" : DIAS[d.getDay()]) + " às " + hm(t); }
  function quandoC(t){ var d = new Date(t), hj = dia(new Date()), am = dia(new Date(Date.now() + 86400000)); return (dia(d) === hj ? "hoje" : dia(d) === am ? "amanhã" : DIAS_C[d.getDay()]) + " " + hm(t); }
  function rosa(g){ return ["norte", "nordeste", "leste", "sudeste", "sul", "sudoeste", "oeste", "noroeste"][Math.round(((g % 360) + 360) % 360 / 45) % 8]; }
  function dif(a, b){ var d = Math.abs(((a - b) % 360 + 360) % 360); return d > 180 ? 360 - d : d; }
  function f1(v){ return fmtNum(v, 1); }
  function hora0(){ return Math.floor(Date.now() / 3600000) * 3600000; }
  function curto(n){ return String(n).split(" e ")[0].split(" (")[0].replace(/^Praia d[aoe]s? /, "").replace(/^Ilha d[aoe]s? /, "Ilha "); }

  /* para que lado fica o mar em cada praia (graus) */
  var NORMAL = {};
  function normal(id, la, lo){
    if(NORMAL[id] !== undefined) return NORMAL[id];
    var mv = CF.marVivo; if(!mv || !mv.costaPronta || !mv.costaPronta() || !CF.pescaMais) return null;
    return (NORMAL[id] = CF.pescaMais.normalCosta(la, lo));
  }
  function praias(){ return typeof PRAIAS_AGUA === "undefined" ? [] : PRAIAS_AGUA; }
  function costoes(){ return typeof LUGARES_UBA === "undefined" ? [] : LUGARES_UBA.filter(function(l){ return l.t === "pesqueiro"; }); }

  /* mar e vento num ponto, numa hora: usa a grade do mapa se existir, senão a previsão do local */
  function condEm(la, lo, t){
    var mv = CF.marVivo, pt = null, o = null, v = null;
    try{ if(mv && mv._D && mv._D.dados){ pt = mv.posTempoEm(t); o = mv.amostra("ondas", la, lo, pt); v = mv.amostra("vento", la, lo, pt); } }catch(e){}
    var Hs = o && num(o.v) ? o.v : m("wave_height", t), Dd = o && num(o.v) ? o.d : m("wave_direction", t), Tp = o && num(o.per) ? o.per : m("wave_period", t);
    var sw = m("swell_wave_height", t), sd = m("swell_wave_direction", t), sp = m("swell_wave_period", t);
    if(num(sp) && (!num(Tp) || sp > Tp) && num(sw) && sw >= 0.5){ Tp = sp; if(!o) Dd = sd; }
    return { Hs: Hs, d: Dd, T: Tp, v: v && num(v.v) ? v.v : w("wind_speed_10m", t), vd: v && num(v.v) ? v.d : w("wind_direction_10m", t), raj: v && num(v.raj) ? v.raj : w("wind_gusts_10m", t) };
  }
  /* altura da onda que quebra na beira (Komar e Gaudiano), com a praia virada ou não para a onda */
  function quebra(c, nrm){
    if(!num(c.Hs) || !num(c.T) || !num(c.d)) return null;
    var a = nrm === null ? 0 : dif(c.d, nrm), k = a >= 95 ? 0.12 : Math.max(0.12, Math.pow(Math.cos(a * Math.PI / 180), 0.8));
    var H0 = c.Hs * k;
    return 0.8 * 0.39 * Math.pow(9.81, 0.2) * Math.pow(c.T * H0 * H0, 0.4);
  }
  function txtQuebra(hb){ return hb < 0.4 ? "mansa" : hb < 0.8 ? "média" : hb < 1.3 ? "forte" : "batendo muito forte"; }

  /* maré: enchendo/vazando e virada mais perto */
  function mareEm(t){
    try{
      var ms = CFPrev.mares(), ant = null, prox = null;
      for(var i = 0; i < ms.length; i++){ if(ms[i].t <= t) ant = ms[i]; else { prox = ms[i]; break; } }
      return { enchendo: prox ? prox.tipo === "alta" : null, prox: prox, ant: ant, virada: Math.min(ant ? t - ant.t : 9e9, prox ? prox.t - t : 9e9) };
    }catch(e){ return { enchendo: null }; }
  }
  function lua(t){ try{ return CFPrev.moon(new Date(t)); }catch(e){ return null; } }
  function faseLua(t){ var f = ((t - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1; return f < 0 ? f + 1 : f; }
  function sizigia(t){ var f = faseLua(t); return Math.min(f, 1 - f, Math.abs(f - 0.5)) * 29.53 <= 2.5; }
  function sol(t){
    var s = st(), dl = s && s.weather && s.weather.daily; if(!dl || !dl.sunrise) return null;
    var k = dl.time.indexOf(dia(new Date(t))); if(k < 0) return null;
    return { nasce: new Date(dl.sunrise[k]).getTime(), poe: new Date(dl.sunset[k]).getTime() };
  }
  function periodo(t){
    var s = sol(t); if(!s) { var h = new Date(t).getHours(); return h >= 19 || h < 5 ? "noite" : h < 8 ? "amanhecer" : h >= 17 ? "entardecer" : "dia"; }
    if(Math.abs(t - s.nasce) <= 5400000) return "amanhecer";
    if(Math.abs(t - s.poe) <= 5400000) return "entardecer";
    return t > s.nasce && t < s.poe ? "dia" : "noite";
  }

  /* 1. lado abrigado */
  function abrigo(){
    var t = hora0(), L = [];
    praias().forEach(function(P){
      var n = normal(P.id, P.la, P.lo); if(n === null) return;
      var c = condEm(P.la, P.lo, t); if(!num(c.v) && !num(c.Hs)) return;
      var vm = num(c.v) && num(c.vd) ? c.v * Math.max(0, Math.cos(dif(c.vd, n) * Math.PI / 180)) : 0;
      var hb = quebra(c, n) || 0;
      L.push({ P: P, s: vm * 1.4 + hb * 30, vm: vm, hb: hb, c: c });
    });
    if(L.length < 4) return null;
    L.sort(function(a, b){ return a.s - b.s; });
    var c0 = condEm(-23.45, -45.07, t), forte = (num(c0.v) && c0.v >= 14) || (num(c0.Hs) && c0.Hs >= 1.1);
    var bons = L.slice(0, 3).map(function(x){ return curto(x.P.n); }), ruins = L.slice(-3).reverse().map(function(x){ return curto(x.P.n); });
    if(!forte) return { n: 0, ic: "wind", tit: "Mar calmo em quase toda a costa", txt: "Vento e ondas fracos agora. Mais calmas: " + bons.join(", ") + ". Mais mexidas: " + ruins.join(", ") + ".", la: L[0].P.la, lo: L[0].P.lo };
    return { n: 0, ic: "wind", tit: "Lado abrigado agora: " + bons[0], txt: (num(c0.v) ? "Vento de " + rosa(c0.vd) + " a " + Math.round(c0.v) + " km/h" : "Mar") + (num(c0.Hs) ? " e ondas de " + f1(c0.Hs) + " m" + (num(c0.d) ? " de " + rosa(c0.d) : "") : "") + ". Mais protegidas: " + bons.join(", ") + ". Evite: " + ruins.join(", ") + ".", la: L[0].P.la, lo: L[0].P.lo };
  }
  /* 2. arrebentação em cada praia */
  function arrebentacao(){
    var t = hora0(), L = [];
    praias().forEach(function(P){ var n = normal(P.id, P.la, P.lo); if(n === null) return; var hb = quebra(condEm(P.la, P.lo, t), n); if(num(hb)) L.push({ P: P, hb: hb }); });
    if(L.length < 4) return null;
    L.sort(function(a, b){ return b.hb - a.hb; });
    var mx = L[0].hb;
    return { n: mx >= 1.6 ? 1 : 0, ic: "wave", tit: "Onda na beira: " + (mx >= 1.3 ? "forte em " + curto(L[0].P.n) : "dá para arremessar"), txt: L.map(function(x){ return curto(x.P.n) + " " + f1(x.hb) + " m"; }).join(" · ") + ". Até 0,8 m dá para pescar de praia; acima de 1,3 m a onda arrasta a linha e derruba." };
  }
  /* 3. vala (corrente de retorno) */
  function valas(){
    var ini = hora0(), achou = [];
    praias().forEach(function(P){
      var n = normal(P.id, P.la, P.lo); if(n === null) return;
      for(var t = ini; t < ini + 30 * 3600000; t += 3600000){
        var h = new Date(t).getHours(); if(h < 6 || h > 18) continue;
        var c = condEm(P.la, P.lo, t), hb = quebra(c, n), mr = mareEm(t);
        if(num(hb) && hb >= 0.6 && num(c.T) && c.T >= 9 && dif(c.d, n) <= 40 && mr.enchendo === false){ achou.push({ P: P, t: t, hb: hb }); break; }
      }
    });
    if(!achou.length) return null;
    achou.sort(function(a, b){ return a.t - b.t; });
    var forte = achou.some(function(x){ return x.hb >= 1; });
    return { n: forte ? 1 : 0, ic: "alert", tit: "Risco de vala (corrente de retorno)", txt: achou.slice(0, 4).map(function(x){ return curto(x.P.n) + " " + quandoC(x.t); }).join(", ") + ": ondulação longa de frente para a praia com maré vazando. Não entre na água onde o mar fica liso e escuro entre as ondas. Na pesca, a beira da vala é onde o peixe come." };
  }
  /* 4. costão perigoso */
  function costao(){
    var ini = hora0(), out = [];
    costoes().forEach(function(l){
      var ilha = /^Ilha/.test(l.n), n = ilha ? null : normal("c_" + l.n, l.lat, l.lon);
      for(var t = ini; t < ini + 36 * 3600000; t += 3600000){
        var h = new Date(t).getHours(); if(h < 5 || h > 19) continue;
        var c = condEm(l.lat, l.lon, t); if(!num(c.Hs) || !num(c.T)) continue;
        var k = ilha || n === null ? 1 : Math.max(0.15, Math.cos(Math.min(90, dif(c.d, n)) * Math.PI / 180));
        var mr = mareEm(t), alta = mr.prox && mr.prox.tipo === "alta" && mr.prox.t - t < 2 * 3600000 || mr.ant && mr.ant.tipo === "alta" && t - mr.ant.t < 2 * 3600000;
        var e = c.Hs * k * (c.T >= 11 ? 1.25 : 1) * (alta ? 1.15 : 1);
        if(e >= 1.4){ var fim = t; while(fim + 3600000 < ini + 36 * 3600000){ var c2 = condEm(l.lat, l.lon, fim + 3600000); if(!num(c2.Hs) || c2.Hs * k * (c2.T >= 11 ? 1.25 : 1) < 1.3) break; fim += 3600000; } out.push({ l: l, t: t, fim: fim + 3600000, e: e, c: c }); break; }
      }
    });
    if(!out.length) return { n: 0, ic: "shield", tit: "Costões sem risco de onda alta", txt: "Nas próximas 36 h a ondulação não deve passar por cima das pedras nos costões e ilhas de pesca. Mesmo assim, nunca vire as costas para o mar." };
    out.sort(function(a, b){ return a.t - b.t; });
    var x = out[0];
    return { n: x.e >= 2 ? 2 : 1, ic: "alert", tit: "Costão perigoso: " + curto(x.l.n), txt: out.slice(0, 3).map(function(o){ return curto(o.l.n) + " de " + quandoC(o.t) + " até " + hm(o.fim); }).join("; ") + ". Ondulação de " + f1(x.c.Hs) + " m com " + Math.round(x.c.T) + " s pode passar por cima da pedra, ainda mais perto da maré cheia.", la: x.l.lat, lo: x.l.lon };
  }
  /* 5. mar cruzado ou picado */
  function marCruzado(){
    var ini = hora0();
    for(var t = ini; t < ini + 36 * 3600000; t += 3600000){
      var h = new Date(t).getHours(); if(h < 5 || h > 19) continue;
      var v = w("wind_speed_10m", t), vd = w("wind_direction_10m", t), sw = m("swell_wave_height", t), sd = m("swell_wave_direction", t);
      var cv = m("ocean_current_velocity", t), cd = m("ocean_current_direction", t), hs = m("wave_height", t), tp = m("wave_period", t);
      var motivo = null, n = 1;
      if(num(v) && num(vd) && num(sw) && num(sd) && v >= 15 && sw >= 0.8 && dif(sd, vd) >= 60) motivo = "ondulação de " + rosa(sd) + " (" + f1(sw) + " m) cruzando com vento de " + rosa(vd) + " (" + Math.round(v) + " km/h)";
      else if(num(v) && num(vd) && num(cv) && num(cd) && v >= 15 && cv >= 0.7 && dif((vd + 180) % 360, cd) >= 135) motivo = "vento de " + rosa(vd) + " (" + Math.round(v) + " km/h) contra a correnteza (" + f1(cv) + " km/h)";
      else if(num(hs) && num(tp) && hs >= 1 && tp <= 6) motivo = "ondas de " + f1(hs) + " m muito juntas (" + Math.round(tp) + " s entre uma e outra)";
      if(motivo){ if((num(v) && v >= 25) || (num(hs) && hs >= 1.6)) n = 2;
        return { n: n, ic: "wave", tit: "Mar " + (/cruzando/.test(motivo) ? "cruzado" : "picado") + " " + (t === ini ? "agora" : quando(t)), txt: "Para barco pequeno: " + motivo + ". O barco bate e embarca água mesmo com onda que parece baixa. Reduza a velocidade e corte as ondas na diagonal." };
      }
    }
    return null;
  }
  /* 6. janela de barco */
  function okBarco(t){
    var v = w("wind_speed_10m", t), g = w("wind_gusts_10m", t), hs = m("wave_height", t), tp = m("wave_period", t), pr = w("precipitation", t);
    var mot = [];
    if(num(v) && v > 18) mot.push("vento " + Math.round(v) + " km/h" + (num(w("wind_direction_10m", t)) ? " de " + rosa(w("wind_direction_10m", t)) : ""));
    if(num(g) && g > 30) mot.push("rajadas de " + Math.round(g) + " km/h");
    if(num(hs) && hs > 1.3) mot.push("ondas de " + f1(hs) + " m");
    else if(num(hs) && num(tp) && hs >= 0.9 && tp <= 6) mot.push("mar curto e picado");
    if(num(pr) && pr >= 2.5) mot.push("chuva forte");
    return { ok: !mot.length && num(v), mot: mot };
  }
  function janelaBarco(){
    var ini = hora0(), run = null, prim = null;
    for(var t = ini; t < ini + 48 * 3600000; t += 3600000){
      var h = new Date(t).getHours(), luz = h >= 5 && h <= 18, o = okBarco(t);
      if(luz && o.ok){ if(!run) run = { a: t, b: t + 3600000 }; else run.b = t + 3600000; }
      else { if(run && run.b - run.a >= 3 * 3600000){ prim = run; prim.depois = o.mot; break; } run = null; }
    }
    if(!prim && run && run.b - run.a >= 3 * 3600000) prim = run;
    if(!prim) return { n: 2, ic: "boat", tit: "Sem janela boa para barco pequeno", txt: "Nas próximas 48 h não há 3 horas seguidas com vento até 18 km/h, rajada até 30 e ondas até 1,3 m durante o dia." };
    var agora = prim.a <= ini, depois = prim.depois && prim.depois.length ? " Depois piora: " + prim.depois.join(" e ") + "." : "";
    return { n: agora && prim.b - Date.now() < 2.5 * 3600000 ? 1 : 0, ic: "boat", tit: agora ? "Barco: bom agora, volte até " + hm(prim.b) : "Barco: saia " + quandoC(prim.a) + ", volte até " + hm(prim.b), txt: "Janela de " + Math.round((prim.b - prim.a) / 3600000) + " h com vento fraco, sem rajada forte e mar baixo." + depois + " Calculado para barco pequeno e caiaque." };
  }

  /* 7. previsão por peixe */
  function frenteRecente(t){ for(var k = t - 48 * 3600000; k <= t; k += 3600000){ var d = w("wind_direction_10m", k), v = w("wind_speed_10m", k); if(num(d) && num(v) && d >= 170 && d <= 255 && v >= 15) return true; } return false; }
  function aguaPraia(t){
    try{ if(!CF.agua) return null; var pl = CFPrev.place(), best = null, bd = 1e9; praias().forEach(function(P, i){ var d = distM(pl.lat, pl.lon, P.la, P.lo); if(d < bd){ bd = d; best = i; } }); return best === null ? null : CF.agua.avaliar(best, t); }catch(e){ return null; }
  }
  var REGRAS = {
    robalo: function(c){ var s = 40, r = [];
      if(c.nv === 1){ s += 25; r.push("água meio turva"); } else if(c.nv === 2) s += 5; else if(c.nv === 0) s -= 5;
      if(c.mr.enchendo){ s += 12; r.push("maré enchendo"); }
      if(c.per === "amanhecer" || c.per === "entardecer"){ s += 12; r.push(c.per); } else if(c.per === "noite") s += 6;
      if(num(c.dp) && c.dp <= -1.5){ s += 10; r.push("pressão caindo"); }
      if(num(c.sst)){ if(c.sst >= 21 && c.sst <= 28) s += 8; else s -= 10; }
      if(num(c.hs) && c.hs >= 0.5 && c.hs <= 1.5) s += 5; return [s, r]; },
    tainha: function(c){ var s = 30, r = [];
      if(c.mes >= 4 && c.mes <= 7){ s += 20; r.push("época da corrida"); } else s -= 20;
      if(c.frente){ s += 25; r.push("frente fria recente"); }
      if(num(c.sst) && c.sst <= 22){ s += 15; r.push("água a " + Math.round(c.sst) + " °C"); }
      if(c.per === "dia" || c.per === "amanhecer") s += 5; return [s, r]; },
    lula: function(c){ var s = 35, r = [];
      if(c.per === "noite"){ s += 15; r.push("noite"); } else s -= 30;
      if(num(c.ilum)){ if(c.ilum < 35){ s += 15; r.push("lua escura"); } else if(c.ilum > 85) s -= 10; }
      if(c.nv === 0){ s += 15; r.push("água limpa"); } else if(c.nv === 2) s -= 25;
      if(num(c.sst) && c.sst >= 18 && c.sst <= 24) s += 10;
      if(num(c.v) && c.v < 12) s += 8; if(num(c.hs) && c.hs < 1) s += 7;
      if(c.mes >= 10 || c.mes <= 2){ s += 10; r.push("temporada"); } return [s, r]; },
    anchova: function(c){ var s = 35, r = [];
      if(c.mes >= 4 && c.mes <= 9){ s += 15; r.push("inverno"); }
      if(num(c.sst) && c.sst >= 17 && c.sst <= 22){ s += 15; r.push("água fria"); }
      if(num(c.hs) && c.hs >= 1 && c.hs <= 2){ s += 10; r.push("mar mexido no costão"); }
      if(c.siz){ s += 10; r.push("maré grande"); }
      if(c.per === "amanhecer"){ s += 8; r.push("amanhecer"); } if(c.nv !== 2) s += 5; return [s, r]; },
    corvina: function(c){ var s = 40, r = [];
      if(c.per === "noite"){ s += 12; r.push("noite"); }
      if(c.nv === 1){ s += 10; r.push("água meio turva"); }
      if(c.mr.enchendo){ s += 8; r.push("maré enchendo"); }
      if(num(c.hs) && c.hs < 1.2) s += 5; if(num(c.dp) && c.dp <= 0.5) s += 5; return [s, r]; },
    espada: function(c){ var s = 35, r = [];
      if(c.per === "noite" || c.per === "entardecer"){ s += 10; r.push(c.per); }
      if(c.mes >= 4 && c.mes <= 8){ s += 12; r.push("inverno"); }
      if(num(c.sst) && c.sst >= 18 && c.sst <= 22){ s += 10; r.push("água fria"); }
      if(c.nv === 0){ s += 8; r.push("água limpa"); } return [s, r]; },
    bonito: function(c){ var s = 30, r = [];
      if(c.mes >= 10 || c.mes <= 3){ s += 12; r.push("verão"); }
      if(num(c.sst) && c.sst >= 22 && c.sst <= 27){ s += 15; r.push("água quente"); }
      if(c.nv === 0){ s += 10; r.push("água azul"); }
      if(num(c.cv) && c.cv >= 0.8){ s += 10; r.push("correnteza"); }
      if(c.per === "amanhecer"){ s += 8; r.push("amanhecer"); } return [s, r]; }
  };
  var NOMES_PX = { robalo: "Robalo", tainha: "Tainha", lula: "Lula", anchova: "Anchova", corvina: "Corvina", espada: "Espada", bonito: "Bonito" };
  var cachePx = { k: "", v: null };
  function porPeixe(){
    var ini = hora0(), k = ini + "|" + (W() ? W().time[0] : "") + "|" + (CF.agua && CF.agua._ts ? CF.agua._ts() : "");
    if(cachePx.k === k) return cachePx.v;
    var best = {};
    for(var t = ini; t < ini + 5 * 86400000; t += 3600000){
      if(!num(w("wind_speed_10m", t))) continue;
      var x = aguaPraia(t), lu = lua(t), p0 = w("pressure_msl", t), p6 = w("pressure_msl", t - 6 * 3600000);
      var c = { nv: x ? x.nv : null, mr: mareEm(t), per: periodo(t), dp: num(p0) && num(p6) ? p0 - p6 : null, sst: m("sea_surface_temperature", t), hs: m("wave_height", t), v: w("wind_speed_10m", t), cv: m("ocean_current_velocity", t), mes: new Date(t).getMonth(), frente: frenteRecente(t), ilum: lu ? lu.illum * 100 : null, siz: sizigia(t) };
      Object.keys(REGRAS).forEach(function(id){ var o = REGRAS[id](c), s = Math.max(0, Math.min(100, Math.round(o[0]))); if(!best[id] || s > best[id].s) best[id] = { id: id, s: s, t: t, r: o[1] }; });
    }
    var l = Object.keys(best).map(function(id){ return best[id]; }).sort(function(a, b){ return b.s - a.s; });
    cachePx = { k: k, v: l }; return l;
  }
  function itemPeixe(){
    var l = porPeixe(); if(!l.length) return null;
    var bons = l.filter(function(x){ return x.s >= 60; }).slice(0, 3); if(!bons.length) bons = l.slice(0, 2);
    return { n: 0, ic: "fish", tit: "Melhor hora por peixe: " + NOMES_PX[bons[0].id].toLowerCase() + " " + quandoC(bons[0].t), txt: bons.map(function(x){ return NOMES_PX[x.id] + " " + quandoC(x.t) + " (nota " + x.s + (x.r.length ? ": " + x.r.slice(0, 3).join(", ") : "") + ")"; }).join(". ") + ". Nos próximos 5 dias.", pxs: l };
  }
  function corridaTainha(){
    var l = porPeixe(), x = l.filter(function(y){ return y.id === "tainha"; })[0];
    if(!x || x.s < 75) return null;
    return { n: 1, ic: "fish", tit: "Corrida da tainha provável " + quandoC(x.t).split(" ")[0], txt: "Frente fria e água esfriando na época da tainha: os cardumes costumam subir a costa nos dias seguintes. Fique de olho nas praias de tombo e nos canais." };
  }
  /* 8. ressurgência */
  function contaNE(a, b){ var n = 0; for(var t = a; t < b; t += 3600000){ var d = w("wind_direction_10m", t), v = w("wind_speed_10m", t); if(num(d) && num(v) && d >= 20 && d <= 100 && v >= 14) n++; } return n; }
  function ressurgencia(){
    var t = hora0(), passado = contaNE(t - 48 * 3600000, t), futuro = contaNE(t, t + 48 * 3600000);
    var a = m("sea_surface_temperature", t), b = m("sea_surface_temperature", t - 48 * 3600000), c = m("sea_surface_temperature", t + 48 * 3600000);
    if(passado >= 20 && num(a) && ((num(b) && b - a >= 1) || a <= 20)) return { n: 0, ic: "fish", tit: "Ressurgência: água fria e clara subiu", txt: "Nordeste firme há " + passado + " h trouxe água do fundo para a costa (agora " + Math.round(a) + " °C" + (num(b) ? ", era " + Math.round(b) + " °C" : "") + "). Peixe de água quente some; lula, anchova, espada e sardinha podem aparecer." };
    if(futuro >= 20) return { n: 0, ic: "fish", tit: "Ressurgência possível nos próximos dias", txt: "Nordeste firme por " + futuro + " das próximas 48 h: a água pode esfriar 1 a 3 °C e ficar mais clara" + (num(a) && num(c) && c < a - 0.5 ? " (previsão: de " + Math.round(a) + " para " + Math.round(c) + " °C)" : "") + ". Bom para lula; peixe de praia fica parado." };
    return null;
  }
  /* 9. pressão */
  function pressao(){
    var t = hora0(), p = w("pressure_msl", t), p6 = w("pressure_msl", t - 6 * 3600000), p12a = w("pressure_msl", t - 12 * 3600000), p12 = w("pressure_msl", t + 12 * 3600000);
    if(!num(p)) return null;
    if(num(p6) && p - p6 <= -2) return { n: 0, ic: "gauge", tit: "Pressão caindo rápido", txt: "Caiu " + f1(p6 - p) + " hPa em 6 h (agora " + Math.round(p) + " hPa). Antes da frente o peixe costuma ficar agitado e comer: aproveite as próximas horas." };
    if(num(p12a) && p - p12a >= 3) return { n: 0, ic: "gauge", tit: "Pressão subindo forte", txt: "Subiu " + f1(p - p12a) + " hPa em 12 h, depois da frente. O peixe costuma ficar parado por 1 ou 2 dias: pesque no fundo, devagar e com isca natural." };
    if(num(p12) && p12 - p <= -3) return { n: 0, ic: "gauge", tit: "Pressão vai cair nas próximas horas", txt: "Deve cair " + f1(p - p12) + " hPa até " + quando(t + 12 * 3600000) + ". A melhor janela costuma ser antes da virada do tempo." };
    return { n: 0, ic: "gauge", tit: "Pressão estável (" + Math.round(p) + " hPa)", txt: "Sem mudança forte de pressão: o peixe deve seguir no ritmo normal da maré e da lua." };
  }
  /* 10. água-viva */
  function aguaViva(){
    var pl = CFPrev.place(), n = normal("lugar", pl.lat, pl.lon); if(n === null) return null;
    var t = hora0(), sst = m("sea_surface_temperature", t), cont = 0, fut = 0;
    var mar = function(k){ var d = w("wind_direction_10m", k), v = w("wind_speed_10m", k); return num(d) && num(v) && v >= 10 && dif(d, n) <= 60; };
    for(var k = t - 48 * 3600000; k <= t; k += 3600000) if(mar(k)) cont++;
    for(var j = t; j < t + 24 * 3600000; j += 3600000) if(mar(j)) fut++;
    var mes = new Date().getMonth(), lim = mes >= 11 || mes <= 2 ? 12 : 18;
    if(!num(sst) || sst < 23) return null;
    if(cont >= lim) return { n: 1, ic: "alert", tit: "Risco de água-viva na beira", txt: "Vento do mar há " + cont + " h e água a " + Math.round(sst) + " °C: a água-viva se junta na beira da praia. Cuidado ao entrar na água e ao mexer na rede." };
    if(fut >= 14) return { n: 0, ic: "alert", tit: "Água-viva pode aparecer amanhã", txt: "Vento do mar por " + fut + " das próximas 24 h, com água a " + Math.round(sst) + " °C." };
    return null;
  }
  /* 11. maré meteorológica: quanto a maré sobe acima da tábua com pressão baixa e vento sul */
  function sobreMare(t){
    var p = w("pressure_msl", t); if(!num(p)) return null;
    var ib = (1013 - p) * 1.0, soma = 0, n = 0;
    for(var k = t - 12 * 3600000; k <= t; k += 3600000){ var d = w("wind_direction_10m", k), v = w("wind_speed_10m", k); if(!num(d) || !num(v)) continue; var a = dif(d, 205); soma += a < 90 ? v * Math.cos(a * Math.PI / 180) : 0; n++; }
    var set = n ? Math.max(0, soma / n - 8) * 0.9 : 0;
    return Math.round(ib + set);
  }
  function mareMeteo(){
    var ms = []; try{ ms = CFPrev.mares().filter(function(e){ return e.tipo === "alta" && e.t > Date.now() - 3600000 && e.t < Date.now() + 48 * 3600000; }); }catch(e){}
    var pior = null;
    ms.forEach(function(e){ var s = sobreMare(Math.floor(e.t / 3600000) * 3600000); if(num(s) && (!pior || s > pior.s)) pior = { e: e, s: s }; });
    if(!pior) return null;
    if(pior.s < 12) return { n: 0, ic: "wave", tit: "Maré deve seguir a tábua", txt: "Pressão e vento normais: nas próximas 48 h a maré não deve subir além do previsto." };
    var nv = num(pior.e.nivel) ? pior.e.nivel : null;
    return { n: pior.s >= 35 ? 2 : pior.s >= 20 ? 1 : 0, ic: "wave", tit: "Maré " + pior.s + " cm acima da tábua " + quandoC(pior.e.t), txt: "Pressão baixa e vento de sul empurram o mar para a costa." + (nv !== null ? " A cheia de " + quando(pior.e.t) + " deve chegar a uns " + f1(nv + pior.s / 100) + " m em vez de " + f1(nv) + " m." : "") + (pior.s >= 30 ? " O mar pode tomar a faixa de areia e as barras de rio ficam fortes: tire o barco e as coisas de perto da água." : "") };
  }
  /* 12. o que levar */
  function oQueLevar(){
    var agora = Date.now(), base = new Date(); if(base.getHours() >= 18){ base.setDate(base.getDate() + 1); base.setHours(4, 0, 0, 0); }
    var ini = Math.max(hora0(), base.getTime()), fim = new Date(ini); fim.setHours(21, 0, 0, 0);
    var l = [], chuva = null, fria = null, umido = false, raj = 0;
    for(var t = ini; t <= fim.getTime(); t += 3600000){
      var pr = w("precipitation", t), pp = w("precipitation_probability", t), at = w("apparent_temperature", t), rh = w("relative_humidity_2m", t), g = w("wind_gusts_10m", t), h = new Date(t).getHours();
      if(!chuva && ((num(pr) && pr >= 0.5) || (num(pp) && pp >= 60))) chuva = t;
      if(num(at) && (h <= 7 || h >= 18) && (fria === null || at < fria)) fria = at;
      if(num(rh) && rh >= 92 && (h <= 6 || h >= 19)) umido = true;
      if(num(g) && g > raj) raj = g;
    }
    if(chuva) l.push("capa de chuva (a partir de " + hm(chuva) + ")");
    if(fria !== null && fria < 18) l.push("agasalho (sensação de " + Math.round(fria) + " °C " + (new Date(ini).getHours() < 8 ? "cedo" : "à noite") + ")");
    if(umido) l.push("casaco que não molhe (sereno forte)");
    if(raj >= 35) l.push("boné com cordão e prenda as coisas (rajadas de " + Math.round(raj) + " km/h)");
    try{ var e = CF.pescaMais && CF.pescaMais._X && CF.pescaMais._X.extra, mx = 0; if(e) e.time.forEach(function(tt, k){ if(tt.slice(0, 10) === dia(new Date(ini)) && num(e.uv[k]) && e.uv[k] > mx) mx = e.uv[k]; }); if(mx >= 6) l.push("protetor solar e camisa de manga (UV " + Math.round(mx) + ")"); }catch(er){}
    l.push("água para beber");
    return { n: 0, ic: "bag", tit: "O que levar " + (dia(new Date(ini)) === dia(new Date(agora)) ? "hoje" : "amanhã"), txt: l.join(", ").replace(/^./, function(c){ return c.toUpperCase(); }) + "." };
  }

  /* clorofila (satélite NASA GIBS, imagem do dia mais recente sem nuvem) */
  var CLO = { comp: null, data: null, ts: 0, baixando: null, lay: null, on: false, stats: null };
  var CAMADAS = ["OCI_PACE_Chlorophyll_a", "MODIS_Aqua_L2_Chlorophyll_A", "VIIRS_NOAA20_Chlorophyll_a", "VIIRS_NOAA21_Chlorophyll_a", "MODIS_Terra_L2_Chlorophyll_A"];
  try{ CLO.on = localStorage.getItem("cf_clo") === "1"; }catch(e){}
  var HUE = [[280, 16], [256, 32], [241, 48], [223, 64], [202, 80], [182, 96], [154, 112], [124, 128], [92, 144], [62, 160], [46, 176], [31, 192], [16, 208], [1, 224]];
  function rgbIdx(r, g, b){
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b); if(mx < 20) return null;
    if(mx - mn < 10) return null;
    var h; if(mx === r) h = ((g - b) / (mx - mn) + 6) % 6; else if(mx === g) h = (b - r) / (mx - mn) + 2; else h = (r - g) / (mx - mn) + 4; h *= 60;
    if(h > 300) h = 0;
    if(h <= 1.5 && r < 250) return 224 + (255 - r) / 150 * 31;
    for(var i = 0; i < HUE.length - 1; i++){ var a = HUE[i], c = HUE[i + 1]; if(h <= a[0] && h >= c[0]) return a[1] + (a[0] - h) / (a[0] - c[0]) * (c[1] - a[1]); }
    return h > 280 ? 16 : 224;
  }
  function idxChl(i){ return Math.pow(10, -2 + Math.max(0, i - 1) * 3.301 / 253); }
  var TX = [47, 48], TY = 72, Z = 7;
  function lonX(x){ return x / Math.pow(2, Z) * 360 - 180; }
  function latY(y){ var n = Math.PI * (1 - 2 * y / Math.pow(2, Z)); return Math.atan(Math.sinh(n)) * 180 / Math.PI; }
  function yLat(la){ var r = la * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, Z); }
  function imgDe(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error("http"); return r.blob(); }).then(function(b){ return new Promise(function(res, rej){ var im = new Image(); im.onload = function(){ res(im); }; im.onerror = rej; im.src = URL.createObjectURL(b); }); }); }
  function baixarClo(forcar){
    if(!forcar && CLO.comp && Date.now() - CLO.ts < 8 * 3600000) return Promise.resolve(CLO);
    if(CLO.baixando) return CLO.baixando;
    var cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
    var cx = cv.getContext("2d"), alvo = cx.getImageData(0, 0, 512, 256), cheio = 0, datas = {};
    var C = typeof COSTA_UBA !== "undefined" ? COSTA_UBA : { la0: -23.7, la1: -23.2, lo0: -45.38, lo1: -44.64 };
    var x0 = Math.floor(((C.lo0 + 180) / 360 * 128 - TX[0]) * 256), x1 = Math.ceil(((C.lo1 + 180) / 360 * 128 - TX[0]) * 256), y0 = Math.floor((yLat(C.la1) - TY) * 256), y1 = Math.ceil((yLat(C.la0) - TY) * 256);
    var area = (x1 - x0) * (y1 - y0);
    var lista = []; for(var d = 0; d < 8; d++) CAMADAS.forEach(function(L){ lista.push({ d: d, L: L }); });
    var i = 0;
    CLO.baixando = new Promise(function(res){
      (function prox(){
        if(i >= lista.length || cheio >= area * 0.85){ fim(); return; }
        var it = lista[i++], dt = new Date(Date.now() - it.d * 86400000), ds = dia(dt);
        Promise.all(TX.map(function(x){ return imgDe("https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/" + it.L + "/default/" + ds + "/GoogleMapsCompatible_Level7/" + Z + "/" + TY + "/" + x + ".png").catch(function(){ return null; }); })).then(function(ims){
          var tmp = document.createElement("canvas"); tmp.width = 512; tmp.height = 256; var tc = tmp.getContext("2d");
          ims.forEach(function(im, k){ if(im) tc.drawImage(im, k * 256, 0); });
          var src = tc.getImageData(0, 0, 512, 256).data, A = alvo.data;
          for(var yy = y0; yy < y1; yy++) for(var xx = x0; xx < x1; xx++){ var o = (yy * 512 + xx) * 4; if(A[o + 3] || !src[o + 3]) continue; A[o] = src[o]; A[o + 1] = src[o + 1]; A[o + 2] = src[o + 2]; A[o + 3] = 255; cheio++; datas[ds] = (datas[ds] || 0) + 1; }
          setTimeout(prox, 30);
        });
      })();
      function fim(){
        cx.putImageData(alvo, 0, 0);
        var ds = Object.keys(datas).sort(); CLO.comp = cv; CLO.data = ds.length ? ds[ds.length - 1] : null; CLO.dataIni = ds[0] || null; CLO.ts = Date.now(); CLO.baixando = null; CLO.cob = area ? cheio / area : 0;
        CLO.stats = estatClo(); res(CLO);
        try{ if(CLO.on) desenharClo(); }catch(e){}
        try{ if(CF.pescaMais) CF.pescaMais.render(); }catch(e){}
      }
    });
    return CLO.baixando;
  }
  function estatClo(){
    if(!CLO.comp) return null;
    var mv = CF.marVivo, d = CLO.comp.getContext("2d").getImageData(0, 0, 512, 256).data, n = 0, alta = 0, mt = 0, soma = 0;
    for(var y = 0; y < 256; y++) for(var x = 0; x < 512; x++){
      var o = (y * 512 + x) * 4; if(!d[o + 3]) continue;
      var lo = lonX(TX[0] + (x + 0.5) / 256), la = latY(TY + (y + 0.5) / 256);
      if(la > -23.2 || la < -23.7 || lo < -45.38 || lo > -44.64) continue;
      if(mv && mv.marEm){ var me = mv.marEm(la, lo); if(me !== null && me < 0.5) continue; }
      var i = rgbIdx(d[o], d[o + 1], d[o + 2]); if(i === null) continue;
      var c = idxChl(i); n++; soma += Math.log(c); if(c >= 8) mt++; if(c >= 3) alta++;
    }
    if(!n) return null;
    return { n: n, media: Math.exp(soma / n), alta: alta / n, muito: mt / n };
  }
  function desenharClo(){
    var mp = typeof MapC !== "undefined" && MapC.map; if(!mp) return;
    if(CLO.lay){ mp.removeLayer(CLO.lay); CLO.lay = null; }
    if(!CLO.on || !CLO.comp) return;
    var mv = CF.marVivo, alfa = mv && mv.costaAlfa ? mv.costaAlfa() : null, C = mv && mv.costa ? mv.costa() : null;
    var b = [[latY(TY + 1), lonX(TX[0])], [latY(TY), lonX(TX[1] + 1)]], src = CLO.comp;
    if(alfa && C){
      var Wd = 740, Hd = 500, cv = document.createElement("canvas"); cv.width = Wd; cv.height = Hd; var cx = cv.getContext("2d");
      var sx = ((C.lo0 + 180) / 360 * 128 - TX[0]) * 256, sx2 = ((C.lo1 + 180) / 360 * 128 - TX[0]) * 256, sy = (yLat(C.la1) - TY) * 256, sy2 = (yLat(C.la0) - TY) * 256;
      cx.imageSmoothingEnabled = true; cx.drawImage(CLO.comp, sx, sy, sx2 - sx, sy2 - sy, 0, 0, Wd, Hd);
      cx.globalCompositeOperation = "destination-in"; cx.drawImage(alfa, 0, 0, Wd, Hd);
      src = cv; b = [[C.la0, C.lo0], [C.la1, C.lo1]];
    }
    CLO.lay = L.imageOverlay(src.toDataURL("image/png"), b, { opacity: 0.72, interactive: false, className: "clo-lay", attribution: "Clorofila: NASA GIBS" }).addTo(mp);
    legendaClo();
  }
  function legendaClo(){
    var wrap = $("cfMap") && $("cfMap").parentNode; if(!wrap) return;
    var lg = $("cloLeg");
    if(!CLO.on){ if(lg) lg.remove(); return; }
    if(!lg){ lg = document.createElement("div"); lg.id = "cloLeg"; lg.className = "clo-leg"; wrap.appendChild(lg); lg.addEventListener("click", function(){ ligarClo(false); }); }
    var s = CLO.stats, dt = CLO.data ? CLO.data.slice(8, 10) + "/" + CLO.data.slice(5, 7) : "";
    lg.innerHTML = "<b>" + I("leaf", "i-xs") + "Alga na água (satélite" + (dt ? " até " + dt : "") + ")</b><i class='clo-bar'></i><span><em>pouca</em><em>muita</em></span>" + (s ? "<small>" + txtClo(s) + "</small>" : "") + "<small class='clo-x'>Toque para fechar</small>";
  }
  function txtClo(s){ return s.muito >= 0.12 ? "Muita alga perto da costa" : s.alta >= 0.25 ? "Água verde em parte da costa" : s.media < 1 ? "Água azul e limpa" : "Normal para a costa"; }
  function ligarClo(on){
    CLO.on = on; try{ localStorage.setItem("cf_clo", on ? "1" : "0"); }catch(e){}
    var sw = $("cloSw"); if(sw) sw.classList.toggle("on", on);
    if(on){ toast("Buscando a imagem de satélite da clorofila…"); baixarClo(false).then(function(){ desenharClo(); if(!CLO.stats) toast("Nuvens cobriram a costa nos últimos dias. Tente mais tarde."); }); }
    else desenharClo(), legendaClo();
  }
  function ligarMenuClo(){
    var menu = $("mapLayMenu"); if(!menu || $("cloSw")) return;
    var ult = menu.querySelector("[data-lay='baixar']");
    var b = document.createElement("button"); b.setAttribute("data-clo", "1"); b.innerHTML = I("leaf") + "<span>Alga na água (satélite)</span><i class='mm-sw' id='cloSw'></i>";
    menu.insertBefore(b, ult);
    $("cloSw").classList.toggle("on", CLO.on);
    menu.addEventListener("click", function(e){ if(!e.target.closest("[data-clo]")) return; e.stopPropagation(); ligarClo(!CLO.on); }, true);
  }
  function itemClo(){
    var s = CLO.stats; if(!s) return null;
    var dt = CLO.data ? CLO.data.slice(8, 10) + "/" + CLO.data.slice(5, 7) : "";
    if(s.muito >= 0.12) return { n: 1, ic: "leaf", tit: "Muita alga perto da costa", txt: "O satélite (imagem até " + dt + ") mostra água bem verde em " + Math.round(s.muito * 100) + "% do mar perto de Ubatuba: pode ser uma floração de algas. Maré vermelha só é confirmada por análise da água: não coma marisco cru da área e veja os boletins da CETESB.", clo: 1 };
    if(s.alta >= 0.25) return { n: 0, ic: "leaf", tit: "Água esverdeada em parte da costa", txt: "Satélite até " + dt + ": mais alga que o normal em " + Math.round(s.alta * 100) + "% do mar perto da costa. Água verde atrai sardinha e peixe miúdo, e atrás deles vêm os predadores.", clo: 1 };
    return { n: 0, ic: "leaf", tit: s.media < 1 ? "Água azul e limpa no satélite" : "Alga normal no satélite", txt: "Imagem de satélite até " + dt + ". Veja no mapa: Camadas, Alga na água.", clo: 1 };
  }

  function itens(){
    var L0 = [], add = function(g, f){ try{ var x = f(); if(x){ x.g = g; L0.push(x); } }catch(e){} };
    add("seg", janelaBarco); add("seg", marCruzado); add("seg", costao); add("seg", valas); add("seg", mareMeteo); add("seg", aguaViva); add("seg", oQueLevar);
    add("px", abrigo); add("px", arrebentacao); add("px", itemPeixe); add("px", corridaTainha); add("px", pressao); add("px", ressurgencia); add("px", itemClo);
    return L0;
  }
  function wire(){
    var n = 0; (function t(){ if(typeof MapC === "undefined" || !MapC.map || !$("mapLayMenu")){ if(++n < 60) setTimeout(t, 500); return; } ligarMenuClo(); if(CLO.on) baixarClo(false).then(desenharClo); })();
    setTimeout(function(){ if(navigator.onLine) baixarClo(false).catch(function(){}); }, 9000);
  }
  return { wire: wire, itens: itens, abrigo: abrigo, arrebentacao: arrebentacao, valas: valas, costao: costao, marCruzado: marCruzado, janelaBarco: janelaBarco, porPeixe: porPeixe, ressurgencia: ressurgencia, pressao: pressao, aguaViva: aguaViva, sobreMare: sobreMare, mareMeteo: mareMeteo, oQueLevar: oQueLevar, clo: CLO, baixarClo: baixarClo, ligarClo: ligarClo, quebra: quebra, condEm: condEm, rgbIdx: rgbIdx, idxChl: idxChl };
})();
CF.maisPrev = MaisPrev;
function wireMaisPrev(){ try{ MaisPrev.wire(); }catch(e){} }
