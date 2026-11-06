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
  refresh: function(){ return loadAll(false).then(function(){ renderAll(); }); }
};
