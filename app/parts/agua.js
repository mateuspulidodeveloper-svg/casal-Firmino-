var PRAIAS_AGUA = [
  { id: "fazenda", n: "Picinguaba e Fazenda", reg: "Norte", rio: "Rio da Fazenda", la: -23.3648, lo: -44.8425, sla: -23.325, slo: -44.875 },
  { id: "ubatumirim", n: "Ubatumirim", reg: "Norte", rio: "Rio Ubatumirim", la: -23.3427, lo: -44.8847, sla: -23.300, slo: -44.930 },
  { id: "puruba", n: "Puruba", reg: "Norte", rio: "Rio Puruba", la: -23.3542, lo: -44.9332, sla: -23.320, slo: -44.965 },
  { id: "prumirim", n: "Prumirim e Félix", reg: "Norte", rio: "riachos da serra", la: -23.3789, lo: -44.9560, sla: -23.360, slo: -44.995 },
  { id: "itamambuca", n: "Itamambuca", reg: "Norte", rio: "Rio Itamambuca", la: -23.4012, lo: -45.0013, sla: -23.360, slo: -45.040 },
  { id: "pereque", n: "Perequê-Açu e Vermelha do Norte", reg: "Centro", rio: "Rio Indaiá", la: -23.4230, lo: -45.0636, sla: -23.380, slo: -45.090 },
  { id: "iperoig", n: "Iperoig e Cruzeiro (centro)", reg: "Centro", rio: "Rio Grande e Rio Lagoa", la: -23.4400, lo: -45.0691, sla: -23.420, slo: -45.135 },
  { id: "itagua", n: "Itaguá", reg: "Centro", rio: "Rio Acaraú", la: -23.4517, lo: -45.0642, sla: -23.455, slo: -45.110 },
  { id: "enseada", n: "Enseada e Saco da Ribeira", reg: "Sul", rio: "riachos da Enseada", la: -23.4938, lo: -45.0864, sla: -23.470, slo: -45.150 },
  { id: "lazaro", n: "Lázaro, Domingas Dias e Sununga", reg: "Sul", rio: "riachos do Lázaro", la: -23.5041, lo: -45.1349, sla: -23.490, slo: -45.170 },
  { id: "lagoinha", n: "Lagoinha", reg: "Sul", rio: "Rio Lagoinha", la: -23.5235, lo: -45.2104, sla: -23.490, slo: -45.230 },
  { id: "maranduba", n: "Maranduba", reg: "Sul", rio: "Rio Maranduba", la: -23.5403, lo: -45.2289, sla: -23.510, slo: -45.260 },
  { id: "tabatinga", n: "Tabatinga", reg: "Sul", rio: "Rio Tabatinga", la: -23.5751, lo: -45.2774, sla: -23.550, slo: -45.310 }
];

/* Áreas com muitos barcos parados: óleo, combustível, tinta de casco e restos deixam a água mais escura
   e a areia mais suja o tempo todo, mesmo sem chuva. Não impede a pesca, mas soma na sujeira da praia.
   b = quanto soma no risco da praia (0 a 100); r = raio da área escura em metros. Posições aproximadas. */
var BARCOS_AGUA = [
  { id: "pier_itagua", n: "Píer do Itaguá", pe: "no píer do Itaguá", p: "itagua", la: -23.4512, lo: -45.0628, r: 550, b: 20, o: "barcos de passeio e de pesca ancorados no fim da praia" },
  { id: "saco_ribeira", n: "Marinas do Saco da Ribeira", pe: "nas marinas do Saco da Ribeira", p: "enseada", la: -23.5020, lo: -45.1190, r: 800, b: 18, o: "marinas, rampa e posto de combustível de barcos" },
  { id: "barra_grande", n: "Barra do Rio Grande", pe: "na barra do Rio Grande", p: "iperoig", la: -23.4372, lo: -45.0712, r: 450, b: 12, o: "barcos de pesca parados na boca do rio" },
  { id: "barra_pereque", n: "Barra do Perequê-Açu", pe: "na barra do Perequê-Açu", p: "pereque", la: -23.4178, lo: -45.0612, r: 350, b: 8, o: "barcos de pesca na boca do rio" },
  { id: "picinguaba", n: "Vila de Picinguaba", pe: "na vila de Picinguaba", p: "fazenda", la: -23.3772, lo: -44.8382, r: 350, b: 8, o: "barcos da vila de pescadores" }
];

/* quanto cada praia suja a mais quando está lotada (0 a 10): praias de cidade e de muito turista sujam mais */
var CHEIAS = { iperoig: 8, itagua: 8, pereque: 6, enseada: 8, lazaro: 6, lagoinha: 5, maranduba: 7, tabatinga: 4, itamambuca: 3 };

var Agua = (function(){
  var CH = "cf_agua_chuva1", REL = "cf_agua_rel";
  var A = { dados: null, carregando: null, on: false, aba: "praias", per: "48", camada: null, origem: {} };
  var FK = "cf_agua_f", FAV = "cf_agua_fav";
  A.f = { nv: "t", reg: "t", minhas: false, ord: "nota", rios: true, campo: false, sens: 0, cmp: "", mais: false };
  try{ var f0 = JSON.parse(localStorage.getItem(FK) || "{}"); Object.keys(A.f).forEach(function(k){ if(f0[k] !== undefined && typeof f0[k] === typeof A.f[k]) A.f[k] = f0[k]; }); }catch(e){}
  A.f.cmp = ""; A.f.mais = false;
  function salvarF(){ try{ localStorage.setItem(FK, JSON.stringify(A.f)); }catch(e){} }
  function favs(){ try{ var v = JSON.parse(localStorage.getItem(FAV) || "[]"); return Array.isArray(v) ? v : []; }catch(e){ return []; } }
  function ehFav(id){ return favs().indexOf(id) >= 0; }
  function trocarFav(id){ var v = favs(), k = v.indexOf(id); if(k >= 0) v.splice(k, 1); else v.push(id); try{ localStorage.setItem(FAV, JSON.stringify(v)); }catch(e){} return k < 0; }
  function lim1(){ return 35 + A.f.sens; }
  function lim2(){ return 65 + A.f.sens; }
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

  var idxCache = { d: null, h: -1, k: -1, mapa: null };
  function idxHora(t){
    if(!A.dados) return -1;
    var hh = Math.floor(t / 3600000);
    if(idxCache.d === A.dados && idxCache.h === hh) return idxCache.k;
    if(idxCache.d !== A.dados){ idxCache.mapa = {}; A.dados.tempos.forEach(function(x, i){ idxCache.mapa[x] = i; }); idxCache.d = A.dados; }
    var k = idxCache.mapa[chaveHora(new Date(t))];
    if(k === undefined) k = -1;
    idxCache.h = hh; idxCache.k = k;
    if(k >= 0) return k;
    k = idxHora0(t); idxCache.k = k; return k;
  }
  function idxHora0(t){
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
  function barcoDa(P){ var b = null; BARCOS_AGUA.forEach(function(x){ if(x.p === P.id && (!b || x.b > b.b)) b = x; }); return b; }
  function popBarco(B){
    var P = PRAIAS_AGUA.filter(function(p){ return p.id === B.p; })[0];
    return "<div class='mm-pop at-pop'><small>Área de barcos · água escura</small><b>" + esc(B.n) + "</b>" +
      "<div class='at-nv'><i style='background:#5b5548'></i><span>Escura perto dos barcos</span><em>o ano todo</em></div>" +
      "<p class='at-causa'>Aqui ficam " + esc(B.o) + ". Óleo, combustível, tinta do casco e restos de peixe deixam a água mais escura e a areia mais suja, mesmo sem chuva.</p>" +
      "<p class='mm-dica'>Dá para pescar: bagre, parati e carapeba costumam rondar os barcos atrás de restos. Evite nadar, tirar marisco ou isca viva da areia aqui.</p>" +
      "<p class='mm-dica'>Isso já está somado na água de " + esc(P ? P.n.split(" e ")[0] : "") + ": sem chuva continua pescável, mas com pouca chuva já fica turva antes das praias vizinhas.</p>" +
      "<p class='mm-ap'>Posição e tamanho aproximados.</p></div>";
  }
  function avaliar(i, t){
    var P = PRAIAS_AGUA[i], k = idxHora(t); if(k < 0) return null;
    var C = cargaChuva(i, k), R = 100 * (1 - Math.exp(-C / 30));
    var pt = V() && V().posTempoEm ? V().posTempoEm(t) : null;
    var on = V() ? V().amostra("ondas", P.la, P.lo, pt) : null, Hs = on && num(on.v) ? on.v : null;
    var O = Hs === null ? 0 : Math.max(0, Math.min(1, (Hs - 0.7) / 1.3)) * 70;
    var vz = vazante(t), mare = vz ? 8 * R / 100 : vz === false ? -4 * R / 100 : 0;
    var vs = vies(P.id), bc = barcoDa(P), nau = bc ? bc.b : 0;
    /* praia cheia (feriado, temporada): mais gente, mais barcos e mais esgoto nas praias da cidade */
    var lot = 0; try{ if(CF.feriados && CHEIAS[P.id]) lot = Math.round(Feriados.lotacao(t) * CHEIAS[P.id]); }catch(e){}
    var risco = Math.max(R, O) + 0.35 * Math.min(R, O) + mare + vs + nau + lot;
    risco = Math.max(0, Math.min(100, Math.round(risco)));
    var nv = risco < lim1() ? 0 : risco < lim2() ? 1 : 2;
    var conf = relatos().filter(function(r){ return r.p === P.id && r.n !== "viva" && Date.now() - r.t < 7 * 86400000; }).length;
    var c24 = soma(A.dados.serra[i], k - 23, k), c48 = soma(A.dados.serra[i], k - 47, k), c72 = soma(A.dados.serra[i], k - 71, k);
    var mot = [];
    if(R >= 25) mot.push(Math.round(c48 >= 1 ? c48 : c72) + " mm na serra em " + (c48 >= 1 ? "48 h" : "3 dias"));
    if(O >= 20) mot.push("ondas de " + fmtNum(Hs, 1) + " m revirando o fundo");
    if(vz && R >= 25) mot.push("maré vazante levando a água do rio");
    if(bc) mot.push("muitos barcos " + bc.pe + ": água mais escura por óleo e combustível");
    if(lot >= 4) mot.push(Feriados.emFeriado(t) ? "praia cheia no feriado: mais gente e barcos turvam a água" : "praia cheia na temporada: a água turva mais");
    if(vs >= 8) mot.push("seus avisos indicam água mais suja aqui");
    if(vs <= -8) mot.push("seus avisos indicam água mais limpa aqui");
    if(mot.length === (bc ? 1 : 0) + (lot >= 4 ? 1 : 0)) mot.push(c72 < 2 ? "sem chuva forte nos últimos dias" : "pouca chuva na serra e mar calmo");
    var limpaEm = C > 12 ? Math.round(36 * Math.log(C / 12)) : 0;
    var vis = risco < 25 && (Hs === null || Hs < 0.8) ? "boa" : risco < 45 && (Hs === null || Hs < 1.2) ? "média" : "ruim";
    return { i: i, risco: risco, nv: nv, nau: nau, lot: lot, bc: bc, R: R, O: O, Hs: Hs, C: C, c24: c24, c48: c48, c72: c72, mot: mot, limpaEm: limpaEm, vis: vis, vz: vz, conf: conf };
  }
  function avaliarTodas(t){ var o = []; for(var i = 0; i < PRAIAS_AGUA.length; i++){ var x = avaliar(i, t); if(x) o.push(x); } return o; }
  function passa(x){
    var P = PRAIAS_AGUA[x.i], f = A.f;
    if(f.nv !== "t" && x.nv !== +f.nv) return false;
    if(f.reg !== "t" && P.reg !== f.reg) return false;
    if(f.minhas && !ehFav(P.id)) return false;
    return true;
  }
  function filtrar(lista){ return lista.filter(passa); }
  function posUsuario(){ try{ var u = JSON.parse(localStorage.getItem("cf_ult_pos") || "null"); if(u && num(u.la)) return u; }catch(e){} try{ var pl = CFPrev.place(); return { la: pl.lat, lo: pl.lon, lugar: true }; }catch(e){ return null; } }
  function ordenar(lista){
    var o = lista.slice(), u = A.f.ord === "dist" ? posUsuario() : null;
    if(A.f.ord === "dist" && u) o.sort(function(a, b){ var P = PRAIAS_AGUA[a.i], Q = PRAIAS_AGUA[b.i]; return distM(u.la, u.lo, P.la, P.lo) - distM(u.la, u.lo, Q.la, Q.lo); });
    else if(A.f.ord === "chuva") o.sort(function(a, b){ return b.C - a.C; });
    else if(A.f.ord === "nota") o.sort(function(a, b){ return notaPraia(b) - notaPraia(a); });
    return o;
  }
  function serie(i, t, horas, passo){
    var out = []; for(var h = 0; h <= horas; h += passo){ var x = avaliar(i, t + h * 3600000); if(!x) break; out.push({ t: t + h * 3600000, r: x.risco, nv: x.nv }); if(A.dados && idxHora(t + h * 3600000) >= A.dados.tempos.length - 1) break; }
    return out;
  }
  var DIAS3 = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function quando(ms){ var d = new Date(ms), hj = new Date(); hj.setHours(0, 0, 0, 0); var dd = Math.round((new Date(ms).setHours(0, 0, 0, 0) - hj.getTime()) / 86400000); return (dd === 0 ? "hoje" : dd === 1 ? "amanhã" : DIAS3[d.getDay()]) + " " + d.getHours() + "h"; }
  function linhaTempo(i){
    var t = t0(), s = serie(i, t, 72, 2); if(s.length < 3) return "";
    var W = 236, H = 54, n = s.length - 1, xs = function(k){ return (k / n) * W; }, ys = function(r){ return H - 4 - (r / 100) * (H - 8); };
    var faixa = "<rect x='0' y='" + ys(100) + "' width='" + W + "' height='" + (ys(lim2()) - ys(100)) + "' fill='" + NIV[2].c + "' opacity='.13'/><rect x='0' y='" + ys(lim2()) + "' width='" + W + "' height='" + (ys(lim1()) - ys(lim2())) + "' fill='" + NIV[1].c + "' opacity='.13'/><rect x='0' y='" + ys(lim1()) + "' width='" + W + "' height='" + (ys(0) - ys(lim1())) + "' fill='" + NIV[0].c + "' opacity='.12'/>";
    var pts = s.map(function(p, k){ return xs(k).toFixed(1) + "," + ys(p.r).toFixed(1); }).join(" ");
    var marcas = "", hj = new Date(t); for(var d = 1; d <= 3; d++){ var md = new Date(hj); md.setHours(0, 0, 0, 0); md = md.getTime() + d * 86400000; var k = (md - t) / 3600000 / 2; if(k > 0 && k < n) marcas += "<line x1='" + xs(k) + "' x2='" + xs(k) + "' y1='0' y2='" + H + "' stroke='rgba(255,255,255,.18)' stroke-dasharray='2 3'/><text x='" + (xs(k) + 3) + "' y='10' fill='rgba(255,255,255,.55)' font-size='8.5'>" + DIAS3[new Date(md).getDay()] + "</text>"; }
    var pontos = s.map(function(p, k){ return k % 3 ? "" : "<circle cx='" + xs(k).toFixed(1) + "' cy='" + ys(p.r).toFixed(1) + "' r='2.2' fill='" + NIV[p.nv].c + "'/>"; }).join("");
    var frase = "", ag = s[0];
    if(ag.nv > 0){ var lp = s.filter(function(p){ return p.nv === 0; })[0]; frase = lp ? "Deve ficar limpa a partir de " + quando(lp.t) : "Sem sinal de limpar nos próximos " + Math.round((s[s.length - 1].t - t) / 86400000) + " dias"; }
    else { var sj = s.filter(function(p){ return p.nv > 0; })[0]; frase = sj ? "Deve " + (sj.nv === 2 ? "sujar" : "turvar") + " a partir de " + quando(sj.t) : "Deve continuar limpa"; }
    return "<div class='at-tl'><svg viewBox='0 0 " + W + " " + H + "' preserveAspectRatio='none'>" + faixa + marcas + "<polyline points='" + pts + "' fill='none' stroke='#fff' stroke-width='1.6' stroke-linejoin='round'/>" + pontos + "</svg><span>" + I("clock", "i-xs") + frase + "</span></div>";
  }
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
    var alfa = mv.costaAlfa(), C = mv.costa(); if(!alfa || !C) return;
    var W = 740, H = 500, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var cx = cv.getContext("2d"), sx = W / (C.lo1 - C.lo0), sy = H / (C.la1 - C.la0);
    var kmX = sx / (111.32 * Math.cos(23.45 * Math.PI / 180)), kmY = sy / 110.6;
    var plumas = [];
    filtrar(lista).forEach(function(x){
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
      plumas.push({ x: x, o: o, dx: dx, dy: dy, comp: compKm, larg: largKm });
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
    A.plumas = plumas;
    A.manchas = trocarImagem(m, A.manchas, cv, C, { opacity: 0.95, interactive: false });
  }
  /* põe a imagem nova por cima e só tira a antiga depois que a nova carregou: o mapa não pisca */
  function trocarImagem(m, velha, cv, C, op){
    var nova = L.imageOverlay(cv.toDataURL(), [[C.la0, C.lo0], [C.la1, C.lo1]], op);
    var tira = function(){ if(velha && m.hasLayer(velha)) m.removeLayer(velha); };
    nova.once("load", tira); setTimeout(tira, 600);
    return nova.addTo(m);
  }
  function corChuva(mm){ var k = Math.max(0, Math.min(1, mm / 60)); return "rgb(" + Math.round(120 - 80 * k) + "," + Math.round(190 - 90 * k) + "," + Math.round(255 - 20 * k) + ")"; }
  function desenharRios(lista){
    var m = M() && M().map; if(!m) return;
    var riosVelho = A.rios; A.rios = null;
    var tiraVelho = function(){ if(riosVelho) m.removeLayer(riosVelho); };
    if(!A.f.rios || typeof RIOS_UBA === "undefined"){ tiraVelho(); return; }
    var porId = {}; lista.forEach(function(x){ porId[PRAIAS_AGUA[x.i].id] = x; });
    var idx = {}; PRAIAS_AGUA.forEach(function(P, i){ idx[P.id] = i; });
    var chuva = A.aba === "chuva", k = chuva ? idxHora(t0()) : 0;
    A.rios = L.layerGroup({ attribution: "Rios: © OpenStreetMap (ODbL) via Overture Maps" }).addTo(m);
    var principal = {}, depois = [];
    RIOS_UBA.r.forEach(function(r){ if(!principal[r.p] || r.km > principal[r.p].km) principal[r.p] = r; });
    var desenha = function(r, x, P){
      var mm = chuva ? chuvaPeriodo(idx[r.p], k) : 0;
      var cor = chuva ? corChuva(mm) : x ? NIV[x.nv].c : "#7fb7c9", forte = chuva ? mm >= 15 : x && x.nv >= 1;
      var larg = r.km >= 8 ? 3.6 : r.km >= 3 ? 3 : 2.3;
      var pop = function(){
        var h = "<div class='mm-pop at-pop'>" + "<small>Rio que chega ao mar</small><b>" + esc(r.n || "Riacho sem nome") + "</b>";
        if(r.ns && r.ns.length > 1) h += "<p class='mm-dica'>Junto com " + esc(r.ns.filter(function(n){ return n !== r.n; }).join(", ")) + "</p>";
        h += "<p class='mm-dica'>Deságua em " + esc(P.n) + " · uns " + fmtNum(r.km, r.km < 3 ? 1 : 0) + " km de leito</p>";
        if(x) h += "<div class='at-nv'><i style='background:" + NIV[x.nv].c + "'></i><span>Água na foz: " + NIV[x.nv].t.toLowerCase() + "</span><em>" + Math.round(x.c48) + " mm/48 h</em></div>";
        if(chuva) h += "<p class='mm-dica'>" + Math.round(mm) + " mm de chuva na serra (" + (A.per === "prox" ? "prevista" : "período escolhido") + ")</p>";
        h += "<p class='mm-ap'>Traçado do OpenStreetMap. Depois de chuva forte o rio leva barro e folhas para o mar.</p></div>";
        return h;
      };
      /* primeiro todas as bordas, depois todas as cores: os trechos e os encontros de rios ficam emendados, sem linha por cima de linha */
      L.polyline(r.l, { color: "#04131a", weight: larg + 4.5, opacity: 0.88, lineCap: "round", lineJoin: "round", className: "at-rio-borda" }).addTo(A.rios).bindPopup(pop, { maxWidth: 260, minWidth: 210, className: "qa-pop" });
      depois.push(function(){
        L.polyline(r.l, { color: cor, weight: larg, opacity: 1, lineCap: "round", lineJoin: "round", interactive: false }).addTo(A.rios);
        if(forte) L.polyline(r.l, { color: "#fff", weight: Math.max(1.4, larg - 1.6), opacity: 0.55, dashArray: "2 11", lineCap: "round", interactive: false, className: "at-rio-flui" }).addTo(A.rios);
      });
      if(principal[r.p] === r) depois.push(function(){
        L.circleMarker(r.foz, { radius: 7, color: cor, weight: 3, fillColor: "#04131a", fillOpacity: 0.6, interactive: false, className: forte ? "at-foz pulsa" : "at-foz" }).addTo(A.rios);
        if(m.getZoom() >= 12 && r.n) L.marker(r.foz, { interactive: false, keyboard: false, icon: L.divIcon({ className: "", iconSize: [120, 16], iconAnchor: [-8, 22], html: "<div class='at-rio-nome'>" + esc(r.n) + "</div>" }) }).addTo(A.rios);
      });
    };
    (RIOS_UBA.a || []).forEach(function(a){
      var x = porId[a.p], i = idx[a.p], mm = chuva ? chuvaPeriodo(i, k) : 0, cor = chuva ? corChuva(mm) : x ? NIV[x.nv].c : "#7fb7c9";
      L.polygon(a.c, { color: "#04131a", weight: 2.5, opacity: 0.9, fillColor: cor, fillOpacity: 0.55, interactive: false }).addTo(A.rios);
    });
    RIOS_UBA.r.forEach(function(r){
      var x = porId[r.p], i = idx[r.p]; if(i === undefined) return;
      if(!chuva && x && !passa(x)) return;
      desenha(r, x, PRAIAS_AGUA[i]);
    });
    depois.forEach(function(f){ f(); });
    tiraVelho();
  }
  function corRisco(r){
    var st = [[0, [63, 210, 138]], [lim1(), [242, 196, 90]], [lim2(), [185, 119, 60]], [100, [110, 62, 25]]];
    for(var k = 1; k < st.length; k++) if(r <= st[k][0]){ var a = st[k - 1], b = st[k], f = (r - a[0]) / Math.max(1, b[0] - a[0]); return [0, 1, 2].map(function(c){ return Math.round(a[1][c] + (b[1][c] - a[1][c]) * f); }); }
    return st[3][1];
  }
  function desenharCampo(lista){
    var m = M() && M().map, mv = V(); if(!m) return;
    if(!A.f.campo || A.aba === "chuva"){ if(A.campo){ m.removeLayer(A.campo); A.campo = null; } return; }
    var alfa = mv.costaAlfa(), C = mv.costa(); if(!alfa || !C) return;
    var W = 296, H = 200, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var cx = cv.getContext("2d"), im = cx.createImageData(W, H), fontes = [];
    lista.forEach(function(x){ var o = origem(PRAIAS_AGUA[x.i]); if(o) fontes.push({ la: o.la, lo: o.lo, r: x.risco }); });
    if(!fontes.length) return;
    var kx = 111.32 * Math.cos(23.45 * Math.PI / 180), ky = 110.6;
    for(var j = 0; j < H; j++){
      var la = C.la1 - (C.la1 - C.la0) * (j + 0.5) / H;
      for(var i = 0; i < W; i++){
        var lo = C.lo0 + (C.lo1 - C.lo0) * (i + 0.5) / W, sw = 0, sr = 0;
        for(var f = 0; f < fontes.length; f++){ var dx = (lo - fontes[f].lo) * kx, dy = (la - fontes[f].la) * ky, d = Math.sqrt(dx * dx + dy * dy); if(d > 14) continue; var w = Math.exp(-d / 2.8); sw += w; sr += w * fontes[f].r; }
        if(sw < 0.02) continue;
        var r = sr / sw, c = corRisco(r), q = (j * W + i) * 4;
        im.data[q] = c[0]; im.data[q + 1] = c[1]; im.data[q + 2] = c[2]; im.data[q + 3] = Math.round(Math.min(1, sw * 1.6) * 150);
      }
    }
    cx.putImageData(im, 0, 0);
    cx.globalCompositeOperation = "destination-in"; cx.drawImage(alfa, 0, 0, W, H);
    A.campo = trocarImagem(m, A.campo, cv, C, { opacity: 0.8, interactive: false, className: "at-campo" });
  }
  function desenharPraias(lista){
    var m = M() && M().map; if(!m) return;
    var camVelha = A.camada;
    A.camada = L.layerGroup().addTo(m);
    if(camVelha) setTimeout(function(){ m.removeLayer(camVelha); }, 0);
    var chuva = A.aba === "chuva";
    if(chuva){
      var k = idxHora(t0());
      PRAIAS_AGUA.forEach(function(P, i){
        var mm = chuvaPeriodo(i, k);
        L.marker([P.sla, P.slo], { interactive: false, icon: L.divIcon({ className: "", iconSize: [58, 24], iconAnchor: [29, 12], html: "<div class='at-mm' style='--a:" + Math.min(1, mm / 60).toFixed(2) + "'>" + Math.round(mm) + " mm</div>" }) }).addTo(A.camada);
      });
      return;
    }
    var popOp = null;
    var opPop = function(){ return popOp || (popOp = { maxWidth: 270, minWidth: 230, className: "qa-pop", autoPanPaddingTopLeft: L.point(10, barH() + 20), autoPanPaddingBottomRight: L.point(10, 60) }); };
    filtrar(lista).forEach(function(x){
      var P = PRAIAS_AGUA[x.i], N = NIV[x.nv];
      var mk = L.marker([P.la, P.lo], { icon: L.divIcon({ className: "", iconSize: [26, 26], iconAnchor: [13, 13], html: "<div class='at-pt " + N.k + (ehFav(P.id) ? " fav" : "") + (x.conf >= 2 ? " conf" : "") + "'>" + I("drop") + "</div>" }), zIndexOffset: 300 }).addTo(A.camada);
      mk.bindPopup(function(){ return popPraia(x); }, opPop());
      mk.on("popupopen", function(e){ ligarPop(e.popup, x); });
    });
    BARCOS_AGUA.forEach(function(B){
      if(!filtrar(lista).some(function(x){ return PRAIAS_AGUA[x.i].id === B.p; })) return;
      L.circle([B.la, B.lo], { radius: B.r, color: "#2b2a24", weight: 1.5, dashArray: "4 5", opacity: 0.7, fillColor: "#3a352b", fillOpacity: 0.38, interactive: false, className: "at-barco-area" }).addTo(A.camada);
      var mb = L.marker([B.la, B.lo], { icon: L.divIcon({ className: "", iconSize: [24, 24], iconAnchor: [12, 12], html: "<div class='at-barco'>" + I("anchor") + "</div>" }), zIndexOffset: 400 }).addTo(A.camada);
      mb.bindPopup(function(){ return popBarco(B); }, opPop());
    });
    relatos().filter(function(r){ return r.n === "viva" && Date.now() - r.t < 3 * 86400000; }).forEach(function(r){
      var P = PRAIAS_AGUA.filter(function(p){ return p.id === r.p; })[0]; if(!P) return;
      L.marker([P.la - 0.004, P.lo + 0.006], { interactive: false, icon: L.divIcon({ className: "", iconSize: [92, 20], iconAnchor: [46, 10], html: "<div class='at-viva'>" + I("alert", "i-xs") + "água-viva</div>" }) }).addTo(A.camada);
    });
  }
  /* toque na mancha marrom: qual mancha (elipse) contém o ponto */
  var KX = 111.32 * Math.cos(23.45 * Math.PI / 180), KY = 110.6;
  function manchaEm(la, lo){
    var best = null, bd = 1.25;
    (A.plumas || []).forEach(function(p){
      var cLo = p.o.lo + p.dx * p.comp * 0.45 / KX, cLa = p.o.la + p.dy * p.comp * 0.45 / KY;
      var ex = (lo - cLo) * KX, ey = (la - cLa) * KY;
      var u = ex * p.dx + ey * p.dy, v = -ex * p.dy + ey * p.dx;
      var d = Math.sqrt(Math.pow(u / (p.comp * 0.6), 2) + Math.pow(v / (p.larg * 0.5), 2));
      if(d < bd){ bd = d; best = p; }
    });
    return best;
  }
  function riosDa(P){ return typeof RIOS_UBA === "undefined" ? [] : RIOS_UBA.r.filter(function(r){ return r.p === P.id; }).sort(function(a, b){ return b.km - a.km; }); }
  function barraMm(rot, mm, mx){ return "<div><span>" + rot + "</span><i><b style='width:" + Math.min(100, Math.round(mm / mx * 100)) + "%'></b></i><em>" + Math.round(mm) + " mm</em></div>"; }
  function popMancha(pl, la, lo){
    var x = avaliar(pl.x.i, t0()) || pl.x, P = PRAIAS_AGUA[x.i], N = NIV[x.nv], k = idxHora(t0()), s = A.dados.serra[x.i];
    var rs = riosDa(P), perto = null, pd = 1e9;
    rs.forEach(function(r){ var d = distM(la, lo, r.foz[0], r.foz[1]); if(d < pd){ pd = d; perto = r; } });
    var nomeRio = perto && perto.n ? perto.n : P.rio, praia = esc(P.n.split(" e ")[0]);
    var tit = x.nv === 2 ? "Por que a água está suja aqui" : x.nv === 1 ? "Por que a água está turva aqui" : "Água da boca do rio";
    var causa = x.nv === 0
      ? "Pouca chuva na serra: o <b>" + esc(nomeRio) + "</b> está jogando pouco barro e a água segue limpa neste ponto."
      : x.R >= x.O * 0.6
      ? "A chuva na serra desceu pelo <b>" + esc(nomeRio) + "</b> e o rio está jogando barro e folhas no mar neste ponto."
      : "As ondas estão revirando a areia e o barro do fundo perto de " + praia + ".";
    var h = "<div class='atc-cab'><i style='background:" + N.c + "'></i><div><small>" + tit + "</small><b>" + N.t + " em " + praia + "</b></div><em>" + x.risco + "<small>/100</small></em>" +
      "<button class='atc-x' data-atcx='1' aria-label='Fechar'>" + I("close", "i-xs") + "</button></div>";
    h += "<p class='at-causa'>" + causa + "</p>";
    h += "<div class='atc-mais'>";
    h += "<div class='sec-mini'>" + I("route", "i-xs") + "Rio que chega aqui</div><div class='at-rios-l'>" +
      (rs.length ? rs.map(function(r){ return "<div class='" + (r === perto ? "on" : "") + "'><span>" + esc(r.n || "Riacho sem nome") + "</span><em>" + fmtNum(r.km, r.km < 3 ? 1 : 0) + " km de leito" + (r === perto ? " · deságua neste ponto" : "") + "</em></div>"; }).join("")
        : "<div class='on'><span>" + esc(P.rio) + "</span><em>deságua neste ponto</em></div>") + "</div>";
    var c24 = soma(s, k - 23, k), c48 = soma(s, k - 47, k), c72 = soma(s, k - 71, k), c7 = soma(s, k - 167, k), prox = soma(s, k + 1, k + 72);
    var mx = Math.max(10, c7, prox);
    h += "<div class='sec-mini'>" + I("drop", "i-xs") + "Chuva na serra acima do rio</div><div class='at-barras at-barras-mini'>" +
      barraMm("24 h", c24, mx) + barraMm("48 h", c48, mx) + barraMm("3 dias", c72, mx) + barraMm("7 dias", c7, mx) + barraMm("Próx. 3 dias", prox, mx) + "</div>";
    var extra = [];
    if(x.O >= 20 && num(x.Hs)) extra.push("ondas de " + fmtNum(x.Hs, 1) + " m revirando o fundo");
    if(x.vz) extra.push("maré vazante empurrando a água do rio para fora");
    if(x.bc) extra.push("barcos parados " + x.bc.pe + " escurecendo a água");
    if(extra.length) h += "<p class='mm-dica'>Também: " + esc(extra.join(" · ")) + ".</p>";
    h += "<p class='mm-ap'>Chuva medida por modelo do tempo, não é pluviômetro. Rios do OpenStreetMap.</p></div>";
    if(x.limpaEm >= 12 && x.nv) h += "<p class='mm-dica atc-limpa'>" + I("clock", "i-xs") + " Se não chover mais, deve limpar em " + (x.limpaEm >= 36 ? "cerca de " + Math.round(x.limpaEm / 24) + " dias" : "cerca de " + x.limpaEm + " h") + ".</p>";
    h += "<div class='atc-bts'><button data-atcm='1'>" + I("down", "i-xs") + "<span>Detalhes</span></button>" + (perto ? "<button data-atverio='1'>" + I("route", "i-xs") + "Ver o rio</button>" : "") + "</div>";
    return { h: h, rios: rs, perto: perto };
  }
  /* cartão da mancha: fica no rodapé, pequeno, e não cobre o mapa (antes era um balão grande no meio) */
  function fecharMancha(){
    var c = $("atCard"); if(c){ c.classList.remove("on", "aberto"); c.innerHTML = ""; }
    document.body.classList.remove("at-card-on"); var bb = $("atBar"); if(bb && !document.querySelector(".leaflet-popup")) bb.classList.remove("mini");
    var m = M() && M().map; if(m && A.destaque){ m.removeLayer(A.destaque); A.destaque = null; }
  }
  function posCard(){
    var c = $("atCard"); if(!c) return;
    var d = document.querySelector(".bt-dock.bt-at"), hd = d && d.offsetParent ? d.offsetHeight + 18 : 12;
    c.style.bottom = (document.body.classList.contains("mapa-limpo") ? 14 : hd) + "px";
  }
  function abrirMancha(pl, ll){
    var m = M() && M().map; if(!m) return;
    var r = popMancha(pl, ll.lat, ll.lng);
    m.closePopup();
    if(A.destaque){ m.removeLayer(A.destaque); A.destaque = null; }
    var g = L.layerGroup().addTo(m);
    r.rios.forEach(function(rr){ L.polyline(rr.l, { color: "#ff7b00", weight: rr === r.perto ? 11 : 8, opacity: 0.95, interactive: false, lineCap: "round", lineJoin: "round", className: "at-rio-dest" }).addTo(g); });
    r.rios.forEach(function(rr){ L.polyline(rr.l, { color: "#fff", weight: rr === r.perto ? 4 : 3, opacity: 1, interactive: false, lineCap: "round", lineJoin: "round" }).addTo(g); });
    if(r.perto) L.circleMarker(r.perto.foz, { radius: 9, color: "#ff7b00", weight: 3, fillColor: "#04131a", fillOpacity: 0.7, interactive: false, className: "at-foz pulsa" }).addTo(g);
    L.circleMarker(ll, { radius: 6, color: "#fff", weight: 2, fillColor: NIV[(avaliar(pl.x.i, t0()) || pl.x).nv].c, fillOpacity: 1, interactive: false }).addTo(g);
    A.destaque = g;
    var c = $("atCard");
    if(!c){
      var cm = $("cfMap"); c = document.createElement("div"); c.id = "atCard"; c.className = "at-card at-mancha"; cm.parentNode.appendChild(c);
      ["touchstart", "mousedown", "pointerdown", "dblclick", "wheel"].forEach(function(ev){ c.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
      c.addEventListener("click", function(e){
        e.stopPropagation();
        if(e.target.closest("[data-atcx]")){ fecharMancha(); haptic(5); return; }
        if(e.target.closest("[data-atcm]")){ var ab = c.classList.toggle("aberto"); var sp = c.querySelector("[data-atcm] span"); if(sp) sp.textContent = ab ? "Menos" : "Detalhes"; haptic(5); return; }
        if(e.target.closest("[data-atverio]") && c._r && c._r.perto){
          var rr = c._r, b = L.latLngBounds([rr.perto.foz, c._ll]); rr.perto.l.forEach(function(ln){ ln.forEach(function(p){ b.extend(p); }); });
          c.classList.remove("aberto"); var sp2 = c.querySelector("[data-atcm] span"); if(sp2) sp2.textContent = "Detalhes";
          var mm = M().map; mm.fitBounds(b.pad(0.15), { paddingTopLeft: [10, (document.body.classList.contains("mapa-limpo") ? 0 : barH()) + 10], paddingBottomRight: [10, c.offsetHeight + 30] });
          haptic(6);
        }
      });
    }
    c._r = r; c._ll = ll; c.innerHTML = r.h; c.classList.remove("aberto"); c.classList.add("on"); document.body.classList.add("at-card-on"); if($("atBar")) $("atBar").classList.add("mini"); posCard();
    var pt = m.latLngToContainerPoint(ll), lim = m.getSize().y - c.offsetHeight - parseInt(c.style.bottom || 0, 10) - 20;
    if(pt.y > lim) m.panBy([0, pt.y - lim], { animate: true });
    haptic(8);
  }
  /* altura da barra do painel: medir força o navegador a refazer o layout, então só mede com a data parada */
  function barH(){ if(A._barH == null || !CF._btMov) A._barH = ($("atBar") && $("atBar").offsetHeight) || 0; return A._barH; }
  function popPraia(x){
    var P = PRAIAS_AGUA[x.i], N = NIV[x.nv];
    var h = "<div class='mm-pop at-pop'>" + "<small>Água nesta praia · estimativa</small><b>" + esc(P.n) + "</b>" +
      "<div class='at-nv'><i style='background:" + N.c + "'></i><span>" + N.t + "</span><em>" + x.risco + "/100</em><button class='at-fav" + (ehFav(P.id) ? " on" : "") + "' data-atfavp='" + P.id + "' aria-label='Minha praia'>" + I("star", "i-xs") + "</button></div>" +
      (x.conf >= 2 ? "<p class='at-conf'>" + I("check", "i-xs") + "Confirmado por você (" + x.conf + " avisos nesta semana)</p>" : "") +
      linhaTempo(x.i) +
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
      var fv = e.target.closest("[data-atfavp]");
      if(fv){ var on = trocarFav(fv.getAttribute("data-atfavp")); fv.classList.toggle("on", on); haptic(8); toast(on ? "Praia marcada como sua. O resumo da noite fala dela." : "Praia tirada das suas."); atualizar(); return; }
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

  /* painel */
  function montarMapa(){
    var cm = $("cfMap"), wrap = cm ? cm.parentNode : null; if(!wrap || $("atAbrir")) return;
    var b = document.createElement("button"); b.id = "atAbrir"; b.className = "mv-abrir at-abrir"; b.innerHTML = I("drop") + "<span>Água turva</span>";
    wrap.appendChild(b);
    var bar = document.createElement("div"); bar.id = "atBar"; bar.className = "mv-bar at-bar";
    bar.innerHTML = "<div class='mv-tabs'><button data-ata='praias'>" + I("drop") + "Visibilidade da água</button><button data-ata='chuva'>" + I("route") + "Rios</button><button class='at-story' data-story='agua'>" + I("share") + "Story</button><button class='mv-x' data-atx='1' aria-label='Fechar'>" + I("close") + "</button></div>" +
      "<div class='at-corpo' id='atCorpo'></div>" +
      "<div class='mv-lin at-hora' id='atHoraLin'><span class='mv-h' id='atHoraTxt'>Agora</span><input type='range' id='atHora' min='0' max='96' step='3' value='0'></div>";
    wrap.appendChild(bar);
    ["touchstart", "mousedown", "pointerdown", "dblclick", "wheel"].forEach(function(ev){ bar.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
    b.addEventListener("click", function(){ abrir(); });
    var mvb = $("mvAbrir"); if(mvb) mvb.addEventListener("click", function(){ if(A.on) fechar(); });
    bar.addEventListener("click", function(e){
      var fv = e.target.closest("[data-atfav]");
      if(fv){ e.stopPropagation(); var on = trocarFav(fv.getAttribute("data-atfav")); haptic(8); toast(on ? "Praia marcada como sua." : "Praia tirada das suas."); atualizar(); return; }
      var ff = e.target.closest("[data-atf]");
      if(ff){
        var kv = ff.getAttribute("data-atf").split(":"), k = kv[0], v = kv[1];
        if(k === "minhas"){ A.f.minhas = !A.f.minhas; if(A.f.minhas && !favs().length) toast("Toque na estrela de uma praia (no mapa ou na lista) para marcar como sua."); }
        else if(k === "rios" || k === "campo" || k === "mais"){ A.f[k] = !A.f[k]; }
        else if(k === "sens"){ A.f.sens = +v; }
        else if(k === "cmp"){ A.f.cmp = A.f.cmp === v ? "" : v; }
        else { A.f[k] = v; }
        if(k === "reg") enquadrar(v);
        if(k === "ord" && v === "dist" && navigator.geolocation) try{ navigator.geolocation.getCurrentPosition(function(p){ try{ localStorage.setItem("cf_ult_pos", JSON.stringify({ la: p.coords.latitude, lo: p.coords.longitude, acc: p.coords.accuracy, t: Date.now() })); }catch(er){} atualizar(); }, function(){}, { timeout: 8000, maximumAge: 300000 }); }catch(er){}
        salvarF(); haptic(5); atualizar(); return;
      }
      var x = e.target.closest("[data-ata],[data-atx],[data-atp],[data-atir]"); if(!x) return;
      if(x.hasAttribute("data-atx")){ fechar(); return; }
      if(x.hasAttribute("data-ata")){ A.aba = x.getAttribute("data-ata"); haptic(6); atualizar(); return; }
      if(x.hasAttribute("data-atp")){ A.per = x.getAttribute("data-atp"); atualizar(); return; }
      if(x.hasAttribute("data-atir")){ var P = PRAIAS_AGUA[+x.getAttribute("data-atir")]; try{ M().map.setView([P.la, P.lo], 13); }catch(er){} return; }
    });
    $("atHora").addEventListener("input", function(){ var v = +this.value; V().definirTempo(v === 0 ? null : Date.now() + v * 3600000); });
  }
  function abrir(){
    var mv = V(); if(mv) mv.fecharGrande();
    try{ var mz = M() && M().map; if(mz && !A._zl){ A._zl = 1; var zAnt = mz.getZoom();
      mz.on("popupopen", function(e){ if(!A.on) return; $("atBar").classList.add("mini"); setTimeout(function(){ try{ var pp = e.popup; pp.options.autoPan = true; pp.options.autoPanPaddingTopLeft = L.point(10, $("atBar").offsetHeight + 16); if(pp._adjustPan) pp._adjustPan(); }catch(er){} }, 30); });
      mz.on("popupclose", function(){ setTimeout(function(){ if(!document.querySelector(".leaflet-popup")) $("atBar").classList.remove("mini"); }, 60); });
      mz.on("zoomend", function(){ var z = mz.getZoom(); if(A.on && A.dados && (z >= 12) !== (zAnt >= 12)){ A._sigRP = null; atualizar(); } zAnt = z; }); } }catch(e){}
    A.on = true; $("atBar").classList.add("on"); $("atAbrir").style.display = "none"; var mb = $("mvAbrir"); if(mb) mb.style.visibility = "hidden";
    $("atCorpo").innerHTML = "<p class='at-car'>Calculando a água das praias…</p>";
    Promise.all([carregar(false), mv ? mv.carregar(false).catch(function(){}) : null]).then(function(){ atualizar(); }, function(){ $("atCorpo").innerHTML = "<p class='at-car'>Sem internet para buscar a chuva. Tente de novo mais tarde.</p>"; });
    atualizar();
  }
  function fechar(){
    A.on = false; var m = M() && M().map;
    $("atBar").classList.remove("on", "mini"); $("atAbrir").style.display = ""; var mb = $("mvAbrir"); if(mb) mb.style.visibility = "";
    if(m){ if(A.camada) m.removeLayer(A.camada); if(A.manchas) m.removeLayer(A.manchas); if(A.rios) m.removeLayer(A.rios); if(A.campo) m.removeLayer(A.campo); }
    fecharMancha();
    A.camada = null; A.manchas = null; A.rios = null; A.campo = null; A.destaque = null; A.plumas = null; A._sigRP = A._sigCM = A._html = null;
  }
  function atualizar(){
    if(A.on){
      $("atHoraTxt").textContent = V() ? V().rotulo() : "Agora";
      [].forEach.call(document.querySelectorAll("#atBar [data-ata]"), function(b){ b.classList.toggle("on", b.getAttribute("data-ata") === A.aba); });
      if(A.dados){
        var t = t0(), lista = avaliarTodas(t), mexendo = !!(CF._btMov);
        var base = [idxHora(t), A.aba, A.per, JSON.stringify(A.f), lista.map(function(x){ return x.nv + ":" + Math.round(x.risco) + ":" + (x.vz ? 1 : 0) + ":" + (x.conf || 0); }).join(","), favs().join(",")].join("|");
        var mz = M() && M().map, z12 = mz && mz.getZoom() >= 12 ? 1 : 0;
        var sigRP = base + "|" + z12;
        var sigCM = base + "|" + Math.floor(t / 3600000);
        if(sigRP !== A._sigRP){ A._sigRP = sigRP; desenharRios(lista); desenharPraias(lista); }
        /* as camadas pesadas (degradê e manchas) esperam o dedo sair da barra de horário */
        if(!mexendo && sigCM !== A._sigCM){ A._sigCM = sigCM; desenharCampo(lista); desenharManchas(lista); }
        var corpo = $("atCorpo"), html = A.aba === "chuva" ? htmlChuva() : htmlPraias(lista, t);
        if(html !== A._html){ var st = corpo.scrollTop; A._html = html; corpo.innerHTML = html; corpo.scrollTop = st; }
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
    h += htmlFiltros(lista);
    var vis = ordenar(filtrar(lista)), cmpT = tempoCmp(t), cmpL = cmpT ? avaliarTodas(cmpT) : null;
    if(cmpT) h += "<div class='at-cmp-cab'><span></span><em>" + esc(rotCurto(t)) + "</em><em>" + esc(rotCurto(cmpT)) + "</em></div>";
    h += "<div class='at-lista'>";
    if(!vis.length) h += "<p class='at-car'>Nenhuma praia com esses filtros agora.</p>";
    var u = A.f.ord === "dist" ? posUsuario() : null;
    vis.forEach(function(x){
      var P = PRAIAS_AGUA[x.i], N = NIV[x.nv], fav = ehFav(P.id);
      var info = A.f.ord === "dist" && u ? fmtNum(distM(u.la, u.lo, P.la, P.lo) / 1000, 1) + " km" : Math.round(x.c48) + " mm/48 h" + (x.Hs !== null ? " · " + fmtNum(x.Hs, 1) + " m" : "");
      var fim = "<em style='color:" + N.c + "'>" + N.t + "</em>";
      if(cmpL){ var y = cmpL.filter(function(z){ return z.i === x.i; })[0]; fim = "<em class='at-cmp'><i style='background:" + N.c + "'></i>" + I("right", "i-xs") + (y ? "<i style='background:" + NIV[y.nv].c + "'></i><b style='color:" + NIV[y.nv].c + "'>" + NIV[y.nv].t + "</b>" : "--") + "</em>"; }
      h += "<button class='at-it' data-atir='" + x.i + "'><span class='at-st" + (fav ? " on" : "") + "' data-atfav='" + P.id + "' role='button' aria-label='Minha praia'>" + I("star", "i-xs") + "</span><i style='background:" + N.c + "'></i><span><b>" + esc(P.n.split(" e ")[0].split(" (")[0]) + (x.conf >= 2 ? I("check", "i-xs at-ok") : "") + "</b><small>" + info + "</small></span>" + fim + "</button>";
    });
    h += "</div><p class='at-nota'>Estimativa feita com a chuva na serra, as ondas, a maré e os barcos parados perto dos píeres. Não é boletim da CETESB: para saber se dá para nadar, veja a CETESB. Toque numa praia no mapa para avisar como está a água: o app aprende com você.</p>";
    return h;
  }
  function enquadrar(reg){
    try{
      var m = M().map, ps = PRAIAS_AGUA.filter(function(P){ return reg === "t" || P.reg === reg; });
      if(!ps.length) return;
      m.fitBounds(L.latLngBounds(ps.map(function(P){ return [P.la, P.lo]; })).pad(0.25), { paddingTopLeft: [10, ($("atBar") ? $("atBar").offsetHeight : 0) + 10], paddingBottomRight: [10, 40], maxZoom: 13 });
    }catch(e){}
  }
  function tempoCmp(t){
    var v = A.f.cmp; if(!v) return null;
    if(v === "12" || v === "24") return t + (+v) * 3600000;
    var d = new Date(t); d.setHours(7, 0, 0, 0); return d.getTime() + (v === "am" ? 1 : 2) * 86400000;
  }
  function rotCurto(ms){ return Math.abs(ms - Date.now()) < 20 * 60000 ? "agora" : quando(ms); }
  function chip(attr, txt, on, cls){ return "<button data-atf='" + attr + "' class='" + (on ? "on " : "") + (cls || "") + "'>" + txt + "</button>"; }
  function htmlFiltros(lista){
    var f = A.f, cnt = [0, 0, 0]; lista.forEach(function(x){ cnt[x.nv]++; });
    var n = (f.reg !== "t") + (f.sens !== 0) + (f.ord !== "nota") + (!!f.cmp) + (f.campo) + (!f.rios);
    var h = "<div class='at-fl'>" + chip("nv:t", "Todas", f.nv === "t") + chip("nv:0", "<i style='background:" + NIV[0].c + "'></i>Limpas " + cnt[0], f.nv === "0") + chip("nv:1", "<i style='background:" + NIV[1].c + "'></i>Turvas " + cnt[1], f.nv === "1") + chip("nv:2", "<i style='background:" + NIV[2].c + "'></i>Sujas " + cnt[2], f.nv === "2") +
      chip("minhas", I("star", "i-xs") + "Minhas", f.minhas) + chip("mais", I("filter", "i-xs") + "Filtros" + (n ? " <b>" + n + "</b>" : ""), f.mais, "mais") + "</div>";
    if(!f.mais) return h;
    h += "<div class='at-fx'>";
    h += "<div class='at-fr'><small>Região</small>" + chip("reg:t", "Toda a costa", f.reg === "t") + chip("reg:Norte", "Norte", f.reg === "Norte") + chip("reg:Centro", "Centro", f.reg === "Centro") + chip("reg:Sul", "Sul", f.reg === "Sul") + "</div>";
    h += "<div class='at-fr'><small>Ordenar</small>" + chip("ord:nota", "Melhor praia", f.ord === "nota") + chip("ord:dist", "Mais perto", f.ord === "dist") + chip("ord:chuva", "Mais chuva", f.ord === "chuva") + chip("ord:lista", "Norte → Sul", f.ord === "lista") + "</div>";
    h += "<div class='at-fr'><small>Chamar de turva</small>" + chip("sens:-10", "Cedo", f.sens === -10) + chip("sens:0", "Normal", f.sens === 0) + chip("sens:10", "Tarde", f.sens === 10) + chip("sens:20", "Só se muito", f.sens === 20) + "</div>";
    h += "<div class='at-fr'><small>Comparar com</small>" + chip("cmp:12", "+12 h", f.cmp === "12") + chip("cmp:24", "+24 h", f.cmp === "24") + chip("cmp:am", "Amanhã 7h", f.cmp === "am") + chip("cmp:dp", "Depois 7h", f.cmp === "dp") + "</div>";
    h += "<div class='at-fr'><small>No mapa</small>" + chip("rios", I("route", "i-xs") + "Rios", f.rios) + chip("campo", I("layers", "i-xs") + "Degradê no mar", f.campo) + "</div>";
    h += "<p class='at-fnota'>" + (f.sens < 0 ? "Avisa turva mais cedo: bom para quem quer água bem limpa (mergulho, artificial)." : f.sens > 0 ? "Só chama de turva com mais chuva: bom para quem pesca robalo e gosta de água meio suja." : "Limites normais: turva a partir de 35 e suja a partir de 65 (de 0 a 100).") + "</p>";
    return h + "</div>";
  }
  function htmlChuva(){
    try{ if(CF.chuvaDir && !CF.chuvaDir._C.dados) CF.chuvaDir.carregar(false).then(function(){ atualizar(); }, function(){}); }catch(e){}
    var k = idxHora(t0()), h = "<p class='at-prev'>" + I("drop", "i-xs") + "<span>O que deixa a água turva: a chuva na serra desce pelos rios e leva barro para o mar. Quanto mais chuva, pior a visibilidade perto da boca dos rios.</span></p>" + (CF.chuvaDir ? CF.chuvaDir.htmlPainel() : "") + "<div class='at-chips per'>" + [["24", "24 h"], ["48", "48 h"], ["72", "3 dias"], ["168", "7 dias"], ["prox", "Próx. 3 dias"]].map(function(p){ return "<button data-atp='" + p[0] + "' class='" + (A.per === p[0] ? "on" : "") + "'>" + p[1] + "</button>"; }).join("") + "</div>";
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
        if(A.on && A.dados){ var pl = manchaEm(ll.lat, ll.lng); if(pl){ abrirMancha(pl, ll); return; } if($("atCard") && $("atCard").classList.contains("on")){ fecharMancha(); return; } }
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
  return { _plumas: function(){ return A.plumas || []; }, wire: wire, favoritas: function(){ return favs().slice(); }, ehFav: ehFav, NIV: NIV, filtros: A.f, linhaTempo: linhaTempo, serie: serie, enquadrar: enquadrar, atualizar: atualizar, avaliar: avaliar, avaliarTodas: avaliarTodas, carregar: carregar, abrir: abrir, fechar: fechar, fecharMancha: fecharMancha, posCard: posCard, _A: A, previsao: previsao, raio: raio };
})();
CF.agua = Agua;
function wireAgua(){ try{ Agua.wire(); }catch(e){} }
