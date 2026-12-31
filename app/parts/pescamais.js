var PescaMais = (function(){
  var X = { extra: null, extraTs: 0, extraLugar: "", buscando: null, marinha: null, marinhaTs: 0 };
  var KX = "cf_pm_extra1", KM = "cf_pm_marinha1";
  try{ var c0 = JSON.parse(localStorage.getItem(KX) || "null"); if(c0){ X.extra = c0.d; X.extraTs = c0.ts; X.extraLugar = c0.l; } }catch(e){}
  try{ var m0 = JSON.parse(localStorage.getItem(KM) || "null"); if(m0){ X.marinha = m0.d; X.marinhaTs = m0.ts; } }catch(e){}
  function num(x){ return typeof x === "number" && isFinite(x); }
  function telaAtiva(id){ var s = $(id); return !!(s && s.classList.contains("active")); }
  function p2(n){ return String(n).padStart(2, "0"); }
  function chave(d){ return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + "T" + p2(d.getHours()) + ":00"; }
  function dia(d){ return chave(d).slice(0, 10); }
  function st(){ try{ return CFPrev._t.state; }catch(e){ return null; } }
  function idx(h, t){ if(!h || !h.time) return -1; return h.time.indexOf(chave(new Date(t))); }
  function hm(t){ var d = new Date(t); return p2(d.getHours()) + "h" + (d.getMinutes() ? p2(d.getMinutes()) : ""); }
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function quando(t){
    var d = new Date(t), hoje = dia(new Date()), am = dia(new Date(Date.now() + 86400000));
    var dd = dia(d) === hoje ? "hoje" : dia(d) === am ? "amanhã" : DIAS[d.getDay()];
    return dd + " às " + hm(t);
  }
  function rosaTxt(g){ return ["norte", "nordeste", "leste", "sudeste", "sul", "sudoeste", "oeste", "noroeste"][Math.round(((g % 360) + 360) % 360 / 45) % 8]; }
  function angDif(a, b){ var d = Math.abs(((a - b) % 360 + 360) % 360); return d > 180 ? 360 - d : d; }

  /* dados extras: dois modelos e UV */
  function baixarExtra(forcar){
    var pl = CFPrev.place(), lugar = pl.lat.toFixed(2) + "," + pl.lon.toFixed(2);
    if(!forcar && X.extra && X.extraLugar === lugar && Date.now() - X.extraTs < 3 * 3600000) return Promise.resolve(X.extra);
    if(X.buscando) return X.buscando;
    var u = "https://api.open-meteo.com/v1/forecast?latitude=" + pl.lat.toFixed(2) + "&longitude=" + pl.lon.toFixed(2) + "&hourly=wind_speed_10m,precipitation,uv_index&models=best_match,ecmwf_ifs025,gfs_seamless&forecast_days=7&timezone=America%2FSao_Paulo";
    X.buscando = fetch(u).then(function(r){ if(!r.ok) throw new Error("http"); return r.json(); }).then(function(j){
      var h = j.hourly || {};
      X.extra = { time: h.time || [], uv: h.uv_index_best_match || [], we: h.wind_speed_10m_ecmwf_ifs025 || [], wg: h.wind_speed_10m_gfs_seamless || [], pe: h.precipitation_ecmwf_ifs025 || [], pg: h.precipitation_gfs_seamless || [] };
      X.extraTs = Date.now(); X.extraLugar = lugar; X.buscando = null;
      try{ localStorage.setItem(KX, JSON.stringify({ d: X.extra, ts: X.extraTs, l: lugar })); }catch(e){}
      try{ if(window.ajustarChuvaApp && window.ajustarChuvaApp()) CFPrev.render(); }catch(e){}
      render(); return X.extra;
    }, function(e){ X.buscando = null; throw e; });
    return X.buscando;
  }
  function pedirMarinha(forcar){
    if(!APP || !APP.marinhaAvisos) return;
    if(!forcar && Date.now() - X.marinhaTs < 3 * 3600000) return;
    X.marinhaTs = Date.now();
    try{ APP.marinhaAvisos(); }catch(e){}
  }
  CF.marinhaRes = function(r){
    r = String(r || "");
    if(r.indexOf("ok:") !== 0) return;
    X.marinha = lerMarinha(r.slice(3)); X.marinhaTs = Date.now();
    try{ localStorage.setItem(KM, JSON.stringify({ d: X.marinha, ts: X.marinhaTs })); }catch(e){}
    render();
  };
  function lerMarinha(txt){
    var out = [], partes = txt.split(/AVISO NR /).slice(1);
    partes.forEach(function(p){
      var m = p.match(/^(\d+\/\d+)\s+AVISO DE ([A-ZÇÃÕÁÉÍÓÚÂÊÔ\/ ]+?)\s+EMITIDO/), v = p.match(/VÁLIDO ATÉ (\d{2})(\d{2})(\d{2})Z/);
      if(!m) return;
      var corpo = p.replace(/^[\s\S]*?EMITIDO[^\/]*\/[A-ZÇ]+\/\d{4}\s*/, "").replace(/VÁLIDO ATÉ[\s\S]*$/, "").trim();
      var oce = /ÁREA OCEÂNICA/.test(corpo), desc = corpo.replace(/^[\s\S]*?A PARTIR DE \d+Z\.?\s*/, "").trim(), onde = "";
      if(desc === corpo) desc = corpo.replace(/^[\s\S]*?\.\s*/, "");
      if(!oce){ var mo = corpo.match(/^(.*?)(?: A PARTIR DE| \d)/); onde = mo ? mo[1] : ""; }
      var BF = { 5: "29 a 38", 6: "39 a 49", 7: "50 a 61", 8: "62 a 74", 9: "75 a 88", 10: "89 a 102", 11: "103 a 117", 12: "118+" };
      desc = desc.toLowerCase().replace(/força (\d+)/g, function(x, n){ return "força " + n + (BF[n] ? " (" + BF[n] + " km/h)" : ""); }).replace(/\b(n|ne|e|se|s|sw|w|nw|nne|ene|ese|sse|ssw|wsw|wnw|nnw)\b(?=[\/ ])/g, function(x){ return x.toUpperCase().replace(/W/g, "O").replace(/^E$/, "L"); }).replace(/(\d)\.(\d)/g, "$1,$2");
      corpo = desc.charAt(0).toUpperCase() + desc.slice(1) + (oce ? " Em alto-mar, longe da costa." : onde ? " " + onde.charAt(0) + onde.slice(1).toLowerCase() + "." : "");
      var ate = null;
      if(v){ var now = new Date(), d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), +v[1], +v[2], +v[3])); if(d.getTime() < now.getTime() - 20 * 86400000) d.setUTCMonth(d.getUTCMonth() + 1); ate = d.getTime(); }
      out.push({ nr: m[1], tipo: m[2].trim().toLowerCase(), txt: corpo.slice(0, 260), ate: ate, oceanica: oce });
    });
    return out;
  }

  /* análises */
  function ressaca(){
    var s = st(), m = s && s.marine && s.marine.hourly; if(!m || !m.swell_wave_height) return null;
    var i0 = idx(m, Date.now()); if(i0 < 0) i0 = 0;
    for(var k = i0; k < Math.min(m.time.length, i0 + 72); k++){
      var h = m.swell_wave_height[k], d = m.swell_wave_direction[k], p = m.swell_wave_period[k];
      if(!num(h) || !num(d) || !num(p)) continue;
      if(d >= 150 && d <= 260 && p >= 11 && h >= 1.0){
        var n = h >= 1.6 || (p >= 13 && h >= 1.3) ? 2 : 1, t = new Date(m.time[k]).getTime(), pico = h;
        for(var j = k; j < Math.min(m.time.length, k + 36); j++) if(num(m.swell_wave_height[j]) && m.swell_wave_height[j] > pico) pico = m.swell_wave_height[j];
        return { n: n, ic: "wave", tit: n === 2 ? "Ressaca" : "Ondulação de sul chegando", txt: (k === i0 ? "Agora" : "A partir de " + quando(t)) + ": ondulação de " + rosaTxt(d) + " de " + fmtNum(pico, 1) + " m com " + Math.round(p) + " s. " + (n === 2 ? "Não pesque em pedra baixa nem em costão exposto ao sul: a série chega de surpresa." : "As séries chegam mais fortes no costão virado para o sul. Fique longe da beira da pedra.") };
      }
    }
    return null;
  }
  function frenteFria(){
    var s = st(), w = s && s.weather && s.weather.hourly; if(!w || !w.pressure_msl) return null;
    var i0 = idx(w, Date.now()); if(i0 < 0) i0 = 0;
    for(var k = i0 + 1; k < Math.min(w.time.length, i0 + 60); k++){
      var d = w.wind_direction_10m[k], v = w.wind_speed_10m[k]; if(!num(d) || !num(v)) continue;
      if(d >= 170 && d <= 255 && v >= 15){
        var max = -1e9; for(var j = Math.max(0, k - 24); j <= k; j++) if(num(w.pressure_msl[j]) && w.pressure_msl[j] > max) max = w.pressure_msl[j];
        var cai = max - w.pressure_msl[k];
        var antes = w.wind_direction_10m[Math.max(i0, k - 6)];
        if(cai >= 2.5 || (num(antes) && (antes < 120 || antes > 300))){
          var vmax = v; for(var q = k; q < Math.min(w.time.length, k + 18); q++) if(num(w.wind_speed_10m[q]) && w.wind_speed_10m[q] > vmax) vmax = w.wind_speed_10m[q];
          var t = new Date(w.time[k]).getTime();
          return { n: vmax >= 30 ? 2 : 1, ic: "wind", tit: "Frente fria " + (k - i0 <= 3 ? "chegando agora" : quando(t).replace(" às", " por volta das")), txt: "O vento vira para " + rosaTxt(d) + " (até " + Math.round(vmax) + " km/h) e a pressão cai " + fmtNum(Math.max(cai, 0), 1) + " hPa. Antes da frente o peixe costuma comer bem; depois o mar fica mexido e a água esfria." };
        }
      }
    }
    return null;
  }
  function neblina(){
    var s = st(), w = s && s.weather && s.weather.hourly; if(!w || !w.visibility) return null;
    var i0 = idx(w, Date.now()); if(i0 < 0) i0 = 0;
    for(var k = i0; k < Math.min(w.time.length, i0 + 36); k++){
      var v = w.visibility[k]; if(!num(v) || v >= 1000) continue;
      var f = k, min = v; while(f + 1 < w.time.length && num(w.visibility[f + 1]) && w.visibility[f + 1] < 1000){ f++; if(w.visibility[f] < min) min = w.visibility[f]; }
      var t = new Date(w.time[k]).getTime(), tf = new Date(w.time[f]).getTime() + 3600000;
      return { n: min < 400 ? 2 : 1, ic: "cloud", tit: "Neblina " + (k === i0 ? "agora" : quando(t).split(" às")[0]), txt: "Das " + hm(t) + " às " + hm(tf) + ", visibilidade de " + (min < 1000 ? Math.round(min / 50) * 50 + " m" : "1 km") + ". De barco, espere abrir ou vá devagar, com farol e buzina." };
    }
    return null;
  }
  function horaVoltar(){
    var s = st(), dl = s && s.weather && s.weather.daily; if(!dl || !dl.sunset) return null;
    var hoje = dia(new Date()), k = dl.time.indexOf(hoje); if(k < 0) return null;
    var por = new Date(dl.sunset[k]).getTime(), agora = Date.now();
    if(agora > por + 30 * 60000){ var k2 = dl.time.indexOf(dia(new Date(agora + 86400000))); return k2 >= 0 ? { n: 0, ic: "sun", tit: "Sol nasce " + dl.sunrise[k2].slice(11, 16), txt: "Amanhã o sol se põe às " + dl.sunset[k2].slice(11, 16) + "." } : null; }
    var km = 0; try{ km = +localStorage.getItem("cf_regua_km") || 0; }catch(e){}
    var volta = km > 0.2 ? Math.ceil(km / 25 * 60) + 15 : 30, sair = por - volta * 60000, falta = sair - agora;
    var luz = Math.max(0, Math.round((por - agora) / 60000));
    return { n: falta < 0 ? 2 : falta < 60 * 60000 ? 1 : 0, ic: "clock", tit: falta < 0 ? "Hora de voltar já passou" : "Hora de voltar: " + hm(sair),
      txt: "O sol se põe às " + hm(por) + " (" + (luz >= 60 ? Math.floor(luz / 60) + "h" + p2(luz % 60) : luz + " min") + " de luz)." + (km > 0.2 ? " Com " + fmtNum(km, 1) + " km de volta de barco (última medida da régua), saia até " + hm(sair) + "." : " Meça o caminho de volta com a régua do mapa para o app calcular melhor.") };
  }
  function incerteza(){
    var e = X.extra; if(!e || !e.time.length) return null;
    var dias = {};
    e.time.forEach(function(t, k){
      var h = +t.slice(11, 13), d = t.slice(0, 10); if(h < 5 || h > 19) return;
      var a = dias[d] || (dias[d] = { dv: 0, n: 0, pe: 0, pg: 0 });
      if(num(e.we[k]) && num(e.wg[k])){ a.dv += Math.abs(e.we[k] - e.wg[k]); a.n++; }
      a.pe += e.pe[k] || 0; a.pg += e.pg[k] || 0;
    });
    var ruins = [];
    Object.keys(dias).forEach(function(d){
      var a = dias[d]; if(!a.n) return;
      var dv = a.dv / a.n, dp = Math.abs(a.pe - a.pg), mx = Math.max(a.pe, a.pg);
      var nv = dv > 8 || (dp > 10 && mx > 8) ? 2 : dv > 5 || (dp > 4 && mx > 4) ? 1 : 0;
      if(nv && d !== dia(new Date())) ruins.push({ d: d, nv: nv, dv: dv, dp: dp });
    });
    if(!ruins.length) return { n: 0, ic: "check", tit: "Previsão confiável", txt: "Os dois principais modelos do tempo (europeu e americano) concordam nos próximos dias." };
    var r = ruins[0], dt = new Date(r.d + "T12:00");
    return { n: 0, ic: "info", tit: "Previsão incerta " + (r.d === dia(new Date(Date.now() + 86400000)) ? "amanhã" : "no dia " + p2(dt.getDate()) + "/" + p2(dt.getMonth() + 1) + " (" + DIAS[dt.getDay()] + ")"),
      txt: "Os modelos europeu e americano discordam" + (r.dv > 5 ? " no vento (diferença de " + Math.round(r.dv) + " km/h)" : "") + (r.dp > 4 ? (r.dv > 5 ? " e" : "") + " na chuva (" + Math.round(r.dp) + " mm de diferença)" : "") + ". Confira de novo na véspera." + (ruins.length > 1 ? " Outros dias incertos: " + ruins.slice(1, 4).map(function(x){ var q = new Date(x.d + "T12:00"); return DIAS[q.getDay()]; }).join(", ") + "." : "") };
  }
  function normalCosta(la, lo){
    var mv = CF.marVivo; if(!mv || !mv.costaPronta || !mv.costaPronta()) return 140;
    var nx = 0, ny = 0;
    [0.01, 0.025, 0.05].forEach(function(r){
      for(var b = 0; b < 16; b++){ var a = b * Math.PI / 8, m = mv.marEm(la + Math.cos(a) * r, lo + Math.sin(a) * r * 1.09); if(m !== null){ nx += Math.sin(a) * m; ny += Math.cos(a) * m; } }
    });
    if(!nx && !ny) return 140;
    return (Math.atan2(nx, ny) * 180 / Math.PI + 360) % 360;
  }
  function terral(){
    var s = st(), w = s && s.weather && s.weather.hourly; if(!w) return null;
    var k = idx(w, Date.now()); if(k < 0) return null;
    var d = w.wind_direction_10m[k], v = w.wind_speed_10m[k]; if(!num(d) || !num(v)) return null;
    var pl = CFPrev.place(), n = normalCosta(pl.lat, pl.lon), dif = angDif(d, n);
    if(v < 5) return { n: 0, ic: "wind", tit: "Vento quase parado", txt: "Mar liso na beira: bom para costão, praia e iscas artificiais de superfície." };
    if(dif <= 60) return { n: 0, ic: "wind", tit: "Vento do mar (maral)", txt: "Vento de " + rosaTxt(d) + " a " + Math.round(v) + " km/h vindo do mar: a beira fica mexida e espumada. Bom para robalo na espuma; ruim para arremesso longo contra o vento." };
    if(dif >= 120) return { n: 0, ic: "wind", tit: "Vento da terra (terral)", txt: "Vento de " + rosaTxt(d) + " a " + Math.round(v) + " km/h vindo da serra: o mar fica liso perto da praia e do costão e o arremesso vai mais longe. Cuidado de caiaque: ele empurra para fora." };
    return { n: 0, ic: "wind", tit: "Vento de lado na costa", txt: "Vento de " + rosaTxt(d) + " a " + Math.round(v) + " km/h, paralelo à praia: a linha faz barriga e a isca anda de lado. Use chumbo mais pesado." };
  }
  function faseLua(t){ var f = ((t - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1; return f < 0 ? f + 1 : f; }
  function forcaMare(){
    var f = faseLua(Date.now()), dNova = Math.min(f, 1 - f) * 29.53, dCheia = Math.abs(f - 0.5) * 29.53, dQuarto = Math.min(Math.abs(f - 0.25), Math.abs(f - 0.75)) * 29.53;
    var amp = null;
    try{ var m = CFPrev.mares().filter(function(e){ return dia(new Date(e.t)) === dia(new Date()); }); if(m.length >= 2){ var mx = -9, mn = 9; m.forEach(function(e){ if(e.nivel > mx) mx = e.nivel; if(e.nivel < mn) mn = e.nivel; }); amp = mx - mn; } }catch(e){}
    var a = amp !== null ? " Variação de " + fmtNum(amp, 1) + " m hoje." : "";
    if(Math.min(dNova, dCheia) <= 2.2) return { n: 0, ic: "tide", tit: "Maré grande (sizígia, lua " + (dNova < dCheia ? "nova" : "cheia") + ")", txt: "Correnteza forte nas barras, canais e pontas de costão: o peixe se move mais nas viradas. Use chumbo mais pesado e aproveite a maré bem seca para isca." + a };
    if(dQuarto <= 2.2) return { n: 0, ic: "tide", tit: "Maré pequena (quadratura)", txt: "Pouca correnteza e pouca diferença entre cheia e seca: bom para pesca de fundo e chumbo leve; isca de praia fica mais difícil." + a };
    return { n: 0, ic: "tide", tit: "Maré média", txt: "Correnteza moderada. " + (f < 0.5 ? (f < 0.25 ? "Indo para a quadratura (maré menor)." : "Indo para a lua cheia (maré maior).") : (f < 0.75 ? "Indo para a quadratura (maré menor)." : "Indo para a lua nova (maré maior).")) + a };
  }
  function temporada(){
    var sp = []; try{ sp = CFPrev.species(); }catch(e){}
    var mes = new Date().getMonth(), em = sp.filter(function(x){ return x.meses && x.meses.indexOf(mes) >= 0; });
    var aguaTxt = "";
    try{
      var s = st(), m = s.marine.hourly, k = idx(m, Date.now()), k2 = Math.max(0, k - 48), a = m.sea_surface_temperature[k], b = m.sea_surface_temperature[Math.min(m.time.length - 1, k + 72)];
      if(num(a) && num(b) && b - a <= -1.2){
        var novos = sp.filter(function(x){ return x.sst && num(x.sst[1]) && b >= x.sst[0] && b <= x.sst[1] + 1 && a > x.sst[2]; });
        aguaTxt = " A água vai esfriar de " + fmtNum(a, 0) + " para " + fmtNum(b, 0) + " °C nos próximos dias" + (novos.length ? ": bom sinal para " + novos.slice(0, 3).map(function(x){ return x.nome.split(" /")[0].toLowerCase(); }).join(", ") : "") + ".";
      }else if(num(a) && num(b) && b - a >= 1.2) aguaTxt = " A água vai esquentar de " + fmtNum(a, 0) + " para " + fmtNum(b, 0) + " °C.";
    }catch(e){}
    var nomes = em.map(function(x){ return x.nome.split(" /")[0]; });
    return { n: 0, ic: "fish", tit: "Época agora (" + ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][mes] + ")", txt: (nomes.length ? "Temporada de " + nomes.slice(0, -1).join(", ") + (nomes.length > 1 ? " e " : "") + nomes[nomes.length - 1] + "." : "Mês fraco para as espécies principais.") + aguaTxt };
  }
  function repetirDia(){
    var bons = [];
    try{ bons = listRegs().filter(function(r){ return !r.aberta && r.cond && num(r.cond.onda) && num(r.cond.vento) && (totalPeixes(r) >= 3 || r.nota >= 4 || r.fav); }); }catch(e){}
    if(!bons.length) return null;
    var melhor = null, agora = Date.now();
    for(var t = Math.ceil(agora / 3600000) * 3600000 + 3600000; t < agora + 6 * 86400000; t += 2 * 3600000){
      var h = new Date(t).getHours(); if(h < 5 || h > 19) continue;
      var c = null; try{ c = CFPrev.conditions(t); }catch(e){} if(!c || !num(c.onda) || !num(c.vento)) continue;
      bons.forEach(function(r){
        var x = r.cond, d = Math.abs(c.onda - x.onda) / 0.35 + Math.abs(c.vento - x.vento) / 7 + (c.mare && x.mare && c.mare.split(" ")[0] === x.mare.split(" ")[0] ? 0 : 0.8) + (c.lua && x.lua && c.lua === x.lua ? 0 : 0.4) + (num(c.agua) && num(x.agua) ? Math.abs(c.agua - x.agua) / 2 : 0.3);
        if(d < 2.6 && (!melhor || d < melhor.d)) melhor = { d: d, t: t, r: r };
      });
    }
    if(!melhor) return { n: 0, ic: "book", tit: "Dia parecido com suas boas pescarias", txt: "Nos próximos 6 dias nenhum horário fica parecido com as condições das suas melhores pescarias." };
    var r = melhor.r, px = totalPeixes(r);
    return { n: 0, ic: "book", tit: "Parecido com um dia bom: " + quando(melhor.t), txt: "Mar, vento e maré ficam parecidos com " + (r.titulo ? "\"" + r.titulo + "\"" : "a pescaria") + " de " + brDate(r.data) + (px ? " (" + px + " peixe" + (px > 1 ? "s" : "") + ")" : "") + ". Ondas " + fmtNum(r.cond.onda, 1) + " m e vento " + Math.round(r.cond.vento) + " km/h naquele dia.", rec: r.id };
  }
  function melhorPesqueiro(){
    if(!CF.mapaMais || !CF.mapaMais.nota || !CF.marVivo || !CF.marVivo._D.dados) return null;
    var cand = [];
    try{ listSpots().forEach(function(s){ if(hasLL(s)) cand.push({ n: s.titulo || "Ponto salvo", la: s.lat, lo: s.lon, meu: true }); }); }catch(e){}
    (typeof LUGARES_UBA !== "undefined" ? LUGARES_UBA : []).forEach(function(l){ if(l.t !== "servico") cand.push({ n: l.n, la: l.lat, lo: l.lon }); });
    cand.forEach(function(c){
      var n = CF.mapaMais.nota(c.la, c.lo); c.s = n ? n.s : -1;
      try{ if(CF.agua){ var lista = CF.agua.avaliarTodas(Date.now()), perto = null, dm = 4000; lista.forEach(function(x){ var P = PRAIAS_AGUA[x.i], d = distM(c.la, c.lo, P.la, P.lo); if(d < dm){ dm = d; perto = x; } }); if(perto) c.s -= perto.nv * 8; } }catch(e){}
      if(c.meu) c.s += 3;
    });
    cand = cand.filter(function(c){ return c.s >= 0; }).sort(function(a, b){ return b.s - a.s; }).slice(0, 3);
    if(!cand.length) return null;
    return { n: 0, ic: "flag", tit: "Melhor pesqueiro agora: " + cand[0].n, txt: "Ranking pelo mar, vento, água e maré de cada lugar: " + cand.map(function(c, i){ return (i + 1) + ". " + c.n + " (" + Math.round(c.s) + ")"; }).join(", ") + ".", la: cand[0].la, lo: cand[0].lo };
  }
  function uvCalor(){
    var e = X.extra, s = st(); if(!e) return null;
    var hoje = dia(new Date()), hs = [], mx = 0;
    e.time.forEach(function(t, k){ if(t.slice(0, 10) !== hoje) return; var u = e.uv[k]; if(num(u)){ if(u > mx) mx = u; if(u >= 8) hs.push(+t.slice(11, 13)); } });
    var sens = null; try{ var w = s.weather.hourly; w.time.forEach(function(t, k){ if(t.slice(0, 10) === hoje && num(w.apparent_temperature[k]) && (sens === null || w.apparent_temperature[k] > sens)) sens = w.apparent_temperature[k]; }); }catch(er){}
    if(!mx) return null;
    return { n: mx >= 11 ? 1 : 0, ic: "sun", tit: "Sol " + (mx >= 11 ? "extremo" : mx >= 8 ? "muito forte" : mx >= 6 ? "forte" : "moderado") + " hoje (UV " + Math.round(mx) + ")", txt: (hs.length ? "UV muito alto das " + hs[0] + "h às " + (hs[hs.length - 1] + 1) + "h: chapéu, camisa de manga longa e protetor; água reflete o sol." : "Sem horas de UV muito alto.") + (num(sens) ? " Sensação de até " + Math.round(sens) + " °C." : "") };
  }
  function avisoMarinha(){
    if(!X.marinha) return null;
    var vale = X.marinha.filter(function(a){ return !a.ate || a.ate > Date.now(); });
    if(!vale.length) return Date.now() - X.marinhaTs < 12 * 3600000 ? { n: 0, ic: "shield", tit: "Marinha: sem aviso de mau tempo", txt: "Nenhum aviso em vigor para a área Bravo (litoral de SP e RJ)." } : null;
    var a = vale[0], cost = vale.filter(function(x){ return !x.oceanica; });
    if(cost.length) a = cost[0];
    return { n: a.oceanica ? 1 : 2, ic: "shield", tit: "Marinha: aviso de " + a.tipo, txt: a.txt + (a.ate ? " Válido até " + quando(a.ate) + "." : "") + (vale.length > 1 ? " Mais " + (vale.length - 1) + " aviso(s) na área." : "") };
  }
  function itens(){
    var L0 = [], add = function(g, f){ try{ var x = f(); if(x){ x.g = g; L0.push(x); } }catch(e){} };
    add("seg", avisoMarinha); add("seg", ressaca); add("seg", frenteFria); add("seg", neblina); add("seg", function(){ return CF.chuvaDir && CF.chuvaDir.item(); }); add("seg", horaVoltar); add("seg", uvCalor); add("seg", incerteza);
    add("px", terral); add("px", forcaMare); add("px", melhorPesqueiro); add("px", repetirDia); add("px", function(){ return CF.ferramentas && CF.ferramentas.iscaAgora(); }); add("px", function(){ return CF.ferramentas && CF.ferramentas.itemRelato(); }); add("px", temporada);
    try{ if(CF.maisPrev) L0 = L0.concat(CF.maisPrev.itens()); }catch(e){}
    return L0;
  }

  /* avisos no celular */
  function cfgMeu(){ var a = cfg.meuAviso || {}; return { on: !!a.on, vento: a.vento || 15, onda: a.onda || 1, fds: a.fds !== false, per: a.per || "manha", resumo: a.resumo !== false }; }
  function salvarMeu(a){ cfg.meuAviso = a; saveCfg(); try{ agendarAvisos(true); }catch(e){} }
  function janelasMeu(){
    var a = cfgMeu(), s = st(); if(!a.on || !s || !s.weather) return [];
    var w = s.weather.hourly, m = s.marine && s.marine.hourly, out = [], usado = {};
    var faixa = a.per === "madrugada" ? [4, 7] : a.per === "tarde" ? [14, 18] : a.per === "noite" ? [18, 22] : [6, 11];
    w.time.forEach(function(t, k){
      var d = new Date(t), h = d.getHours(), ms = d.getTime(); if(ms < Date.now() + 3600000 || h < faixa[0] || h > faixa[1]) return;
      if(a.fds && d.getDay() !== 0 && d.getDay() !== 6) return;
      var v = w.wind_speed_10m[k], km = m ? m.time.indexOf(t) : -1, o = km >= 0 ? m.wave_height[km] : null;
      try{ var fo = CF.ferramentas.fator("onda"), fv = CF.ferramentas.fator("vento"); if(fo && num(o)) o *= fo.f; if(fv && num(v)) v *= fv.f; }catch(e){}
      if(!num(v) || v > a.vento || (num(o) && o > a.onda)) return;
      var dd = dia(d); if(usado[dd]) return; usado[dd] = 1;
      out.push({ t: ms, v: v, o: o });
    });
    return out.slice(0, 4);
  }
  function avisosNovos(){
    var out = [], a = cfgMeu();
    janelasMeu().forEach(function(j){
      var vesp = new Date(j.t - 86400000); vesp.setHours(19, 0, 0, 0);
      var quandoAv = vesp.getTime() > Date.now() + 60000 ? vesp.getTime() : j.t - 2 * 3600000;
      if(quandoAv <= Date.now() + 60000) return;
      out.push({ id: "meu" + j.t, t: quandoAv, titulo: "Do jeito que você pediu: " + quando(j.t), texto: "Vento " + Math.round(j.v) + " km/h" + (num(j.o) ? " e ondas de " + fmtNum(j.o, 1) + " m" : "") + " em " + CFPrev.place().nome + "." });
    });
    if(a.resumo){
      for(var d = 0; d < 3; d++){
        var noite = new Date(); noite.setDate(noite.getDate() + d); noite.setHours(20, 0, 0, 0);
        if(noite.getTime() <= Date.now() + 60000) continue;
        var txt = resumoManha(noite.getTime() + 10 * 3600000); if(!txt) continue;
        out.push({ id: "res" + noite.getTime(), t: noite.getTime(), titulo: "Amanhã cedo no mar", texto: txt, acao: "story", botao: "Mandar pro grupo" });
      }
    }
    try{ var r = ressaca(); if(r && r.n === 2) out.push({ id: "ress" + dia(new Date()), t: Date.now() + 5 * 60000, titulo: r.tit, texto: r.txt, acao: "story_alerta", botao: "Avisar o grupo" }); }catch(e){}
    try{ var f = frenteFria(); if(f && f.n >= 1) out.push({ id: "fr" + f.tit, t: Date.now() + 6 * 60000, titulo: f.tit, texto: f.txt }); }catch(e){}
    return out;
  }
  function resumoManha(t6){
    var c = null; try{ c = CFPrev.conditions(t6); }catch(e){} if(!c || !num(c.vento)) return "";
    var p = [];
    p.push("6h: vento " + Math.round(c.vento) + " km/h" + (c.ventoDir ? " de " + c.ventoDir.split(" ")[0] : ""));
    if(num(c.onda)) p.push("ondas " + fmtNum(c.onda, 1) + " m");
    if(c.mare) p.push("maré " + c.mare);
    try{ var mz = CFPrev.mares().filter(function(e){ return e.t > t6 - 2 * 3600000 && e.t < t6 + 8 * 3600000; })[0]; if(mz) p.push((mz.tipo === "alta" ? "cheia" : "baixa") + " às " + hm(mz.t)); }catch(e){}
    try{ if(CF.agua){ var l = CF.agua.avaliarTodas(t6), fv = CF.agua.favoritas ? CF.agua.favoritas() : [];
      if(fv.length){ var mp = l.filter(function(x){ return fv.indexOf(PRAIAS_AGUA[x.i].id) >= 0; }); if(mp.length) p.push("suas praias: " + mp.map(function(x){ return PRAIAS_AGUA[x.i].n.split(" e ")[0].split(" (")[0] + " " + CF.agua.NIV[x.nv].t.toLowerCase(); }).join(", ")); }
      else { var su = l.filter(function(x){ return x.nv === 2; }).length; if(su) p.push(su + " praia" + (su > 1 ? "s" : "") + " com água suja"); } } }catch(e){}
    try{ var j = CFPrev.janelas().filter(function(x){ return x.tipo === "pesca" && x.ini > t6 - 3 * 3600000 && x.ini < t6 + 8 * 3600000; })[0]; if(j) p.push("melhor janela às " + hm(j.ini) + " (nota " + j.nota + ")"); }catch(e){}
    return p.join(", ") + ".";
  }
  function htmlAjustes(){
    var a = cfgMeu(), ch = function(k, v, t){ return "<button class='pchip " + (String(a[k]) === String(v) ? "on" : "") + "' data-pmk='" + k + "' data-pmv='" + v + "'>" + t + "</button>"; };
    var h = "<div class='pm-aj'><div class='set-row'><div>Resumo da noite<small>Às 20h: como vai estar o mar amanhã cedo.</small></div><label class='switch'><input type='checkbox' data-pmsw='resumo'" + (a.resumo ? " checked" : "") + "><i></i></label></div>" +
      "<div class='set-row'><div>Meu aviso de mar<small>Avisa na véspera quando o mar ficar do seu jeito.</small></div><label class='switch'><input type='checkbox' data-pmsw='on'" + (a.on ? " checked" : "") + "><i></i></label></div>";
    if(a.on){
      h += "<div class='pm-lin'><span>Vento até</span><div class='pchips'>" + ch("vento", 10, "10 km/h") + ch("vento", 15, "15") + ch("vento", 20, "20") + ch("vento", 25, "25") + "</div></div>" +
        "<div class='pm-lin'><span>Ondas até</span><div class='pchips'>" + ch("onda", 0.6, "0,6 m") + ch("onda", 1, "1 m") + ch("onda", 1.5, "1,5 m") + ch("onda", 2, "2 m") + "</div></div>" +
        "<div class='pm-lin'><span>Horário</span><div class='pchips'>" + ch("per", "madrugada", "Madrugada") + ch("per", "manha", "Manhã") + ch("per", "tarde", "Tarde") + ch("per", "noite", "Noite") + "</div></div>" +
        "<div class='pm-lin'><span>Dias</span><div class='pchips'>" + ch("fds", true, "Só fim de semana") + ch("fds", false, "Qualquer dia") + "</div></div>";
      var j = janelasMeu();
      h += "<div class='pm-prox'>" + I("bell") + "<span>" + (j.length ? "Próximos: " + j.map(function(x){ return quando(x.t); }).join(", ") : "Nenhum horário assim nos próximos 7 dias.") + "</span></div>";
    }
    return h + "</div>";
  }
  function ligarAjustes(){
    var box = $("avisosBox"); if(!box) return;
    var el = $("pmAjustes");
    if(!el){ el = document.createElement("div"); el.id = "pmAjustes"; box.parentNode.insertBefore(el, box.nextSibling);
      el.addEventListener("change", function(e){ var k = e.target.getAttribute("data-pmsw"); if(!k) return; var a = cfgMeu(); a[k] = e.target.checked; salvarMeu(a); ligarAjustes(); });
      el.addEventListener("click", function(e){ var b = e.target.closest("[data-pmk]"); if(!b) return; var a = cfgMeu(), k = b.getAttribute("data-pmk"), v = b.getAttribute("data-pmv"); a[k] = k === "per" ? v : k === "fds" ? v === "true" : +v; salvarMeu(a); ligarAjustes(); });
    }
    el.innerHTML = htmlAjustes();
  }

  /* tela */
  var COR = ["var(--accent)", "#f2c45a", "#ff6b6b"];
  function linha(x){
    return "<div class='pm-it n" + x.n + "'" + (x.rec ? " data-pmrec='" + x.rec + "'" : "") + (x.ic === "tide" ? " data-pmlua='1'" : "") + (x.clo ? " data-pmclo='1'" : "") + (num(x.la) ? " data-pmla='" + x.la + "' data-pmlo='" + x.lo + "'" : "") + "><div class='pm-ic' style='color:" + COR[x.n] + "'>" + I(x.ic) + "</div><div class='pm-tx'><b>" + esc(x.tit) + "</b><span>" + esc(x.txt) + "</span></div></div>";
  }
  function render(){
    var home = $("screen-home"); if(!home) return;
    var card = $("pmCard");
    if(!card){
      card = document.createElement("div"); card.id = "pmCard"; card.className = "cf-card pm-card";
      var hc = $("hojeCard"); if(hc) home.insertBefore(card, hc); else home.appendChild(card);
      card.addEventListener("click", function(e){ if(e.target.closest("#pmTudo") || e.target.closest(".pm-it")) abrirFolha(); });
    }
    try{ if(CF.marVivo && !CF.marVivo._D.dados && !X.pediuMar){ X.pediuMar = 1; CF.marVivo.carregar(false).then(function(){ render(); }, function(){}); } }catch(e){}
    var l = itens(); if(!l.length){ card.style.display = "none"; return; }
    card.style.display = "";
    var alertas = l.filter(function(x){ return x.n >= 1; }).sort(function(a, b){ return b.n - a.n; });
    var info = l.filter(function(x){ return x.n === 0 && (x.ic === "wind" || x.ic === "tide" || x.ic === "flag" || x.ic === "book"); });
    var mostra = alertas.concat(info).slice(0, 4);
    card.innerHTML = "<div class='pm-top'><b>" + I("anchor") + "Antes de sair para pescar</b>" + (alertas.length ? "<em class='n" + alertas[0].n + "'>" + alertas.length + " alerta" + (alertas.length > 1 ? "s" : "") + "</em>" : "<em class='n0'>tudo certo</em>") + "</div>" +
      mostra.map(linha).join("") + "<button class='pm-tudo' id='pmTudo'>Ver tudo (" + l.length + ")" + I("right", "i-xs") + "</button>";
    var f = $("sheetPm"); if(f && f.classList.contains("show")) preencherFolha();
  }
  function abrirFolha(){
    if(!$("sheetPm")){
      var o = document.createElement("div"); o.className = "cfo z2"; o.id = "foPm"; document.body.appendChild(o);
      o.addEventListener("click", function(){ closeSheet("sheetPm"); });
      var s = document.createElement("div"); s.className = "cfs z2 tall"; s.id = "sheetPm";
      s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Antes de sair para pescar</div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body' id='pmBody'></div>";
      document.body.appendChild(s);
      s.addEventListener("click", function(e){
        if(e.target.closest("[data-pmclo]") && CF.maisPrev){ closeSheet("sheetPm"); go("mapa"); setTimeout(function(){ CF.maisPrev.ligarClo(true); try{ CF.mapaMais._M().map.setView([-23.47, -45.05], 11); }catch(er){} }, 350); return; }
        if(e.target.closest("[data-pmlua]") && CF.luaEspaco){ closeSheet("sheetPm"); CF.luaEspaco.abrir(Date.now()); return; }
        var r = e.target.closest("[data-pmrec]"); if(r){ closeSheet("sheetPm"); openView(r.getAttribute("data-pmrec")); return; }
        var p = e.target.closest("[data-pmla]"); if(p){ closeSheet("sheetPm"); go("mapa"); var la = +p.getAttribute("data-pmla"), lo = +p.getAttribute("data-pmlo"); setTimeout(function(){ MapC.flyTo(la, lo, 14); }, 350); return; }
        if(e.target.closest("#pmAvisos")){ closeSheet("sheetPm"); go("ajustes"); setTimeout(function(){ var el = $("pmAjustes"); if(el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 300); }
      });
    }
    preencherFolha(); openSheet("sheetPm");
    baixarExtra().catch(function(){}); pedirMarinha(false);
  }
  function preencherFolha(){
    var l = itens(), b = $("pmBody"); if(!b) return;
    var seg = l.filter(function(x){ return x.g === "seg"; }).sort(function(a, c){ return c.n - a.n; }), px = l.filter(function(x){ return x.g === "px"; });
    b.innerHTML = "<div class='pm-sec'>" + I("shield") + "Segurança e tempo</div>" + seg.map(linha).join("") +
      "<div class='pm-sec'>" + I("fish") + "Peixe</div>" + px.map(linha).join("") +
      "<button class='btn sm pm-av' id='pmAvisos'>" + I("bell") + "AVISOS NO CELULAR (RESUMO DA NOITE E MEU AVISO)</button>" +
      "<p class='pm-nota'>Os avisos oficiais vêm da Marinha do Brasil (área Bravo). O resto é calculado pelo app com a previsão do tempo e do mar. Sempre confira o mar antes de sair.</p>";
  }
  function wire(){
    var ae = avisosExtras;
    avisosExtras = function(){ var o = []; try{ o = ae(); }catch(e){} try{ o = o.concat(avisosNovos()); }catch(e){} return o; };
    var ra = renderAvisos;
    renderAvisos = function(){ ra.apply(this, arguments); try{ ligarAjustes(); }catch(e){} };
    var rh = renderHoje;
    /* o cartão fica mais embaixo e a conta é pesada: junta vários pedidos (barra de horas sendo arrastada) num só, com o app livre */
    var ag = null;
    renderHoje = function(){ rh.apply(this, arguments); if(ag) clearTimeout(ag); ag = setTimeout(function(){ ag = null; var f = function(){ try{ render(); }catch(e){} }; if(window.requestIdleCallback) requestIdleCallback(f, { timeout: 1500 }); else f(); }, $("pmCard") ? 450 : 1200); };
    document.addEventListener("cf:hora", function(){ });
    setTimeout(function(){ baixarExtra().catch(function(){}); pedirMarinha(false); try{ render(); }catch(e){} }, 3000);
    setInterval(function(){ try{ if(telaAtiva("screen-home")) render(); }catch(e){} }, 60000);
  }
  return { wire: wire, baixarExtra: baixarExtra, pedirMarinha: pedirMarinha, itens: itens, render: render, abrirFolha: abrirFolha, _X: X, lerMarinha: lerMarinha, avisosNovos: avisosNovos, normalCosta: normalCosta };
})();
CF.pescaMais = PescaMais;
function wirePescaMais(){ try{ PescaMais.wire(); }catch(e){} }
