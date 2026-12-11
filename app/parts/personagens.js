/* =====================================================================
   Casal Firmino — ilustrações do app (versão pública, sem personagens)
   Mantém a mesma interface de antes (CFChar.um / casal / cabeca), mas
   desenha cenas do mar: varas, boias, peixe, sol/lua — nenhuma pessoa.
   Uso: CFChar.um(nome, pose, visual, cls, anim)
        CFChar.casal(cena, vs, vf, cls, anim)
        CFChar.cabeca(nome, visual, anim)   (avatar redondo com a inicial)
   ===================================================================== */
(function(){
"use strict";
var seq = 0;
var OURO = ["#fff0b8", "#f2c45a", "#d4952c"], TEAL = "#43C5B0", ESC = "#0b222b";

/* dados antigos (o registro "perfil" continua sendo aceito na sincronização) */
var PADRAO = { Stefani: { cabelo: ["#E8641C"], estiloCor: "degrade", corte: "cacheado" }, Fernando: { cabelo: ["#4a4038"], estiloCor: "degrade", corte: "careca" } };
function vis(nome, v){ var p = PADRAO[nome] || PADRAO.Fernando, o = {}; for(var k in p) o[k] = Array.isArray(p[k]) ? p[k].slice() : p[k]; if(v) for(k in v) o[k] = v[k]; return o; }

function anima(){ return !window.CF_ECONOMIA; }
function id(n){ return "cfi" + n + (++seq); }
function svg(vb, defs, body, cls){
  return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='" + vb + "'" + (cls ? " class='" + cls + "'" : "") + " stroke-linecap='round' stroke-linejoin='round'><defs>" + defs + "</defs>" + body + "</svg>";
}
function ouro(gid){ return "<linearGradient id='" + gid + "' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='" + OURO[0] + "'/><stop offset='.45' stop-color='" + OURO[1] + "'/><stop offset='1' stop-color='" + OURO[2] + "'/></linearGradient>"; }
/* sobe e desce devagar (boias, peixe) */
function boiar(g, amp, dur, atraso, a){
  if(!a) return g;
  return "<g>" + g + "<animateTransform attributeName='transform' type='translate' values='0 0;0 " + (-amp) + ";0 0' dur='" + dur + "s'" + (atraso ? " begin='" + atraso + "s'" : "") + " repeatCount='indefinite' calcMode='spline' keySplines='.45 0 .55 1;.45 0 .55 1'/></g>";
}
function ondas(y, w, cor, op, dur, a){
  var d = "M-40 " + y; for(var x = -40; x < w + 40; x += 40) d += " q10 -6 20 0 t20 0";
  var p = "<path d='" + d + "' fill='none' stroke='" + cor + "' stroke-width='2.4' opacity='" + op + "'/>";
  return a ? "<g>" + p + "<animateTransform attributeName='transform' type='translate' values='0 0;40 0' dur='" + dur + "s' repeatCount='indefinite'/></g>" : p;
}
function anzol(x, y, s, gid){
  return "<g transform='translate(" + x + " " + y + ") scale(" + s + ")' fill='none' stroke='url(#" + gid + ")' stroke-width='5'><circle cx='0' cy='-34' r='6'/><path d='M0 -28 V10 C0 26 -12 32 -21 27 C-28 23 -29 15 -27 9'/><path d='M-27 9 l-6 5 M-27 9 l6 3' stroke-width='4'/></g>";
}
function peixe(x, y, len, cor, ang){
  var h = len * 0.42;
  return "<g transform='translate(" + x + " " + y + ") rotate(" + (ang || 0) + ")'><path d='M" + (-len / 2) + " 0 Q0 " + (-h) + " " + (len / 2) + " 0 Q0 " + h + " " + (-len / 2) + " 0Z' fill='" + cor + "'/><path d='M" + (len / 2 - 2) + " 0 L" + (len / 2 + len * .28) + " " + (-h * .7) + " L" + (len / 2 + len * .28) + " " + (h * .7) + "Z' fill='" + cor + "'/><circle cx='" + (-len * .3) + "' cy='" + (-h * .15) + "' r='" + (len * .045) + "' fill='" + ESC + "'/><path d='M" + (-len * .12) + " " + (-h * .55) + " q" + (len * .1) + " " + (h * .5) + " 0 " + (h * 1.1) + "' fill='none' stroke='rgba(0,0,0,.18)' stroke-width='1.6'/></g>";
}
function coracao(x, y, s, cor){ return "<path transform='translate(" + x + " " + y + ") scale(" + s + ")' d='M0 6 C-14 -4 -10 -16 0 -9 C10 -16 14 -4 0 6Z' fill='" + (cor || "#E44B6E") + "'/>"; }
function brilhos(pts, a){
  return pts.map(function(p, i){
    var s = "<path d='M" + p[0] + " " + (p[1] - 7) + " L" + (p[0] + 2) + " " + (p[1] - 2) + " L" + (p[0] + 7) + " " + p[1] + " L" + (p[0] + 2) + " " + (p[1] + 2) + " L" + p[0] + " " + (p[1] + 7) + " L" + (p[0] - 2) + " " + (p[1] + 2) + " L" + (p[0] - 7) + " " + p[1] + " L" + (p[0] - 2) + " " + (p[1] - 2) + "Z' fill='#f2c45a'>";
    return s + (a ? "<animate attributeName='opacity' values='0;1;0' dur='1.6s' begin='" + (i * .4) + "s' repeatCount='indefinite'/>" : "") + "</path>";
  }).join("");
}
/* vara fincada na areia com a linha até a boia */
function vara(x0, y0, x1, y1, bx, by, gid, atraso, a){
  var v = "<path d='M" + x0 + " " + y0 + " L" + x1 + " " + y1 + "' stroke='url(#" + gid + ")' stroke-width='4.2'/><circle cx='" + (x0 + (x1 - x0) * .18) + "' cy='" + (y0 + (y1 - y0) * .18) + "' r='5' fill='#8d949b'/>";
  var linha = "<path d='M" + x1 + " " + y1 + " Q" + ((x1 + bx) / 2) + " " + (Math.max(y1, by) - 10) + " " + bx + " " + by + "' fill='none' stroke='rgba(232,246,244,.7)' stroke-width='1.3'/>";
  var boia = "<g><circle cx='" + bx + "' cy='" + by + "' r='5.5' fill='#e8473c'/><path d='M" + (bx - 5.5) + " " + by + " a5.5 5.5 0 0 0 11 0Z' fill='#f5f7f7'/></g>";
  return v + linha + boiar(boia, 2.6, 2.4, atraso, a);
}

/* ---------- cena grande (antes: os dois personagens) ---------- */
function cena(nome, cls, a){
  if(a === undefined) a = true; a = a && anima();
  var W = 410, ceu = id("ceu"), mar = id("mar"), au = id("ouro"), noite = nome === "esperando";
  var defs = "<linearGradient id='" + ceu + "' x1='0' y1='0' x2='0' y2='1'>" + (noite ? "<stop offset='0' stop-color='#0b1f33'/><stop offset='1' stop-color='#1d4a5e'/>" : "<stop offset='0' stop-color='#1d5d73'/><stop offset='.7' stop-color='#f0a35a'/><stop offset='1' stop-color='#f6c77c'/>") + "</linearGradient>" +
    "<linearGradient id='" + mar + "' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1f8f80'/><stop offset='1' stop-color='#0a3240'/></linearGradient>" + ouro(au);
  var b = "<rect x='0' y='10' width='" + W + "' height='270' rx='22' fill='url(#" + ceu + ")'/>";
  b += noite ? "<circle cx='320' cy='64' r='20' fill='#f5ecd0'/><circle cx='330' cy='58' r='18' fill='#0f2a40'/>" + [[60, 50], [120, 80], [210, 40], [260, 90], [370, 110]].map(function(p){ return "<circle cx='" + p[0] + "' cy='" + p[1] + "' r='1.6' fill='#fff' opacity='.8'/>"; }).join("")
             : "<circle cx='205' cy='150' r='38' fill='#ffd27a' opacity='.9'/><circle cx='205' cy='150' r='60' fill='#ffd27a' opacity='.18'/>";
  b += "<path d='M0 150 H" + W + " V280 H0Z' fill='url(#" + mar + ")'/>";
  b += ondas(170, W, "#9ff0e2", .35, 6, a) + ondas(195, W, "#9ff0e2", .22, 8, a) + ondas(222, W, "#9ff0e2", .15, 10, a);
  b += "<path d='M0 238 Q100 226 205 236 T" + W + " 232 V280 H0Z' fill='#e9d3a6'/><path d='M0 252 Q120 244 230 254 T" + W + " 250 V280 H0Z' fill='#dcc08c'/>";
  /* duas varas: o casal pescando junto */
  b += vara(96, 262, 150, 120, 196, 176, au, 0, a) + vara(316, 262, 262, 118, 224, 182, au, 1.1, a);
  if(nome === "juntos") b += boiar(coracao(205, 96, 2.2), 4, 3, 0, a);
  if(nome === "comemorando" || nome === "peixes"){
    var salto = peixe(0, 0, 54, TEAL, -28);
    b += a ? "<g transform='translate(210 150)'><g>" + salto + "<animateTransform attributeName='transform' type='translate' values='-30 30;0 -20;30 30' dur='1.8s' repeatCount='indefinite' calcMode='spline' keySplines='.2 .6 .4 1;.6 0 .8 .4'/></g></g>" : "<g transform='translate(210 140)'>" + salto + "</g>";
    b += brilhos([[150, 80], [262, 72], [205, 52]], a);
    if(nome === "peixes") b += "<g transform='translate(60 210)'>" + peixe(0, 0, 34, "#f2c45a", 8) + "</g>";
  }
  if(nome === "tchau") b += "<path d='M70 70 q8 -8 16 0 q8 -8 16 0 M300 52 q6 -6 12 0 q6 -6 12 0' fill='none' stroke='#0b222b' stroke-width='2.4'/>";
  return svg("0 10 410 270", defs, b, cls);
}

/* ---------- ilustração de um quadro (antes: um personagem) ---------- */
function um(nome, pose, v, cls, a){
  if(a === undefined) a = true; a = a && anima();
  var fundo = id("fu"), au = id("ouro");
  var defs = "<radialGradient id='" + fundo + "' cx='.5' cy='.42' r='.6'><stop offset='0' stop-color='#1d6f7c'/><stop offset='1' stop-color='#0b2a35'/></radialGradient>" + ouro(au);
  var b = "<circle cx='107' cy='147' r='104' fill='url(#" + fundo + ")'/><circle cx='107' cy='147' r='104' fill='none' stroke='url(#" + au + ")' stroke-width='3' opacity='.7'/>";
  b += ondas(206, 214, "#9ff0e2", .3, 7, a);
  if(pose === "peixe") b += boiar(peixe(107, 140, 96, nome === "Stefani" ? "#ff8a5c" : TEAL, -8), 5, 2.4, 0, a);
  else if(pose === "comemora") b += boiar(peixe(107, 140, 86, TEAL, -20), 8, 1.4, 0, a) + brilhos([[60, 92], [158, 86], [110, 62]], a);
  else if(pose === "coracao") b += boiar(coracao(107, 140, 4.4), 4, 3, 0, a);
  else if(pose === "pesca" || pose === "sentado") b += vara(52, 232, 86, 74, 150, 200, au, 0, a);
  else b += anzol(112, 156, 2.1, au);
  return svg("-6 14 226 266", defs, b, cls);
}

/* ---------- avatar redondo com a inicial ---------- */
var CORES = { Stefani: ["#ff8a5c", "#a62f3c"], Fernando: ["#f2c45a", "#8a5a20"] };
function cabeca(nome, v, a){
  var c = CORES[nome] || ["#43C5B0", "#145f70"], g = id("av"), ini = String(nome || "?").trim().charAt(0).toUpperCase() || "?";
  var defs = "<linearGradient id='" + g + "' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='" + c[0] + "'/><stop offset='1' stop-color='" + c[1] + "'/></linearGradient>";
  return svg("30 26 140 140", defs, "<circle cx='100' cy='96' r='68' fill='url(#" + g + ")'/><text x='100' y='118' text-anchor='middle' font-family='Playfair Display, Georgia, serif' font-weight='700' font-size='64' fill='#fff'>" + ini + "</text>");
}

var CFChar = {
  PADRAO: PADRAO, PALETA_CABELO: [], PELES: [], OLHOS: [], ROUPAS: [], vis: vis,
  um: um, cabeca: cabeca, casal: function(){ return ""; }, /* sem paisagem (pedido do autor) */
  peixe: function(x, y, len, ang, cor){ return peixe(x, y, len, cor || TEAL, ang); }
};
window.CFChar = CFChar;
})();
