var LUGARES_UBA = [
  { n: "Ilha do Prumirim", t: "pesqueiro", lat: -23.3856, lon: -44.9447, r: 700, ap: true, peixes: "sargo, garoupa, badejo, olhete, xaréu", dica: "Costão de ilha: pesque rente às pedras com isca natural (camarão, sardinha). Vá de barco e com mar calmo." },
  { n: "Ilha das Couves", t: "pesqueiro", lat: -23.4178, lon: -44.8537, r: 800, ap: true, peixes: "sargo, garoupa, robalo, olhete, lula (inverno)", dica: "Saída de barco pela região de Picinguaba e Almada. Muito movimento de turismo no verão: pesque cedo." },
  { n: "Ilha do Mar Virado", t: "pesqueiro", lat: -23.5667, lon: -45.1562, r: 900, ap: true, peixes: "sargo, garoupa, badejo, olhete, anchova", dica: "Ilha no mar aberto do sul de Ubatuba. Confira ondas e vento antes: o mar vira rápido, como diz o nome." },
  { n: "Ponta Aguda", t: "pesqueiro", lat: -23.5883, lon: -45.2657, r: 450, peixes: "sargo, salema, robalo, espada", dica: "Costão: pesca de pedra com cuidado com a onda. Use sapato que não escorrega." },
  { n: "Costão da Sununga", t: "pesqueiro", lat: -23.5093, lon: -45.1326, r: 400, peixes: "sargo, salema, robalo, garoupa pequena", dica: "Costão perto da Gruta que Chora. Maré enchendo costuma ser melhor." },
  { n: "Praia de Itamambuca", t: "praia", lat: -23.4011, lon: -45.0014, r: 600, peixes: "papa-terra, betara, pampo, robalo na barra do rio", dica: "Praia de tombo e mar mexido: boa para pesca de arremesso com corrupto ou tatuí." },
  { n: "Praia das Toninhas", t: "praia", lat: -23.4873, lon: -45.0741, r: 500, peixes: "betara, papa-terra, pampo", dica: "Pesca de praia no fim de tarde e começo da noite." },
  { n: "Praia do Lázaro", t: "praia", lat: -23.5041, lon: -45.1349, r: 400, peixes: "betara, pescadinha, carapau", dica: "Praia mais calma, boa para família e iniciantes." },
  { n: "Praia da Maranduba", t: "praia", lat: -23.5403, lon: -45.2289, r: 600, peixes: "betara, pescadinha, corvina", dica: "Praia longa e rasa. Bom lugar para pegar tatuí na maré baixa." },
  { n: "Praia da Tabatinga", t: "praia", lat: -23.5751, lon: -45.2774, r: 500, peixes: "betara, papa-terra, robalo na barra", dica: "Divisa com Caraguatatuba. Barra do rio atrai robalo." },
  { n: "Praia da Fazenda (Picinguaba)", t: "praia", lat: -23.3648, lon: -44.8425, r: 600, peixes: "betara, robalo, pampo", dica: "Dentro do Parque Estadual da Serra do Mar: respeite as regras do parque." },
  { n: "Saco da Ribeira", t: "servico", lat: -23.502, lon: -45.119, ap: true, srv: "Marinas, rampa de barco, combustível e saída para a Ilha Anchieta", dica: "Ponto principal de saída de barcos no sul de Ubatuba." },
  { n: "Píer do Itaguá", t: "servico", lat: -23.451, lon: -45.063, ap: true, srv: "Píer, barcos de passeio e pescadores", dica: "Perto do centro. Bom lugar para perguntar como está o mar." }
];
var PROIBIDAS_UBA = [
  { n: "Entorno da Ilha Anchieta", lat: -23.543, lon: -45.064, r: 3200, txt: "Área de exclusão de pesca do Parque Estadual Ilha Anchieta. Não pesque no entorno da ilha." }
];

var MapaMais = (function(){
  var op = { lugares: true, proibidas: true };
  try{ var o = JSON.parse(localStorage.getItem("cf_mapa_mais") || "{}"); if(typeof o.lugares === "boolean") op.lugares = o.lugares; if(typeof o.proibidas === "boolean") op.proibidas = o.proibidas; }catch(e){}
  function salvar(){ try{ localStorage.setItem("cf_mapa_mais", JSON.stringify(op)); }catch(e){} }
  var camada = null, regua = { on: false, pts: [], lay: null };

  function icone(l){
    var ic = l.t === "servico" ? "boat" : l.t === "praia" ? "wave" : "fish";
    return L.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14], html: "<div class='mk-uba " + l.t + "'>" + I(ic) + "</div>" });
  }
  function popLugar(l){
    var tipo = l.t === "servico" ? "Rampa, marina e serviços" : l.t === "praia" ? "Pesca de praia" : "Pesqueiro de costão e ilha";
    var h = "<div class='mm-pop'>" + (l.t !== "servico" && CF.fotosLugar ? CF.fotosLugar.html({ n: l.n, tipo: l.t === "pesqueiro" ? "costao" : "praia" }, "pop-foto") : "") + "<small>" + tipo + "</small><b>" + esc(l.n) + "</b>";
    if(l.peixes) h += "<p>" + I("fish", "i-xs") + "<span>" + esc(l.peixes) + "</span></p>";
    if(l.srv) h += "<p>" + I("boat", "i-xs") + "<span>" + esc(l.srv) + "</span></p>";
    if(l.dica) h += "<p class='mm-dica'>" + esc(l.dica) + "</p>";
    if(l.ap) h += "<p class='mm-ap'>Posição aproximada. Confira no satélite antes de ir.</p>";
    h += "<div class='mm-bts'><button data-mm='prev'>" + I("wave", "i-xs") + "Previsão daqui</button><button data-mm='salvar'>" + I("flag", "i-xs") + "Salvar</button></div></div>";
    return h;
  }
  function desenhar(){
    var m = MapC.map; if(!m) return;
    if(camada){ m.removeLayer(camada); camada = null; }
    camada = L.layerGroup().addTo(m);
    if(op.proibidas) PROIBIDAS_UBA.forEach(function(a){
      var c = L.circle([a.lat, a.lon], { radius: a.r, color: "#ff4d4d", weight: 2, dashArray: "8 6", fillColor: "#ff4d4d", fillOpacity: 0.12 }).addTo(camada);
      c.bindPopup("<div class='mm-pop'><small>Pesca proibida</small><b>" + esc(a.n) + "</b><p class='mm-dica'>" + esc(a.txt) + "</p><p class='mm-ap'>Limite desenhado de forma aproximada. Respeite as placas, boias e a fiscalização.</p><div class='mm-bts'><button data-mm='legal'>" + I("check", "i-xs") + "Ver regras da pesca</button></div></div>", { maxWidth: 260 });
      c.on("popupopen", function(e){ ligarPop(e.popup, a); });
      L.marker([a.lat, a.lon], { interactive: false, icon: L.divIcon({ className: "", iconSize: [120, 22], iconAnchor: [60, 11], html: "<div class='mm-proib'>" + I("alert", "i-xs") + "Pesca proibida</div>" }) }).addTo(camada);
    });
    if(op.lugares) LUGARES_UBA.forEach(function(l){
      if(CF.filtros && !CF.filtros.passaLugar(l)) return;
      if(l.r && l.ap) L.circle([l.lat, l.lon], { radius: l.r, color: "#f2c45a", weight: 1, dashArray: "4 5", fillOpacity: 0.04, interactive: false }).addTo(camada);
      var mk = L.marker([l.lat, l.lon], { icon: icone(l), zIndexOffset: -50 }).addTo(camada);
      mk.bindPopup(popLugar(l), { maxWidth: 260, minWidth: 220 });
      mk.on("popupopen", function(e){ ligarPop(e.popup, l); });
    });
  }
  function ligarPop(pop, l){
    var el = pop.getElement(); if(!el || el._mm) return; el._mm = 1;
    el.addEventListener("click", function(e){
      var b = e.target.closest("[data-mm]"); if(!b) return;
      var a = b.getAttribute("data-mm"); MapC.map.closePopup();
      if(a === "prev" && window.CFPrev){ CFPrev.setPlace(l.lat, l.lon, l.n); go("home"); toast("Previsão para " + l.n); }
      else if(a === "salvar") openSpot(null, { lat: l.lat, lon: l.lon, titulo: l.n });
      else if(a === "legal"){ var lb = document.querySelector("[data-legal]"); if(lb) lb.click(); }
    });
  }

  function nota(la, lo){
    var v = CF.marVivo && CF.marVivo.valor(la, lo); if(!v) return null;
    var base = null, c = {};
    try{ c = CFPrev.conditions(CF.marVivo.tempo()) || {}; base = c.nota; }catch(e){}
    var s = typeof base === "number" ? base : 60, mot = [];
    if(v.vento){ var w = v.vento.v; if(w > 30){ s -= 35; mot.push("vento forte"); } else if(w > 20){ s -= 18; mot.push("vento moderado"); } else if(w < 12) s += 4; }
    if(v.vento && v.vento.raj > 35){ s -= 15; mot.push("rajadas"); }
    if(v.ondas){ var o = v.ondas.v; if(o > 2){ s -= 30; mot.push("ondas grandes"); } else if(o > 1.4){ s -= 12; mot.push("mar mexido"); } else if(o < 0.8) s += 4; }
    if(v.chuva && v.chuva.v > 2){ s -= 10; mot.push("chuva"); }
    s = Math.max(0, Math.min(100, Math.round(s)));
    var txt = s >= 75 ? "Ótima" : s >= 55 ? "Boa" : s >= 35 ? "Regular" : "Fraca", cor = s >= 75 ? "#3fd28a" : s >= 55 ? "#5fd6c2" : s >= 35 ? "#f2c45a" : "#ff6b6b";
    return { s: s, txt: txt, cor: cor, mot: mot, v: v, mare: c.mare };
  }
  function blocoNota(la, lo){
    var n = nota(la, lo); if(!n) return "";
    var V = CF.marVivo, v = n.v, li = [];
    if(v.vento) li.push("<span>" + I("wind", "i-xs") + V.fmt("vento", v.vento.v) + " de " + V.rosa(v.vento.d) + (v.vento.raj ? " · raj. " + Math.round(v.vento.raj) : "") + "</span>");
    if(v.ondas) li.push("<span>" + I("wave", "i-xs") + V.fmt("ondas", v.ondas.v) + " de " + V.rosa(v.ondas.d) + "</span>");
    if(v.corr) li.push("<span>" + I("route", "i-xs") + V.fmt("corr", v.corr.v) + " p/ " + V.rosa(v.corr.d) + "</span>");
    if(v.agua) li.push("<span>" + I("thermo", "i-xs") + "água " + V.fmt("agua", v.agua.v) + "</span>");
    if(n.mare) li.push("<span>" + I("tide", "i-xs") + "maré " + esc(n.mare) + "</span>");
    return "<div class='mm-nota'><div class='mm-nt'><b style='background:" + n.cor + "'>" + n.txt + "</b><span>Mar aqui " + (CF.marVivo.tempo() - Date.now() > 20 * 60000 ? "às " + hmTxt(CF.marVivo.tempo()) : "agora") + (n.mot.length ? ": " + n.mot.join(", ") : "") + "</span></div><div class='mm-li'>" + li.join("") + "</div></div>";
  }

  function rumo(a, b){
    var f1 = a.lat * Math.PI / 180, f2 = b.lat * Math.PI / 180, dl = (b.lng - a.lng) * Math.PI / 180;
    var y = Math.sin(dl) * Math.cos(f2), x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }
  function tempoTxt(h){ var m = Math.round(h * 60); return m < 60 ? m + " min" : Math.floor(m / 60) + "h" + (m % 60 ? ("0" + (m % 60)).slice(-2) : ""); }
  function reguaUi(){
    var bar = $("mmRegua"); if(!bar) return;
    bar.classList.toggle("on", regua.on);
    $("mapFabRegua").classList.toggle("on", regua.on);
    if(!regua.on) return;
    var d = 0; for(var i = 1; i < regua.pts.length; i++) d += regua.pts[i - 1].distanceTo(regua.pts[i]);
    var km = d / 1000, mn = d / 1852;
    if(regua.pts.length >= 2) try{ localStorage.setItem("cf_regua_km", km.toFixed(2)); }catch(e){}
    var t = regua.pts.length < 2 ? "Toque no mapa para marcar o caminho" :
      "<b>" + fmtNum(km, km < 10 ? 2 : 1) + " km</b> · " + fmtNum(mn, 1) + " milhas náuticas · rumo " + Math.round(rumo(regua.pts[regua.pts.length - 2], regua.pts[regua.pts.length - 1])) + "° " + CF.marVivo.rosa(rumo(regua.pts[regua.pts.length - 2], regua.pts[regua.pts.length - 1]));
    $("mmReguaTxt").innerHTML = t;
    $("mmReguaT").innerHTML = regua.pts.length < 2 ? "" : "<span>" + I("boat", "i-xs") + "barco 25 km/h: <b>" + tempoTxt(km / 25) + "</b></span><span>caiaque 6 km/h: <b>" + tempoTxt(km / 6) + "</b></span><span>a pé 4 km/h: <b>" + tempoTxt(km / 4) + "</b></span>";
  }
  function reguaDesenhar(){
    var m = MapC.map; if(!m) return;
    if(regua.lay){ m.removeLayer(regua.lay); regua.lay = null; }
    if(!regua.on) return;
    regua.lay = L.layerGroup().addTo(m);
    if(regua.pts.length > 1) L.polyline(regua.pts, { color: "#f2c45a", weight: 3, dashArray: "8 6" }).addTo(regua.lay);
    regua.pts.forEach(function(p, i){ L.circleMarker(p, { radius: i === 0 ? 7 : 5, color: "#1d1503", weight: 2, fillColor: "#f2c45a", fillOpacity: 1, interactive: false }).addTo(regua.lay); });
    reguaUi();
  }

  function wire(){
    var menu = $("mapLayMenu");
    if(menu){
      var ult = menu.querySelector("[data-lay='baixar']");
      var add = function(html, attr){ var b = document.createElement("button"); b.setAttribute(attr[0], attr[1]); b.innerHTML = html; menu.insertBefore(b, ult); return b; };
      add(I("layers") + "Profundidade (fundo do mar)", ["data-lay", "fundo"]);
      add(I("fish") + "<span>Pesqueiros, praias e marinas</span><i class='mm-sw' id='mmSwL'></i>", ["data-mmc", "lugares"]);
      add(I("alert") + "<span>Áreas proibidas</span><i class='mm-sw' id='mmSwP'></i>", ["data-mmc", "proibidas"]);
      menu.addEventListener("click", function(e){
        var b = e.target.closest("[data-mmc]"); if(!b) return;
        e.stopPropagation();
        var k = b.getAttribute("data-mmc"); op[k] = !op[k]; salvar(); sw(); desenhar();
      }, true);
      menu.addEventListener("click", function(e){ var b = e.target.closest("[data-lay='baixar']"); if(b && CF.marVivo) CF.marVivo.carregar(true).then(function(){ toast("Vento, ondas e correnteza da semana salvos para usar sem internet."); }, function(){}); });
    }
    function sw(){ var a = $("mmSwL"), b = $("mmSwP"); if(a) a.classList.toggle("on", op.lugares); if(b) b.classList.toggle("on", op.proibidas); }
    sw();
    var fabs = document.querySelector(".map-fabs");
    if(fabs){
      var fr = document.createElement("button"); fr.className = "map-fab"; fr.id = "mapFabRegua"; fr.title = "Medir distância"; fr.innerHTML = I("ruler");
      fabs.insertBefore(fr, fabs.firstChild);
      fr.addEventListener("click", function(){ regua.on = !regua.on; regua.pts = []; if(regua.on){ MapC.fecharToque(); toast("Toque no mapa para medir. Cada toque adiciona um ponto."); } reguaDesenhar(); reguaUi(); });
    }
    var wrap = $("cfMap") ? $("cfMap").parentNode : null;
    if(wrap){
      var rb = document.createElement("div"); rb.id = "mmRegua"; rb.className = "mm-regua";
      rb.innerHTML = "<div class='mm-r1'>" + I("ruler") + "<span id='mmReguaTxt'></span></div><div class='mm-r2' id='mmReguaT'></div><div class='mm-r3'><button data-rg='desfazer'>Desfazer</button><button data-rg='limpar'>Limpar</button><button data-rg='fechar' class='ok'>Fechar</button></div>";
      wrap.appendChild(rb);
      ["touchstart", "mousedown", "pointerdown", "dblclick"].forEach(function(ev){ rb.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
      rb.addEventListener("click", function(e){
        var b = e.target.closest("[data-rg]"); if(!b) return; var a = b.getAttribute("data-rg");
        if(a === "desfazer") regua.pts.pop(); else if(a === "limpar") regua.pts = []; else { regua.on = false; regua.pts = []; }
        reguaDesenhar(); reguaUi();
      });
    }
    var toque0 = MapC.toque;
    MapC.toque = function(ll){
      if(regua.on){ regua.pts.push(L.latLng(ll.lat, ll.lng)); haptic(8); reguaDesenhar(); return; }
      toque0.apply(MapC, arguments);
      try{
        var bl = blocoNota(ll.lat, ll.lng), pop = MapC.toqueMk && MapC.toqueMk.getPopup(), c = pop && pop.getContent();
        if(bl && typeof c === "string"){ var k = c.indexOf("</div>", c.indexOf("qa-s")); if(k > 0){ pop.setContent(c.slice(0, k + 6) + bl + c.slice(k + 6)); } }
      }catch(e){}
    };
    var add0 = addBase;
    addBase = function(map, modo){
      if(modo === "fundo"){ return [makeCachedLayer("oce").addTo(map), makeCachedLayer("ocr").addTo(map)]; }
      return add0(map, modo);
    };
    var draw0 = MapC.draw;
    MapC.draw = function(){ draw0.apply(MapC, arguments); try{ desenhar(); if(regua.on) reguaDesenhar(); }catch(e){} };
  }
  CAMADAS.oce = { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}", pre: "o/", attr: "Fundo do mar &copy; Esri, GEBCO, NOAA", max: 12 };
  CAMADAS.ocr = { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}", pre: "or/", attr: "", max: 12 };
  return { wire: wire, nota: nota, bloco: blocoNota, desenhar: desenhar, salvar: salvar, _op: op, _M: function(){ return MapC; } };
})();
CF.mapaMais = MapaMais;
function wireMapaMais(){ try{ MapaMais.wire(); }catch(e){} }
