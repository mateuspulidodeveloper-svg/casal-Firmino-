try{ var _hp = document.getElementById("heroPlace"); if(_hp) _hp.innerHTML = escapeHtml(PLACE_NAME) + " <svg class='i i-xs'><use href='#i-down'/></svg>"; }catch(e){}
function findHourIndex(ms){
  try{
    if(!state.weather || !state.weather.hourly) return null;
    var t = state.weather.hourly.time, d = new Date(ms);
    var key = fmtDateISO(d) + "T" + pad2(d.getHours()) + ":00";
    var i = t.indexOf(key);
    return i < 0 ? null : i;
  }catch(e){ return null; }
}
window.CFPrev = {
  _t: { get state(){ return state; }, renderSelectedHour: function(){ renderSelectedHour(); }, bait: function(hi){ return computeBaitCondition(hi); }, hora: function(ms){ return findHourIndex(ms); } },
  state: state,
  species: function(){ return SPECIES; },
  moon: computeMoon,
  place: function(){ return { lat: LAT, lon: LON, nome: PLACE_NAME }; },
  conditions: function(ms){
    var hi = findHourIndex(ms);
    var moon = computeMoon(new Date(ms));
    var out = { lua: moon.name, luaIlum: Math.round(moon.illum*100) };
    if(hi === null) return out;
    var w = state.weather.hourly, m = state.marine ? state.marine.hourly : null;
    out.temp = safeIdx(w.temperature_2m, hi);
    out.vento = safeIdx(w.wind_speed_10m, hi);
    out.ventoDir = dirToCompass(safeIdx(w.wind_direction_10m, hi));
    out.chuva = safeIdx(w.precipitation_probability, hi);
    out.pressao = safeIdx(w.pressure_msl, hi);
    if(m){ out.onda = safeIdx(m.wave_height, hi); out.agua = safeIdx(m.sea_surface_temperature, hi); }
    try{ out.mare = tidePhaseNow(hi); }catch(e){}
    try{ var f = computeFishingScore(hi); if(f){ out.nota = f.score; out.notaTxt = f.label; } }catch(e){}
    return out;
  },
  setPlace: function(lat, lon, nome){
    LAT = +lat; LON = +lon; PLACE_NAME = nome || "Local escolhido";
    try{ localStorage.setItem("cf_place", JSON.stringify({ lat: LAT, lon: LON, nome: PLACE_NAME })); }catch(e){}
    var hp = document.getElementById("heroPlace"); if(hp) hp.innerHTML = escapeHtml(PLACE_NAME) + " <svg class='i i-xs'><use href='#i-down'/></svg>";
    setStatus(true, "Atualizando " + PLACE_NAME + "...");
    return loadAll(false).then(function(){ renderAll(); });
  },
  /* retrato completo do tempo numa hora (e, se tiver fim, um resumo do período da pescaria) — fica salvo no registro */
  condCompleta: function(ms, msFim){
    var out = this.conditions(ms), hi = findHourIndex(ms), ok = function(v){ return typeof v === "number" && isFinite(v); };
    out.v = 2; out.t = ms;
    if(hi === null) return out;
    var w = state.weather.hourly, m = state.marine ? state.marine.hourly : null, dia = fmtDateISO(new Date(ms));
    out.fonte = state._historico ? "historico" : "previsao";
    out.sens = safeIdx(w.apparent_temperature, hi); out.umid = safeIdx(w.relative_humidity_2m, hi); out.nuvens = safeIdx(w.cloud_cover, hi);
    var vis = safeIdx(w.visibility, hi); if(ok(vis)) out.visib = Math.round(vis / 100) / 10;
    out.chuvaMm = safeIdx(w.precipitation, hi); out.rajada = safeIdx(w.wind_gusts_10m, hi); out.ventoGraus = safeIdx(w.wind_direction_10m, hi);
    if(state._historico && !ok(out.chuva)) delete out.chuva;
    var s24 = 0, n24 = 0, sd = 0, j; for(j = Math.max(0, hi - 24); j < hi; j++){ var pj = safeIdx(w.precipitation, j); if(ok(pj)){ s24 += pj; n24++; } }
    if(n24 >= 12) out.chuva24 = Math.round(s24 * 10) / 10;
    w.time.forEach(function(t, k){ if(t.slice(0, 10) === dia){ var pk = safeIdx(w.precipitation, k); if(ok(pk)) sd += pk; } }); out.chuvaDia = Math.round(sd * 10) / 10;
    var p3 = safeIdx(w.pressure_msl, hi - 3); if(ok(p3) && ok(out.pressao)) out.pressao3 = Math.round((out.pressao - p3) * 10) / 10;
    var wc = safeIdx(w.weather_code, hi); if(ok(wc)) out.codigo = wc;
    if(m){
      out.ondaPer = safeIdx(m.wave_period, hi); var od = safeIdx(m.wave_direction, hi); if(ok(od)) out.ondaDir = dirToCompass(od).split(" ")[0];
      out.swell = safeIdx(m.swell_wave_height, hi); out.swellPer = safeIdx(m.swell_wave_period, hi);
      out.corrente = safeIdx(m.ocean_current_velocity, hi); var cdr = safeIdx(m.ocean_current_direction, hi); if(ok(cdr)) out.correnteDir = dirToCompass(cdr).split(" ")[0];
      try{ var nv = nivelEm(ms); if(ok(nv)) out.mareNivel = Math.round(nv * 100) / 100; out.mareFase = faseTxt(ms); }catch(e){}
      try{
        var a0 = new Date(dia + "T00:00").getTime(), ev = computeTideExtremes(), amp = null, evT = computeTideExtremes(true);
        out.mares = ev.filter(function(e){ return e.t >= a0 && e.t < a0 + 86400000; }).map(function(e){ return { t: e.t, tipo: e.type, nivel: Math.round(e.level * 100) / 100 }; });
        for(var i = 1; i < evT.length; i++){ var x = evT[i], y = evT[i - 1]; if(x.t < a0 || x.t >= a0 + 86400000 || x.type === y.type) continue; var v = Math.abs(x.level - y.level) / CAL_MARE.a; if(amp === null || v > amp) amp = v; }
        if(amp !== null){ out.coef = Math.max(20, Math.min(120, Math.round(90 * amp - 2))); out.coefTxt = coefTxt(out.coef); }
        var px = ev.filter(function(e){ return e.t > ms; })[0]; if(px) out.proxMare = { t: px.t, tipo: px.type };
      }catch(e){}
    }
    try{ var D = state.weather.daily, di = D.time.indexOf(dia); if(di >= 0){ out.nascer = String(D.sunrise[di]).slice(11, 16); out.por = String(D.sunset[di]).slice(11, 16); } }catch(e){}
    try{ var hh = new Date(ms).getHours() + new Date(ms).getMinutes() / 60, hm = function(s){ var q = String(s || "").split(":"); return +q[0] + (+q[1] || 0) / 60; }, nc = out.nascer ? hm(out.nascer) : 6, pr = out.por ? hm(out.por) : 18.5;
      out.periodo = hh < nc - 1 ? "madrugada" : hh < nc + 1 ? "amanhecer" : hh < 12 ? "manhã" : hh < pr - 1 ? "tarde" : hh < pr + 1 ? "entardecer" : "noite"; }catch(e){}
    try{ out.solunar = computeSolunar(computeMoon(new Date(ms)), new Date(ms).getHours()).level.toLowerCase(); }catch(e){}
    if(msFim && msFim > ms + 1800000){
      var hf = findHourIndex(Math.min(msFim, ms + 12 * 3600000)), du = { ventoMin: null, ventoMax: null, ondaMin: null, ondaMax: null, chuvaMm: 0, notaMax: null, notaMed: null }, sn = 0, cn = 0;
      if(hf !== null && hf > hi){
        for(j = hi; j <= hf; j++){
          var vv = safeIdx(w.wind_speed_10m, j), oo = m ? safeIdx(m.wave_height, j) : null, cc = safeIdx(w.precipitation, j), fs = null;
          if(ok(vv)){ du.ventoMin = du.ventoMin === null ? vv : Math.min(du.ventoMin, vv); du.ventoMax = du.ventoMax === null ? vv : Math.max(du.ventoMax, vv); }
          if(ok(oo)){ du.ondaMin = du.ondaMin === null ? oo : Math.min(du.ondaMin, oo); du.ondaMax = du.ondaMax === null ? oo : Math.max(du.ondaMax, oo); }
          if(ok(cc) && j < hf) du.chuvaMm += cc;
          try{ fs = computeFishingScore(j); }catch(e){} if(fs){ sn += fs.score; cn++; if(du.notaMax === null || fs.score > du.notaMax) du.notaMax = fs.score; }
        }
        if(cn) du.notaMed = Math.round(sn / cn); du.chuvaMm = Math.round(du.chuvaMm * 10) / 10;
        try{ du.mareFim = faseTxt(msFim); var nf = nivelEm(msFim); if(ok(nf)) du.mareNivelFim = Math.round(nf * 100) / 100; }catch(e){}
        du.horas = Math.round((msFim - ms) / 360000) / 10;
        out.durante = du;
      }
    }
    return out;
  },
  /* tempo de um dia que já passou, buscado no histórico do serviço de previsão (Open-Meteo) para o lugar da pescaria */
  condHistorico: function(lat, lon, ms, msFim){
    var self = this, iso = function(t){ return fmtDateISO(new Date(t)); }, q = "?latitude=" + (+lat).toFixed(2) + "&longitude=" + (+lon).toFixed(2) + "&start_date=" + iso(ms - 86400000) + "&end_date=" + iso(Math.max(ms, msFim || ms) + 86400000) + "&timezone=America%2FSao_Paulo";
    var base = "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,pressure_msl,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m", dly = "&daily=sunrise,sunset";
    var dias = (Date.now() - ms) / 86400000, urls = [];
    if(dias < 85) urls.push("https://api.open-meteo.com/v1/forecast" + q + "&hourly=" + base + ",precipitation_probability,visibility" + dly);
    urls.push("https://historical-forecast-api.open-meteo.com/v1/forecast" + q + "&hourly=" + base + dly);
    urls.push("https://archive-api.open-meteo.com/v1/archive" + q + "&hourly=" + base + dly);
    var tenta = function(i){ if(i >= urls.length) return Promise.reject(new Error("sem dados")); return fetchWithTimeout(urls[i], 20000).then(function(j){ if(!j || !j.hourly || !j.hourly.time || !j.hourly.time.length || !(j.hourly.temperature_2m || []).some(function(v){ return v !== null; })) throw new Error("vazio"); return j; }).catch(function(){ return tenta(i + 1); }); };
    var mar = fetchWithTimeout("https://marine-api.open-meteo.com/v1/marine" + q + "&hourly=wave_height,wave_direction,wave_period,swell_wave_height,swell_wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction,sea_level_height_msl", 20000).catch(function(){ return null; });
    return Promise.all([tenta(0), mar]).then(function(r){
      var W = r[0], M = r[1] && r[1].hourly && r[1].hourly.time ? r[1] : null;
      var g = { w: state.weather, m: state.marine, e: state._extremos }, out;
      state.weather = W; state.marine = M; state._extremos = null; state._historico = true;
      try{ out = self.condCompleta(ms, msFim); }finally{ state.weather = g.w; state.marine = g.m; state._extremos = g.e; state._historico = false; }
      out.fonte = "historico"; out.lugarLL = [+(+lat).toFixed(2), +(+lon).toFixed(2)];
      return out;
    });
  },
  temHora: function(ms){ return findHourIndex(ms) !== null; },
  /* próximo horário parecido com as condições de uma pescaria (mar, vento, maré e chuva) */
  parecido: function(c){
    var ok = function(v){ return typeof v === "number" && isFinite(v); };
    if(!c || !ok(c.onda) || !ok(c.vento) || !state.weather) return null;
    var w = state.weather.hourly, m = state.marine && state.marine.hourly, agora = Date.now(), best = null;
    var fase = function(s){ s = String(s || "").toLowerCase(); return /ench|preamar/.test(s) ? "e" : /vaz|baixamar/.test(s) ? "v" : ""; }, fc = fase(c.mare);
    for(var i = 0; i < w.time.length; i++){
      var t = new Date(w.time[i]).getTime(), h = new Date(t).getHours(); if(t < agora || h < 4 || h > 19) continue;
      var o = m ? safeIdx(m.wave_height, i) : null, v = safeIdx(w.wind_speed_10m, i), ch = safeIdx(w.precipitation_probability, i); if(!ok(o) || !ok(v)) continue;
      var f = ""; try{ f = fase(tidePhaseNow(i)); }catch(e){}
      var d = Math.abs(o - c.onda) / 0.3 + Math.abs(v - c.vento) / 6 + (fc && f && fc !== f ? 0.8 : 0) + (ok(ch) && ch >= 60 ? 0.8 : 0);
      if(!best || d < best.d) best = { d: d, t: t, onda: o, vento: v };
    }
    return best && best.d <= 1.6 ? best : null;
  },
  speciesNow: function(id){
    var hi = findHourIndex(Date.now()); if(hi === null) return null;
    var sp = SPECIES.filter(function(x){ return x.id === id; })[0]; if(!sp) return null;
    try{ return scoreSpecies(sp, hi); }catch(e){ return null; }
  },
  speciesHow: function(id){ var sp = SPECIES.filter(function(x){ return x.id === id; })[0]; return sp ? sp.how : null; },
  /* previsão de outro lugar só por um momento (widgets de outro lugar): não troca o lugar do app nem a previsão salva */
  comLugar: function(lat, lon, nome, fn){
    var g = { LAT: LAT, LON: LON, N: PLACE_NAME, w: state.weather, m: state.marine, a: state.atualizadoEm };
    var volta = function(){ LAT = g.LAT; LON = g.LON; PLACE_NAME = g.N; state.weather = g.w; state.marine = g.m; state.atualizadoEm = g.a; state._extremos = null; window.__cfNaoSalvar = false; };
    LAT = +lat; LON = +lon; PLACE_NAME = nome || "Lugar"; window.__cfNaoSalvar = true; state._extremos = null;
    return loadAll(false).then(function(ok){ if(!ok) return null; return fn(); }).then(function(r){ volta(); return r; }, function(e){ volta(); throw e; });
  },
  /* posiciona a previsão do app num dia e hora (toque no widget) */
  atualizado: function(){ return state.atualizadoEm || 0; },
  irPara: function(ms){
    try{
      var d = new Date(ms), ix = state.weather.daily.time.indexOf(fmtDateISO(d)); if(ix < 0) return false;
      state.selectedDay = ix; buildDays();
      var idxs = getHoursForDay(ix), achou = 0;
      for(var k = 0; k < idxs.length; k++){ if(new Date(state.weather.hourly.time[idxs[k]]).getHours() === d.getHours()){ achou = k; break; } }
      state.selectedHour = achou; state.selectedMin = Math.floor(d.getMinutes() / 20) * 20;
      buildTimeSlider(); renderSelectedHour(); return true;
    }catch(e){ return false; }
  },
  refresh: function(){ return loadAll(false).then(function(ok){ renderAll(); return ok; }); },
  render: function(){ renderAll(); },
  isca: function(){
    var hi = findHourIndex(Date.now()), agora = null, prox = null;
    try{ if(hi !== null) agora = computeBaitCondition(hi); }catch(e){}
    try{ prox = findNextGoodBaitWindow(); }catch(e){}
    var cor = null, corProx = null;
    try{ cor = corruptoEm(Date.now()); corProx = proximoCorrupto(); }catch(e){}
    return { agora: agora, prox: prox, corrupto: cor, corruptoProx: corProx };
  },
  cor: function(n){ try{ return qualityColor(n); }catch(e){ return "#3a4a52"; } },
  nivel: function(ms){ try{ var v = nivelEm(ms); return v === null || v === undefined || isNaN(v) ? null : v; }catch(e){ return null; } },
  mares: function(){
    try{ return computeTideExtremes().map(function(e){ return { t: e.t || new Date(e.time).getTime(), tipo: e.type, nivel: e.level }; }); }catch(e){ return []; }
  },
  janelas: function(){
    var out = [];
    try{
      if(!state.weather || !state.weather.hourly) return out;
      var t = state.weather.hourly.time, agora = Date.now(), cur = { pesca: null, isca: null };
      var fecha = function(k){ if(cur[k]){ out.push(cur[k]); cur[k] = null; } };
      for(var i=0;i<t.length;i++){
        var ms = new Date(t[i]).getTime(); if(ms < agora - 3600000) continue;
        var f = null, b = null, h = new Date(ms).getHours();
        try{ f = computeFishingScore(i); }catch(e){}
        try{ b = computeBaitCondition(i); }catch(e){}
        if(f && f.score >= 55){
          if(!cur.pesca) cur.pesca = { tipo: "pesca", ini: ms, fim: ms + 3600000, nota: f.score, label: f.label, motivo: (f.reasons || []).slice(0, 2).join(", ") };
          else { cur.pesca.fim = ms + 3600000; if(f.score > cur.pesca.nota){ cur.pesca.nota = f.score; cur.pesca.label = f.label; cur.pesca.motivo = (f.reasons || []).slice(0, 2).join(", "); } }
        } else fecha("pesca");
        if(b && b.level === "good" && h >= 6 && h <= 18){
          if(!cur.isca) cur.isca = { tipo: "isca", ini: ms, fim: ms + 3600000, label: b.title, motivo: b.sub };
          else cur.isca.fim = ms + 3600000;
        } else fecha("isca");
      }
      fecha("pesca"); fecha("isca");
      try{ computeTideExtremes(true).forEach(function(e){ if(e.type !== "baixa" || e.t < agora) return; var a = avaliarCorrupto(e); if(a && a.dia && a.level === "good") out.push({ tipo: "isca", isca: "corrupto", ini: e.t - 5400000, fim: e.t + 3600000, label: "Bom para corrupto", motivo: a.sub }); }); }catch(e){}
    }catch(e){}
    return out.sort(function(a, b){ return a.ini - b.ini; });
  },
  resumo: function(){
    var ms = Date.now(), c = this.conditions(ms), m = this.mares(), prox = null;
    for(var i=0;i<m.length;i++) if(m[i].t > ms){ prox = m[i]; break; }
    var j = this.janelas().filter(function(x){ return x.tipo === "pesca"; })[0] || null;
    var temDados = c.onda !== undefined || c.vento !== undefined;
    return { local: PLACE_NAME, temDados: temDados, c: c, mare: prox, janela: j, mares: m.filter(function(x){ return x.t > ms - 6 * 3600000 && x.t < ms + 30 * 3600000; }), atualizado: (safeGet(KEY_WEATHER, null) || {}).ts || null };
  }
};

(function(){
  var _ra = renderAll;
  renderAll = function(){ var r = _ra.apply(this, arguments); try{ if(window.CF && CF.aoPrev) setTimeout(CF.aoPrev, 50); }catch(e){} return r; };
})();
