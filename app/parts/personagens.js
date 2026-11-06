/* =====================================================================
   PERSONAGENS DO CASAL (Stefani e Fernando) — desenhados em SVG, em
   várias poses de pesca. A aparência vem do "visual" de cada um (perfil),
   que pode ser mudado no app: cor do cabelo (uma ou várias cores juntas),
   corte, óculos, roupa, boné...
   Uso: CFChar.um(nome, pose, visual)  /  CFChar.casal(cena, visualSte, visualFer)
        CFChar.cabeca(nome, visual)  (avatar redondo)
   ===================================================================== */
(function(){
"use strict";
var OL = "#3b2416"; /* contorno */
var seq = 0;

var PADRAO = {
  Stefani: { pele: "#F1C29B", cabelo: ["#F26B1D"], estiloCor: "degrade", corte: "cacheado", oculos: "gatinho", armacao: "#3a2214",
    jaqueta: "#C8262E", camiseta: "#1d1d1f", calca: "#1f1f22", tenis: "#1b1b1b", acessorio: "nenhum", acessorioCor: "#E0A030", sardas: true, piercing: true, colar: true },
  Fernando: { pele: "#E3A57C", cabelo: ["#4a4038"], estiloCor: "degrade", corte: "careca", barba: "cheia", barbaCor: "#9a948c", oculos: "redondo", armacao: "#1f2430",
    jaqueta: "#A8682C", camiseta: "#C9C6C2", calca: "#8A5A34", tenis: "#6B4226", acessorio: "bone", acessorioCor: "#E0A030", sardas: false, piercing: false, colar: false }
};
var PALETA_CABELO = [["#F26B1D","Laranja"],["#B5381E","Ruivo"],["#D2232A","Vermelho"],["#FF5FA2","Rosa"],["#E83E8C","Pink"],["#8E44DD","Roxo"],["#C59CF2","Lilás"],["#2F7BEB","Azul"],["#57C7FF","Azul claro"],["#2FBF71","Verde"],["#33D1C4","Verde-água"],["#F2C661","Loiro"],["#F7E3A1","Platinado"],["#6B4226","Castanho"],["#1E1A18","Preto"],["#9A948C","Grisalho"],["#EDEDED","Branco"]];
var PELES = ["#F8D9C2","#F1C29B","#E3A57C","#C98A5E","#A86A43","#7A4A2E","#55331F"];
var ROUPAS = ["#C8262E","#A8682C","#1d1d1f","#2F4858","#2F7BEB","#2FBF71","#E0A030","#8E44DD","#FF5FA2","#C9C6C2","#F2F2F2","#6B4226"];

function vis(nome, v){ var o = {}, p = PADRAO[nome] || PADRAO.Fernando, k; for(k in p) o[k] = p[k]; if(v) for(k in v) if(v[k] !== undefined && v[k] !== null) o[k] = v[k]; if(!o.cabelo || !o.cabelo.length) o.cabelo = p.cabelo; return o; }
function escurece(hex, f){ var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; f = f || 0.75; return "rgb(" + Math.round(r*f) + "," + Math.round(g*f) + "," + Math.round(b*f) + ")"; }

/* ---------- cabelo: uma cor, degradê ou mechas ---------- */
function hairPaint(v, defs){
  var c = v.cabelo;
  if(c.length === 1) return c[0];
  var id = "cfh" + (++seq);
  if(v.estiloCor === "mechas"){
    var st = "", n = c.length, w = 100 / n;
    c.forEach(function(col, i){ st += "<stop offset='" + (i*w) + "%' stop-color='" + col + "'/><stop offset='" + ((i+1)*w) + "%' stop-color='" + col + "'/>"; });
    defs.push("<linearGradient id='" + id + "' gradientUnits='userSpaceOnUse' x1='0' y1='0' x2='" + (14*n) + "' y2='" + (10*n) + "' spreadMethod='repeat'>" + st + "</linearGradient>");
  }else{
    var s2 = c.map(function(col, i){ return "<stop offset='" + Math.round(i / (c.length-1) * 100) + "%' stop-color='" + col + "'/>"; }).join("");
    defs.push("<linearGradient id='" + id + "' gradientUnits='userSpaceOnUse' x1='100' y1='30' x2='100' y2='190'>" + s2 + "</linearGradient>");
  }
  return "url(#" + id + ")";
}

/* cachos: muitas bolinhas formam a nuvem de cabelo */
function cachos(cx, cy, rx, ry, a0, a1, n, r, fill){
  var o = "";
  for(var i=0;i<n;i++){
    var a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180;
    var x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, rr = r * (0.82 + 0.3 * ((i * 37) % 10) / 10);
    o += "<circle cx='" + x.toFixed(1) + "' cy='" + y.toFixed(1) + "' r='" + rr.toFixed(1) + "' fill='" + fill + "' stroke='" + OL + "' stroke-width='2.6'/>";
  }
  return o;
}
function espirais(pts){
  return pts.map(function(p){ return "<path d='M" + p[0] + " " + p[1] + " q4 -5 8 0 q-2 6 -7 3' fill='none' stroke='rgba(0,0,0,.22)' stroke-width='2' stroke-linecap='round'/>"; }).join("");
}

function hairBack(v, hp){
  if(v.corte === "cacheado") return cachos(100, 104, 64, 66, 140, 400, 17, 21, hp) + "<ellipse cx='100' cy='100' rx='60' ry='62' fill='" + hp + "'/>" +
    cachos(100, 150, 54, 26, 10, 170, 7, 17, hp) + "<ellipse cx='100' cy='122' rx='54' ry='40' fill='" + hp + "'/>";
  if(v.corte === "rabo") return "<path d='M140 70 Q186 80 176 150 Q170 176 150 186 Q160 150 146 110Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='3'/>" + cachos(166, 150, 12, 26, 60, 300, 6, 11, hp);
  if(v.corte === "liso") return "<path d='M52 96 Q48 40 100 40 Q152 40 148 96 L154 176 Q128 186 100 184 Q72 186 46 176Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='3'/>";
  if(v.corte === "curto") return "<path d='M52 96 Q48 40 100 40 Q152 40 148 96 L150 132 Q100 140 50 132Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='3'/>";
  return "";
}
function hairFront(v, hp){
  if(v.corte === "cacheado") return cachos(100, 76, 44, 30, 195, 345, 8, 13, hp) + espirais([[70,66],[92,58],[112,60],[130,68],[56,104],[140,110],[60,140],[136,146]]);
  if(v.corte === "rabo") return "<path d='M56 92 Q58 50 100 48 Q142 50 144 92 Q132 70 112 66 Q96 74 78 68 Q64 74 56 92Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='3'/>" + espirais([[84,62],[110,60]]);
  if(v.corte === "liso") return "<path d='M54 94 Q56 48 100 46 Q144 48 146 94 Q130 66 108 62 Q98 76 78 70 Q62 76 54 94Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='3'/>";
  if(v.corte === "curto") return "<path d='M54 94 Q56 48 100 46 Q144 48 146 94 Q124 64 100 64 Q76 64 54 94Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='3'/>";
  if(v.corte === "raspado") return "<path d='M56 90 Q58 50 100 48 Q142 50 144 90 Q100 70 56 90Z' fill='" + hp + "' opacity='.55'/>";
  if(v.corte === "topete") return "<path d='M56 90 Q54 46 96 38 Q120 30 140 48 Q150 64 144 90 Q126 62 100 60 Q76 62 56 90Z' fill='" + hp + "' stroke='" + OL + "' stroke-width='3'/>";
  return "";
}

/* ---------- rosto ---------- */
function rosto(v, boca){
  var o = "";
  /* orelhas (só aparecem sem cabelo volumoso) */
  if(v.corte !== "cacheado" && v.corte !== "liso") o += "<circle cx='55' cy='100' r='9' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='3'/><circle cx='145' cy='100' r='9' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='3'/>";
  o += "<circle cx='100' cy='96' r='45' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='3'/>";
  if(v.corte === "careca" && v.acessorio !== "bone" && v.acessorio !== "chapeu") o += "<ellipse cx='88' cy='66' rx='14' ry='7' fill='#fff' opacity='.35' transform='rotate(-20 88 66)'/>";
  if(v.corte === "careca") o += "<path d='M57 90 Q60 104 62 112' stroke='" + (v.barbaCor || "#9a948c") + "' stroke-width='5' fill='none' opacity='.55' stroke-linecap='round'/><path d='M143 90 Q140 104 138 112' stroke='" + (v.barbaCor || "#9a948c") + "' stroke-width='5' fill='none' opacity='.55' stroke-linecap='round'/>";
  /* bochechas, sardas */
  o += "<ellipse cx='74' cy='114' rx='8' ry='4.5' fill='#ff8a7a' opacity='.4'/><ellipse cx='126' cy='114' rx='8' ry='4.5' fill='#ff8a7a' opacity='.4'/>";
  if(v.sardas) [[70,108],[75,111],[79,107],[121,107],[125,111],[130,108]].forEach(function(p){ o += "<circle cx='" + p[0] + "' cy='" + p[1] + "' r='1.3' fill='#b0613d' opacity='.7'/>"; });
  /* barba */
  if(v.barba === "cheia" || v.barba === "curta"){
    var bc = v.barbaCor || "#9a948c", baixo = v.barba === "cheia" ? 150 : 138;
    o += "<path d='M56 98 Q56 " + (baixo - 8) + " 100 " + baixo + " Q144 " + (baixo - 8) + " 144 98 Q140 118 128 120 Q100 128 72 120 Q60 118 56 98Z' fill='" + bc + "' stroke='" + OL + "' stroke-width='2.6'/>";
    o += "<path d='M80 130 l3 6 M94 136 l1 6 M108 136 l-1 6 M120 130 l-3 6 M70 120 l2 5 M130 120 l-2 5' stroke='" + escurece(bc, 0.7) + "' stroke-width='1.6' stroke-linecap='round'/>";
    o += "<path d='M84 112 Q100 104 116 112 Q108 117 100 114 Q92 117 84 112Z' fill='" + bc + "' stroke='" + OL + "' stroke-width='2'/>";
  }
  /* olhos */
  [82, 118].forEach(function(x, i){
    o += "<ellipse cx='" + x + "' cy='96' rx='7' ry='8.5' fill='#4a2c1a'/><circle cx='" + (x - 2.4) + "' cy='92.5' r='2.6' fill='#fff'/><circle cx='" + (x + 2.6) + "' cy='99' r='1.2' fill='#fff' opacity='.8'/>";
    if(v.corte !== "careca" && v.barba !== "cheia") o += "<path d='M" + (i ? x + 6 : x - 6) + " 90 l" + (i ? 5 : -5) + " -4' stroke='" + OL + "' stroke-width='2.4' stroke-linecap='round'/>";
  });
  o += "<path d='M74 82 Q82 78 90 81 M110 81 Q118 78 126 82' stroke='" + OL + "' stroke-width='2.6' fill='none' stroke-linecap='round'/>";
  /* nariz e piercing */
  o += "<path d='M97 106 Q100 109 103 106' stroke='#b06a4a' stroke-width='2.2' fill='none' stroke-linecap='round'/>";
  if(v.piercing) o += "<circle cx='95.5' cy='107' r='2.3' fill='none' stroke='#c9ccd2' stroke-width='1.3'/>";
  /* boca */
  if(boca === "aberta") o += "<path d='M86 116 Q100 134 114 116 Z' fill='#7a2e22' stroke='" + OL + "' stroke-width='2.4' stroke-linejoin='round'/><path d='M88 117 Q100 121 112 117 L111 120 Q100 123 89 120Z' fill='#fff'/><ellipse cx='100' cy='126' rx='6' ry='3' fill='#e0796b'/>";
  else o += "<path d='M83 114 Q100 134 117 114 Q100 120 83 114Z' fill='#fff' stroke='" + OL + "' stroke-width='2.6' stroke-linejoin='round'/><path d='M88 122 Q100 128 112 122' stroke='#e8b4a8' stroke-width='1.6' fill='none'/>";
  /* óculos */
  var a = v.armacao || "#2b1a10";
  if(v.oculos === "gatinho") o += "<path d='M64 88 Q80 84 94 88 Q96 100 90 106 Q78 110 68 104 Q62 96 64 88Z M136 88 Q120 84 106 88 Q104 100 110 106 Q122 110 132 104 Q138 96 136 88Z' fill='rgba(255,255,255,.14)' stroke='" + a + "' stroke-width='4.4' stroke-linejoin='round'/><path d='M94 92 Q100 89 106 92' stroke='" + a + "' stroke-width='3.4' fill='none'/><path d='M64 88 L58 84 M136 88 L142 84' stroke='" + a + "' stroke-width='4' stroke-linecap='round'/><circle cx='66' cy='90' r='1.4' fill='#E2B33C'/><circle cx='134' cy='90' r='1.4' fill='#E2B33C'/>";
  else if(v.oculos === "redondo") o += "<circle cx='82' cy='97' r='13' fill='rgba(255,255,255,.12)' stroke='" + a + "' stroke-width='3.6'/><circle cx='118' cy='97' r='13' fill='rgba(255,255,255,.12)' stroke='" + a + "' stroke-width='3.6'/><path d='M95 95 Q100 92 105 95 M69 95 L56 92 M131 95 L144 92' stroke='" + a + "' stroke-width='3' fill='none' stroke-linecap='round'/>";
  else if(v.oculos === "sol") o += "<path d='M64 88 L94 88 Q95 104 86 107 Q72 109 66 102Z M136 88 L106 88 Q105 104 114 107 Q128 109 134 102Z' fill='#1b1f24' stroke='" + OL + "' stroke-width='2.6'/><path d='M94 91 Q100 88 106 91' stroke='" + OL + "' stroke-width='3' fill='none'/><path d='M70 92 l8 0' stroke='#fff' opacity='.5' stroke-width='2'/>";
  return o;
}

/* ---------- boné, chapéu, viseira ---------- */
function acessorio(v){
  var c = v.acessorioCor || "#E0A030";
  if(v.acessorio === "bone") return "<g transform='translate(0 -10)'><path d='M54 92 Q50 44 100 40 Q150 44 146 92 Q100 82 54 92Z' fill='" + c + "' stroke='" + OL + "' stroke-width='3'/><path d='M100 41 L100 84 M76 48 Q72 66 72 86 M124 48 Q128 66 128 86' stroke='" + escurece(c, 0.78) + "' stroke-width='1.8' fill='none'/><circle cx='100' cy='40' r='5' fill='" + c + "' stroke='" + OL + "' stroke-width='2.4'/>" +
    "<path d='M48 94 Q100 74 152 94 Q158 104 148 106 Q100 88 52 106 Q42 104 48 94Z' fill='" + escurece(c, 0.88) + "' stroke='" + OL + "' stroke-width='3'/>" +
    "<g transform='translate(100 64)'><path d='M-13 0 Q-4 -8 7 0 Q-4 8 -13 0Z M7 0 L14 -6 L14 6Z' fill='#1f2a44'/><circle cx='-7' cy='-1' r='1.3' fill='" + c + "'/></g></g>";
  if(v.acessorio === "chapeu") return "<g transform='translate(0 -6)'><path d='M60 80 Q62 40 100 40 Q138 40 140 80Z' fill='" + c + "' stroke='" + OL + "' stroke-width='3'/><path d='M60 74 L140 74' stroke='" + escurece(c, 0.7) + "' stroke-width='5'/><ellipse cx='100' cy='82' rx='60' ry='11' fill='" + escurece(c, 0.9) + "' stroke='" + OL + "' stroke-width='3'/></g>";
  if(v.acessorio === "viseira") return "<path d='M56 76 Q100 62 144 76 L144 84 Q100 70 56 84Z' fill='" + c + "' stroke='" + OL + "' stroke-width='2.6'/><path d='M60 82 Q100 66 140 82 Q150 92 140 94 Q100 80 60 94 Q50 92 60 82Z' fill='" + escurece(c, 0.85) + "' stroke='" + OL + "' stroke-width='2.6'/>";
  return "";
}

/* ---------- corpo, braços, pernas ---------- */
function corpo(v, mulher){
  var o = "", j = v.jaqueta, jd = escurece(j, 0.8);
  o += "<rect x='91' y='136' width='18' height='12' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='2.6'/>";
  o += "<path d='M68 156 Q68 144 100 144 Q132 144 132 156 L134 214 L66 214Z' fill='" + v.camiseta + "' stroke='" + OL + "' stroke-width='3'/>";
  if(mulher){
    o += "<rect x='86' y='160' width='28' height='30' rx='5' fill='#8e8e8e' opacity='.7'/><circle cx='100' cy='172' r='7' fill='#d6d6d6' opacity='.7'/>";
  }
  if(v.colar) o += "<path d='M88 146 Q100 160 112 146' fill='none' stroke='#E2B33C' stroke-width='2.4' stroke-dasharray='3 2'/>";
  o += "<path d='M64 156 Q66 144 88 142 L92 166 L88 216 L62 214Z' fill='" + j + "' stroke='" + OL + "' stroke-width='3' stroke-linejoin='round'/>";
  o += "<path d='M136 156 Q134 144 112 142 L108 166 L112 216 L138 214Z' fill='" + j + "' stroke='" + OL + "' stroke-width='3' stroke-linejoin='round'/>";
  o += "<path d='M88 142 L80 160 L92 166Z M112 142 L120 160 L108 166Z' fill='" + jd + "' stroke='" + OL + "' stroke-width='2.4' stroke-linejoin='round'/>";
  if(!mulher) o += "<rect x='68' y='170' width='15' height='12' rx='2' fill='" + jd + "' stroke='" + OL + "' stroke-width='2'/><rect x='117' y='170' width='15' height='12' rx='2' fill='" + jd + "' stroke='" + OL + "' stroke-width='2'/>";
  else o += "<rect x='67' y='192' width='16' height='10' rx='2' fill='" + jd + "' stroke='" + OL + "' stroke-width='2'/><rect x='117' y='192' width='16' height='10' rx='2' fill='" + jd + "' stroke='" + OL + "' stroke-width='2'/>";
  o += "<circle cx='90' cy='184' r='2' fill='" + OL + "'/><circle cx='90' cy='200' r='2' fill='" + OL + "'/>";
  return o;
}
function pernas(v, sentado){
  var p = v.calca, t = v.tenis;
  if(sentado){
    return "<rect x='54' y='214' width='92' height='48' rx='8' fill='#2F7BEB' stroke='" + OL + "' stroke-width='3'/><rect x='54' y='214' width='92' height='14' rx='6' fill='#f2f2f2' stroke='" + OL + "' stroke-width='3'/><rect x='88' y='238' width='24' height='6' rx='3' fill='#f2f2f2'/>" +
      "<path d='M70 206 L136 206 L140 226 L70 226Z' fill='" + p + "' stroke='" + OL + "' stroke-width='3' stroke-linejoin='round'/><path d='M124 222 L146 222 L148 256 L128 256Z M104 222 L126 222 L126 256 L106 256Z' fill='" + p + "' stroke='" + OL + "' stroke-width='3' stroke-linejoin='round'/>" +
      "<path d='M102 254 Q102 266 116 266 L132 266 Q134 256 126 254Z M126 254 Q126 266 140 266 L156 266 Q158 256 148 254Z' fill='" + t + "' stroke='" + OL + "' stroke-width='3'/>";
  }
  return "<path d='M70 212 L99 212 L98 254 L74 254Z' fill='" + p + "' stroke='" + OL + "' stroke-width='3' stroke-linejoin='round'/><path d='M101 212 L130 212 L126 254 L102 254Z' fill='" + p + "' stroke='" + OL + "' stroke-width='3' stroke-linejoin='round'/>" +
    "<path d='M74 248 L98 248 M102 248 L126 248' stroke='" + escurece(p, 0.7) + "' stroke-width='2'/>" +
    "<path d='M70 254 Q68 268 86 268 L100 268 Q101 256 96 254Z M130 254 Q132 268 114 268 L100 268 Q99 256 104 254Z' fill='" + t + "' stroke='" + OL + "' stroke-width='3' stroke-linejoin='round'/>" +
    "<path d='M72 264 L98 264 M102 264 L128 264' stroke='#f2f2f2' stroke-width='2.4'/>";
}
function braco(v, pts){
  var d = "M" + pts[0][0] + " " + pts[0][1] + " Q" + pts[1][0] + " " + pts[1][1] + " " + pts[2][0] + " " + pts[2][1];
  return "<path d='" + d + "' fill='none' stroke='" + OL + "' stroke-width='21' stroke-linecap='round'/><path d='" + d + "' fill='none' stroke='" + v.jaqueta + "' stroke-width='15' stroke-linecap='round'/>" +
    "<circle cx='" + pts[2][0] + "' cy='" + pts[2][1] + "' r='9.5' fill='" + v.pele + "' stroke='" + OL + "' stroke-width='2.8'/>";
}
function peixe(x, y, len, ang, cor){
  cor = cor || "#9fc7d6";
  return "<g transform='translate(" + x + " " + y + ") rotate(" + ang + ")'>" +
    "<path d='M" + (len*0.38) + " 0 L" + (len*0.62) + " -" + (len*0.2) + " L" + (len*0.62) + " " + (len*0.2) + "Z' fill='" + escurece(cor, 0.85) + "' stroke='" + OL + "' stroke-width='2.4' stroke-linejoin='round'/>" +
    "<ellipse cx='0' cy='0' rx='" + (len*0.42) + "' ry='" + (len*0.19) + "' fill='" + cor + "' stroke='" + OL + "' stroke-width='2.6'/>" +
    "<path d='M-" + (len*0.05) + " -" + (len*0.17) + " Q" + (len*0.08) + " -" + (len*0.32) + " " + (len*0.2) + " -" + (len*0.14) + "' fill='" + escurece(cor, 0.85) + "' stroke='" + OL + "' stroke-width='2'/>" +
    "<path d='M-" + (len*0.3) + " " + (len*0.04) + " Q-" + (len*0.18) + " " + (len*0.1) + " -" + (len*0.08) + " " + (len*0.03) + "' stroke='" + OL + "' stroke-width='1.6' fill='none'/>" +
    "<circle cx='-" + (len*0.27) + "' cy='-" + (len*0.04) + "' r='" + (len*0.04) + "' fill='" + OL + "'/>" +
    "<path d='M-" + (len*0.1) + " " + (len*0.02) + " L" + (len*0.3) + " " + (len*0.02) + "' stroke='#fff' opacity='.5' stroke-width='2'/></g>";
}
function coracao(x, y, s, cor){ return "<path transform='translate(" + x + " " + y + ") scale(" + s + ")' d='M0 6 C-14 -4 -10 -16 0 -9 C10 -16 14 -4 0 6Z' fill='" + (cor || "#F0567A") + "' stroke='" + OL + "' stroke-width='" + (2.4 / s) + "'/>"; }
function vara(x1, y1, x2, y2, linhaAte){
  var o = "<path d='M" + x1 + " " + y1 + " L" + x2 + " " + y2 + "' stroke='" + OL + "' stroke-width='6' stroke-linecap='round'/><path d='M" + x1 + " " + y1 + " L" + x2 + " " + y2 + "' stroke='#c7a26a' stroke-width='3' stroke-linecap='round'/>";
  if(linhaAte) o += "<path d='M" + x2 + " " + y2 + " Q" + (linhaAte[0] + 6) + " " + ((y2 + linhaAte[1]) / 2) + " " + linhaAte[0] + " " + linhaAte[1] + "' stroke='#e8f3f3' stroke-width='1.4' fill='none' opacity='.9'/>";
  return o;
}

/* poses: posição de ombro, cotovelo e mão; extras desenhados por cima */
var OMBRO_E = [68, 156], OMBRO_D = [132, 156];
var POSES = {
  neutro:   { e: [[60,186],[62,210]], d: [[140,186],[138,210]] },
  tchau:    { e: [[60,186],[62,210]], d: [[158,140],[166,106]], boca: "aberta" },
  pesca:    { e: [[82,192],[110,196]], d: [[138,184],[124,190]], extra: function(){ return vara(96, 222, 196, 36, [214, 280]) + "<circle cx='116' cy='196' r='6' fill='#888' stroke='" + OL + "' stroke-width='2.4'/>"; }, frente: true },
  peixe:    { e: [[54,184],[72,198]], d: [[162,144],[164,112]], boca: "aberta", extra: function(v){ return "<path d='M164 112 L166 124' stroke='" + OL + "' stroke-width='2'/>" + peixe(168, 160, 72, 90, v.peixeCor); } },
  comemora: { e: [[46,132],[42,100]], d: [[154,132],[158,100]], boca: "aberta" },
  coracao:  { e: [[78,196],[94,200]], d: [[122,196],[106,200]], boca: "aberta", extra: function(){ return coracao(100, 196, 1.3); }, frente: true },
  sentado:  { e: [[82,190],[110,192]], d: [[138,182],[124,186]], sentado: true, extra: function(){ return vara(98, 214, 196, 30, [212, 280]) + "<circle cx='116' cy='192' r='6' fill='#888' stroke='" + OL + "' stroke-width='2.4'/>"; }, frente: true }
};

function corpoSvg(nome, pose, v){
  v = vis(nome, v);
  var P = POSES[pose] || POSES.neutro, defs = [], hp = hairPaint(v, defs), mulher = nome === "Stefani";
  var o = "<ellipse cx='100' cy='270' rx='" + (P.sentado ? 66 : 48) + "' ry='7' fill='rgba(0,0,0,.25)'/>";
  o += hairBack(v, hp);
  o += pernas(v, P.sentado);
  if(!P.frente) o += braco(v, [OMBRO_E, P.e[0], P.e[1]]) + braco(v, [OMBRO_D, P.d[0], P.d[1]]);
  o += corpo(v, mulher);
  o += rosto(v, P.boca);
  o += hairFront(v, hp);
  o += acessorio(v);
  if(P.frente) o += braco(v, [OMBRO_E, P.e[0], P.e[1]]) + braco(v, [OMBRO_D, P.d[0], P.d[1]]);
  if(P.extra) o += P.extra(v);
  return { defs: defs.join(""), g: o };
}
function wrap(defs, body, vb, cls){
  return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='" + vb + "'" + (cls ? " class='" + cls + "'" : "") + " stroke-linecap='round'>" + (defs ? "<defs>" + defs + "</defs>" : "") + body + "</svg>";
}

var CFChar = {
  PADRAO: PADRAO, PALETA_CABELO: PALETA_CABELO, PELES: PELES, ROUPAS: ROUPAS, vis: vis,
  um: function(nome, pose, v, cls){ var c = corpoSvg(nome, pose, v); return wrap(c.defs, c.g, "-6 14 226 266", cls); },
  cabeca: function(nome, v){ var c = corpoSvg(nome, "neutro", v); return wrap(c.defs, c.g, "28 22 144 144"); },
  /* cenas com os dois (Stefani à esquerda, Fernando à direita) */
  casal: function(cena, vs, vf, cls){
    var mapa = { juntos: ["coracao","coracao"], pescando: ["pesca","pesca"], comemorando: ["comemora","peixe"], esperando: ["sentado","sentado"], tchau: ["tchau","tchau"], peixes: ["peixe","peixe"] };
    var p = mapa[cena] || mapa.juntos;
    var a = corpoSvg("Stefani", p[0], vs), b = corpoSvg("Fernando", p[1], vf);
    var espelhaF = cena === "tchau" || cena === "comemorando" || cena === "peixes" || cena === "juntos";
    var body = "<g transform='translate(14 0)'>" + a.g + "</g>" +
      "<g transform='" + (espelhaF ? "translate(400 0) scale(-1 1)" : "translate(196 0)") + "'>" + b.g + "</g>";
    if(cena === "juntos") body += coracao(200, 40, 2.2) + coracao(170, 24, 0.9, "#ff8fab") + coracao(232, 20, 0.7, "#ff8fab");
    if(cena === "comemorando") body += "<path d='M30 40 l6 -10 M48 30 l0 -12 M370 40 l-6 -10 M352 30 l0 -12' stroke='#ffc94d' stroke-width='4' stroke-linecap='round'/>";
    return wrap(a.defs + b.defs, body, "0 10 410 270", cls);
  }
};
window.CFChar = CFChar;
})();
