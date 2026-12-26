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
