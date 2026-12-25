var MarVivo = (function(){
  var GRADE = { la0: -23.66, la1: -23.24, lo0: -45.34, lo1: -44.68, nx: 9, ny: 7 };
  var CHAVE = "cf_mar_grade3";
  var MODOS = {
    vento: { nome: "Vento", un: "km/h", max: 40, vel: 0.07, deTerra: true, de: true,
      cores: [[0, "#5fd6c2"], [0.3, "#a8e66a"], [0.55, "#f2d35a"], [0.8, "#ff9f43"], [1, "#ff4d6d"]] },
    ondas: { nome: "Ondas", un: "m", max: 2.5, vel: 1.1, de: true,
      cores: [[0, "#8fd3ff"], [0.3, "#43c5b0"], [0.6, "#f2d35a"], [0.85, "#ff9f43"], [1, "#ff4d6d"]] },
    corr: { nome: "Correnteza", un: "km/h", max: 1.5, vel: 1.6, de: false,
      cores: [[0, "#5a8dff"], [0.4, "#4fd2ff"], [0.75, "#b6f3ff"], [1, "#ffffff"]] },
    agua: { nome: "Água", un: "°C", min: 18, max: 30, escalar: true,
      cores: [[0, "#2b4cd6"], [0.3, "#2bb3e6"], [0.55, "#43c5b0"], [0.75, "#f2d35a"], [1, "#ff6b3d"]] },
    dagua: { nome: "Água mudando", un: "°C/24h", min: -2, max: 2, escalar: true,
      cores: [[0, "#2b4cd6"], [0.3, "#4fa8ff"], [0.5, "rgba(200,220,230,.35)"], [0.7, "#ffb347"], [1, "#ff4d3d"]] },
    chuva: { nome: "Chuva", un: "mm", min: 0, max: 8, escalar: true, deTerra: true, vazio: 0.1,
      cores: [[0, "rgba(120,190,255,0.35)"], [0.25, "#4f9bff"], [0.6, "#3d4fe0"], [1, "#b04dff"]] }
  };
  var PERIGO = { rajada: 35, onda: 2.0 }, ATENCAO = { rajada: 25, onda: 1.5 };
  var TXT_ALERTA = { pe: "Mar perigoso para barco pequeno e caiaque: ", at: "Atenção no mar aberto: " };
  var D = { dados: null, carregando: null, t: null, ouvintes: [] };

  function num(x){ return typeof x === "number" && isFinite(x); }
  function laDe(j){ return GRADE.la1 - (GRADE.la1 - GRADE.la0) * j / (GRADE.ny - 1); }
  function loDe(i){ return GRADE.lo0 + (GRADE.lo1 - GRADE.lo0) * i / (GRADE.nx - 1); }
  function pontos(){
    var la = [], lo = [];
    for(var j = 0; j < GRADE.ny; j++) for(var i = 0; i < GRADE.nx; i++){ la.push(laDe(j).toFixed(3)); lo.push(loDe(i).toFixed(3)); }
    return { la: la.join(","), lo: lo.join(",") };
  }
  function baixar(url){
    return new Promise(function(ok, falha){
      var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var t = setTimeout(function(){ if(ctl) ctl.abort(); falha(new Error("tempo")); }, 30000);
      fetch(url, ctl ? { signal: ctl.signal } : {}).then(function(r){ if(!r.ok) throw new Error("http " + r.status); return r.json(); })
        .then(function(j){ clearTimeout(t); ok(j); }, function(e){ clearTimeout(t); falha(e); });
    });
  }
  function p2(n){ return (n < 10 ? "0" : "") + n; }
  function horaLocal(d){ return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + "T" + p2(d.getHours()) + ":00"; }
  function r1(x){ return num(x) ? Math.round(x * 10) / 10 : null; }
  function r0(x){ return num(x) ? Math.round(x) : null; }
  function montar(vento, mar){
    var n = GRADE.nx * GRADE.ny, v0 = Array.isArray(vento) ? vento : [vento], m0 = Array.isArray(mar) ? mar : [mar];
    var tempos = (v0[0] && v0[0].hourly && v0[0].hourly.time) || [];
    var out = { tempos: tempos, pts: [] };
    for(var k = 0; k < n; k++){
      var jj = Math.floor(k / GRADE.nx), ii = k % GRADE.nx;
      var mk = m0[k] || {}, perto = num(mk.latitude) && Math.abs(mk.latitude - laDe(jj)) < 0.06 && Math.abs(mk.longitude - loDe(ii)) < 0.06;
      var vh = (v0[k] && v0[k].hourly) || {}, mh = perto ? (mk.hourly || {}) : {};
      var idx = {}; (mh.time || []).forEach(function(t, i){ idx[t] = i; });
      var p = { vs: [], vd: [], vg: [], ch: [], oh: [], od: [], op: [], cs: [], cd: [], ag: [] };
      tempos.forEach(function(t, i){
        var j = idx[t];
        var g = function(c, f){ var a = mh[c]; return j !== undefined && a ? f(a[j]) : null; };
        p.vs.push(r1((vh.wind_speed_10m || [])[i])); p.vd.push(r0((vh.wind_direction_10m || [])[i]));
        p.vg.push(r0((vh.wind_gusts_10m || [])[i])); p.ch.push(r1((vh.precipitation || [])[i])); p.ag.push(g("sea_surface_temperature", r1));
        p.oh.push(g("wave_height", r1)); p.od.push(g("wave_direction", r0)); p.op.push(g("wave_period", r0));
        p.cs.push(g("ocean_current_velocity", r1)); p.cd.push(g("ocean_current_direction", r0));
      });
      out.pts.push(p);
    }
    return out;
  }
  /* a grade do mar (uns 400 KB) fica no IndexedDB: ler o localStorage travava a abertura do app */
  function lerCache(){
    if(D.dados) return Promise.resolve({ ts: D.ts || 0, dados: D.dados });
    return KV.get(CHAVE).then(function(c){
      if(!c){ try{ c = JSON.parse(localStorage.getItem(CHAVE) || "null"); if(c){ KV.set(CHAVE, c); localStorage.removeItem(CHAVE); } }catch(e){ c = null; } }
      if(c && c.dados && !D.dados){ D.dados = c.dados; D.ts = c.ts; try{ avisar(); }catch(e){} }
      return c;
    });
  }
  function carregar(forcar){
    if(!forcar && D.dados && D.ts && Date.now() - D.ts < 60 * 60000) return Promise.resolve(D.dados);
    if(D.carregando) return D.carregando;
    D.carregando = lerCache().then(function(c){
      if(!forcar && c && c.dados && Date.now() - c.ts < 60 * 60000){ D.carregando = null; return D.dados; }
      D.carregando = null; return baixarGrade();
    });
    return D.carregando;
  }
  function baixarGrade(){
    if(D.carregando) return D.carregando;
    var p = pontos();
    var uV = "https://api.open-meteo.com/v1/forecast?latitude=" + p.la + "&longitude=" + p.lo + "&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation&timezone=America%2FSao_Paulo&forecast_days=7";
    var uM = "https://marine-api.open-meteo.com/v1/marine?latitude=" + p.la + "&longitude=" + p.lo + "&hourly=wave_height,wave_direction,wave_period,ocean_current_velocity,ocean_current_direction,sea_surface_temperature&timezone=America%2FSao_Paulo&forecast_days=7";
    D.carregando = Promise.all([baixar(uV), baixar(uM)]).then(function(r){
      D.dados = montar(r[0], r[1]);
      try{ localStorage.removeItem("cf_mar_grade"); localStorage.removeItem("cf_mar_grade2"); localStorage.removeItem(CHAVE); }catch(e){}
      KV.set(CHAVE, { ts: Date.now(), dados: D.dados });
      D.ts = Date.now();
      D.carregando = null; avisar(); return D.dados;
    }, function(e){ D.carregando = null; if(D.dados) return D.dados; throw e; });
    return D.carregando;
  }

  function tempo(){ return D.t || Date.now(); }
  function posTempo(){
    if(!D.dados || !D.dados.tempos.length) return null;
    var d = new Date(tempo()), s = horaLocal(d), tt = D.dados.tempos, i = tt.indexOf(s);
    if(i < 0){ if(s < tt[0]) return { i: 0, f: 0 }; return { i: tt.length - 1, f: 0 }; }
    return { i: i, f: i < tt.length - 1 ? d.getMinutes() / 60 : 0 };
  }
  function bruto(p, modo, i){
    if(modo === "vento") return { v: p.vs[i], d: p.vd[i], raj: p.vg ? p.vg[i] : null };
    if(modo === "agua") return { v: p.ag ? p.ag[i] : null, d: 0 };
    if(modo === "dagua"){ if(!p.ag) return { v: null, d: 0 }; var j = Math.min(p.ag.length - 1, i + 24), a0 = p.ag[i], a1 = p.ag[j]; return { v: j - i >= 18 && num(a0) && num(a1) ? (a1 - a0) * 24 / (j - i) : null, d: 0 }; }
    if(modo === "chuva") return { v: p.ch ? p.ch[i] : null, d: 0 };
    if(modo === "ondas") return { v: p.oh[i], d: p.od[i], per: p.op[i] };
    return { v: p.cs[i], d: p.cd[i] };
  }
  function valor(p, modo, pt){
    pt = pt || posTempo(); if(!pt) return {};
    var a = bruto(p, modo, pt.i); if(!pt.f) return a;
    var b = bruto(p, modo, pt.i + 1); if(!num(b.v) || !num(b.d) || !num(a.v) || !num(a.d)) return a;
    if(MODOS[modo].escalar) return { v: a.v + (b.v - a.v) * pt.f, d: 0 };
    var ra = a.d * Math.PI / 180, rb = b.d * Math.PI / 180, f = pt.f;
    var x = (1 - f) * Math.sin(ra) + f * Math.sin(rb), y = (1 - f) * Math.cos(ra) + f * Math.cos(rb);
    var dd = Math.atan2(x, y) * 180 / Math.PI;
    return { v: a.v + (b.v - a.v) * f, d: (dd + 360) % 360, per: num(a.per) && num(b.per) ? a.per + (b.per - a.per) * f : a.per, raj: num(a.raj) && num(b.raj) ? a.raj + (b.raj - a.raj) * f : a.raj };
  }
  function vetor(modo, x){
    if(!x || !num(x.v) || !num(x.d)) return null;
    var para = (MODOS[modo].de ? x.d + 180 : x.d) * Math.PI / 180;
    return [x.v * Math.sin(para), x.v * Math.cos(para)];
  }
  var COSTA = null, MASC = { ondas: 1, corr: 1, agua: 1, dagua: 1 };
  function carregarCosta(){
    if(COSTA || typeof COSTA_UBA === "undefined") return;
    COSTA = { pronto: false };
    var im = new Image();
    im.onload = function(){
      var C = COSTA_UBA, cv = document.createElement("canvas"); cv.width = C.w; cv.height = C.h;
      var cx = cv.getContext("2d"); cx.drawImage(im, 0, 0);
      var px = cx.getImageData(0, 0, C.w, C.h).data, d = new Uint8Array(C.w * C.h);
      for(var k = 0; k < d.length; k++) d[k] = px[k * 4];
      COSTA = { pronto: true, cv: cv, d: d, w: C.w, h: C.h };
      CACHE_G = {}; avisar();
    };
    im.src = COSTA_UBA.png;
  }
  function marEm(la, lo){
    if(!COSTA || !COSTA.pronto) return null;
    var C = COSTA_UBA, x = (lo - C.lo0) / (C.lo1 - C.lo0) * C.w, y = (C.la1 - la) / (C.la1 - C.la0) * C.h;
    if(x < 0 || y < 0 || x >= C.w || y >= C.h) return null;
    return COSTA.d[Math.floor(y) * C.w + Math.floor(x)] / 255;
  }
  var CACHE_G = {};
  function grade(modo, pt){
    pt = pt || posTempo(); if(!pt || !D.dados) return null;
    var chave = modo + "|" + pt.i + "|" + pt.f.toFixed(3) + "|" + D.dados.tempos[0] + "|" + D.dados.tempos.length;
    if(CACHE_G[chave]) return CACHE_G[chave];
    var nx = GRADE.nx, ny = GRADE.ny, n = nx * ny, M = MODOS[modo], G = [];
    for(var k = 0; k < n; k++){
      var x = valor(D.dados.pts[k], modo, pt);
      if(!num(x.v)){ G.push(null); continue; }
      var w = M.escalar ? null : vetor(modo, x); if(!M.escalar && !w){ G.push(null); continue; }
      var s = w ? Math.sqrt(w[0] * w[0] + w[1] * w[1]) || 1e-6 : 0;
      G.push({ s: x.v, ux: w ? w[0] / s : 0, uy: w ? w[1] / s : 0, per: x.per, raj: x.raj, orig: true });
    }
    for(var it = 0; it < 12; it++){
      var falta = 0, novo = G.slice();
      for(var j = 0; j < ny; j++) for(var i = 0; i < nx; i++){
        var kk = j * nx + i; if(G[kk]) continue;
        var sm = 0, ux = 0, uy = 0, c = 0, per = null, raj = null;
        for(var dj = -1; dj <= 1; dj++) for(var di = -1; di <= 1; di++){
          var a = i + di, b = j + dj; if((!di && !dj) || a < 0 || b < 0 || a >= nx || b >= ny) continue;
          var g = G[b * nx + a]; if(!g) continue;
          var pw = di && dj ? 0.7 : 1;
          sm += g.s * pw; ux += g.ux * pw; uy += g.uy * pw; c += pw; if(per === null) per = g.per; if(raj === null) raj = g.raj;
        }
        if(c){ var l = Math.sqrt(ux * ux + uy * uy) || 1; novo[kk] = { s: sm / c, ux: ux / l, uy: uy / l, per: per, raj: raj, orig: false }; } else falta++;
      }
      G = novo; if(!falta) break;
    }
    CACHE_G = {}; CACHE_G[chave] = G;
    return G;
  }
  function posTempoEm(t){
    if(!D.dados || !D.dados.tempos.length) return null;
    var d = new Date(t), s = horaLocal(d), tt = D.dados.tempos, i = tt.indexOf(s);
    if(i < 0){ if(s < tt[0]) return { i: 0, f: 0 }; return { i: tt.length - 1, f: 0 }; }
    return { i: i, f: i < tt.length - 1 ? d.getMinutes() / 60 : 0 };
  }
  function amostra(modo, la, lo, pt){
    var G = grade(modo, pt); if(!G) return null;
    var M = MODOS[modo], fx = (lo - GRADE.lo0) / (GRADE.lo1 - GRADE.lo0) * (GRADE.nx - 1), fy = (GRADE.la1 - la) / (GRADE.la1 - GRADE.la0) * (GRADE.ny - 1);
    if(fx < -0.5 || fy < -0.5 || fx > GRADE.nx - 0.5 || fy > GRADE.ny - 0.5) return null;
    fx = Math.max(0, Math.min(GRADE.nx - 1.0001, fx)); fy = Math.max(0, Math.min(GRADE.ny - 1.0001, fy));
    var i0 = Math.floor(fx), j0 = Math.floor(fy), ax = fx - i0, ay = fy - j0, s = 0, ux = 0, uy = 0, sw = 0, per = null, raj = 0, rw = 0;
    [[i0, j0, (1 - ax) * (1 - ay)], [i0 + 1, j0, ax * (1 - ay)], [i0, j0 + 1, (1 - ax) * ay], [i0 + 1, j0 + 1, ax * ay]].forEach(function(c){
      var g = G[c[1] * GRADE.nx + c[0]]; if(!g || c[2] <= 0) return;
      s += g.s * c[2]; ux += g.ux * c[2]; uy += g.uy * c[2]; sw += c[2];
      if(num(g.per) && (per === null || c[2] > 0.25)) per = g.per; if(num(g.raj)){ raj += g.raj * c[2]; rw += c[2]; }
    });
    if(!sw) return null;
    var out = { v: s / sw, d: 0, per: per, raj: rw ? raj / rw : null };
    if(!M.escalar){ var para = Math.atan2(ux, uy) * 180 / Math.PI; out.d = ((M.de ? para + 180 : para) + 360) % 360; }
    return out;
  }
  function campo(modo){
    var pt = posTempo(), M = MODOS[modo], nx = GRADE.nx, ny = GRADE.ny;
    var px = new Uint8Array(nx * ny * 4), lim = M.max;
    var GG = grade(modo, pt) || [];
    for(var k = 0; k < nx * ny; k++){
      var g = GG[k], w = g ? [g.ux * g.s, g.uy * g.s] : null, o = k * 4;
      if(w){
        px[o] = Math.max(0, Math.min(255, Math.round((w[0] / lim * 0.5 + 0.5) * 255)));
        px[o + 1] = Math.max(0, Math.min(255, Math.round((w[1] / lim * 0.5 + 0.5) * 255)));
        px[o + 2] = 255;
      }else{ px[o] = 128; px[o + 1] = 128; px[o + 2] = M.deTerra ? 255 : 0; }
      px[o + 3] = 255;
    }
    return px;
  }
  function maisPerto(modo, la, lo){
    if(!D.dados) return null;
    var am = amostra(modo, la, lo); if(am && num(am.v)) return am;
    var pt = posTempo(), melhor = null, dm = 1e9;
    D.dados.pts.forEach(function(p, k){
      var x = valor(p, modo, pt); if(!num(x.v) || !num(x.d)) return;
      var a = laDe(Math.floor(k / GRADE.nx)), b = loDe(k % GRADE.nx), d = (a - la) * (a - la) + (b - lo) * (b - lo);
      if(d < dm){ dm = d; melhor = x; }
    });
    return melhor;
  }
  function maisPertoLim(modo, la, lo){
    if(MASC[modo]){ var em = marEm(la, lo); if(em !== null && em < 0.5) return null; }
    var am = amostra(modo, la, lo); if(am) return am;
    var pt = posTempo(), melhor = null, dm = 0.07 * 0.07;
    D.dados.pts.forEach(function(p, k){
      var x = valor(p, modo, pt); if(!num(x.v)) return;
      var a = laDe(Math.floor(k / GRADE.nx)), b = loDe(k % GRADE.nx), d = (a - la) * (a - la) + (b - lo) * (b - lo);
      if(d < dm){ dm = d; melhor = x; }
    });
    return melhor;
  }
  var ROSA = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  function rosa(g){ return ROSA[Math.round(((g % 360) + 360) % 360 / 45) % 8]; }
  function fmt(modo, v){ var M = MODOS[modo]; if(M.un === "°C/24h") return (v > 0.05 ? "+" : v < -0.05 ? "−" : "") + fmtNum(Math.abs(v), 1) + " °C"; if(M.un === "°C") return fmtNum(v, 1) + " °C"; if(M.un === "mm") return fmtNum(v, 1) + " mm"; return M.un === "m" ? fmtNum(v, 1) + " m" : (v < 10 ? fmtNum(v, 1) : Math.round(v)) + " km/h"; }
  function corDe(modo, v){ var M = MODOS[modo], s = Math.max(0, Math.min(1, (v - (M.min || 0)) / (M.max - (M.min || 0)))), c = M.cores, i = 1; while(i < c.length - 1 && c[i][0] < s) i++; return c[i][1]; }
  function seta(graus, cor){ return "<svg viewBox='0 0 24 24' style='transform:rotate(" + Math.round(graus) + "deg)'><path d='M12 3l6 9h-4v9h-4v-9H6z' fill='" + cor + "' stroke='rgba(0,0,0,.55)' stroke-width='1.2' stroke-linejoin='round'/></svg>"; }
  function angPara(modo, x){ return MODOS[modo].de ? x.d + 180 : x.d; }
  function legenda(modo){
    var M = MODOS[modo]; if(!M) return "";
    var g = "linear-gradient(90deg," + M.cores.map(function(c){ return c[1] + " " + Math.round(c[0] * 100) + "%"; }).join(",") + ")";
    if(M.un === "°C/24h") return "<div class='mv-leg'><i style='background:" + g + "'></i><span>−2 °C</span><span>+2 °C</span></div>";
    var fim = M.un === "m" ? fmtNum(M.max, 1) + " m+" : M.un === "°C" ? M.max + " °C" : M.un === "mm" ? M.max + " mm+" : M.max + " km/h+";
    return "<div class='mv-leg'><i style='background:" + g + "'></i><span>" + (M.min ? M.min + (M.un === "°C" ? " °C" : "") : "0") + "</span><span>" + fim + "</span></div>";
  }
  function perigoPonto(k, pt){
    var p = D.dados.pts[k], v = valor(p, "vento", pt), o = valor(p, "ondas", pt);
    var raj = num(v.raj) ? v.raj : (num(v.v) ? v.v * 1.4 : 0), on = num(o.v) ? o.v : 0;
    var n = raj >= PERIGO.rajada || on >= PERIGO.onda ? 2 : raj >= ATENCAO.rajada || on >= ATENCAO.onda ? 1 : 0;
    return { n: n, raj: raj, onda: on, mar: num(o.v) };
  }
  var EXTRAS = [];
  function alertaMar(){
    var base = alertaMarBase(), lista = base ? [base] : [];
    EXTRAS.forEach(function(f){ try{ var x = f(); if(x) lista.push(x); }catch(e){} });
    if(!lista.length) return null;
    lista.sort(function(a, b){ return b.n - a.n; });
    return { n: lista[0].n, txt: lista.map(function(x){ return x.txt; }).join(". ") };
  }
  function alertaMarBase(){
    if(!D.dados) return null;
    var pt = posTempo(), pior = { n: 0, raj: 0, onda: 0 };
    for(var k = 0; k < D.dados.pts.length; k++){
      var x = perigoPonto(k, pt); if(!x.mar) continue;
      if(x.raj > pior.raj) pior.raj = x.raj; if(x.onda > pior.onda) pior.onda = x.onda; if(x.n > pior.n) pior.n = x.n;
    }
    if(!pior.n) return null;
    var partes = [];
    if(pior.raj >= ATENCAO.rajada) partes.push("rajadas até " + Math.round(pior.raj) + " km/h");
    if(pior.onda >= ATENCAO.onda) partes.push("ondas até " + fmtNum(pior.onda, 1) + " m");
    return { n: pior.n, txt: (pior.n === 2 ? TXT_ALERTA.pe : TXT_ALERTA.at) + partes.join(" e ") };
  }
  function rotuloTempo(){
    var t = tempo(), d = new Date(t), hoje = horaLocal(new Date()).slice(0, 10), dia = horaLocal(d).slice(0, 10);
    var amanha = horaLocal(new Date(Date.now() + 86400000)).slice(0, 10);
    if(!D.t || Math.abs(t - Date.now()) < 20 * 60000) return "Agora";
    var h = p2(d.getHours()) + ":" + p2(d.getMinutes());
    return dia === hoje ? h : dia === amanha ? h + " amanhã" : h + " · " + p2(d.getDate()) + "/" + p2(d.getMonth() + 1);
  }

  var agendado = 0;
  function avisar(){
    if(agendado) return;
    agendado = requestAnimationFrame(function(){ agendado = 0; D.ouvintes.forEach(function(f){ try{ f(); }catch(e){} }); });
  }
  function definirTempo(t){ D.t = t; avisar(); }

  var PREC = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
  var VS_QUAD = "precision mediump float;attribute vec2 a;varying vec2 t;void main(){t=a;gl_Position=vec4(2.0*a-1.0,0.0,1.0);}";
  var FS_TELA = "precision mediump float;uniform sampler2D s;uniform float op;varying vec2 t;void main(){vec4 c=texture2D(s,t);gl_FragColor=vec4(floor(255.0*c*op)/255.0);}";
  var FS_COPIA = "precision mediump float;uniform sampler2D s;varying vec2 t;void main(){gl_FragColor=texture2D(s,t);}";
  var GEO = "uniform vec4 geo;uniform vec2 gn;uniform sampler2D cm;uniform vec4 mk;uniform float usaM;" +
    "float terra(vec2 r){return usaM*step(texture2D(cm,mk.xy+r*mk.zw).r,0.5);}" +
    "vec2 uvc(vec2 p){vec2 r=geo.xy+p*geo.zw;return r;}" +
    "vec2 ajusta(vec2 r){return r*(gn-1.0)/gn+0.5/gn;}";
  var FS_MOVE = PREC + "uniform sampler2D pt;uniform sampler2D cp;uniform vec2 res;uniform float vel;uniform float sem;uniform float troca;" + GEO +
    "varying vec2 t;const vec3 rc=vec3(12.9898,78.233,4375.85453);" +
    "float rnd(vec2 c){float x=dot(rc.xy,c);return fract(sin(x)*(rc.z+x));}" +
    "void main(){vec4 c=texture2D(pt,t);vec2 p=vec2(c.r/255.0+c.b,c.g/255.0+c.a);" +
    "vec2 r=uvc(p);float fora=step(r.x,0.0)+step(1.0,r.x)+step(r.y,0.0)+step(1.0,r.y);" +
    "vec4 f=texture2D(cp,ajusta(clamp(r,0.0,1.0)));vec2 w=(f.rg-0.5)*2.0;" +
    "p+=vec2(w.x,-w.y)*vel/res;" +
    "vec2 sd=(p+t)*sem;float cai=step(1.0-troca-length(w)*troca*2.0,rnd(sd));" +
    "cai=max(cai,step(0.5,fora));cai=max(cai,step(f.b,0.5));cai=max(cai,terra(clamp(r,0.0,1.0)));cai=max(cai,step(1.0,p.x)+step(p.x,0.0)+step(1.0,p.y)+step(p.y,0.0));" +
    "vec2 nv=vec2(rnd(sd+1.3),rnd(sd+2.1));p=mix(p,nv,min(cai,1.0));p=clamp(p,0.0,0.99999);" +
    "gl_FragColor=vec4(fract(p*255.0),floor(p*255.0)/255.0);}";
  var VS_PONTO = "precision highp float;attribute float i;uniform sampler2D pt;uniform float pr;uniform float tam;varying vec2 v;" +
    "void main(){vec4 c=texture2D(pt,vec2((mod(i,pr)+0.5)/pr,(floor(i/pr)+0.5)/pr));v=vec2(c.r/255.0+c.b,c.g/255.0+c.a);" +
    "gl_PointSize=tam;gl_Position=vec4(2.0*v.x-1.0,1.0-2.0*v.y,0.0,1.0);}";
  var FS_PONTO = "precision mediump float;uniform sampler2D cp;uniform sampler2D rampa;" + GEO + "varying vec2 v;" +
    "void main(){vec2 q=gl_PointCoord-0.5;if(dot(q,q)>0.25)discard;vec2 r=clamp(uvc(v),0.0,1.0);vec4 f=texture2D(cp,ajusta(r));if(f.b<0.5||terra(r)>0.5)discard;" +
    "float s=clamp(length((f.rg-0.5)*2.0),0.0,1.0);gl_FragColor=vec4(texture2D(rampa,vec2(s,0.5)).rgb,1.0);}";

  function sh(gl, tipo, src){ var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(gl, vs, fs){
    var p = gl.createProgram(); gl.attachShader(p, sh(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl, gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, vs.indexOf("attribute float i") >= 0 ? "i" : "a"); gl.linkProgram(p);
    if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for(var k = 0; k < n; k++){ var a = gl.getActiveUniform(p, k); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  function tex(gl, filtro, w, h, dados){
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, dados || null);
    return t;
  }
  function rampa(cores){
    var cv = document.createElement("canvas"); cv.width = 256; cv.height = 1;
    var c = cv.getContext("2d"), g = c.createLinearGradient(0, 0, 256, 0);
    cores.forEach(function(s){ g.addColorStop(s[0], s[1]); }); c.fillStyle = g; c.fillRect(0, 0, 256, 1);
    return new Uint8Array(c.getImageData(0, 0, 256, 1).data);
  }

  function criarGL(cv){
    var gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: "low-power" }) ||
      cv.getContext("experimental-webgl", { alpha: true, premultipliedAlpha: true });
    if(!gl || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 1) return null;
    var G = { gl: gl };
    G.quad = prog(gl, VS_QUAD, FS_TELA); G.copia = prog(gl, VS_QUAD, FS_COPIA);
    G.move = prog(gl, VS_QUAD, FS_MOVE); G.ponto = prog(gl, VS_PONTO, FS_PONTO);
    G.bq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
    G.fb = gl.createFramebuffer();
    return G;
  }
  function particulas(G, n){
    var gl = G.gl, pr = Math.ceil(Math.sqrt(n)); G.pr = pr; G.n = pr * pr;
    var d = new Uint8Array(G.n * 4); for(var k = 0; k < d.length; k++) d[k] = Math.floor(Math.random() * 256);
    if(G.p0){ gl.deleteTexture(G.p0); gl.deleteTexture(G.p1); }
    G.p0 = tex(gl, gl.NEAREST, pr, pr, d); G.p1 = tex(gl, gl.NEAREST, pr, pr, d);
    var ix = new Float32Array(G.n); for(var i = 0; i < G.n; i++) ix[i] = i;
    if(!G.bi) G.bi = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.bi); gl.bufferData(gl.ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  }
  function telas(G, w, h){
    var gl = G.gl, vazio = new Uint8Array(w * h * 4);
    if(G.t0){ gl.deleteTexture(G.t0); gl.deleteTexture(G.t1); }
    G.t0 = tex(gl, gl.NEAREST, w, h, vazio); G.t1 = tex(gl, gl.NEAREST, w, h, vazio); G.w = w; G.h = h;
  }
  function liga(G, P){ var gl = G.gl; gl.useProgram(P.p); var a = gl.getAttribLocation(P.p, "a"); gl.bindBuffer(gl.ARRAY_BUFFER, G.bq); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); }
  function unid(gl, u, nome, t, n){ gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[nome], n); }
  function alvo(G, t, w, h){ var gl = G.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, t ? G.fb : null); if(t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); }
  function geoUni(G, P, modo, n){
    var gl = G.gl; gl.uniform4f(P.u.geo, G.geo[0], G.geo[1], G.geo[2], G.geo[3]); gl.uniform2f(P.u.gn, GRADE.nx, GRADE.ny);
    var C = COSTA_UBA_OK(), usa = C && MASC[modo] && G.cm ? 1 : 0;
    if(!G.cm) G.cm = tex(gl, gl.NEAREST, 1, 1, new Uint8Array([255, 255, 255, 255]));
    unid(gl, P.u, "cm", G.cm, n);
    gl.uniform1f(P.u.usaM, usa && G.cmReal ? 1 : 0);
    if(C){ var CW = C.lo1 - C.lo0, CH = C.la1 - C.la0;
      gl.uniform4f(P.u.mk, (GRADE.lo0 - C.lo0) / CW, (C.la1 - GRADE.la1) / CH, (GRADE.lo1 - GRADE.lo0) / CW, (GRADE.la1 - GRADE.la0) / CH); }
    else gl.uniform4f(P.u.mk, 0, 0, 1, 1);
  }
  function COSTA_UBA_OK(){ return COSTA && COSTA.pronto ? COSTA_UBA : null; }
  function subirCosta(G){
    if(G.cmReal || !COSTA || !COSTA.pronto) return;
    var gl = G.gl; if(G.cm) gl.deleteTexture(G.cm);
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, COSTA.cv);
    G.cm = t; G.cmReal = true;
  }

  function Camada(op){
    var I = { op: op, modo: "", G: null, mapa: null, setas: null, parado: true, raf: 0, desloc: null, mostrarSetas: true };
    I.ligado = function(){ return !!I.modo; };
    I.visivel = function(){ return !document.hidden && op.visivel(); };
    I.prender = function(m){
      if(I.mapa === m) return;
      I.mapa = m;
      var el = m.getContainer(), cv = document.createElement("canvas");
      cv.className = "mv-gl"; el.appendChild(cv);
      try{ I.G = criarGL(cv); }catch(e){ I.G = null; }
      if(!I.G) cv.remove();
      m.on("movestart", function(){ if(!I.G) return; I.desloc = m.getCenter(); I.p0 = m.latLngToContainerPoint(I.desloc); });
      m.on("move", function(){ if(!I.G || !I.desloc) return; var p = m.latLngToContainerPoint(I.desloc); I.G.gl.canvas.style.transform = "translate(" + (p.x - I.p0.x) + "px," + (p.y - I.p0.y) + "px)"; });
      m.on("zoomstart", function(){ if(I.G) I.G.gl.canvas.style.opacity = "0"; });
      m.on("moveend zoomend resize", function(){ I.desloc = null; if(I.modo){ I.ajustar(); if(op.mudou) op.mudou(); } });
      m.on("zoomend", function(){ if(I.modo) I.desenharSetas(); });
    };
    I.ajustar = function(){
      var G = I.G, m = I.mapa; if(!G || !m) return;
      var cv = G.gl.canvas, el = m.getContainer(), dpr = Math.min(window.devicePixelRatio || 1, window.CF_LEVE ? 1 : 1.75);
      if(!el.clientWidth) return;
      var w = Math.max(1, Math.round(el.clientWidth * dpr)), h = Math.max(1, Math.round(el.clientHeight * dpr));
      G.dpr = dpr;
      if(w !== G.w || h !== G.h){ cv.width = w; cv.height = h; cv.style.width = el.clientWidth + "px"; cv.style.height = el.clientHeight + "px"; telas(G, w, h); particulas(G, Math.min(window.CF_LEVE ? 3000 : 9000, Math.round(el.clientWidth * el.clientHeight / ((op.densidade || 75) * (window.CF_LEVE ? 2.5 : 1))))); }
      else { var gl = G.gl, vazio = new Uint8Array(w * h * 4); [G.t0, G.t1].forEach(function(t){ gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, vazio); }); }
      var b = m.getBounds(), lo0 = b.getWest(), lo1 = b.getEast(), la0 = b.getNorth(), la1 = b.getSouth();
      G.geo = [(lo0 - GRADE.lo0) / (GRADE.lo1 - GRADE.lo0), (GRADE.la1 - la0) / (GRADE.la1 - GRADE.la0), (lo1 - lo0) / (GRADE.lo1 - GRADE.lo0), (la0 - la1) / (GRADE.la1 - GRADE.la0)];
      cv.style.transform = ""; cv.style.opacity = "1";
    };
    I.subirCampo = function(){
      var G = I.G; if(!G || !D.dados || !I.modo || MODOS[I.modo].escalar) return;
      var gl = G.gl;
      subirCosta(G);
      if(G.campo) gl.deleteTexture(G.campo); G.campo = tex(gl, gl.LINEAR, GRADE.nx, GRADE.ny, campo(I.modo));
      if(G.rampaModo !== I.modo){ if(G.rampa) gl.deleteTexture(G.rampa); G.rampa = tex(gl, gl.LINEAR, 256, 1, rampa(MODOS[I.modo].cores)); G.rampaModo = I.modo; }
    };
    I.quadro = function(){
      var G = I.G; if(!G || I.parado) return;
      I.raf = requestAnimationFrame(I.quadro);
      if(!I.visivel()){ I.pausar(); return; }
      if(window.CF_LEVE){ I.pulo = !I.pulo; if(I.pulo) return; }
      if(I.desloc || !G.campo || !G.geo) return;
      var gl = G.gl, M = MODOS[I.modo];
      alvo(G, G.t1, G.w, G.h); gl.disable(gl.BLEND);
      liga(G, G.quad); unid(gl, G.quad.u, "s", G.t0, 0); gl.uniform1f(G.quad.u.op, I.modo === "ondas" ? 0.9 : 0.94); gl.drawArrays(gl.TRIANGLES, 0, 6);
      var P = G.ponto; gl.useProgram(P.p);
      var ai = gl.getAttribLocation(P.p, "i"); gl.bindBuffer(gl.ARRAY_BUFFER, G.bi); gl.enableVertexAttribArray(ai); gl.vertexAttribPointer(ai, 1, gl.FLOAT, false, 0, 0);
      unid(gl, P.u, "pt", G.p0, 0); unid(gl, P.u, "cp", G.campo, 1); unid(gl, P.u, "rampa", G.rampa, 2);
      gl.uniform1f(P.u.pr, G.pr); gl.uniform1f(P.u.tam, (I.modo === "ondas" ? 2.8 : 2.2) * G.dpr); geoUni(G, P, I.modo, 3);
      gl.drawArrays(gl.POINTS, 0, G.n);
      alvo(G, null, G.w, G.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      liga(G, G.copia); unid(gl, G.copia.u, "s", G.t1, 0); gl.drawArrays(gl.TRIANGLES, 0, 6);
      var tt = G.t0; G.t0 = G.t1; G.t1 = tt;
      alvo(G, G.p1, G.pr, G.pr);
      var Q = G.move; liga(G, Q);
      unid(gl, Q.u, "pt", G.p0, 0); unid(gl, Q.u, "cp", G.campo, 1);
      gl.uniform2f(Q.u.res, G.w, G.h); gl.uniform1f(Q.u.vel, M.max * M.vel * G.dpr); gl.uniform1f(Q.u.sem, Math.random() + 1.0); gl.uniform1f(Q.u.troca, 0.004);
      geoUni(G, Q, I.modo, 2); gl.drawArrays(gl.TRIANGLES, 0, 6);
      var tp = G.p0; G.p0 = G.p1; G.p1 = tp;
    };
    I.pausar = function(){ I.parado = true; cancelAnimationFrame(I.raf); };
    I.rodar = function(){ if(!I.G || !I.modo || MODOS[I.modo].escalar || !I.parado || !I.visivel()) return; I.parado = false; I.raf = requestAnimationFrame(I.quadro); };
    I.desenharEscalar = function(){
      var m = I.mapa; if(!m) return;
      if(I.img){ m.removeLayer(I.img); I.img = null; }
      if(!I.modo || !MODOS[I.modo].escalar || !D.dados) return;
      var M = MODOS[I.modo], md = I.modo, W = 444, H = 300, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      var cx = cv.getContext("2d"), img = cx.createImageData(W, H), rp = rampa(M.cores), usa = MASC[md] && COSTA_UBA_OK();
      var la0 = GRADE.la0, la1 = GRADE.la1, lo0 = GRADE.lo0, lo1 = GRADE.lo1;
      for(var y = 0; y < H; y++){
        var la = la1 - (la1 - la0) * (y + 0.5) / H;
        for(var xx = 0; xx < W; xx++){
          var lo = lo0 + (lo1 - lo0) * (xx + 0.5) / W, o = (y * W + xx) * 4, a = 1;
          if(usa){ a = marEm(la, lo); if(a === null) a = 1; if(a < 0.02){ img.data[o + 3] = 0; continue; } }
          var x = amostra(md, la, lo); if(!x){ img.data[o + 3] = 0; continue; }
          var v = x.v;
          if(M.vazio !== undefined && v < M.vazio){ img.data[o + 3] = 0; continue; }
          var t = Math.max(0, Math.min(1, (v - (M.min || 0)) / (M.max - (M.min || 0)))), q = Math.round(t * 255) * 4;
          img.data[o] = rp[q]; img.data[o + 1] = rp[q + 1]; img.data[o + 2] = rp[q + 2]; img.data[o + 3] = Math.round(a * (md === "chuva" ? 150 + 90 * t : 175));
        }
      }
      cx.putImageData(img, 0, 0);
      I.img = L.imageOverlay(cv.toDataURL(), [[la0, lo0], [la1, lo1]], { opacity: 0.85, interactive: false, className: "mv-esc" }).addTo(m);
    };
    I.desenharSetas = function(){
      var m = I.mapa; if(!m) return;
      if(I.setas){ m.removeLayer(I.setas); I.setas = null; }
      I.desenharEscalar();
      if(!I.modo || !D.dados) return;
      I.setas = L.layerGroup().addTo(m);
      var pt = posTempo(), passo = op.passo ? op.passo(m.getZoom()) : 1;
      var md = I.modo, usa = MASC[md] && COSTA_UBA_OK();
      var celula = Math.abs(m.latLngToContainerPoint([GRADE.la0, loDe(1)]).x - m.latLngToContainerPoint([GRADE.la0, loDe(0)]).x);
      var alvoPx = op.setaPequena ? 30 : MODOS[md].escalar ? 72 : 64, div = Math.max(1, Math.round(celula / alvoPx));
      passo = celula < alvoPx * 0.6 ? 2 : 1;
      var nI = (GRADE.nx - 1) * div, nJ = (GRADE.ny - 1) * div, b = m.getBounds().pad(0.1);
      if(md === "vento" || md === "ondas"){
        for(var kk = 0; kk < D.dados.pts.length; kk++){
          var pg = perigoPonto(kk, pt); if(pg.n < 2 || !pg.mar) continue;
          var pla = laDe(Math.floor(kk / GRADE.nx)), plo = loDe(kk % GRADE.nx), em = marEm(pla, plo); if(em !== null && em < 0.5) continue;
          L.circle([pla, plo], { radius: 3800, color: "#ff4d4d", weight: 1.5, dashArray: "5 5", fillColor: "#ff4d4d", fillOpacity: 0.13, interactive: false }).addTo(I.setas);
        }
      }
      if(!I.mostrarSetas) return;
      for(var j = 0; j <= nJ; j += passo) for(var i = 0; i <= nI; i += passo){
        var la = GRADE.la1 - (GRADE.la1 - GRADE.la0) * j / nJ, lo = GRADE.lo0 + (GRADE.lo1 - GRADE.lo0) * i / nI;
        if(div > 1 && !b.contains([la, lo])) continue;
        if(usa){ var mm = marEm(la, lo); if(mm !== null && mm < 0.6) continue; }
        var x = amostra(md, la, lo); if(!x || !num(x.v)) continue;
        if(MODOS[md].escalar){
          if(md === "chuva" && x.v < 0.1) continue;
          L.marker([la, lo], { interactive: false, keyboard: false, icon: L.divIcon({ className: "", iconSize: [44, 18], iconAnchor: [22, 9],
            html: "<div class='mv-val" + (op.setaPequena ? " peq" : "") + "'>" + (md === "agua" ? fmtNum(x.v, 0) + "°" : md === "dagua" ? (x.v > 0.05 ? "+" : x.v < -0.05 ? "−" : "") + fmtNum(Math.abs(x.v), 1) + "°" : fmtNum(x.v, 1)) + "</div>" }) }).addTo(I.setas);
          continue;
        }
        var tam = op.setaPequena ? 20 : 58;
        L.marker([la, lo], { interactive: false, keyboard: false, icon: L.divIcon({ className: "", iconSize: [tam, op.setaPequena ? 20 : 46], iconAnchor: [tam / 2, op.setaPequena ? 10 : 23],
          html: "<div class='mv-seta" + (op.setaPequena ? " peq" : "") + "'>" + seta(angPara(md, x), corDe(md, x.v)) + (op.setaPequena ? "" : "<b>" + fmt(md, x.v) + "</b>") + "</div>" }) }).addTo(I.setas);
      }
    };
    I.ligar = function(modo){
      I.modo = modo;
      if(!I.mapa) return;
      if(I.G) I.G.gl.canvas.style.display = "";
      var esc = !!MODOS[modo].escalar;
      if(esc){ I.pausar(); if(I.G){ var g0 = I.G.gl; g0.bindFramebuffer(g0.FRAMEBUFFER, null); g0.clearColor(0, 0, 0, 0); g0.clear(g0.COLOR_BUFFER_BIT); g0.canvas.style.display = "none"; } }
      carregar(false).then(function(){
        if(I.modo !== modo) return;
        if(esc){ I.desenharSetas(); if(op.mudou) op.mudou(); return; }
        I.ajustar(); I.subirCampo(); I.desenharSetas(); I.rodar(); if(op.mudou) op.mudou();
      }, function(){ if(op.semNet) op.semNet(); if(op.mudou) op.mudou(); });
      if(op.mudou) op.mudou();
    };
    I.desligar = function(){
      I.modo = ""; I.pausar();
      if(I.G){ var gl = I.G.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.canvas.style.display = "none"; }
      if(I.setas && I.mapa){ I.mapa.removeLayer(I.setas); I.setas = null; }
      if(I.img && I.mapa){ I.mapa.removeLayer(I.img); I.img = null; }
    };
    /* setas e números são muitos elementos: enquanto o dedo arrasta a barra ou a animação roda, redesenha no máximo a cada 0,7 s */
    var ultSetas = 0, setasT = 0;
    var setasDepois = function(){ clearTimeout(setasT); var falta = 700 - (Date.now() - ultSetas); if(!CF._btMov && falta <= 0){ ultSetas = Date.now(); I.desenharSetas(); if(op.mudou) op.mudou(); } else setasT = setTimeout(setasDepois, Math.max(120, falta)); };
    D.ouvintes.push(function(){ if(!I.modo || !I.mapa) return; I.subirCampo(); setasDepois(); });
    return I;
  }

  var GR = null, CS = null;
  function telaAtiva(id){ var s = $(id); return !!(s && s.classList.contains("active")); }

  function uiGrande(){
    var bar = $("mvBar"), bt = $("mvAbrir"); if(!bar || !GR) return;
    bar.classList.toggle("on", !!GR.modo); if(bt) bt.style.display = GR.modo ? "none" : "";
    if(!GR.modo) return;
    var bs = bar.querySelectorAll("[data-mv]"); for(var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i].getAttribute("data-mv") === GR.modo);
    $("mvSetas").classList.toggle("on", GR.mostrarSetas);
    var info = "";
    if(D.carregando && !D.dados) info = "Buscando a previsão do mar...";
    else if(GR.mapa){ var c = GR.mapa.getCenter(), x = maisPerto(GR.modo, c.lat, c.lng); info = x ? textoModo(GR.modo, x) : "Sem dado de mar perto do centro do mapa."; }
    $("mvInfo").innerHTML = info;
    var mr = textoMare(); $("mvMare").innerHTML = mr ? I("tide") + "<span>" + mr + "</span>" : ""; $("mvMare").style.display = mr ? "" : "none";
    $("mvLeg").innerHTML = legenda(GR.modo);
    $("mvHoraTxt").textContent = rotuloTempo();
    var al = alertaMar(), ae = $("mvAlerta");
    ae.innerHTML = al ? I("alert") + "<span>" + al.txt + "</span>" : ""; ae.className = "mv-alerta" + (al ? " on n" + al.n : "");
    var sl = solDia();
    if(D.ts && Date.now() - D.ts > 3 * 3600000){ var dt = new Date(D.ts); sl += "<span class='mv-salva'>" + I("download") + "previsão salva " + (horaLocal(dt).slice(0, 10) === horaLocal(new Date()).slice(0, 10) ? "hoje" : "em " + ("0" + dt.getDate()).slice(-2) + "/" + ("0" + (dt.getMonth() + 1)).slice(-2)) + " às " + hmTxt(D.ts) + "</span>"; }
    if(!$("mvSol").__lua){ $("mvSol").__lua = 1; $("mvSol").addEventListener("click", function(e){ if(e.target.closest("[data-mvlua]") && CF.luaEspaco) CF.luaEspaco.abrir(tempo()); }); }
    $("mvSol").innerHTML = sl; $("mvSol").style.display = sl ? "" : "none";
    var r = $("mvHora");
    if(r && D.dados){
      var tt = D.dados.tempos, ult = tt.length ? new Date(tt[tt.length - 1]).getTime() : Date.now();
      var maxH = Math.max(1, Math.floor((ult - Date.now()) / 3600000)); r.max = Math.min(maxH, 144);
      r.value = Math.max(0, Math.round((tempo() - Date.now()) / 3600000));
    }
  }
  function textoModo(modo, x){
    if(modo === "vento") return "Vento de <b>" + rosa(x.d) + "</b> · " + fmt(modo, x.v) + (num(x.raj) ? " · rajadas " + Math.round(x.raj) : "");
    if(modo === "ondas") return "Ondas de <b>" + rosa(x.d) + "</b> · " + fmt(modo, x.v) + (num(x.per) ? " · " + Math.round(x.per) + " s" : "");
    if(modo === "agua") return "Água do mar a <b>" + fmt(modo, x.v) + "</b>";
    if(modo === "dagua") return Math.abs(x.v) < 0.3 ? "Água <b>estável</b> nas próximas 24 h" : "Água vai <b>" + (x.v < 0 ? "esfriar " : "esquentar ") + fmt(modo, Math.abs(x.v)).replace("+", "") + "</b> em 24 h" + (x.v <= -1 ? " · frente fria na água: peixe para de comer até acostumar" : "");
    if(modo === "chuva") return x.v >= 0.1 ? "Chuva: <b>" + fmt(modo, x.v) + "</b> nesta hora" : "Sem chuva nesta hora aqui";
    return "Correnteza para <b>" + rosa(x.d) + "</b> · " + fmt(modo, x.v);
  }
  function solDia(){
    try{
      var t = tempo(), d = new Date(t), dia = horaLocal(d).slice(0, 10), st = CFPrev._t.state, dl = st && st.weather && st.weather.daily;
      var partes = [];
      if(dl && dl.time){ var k = dl.time.indexOf(dia); if(k >= 0){ partes.push(I("sun") + "nasce " + dl.sunrise[k].slice(11, 16) + " · põe " + dl.sunset[k].slice(11, 16)); } }
      var mz = (CFPrev.mares() || []).filter(function(e){ return horaLocal(new Date(e.t)).slice(0, 10) === dia; });
      if(mz.length) partes.push(I("tide") + mz.map(function(e){ return (e.tipo === "alta" ? "cheia " : "baixa ") + hmTxt(e.t); }).join(" · "));
      var lu = CFPrev.moon(d); if(lu) partes.push("<a class='mv-lua' data-mvlua='1'>" + I("moon") + lu.name + " " + Math.round(lu.illum * 100) + "% · ver no espaço</a>");
      return partes.map(function(x){ return "<span>" + x + "</span>"; }).join("");
    }catch(e){ return ""; }
  }
  function textoMare(){
    try{
      var c = CFPrev.conditions(tempo()) || {};
      var m = (c.mare || "").toLowerCase(), s = m ? "Maré: " + m : "";
      if(!D.t){ var pv = proximaVirada(); if(pv) s += (s ? " · " : "") + "virada às " + hmTxt(pv.t); }
      return s;
    }catch(e){ return ""; }
  }

  function montarGrande(){
    var cm = $("cfMap"), wrap = cm ? cm.parentNode : null; if(!wrap) return;
    var b = document.createElement("button"); b.id = "mvAbrir"; b.className = "mv-abrir";
    b.innerHTML = I("wind") + "<span>Vento e ondas</span>";
    wrap.appendChild(b);
    var bar = document.createElement("div"); bar.id = "mvBar"; bar.className = "mv-bar";
    bar.innerHTML = "<div class='mv-tabs'><button data-mv='vento'>" + I("wind") + "Vento</button><button data-mv='ondas'>" + I("wave") + "Ondas</button><button data-mv='corr'>" + I("route") + "Correnteza</button><button data-mv='agua'>" + I("thermo") + "Água</button><button data-mv='dagua'>" + I("thermo") + "Esfriando</button><button data-mv='chuva'>" + I("rain") + "Chuva</button><button class='mv-x' data-mvx='1' aria-label='Fechar'>" + I("close", "i-xs") + "</button></div>" +
      "<div class='mv-lin'><span id='mvInfo'></span><button id='mvSetas' class='mv-chip'>Setas</button></div>" +
      "<div class='mv-alerta' id='mvAlerta'></div>" +
      "<div class='mv-lin mv-mare' id='mvMare'></div>" +
      "<div class='mv-lin'><span class='mv-h' id='mvHoraTxt'>Agora</span><input type='range' id='mvHora' min='0' max='24' step='1' value='0'><span id='mvLeg'></span></div>" +
      "<div class='mv-lin mv-sol' id='mvSol'></div>";
    wrap.appendChild(bar);
    GR = Camada({ visivel: function(){ return telaAtiva("screen-mapa"); }, mudou: uiGrande, semNet: function(){ toast("Sem internet para buscar o vento e as ondas."); },
      passo: function(z){ return z <= 10 ? 2 : 1; } });
    function ligarG(md){
      try{ localStorage.setItem("cf_mar_modo", md); if(md) localStorage.setItem("cf_mar_ultimo", md); }catch(e){}
      if(!md){ GR.desligar(); uiGrande(); return; }
      if(MapC.map) GR.prender(MapC.map);
      GR.ligar(md);
    }
    b.addEventListener("click", function(){ var m0 = ""; try{ m0 = localStorage.getItem("cf_mar_ultimo") || ""; }catch(e){} ligarG(MODOS[m0] ? m0 : "vento"); });
    bar.addEventListener("click", function(e){
      var x = e.target.closest("[data-mv],[data-mvx],#mvSetas"); if(!x) return;
      if(x.hasAttribute("data-mvx")){ ligarG(""); return; }
      if(x.id === "mvSetas"){ GR.mostrarSetas = !GR.mostrarSetas; GR.desenharSetas(); uiGrande(); return; }
      var md = x.getAttribute("data-mv"); ligarG(md);
      if(md === "corr") toast("Correnteza: a água andando, já com o efeito da maré.");
    });
    var r = $("mvHora");
    r.addEventListener("input", function(){ var v = +r.value; definirTempo(v === 0 ? null : Date.now() + v * 3600000); });
    ["touchstart", "mousedown", "pointerdown", "wheel", "dblclick"].forEach(function(ev){ bar.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); b.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
    var show0 = MapC.show; MapC.show = function(){
      show0.apply(MapC, arguments);
      if(!GR.modo) return;
      var n = 0; (function t(){ if(!MapC.map){ if(++n < 30) setTimeout(t, 200); return; } GR.prender(MapC.map); GR.ligar(GR.modo); })();
    };
    try{ var m1 = localStorage.getItem("cf_mar_modo"); if(MODOS[m1]) GR.modo = m1; }catch(e){}
    GR.abrir = ligarG;
    uiGrande();
  }

  function cartao(modo){
    var pl = window.CFPrev ? CFPrev.place() : { lat: -23.433, lon: -45.083 };
    var x = maisPerto(modo, pl.lat, pl.lon), M = MODOS[modo];
    var v = "--", sub = "";
    if(x){
      v = fmt(modo, x.v);
      sub = modo === "corr" ? "para " + rosa(x.d) : "de " + rosa(x.d) + (modo === "ondas" && num(x.per) ? " · " + Math.round(x.per) + " s" : "");
    }
    return "<button class='mh-c" + (CS.modo === modo ? " on" : "") + "' data-mh='" + modo + "'>" +
      "<span class='mh-ar'>" + (x ? seta(angPara(modo, x), corDe(modo, x.v)) : "") + "</span>" +
      "<span class='mh-tx'><small>" + M.nome + "</small><b>" + v + "</b><em>" + sub + "</em></span></button>";
  }
  function uiCasa(){
    var el = $("mhCards"); if(!el || !CS) return;
    if(!D.dados){ el.innerHTML = "<div class='mh-vazio'>" + (D.carregando ? "Buscando vento, ondas e correnteza..." : "Sem previsão do mar. Conecte à internet.") + "</div>"; }
    else el.innerHTML = cartao("vento") + cartao("ondas") + cartao("corr");
    var h = $("mhHora"); if(h) h.textContent = rotuloTempo();
    var lg = $("mhLeg"); if(lg) lg.innerHTML = legenda(CS.modo);
    var al = alertaMar(), ae = $("mhAlerta"); if(ae){ ae.innerHTML = al ? I("alert") + "<span>" + al.txt + "</span>" : ""; ae.className = "mv-alerta" + (al ? " on n" + al.n : ""); }
  }
  function montarCasa(){
    var box = $("cfMarHome"); if(!box) return;
    box.innerHTML = "<div class='mh-cards' id='mhCards'></div><div class='mv-alerta' id='mhAlerta'></div>" +
      "<div class='mh-mapa'><div id='mhMap'></div><div class='mh-hora' id='mhHora'>Agora</div><div class='mh-leg' id='mhLeg'></div>" +
      "<button class='mh-amp' id='mhAmp'>" + I("expand") + "Ampliar</button></div>" +
      "<p class='mh-nota'>" + I("clock") + "Arraste o horário lá em cima e veja o vento, as ondas e a correnteza mudarem. As setas mostram para onde vão.</p>";
    var m0 = "vento"; try{ m0 = localStorage.getItem("cf_mar_casa") || "vento"; }catch(e){}
    CS = Camada({ visivel: function(){ return telaAtiva("screen-home") && telaAtiva("tabMapa"); }, mudou: uiCasa, setaPequena: true, densidade: 55 });
    CS.modo = MODOS[m0] ? m0 : "vento";
    box.addEventListener("click", function(e){
      var c = e.target.closest("[data-mh]");
      if(c){ var md = c.getAttribute("data-mh"); try{ localStorage.setItem("cf_mar_casa", md); }catch(e2){} haptic(8); CS.ligar(md); uiCasa(); return; }
      if(e.target.closest("#mhAmp,#mhMap")){
        go("mapa");
        setTimeout(function(){ if(GR && GR.abrir) GR.abrir(CS.modo); }, 350);
      }
    });
    uiCasa();
  }
  function iniciarCasa(){
    if(!CS || typeof L === "undefined") return;
    var el = $("mhMap"); if(!el || !el.offsetWidth) return;
    if(!CS.mapa){
      var m = L.map(el, { zoomControl: false, attributionControl: false, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, tap: false, zoomSnap: 0.05 });
      var lim = L.latLngBounds([[GRADE.la0 + 0.01, GRADE.lo0 + 0.01], [GRADE.la1 - 0.01, GRADE.lo1 - 0.01]]);
      m.setView([-23.47, -45.0], m.getBoundsZoom(lim, true));
      try{ addBase(m, cfg.camada || "mapa"); }catch(e){}
      try{ var pl = CFPrev.place(); L.marker([pl.lat, pl.lon], { interactive: false, icon: L.divIcon({ className: "", iconSize: [16, 16], iconAnchor: [8, 8], html: "<div class='mh-eu'></div>" }) }).addTo(m); }catch(e){}
      CS.prender(m);
    }else{ try{ CS.mapa.invalidateSize(); }catch(e){} }
    CS.ligar(CS.modo);
  }

  function wire(){
    carregarCosta();
    montarGrande();
    montarCasa();
    document.addEventListener("cf:hora", function(e){ var t = e.detail && e.detail.t; definirTempo(t && Math.abs(t - Date.now()) > 20 * 60000 ? t : null); });
    document.addEventListener("cf:aba", function(e){ if(e.detail === "tabMapa") setTimeout(iniciarCasa, 30); });
    setInterval(function(){
      [GR, CS].forEach(function(c){ if(c && c.modo && c.parado && c.G && c.G.campo && c.visivel()){ c.ajustar(); c.rodar(); } });
    }, 700);
  }
  return { wire: wire, tempo: tempo, definirTempo: definirTempo, _D: D, carregar: carregar, valor: function(la, lo){
      if(!D.dados) return null;
      var pt = posTempo(), out = {};
      ["vento", "ondas", "corr", "agua", "chuva"].forEach(function(m){ var x = maisPertoLim(m, la, lo); if(x) out[m] = x; });
      return out;
    }, fmt: fmt, rosa: rosa, alertaMar: alertaMar, marEm: marEm, amostra: amostra, posTempoEm: posTempoEm, rotulo: rotuloTempo,
    ouvir: function(f){ D.ouvintes.push(f); }, addAlerta: function(f){ EXTRAS.push(f); }, costaPronta: function(){ return !!COSTA_UBA_OK(); },
    costaAlfa: function(){
      if(!COSTA_UBA_OK()) return null; if(COSTA.alfa) return COSTA.alfa;
      var C = COSTA_UBA, cv = document.createElement("canvas"); cv.width = C.w; cv.height = C.h;
      var cx = cv.getContext("2d"), im = cx.createImageData(C.w, C.h);
      for(var k = 0; k < COSTA.d.length; k++){ im.data[k * 4 + 3] = COSTA.d[k]; }
      cx.putImageData(im, 0, 0); COSTA.alfa = cv; return cv;
    },
    fecharGrande: function(){ if(GR && GR.modo){ try{ localStorage.setItem("cf_mar_modo", ""); }catch(e){} GR.desligar(); try{ uiGrande(); }catch(e){} } }, costa: function(){ return typeof COSTA_UBA !== "undefined" ? COSTA_UBA : null; }, PERIGO: PERIGO, ATENCAO: ATENCAO, TXT_ALERTA: TXT_ALERTA, get GR(){ return GR; }, get CS(){ return CS; } };
})();
CF.marVivo = MarVivo;
function wireMarVivo(){ try{ MarVivo.wire(); }catch(e){} }
