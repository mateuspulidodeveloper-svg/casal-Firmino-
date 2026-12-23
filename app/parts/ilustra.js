/* Ilustrações originais dos lugares de pesca (sem foto de terceiros, sem direito autoral de ninguém).
   Cada cena é desenhada pelo próprio app em SVG a partir da geografia real: as ilhas aparecem na direção
   e no tamanho em que são vistas daquele ponto, com os morros dos lados, o rio na foz ou as pedras no costão. */
var Ilustra = (function(){
  /* ilhas vistas do continente: centro, largura e altura aproximadas (m) */
  var ILHAS = [
    { n: "Anchieta", la: -23.5436, lo: -45.0633, w: 3600, h: 290 }, { n: "Mar Virado", la: -23.5667, lo: -45.1562, w: 1500, h: 160 },
    { n: "Couves", la: -23.4178, lo: -44.8537, w: 1300, h: 95 }, { n: "Prumirim", la: -23.3856, lo: -44.9447, w: 800, h: 85 },
    { n: "Tamanduá", la: -23.5972, lo: -45.2880, w: 1300, h: 120 }, { n: "Ilhabela", la: -23.80, lo: -45.36, w: 22000, h: 1350 },
    { n: "Porcos", la: -23.378, lo: -44.904, w: 350, h: 45 }, { n: "Redonda", la: -23.352, lo: -44.904, w: 300, h: 50 },
    { n: "Comprida", la: -23.399, lo: -44.852, w: 550, h: 40 }, { n: "Rapada", la: -23.426, lo: -44.903, w: 220, h: 30 },
    { n: "Maranduba", la: -23.550, lo: -45.217, w: 300, h: 40 }, { n: "Cabras", la: -23.517, lo: -45.041, w: 160, h: 25 },
    { n: "Palmas", la: -23.5466, lo: -45.0288, w: 320, h: 40 }, { n: "Pescadores", la: -23.431, lo: -45.070, w: 150, h: 18 },
    { n: "Pequena", la: -23.388, lo: -44.937, w: 200, h: 30 }, { n: "Vitória", la: -23.745, lo: -45.02, w: 1800, h: 200 }
  ];
  /* cenas: ponto de vista, para onde olha (graus), tipo, morros à esquerda/direita (0 a 1) e detalhes */
  var CENAS = {
    fazenda: { la: -23.3655, lo: -44.8440, olha: 175, tipo: "foz", e: .75, d: .55, rio: "#9db39a", hora: "manha" },
    ubatumirim: { la: -23.3440, lo: -44.8860, olha: 170, tipo: "praia", e: .55, d: .7, hora: "dia", canoa: 1 },
    puruba: { la: -23.3555, lo: -44.9320, olha: 150, tipo: "praia", e: .45, d: .6, hora: "dia" },
    prumirim: { la: -23.3800, lo: -44.9575, olha: 140, tipo: "praia", e: .6, d: .5, hora: "manha" },
    itamambuca: { la: -23.4025, lo: -45.0025, olha: 135, tipo: "praia", e: .5, d: .65, hora: "dia", ondas: 1.4 },
    pereque: { la: -23.4235, lo: -45.0650, olha: 115, tipo: "praia", e: .35, d: .7, hora: "tarde", canoa: 1 },
    iperoig: { la: -23.4405, lo: -45.0710, olha: 105, tipo: "praia", e: .55, d: .45, hora: "manha", barcos: 3 },
    itagua: { la: -23.4520, lo: -45.0655, olha: 100, tipo: "praia", e: .4, d: .6, hora: "dia", barcos: 2 },
    enseada: { la: -23.4945, lo: -45.0870, olha: 185, tipo: "praia", e: .6, d: .6, hora: "dia", barcos: 1 },
    lazaro: { la: -23.5050, lo: -45.1350, olha: 190, tipo: "praia", e: .65, d: .55, hora: "tarde" },
    lagoinha: { la: -23.5245, lo: -45.2100, olha: 160, tipo: "praia", e: .5, d: .6, hora: "dia" },
    maranduba: { la: -23.5410, lo: -45.2290, olha: 165, tipo: "praia", e: .55, d: .45, hora: "manha", canoa: 1 },
    tabatinga: { la: -23.5760, lo: -45.2775, olha: 185, tipo: "praia", e: .45, d: .5, hora: "tarde" },
    couves: { la: -23.4060, lo: -44.8780, olha: 120, tipo: "ilha", alvo: "Couves", hora: "dia", barcos: 1 },
    ilhaprumirim: { la: -23.3790, lo: -44.9560, olha: 120, tipo: "ilha", alvo: "Prumirim", hora: "manha", barcos: 1 },
    marvirado: { la: -23.5410, lo: -45.1500, olha: 175, tipo: "ilha", alvo: "Mar Virado", hora: "tarde", barcos: 1 },
    pontaaguda: { la: -23.5875, lo: -45.2640, olha: 120, tipo: "costao", e: .3, d: .2, hora: "tarde" },
    sununga: { la: -23.5098, lo: -45.1320, olha: 180, tipo: "costao", e: .5, d: .3, hora: "dia" },
    toninhas: { la: -23.4875, lo: -45.0745, olha: 150, tipo: "praia", e: .5, d: .55, hora: "dia", ondas: 1.3 },
    foz_grande: { la: -23.4440, lo: -45.0650, olha: 100, tipo: "foz", e: .5, d: .45, rio: "#8c9b80", hora: "manha", barcos: 3 },
    foz_indaia: { la: -23.4170, lo: -45.0510, olha: 120, tipo: "foz", e: .3, d: .7, rio: "#8fa08a", hora: "tarde" },
    foz_acarau: { la: -23.4560, lo: -45.0590, olha: 105, tipo: "foz", e: .4, d: .55, rio: "#93a28a", hora: "dia", barcos: 1 },
    foz_itamambuca: { la: -23.3990, lo: -44.9990, olha: 135, tipo: "foz", e: .45, d: .65, rio: "#7f9e8e", hora: "manha" },
    foz_puruba: { la: -23.3520, lo: -44.9310, olha: 150, tipo: "foz", e: .45, d: .6, rio: "#9a8e6e", hora: "dia" },
    foz_ubatumirim: { la: -23.3410, lo: -44.8830, olha: 170, tipo: "foz", e: .55, d: .7, rio: "#8e9f86", hora: "dia" },
    foz_maranduba: { la: -23.5390, lo: -45.2275, olha: 165, tipo: "foz", e: .55, d: .45, rio: "#8e9a7f", hora: "tarde" },
    foz_tabatinga: { la: -23.5745, lo: -45.2780, olha: 185, tipo: "foz", e: .45, d: .5, rio: "#8a9a86", hora: "manha" }
  };
  var NOMES = [["ilhaprumirim", /ilha do prumirim/], ["couves", /couves/], ["marvirado", /mar virado/], ["pontaaguda", /ponta aguda/], ["sununga", /costao da sununga/],
    ["toninhas", /toninhas/], ["lazaro", /sununga|lazaro|domingas/], ["itamambuca", /itamambuca/], ["enseada", /enseada|saco da ribeira/], ["itagua", /itagua/],
    ["iperoig", /iperoig|cruzeiro/], ["pereque", /pereque|vermelha do norte/], ["lagoinha", /lagoinha/], ["maranduba", /maranduba/], ["tabatinga", /tabatinga/],
    ["puruba", /puruba/], ["ubatumirim", /ubatumirim/], ["fazenda", /fazenda|picinguaba/], ["prumirim", /prumirim|felix/]];
  function nrm(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function chave(x){
    if(!x) return null;
    if(typeof x === "string"){ if(CENAS[x]) return x; x = { n: x }; }
    if(x.tipo === "foz" && x.id){ var k = "foz_" + x.id.replace(/^f_/, ""); if(CENAS[k]) return k; }
    if(x.praia && CENAS[x.praia]) return x.praia;
    if(x.id && CENAS[x.id.replace(/^p_/, "")]) return x.id.replace(/^p_/, "");
    var n = nrm(x.n || x.nome || "");
    for(var i = 0; i < NOMES.length; i++) if(NOMES[i][1].test(n)) return NOMES[i][0];
    return null;
  }

  /* aleatório com semente: a mesma cena sai sempre igual */
  function rng(txt){ var h = 1779033703; for(var i = 0; i < txt.length; i++){ h = Math.imul(h ^ txt.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return function(){ h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  var W = 360, H = 200, HZ = 92;
  function f1(v){ return Math.round(v * 10) / 10; }
  /* crista de morro: pontos de x0 a x1, altura base e rugosidade */
  function crista(R, x0, x1, yBase, amp, rug, n){
    var pts = [], k = n || 24;
    for(var i = 0; i <= k; i++){ var t = i / k; pts.push([x0 + (x1 - x0) * t, 0]); }
    var esc = amp;
    for(var nivel = 1; nivel < 6; nivel++){ var per = Math.pow(2, nivel); for(var j = 0; j < pts.length; j++){ pts[j][1] += Math.sin(j / k * Math.PI * per + R() * 6.28) * esc * (R() * .5 + .5); } esc *= rug; }
    return pts.map(function(p){ return [p[0], yBase - Math.abs(p[1])]; });
  }
  function caminho(pts, fundo){ return "M" + pts.map(function(p){ return f1(p[0]) + " " + f1(p[1]); }).join(" L") + " L" + f1(pts[pts.length - 1][0]) + " " + fundo + " L" + f1(pts[0][0]) + " " + fundo + "Z"; }
  function morroLado(R, lado, alt, cores){
    if(alt <= 0) return "";
    var larg = 55 + alt * 85, topo = HZ - 10 - alt * 50, out = "";
    for(var c = 0; c < 3; c++){
      var x0 = lado < 0 ? -10 : W - larg + c * 18, x1 = lado < 0 ? larg - c * 18 : W + 10;
      var pts = crista(R, x0, x1, HZ + 3 + c * 4, 4 + alt * 6 - c, .5, 20).map(function(p){
        var t = (p[0] - x0) / (x1 - x0), u = lado < 0 ? t : 1 - t, desce = Math.pow(u, 1.25);
        return [p[0], p[1] + (topo + c * 9 - HZ) * (1 - desce)];
      });
      out += "<path d='" + caminho(pts, HZ + 14 + c * 3) + "' fill='" + cores[c] + "'/>";
    }
    /* pedras na beira d'água */
    var bx = lado < 0 ? larg * .92 : W - larg * .92;
    for(var k = 0; k < 5; k++){ var px = bx + (R() - .5) * 40 + k * (lado < 0 ? -10 : 10), pw = 6 + R() * 12, ph = 3 + R() * 6; out += "<ellipse cx='" + f1(px) + "' cy='" + f1(HZ + 8 + R() * 4) + "' rx='" + f1(pw) + "' ry='" + f1(ph) + "' fill='#2c3a3c'/>"; }
    return out;
  }
  var CEU = {
    dia: ["#5aa9e6", "#a9d8f5", "#e9f6fb", "#fff8e0"], manha: ["#4b6fa8", "#f2a97e", "#fbd49a", "#fff2c4"], tarde: ["#3d5d94", "#e98f6a", "#f6c27e", "#ffe0a8"]
  };
  /* ilhas reais no horizonte, vistas daquele ponto */
  function ilhasVistas(C, alvo){
    var out = [], fov = alvo ? 50 : 84, pxRad = W / (fov * Math.PI / 180), kx = 102200, ky = 110600;
    ILHAS.forEach(function(I){
      var dx = (I.lo - C.lo) * kx, dy = (I.la - C.la) * ky, d = Math.sqrt(dx * dx + dy * dy); if(d < 250) return;
      var az = Math.atan2(dx, dy) * 180 / Math.PI, rel = ((az - C.olha + 540) % 360) - 180;
      if(Math.abs(rel) > fov / 2 + 8) return;
      var esc = alvo === I.n ? 2.2 : 1, aw = I.w / d * pxRad * esc, ah = Math.max(2.5, (I.h - d * d / 12740000 * .5) / d * pxRad * 2.6 * esc);
      if(ah <= 0) return;
      out.push({ x: W / 2 + rel * Math.PI / 180 * pxRad, w: Math.max(6, aw), h: Math.min(alvo === I.n ? 70 : 46, ah), d: d, n: I.n });
    });
    return out.sort(function(a, b){ return b.d - a.d; });
  }
  function ilhaSvg(R, I, cor){
    var x0 = I.x - I.w / 2, x1 = I.x + I.w / 2, pts = crista(R, x0, x1, HZ, 1, .5, 14).map(function(p){ var t = (p[0] - x0) / (x1 - x0), perf = Math.pow(Math.sin(Math.PI * t), .7); return [p[0], HZ - I.h * perf * (.85 + .15 * Math.sin(t * 9 + I.d))]; });
    return "<path d='" + caminho(pts, HZ + 1.5) + "' fill='" + cor + "'/>";
  }
  function misturar(a, b, t){ var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); var c = [16, 8, 0].map(function(s){ return Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t); }); return "#" + c.map(function(v){ return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function canoa(x, y, s, cor){ return "<g transform='translate(" + f1(x) + " " + f1(y) + ") scale(" + s + ")'><path d='M-22 0 Q0 9 22 0 L19 -3 L-19 -3Z' fill='" + (cor || "#7a4b2a") + "'/><path d='M-19 -3 L19 -3' stroke='#c58a52' stroke-width='1.4'/></g>"; }
  function barco(x, y, s){ return "<g transform='translate(" + f1(x) + " " + f1(y) + ") scale(" + s + ")'><path d='M-10 0 L10 0 L7 3.5 L-8 3.5Z' fill='#f2f2ee'/><rect x='-3' y='-4' width='6' height='4' fill='#e6e6e0'/><path d='M0 -4 L0 -11' stroke='#555' stroke-width='.7'/></g>"; }
  function pescador(x, y, s){ return "<g transform='translate(" + f1(x) + " " + f1(y) + ") scale(" + s + ")' fill='#1d2426' stroke='#1d2426'><circle cx='0' cy='-23' r='3'/><path d='M-3 -19 L3 -19 L3.5 -7 L1.5 0 L-0.5 0 L0 -7 L-1.5 0 L-3.5 0 L-3 -7Z' stroke='none'/><path d='M2 -16 L9 -13' stroke-width='2' stroke-linecap='round'/><path d='M9 -13 L34 -40' stroke-width='.8' fill='none'/><path d='M34 -40 Q44 -20 46 8' stroke-width='.35' fill='none' opacity='.8'/></g>"; }

  var cache = {};
  function svg(k, op){
    op = op || {};
    var C = CENAS[k]; if(!C) return "";
    var ck = k + "|" + (op.agua || "");
    if(cache[ck]) return cache[ck];
    var R = rng(k), id = "il" + k.replace(/\W/g, ""), ceu = CEU[C.hora] || CEU.dia;
    var mar1 = "#1f7f95", mar2 = "#0f5a6e", mar0 = misturar(ceu[2], "#4fa5b5", .55);
    if(op.agua === 1){ mar1 = "#5c8a78"; mar2 = "#3f6b5b"; } else if(op.agua === 2){ mar1 = "#8a7a4e"; mar2 = "#5f5638"; }
    var h = "<svg viewBox='0 0 " + W + " " + H + "' preserveAspectRatio='xMidYMid slice' xmlns='http://www.w3.org/2000/svg'><defs>" +
      "<linearGradient id='" + id + "c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='" + ceu[0] + "'/><stop offset='.62' stop-color='" + ceu[1] + "'/><stop offset='1' stop-color='" + ceu[2] + "'/></linearGradient>" +
      "<linearGradient id='" + id + "m' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='" + mar0 + "'/><stop offset='.35' stop-color='" + mar1 + "'/><stop offset='1' stop-color='" + mar2 + "'/></linearGradient>" +
      "<linearGradient id='" + id + "a' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#efd9a7'/><stop offset='1' stop-color='#d9b47a'/></linearGradient>" +
      "<radialGradient id='" + id + "s' cx='.5' cy='.5' r='.5'><stop offset='0' stop-color='" + ceu[3] + "' stop-opacity='1'/><stop offset='.25' stop-color='" + ceu[3] + "' stop-opacity='.55'/><stop offset='1' stop-color='" + ceu[3] + "' stop-opacity='0'/></radialGradient>" +
      "</defs>";
    h += "<rect width='" + W + "' height='" + (HZ + 1) + "' fill='url(#" + id + "c)'/>";
    var sx = C.hora === "dia" ? 280 : C.hora === "manha" ? 230 : 120, sy = C.hora === "dia" ? 22 : 66;
    h += "<circle cx='" + sx + "' cy='" + sy + "' r='60' fill='url(#" + id + "s)'/><circle cx='" + sx + "' cy='" + sy + "' r='" + (C.hora === "dia" ? 9 : 12) + "' fill='" + ceu[3] + "'/>";
    for(var n = 0; n < 4; n++){ var cx = R() * W, cy = 12 + R() * 40, cw = 30 + R() * 50; h += "<ellipse cx='" + f1(cx) + "' cy='" + f1(cy) + "' rx='" + f1(cw) + "' ry='" + f1(4 + R() * 4) + "' fill='#fff' opacity='" + f1(.35 + R() * .3) + "'/>"; }
    /* serra ao fundo, bem clara (o litoral visto de longe) */
    var serra = crista(R, -10, W + 10, HZ - 2, 7, .6, 30).map(function(p){ return [p[0], p[1] - 4 - 6 * Math.abs(Math.sin(p[0] / 70 + R()))]; });
    if(C.tipo !== "ilha") h += "<path d='" + caminho(serra, HZ + 1) + "' fill='" + misturar(ceu[1], "#6f8fa0", .55) + "' opacity='.55'/>";
    ilhasVistas(C, C.alvo).forEach(function(I){ var t = Math.min(1, I.d / 25000); h += ilhaSvg(R, I, misturar(C.alvo === I.n ? "#2f6b45" : "#3f6f63", misturar(ceu[1], "#8aa6b8", .5), C.alvo === I.n ? Math.min(.5, t) : .35 + .6 * t)); });
    /* mar */
    h += "<rect y='" + HZ + "' width='" + W + "' height='" + (H - HZ) + "' fill='url(#" + id + "m)'/>";
    for(var b = 0; b < 26; b++){ var by = HZ + 3 + Math.pow(R(), 1.6) * 70, bw = 4 + (by - HZ) * .35 * R(); h += "<path d='M" + f1(R() * W) + " " + f1(by) + " h" + f1(bw) + "' stroke='#e9f7fb' stroke-width='" + f1(.4 + (by - HZ) / 90) + "' opacity='" + f1(.25 + R() * .35) + "'/>"; }
    if(C.hora !== "dia") h += "<path d='M" + (sx - 14) + " " + (HZ + 2) + " L" + (sx + 14) + " " + (HZ + 2) + " L" + (sx + 40) + " " + H + " L" + (sx - 40) + " " + H + "Z' fill='" + ceu[3] + "' opacity='.18'/>";
    for(var bb = 0; bb < (C.barcos || 0); bb++) h += barco(60 + R() * 240, HZ + 8 + R() * 16, .6 + R() * .5);
    /* morros dos lados */
    var verdes = ["#2f5a3d", "#244a32", "#1b3a27"];
    if(C.tipo !== "ilha"){ h += morroLado(R, -1, C.e || 0, verdes); h += morroLado(R, 1, C.d || 0, verdes); }
    /* primeiro plano */
    var ond = C.ondas || 1;
    if(C.tipo === "praia" || C.tipo === "foz"){
      var linha = 150 + R() * 8, areia = crista(R, -10, W + 10, linha, 2, .5, 18);
      for(var o = 0; o < 3; o++){ var oy = linha - 14 - o * 13 * ond; h += "<path d='M-10 " + f1(oy) + " Q90 " + f1(oy - 4 - R() * 4) + " 180 " + f1(oy) + " T370 " + f1(oy) + "' stroke='#fff' stroke-width='" + f1(1.6 + ond - o * .4) + "' fill='none' opacity='" + f1(.75 - o * .2) + "' stroke-linecap='round'/>"; }
      h += "<path d='" + caminho(areia.map(function(p){ return [p[0], p[1] - 5]; }), H) + "' fill='#e8f3ef' opacity='.55'/>";
      h += "<path d='" + caminho(areia, H) + "' fill='url(#" + id + "a)'/>";
      if(C.tipo === "foz"){
        var rc = op.agua === 2 ? "#8a6d3f" : op.agua === 1 ? "#8e8a62" : C.rio || "#8fa08a";
        h += "<path d='M-10 " + (H - 6) + " C60 " + (H - 12) + " 110 " + f1(linha + 18) + " 165 " + f1(linha + 2) + " C185 " + f1(linha - 4) + " 210 " + f1(linha - 10) + " 240 " + f1(linha - 14) + " L268 " + f1(linha - 14) + " C232 " + f1(linha + 2) + " 205 " + f1(linha + 16) + " 175 " + f1(linha + 26) + " C120 " + (H - 6) + " 70 " + H + " -10 " + (H + 4) + "Z' fill='" + rc + "'/>";
        h += "<path d='M30 " + (H - 8) + " C90 " + (H - 14) + " 140 " + f1(linha + 16) + " 200 " + f1(linha + 4) + "' stroke='#fff' stroke-width='.8' opacity='.35' fill='none'/>";
        h += "<ellipse cx='252' cy='" + f1(linha - 16) + "' rx='46' ry='6' fill='" + rc + "' opacity='.5'/>";
        h += pescador(282, linha + 10, 1.05);
      } else {
        if(C.canoa) h += canoa(70 + R() * 40, linha + 22 + R() * 6, 1.2);
        h += pescador(250 + R() * 40, linha + 16, 1.1);
      }
    } else if(C.tipo === "costao"){
      for(var o2 = 0; o2 < 2; o2++) h += "<path d='M-10 " + (142 - o2 * 14) + " Q120 " + (136 - o2 * 14) + " 370 " + (142 - o2 * 14) + "' stroke='#fff' stroke-width='1.4' fill='none' opacity='.5'/>";
      var pedra = crista(R, -10, W + 10, 160, 14, .5, 16);
      h += "<path d='" + caminho(pedra, H) + "' fill='#3a4446'/>";
      h += "<path d='" + caminho(pedra.map(function(p){ return [p[0], p[1] + 9]; }), H) + "' fill='#2b3335'/>";
      for(var e = 0; e < 4; e++){ var ex = 40 + R() * 280; h += "<path d='M" + f1(ex - 18) + " " + f1(150 + R() * 8) + " q18 -16 36 0' stroke='#fff' stroke-width='2.2' fill='none' opacity='.7' stroke-linecap='round'/>"; }
      h += pescador(150 + R() * 70, 150, 1.2);
    } else {
      for(var o3 = 0; o3 < 4; o3++){ var y3 = 130 + o3 * 16; h += "<path d='M-10 " + y3 + " Q90 " + (y3 - 5) + " 180 " + y3 + " T370 " + y3 + "' stroke='#e9f7fb' stroke-width='" + (1 + o3 * .4) + "' fill='none' opacity='.35'/>"; }
      h += "<g transform='translate(250 168) scale(2.1)'><path d='M-22 0 Q0 10 22 0 L19 -4 L-19 -4Z' fill='#f4f1e8'/><path d='M-19 -4 L19 -4' stroke='#2a6f8a' stroke-width='1.6'/><rect x='-6' y='-9' width='10' height='5' rx='1' fill='#e9e5da'/></g>";
      h += pescador(240, 152, 1.05);
    }
    h += "</svg>";
    return (cache[ck] = h);
  }
  function tem(x){ return !!chave(x); }
  function html(x, cls, op){
    var k = chave(x); if(!k) return "";
    return "<figure class='fl-foto il-cena " + (cls || "") + "' aria-hidden='true'>" + svg(k, op) + "<figcaption>Ilustração</figcaption></figure>";
  }
  return { chave: chave, tem: tem, svg: svg, html: html, CENAS: CENAS, ILHAS: ILHAS, ilhasVistas: function(k){ return ilhasVistas(CENAS[k], CENAS[k].alvo); } };
})();
CF.ilustra = Ilustra;
CF.fotosLugar = Ilustra;
