/* =====================================================================
   PERSONAGENS DO CASAL (Stefani e Fernando) — desenhados em SVG, em
   várias poses de pesca. A aparência vem do "visual" de cada um (perfil):
   cor do cabelo (uma ou várias cores juntas), corte, olhos, óculos, roupa...
   Estilo: traço fino, sombreado suave e rosto adulto (mais sério).
   Cabelo cacheado: cada cacho tem volume (luz e sombra) e cor própria,
   então degradê e mechas seguem os fios em vez de "pintar por cima".
   Uso: CFChar.um(nome, pose, visual, cls, anim)  /  CFChar.casal(cena, vs, vf, cls, anim)
        CFChar.cabeca(nome, visual)  (avatar redondo)
   ===================================================================== */
(function(){
"use strict";
var OL = "#2a1a12"; /* contorno */
var SW = 2.2;       /* espessura do contorno */
var seq = 0;

var PADRAO = {
  Stefani: { pele: "#ECB792", cabelo: ["#E8641C"], estiloCor: "degrade", corte: "cacheado", olhos: "#7d8a5c", oculos: "gatinho", armacao: "#1d2030",
    jaqueta: "#A62F3C", camiseta: "#1d1d1f", calca: "#1f1f22", tenis: "#1b1b1b", acessorio: "nenhum", acessorioCor: "#D69A2A", sardas: true, piercing: true, colar: true, barba: "sem", sorriso: true },
  Fernando: { pele: "#CF9468", cabelo: ["#4a4038"], estiloCor: "degrade", corte: "careca", olhos: "#4a2e1e", barba: "cheia", barbaCor: "#9c958c", oculos: "redondo", armacao: "#22252b",
    jaqueta: "#B07A3F", camiseta: "#CFCECB", calca: "#5C5248", tenis: "#5E3B22", sorriso: true, acessorio: "bone", acessorioCor: "#D69A2A", sardas: false, piercing: false, colar: false }
};
var PALETA_CABELO = [["#E8641C","Laranja"],["#B5381E","Ruivo"],["#C81F2B","Vermelho"],["#FF5FA2","Rosa"],["#D9367E","Pink"],["#8E44DD","Roxo"],["#B794EB","Lilás"],["#2F6FDB","Azul"],["#4FB8F0","Azul claro"],["#25A866","Verde"],["#26BFB2","Verde-água"],["#E9BE58","Loiro"],["#F1DCA0","Platinado"],["#6B4226","Castanho"],["#3A2618","Castanho escuro"],["#1E1A18","Preto"],["#9A948C","Grisalho"],["#E6E4E0","Branco"]];
var PELES = ["#F6D7C0","#EDBE98","#D99A70","#C2875C","#A06640","#7A4A2E","#55331F"];
var OLHOS = [["#5b3a24","Castanho"],["#8a5a2b","Mel"],["#6f7a52","Verde"],["#4f7ea8","Azul"],["#1f1612","Preto"]];
var ROUPAS = ["#B3242C","#A0632A","#1d1d1f","#2F4858","#2F6FDB","#25A866","#D69A2A","#7A3FB5","#D9367E","#BEBBB6","#F2F2F2","#6B4226","#3E5A3A","#1F3A5F"];

var MUDA = { cabelo: 1, estiloCor: 1, corte: 1 };
function vis(nome, v){
  var o = {}, p = PADRAO[nome] || PADRAO.Fernando, k;
  for(k in p) o[k] = Array.isArray(p[k]) ? p[k].slice() : p[k];
  if(v && nome === "Stefani") for(k in MUDA) if(v[k] !== undefined && v[k] !== null) o[k] = v[k];
  if(!o.cabelo || !o.cabelo.length) o.cabelo = p.cabelo.slice();
  if(nome === "Stefani") o.corte = "cacheado"; /* o cabelo dela é cacheado de verdade */
  return o;
}
function rgb(hex){ var n = parseInt(String(hex).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function hex(c){ return "#" + c.map(function(v){ v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
function escurece(h, f){ var c = rgb(h); f = f || 0.75; return hex([c[0]*f, c[1]*f, c[2]*f]); }
function clareia(h, f){ var c = rgb(h); f = f || 0.3; return hex([c[0] + (255-c[0])*f, c[1] + (255-c[1])*f, c[2] + (255-c[2])*f]); }
function mistura(a, b, t){ var x = rgb(a), y = rgb(b); return hex([x[0] + (y[0]-x[0])*t, x[1] + (y[1]-x[1])*t, x[2] + (y[2]-x[2])*t]); }

/* ---------- gradientes (volume) ---------- */
function Ctx(){ this.defs = []; this.cache = {}; }
Ctx.prototype.bola = function(cor){ /* luz em cima à esquerda, sombra embaixo: usado nos cachos */
  var k = "b" + cor; if(this.cache[k]) return this.cache[k];
  var id = "cfb" + (++seq);
  this.defs.push("<radialGradient id='" + id + "' cx='.36' cy='.3' r='.78'><stop offset='0' stop-color='" + clareia(cor, 0.32) + "'/><stop offset='.5' stop-color='" + cor + "'/><stop offset='1' stop-color='" + escurece(cor, 0.68) + "'/></radialGradient>");
  return (this.cache[k] = "url(#" + id + ")");
};
Ctx.prototype.pano = function(cor){ /* roupa: laterais mais escuras */
  var k = "p" + cor; if(this.cache[k]) return this.cache[k];
  var id = "cfp" + (++seq);
  this.defs.push("<linearGradient id='" + id + "' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='" + escurece(cor, 0.78) + "'/><stop offset='.3' stop-color='" + cor + "'/><stop offset='.7' stop-color='" + clareia(cor, 0.06) + "'/><stop offset='1' stop-color='" + escurece(cor, 0.8) + "'/></linearGradient>");
  return (this.cache[k] = "url(#" + id + ")");
};
Ctx.prototype.pele = function(cor){
  var k = "s" + cor; if(this.cache[k]) return this.cache[k];
  var id = "cfs" + (++seq);
  this.defs.push("<radialGradient id='" + id + "' cx='.42' cy='.38' r='.7'><stop offset='0' stop-color='" + clareia(cor, 0.12) + "'/><stop offset='.75' stop-color='" + cor + "'/><stop offset='1' stop-color='" + escurece(cor, 0.88) + "'/></radialGradient>");
  return (this.cache[k] = "url(#" + id + ")");
};
/* cabelo liso/rabo: degradê de cima para baixo ou mechas em fios verticais */
Ctx.prototype.cabeloPlano = function(v){
  var c = v.cabelo; if(c.length === 1) return c[0];
  var id = "cfh" + (++seq), st = "";
  if(v.estiloCor === "mechas"){
    var n = c.length, w = 100 / n;
    c.forEach(function(col, i){ st += "<stop offset='" + (i*w) + "%' stop-color='" + col + "'/><stop offset='" + ((i+1)*w - 1) + "%' stop-color='" + col + "'/>"; });
    this.defs.push("<linearGradient id='" + id + "' gradientUnits='userSpaceOnUse' x1='0' y1='0' x2='" + (11*n) + "' y2='3' spreadMethod='repeat'>" + st + "</linearGradient>");
  }else{
    st = c.map(function(col, i){ return "<stop offset='" + Math.round(i / (c.length-1) * 100) + "%' stop-color='" + col + "'/>"; }).join("");
    this.defs.push("<linearGradient id='" + id + "' gradientUnits='userSpaceOnUse' x1='100' y1='40' x2='100' y2='186'>" + st + "</linearGradient>");
  }
  return "url(#" + id + ")";
};

/* cor de um cacho: degradê pela altura; mechas por "fios" (setores ao redor da cabeça) */
function corCacho(v, x, y){
  var c = v.cabelo, n = c.length;
  if(n === 1) return c[0];
  if(v.estiloCor === "mechas"){
    var a = Math.atan2(y - 96, x - 100) * 180 / Math.PI + 180, setor = Math.floor(a / (360 / (n * 3)));
    return c[setor % n];
  }
  var t = Math.max(0, Math.min(1, (y - 40) / 140)) * (n - 1), i = Math.min(n - 2, Math.floor(t));
  return mistura(c[i], c[i + 1], t - i);
}
/* um cacho = massa de cabelo; o contorno é desenhado por baixo de todos, então só aparece na borda de fora */
function contorno(L){ return L.map(function(p){ return "<circle cx='" + p[0].toFixed(1) + "' cy='" + p[1].toFixed(1) + "' r='" + (p[2] + 2.2).toFixed(1) + "' fill='" + OL + "'/>"; }).join(""); }
function massa(v, L){ return L.map(function(p){ return "<circle cx='" + p[0].toFixed(1) + "' cy='" + p[1].toFixed(1) + "' r='" + p[2].toFixed(1) + "' fill='" + corCacho(v, p[0], p[1]) + "'/>"; }).join(""); }
/* fios cacheados por cima: um "S" escuro (sombra) e um claro (brilho) na cor daquele fio */
function fios(v, L, fino){
  var o = "";
  L.forEach(function(p, i){
    var x = p[0], y = p[1], r = p[2] * 0.62, cor = corCacho(v, x, y), s = i % 2 ? 1 : -1;
    var d = "M" + (x - r).toFixed(1) + " " + (y - r * 0.3).toFixed(1) + " q" + (r * 0.5).toFixed(1) + " " + (-r * 0.9 * s).toFixed(1) + " " + r.toFixed(1) + " " + (-r * 0.1).toFixed(1) + " t" + r.toFixed(1) + " " + (r * 0.3).toFixed(1);
    var d2 = "M" + (x - r * 0.8).toFixed(1) + " " + (y + r * 0.5).toFixed(1) + " q" + (r * 0.6).toFixed(1) + " " + (r * 0.7 * s).toFixed(1) + " " + (r * 1.2).toFixed(1) + " " + (r * 0.1).toFixed(1) + " t" + (r * 0.6).toFixed(1) + " " + (-r * 0.4).toFixed(1);
    o += "<path d='" + d + "' fill='none' stroke='" + escurece(cor, 0.62) + "' stroke-width='" + (fino ? 1.5 : 1.9) + "' stroke-linecap='round'/>";
    o += "<path d='" + d2 + "' fill='none' stroke='" + clareia(cor, 0.35) + "' stroke-width='" + (fino ? 1.2 : 1.5) + "' stroke-linecap='round' opacity='.85'/>";
  });
  return o;
}
function sombraCabelo(ctx, cx, cy, rx, ry){
  var id = "cfsh" + (++seq);
  ctx.defs.push("<radialGradient id='" + id + "' cx='.45' cy='.32' r='.68'><stop offset='0' stop-color='#fff' stop-opacity='.16'/><stop offset='.55' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.32'/></radialGradient>");
  return "<ellipse cx='" + cx + "' cy='" + cy + "' rx='" + rx + "' ry='" + ry + "' fill='url(#" + id + ")'/>";
}
function anel(lista, cx, cy, rx, ry, a0, a1, n, r){
  for(var i=0;i<n;i++){
    var a = (a0 + (a1 - a0) * i / Math.max(1, n - 1)) * Math.PI / 180;
    lista.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r * (0.86 + 0.24 * (((i * 7) % 5) / 4))]);
  }
}
function cabeloAtras(ctx, v){
  var o = "";
  if(v.corte === "cacheado"){
    var L = [];
    anel(L, 100, 108, 64, 64, 155, 385, 22, 20);       /* volta grande */
    anel(L, 100, 152, 54, 22, 15, 165, 8, 17);          /* volume nos ombros */
    anel(L, 100, 100, 44, 44, 180, 360, 9, 22);         /* miolo */
    L.push([100, 112, 40], [76, 130, 26], [124, 130, 26]);
    o += contorno(L) + massa(v, L) + sombraCabelo(ctx, 100, 112, 70, 72);
    o += fios(v, L.filter(function(p){ return p[2] < 30; }), false);
    return o;
  }
  var hp = ctx.cabeloPlano(v);
  if(v.corte === "rabo") return "<path d='M138 66 Q184 78 176 150 Q170 178 150 190 Q160 150 146 110Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M150 90 Q166 120 160 170 M158 84 Q174 116 170 160' stroke='rgba(0,0,0,.2)' stroke-width='1.6' fill='none'/>";
  if(v.corte === "liso") return "<path d='M52 96 Q48 40 100 40 Q152 40 148 96 L154 178 Q128 188 100 186 Q72 188 46 178Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M58 120 L56 176 M66 116 L66 180 M142 120 L144 176 M134 116 L134 180' stroke='rgba(0,0,0,.18)' stroke-width='1.6'/>";
  if(v.corte === "curto") return "<path d='M52 96 Q48 40 100 40 Q152 40 148 96 L150 134 Q100 142 50 134Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='" + SW + "'/>";
  return "";
}
function cabeloFrente(ctx, v){
  if(v.corte === "cacheado"){
    var L = [];
    anel(L, 100, 80, 44, 27, 196, 344, 10, 12.5);       /* franja de cachos */
    var lados = [[59, 114, 12], [141, 114, 12], [56, 132, 11], [144, 132, 11]]; /* caindo ao lado do rosto */
    return contorno(L) + massa(v, L) + fios(v, L, true) + contorno(lados) + massa(v, lados) + fios(v, lados, true);
  }
  var hp = ctx.cabeloPlano(v);
  if(v.corte === "rabo") return "<path d='M56 92 Q58 50 100 48 Q142 50 144 92 Q132 70 112 66 Q96 74 78 68 Q64 74 56 92Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M80 56 Q96 50 120 58' stroke='rgba(255,255,255,.3)' stroke-width='2' fill='none'/>";
  if(v.corte === "liso") return "<path d='M54 94 Q56 48 100 46 Q144 48 146 94 Q130 66 108 62 Q98 76 78 70 Q62 76 54 94Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M76 54 Q98 46 124 56' stroke='rgba(255,255,255,.3)' stroke-width='2' fill='none'/>";
  if(v.corte === "curto") return "<path d='M54 94 Q56 48 100 46 Q144 48 146 94 Q124 64 100 64 Q76 64 54 94Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='" + SW + "'/>";
  var c1 = v.cabelo[0];
  if(v.corte === "raspado") return "<path d='M56 90 Q58 50 100 48 Q142 50 144 90 Q100 72 56 90Z' fill='" + c1 + "' opacity='.5'/>";
  if(v.corte === "topete") return "<path d='M56 90 Q54 46 96 38 Q120 30 140 48 Q150 64 144 90 Q126 62 100 60 Q76 62 56 90Z' fill='" + ctx.bola(c1) + "' stroke='" + OL + "' stroke-width='" + SW + "'/>";
  return "";
}

/* ---------- rosto (traço adulto, olhos com íris) ---------- */
function rosto(ctx, v, boca){
  var o = "", pd = escurece(v.pele, 0.8), careca = v.corte === "careca" || v.corte === "raspado";
  if(v.corte !== "cacheado" && v.corte !== "liso") o += "<ellipse cx='56' cy='102' rx='8' ry='10' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='" + SW + "'/><ellipse cx='144' cy='102' rx='8' ry='10' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M54 98 q3 4 0 8 M146 98 q-3 4 0 8' stroke='" + pd + "' stroke-width='1.6' fill='none'/>";
  /* rosto um pouco mais oval (adulto) */
  /* Stefani: rosto mais fino, queixo definido; Fernando: mais comprido */
  o += (v.barba === "sem" ? "<path d='M57.5 92 Q57 50 100 50 Q143 50 142.5 92 Q142 122 128 137 Q113 151 100 151 Q87 151 72 137 Q58 122 57.5 92Z'" : "<path d='M56 92 Q56 50 100 50 Q144 50 144 92 Q144 128 120 140 Q100 148 80 140 Q56 128 56 92Z'") + " fill='" + ctx.pele(v.pele) + "' stroke='" + OL + "' stroke-width='" + SW + "'/>";
  if(careca && v.acessorio !== "bone" && v.acessorio !== "chapeu") o += "<ellipse cx='86' cy='64' rx='14' ry='6' fill='#fff' opacity='.28' transform='rotate(-18 86 64)'/>";
  if(careca && v.barba !== "sem") o += "<path d='M57 88 Q59 102 62 112 M143 88 Q141 102 138 112' stroke='" + (v.barbaCor || "#8f8a83") + "' stroke-width='5' fill='none' opacity='.45' stroke-linecap='round'/>";
  /* sombra do cabelo/boné na testa */
  if(v.corte === "cacheado" || v.acessorio === "bone" || v.acessorio === "chapeu") o += "<path d='M60 84 Q100 70 140 84 Q100 78 60 90Z' fill='" + pd + "' opacity='.25'/>";
  var bx = v.barba === "sem" ? 3 : 0;
  o += "<ellipse cx='" + (75 + bx) + "' cy='116' rx='6.4' ry='3.4' fill='#e98d7e' opacity='.18'/><ellipse cx='" + (125 - bx) + "' cy='116' rx='6.4' ry='3.4' fill='#e98d7e' opacity='.18'/>";
  if(v.barba === "sem") o += "<path d='M66 121 Q72 133 84 141 M134 121 Q128 133 116 141' stroke='" + pd + "' stroke-width='1.2' fill='none' opacity='.28'/>";
  if(v.sardas) [[73,110],[77.5,113],[81,109],[119,109],[122.5,113],[127,110],[97,108],[103,108]].forEach(function(p){ o += "<circle cx='" + p[0] + "' cy='" + p[1] + "' r='1.05' fill='#a95a36' opacity='.55'/>"; });
  /* barba */
  if(v.barba === "cheia" || v.barba === "curta"){
    var bc = v.barbaCor || "#8f8a83", baixo = v.barba === "cheia" ? 150 : 140;
    var gb = "cfbb" + (++seq);
    ctx.defs.push("<linearGradient id='" + gb + "' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='" + escurece(bc, 0.55) + "'/><stop offset='.45' stop-color='" + escurece(bc, 0.8) + "'/><stop offset='1' stop-color='" + clareia(bc, 0.25) + "'/></linearGradient>");
    /* barba e bigode numa peça só: sobe pelos lados da boca até embaixo do nariz */
    o += "<path d='M57 100 Q58 " + (baixo - 10) + " 100 " + baixo + " Q142 " + (baixo - 10) + " 143 100 Q140 110 129 113 Q118 107.5 106 109.5 Q100 111 94 109.5 Q82 107.5 71 113 Q60 110 57 100Z' fill='url(#" + gb + ")' stroke='" + OL + "' stroke-width='" + (SW - 0.2) + "' stroke-linejoin='round'/>";
    var t = ""; for(var i=0;i<14;i++){ var x = 66 + i * 5, y = 124 + Math.sin(i) * 3 + (i > 3 && i < 11 ? 8 : 0); t += "M" + x + " " + y + " l" + (i % 2 ? 1 : -1) + " 5 "; }
    o += "<path d='" + t + "' stroke='" + escurece(bc, 0.62) + "' stroke-width='1.2' stroke-linecap='round' opacity='.6'/>";
    /* bigode: mais escuro, desce pelos cantos da boca e se funde com a barba (sem contorno separado) */
    o += "<path d='M79 117 Q89 108.6 100 111.2 Q111 108.6 121 117 Q125 123 123 129 Q116 120.5 100 120.5 Q84 120.5 77 129 Q75 123 79 117Z' fill='" + escurece(bc, 0.6) + "' opacity='.92'/><path d='M84 114.6 l2.2 2.4 M88.5 112.6 l1.8 2.8 M93 111.6 l1.2 3 M107 111.6 l-1.2 3 M111.5 112.6 l-1.8 2.8 M116 114.6 l-2.2 2.4 M80 121 l1.6 3 M120 121 l-1.6 3' stroke='" + clareia(bc, 0.25) + "' stroke-width='1' opacity='.7' stroke-linecap='round'/>";
  }
  /* olhos: Stefani de olhos abertos (verdes); Fernando apertando os olhos no sorriso, como na foto */
  var olhos = "";
  [83, 117].forEach(function(x, i){
    var dx = i ? -0.6 : 0.6;
    if(v.barba !== "sem"){
      olhos += "<ellipse cx='" + x + "' cy='99' rx='7' ry='3.8' fill='#fbf8f4'/>" + olhar("<circle cx='" + (x + dx) + "' cy='99.4' r='3.6' fill='" + v.olhos + "'/><circle cx='" + (x + dx) + "' cy='99.4' r='1.8' fill='#140d09'/><circle cx='" + (x + 1.4) + "' cy='98.2' r='1' fill='#fff'/>", 1.1, 9.4);
      olhos += "<path d='M" + (x - 8) + " 99 Q" + x + " 92.6 " + (x + 8) + " 98.4' fill='none' stroke='" + OL + "' stroke-width='2.8' stroke-linecap='round'/>";
      olhos += "<path d='M" + (x - 7) + " 101.6 Q" + x + " 104.6 " + (x + 7) + " 101.4' fill='" + v.pele + "' stroke='" + pd + "' stroke-width='1.3'/>";
    }else{
      olhos += "<ellipse cx='" + x + "' cy='98' rx='7.4' ry='5.6' fill='#fbf8f4'/>";
      olhos += olhar("<circle cx='" + (x + dx) + "' cy='98.6' r='4.6' fill='" + v.olhos + "'/><circle cx='" + (x + dx) + "' cy='98.6' r='4.6' fill='none' stroke='" + escurece(v.olhos, 0.6) + "' stroke-width='.9'/><circle cx='" + (x + dx) + "' cy='98.6' r='2.1' fill='#140d09'/><circle cx='" + (x + 1.6) + "' cy='96.8' r='1.3' fill='#fff'/>", 1.6, 7.8);
      olhos += "<path d='M" + (x - 8) + " 98 Q" + x + " 90.4 " + (x + 8) + " 97.6' fill='none' stroke='" + OL + "' stroke-width='2.5' stroke-linecap='round'/>";
      olhos += "<path d='M" + (i ? x + 8 : x - 8) + " " + (i ? 97.6 : 98) + " l" + (i ? 3.6 : -3.6) + " -2.8' stroke='" + OL + "' stroke-width='1.9' stroke-linecap='round'/>";
      olhos += "<path d='M" + (x - 6) + " 102.4 Q" + x + " 104.8 " + (x + 6) + " 102.4' fill='none' stroke='" + pd + "' stroke-width='1.1' opacity='.8'/>";
    }
  });
  o += piscar(olhos, v.barba !== "sem" ? 99 : 98, v.barba !== "sem" ? 5.6 : 4.4, v.barba !== "sem" ? 1.9 : 0, v);
  var sob = v.barba !== "sem" ? escurece(v.barbaCor || "#555", 0.6) : (v.corte === "cacheado" || v.cabelo.length ? escurece(v.cabelo[0], 0.55) : OL);
  var sobr = "<path d='M74 87 Q83 83 91 86 M109 86 Q117 83 126 87' stroke='" + sob + "' stroke-width='3' fill='none' stroke-linecap='round'/>";
  var dHum = v.barba === "sem" ? 26 : 31;
  o += ANIMAR ? "<g>" + sobr + "<animateTransform attributeName='transform' type='translate' values='0 0;0 0;0 -1.8;0 -1.8;0 0;0 0;0 -1.2;0 0;0 0' keyTimes='0;.66;.69;.75;.79;.9;.92;.95;1' dur='" + dHum + "s' repeatCount='indefinite' calcMode='spline' keySplines='" + suave(8) + "'/></g>" : sobr;
  /* nariz e piercing */
  o += "<path d='M98.4 100 Q97 106 95.6 109' stroke='" + pd + "' stroke-width='1.4' fill='none' stroke-linecap='round' opacity='.7'/><path d='M94.6 108.6 Q96 112.4 100 112.2 Q104 112.4 105.4 108.6' stroke='" + escurece(v.pele, 0.68) + "' stroke-width='1.8' fill='none' stroke-linecap='round'/><ellipse cx='100' cy='109' rx='3.6' ry='2.2' fill='#fff' opacity='.18'/>";
  if(v.piercing) o += "<circle cx='95.4' cy='110.4' r='2.1' fill='none' stroke='#d7dbe0' stroke-width='1.2'/>";
  /* boca: sorriso calmo; aberta só nas poses de alegria */
  var sorriso = "<path d='M84 117.4 Q100 135 116 117.4 Q100 121.6 84 117.4Z' fill='#6e2a20' stroke='" + OL + "' stroke-width='1.8' stroke-linejoin='round'/>" +
    "<path d='M86.2 118.4 Q100 122.6 113.8 118.4 L112.6 122.6 Q100 126.4 87.4 122.6Z' fill='#fbfaf6'/><path d='M93 119.6 v4.4 M100 120.4 v5 M107 119.6 v4.4' stroke='#e2ddd3' stroke-width='.8'/>" +
    "<path d='M90 128 Q100 133.6 110 128' fill='none' stroke='" + (v.barba !== "sem" ? escurece(v.barbaCor, 0.7) : "#c96f6a") + "' stroke-width='1.6' opacity='.7'/>" +
    (v.barba === "sem" ? "<path d='M80 114 q-2 4 0 8 M120 114 q2 4 0 8' stroke='" + pd + "' stroke-width='1.4' fill='none' opacity='.7'/>" : "");
  var calma = v.barba === "sem"
    ? "<path d='M91 121.4 Q100 123.2 109 121.4 Q100 127.4 91 121.4Z' fill='#c86a62' opacity='.7'/><path d='M90 121.2 Q100 123.6 110 121.2' fill='none' stroke='#8d3a30' stroke-width='2.1' stroke-linecap='round'/>"
    : "<path d='M90.5 123 Q100 124.2 109.5 123' fill='none' stroke='#4e2620' stroke-width='2.2' stroke-linecap='round'/><path d='M94 127 Q100 128.4 106 127' fill='none' stroke='" + escurece(v.barbaCor || "#888", 0.5) + "' stroke-width='1.4' opacity='.8'/>";
  var leve = v.barba === "sem"
    ? "<path d='M89 120 Q100 127.6 111 120 Q100 130 89 120Z' fill='#c86a62' opacity='.75'/><path d='M88 119.6 Q100 126.6 112 119.6' fill='none' stroke='#8d3a30' stroke-width='2.1' stroke-linecap='round'/><path d='M86.4 118.4 q-1.2 1.6 0 3 M113.6 118.4 q1.2 1.6 0 3' stroke='" + pd + "' stroke-width='1.1' fill='none' opacity='.6'/>"
    : "<path d='M89.5 121.6 Q100 127.4 110.5 121.6' fill='none' stroke='#4e2620' stroke-width='2.2' stroke-linecap='round'/><path d='M94 127.6 Q100 129.6 106 127.6' fill='none' stroke='" + escurece(v.barbaCor || "#888", 0.5) + "' stroke-width='1.4' opacity='.8'/>";
  if(boca === "aberta") o += sorriso;
  else if(ANIMAR){
    /* fica sereno quase o tempo todo; de vez em quando um sorriso leve, de boca fechada */
    var kt = "0;.68;.71;.8;.83;1", sp = "keySplines='" + suave(5) + "' calcMode='spline'";
    o += "<g class='bc-normal'><g>" + calma + "<animate attributeName='opacity' values='1;1;0;0;1;1' keyTimes='" + kt + "' " + sp + " dur='" + dHum + "s' repeatCount='indefinite'/></g>" +
      "<g opacity='0'>" + leve + "<animate attributeName='opacity' values='0;0;1;1;0;0' keyTimes='" + kt + "' " + sp + " dur='" + dHum + "s' repeatCount='indefinite'/></g></g>";
    /* sorriso aberto só quando tocam no personagem */
    o += "<g class='bc-toque'>" + sorriso + "</g>";
  }
  else o += calma;
  /* óculos com brilho na lente */
  var a = v.armacao || "#2b1a10", lente = "<path d='M%X1 93 l6 -3' stroke='#fff' stroke-width='1.8' opacity='.55' stroke-linecap='round'/>";
  if(v.oculos === "gatinho") o += "<path d='M64 89 Q81 85 95 89.5 Q96.5 101 90 106.5 Q78 110 68.5 104.5 Q62 97 64 89Z M136 89 Q119 85 105 89.5 Q103.5 101 110 106.5 Q122 110 131.5 104.5 Q138 97 136 89Z' fill='rgba(255,255,255,.1)' stroke='#6b4426' stroke-width='3.4' stroke-linejoin='round'/>" +
    "<path d='M70 104 l2 1 M77 107 l2 0 M85 106.5 l2 -1 M91 103 l1 -2 M130 104 l-2 1 M123 107 l-2 0 M115 106.5 l-2 -1 M109 103 l-1 -2' stroke='#2b1a10' stroke-width='1.6' stroke-linecap='round'/>" +
    "<path d='M62.6 91 Q64 87 69 86.4 Q81 84.6 95.6 89.4 M137.4 91 Q136 87 131 86.4 Q119 84.6 104.4 89.4' fill='none' stroke='" + a + "' stroke-width='4.4' stroke-linecap='round'/><path d='M95 92 Q100 89.5 105 92' stroke='" + a + "' stroke-width='3' fill='none'/><path d='M63 89 L57 85 M137 89 L143 85' stroke='" + a + "' stroke-width='3.6' stroke-linecap='round'/><circle cx='67' cy='91.5' r='1.2' fill='#D9AE45'/><circle cx='133' cy='91.5' r='1.2' fill='#D9AE45'/>" + lente.replace("%X1", 72) + lente.replace("%X1", 110);
  else if(v.oculos === "redondo") o += "<circle cx='83' cy='98' r='12.8' fill='rgba(255,255,255,.1)' stroke='" + a + "' stroke-width='3.8'/><circle cx='117' cy='98' r='12.8' fill='rgba(255,255,255,.1)' stroke='" + a + "' stroke-width='3.8'/><path d='M95.5 96 Q100 93.5 104.5 96 M70.5 96 L57 92 M129.5 96 L143 92' stroke='" + a + "' stroke-width='2.8' fill='none' stroke-linecap='round'/>" + lente.replace("%X1", 75) + lente.replace("%X1", 109);
  else if(v.oculos === "sol") o += "<path d='M65 90 L95 90 Q96 104 87 107 Q73 109 67 102Z M135 90 L105 90 Q104 104 113 107 Q127 109 133 102Z' fill='#1b1f24' stroke='" + OL + "' stroke-width='2'/><path d='M95 92 Q100 89.5 105 92' stroke='" + OL + "' stroke-width='2.6' fill='none'/>" + lente.replace("%X1", 71) + lente.replace("%X1", 111);
  return o;
}

/* ---------- boné, chapéu, viseira ---------- */
function acessorio(ctx, v){
  var c = v.acessorioCor || "#D69A2A", cd = escurece(c, 0.8);
  if(v.acessorio === "bone") return "<g transform='translate(0 -10)'><path d='M54 92 Q50 44 100 40 Q150 44 146 92 Q100 82 54 92Z' fill='" + ctx.bola(c) + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M100 41 L100 84 M77 48 Q73 66 73 86 M123 48 Q127 66 127 86' stroke='" + cd + "' stroke-width='1.4' fill='none'/><circle cx='100' cy='40.5' r='4.6' fill='" + c + "' stroke='" + OL + "' stroke-width='1.8'/>" +
    "<path d='M48 94 Q100 74 152 94 Q158 104 148 106 Q100 88 52 106 Q42 104 48 94Z' fill='" + cd + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M56 100 Q100 84 144 100' stroke='" + escurece(c, 0.65) + "' stroke-width='1.2' fill='none' stroke-dasharray='2 3'/>" +
    "<g transform='translate(100 64)'><path d='M-12 0 Q-4 -7 6 0 Q-4 7 -12 0Z M6 0 L12 -5 L12 5Z' fill='#1f2a44'/><circle cx='-6.5' cy='-.8' r='1.1' fill='" + c + "'/></g></g>";
  if(v.acessorio === "chapeu") return "<g transform='translate(0 -6)'><path d='M60 80 Q62 40 100 40 Q138 40 140 80Z' fill='" + ctx.bola(c) + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M60 74 L140 74' stroke='" + escurece(c, 0.65) + "' stroke-width='5'/><ellipse cx='100' cy='82' rx='60' ry='11' fill='" + cd + "' stroke='" + OL + "' stroke-width='" + SW + "'/></g>";
  if(v.acessorio === "viseira") return "<path d='M56 76 Q100 62 144 76 L144 84 Q100 70 56 84Z' fill='" + c + "' stroke='" + OL + "' stroke-width='2'/><path d='M60 82 Q100 66 140 82 Q150 92 140 94 Q100 80 60 94 Q50 92 60 82Z' fill='" + cd + "' stroke='" + OL + "' stroke-width='2'/>";
  return "";
}

/* ---------- corpo, braços, pernas ---------- */
function corpo(ctx, v, mulher){
  var o = "", j = v.jaqueta, jd = escurece(j, 0.78), jp = ctx.pano(j);
  o += "<path d='M90 134 L110 134 L111 150 L89 150Z' fill='" + escurece(v.pele, 0.86) + "' stroke='" + OL + "' stroke-width='" + SW + "'/>";
  o += "<path d='M68 156 Q68 144 100 144 Q132 144 132 156 L134 214 L66 214Z' fill='" + ctx.pano(v.camiseta) + "' stroke='" + OL + "' stroke-width='" + SW + "'/>";
  if(mulher){
    /* estampa da camiseta (retrato em cinza, como na camiseta dela) */
    o += "<rect x='86' y='158' width='28' height='32' rx='3' fill='#7d7d7d' opacity='.55'/><ellipse cx='100' cy='170' rx='6' ry='7.4' fill='#cfcfcf' opacity='.75'/><path d='M91 188 Q100 176 109 188Z' fill='#cfcfcf' opacity='.6'/>";
  }else{
    o += "<path d='M86 148 Q100 156 114 148' stroke='" + escurece(v.camiseta, 0.78) + "' stroke-width='1.6' fill='none'/>";
  }
  if(v.colar) o += "<path d='M87 146 Q100 162 113 146' fill='none' stroke='#8a6a1e' stroke-width='3.4' stroke-dasharray='3.2 1.4'/><path d='M87 146 Q100 162 113 146' fill='none' stroke='#E8C35A' stroke-width='2' stroke-dasharray='3.2 1.4'/>";
  /* jaqueta aberta com lapelas */
  o += "<path d='M64 156 Q66 144 88 142 L92 168 L88 216 L62 214Z' fill='" + jp + "' stroke='" + OL + "' stroke-width='" + SW + "' stroke-linejoin='round'/>";
  o += "<path d='M136 156 Q134 144 112 142 L108 168 L112 216 L138 214Z' fill='" + jp + "' stroke='" + OL + "' stroke-width='" + SW + "' stroke-linejoin='round'/>";
  o += "<path d='M88 142 L79 160 L92 168Z M112 142 L121 160 L108 168Z' fill='" + jd + "' stroke='" + OL + "' stroke-width='1.8' stroke-linejoin='round'/>";
  if(mulher){ /* veludo cotelê: riscas finas */
    var r = ""; for(var x = 68; x < 88; x += 4) r += "M" + x + " 170 L" + (x - 1) + " 210 "; for(var x2 = 116; x2 < 136; x2 += 4) r += "M" + x2 + " 170 L" + (x2 + 1) + " 210 ";
    o += "<path d='" + r + "' stroke='" + jd + "' stroke-width='1' opacity='.6'/>";
    o += "<rect x='67' y='194' width='15' height='9' rx='2' fill='" + jd + "' stroke='" + OL + "' stroke-width='1.4'/><rect x='118' y='194' width='15' height='9' rx='2' fill='" + jd + "' stroke='" + OL + "' stroke-width='1.4'/>";
  }else{
    o += "<path d='M68 170 h15 v12 h-15Z M117 170 h15 v12 h-15Z' fill='" + jd + "' stroke='" + OL + "' stroke-width='1.4'/><path d='M68 170 h15 l-2 4 h-11Z M117 170 h15 l-2 4 h-11Z' fill='" + escurece(j, 0.66) + "'/>";
    o += "<path d='M73 196 L79 206 M127 196 L121 206' stroke='" + jd + "' stroke-width='1.6'/>";
  }
  o += "<circle cx='90' cy='184' r='1.7' fill='" + escurece(j, 0.5) + "'/><circle cx='90' cy='200' r='1.7' fill='" + escurece(j, 0.5) + "'/><path d='M64 210 L88 212 M112 212 L136 210' stroke='" + jd + "' stroke-width='1.4'/>";
  return o;
}
function pernas(ctx, v, sentado){
  var p = v.calca, t = v.tenis, pp = ctx.pano(p), sola = mistura(t, "#ffffff", 0.85);
  if(sentado){
    return "<rect x='54' y='214' width='92' height='48' rx='7' fill='" + ctx.pano("#2F6FDB") + "' stroke='" + OL + "' stroke-width='" + SW + "'/><rect x='54' y='214' width='92' height='13' rx='6' fill='#eef2f4' stroke='" + OL + "' stroke-width='" + SW + "'/><rect x='88' y='238' width='24' height='5' rx='2.5' fill='#eef2f4'/>" +
      "<path d='M70 206 L136 206 L140 226 L70 226Z' fill='" + pp + "' stroke='" + OL + "' stroke-width='" + SW + "' stroke-linejoin='round'/><path d='M124 222 L146 222 L148 256 L128 256Z M104 222 L126 222 L126 256 L106 256Z' fill='" + pp + "' stroke='" + OL + "' stroke-width='" + SW + "' stroke-linejoin='round'/>" +
      "<path d='M102 254 Q102 266 116 266 L132 266 Q134 256 126 254Z M126 254 Q126 266 140 266 L156 266 Q158 256 148 254Z' fill='" + t + "' stroke='" + OL + "' stroke-width='" + SW + "'/><path d='M104 263 L131 263 M128 263 L155 263' stroke='" + sola + "' stroke-width='2.2'/>";
  }
  return "<path d='M70 212 L99 212 L98 254 L74 254Z' fill='" + pp + "' stroke='" + OL + "' stroke-width='" + SW + "' stroke-linejoin='round'/><path d='M101 212 L130 212 L126 254 L102 254Z' fill='" + pp + "' stroke='" + OL + "' stroke-width='" + SW + "' stroke-linejoin='round'/>" +
    "<path d='M86 214 L86 236 M114 214 L114 236 M74 248 L98 248 M102 248 L126 248' stroke='" + escurece(p, 0.68) + "' stroke-width='1.2'/>" +
    "<path d='M70 254 Q68 268 86 268 L100 268 Q101 256 96 254Z M130 254 Q132 268 114 268 L100 268 Q99 256 104 254Z' fill='" + t + "' stroke='" + OL + "' stroke-width='" + SW + "' stroke-linejoin='round'/>" +
    "<path d='M72 264.5 L98 264.5 M102 264.5 L128 264.5' stroke='" + sola + "' stroke-width='2.4'/><path d='M80 258 l6 0 M114 258 l6 0' stroke='" + sola + "' stroke-width='1.2' opacity='.8'/>";
}
function braco(ctx, v, pts, lado){
  var d = "M" + pts[0][0] + " " + pts[0][1] + " Q" + pts[1][0] + " " + pts[1][1] + " " + pts[2][0] + " " + pts[2][1];
  var h = pts[2], pol = lado < 0 ? -1 : 1;
  return "<path d='" + d + "' fill='none' stroke='" + OL + "' stroke-width='19' stroke-linecap='round'/><path d='" + d + "' fill='none' stroke='" + v.jaqueta + "' stroke-width='14.6' stroke-linecap='round'/>" +
    "<path d='" + d + "' fill='none' stroke='" + escurece(v.jaqueta, 0.82) + "' stroke-width='4' stroke-linecap='round' transform='translate(" + (2 * pol) + " 2)' opacity='.5'/>" +
    "<circle cx='" + h[0] + "' cy='" + h[1] + "' r='8.6' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='" + SW + "'/><ellipse cx='" + (h[0] - 6 * pol) + "' cy='" + (h[1] - 3) + "' rx='3.4' ry='4.2' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='1.6'/>";
}
function peixe(x, y, len, ang, cor){
  cor = cor || "#9fbfcc";
  var id = "cff" + (++seq);
  return "<defs><linearGradient id='" + id + "' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='" + escurece(cor, 0.7) + "'/><stop offset='.45' stop-color='" + cor + "'/><stop offset='1' stop-color='#f4f7f7'/></linearGradient></defs>" +
    "<g transform='translate(" + x + " " + y + ") rotate(" + ang + ")'>" +
    "<path d='M" + (len*0.36) + " 0 L" + (len*0.6) + " -" + (len*0.2) + " Q" + (len*0.54) + " 0 " + (len*0.6) + " " + (len*0.2) + "Z' fill='" + escurece(cor, 0.8) + "' stroke='" + OL + "' stroke-width='1.8' stroke-linejoin='round'/>" +
    "<path d='M-" + (len*0.42) + " 0 Q-" + (len*0.2) + " -" + (len*0.24) + " " + (len*0.14) + " -" + (len*0.17) + " Q" + (len*0.36) + " -" + (len*0.08) + " " + (len*0.4) + " 0 Q" + (len*0.36) + " " + (len*0.08) + " " + (len*0.14) + " " + (len*0.15) + " Q-" + (len*0.2) + " " + (len*0.22) + " -" + (len*0.42) + " 0Z' fill='url(#" + id + ")' stroke='" + OL + "' stroke-width='1.9'/>" +
    "<path d='M-" + (len*0.04) + " -" + (len*0.17) + " Q" + (len*0.1) + " -" + (len*0.3) + " " + (len*0.22) + " -" + (len*0.12) + "' fill='" + escurece(cor, 0.8) + "' stroke='" + OL + "' stroke-width='1.5'/>" +
    "<path d='M-" + (len*0.26) + " -" + (len*0.01) + " L" + (len*0.36) + " " + (len*0.01) + "' stroke='" + escurece(cor, 0.55) + "' stroke-width='1.1' opacity='.7'/>" +
    "<path d='M-" + (len*0.27) + " -" + (len*0.1) + " Q-" + (len*0.2) + " 0 -" + (len*0.27) + " " + (len*0.1) + "' stroke='" + OL + "' stroke-width='1.2' fill='none' opacity='.6'/>" +
    "<circle cx='-" + (len*0.33) + "' cy='-" + (len*0.035) + "' r='" + (len*0.035) + "' fill='#fff' stroke='" + OL + "' stroke-width='1'/><circle cx='-" + (len*0.33) + "' cy='-" + (len*0.035) + "' r='" + (len*0.017) + "' fill='" + OL + "'/></g>";
}
function coracao(x, y, s, cor){ return "<path transform='translate(" + x + " " + y + ") scale(" + s + ")' d='M0 6 C-14 -4 -10 -16 0 -9 C10 -16 14 -4 0 6Z' fill='" + (cor || "#E44B6E") + "' stroke='" + OL + "' stroke-width='" + (1.8 / s) + "'/>"; }
function vara(x1, y1, x2, y2, linhaAte){
  var o = "<path d='M" + x1 + " " + y1 + " L" + x2 + " " + y2 + "' stroke='" + OL + "' stroke-width='5' stroke-linecap='round'/><path d='M" + x1 + " " + y1 + " L" + x2 + " " + y2 + "' stroke='#3c4650' stroke-width='2.6' stroke-linecap='round'/>";
  /* cabo de cortiça e passadores da linha */
  var dx = (x2 - x1), dy = (y2 - y1);
  o += "<path d='M" + x1 + " " + y1 + " L" + (x1 + dx * 0.12) + " " + (y1 + dy * 0.12) + "' stroke='#b9874e' stroke-width='5.4' stroke-linecap='round'/>";
  [0.4, 0.62, 0.82].forEach(function(t){ o += "<circle cx='" + (x1 + dx * t) + "' cy='" + (y1 + dy * t) + "' r='1.8' fill='none' stroke='#c9ccd0' stroke-width='1.1'/>"; });
  if(linhaAte) o += "<path d='M" + x2 + " " + y2 + " Q" + (linhaAte[0] + 6) + " " + ((y2 + linhaAte[1]) / 2) + " " + linhaAte[0] + " " + linhaAte[1] + "' stroke='#e8f3f3' stroke-width='1.1' fill='none' opacity='.85'/>";
  return o;
}
function molinete(x, y){ return "<circle cx='" + x + "' cy='" + y + "' r='6.4' fill='#8d949b' stroke='" + OL + "' stroke-width='1.8'/><circle cx='" + x + "' cy='" + y + "' r='2.4' fill='#5c636a'/><path d='M" + x + " " + y + " l7 4' stroke='" + OL + "' stroke-width='1.8' stroke-linecap='round'/>"; }

/* poses: ombro, cotovelo e mão; extras desenhados por cima */
var OMBRO_E = [68, 156], OMBRO_D = [132, 156];
var POSES = {
  neutro:   { e: [[60,186],[62,210]], d: [[140,186],[138,210]] },
  tchau:    { e: [[60,186],[62,210]], d: [[158,140],[166,106]] },
  pesca:    { e: [[82,192],[110,196]], d: [[138,184],[124,190]], extra: function(){ return vara(96, 222, 196, 36, [214, 280]) + molinete(116, 198); }, frente: true },
  peixe:    { e: [[54,184],[72,198]], d: [[162,144],[164,112]], boca: "aberta", extra: function(v){ return "<path d='M164 112 L166 124' stroke='" + OL + "' stroke-width='1.6'/>" + peixe(168, 162, 74, 90, v.peixeCor); } },
  comemora: { e: [[46,132],[42,100]], d: [[154,132],[158,100]], boca: "aberta" },
  coracao:  { e: [[78,196],[94,200]], d: [[122,196],[106,200]], extra: function(){ return coracao(100, 196, 1.2); }, frente: true },
  sentado:  { e: [[82,190],[110,192]], d: [[138,182],[124,186]], sentado: true, extra: function(){ return vara(98, 214, 196, 30, [212, 280]) + molinete(116, 194); }, frente: true }
};

/* piscar: os olhos fecham rapidinho de tempos em tempos (cada um no seu ritmo) */
var ANIMAR = true;
function piscar(olhos, cy, dur, atraso){
  if(!ANIMAR) return olhos;
  return "<g transform='translate(0 " + cy + ")'><g><animateTransform attributeName='transform' type='scale' values='1 1;1 1;1 .08;1 1;1 1;1 .08;1 1' keyTimes='0;.8;.83;.86;.94;.96;1' dur='" + dur + "s' begin='" + atraso + "s' repeatCount='indefinite'/><g transform='translate(0 -" + cy + ")'>" + olhos + "</g></g></g>";
}
/* curva suave (entra e sai devagar) para cada trecho da animação */
function suave(n){ var a = []; for(var i=0;i<n;i++) a.push(".42 0 .58 1"); return a.join(";"); }
/* gira um grupo em volta de (cx, cy) seguindo uma lista de ângulos */
function girar(g, angs, tempos, dur, cx, cy, atraso){
  if(!ANIMAR) return g;
  var vals = angs.map(function(a){ return a + " " + cx + " " + cy; }).join(";");
  return "<g>" + g + "<animateTransform attributeName='transform' type='rotate' values='" + vals + "' keyTimes='" + tempos.join(";") + "' dur='" + dur + "s'" + (atraso ? " begin='" + atraso + "s'" : "") + " repeatCount='indefinite' calcMode='spline' keySplines='" + suave(angs.length - 1) + "'/></g>";
}
/* olhar: de vez em quando a íris vai para um lado, depois para o outro, e volta */
function olhar(g, d, dur){
  if(!ANIMAR) return g;
  return "<g>" + g + "<animateTransform attributeName='transform' type='translate' values='0 0;0 0;" + d + " 0;" + d + " 0;0 0;0 0;" + (-d * 0.8) + " .3;" + (-d * 0.8) + " .3;0 0' keyTimes='0;.18;.23;.42;.47;.64;.69;.84;1' dur='" + dur + "s' repeatCount='indefinite' calcMode='spline' keySplines='" + suave(8) + "'/></g>";
}
/* cabeça: às vezes inclina um pouco (como quem olha a linha ou o outro) */
function cabecaMov(g, mulher){
  return mulher ? girar(g, [0, 0, -2.6, -2.6, 0, 0, 1.6, 1.6, 0], [0, .3, .37, .52, .59, .74, .8, .9, 1], 11.5, 100, 146)
                : girar(g, [0, 0, 2.2, 2.2, 0, 0, -1.4, -1.4, 0], [0, .22, .3, .46, .54, .7, .76, .88, 1], 13.7, 100, 146);
}
/* vara: balança leve com a maré e, de vez em quando, dá uma fisgada */
function varaMov(g, cx, cy, atraso){
  return girar(g, [0, -1, 0, .8, 0, 0, -3.6, .6, 0], [0, .16, .32, .48, .64, .84, .87, .92, 1], 9.6, cx, cy, atraso);
}
function respirar(g, dur){
  if(!ANIMAR) return g;
  return "<g>" + g + "<animateTransform attributeName='transform' type='translate' values='0 0;0 -1.1;0 0' dur='" + dur + "s' repeatCount='indefinite' calcMode='spline' keySplines='.45 0 .55 1;.45 0 .55 1'/></g>";
}
/* movimento leve do cabelo (só onde o desenho fica grande) */
function balanco(g, amp, dur, cx, cy){
  return "<g>" + g + "<animateTransform attributeName='transform' type='rotate' values='" + (-amp) + " " + cx + " " + cy + ";" + amp + " " + cx + " " + cy + ";" + (-amp) + " " + cx + " " + cy + "' dur='" + dur + "s' repeatCount='indefinite' calcMode='spline' keySplines='.45 0 .55 1;.45 0 .55 1'/></g>";
}
function corpoSvg(nome, pose, v, anim){
  v = vis(nome, v);
  if(anim === undefined) anim = true;
  if(window.CF_ECONOMIA) anim = false; /* modo economia: personagens parados */
  ANIMAR = !!anim;
  var ctx = new Ctx(), P = POSES[pose] || POSES.neutro, mulher = nome === "Stefani";
  var o = "<ellipse cx='100' cy='270' rx='" + (P.sentado ? 64 : 46) + "' ry='6' fill='rgba(0,0,0,.22)'/>";
  var atras = cabeloAtras(ctx, v), cima = "";
  cima += anim && atras ? cabecaMov(balanco(atras, 1.4, 4.2, 100, 70), mulher) : atras;
  o += pernas(ctx, v, P.sentado);
  var bd = braco(ctx, v, [OMBRO_D, P.d[0], P.d[1]], 1), be = braco(ctx, v, [OMBRO_E, P.e[0], P.e[1]], -1);
  if(anim && pose === "tchau") bd = girar(bd, [0, -9, 2, -9, 0, 0], [0, .1, .2, .3, .42, 1], 3.2, 132, 156, mulher ? 0 : 0.7);
  if(anim && pose === "comemora"){ be = girar(be, [0, 4, 0, 4, 0], [0, .25, .5, .75, 1], 1.6, 68, 156); bd = girar(bd, [0, -4, 0, -4, 0], [0, .25, .5, .75, 1], 1.6, 132, 156); }
  var bracos = be + bd;
  if(!P.frente) cima += bracos;
  cima += corpo(ctx, v, mulher);
  var frente = cabeloFrente(ctx, v), cab = rosto(ctx, v, P.boca) + (anim && frente ? balanco(frente, 0.8, 3.6, 100, 60) : frente) + acessorio(ctx, v);
  cima += anim ? cabecaMov(cab, mulher) : cab;
  if(P.frente) cima += bracos;
  if(P.extra){
    var ex = P.extra(v);
    if(anim && (pose === "pesca" || pose === "sentado")) ex = varaMov(ex, pose === "pesca" ? 96 : 98, pose === "pesca" ? 222 : 214, mulher ? 0 : 3.1);
    else if(anim && pose === "peixe") ex = girar(ex, [-4, 4, -4], [0, .5, 1], 2.2, 165, 114);
    cima += ex;
  }
  o += anim ? girar(respirar(cima, mulher ? 3.4 : 3.9), [0, 0, .7, .7, 0, 0, -.5, -.5, 0], [0, .2, .28, .45, .53, .7, .77, .9, 1], mulher ? 14.3 : 16.9, 100, 268, mulher ? 0 : 2.2) : respirar(cima, 3.6);
  /* comemorando: pulinhos de alegria */
  if(anim && pose === "comemora") o = "<g>" + o + "<animateTransform attributeName='transform' type='translate' values='0 0;0 -7;0 0;0 0' keyTimes='0;.28;.56;1' dur='1.6s' repeatCount='indefinite' calcMode='spline' keySplines='.3 0 .6 1;.4 0 .7 1;0 0 1 1'/></g>";
  ANIMAR = true;
  return { defs: ctx.defs.join(""), g: "<g class='cf-pessoa' data-quem='" + nome + "'>" + o + "</g>" };
}
function wrap(defs, body, vb, cls){
  return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='" + vb + "'" + (cls ? " class='" + cls + "'" : "") + " stroke-linecap='round'>" + (defs ? "<defs>" + defs + "</defs>" : "") + body + "</svg>";
}

var CFChar = {
  PADRAO: PADRAO, PALETA_CABELO: PALETA_CABELO, PELES: PELES, OLHOS: OLHOS, ROUPAS: ROUPAS, vis: vis,
  um: function(nome, pose, v, cls, anim){ var c = corpoSvg(nome, pose, v, anim); return wrap(c.defs, c.g, "-6 14 226 266", cls); },
  cabeca: function(nome, v, anim){ var c = corpoSvg(nome, "neutro", v, anim); return wrap(c.defs, c.g, "30 26 140 140"); },
  peixe: peixe,
  /* cenas com os dois (Stefani à esquerda, Fernando à direita) */
  casal: function(cena, vs, vf, cls, anim){
    var mapa = { juntos: ["coracao","neutro"], pescando: ["pesca","pesca"], comemorando: ["comemora","peixe"], esperando: ["sentado","sentado"], tchau: ["tchau","tchau"], peixes: ["peixe","peixe"] };
    var p = mapa[cena] || mapa.juntos;
    var a = corpoSvg("Stefani", p[0], vs, anim), b = corpoSvg("Fernando", p[1], vf, anim);
    var espelhaF = cena === "tchau" || cena === "comemorando" || cena === "peixes" || cena === "juntos";
    var body = "<g transform='translate(14 0)'>" + a.g + "</g>" +
      "<g transform='" + (espelhaF ? "translate(400 0) scale(-1 1)" : "translate(196 0)") + "'>" + b.g + "</g>";
    if(cena === "comemorando") body += "<path d='M30 40 l6 -10 M48 30 l0 -12 M370 40 l-6 -10 M352 30 l0 -12' stroke='#e6b84a' stroke-width='3.4' stroke-linecap='round'/>";
    return wrap(a.defs + b.defs, body, "0 10 410 270", cls);
  }
};
window.CFChar = CFChar;
})();
