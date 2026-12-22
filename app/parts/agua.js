var PRAIAS_AGUA = [
  { id: "fazenda", n: "Picinguaba e Fazenda", reg: "Norte", rio: "Rio da Fazenda", la: -23.361, lo: -44.851, sla: -23.325, slo: -44.875 },
  { id: "ubatumirim", n: "Ubatumirim", reg: "Norte", rio: "Rio Ubatumirim", la: -23.336, lo: -44.893, sla: -23.300, slo: -44.930 },
  { id: "puruba", n: "Puruba", reg: "Norte", rio: "Rio Puruba", la: -23.357, lo: -44.929, sla: -23.320, slo: -44.965 },
  { id: "prumirim", n: "Prumirim e Félix", reg: "Norte", rio: "riachos da serra", la: -23.385, lo: -44.964, sla: -23.360, slo: -44.995 },
  { id: "itamambuca", n: "Itamambuca", reg: "Norte", rio: "Rio Itamambuca", la: -23.403, lo: -45.003, sla: -23.360, slo: -45.040 },
  { id: "pereque", n: "Perequê-Açu e Vermelha do Norte", reg: "Centro", rio: "Rio Indaiá", la: -23.418, lo: -45.054, sla: -23.380, slo: -45.090 },
  { id: "iperoig", n: "Iperoig e Cruzeiro (centro)", reg: "Centro", rio: "Rio Grande e Rio Lagoa", la: -23.436, lo: -45.069, sla: -23.420, slo: -45.135 },
  { id: "itagua", n: "Itaguá", reg: "Centro", rio: "Rio Acaraú", la: -23.452, lo: -45.064, sla: -23.455, slo: -45.110 },
  { id: "enseada", n: "Enseada e Saco da Ribeira", reg: "Sul", rio: "riachos da Enseada", la: -23.494, lo: -45.108, sla: -23.470, slo: -45.150 },
  { id: "lazaro", n: "Lázaro, Domingas Dias e Sununga", reg: "Sul", rio: "riachos do Lázaro", la: -23.505, lo: -45.136, sla: -23.490, slo: -45.170 },
  { id: "lagoinha", n: "Lagoinha", reg: "Sul", rio: "Rio Lagoinha", la: -23.522, lo: -45.196, sla: -23.490, slo: -45.230 },
  { id: "maranduba", n: "Maranduba", reg: "Sul", rio: "Rio Maranduba", la: -23.540, lo: -45.226, sla: -23.510, slo: -45.260 },
  { id: "tabatinga", n: "Tabatinga", reg: "Sul", rio: "Rio Tabatinga", la: -23.575, lo: -45.284, sla: -23.550, slo: -45.310 }
];

var Agua = (function(){
  var CH = "cf_agua_chuva1", REL = "cf_agua_rel", SATK = "cf_agua_sat1";
  var A = { dados: null, carregando: null, on: false, aba: "praias", per: "48", sat: null, satBusca: null, satData: "", camada: null, satLay: null, origem: {} };
  var NIV = [{ t: "Limpa", c: "#3fd28a", k: "limpa" }, { t: "Meio turva", c: "#f2c45a", k: "turva" }, { t: "Suja", c: "#b9773c", k: "suja" }];
  function V(){ return CF.marVivo; }
  function num(x){ return typeof x === "number" && isFinite(x); }
  function p2(n){ return String(n).padStart(2, "0"); }
  function chaveHora(d){ return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + "T" + p2(d.getHours()) + ":00"; }
  function t0(){ return V() ? V().tempo() : Date.now(); }

  function baixar(){
    var la = [], lo = [];
    PRAIAS_AGUA.forEach(function(p){ la.push(p.sla.toFixed(3)); lo.push(p.slo.toFixed(3)); });
    PRAIAS_AGUA.forEach(function(p){ la.push(p.la.toFixed(3)); lo.push(p.lo.toFixed(3)); });
    var u = "https://api.open-meteo.com/v1/forecast?latitude=" + la.join(",") + "&longitude=" + lo.join(",") + "&hourly=precipitation,weather_code,cape&past_days=7&forecast_days=5&timezone=America%2FSao_Paulo";
    var ac = typeof AbortController !== "undefined" ? new AbortController() : null, tm = setTimeout(function(){ if(ac) ac.abort(); }, 30000);
    return fetch(u, ac ? { signal: ac.signal } : {}).then(function(r){ clearTimeout(tm); if(!r.ok) throw new Error("http " + r.status); return r.json(); });
  }
  function montar(js){
    var arr = Array.isArray(js) ? js : [js], n = PRAIAS_AGUA.length, tempos = (arr[0] && arr[0].hourly && arr[0].hourly.time) || [];
    var r1 = function(x){ return num(x) ? Math.round(x * 10) / 10 : 0; };
    var out = { tempos: tempos, serra: [], praia: [], wc: [], cape: [] };
    for(var i = 0; i < n; i++){
      var s = (arr[i] && arr[i].hourly) || {}, p = (arr[n + i] && arr[n + i].hourly) || {};
      out.serra.push((s.precipitation || []).map(r1)); out.praia.push((p.precipitation || []).map(r1));
      var wc = [], cp = [];
      tempos.forEach(function(t, k){ wc.push(Math.max((s.weather_code || [])[k] || 0, (p.weather_code || [])[k] || 0)); cp.push(Math.round(Math.max((s.cape || [])[k] || 0, (p.cape || [])[k] || 0))); });
      out.wc.push(wc); out.cape.push(cp);
    }
    return out;
  }
  function carregar(forcar){
    var c = null; try{ c = JSON.parse(localStorage.getItem(CH) || "null"); }catch(e){}
    if(c && c.dados && !A.dados){ A.dados = c.dados; A.ts = c.ts; }
    if(!forcar && c && Date.now() - c.ts < 60 * 60000) return Promise.resolve(A.dados);
    if(A.carregando) return A.carregando;
    A.carregando = baixar().then(function(js){
      A.dados = montar(js); A.ts = Date.now(); A.carregando = null;
      try{ localStorage.setItem(CH, JSON.stringify({ ts: A.ts, dados: A.dados })); }catch(e){}
      atualizar(); return A.dados;
    }, function(e){ A.carregando = null; if(A.dados) return A.dados; throw e; });
    return A.carregando;
  }

  function idxHora(t){
    if(!A.dados) return -1;
    var k = A.dados.tempos.indexOf(chaveHora(new Date(t)));
    if(k >= 0) return k;
    var tt = A.dados.tempos; if(!tt.length) return -1;
    return chaveHora(new Date(t)) < tt[0] ? 0 : tt.length - 1;
  }
  function soma(arr, a, b){ var s = 0; for(var k = Math.max(0, a); k <= Math.min(arr.length - 1, b); k++) s += arr[k] || 0; return s; }
  function cargaChuva(i, k){
    var s = A.dados.serra[i], p = A.dados.praia[i], c = 0;
    for(var h = Math.max(0, k - 168); h <= k; h++){ var w = Math.exp(-(k - h) / 36); c += ((s[h] || 0) + 0.4 * (p[h] || 0)) * w; }
    return c;
  }
  function vazante(t){
    try{
      var m = CFPrev.mares() || [], ult = null;
      for(var k = 0; k < m.length; k++){ if(m[k].t <= t) ult = m[k]; else break; }
      return ult ? ult.tipo === "alta" : null;
    }catch(e){ return null; }
  }
  function relatos(){ try{ var r = JSON.parse(localStorage.getItem(REL) || "[]"); return Array.isArray(r) ? r : []; }catch(e){ return []; } }
  function salvarRelatos(r){ try{ localStorage.setItem(REL, JSON.stringify(r.filter(function(x){ return Date.now() - x.t < 60 * 86400000; }).slice(-300))); }catch(e){} }
  function vies(id){
    var r = relatos().filter(function(x){ return x.p === id && x.n !== "viva" && num(x.risco) && Date.now() - x.t < 45 * 86400000; });
    if(!r.length) return 0;
    var m = 0; r.forEach(function(x){ m += [15, 50, 85][x.n] - x.risco; });
    m = m / r.length * Math.min(1, r.length / 3);
    return Math.max(-25, Math.min(25, m));
  }
  function avaliar(i, t){
    var P = PRAIAS_AGUA[i], k = idxHora(t); if(k < 0) return null;
    var C = cargaChuva(i, k), R = 100 * (1 - Math.exp(-C / 30));
    var pt = V() && V().posTempoEm ? V().posTempoEm(t) : null;
    var on = V() ? V().amostra("ondas", P.la, P.lo, pt) : null, Hs = on && num(on.v) ? on.v : null;
    var O = Hs === null ? 0 : Math.max(0, Math.min(1, (Hs - 0.7) / 1.3)) * 70;
    var vz = vazante(t), mare = vz ? 8 * R / 100 : vz === false ? -4 * R / 100 : 0;
    var vs = vies(P.id);
    var risco = Math.max(R, O) + 0.35 * Math.min(R, O) + mare + vs;
    risco = Math.max(0, Math.min(100, Math.round(risco)));
    var nv = risco < 35 ? 0 : risco < 65 ? 1 : 2;
    var c24 = soma(A.dados.serra[i], k - 23, k), c48 = soma(A.dados.serra[i], k - 47, k), c72 = soma(A.dados.serra[i], k - 71, k);
    var mot = [];
    if(R >= 25) mot.push(Math.round(c48 >= 1 ? c48 : c72) + " mm na serra em " + (c48 >= 1 ? "48 h" : "3 dias"));
    if(O >= 20) mot.push("ondas de " + fmtNum(Hs, 1) + " m revirando o fundo");
    if(vz && R >= 25) mot.push("maré vazante levando a água do rio");
    if(vs >= 8) mot.push("seus avisos indicam água mais suja aqui");
    if(vs <= -8) mot.push("seus avisos indicam água mais limpa aqui");
    if(!mot.length) mot.push(c72 < 2 ? "sem chuva forte nos últimos dias" : "pouca chuva na serra e mar calmo");
    var limpaEm = C > 12 ? Math.round(36 * Math.log(C / 12)) : 0;
    var vis = risco < 25 && (Hs === null || Hs < 0.8) ? "boa" : risco < 45 && (Hs === null || Hs < 1.2) ? "média" : "ruim";
    return { i: i, risco: risco, nv: nv, R: R, O: O, Hs: Hs, C: C, c24: c24, c48: c48, c72: c72, mot: mot, limpaEm: limpaEm, vis: vis, vz: vz };
  }
  function avaliarTodas(t){ var o = []; for(var i = 0; i < PRAIAS_AGUA.length; i++){ var x = avaliar(i, t); if(x) o.push(x); } return o; }
  function dicaPeixe(nv){
    return nv === 2 ? "Água suja: robalo e pescada costumam comer perto da barra. Use isca natural de cheiro (camarão, sardinha). Evite artificiais."
      : nv === 1 ? "Água meio turva: boa para robalo e pesca de fundo com camarão. Artificial só com cor forte e barulho."
      : "Água limpa: bom para iscas artificiais, pesca de costão e peixes mais ariscos. Use linha mais fina.";
  }
  function notaPraia(x){
    var vento = null; try{ var P = PRAIAS_AGUA[x.i], v = V().amostra("vento", P.la, P.lo); vento = v && num(v.v) ? v.v : null; }catch(e){}
    var s = 100 - x.risco * 0.6 - (x.Hs !== null && x.Hs > 1.2 ? 25 : x.Hs !== null && x.Hs > 0.9 ? 10 : 0) - (vento !== null && vento > 25 ? 15 : vento !== null && vento > 18 ? 6 : 0);
    return Math.round(s);
  }
  function melhores(lista){ return lista.slice().sort(function(a, b){ return notaPraia(b) - notaPraia(a); }).slice(0, 3); }

  function raio(t){
    if(!A.dados) return null;
    var k = idxHora(t), regs = {};
    for(var i = 0; i < PRAIAS_AGUA.length; i++) for(var h = k; h <= Math.min(k + 5, A.dados.tempos.length - 1); h++){
      var wc = A.dados.wc[i][h], cp = A.dados.cape[i][h], ch = (A.dados.serra[i][h] || 0) + (A.dados.praia[i][h] || 0);
      if(wc >= 95 || (cp >= 1500 && ch >= 1)){ regs[PRAIAS_AGUA[i].reg] = Math.max(regs[PRAIAS_AGUA[i].reg] || 0, wc >= 95 ? 2 : 1); }
    }
    var ks = Object.keys(regs); if(!ks.length) return null;
    var n = Math.max.apply(null, ks.map(function(r){ return regs[r]; }));
    return { n: n, txt: (n === 2 ? "Risco de raio e trovoada" : "Pode ter trovoada") + " nas próximas horas (" + ks.join(", ").toLowerCase() + "). Saia do mar e do costão se ouvir trovão" };
  }
  function aguaFria(t){
    try{
      var pl = CFPrev.place(), a = V().amostra("agua", pl.lat, pl.lon, V().posTempoEm(t)), b = V().amostra("agua", pl.lat, pl.lon, V().posTempoEm(t - 86400000)), c = V().amostra("agua", pl.lat, pl.lon, V().posTempoEm(t + 86400000));
      if(!a || !num(a.v)) return null;
      if(b && num(b.v) && t - 86400000 >= Date.now() - 3600000 && b.v - a.v >= 1.5) return "A água esfriou " + fmtNum(b.v - a.v, 1) + " °C em 24 h (agora " + fmtNum(a.v, 0) + " °C). Peixe pode ficar parado e mais fundo.";
      if(c && num(c.v) && a.v - c.v >= 1.5) return "A água deve esfriar " + fmtNum(a.v - c.v, 1) + " °C nas próximas 24 h. Peixe pode ficar parado e mais fundo.";
      return null;
    }catch(e){ return null; }
  }
  function previsao(){
    if(!A.dados) return [];
    var out = [], hoje = new Date(); hoje.setHours(12, 0, 0, 0);
    var atual = avaliarTodas(Date.now());
    var dias = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    for(var d = 1; d <= 3; d++){
      var t = hoje.getTime() + d * 86400000, l = avaliarTodas(t), sujas = {};
      l.forEach(function(x, j){ if(x.nv === 2 && (!atual[j] || atual[j].nv < 2)) sujas[PRAIAS_AGUA[x.i].reg] = 1; });
      var rs = Object.keys(sujas);
      if(rs.length){
        var kd = idxHora(t), ch = 0; for(var i = 0; i < PRAIAS_AGUA.length; i++) ch = Math.max(ch, soma(A.dados.serra[i], kd - 36, kd));
        out.push((d === 1 ? "Amanhã" : dias[new Date(t).getDay()].replace(/^./, function(c){ return c.toUpperCase(); })) + ": água deve ficar suja na região " + rs.join(" e ").toLowerCase() + " (até " + Math.round(ch) + " mm de chuva prevista na serra)");
      }
    }
    return out;
  }

  /* mapa */
  function M(){ return CF.mapaMais && CF.mapaMais._M ? CF.mapaMais._M() : null; }
  function origem(P){
    if(A.origem[P.id]) return A.origem[P.id];
    var mv = V(); if(!mv || !mv.costaPronta()) return null;
    var best = null, bd = 1e9;
    for(var r = 0; r <= 25; r++) for(var a = 0; a < 16; a++){
      var la = P.la + Math.sin(a * Math.PI / 8) * r * 0.0006, lo = P.lo + Math.cos(a * Math.PI / 8) * r * 0.00065, m = mv.marEm(la, lo);
      if(m !== null && m > 0.6){ var d = (la - P.la) * (la - P.la) + (lo - P.lo) * (lo - P.lo); if(d < bd){ bd = d; best = [la, lo]; } }
      if(r === 0) break;
    }
    if(!best) return null;
    var nx = 0, ny = 0;
    for(var b = 0; b < 16; b++){ var ang = b * Math.PI / 8, m2 = mv.marEm(best[0] + Math.sin(ang) * 0.008, best[1] + Math.cos(ang) * 0.0087); if(m2 !== null){ nx += Math.cos(ang) * m2; ny += Math.sin(ang) * m2; } }
    var l = Math.sqrt(nx * nx + ny * ny) || 1;
    A.origem[P.id] = { la: best[0], lo: best[1], ex: nx / l, ny: ny / l };
    return A.origem[P.id];
  }
  function desenharManchas(lista){
    var m = M() && M().map, mv = V(); if(!m) return;
    if(A.manchas){ m.removeLayer(A.manchas); A.manchas = null; }
    var alfa = mv.costaAlfa(), C = mv.costa(); if(!alfa || !C) return;
    var W = 740, H = 500, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var cx = cv.getContext("2d"), sx = W / (C.lo1 - C.lo0), sy = H / (C.la1 - C.la0);
    var kmX = sx / (111.32 * Math.cos(23.45 * Math.PI / 180)), kmY = sy / 110.6;
    lista.forEach(function(x){
      var P = PRAIAS_AGUA[x.i], o = origem(P); if(!o) return;
      var forca = Math.max(x.R, x.O * 0.6) / 100; if(forca < 0.12) return;
      var dx = o.ex, dy = o.ny;
      try{
        var cr = mv.amostra("corr", o.la, o.lo), vt = mv.amostra("vento", o.la, o.lo);
        if(cr && num(cr.v)){ var a = cr.d * Math.PI / 180, k = Math.min(1, cr.v / 1.2); dx += Math.sin(a) * k; dy += Math.cos(a) * k; }
        if(vt && num(vt.v)){ var b = (vt.d + 180) * Math.PI / 180, kv = Math.min(0.6, vt.v / 40); dx += Math.sin(b) * kv; dy += Math.cos(b) * kv; }
      }catch(e){}
      if(x.vz){ dx += o.ex * 0.4; dy += o.ny * 0.4; }
      var l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l;
      var compKm = 0.8 + 6 * (1 - Math.exp(-x.C / 25)) + (x.O > 20 ? 1 : 0), largKm = compKm * 0.7 + 0.4;
      var px = (o.lo - C.lo0) * sx, py = (C.la1 - o.la) * sy;
      var cxp = px + dx * compKm * 0.45 * kmX, cyp = py - dy * compKm * 0.45 * kmY;
      cx.save(); cx.translate(cxp, cyp); cx.rotate(Math.atan2(-dy * kmY, dx * kmX));
      var rx = compKm * 0.6 * kmX, ry = largKm * 0.5 * kmY;
      cx.scale(1, ry / rx);
      var g = cx.createRadialGradient(-rx * 0.35, 0, 0, 0, 0, rx);
      var al = Math.min(0.85, 0.45 + 0.6 * forca);
      g.addColorStop(0, "rgba(140,88,40," + al + ")"); g.addColorStop(0.6, "rgba(160,112,55," + (al * 0.7) + ")"); g.addColorStop(1, "rgba(170,140,80,0)");
      cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, rx, 0, Math.PI * 2); cx.fill(); cx.restore();
    });
    cx.globalCompositeOperation = "destination-in"; cx.drawImage(alfa, 0, 0, W, H);
    A.manchas = L.imageOverlay(cv.toDataURL(), [[C.la0, C.lo0], [C.la1, C.lo1]], { opacity: 0.95, interactive: false }).addTo(m);
  }
  function desenharPraias(lista){
    var m = M() && M().map; if(!m) return;
    if(A.camada){ m.removeLayer(A.camada); A.camada = null; }
    A.camada = L.layerGroup().addTo(m);
    var chuva = A.aba === "chuva";
    if(chuva){
      var k = idxHora(t0());
      PRAIAS_AGUA.forEach(function(P, i){
        var mm = chuvaPeriodo(i, k);
        L.marker([P.sla, P.slo], { interactive: false, icon: L.divIcon({ className: "", iconSize: [58, 24], iconAnchor: [29, 12], html: "<div class='at-mm' style='--a:" + Math.min(1, mm / 60).toFixed(2) + "'>" + Math.round(mm) + " mm</div>" }) }).addTo(A.camada);
      });
      return;
    }
    lista.forEach(function(x){
      var P = PRAIAS_AGUA[x.i], N = NIV[x.nv];
      var mk = L.marker([P.la, P.lo], { icon: L.divIcon({ className: "", iconSize: [26, 26], iconAnchor: [13, 13], html: "<div class='at-pt " + N.k + "'>" + I("drop") + "</div>" }), zIndexOffset: 300 }).addTo(A.camada);
      mk.bindPopup(popPraia(x), { maxWidth: 270, minWidth: 230, className: "qa-pop", autoPanPaddingTopLeft: L.point(10, (($("atBar") && $("atBar").offsetHeight) || 0) + 20), autoPanPaddingBottomRight: L.point(10, 60) });
      mk.on("popupopen", function(e){ ligarPop(e.popup, x); });
    });
    relatos().filter(function(r){ return r.n === "viva" && Date.now() - r.t < 3 * 86400000; }).forEach(function(r){
      var P = PRAIAS_AGUA.filter(function(p){ return p.id === r.p; })[0]; if(!P) return;
      L.marker([P.la - 0.004, P.lo + 0.006], { interactive: false, icon: L.divIcon({ className: "", iconSize: [92, 20], iconAnchor: [46, 10], html: "<div class='at-viva'>" + I("alert", "i-xs") + "água-viva</div>" }) }).addTo(A.camada);
    });
  }
  function popPraia(x){
    var P = PRAIAS_AGUA[x.i], N = NIV[x.nv];
    var h = "<div class='mm-pop at-pop'><small>Água nesta praia · estimativa</small><b>" + esc(P.n) + "</b>" +
      "<div class='at-nv'><i style='background:" + N.c + "'></i><span>" + N.t + "</span><em>" + x.risco + "/100</em></div>" +
      "<p class='mm-dica'>" + esc(x.mot.join(" · ")) + "</p>";
    if(x.limpaEm >= 12 && x.nv) h += "<p class='mm-dica'>" + I("clock", "i-xs") + " Se não chover mais, deve limpar em " + (x.limpaEm >= 36 ? "cerca de " + Math.round(x.limpaEm / 24) + " dias" : "cerca de " + x.limpaEm + " h") + ".</p>";
    h += "<p class='mm-dica'>Visibilidade para mergulho: <b style='display:inline;font-size:12px'>" + x.vis + "</b></p>";
    h += "<p class='mm-dica'>" + esc(dicaPeixe(x.nv)) + "</p>";
    h += "<p class='mm-ap'>Rio: " + esc(P.rio) + " (posição aproximada)</p>";
    h += "<div class='at-rel'><span>Como está a água aí?</span><div><button data-at='0'>Limpa</button><button data-at='1'>Turva</button><button data-at='2'>Suja</button><button data-at='viva'>Água-viva</button></div></div></div>";
    return h;
  }
  function ligarPop(pop, x){
    var el = pop.getElement(); if(!el || el._at) return; el._at = 1;
    el.addEventListener("click", function(e){
      var b = e.target.closest("[data-at]"); if(!b) return;
      var v = b.getAttribute("data-at"), r = relatos();
      r.push({ p: PRAIAS_AGUA[x.i].id, t: Date.now(), n: v === "viva" ? "viva" : +v, risco: avaliar(x.i, Date.now()) ? avaliar(x.i, Date.now()).risco - vies(PRAIAS_AGUA[x.i].id) : null });
      salvarRelatos(r); haptic(12);
      toast(v === "viva" ? "Aviso de água-viva salvo por 3 dias no mapa." : "Obrigado! O app vai ajustar a estimativa desta praia com os seus avisos.");
      try{ M().map.closePopup(); }catch(er){}
      atualizar();
    });
  }
  function chuvaPeriodo(i, k){
    var s = A.dados.serra[i];
    if(A.per === "24") return soma(s, k - 23, k);
    if(A.per === "72") return soma(s, k - 71, k);
    if(A.per === "168") return soma(s, k - 167, k);
    if(A.per === "prox") return soma(s, k + 1, k + 72);
    return soma(s, k - 47, k);
  }

  /* satelite */
  var SAT_URL = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/{L}_Nadir_BRDF_Adjusted_Reflectance/default/{d}/GoogleMapsCompatible_Level12/{z}/{y}/{x}.png";
  function dataIso(d){ return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
  function analisar(url){
    return new Promise(function(ok){
      var im = new Image(); im.crossOrigin = "anonymous";
      var fim = setTimeout(function(){ ok(null); }, 15000);
      im.onload = function(){
        clearTimeout(fim);
        try{
          var cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; var cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, 64, 64);
          var d = cx.getImageData(0, 0, 64, 64).data, vis = 0, nuv = 0;
          for(var k = 0; k < d.length; k += 4){ if(d[k + 3] > 10){ vis++; if(Math.min(d[k], d[k + 1], d[k + 2]) > 165) nuv++; } }
          ok({ cob: vis / 4096, nuv: vis ? nuv / vis : 1 });
        }catch(e){ ok(null); }
      };
      im.onerror = function(){ clearTimeout(fim); ok(null); };
      im.src = url;
    });
  }
  function buscarSat(){
    if(A.satBusca) return A.satBusca;
    var c = null; try{ c = JSON.parse(localStorage.getItem(SATK) || "null"); }catch(e){}
    if(c && Date.now() - c.ts < 6 * 3600000 && c.lista){ A.sat = c.lista; return Promise.resolve(A.sat); }
    var cand = [], hoje = new Date();
    for(var k = 1; k <= 40; k++){ var d = new Date(hoje.getTime() - k * 86400000); ["HLS_L30", "HLS_S30"].forEach(function(L0){ cand.push({ d: dataIso(d), L: L0 }); }); }
    var achou = [], i = 0;
    A.satBusca = new Promise(function(ok){
      function prox(){
        if(achou.length >= 5 || i >= cand.length){ ok(achou); return; }
        var lote = cand.slice(i, i + 6); i += 6;
        Promise.all(lote.map(function(x){ return analisar(SAT_URL.replace("{L}", x.L).replace("{d}", x.d).replace("{z}", 10).replace("{y}", 580).replace("{x}", 383)).then(function(r){ x.r = r; return x; }); })).then(function(rs){
          rs.forEach(function(x){ if(x.r && x.r.cob > 0.8 && x.r.nuv < 0.4 && achou.length < 5 && !achou.some(function(a){ return a.d === x.d; })) achou.push({ d: x.d, L: x.L, nuv: Math.round(x.r.nuv * 100) }); });
          renderSat(); prox();
        });
      }
      prox();
    }).then(function(l){
      A.sat = l; A.satBusca = null;
      try{ localStorage.setItem(SATK, JSON.stringify({ ts: Date.now(), lista: l })); }catch(e){}
      return l;
    });
    A.satParcial = achou;
    return A.satBusca;
  }
  function mostrarSat(x){
    var m = M() && M().map; if(!m) return;
    if(A.satLay){ m.removeLayer(A.satLay); A.satLay = null; }
    A.satData = x ? x.d : "";
    if(!x) return;
    A.satLay = L.tileLayer(SAT_URL.replace("{L}", x.L).replace("{d}", x.d), { maxNativeZoom: 12, maxZoom: 19, opacity: 1, attribution: "NASA GIBS · HLS (Landsat e Sentinel-2)", zIndex: 5 }).addTo(m);
  }
  function fmtDia(iso){ var p = iso.split("-"); return p[2] + "/" + p[1]; }

  /* painel */
  function montarMapa(){
    var cm = $("cfMap"), wrap = cm ? cm.parentNode : null; if(!wrap || $("atAbrir")) return;
    var b = document.createElement("button"); b.id = "atAbrir"; b.className = "mv-abrir at-abrir"; b.innerHTML = I("drop") + "<span>Água turva</span>";
    wrap.appendChild(b);
    var bar = document.createElement("div"); bar.id = "atBar"; bar.className = "mv-bar at-bar";
    bar.innerHTML = "<div class='mv-tabs'><button data-ata='praias'>" + I("drop") + "Praias</button><button data-ata='chuva'>" + I("rain") + "Chuva</button><button data-ata='sat'>" + I("sat") + "Satélite</button><button class='mv-x' data-atx='1' aria-label='Fechar'>" + I("close") + "</button></div>" +
      "<div class='at-corpo' id='atCorpo'></div>" +
      "<div class='mv-lin at-hora' id='atHoraLin'><span class='mv-h' id='atHoraTxt'>Agora</span><input type='range' id='atHora' min='0' max='96' step='3' value='0'></div>";
    wrap.appendChild(bar);
    ["touchstart", "mousedown", "pointerdown", "dblclick", "wheel"].forEach(function(ev){ bar.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
    b.addEventListener("click", function(){ abrir(); });
    var mvb = $("mvAbrir"); if(mvb) mvb.addEventListener("click", function(){ if(A.on) fechar(); });
    bar.addEventListener("click", function(e){
      var x = e.target.closest("[data-ata],[data-atx],[data-atp],[data-ats],[data-atir]"); if(!x) return;
      if(x.hasAttribute("data-atx")){ fechar(); return; }
      if(x.hasAttribute("data-ata")){ A.aba = x.getAttribute("data-ata"); haptic(6); if(A.aba !== "sat") mostrarSat(null); atualizar(); if(A.aba === "sat") buscarSat().then(function(l){ if(l.length && !A.satData && A.aba === "sat") mostrarSat(l[0]); renderSat(); }); return; }
      if(x.hasAttribute("data-atp")){ A.per = x.getAttribute("data-atp"); atualizar(); return; }
      if(x.hasAttribute("data-ats")){ var d = x.getAttribute("data-ats"), it = (A.sat || A.satParcial || []).filter(function(s){ return s.d === d; })[0]; mostrarSat(it); renderSat(); return; }
      if(x.hasAttribute("data-atir")){ var P = PRAIAS_AGUA[+x.getAttribute("data-atir")]; try{ M().map.setView([P.la, P.lo], 13); }catch(er){} return; }
    });
    $("atHora").addEventListener("input", function(){ var v = +this.value; V().definirTempo(v === 0 ? null : Date.now() + v * 3600000); });
  }
  function abrir(){
    var mv = V(); if(mv) mv.fecharGrande();
    A.on = true; $("atBar").classList.add("on"); $("atAbrir").style.display = "none"; var mb = $("mvAbrir"); if(mb) mb.style.visibility = "hidden";
    $("atCorpo").innerHTML = "<p class='at-car'>Calculando a água das praias…</p>";
    Promise.all([carregar(false), mv ? mv.carregar(false).catch(function(){}) : null]).then(function(){ atualizar(); }, function(){ $("atCorpo").innerHTML = "<p class='at-car'>Sem internet para buscar a chuva. Tente de novo mais tarde.</p>"; });
    atualizar();
  }
  function fechar(){
    A.on = false; var m = M() && M().map;
    $("atBar").classList.remove("on"); $("atAbrir").style.display = ""; var mb = $("mvAbrir"); if(mb) mb.style.visibility = "";
    if(m){ if(A.camada) m.removeLayer(A.camada); if(A.manchas) m.removeLayer(A.manchas); }
    A.camada = null; A.manchas = null; mostrarSat(null);
  }
  function renderSat(){
    if(!A.on || A.aba !== "sat") return;
    var l = A.sat || A.satParcial || [], h = "";
    h += "<p class='at-txt'>Foto real do satélite (Landsat e Sentinel-2, 30 m). Água <b>marrom ou verde-clara</b> perto da costa é água turva; azul-escuro é água limpa. Sai uma foto a cada 2 a 5 dias e nuvens podem cobrir.</p>";
    if(!l.length) h += "<p class='at-car'>" + (A.satBusca ? "Procurando fotos recentes sem nuvem…" : "Nenhuma foto sem nuvem nos últimos 40 dias.") + "</p>";
    else h += "<div class='at-chips'>" + l.map(function(x){ return "<button data-ats='" + x.d + "' class='" + (x.d === A.satData ? "on" : "") + "'>" + fmtDia(x.d) + "<small>" + (x.L === "HLS_L30" ? "Landsat" : "Sentinel") + (x.nuv > 10 ? " · " + x.nuv + "% nuvem" : "") + "</small></button>"; }).join("") + "</div>";
    $("atCorpo").innerHTML = h;
  }
  function atualizar(){
    if(A.on){
      $("atHoraTxt").textContent = V() ? V().rotulo() : "Agora";
      [].forEach.call(document.querySelectorAll("#atBar [data-ata]"), function(b){ b.classList.toggle("on", b.getAttribute("data-ata") === A.aba); });
      $("atHoraLin").style.display = A.aba === "sat" ? "none" : "";
      if(A.aba === "sat"){ var m = M() && M().map; if(m){ if(A.camada){ m.removeLayer(A.camada); A.camada = null; } if(A.manchas){ m.removeLayer(A.manchas); A.manchas = null; } } renderSat(); }
      else if(A.dados){
        var t = t0(), lista = avaliarTodas(t);
        desenharManchas(lista); desenharPraias(lista);
        $("atCorpo").innerHTML = A.aba === "chuva" ? htmlChuva() : htmlPraias(lista, t);
      }
    }
    casa();
  }
  function htmlPraias(lista, t){
    var h = "", al = [], rz = raio(t), fr = aguaFria(t), pv = previsao();
    if(rz) al.push("<div class='mv-alerta on n" + rz.n + "'>" + I("bolt") + "<span>" + rz.txt + "</span></div>");
    if(fr) al.push("<div class='mv-alerta on n1'>" + I("thermo") + "<span>" + fr + "</span></div>");
    h += al.join("");
    var mb = melhores(lista);
    if(mb.length) h += "<div class='at-melhor'>" + I("star", "i-xs") + "<span>Melhores agora: <b>" + mb.map(function(x){ return esc(PRAIAS_AGUA[x.i].n.split(" e ")[0].split(",")[0]); }).join(", ") + "</b></span></div>";
    pv.forEach(function(p){ h += "<div class='at-prev'>" + I("calendar", "i-xs") + "<span>" + esc(p) + "</span></div>"; });
    h += "<div class='at-lista'>";
    lista.forEach(function(x){
      var P = PRAIAS_AGUA[x.i], N = NIV[x.nv];
      h += "<button class='at-it' data-atir='" + x.i + "'><i style='background:" + N.c + "'></i><span><b>" + esc(P.n.split(" e ")[0].split(" (")[0]) + "</b><small>" + Math.round(x.c48) + " mm/48 h" + (x.Hs !== null ? " · " + fmtNum(x.Hs, 1) + " m" : "") + "</small></span><em style='color:" + N.c + "'>" + N.t + "</em></button>";
    });
    h += "</div><p class='at-nota'>Estimativa feita com a chuva na serra, as ondas e a maré. Toque numa praia no mapa para avisar como está a água: o app aprende com você.</p>";
    return h;
  }
  function htmlChuva(){
    var k = idxHora(t0()), h = "<div class='at-chips per'>" + [["24", "24 h"], ["48", "48 h"], ["72", "3 dias"], ["168", "7 dias"], ["prox", "Próx. 3 dias"]].map(function(p){ return "<button data-atp='" + p[0] + "' class='" + (A.per === p[0] ? "on" : "") + "'>" + p[1] + "</button>"; }).join("") + "</div>";
    var vals = PRAIAS_AGUA.map(function(P, i){ return chuvaPeriodo(i, k); }), mx = Math.max(10, Math.max.apply(null, vals));
    var regs = {}; PRAIAS_AGUA.forEach(function(P, i){ regs[P.reg] = (regs[P.reg] || 0) + vals[i]; });
    var cont = {}; PRAIAS_AGUA.forEach(function(P){ cont[P.reg] = (cont[P.reg] || 0) + 1; });
    h += "<div class='at-regs'>" + Object.keys(regs).map(function(r){ return "<span><b>" + Math.round(regs[r] / cont[r]) + " mm</b>" + r + "</span>"; }).join("") + "</div>";
    h += "<div class='at-barras'>" + PRAIAS_AGUA.map(function(P, i){ return "<div><span>" + esc(P.n.split(" e ")[0].split(",")[0]) + "</span><i><b style='width:" + Math.round(vals[i] / mx * 100) + "%'></b></i><em>" + Math.round(vals[i]) + "</em></div>"; }).join("") + "</div>";
    h += "<p class='at-nota'>Chuva na serra acima de cada praia, em milímetros (" + (A.per === "prox" ? "prevista" : "já caiu") + "). Calculada por modelo do tempo, não é pluviômetro.</p>";
    return h;
  }
  function casa(){
    var box = $("cfMarHome"); if(!box || !A.dados) return;
    var el = $("atCasa");
    if(!el){ el = document.createElement("button"); el.id = "atCasa"; el.className = "at-casa"; var ref = $("mhAlerta"); if(ref) ref.parentNode.insertBefore(el, ref.nextSibling); else box.insertBefore(el, box.firstChild);
      el.addEventListener("click", function(){ go("mapa"); setTimeout(abrir, 350); }); }
    var l = avaliarTodas(t0()), su = l.filter(function(x){ return x.nv === 2; }).length, tu = l.filter(function(x){ return x.nv === 1; }).length, mb = melhores(l)[0];
    el.innerHTML = I("drop") + "<span><b>Água nas praias:</b> " + (su ? su + " suja" + (su > 1 ? "s" : "") + ", " : "") + (tu ? tu + " turva" + (tu > 1 ? "s" : "") + ", " : "") + (l.length - su - tu) + " limpa" + (l.length - su - tu !== 1 ? "s" : "") + (mb ? "<small>Melhor agora: " + esc(PRAIAS_AGUA[mb.i].n.split(" e ")[0].split(",")[0]) + "</small>" : "") + "</span>" + I("right", "i-xs");
  }
  function pertoPraia(la, lo){
    var best = null, bd = 4;
    PRAIAS_AGUA.forEach(function(P, i){ var d = distM(la, lo, P.la, P.lo) / 1000; if(d < bd){ bd = d; best = i; } });
    return best;
  }
  function wire(){
    montarMapa();
    var mv = V(); if(!mv) return;
    mv.ouvir(function(){ if(A.on || $("atCasa")) atualizar(); });
    mv.addAlerta(function(){ return A.dados ? raio(t0()) : null; });
    document.addEventListener("cf:aba", function(e){ if(e.detail === "tabMapa") carregar(false).then(atualizar, function(){}); });
    setTimeout(function(){ carregar(false).then(atualizar, function(){}); }, 4000);
    var MC = M();
    if(MC){
      var t1 = MC.toque;
      MC.toque = function(ll){
        t1.apply(MC, arguments);
        try{
          if(!A.dados || !MC.toqueMk) return;
          var i = pertoPraia(ll.lat, ll.lng); if(i === null) return;
          var x = avaliar(i, t0()); if(!x) return;
          var pop = MC.toqueMk.getPopup(), c = pop.getContent(), k = c.indexOf("<button");
          if(k > 0) pop.setContent(c.slice(0, k) + "<div class='at-toq'><i style='background:" + NIV[x.nv].c + "'></i>Água " + NIV[x.nv].t.toLowerCase() + " em " + esc(PRAIAS_AGUA[i].n.split(" e ")[0]) + "<small>" + esc(x.mot[0]) + "</small></div>" + c.slice(k));
        }catch(e){}
      };
    }
  }
  return { wire: wire, avaliar: avaliar, avaliarTodas: avaliarTodas, carregar: carregar, abrir: abrir, fechar: fechar, buscarSat: buscarSat, _A: A, previsao: previsao, raio: raio };
})();
CF.agua = Agua;
function wireAgua(){ try{ Agua.wire(); }catch(e){} }
