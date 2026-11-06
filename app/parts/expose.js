/* ---------- ponte para o módulo do casal (diário, mapa, sincronização) ---------- */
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
  state: state,
  species: function(){ return SPECIES; },
  moon: computeMoon,
  place: function(){ return { lat: LAT, lon: LON, nome: PLACE_NAME }; },
  /* condições do mar e do tempo num instante (só se estiver dentro da previsão baixada) */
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
  /* nota (0-100) de uma espécie agora, pela maré, mar, vento, luz e época */
  speciesNow: function(id){
    var hi = findHourIndex(Date.now()); if(hi === null) return null;
    var sp = SPECIES.filter(function(x){ return x.id === id; })[0]; if(!sp) return null;
    try{ return scoreSpecies(sp, hi); }catch(e){ return null; }
  },
  speciesHow: function(id){ var sp = SPECIES.filter(function(x){ return x.id === id; })[0]; return sp ? sp.how : null; },
  refresh: function(){ return loadAll(false).then(function(){ renderAll(); }); },
  render: function(){ renderAll(); },
  /* dias da previsão baixada: [{i, rotulo, ms}] */
  dias: function(){
    var out = [];
    try{
      var h = state.weather && state.weather.hourly ? state.weather.hourly.time : [];
      if(!h.length) return out;
      var d0 = new Date(h[0]); d0.setHours(0, 0, 0, 0);
      var n = Math.min(7, Math.round((new Date(h[h.length - 1]).setHours(0, 0, 0, 0) - d0.getTime()) / 86400000) + 1);
      var sem = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
      for(var i=0;i<n;i++){ var d = new Date(d0.getTime() + i * 86400000); out.push({ i: i, ms: d.getTime(), rotulo: i === 0 ? "Hoje" : i === 1 ? "Amanhã" : sem[d.getDay()] + " " + pad2(d.getDate()) }); }
    }catch(e){}
    return out;
  },
  /* como vai estar num dia (índice) e hora: nota da pesca, mar, vento, chuva, maré e isca */
  momento: function(dia, hora){
    try{
      var h = state.weather.hourly.time, d0 = new Date(h[0]); d0.setHours(0, 0, 0, 0);
      var d = new Date(d0.getTime() + dia * 86400000); d.setHours(hora, 0, 0, 0);
      var ms = d.getTime(), hi = findHourIndex(ms), c = this.conditions(ms);
      if(hi !== null){ try{ c.isca = computeBaitCondition(hi); }catch(e){} }
      c.ms = ms; c.ok = hi !== null;
      return c;
    }catch(e){ return { ok: false }; }
  },
  /* leva o painel grande da previsão para esse dia/hora */
  selecionar: function(dia, hora){
    try{
      state.selectedDay = dia;
      var idx = getHoursForDay(dia), alvo = 0;
      for(var i=0;i<idx.length;i++) if(new Date(state.weather.hourly.time[idx[i]]).getHours() === hora){ alvo = i; break; }
      state.selectedHour = alvo;
      renderAll();
    }catch(e){}
  },
  /* isca de praia (tatuí, corrupto) agora e a próxima hora boa */
  isca: function(){
    var hi = findHourIndex(Date.now()), agora = null, prox = null;
    try{ if(hi !== null) agora = computeBaitCondition(hi); }catch(e){}
    try{ prox = findNextGoodBaitWindow(); }catch(e){}
    return { agora: agora, prox: prox };
  },
  /* marés (altas e baixas) da previsão baixada, em ms */
  mares: function(){
    try{ return computeTideExtremes().map(function(e){ return { t: new Date(e.time).getTime(), tipo: e.type, nivel: e.level }; }); }catch(e){ return []; }
  },
  /* janelas boas nos próximos dias: pesca (nota >= 55) e isca de praia (condição boa, de dia) */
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
    }catch(e){}
    return out.sort(function(a, b){ return a.ini - b.ini; });
  },
  /* resumo do mar agora (widget da tela inicial) */
  resumo: function(){
    var ms = Date.now(), c = this.conditions(ms), m = this.mares(), prox = null;
    for(var i=0;i<m.length;i++) if(m[i].t > ms){ prox = m[i]; break; }
    var j = this.janelas().filter(function(x){ return x.tipo === "pesca"; })[0] || null;
    var temDados = c.onda !== undefined || c.vento !== undefined;
    return { local: PLACE_NAME, temDados: temDados, c: c, mare: prox, janela: j, mares: m.filter(function(x){ return x.t > ms - 6 * 3600000 && x.t < ms + 30 * 3600000; }), atualizado: (safeGet(KEY_WEATHER, null) || {}).ts || null };
  }
};

/* avisa o módulo do casal sempre que a previsão é redesenhada (lembretes e widget) */
(function(){
  var _ra = renderAll;
  renderAll = function(){ var r = _ra.apply(this, arguments); try{ if(window.CF && CF.aoPrev) setTimeout(CF.aoPrev, 50); }catch(e){} return r; };
})();
