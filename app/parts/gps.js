/* Localização atual em tempo real: GPS nativo do Android (quando existe a ponte) ou o do navegador,
   descartando posições antigas guardadas pelo celular e mostrando a precisão no mapa. */
var GPS = (function(){
  var G = { pos: null, ativo: false, watch: null, ouvintes: [], fonte: "", erro: "" };
  var VELHA = 2 * 60000;
  function salvar(p){ try{ localStorage.setItem("cf_ult_pos", JSON.stringify({ la: p.la, lo: p.lo, acc: p.acc, t: p.t })); }catch(e){} }
  function avisar(){ G.ouvintes.forEach(function(f){ try{ f(G.pos); }catch(e){} }); }
  function receber(la, lo, acc, t, prov){
    if(!isFinite(la) || !isFinite(lo)) return;
    acc = isFinite(acc) && acc > 0 ? acc : 999; t = isFinite(t) ? Math.min(t, Date.now()) : Date.now();
    var n = { la: la, lo: lo, acc: acc, t: t, prov: prov || "" }, a = G.pos;
    if(a){
      if(t < a.t - 1000) return;
      var idadeA = Date.now() - a.t, d = distM(a.la, a.lo, la, lo);
      var aceita = acc <= a.acc * 1.3 || idadeA > 20000 || d > Math.max(acc, a.acc) || (prov === "gps" && a.prov !== "gps");
      if(!aceita) return;
    }
    G.pos = n; if(Date.now() - t < VELHA) salvar(n); avisar();
  }
  CF.gpsPos = function(la, lo, acc, t, prov){ receber(+la, +lo, +acc, +t, prov); };
  function iniciar(){
    if(G.ativo) return; G.ativo = true; G.erro = "";
    var r = "";
    if(APP && APP.gpsIniciar){ try{ r = APP.gpsIniciar(); }catch(e){ r = "err"; } }
    if(r === "ok"){ G.fonte = "nativo"; return; }
    if(r === "desligado"){ G.erro = "desligado"; }
    if(!navigator.geolocation){ G.erro = G.erro || "sem"; return; }
    G.fonte = "web";
    try{
      G.watch = navigator.geolocation.watchPosition(function(p){ receber(p.coords.latitude, p.coords.longitude, p.coords.accuracy, p.timestamp || Date.now(), "web"); },
        function(e){ G.erro = e && e.code === 1 ? "permissao" : "falha"; avisar(); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
    }catch(e){}
  }
  function parar(){
    if(!G.ativo) return; G.ativo = false;
    if(G.watch !== null){ try{ navigator.geolocation.clearWatch(G.watch); }catch(e){} G.watch = null; }
    if(APP && APP.gpsParar) try{ APP.gpsParar(); }catch(e){}
  }
  function fresca(){ return G.pos && Date.now() - G.pos.t < VELHA ? G.pos : null; }
  /* espera uma posição boa (precisão até 60 m) ou devolve a melhor que tiver depois de alguns segundos */
  function agora(cb, max){
    max = max || 10000; iniciar();
    var ini = Date.now(), feito = false;
    function tenta(){
      if(feito) return;
      var p = fresca();
      if(p && (p.acc <= 60 || Date.now() - ini > max)){ feito = true; cb(p); return; }
      if(Date.now() - ini > max){ feito = true; cb(p, G.erro || "tempo"); return; }
      setTimeout(tenta, 400);
    }
    tenta();
  }
  document.addEventListener("visibilitychange", function(){ if(document.hidden){ G.retomar = G.ativo; parar(); } else if(G.retomar){ G.retomar = false; iniciar(); } });
  return { iniciar: iniciar, parar: parar, agora: agora, fresca: fresca, ouvir: function(f){ G.ouvintes.push(f); }, _G: G, receber: receber };
})();
CF.gps = GPS;

function wireGps(){
  var acc = null, seguir = false, ultAviso = 0;
  function icone(velho){ return L.divIcon({ className: "", html: "<div class='me-dot" + (velho ? " velho" : "") + "'><i></i></div>", iconSize: [22, 22], iconAnchor: [11, 11] }); }
  function desenhar(p){
    var m = MapC.map; if(!m || !p) return;
    var ll = [p.la, p.lo], velho = Date.now() - p.t > 60000;
    if(MapC.me){ MapC.me.setLatLng(ll); MapC.me.setIcon(icone(velho)); }
    else MapC.me = L.marker(ll, { icon: icone(velho), zIndexOffset: 900, interactive: false }).addTo(m);
    if(acc) acc.setLatLng(ll).setRadius(p.acc);
    else acc = L.circle(ll, { radius: p.acc, color: "#3aa0ff", weight: 1, opacity: .6, fillColor: "#3aa0ff", fillOpacity: .12, interactive: false }).addTo(m);
    if(seguir) m.panTo(ll, { animate: true });
  }
  GPS.ouvir(function(p){ if(screen === "mapa") desenhar(p); });
  setInterval(function(){ var p = GPS.fresca() || GPS._G.pos; if(p && screen === "mapa" && MapC.me) MapC.me.setIcon(icone(Date.now() - p.t > 60000)); }, 15000);
  /* liga o GPS só com o mapa aberto */
  var goAnt = go;
  go = function(n){ var r = goAnt.apply(this, arguments); try{ if(n === "mapa"){ GPS.iniciar(); if(GPS._G.pos) setTimeout(function(){ desenhar(GPS._G.pos); }, 300); } else { GPS.parar(); seguir = false; } }catch(e){} return r; };
  MapC.locate = function(center, cb){
    var p0 = GPS.fresca();
    if(p0 && center && MapC.map){ desenhar(p0); MapC.map.setView([p0.la, p0.lo], Math.max(MapC.map.getZoom(), 15)); }
    if(!p0 || p0.acc > 60) toast("Procurando o GPS…");
    GPS.agora(function(p, erro){
      if(screen !== "mapa" && !cb) GPS.parar();
      if(!p){
        toast(erro === "permissao" ? "Permita a localização para o app." : erro === "desligado" ? "Ligue a localização do celular." : "Não consegui achar sua localização. Ligue o GPS e tente em lugar aberto.");
        return;
      }
      if(MapC.map){ desenhar(p); if(center){ MapC.map.setView([p.la, p.lo], Math.max(MapC.map.getZoom(), 15)); seguir = true; } }
      if(p.acc > 100 && Date.now() - ultAviso > 30000){ ultAviso = Date.now(); toast("Localização aproximada (±" + Math.round(p.acc) + " m). Fique em lugar aberto para o GPS melhorar."); }
      if(cb) cb(p.la, p.lo);
    }, center ? 12000 : 8000);
  };
  /* formulário: usa a mesma posição atualizada, nunca uma guardada há muito tempo */
  gpsToForm = function(quiet){
    if(!quiet) $("fCoords").textContent = "Procurando sua localização...";
    var p0 = GPS.fresca(), alvo = F;
    var usa = function(p){ if(!F || F !== alvo || !p) return; F.lat = p.la; F.lon = p.lo; if(!$("fLocal").value){ var near = nearestPlace(F.lat, F.lon); if(near) $("fLocal").value = near; } renderLoc(); saveDraft(); };
    if(p0) usa(p0);
    GPS.agora(function(p, erro){
      if(screen !== "mapa") GPS.parar();
      if(p) usa(p); else { if(!quiet) toast(erro === "permissao" ? "Permita a localização para o app." : "Não achei o GPS. Escolha no mapa."); renderLoc(); }
    }, 12000);
  };
  var goN = go;
  go = function(n){ var r = goN.apply(this, arguments); document.body.classList.toggle("tela-mapa", n === "mapa"); return r; };
  CF.go = go; try{ CF._debug.go = go; }catch(e){}
  try{ var mz = MapC.map; if(mz) mz.on("dragstart", function(){ seguir = false; }); }catch(e){}
  var tentaDrag = setInterval(function(){ if(MapC.map && !MapC._gpsDrag){ MapC._gpsDrag = 1; MapC.map.on("dragstart", function(){ seguir = false; }); clearInterval(tentaDrag); } }, 1000);
}
