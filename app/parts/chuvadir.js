var ChuvaDir = (function(){
  var C = { dados: null, ts: 0, buscando: null }, CH = "cf_chuvadir1";
  var REG = [{ id: "Norte", la: -23.37, lo: -44.93 }, { id: "Centro", la: -23.45, lo: -45.06 }, { id: "Sul", la: -23.52, lo: -45.17 }];
  try{ var c0 = JSON.parse(localStorage.getItem(CH) || "null"); if(c0){ C.dados = c0.d; C.ts = c0.ts; } }catch(e){}
  function num(x){ return typeof x === "number" && isFinite(x); }
  function p2(n){ return String(n).padStart(2, "0"); }
  function chave(t){ var d = new Date(t); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + "T" + p2(d.getHours()) + ":00"; }
  function V(){ return CF.marVivo; }
  function tempo(){ return V() ? V().tempo() : Date.now(); }
  var ROSA = ["norte", "nordeste", "leste", "sudeste", "sul", "sudoeste", "oeste", "noroeste"], SIG = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  function ri(g){ return Math.round((((g % 360) + 360) % 360) / 45) % 8; }
  function carregar(forcar){
    if(!forcar && C.dados && Date.now() - C.ts < 3600000) return Promise.resolve(C.dados);
    if(C.buscando) return C.buscando;
    var u = "https://api.open-meteo.com/v1/forecast?latitude=" + REG.map(function(r){ return r.la; }).join(",") + "&longitude=" + REG.map(function(r){ return r.lo; }).join(",") +
      "&hourly=wind_speed_700hPa,wind_direction_700hPa,precipitation&forecast_days=7&timezone=America%2FSao_Paulo";
    C.buscando = fetch(u).then(function(r){ if(!r.ok) throw new Error("http"); return r.json(); }).then(function(j){
      if(!Array.isArray(j)) j = [j];
      C.dados = { time: j[0].hourly.time, r: j.map(function(x){ var h = x.hourly; return { v: h.wind_speed_700hPa, d: h.wind_direction_700hPa, p: h.precipitation }; }) };
      C.ts = Date.now(); C.buscando = null;
      try{ localStorage.setItem(CH, JSON.stringify({ d: C.dados, ts: C.ts })); }catch(e){}
      if(V()) V().definirTempo(V()._D.t || null);
      return C.dados;
    }, function(e){ C.buscando = null; throw e; });
    return C.buscando;
  }
  /* movimento da mancha de chuva no mapa entre uma hora e a seguinte */
  function movimentoMapa(t){
    try{
      var D = V()._D, G = V().GRADE || { la0: -23.66, la1: -23.24, lo0: -45.34, lo1: -44.68, nx: 9, ny: 7 };
      if(!D.dados) return null;
      var i = D.dados.tempos.indexOf(chave(t)); if(i < 0 || i + 1 >= D.dados.tempos.length) return null;
      var cen = function(h){ var s = 0, x = 0, y = 0; D.dados.pts.forEach(function(p, k){ var v = p.ch ? p.ch[h] : null; if(!num(v) || v < 0.2) return; var ii = k % G.nx, jj = Math.floor(k / G.nx); s += v; x += v * (G.lo0 + ii / (G.nx - 1) * (G.lo1 - G.lo0)); y += v * (G.la1 - jj / (G.ny - 1) * (G.la1 - G.la0)); }); return s > 1.5 ? { s: s, lo: x / s, la: y / s } : null; };
      var a = cen(i), b = cen(i + 1); if(!a || !b) return null;
      var dx = (b.lo - a.lo) * 111.32 * Math.cos(23.45 * Math.PI / 180), dy = (b.la - a.la) * 110.57, km = Math.sqrt(dx * dx + dy * dy);
      if(km < 1.5) return null;
      return { para: (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360, kmh: km };
    }catch(e){ return null; }
  }
  function chuvaEm(la, lo, t){ try{ var x = V().amostra("chuva", la, lo, V().posTempoEm(t)); return x && num(x.v) ? x.v : null; }catch(e){ return null; } }
  function medir(k, t){
    if(!C.dados) return null;
    var i = C.dados.time.indexOf(chave(t)); if(i < 0) return null;
    var R = REG[k], X = C.dados.r[k], de = X.d[i], v = X.v[i];
    if(!num(de) || !num(v)) return null;
    var prox = 0; for(var j = i; j < Math.min(i + 3, X.p.length); j++) prox += X.p[j] || 0;
    var mv = movimentoMapa(t), concorda = null;
    if(mv){ var dif = Math.abs((((mv.para - (de + 180)) % 360) + 540) % 360 - 180); concorda = dif <= 60; }
    var agora = chuvaEm(R.la, R.lo, t), chega = null;
    if(!(agora >= 0.3) && v >= 5){
      var rad = de * Math.PI / 180;
      for(var km = 2; km <= 50; km += 2){
        var la = R.la + Math.cos(rad) * km / 110.57, lo = R.lo + Math.sin(rad) * km / (111.32 * Math.cos(R.la * Math.PI / 180));
        var c = chuvaEm(la, lo, t); if(c === null) break;
        if(c >= 0.5){ chega = { km: km, min: Math.round(km / v * 60 / 5) * 5 }; break; }
      }
    }
    return { reg: R.id, de: de, kmh: v, prox: prox, agora: agora, chega: chega, mapa: mv, concorda: concorda };
  }
  function medidor(x, tam){
    tam = tam || 64; var r = tam / 2 - 4, c = tam / 2, ang = x ? x.de + 180 : 0;
    var forte = x && (x.prox >= 5 || (x.agora || 0) >= 2), tem = x && (x.prox >= 0.5 || (x.agora || 0) >= 0.3 || x.chega);
    var s = "<svg class='cd-dial" + (tem ? " tem" : "") + (forte ? " forte" : "") + "' viewBox='0 0 " + tam + " " + tam + "' width='" + tam + "' height='" + tam + "'>";
    s += "<circle class='cd-aro' cx='" + c + "' cy='" + c + "' r='" + r + "'/>";
    for(var g = 0; g < 360; g += 30){ var a = g * Math.PI / 180, l = g % 90 ? 3 : 6; s += "<line class='cd-tk' x1='" + (c + Math.sin(a) * r) + "' y1='" + (c - Math.cos(a) * r) + "' x2='" + (c + Math.sin(a) * (r - l)) + "' y2='" + (c - Math.cos(a) * (r - l)) + "'/>"; }
    if(tam >= 56) [["N", 0], ["L", 90], ["S", 180], ["O", 270]].forEach(function(q){ var a = q[1] * Math.PI / 180; s += "<text class='cd-ct' x='" + (c + Math.sin(a) * (r - 11)) + "' y='" + (c - Math.cos(a) * (r - 11) + 3) + "'>" + q[0] + "</text>"; });
    if(x){
      var L = r - 6;
      s += "<g transform='rotate(" + ang.toFixed(0) + " " + c + " " + c + ")'><path class='cd-seta' d='M" + c + " " + (c - L) + " L" + (c + 6) + " " + (c - L + 11) + " L" + (c + 2) + " " + (c - L + 10) + " L" + (c + 2) + " " + (c + L - 6) + " L" + (c - 2) + " " + (c + L - 6) + " L" + (c - 2) + " " + (c - L + 10) + " L" + (c - 6) + " " + (c - L + 11) + " Z'/>" +
        "<g transform='translate(" + c + " " + (c + L - 2) + ") rotate(" + (-ang).toFixed(0) + ")'><path class='cd-nuvem' d='M-7 2 a4 4 0 0 1 1 -7 a5 5 0 0 1 9 -1 a4 4 0 0 1 4 8 z'/></g></g>";
    }
    return s + "</svg>";
  }
  function frase(x){
    if(!x) return "Sem dados da chuva.";
    var de = ROSA[ri(x.de)];
    if((x.agora || 0) >= 0.3) return "Chovendo agora · indo para " + ROSA[ri(x.de + 180)];
    if(x.chega) return "Chuva a " + x.chega.km + " km · chega em ~" + (x.chega.min < 60 ? x.chega.min + " min" : Math.round(x.chega.min / 60 * 10) / 10 + " h");
    if(x.prox >= 0.5) return fmtNum(x.prox, 1) + " mm nas próximas 3 h, vindo do " + de;
    return "Sem chuva perto · nuvens vêm do " + de;
  }
  function bloco(x, nome){
    if(!x) return "";
    var ch = x.chega ? "Chega em ~" + (x.chega.min < 60 ? x.chega.min + " min" : fmtNum(x.chega.min / 60, 1) + " h") : (x.agora || 0) >= 0.3 ? "Chovendo" : x.prox >= 0.5 ? fmtNum(x.prox, 1) + " mm/3 h" : "Sem chuva";
    return "<div class='cd-reg'>" + medidor(x, 64) + "<b>" + esc(nome || x.reg) + "</b><span>vem do " + SIG[ri(x.de)] + " · " + Math.round(x.kmh) + " km/h</span><em class='" + ((x.agora || 0) >= 0.3 || x.chega ? "on" : "") + "'>" + ch + "</em></div>";
  }
  function regiaoDe(la, lo){ var b = 1, d = 1e9; REG.forEach(function(r, k){ var q = Math.pow(r.la - la, 2) + Math.pow((r.lo - lo) * 0.92, 2); if(q < d){ d = q; b = k; } }); return b; }
  function htmlPainel(){
    var t = tempo(), L = REG.map(function(_, k){ return medir(k, t); });
    if(!L.some(Boolean)) return C.buscando ? "<p class='at-car'>Buscando o vento que carrega a chuva…</p>" : "";
    var m = L.filter(Boolean)[0].mapa;
    return "<div class='cd-titulo'>" + I("rain", "i-xs") + "Para onde a chuva vai</div><div class='cd-regs'>" + L.map(function(x){ return bloco(x); }).join("") + "</div>" +
      "<p class='at-nota'>A seta mostra para onde as nuvens de chuva andam, pelo vento lá no alto (3 km), que é o que as carrega." + (m ? " No mapa, a mancha de chuva está indo para " + ROSA[ri(m.para)] + (L[1] && L[1].concorda === false ? " (diferente do vento lá no alto: a chuva pode estar se formando no lugar)" : "") + "." : "") + "</p>";
  }
  function linhaMapa(){
    var pl = CFPrev.place(), x = medir(regiaoDe(pl.lat, pl.lon), tempo());
    if(!x) return "";
    return "<div class='cd-lin'>" + medidor(x, 44) + "<span><b>" + frase(x) + "</b><small>Nuvens de chuva vêm do " + ROSA[ri(x.de)] + " a " + Math.round(x.kmh) + " km/h (vento a 3 km de altura)</small></span></div>";
  }
  function item(){
    try{
      var pl = CFPrev.place(), x = medir(regiaoDe(pl.lat, pl.lon), Date.now()); if(!x) return null;
      if(x.chega && x.chega.min <= 120) return { n: 1, ic: "rain", tit: "Chuva chegando em ~" + (x.chega.min < 60 ? x.chega.min + " min" : fmtNum(x.chega.min / 60, 1) + " h"), txt: "Vem do " + ROSA[ri(x.de)] + " a " + Math.round(x.kmh) + " km/h e está a uns " + x.chega.km + " km. Abra o mapa em Chuva para ver." };
      if((x.agora || 0) >= 0.3) return { n: 0, ic: "rain", tit: "Chovendo agora aqui", txt: "A chuva anda para " + ROSA[ri(x.de + 180)] + " a " + Math.round(x.kmh) + " km/h." + (x.prox >= 3 ? " Ainda deve cair " + fmtNum(x.prox, 0) + " mm nas próximas 3 h." : "") };
    }catch(e){}
    return null;
  }
  function uiMapa(){
    var bar = $("mvBar"); if(!bar) return;
    var el = $("cdMv");
    if(!el){ el = document.createElement("div"); el.id = "cdMv"; var ref = $("mvAlerta"); if(ref) ref.parentNode.insertBefore(el, ref.nextSibling); else bar.appendChild(el); }
    var on = bar.classList.contains("on") && !!bar.querySelector("[data-mv='chuva'].on");
    el.style.display = on ? "" : "none";
    if(on){ el.innerHTML = linhaMapa() || (C.buscando ? "<div class='cd-lin'><span>Buscando o vento que carrega a chuva…</span></div>" : ""); if(!C.dados && !C.buscando) carregar(false).catch(function(){}); }
  }
  function wire(){
    if(!V()) return;
    V().ouvir(function(){ try{ uiMapa(); }catch(e){} });
    var bar = $("mvBar"); if(bar) new MutationObserver(function(){ uiMapa(); }).observe(bar, { attributes: true, subtree: true, attributeFilter: ["class"] });
    setTimeout(function(){ carregar(false).catch(function(){}); }, 5000);
  }
  return { wire: wire, carregar: carregar, medir: medir, medidor: medidor, htmlPainel: htmlPainel, item: item, REG: REG, _C: C, frase: frase };
})();
CF.chuvaDir = ChuvaDir;
function wireChuvaDir(){ try{ ChuvaDir.wire(); }catch(e){} }
