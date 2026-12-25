/* ===== Telas de todos os tamanhos (celular pequeno, grande, deitado, tablet, dobrável) e desempenho ===== */
var Telas = (function(){
  /* aparelho simples ou economia de bateria do Android ligada: o modo economia liga sozinho (dá para desligar nos Ajustes) */
  var AP = {}; try{ if(APP && APP.aparelho) AP = JSON.parse(APP.aparelho()) || {}; }catch(e){}
  var fraco = false;
  try{
    var mem = navigator.deviceMemory, nuc = navigator.hardwareConcurrency;
    if(AP.ramFraca || (AP.ramMb && AP.ramMb < 2600) || AP.economiaBateria) fraco = true;
    if(!AP.ramMb && mem && mem <= 2) fraco = true;
    if(!AP.ramMb && mem && mem <= 3 && nuc && nuc <= 4) fraco = true;
  }catch(e){}
  window.CF_FRACO = fraco;

  /* ---------- tamanho da tela ---------- */
  var classeAtual = "";
  function classes(){
    var w = innerWidth, h = innerHeight, b = document.body;
    var peq = w < 360, deitado = w > h && h < 520, grande = w >= 720 && !deitado;
    b.classList.toggle("tl-peq", peq); b.classList.toggle("tl-deitado", deitado); b.classList.toggle("tl-grande", grande);
    return (peq ? "p" : "") + (deitado ? "d" : "") + (grande ? "g" : "") + "|" + Math.round(w / 40);
  }
  var tmRes = null, larg = innerWidth;
  function aoMudarTamanho(){
    if(tmRes) clearTimeout(tmRes);
    tmRes = setTimeout(function(){
      tmRes = null;
      var c = classes(), mudou = c !== classeAtual; classeAtual = c;
      try{ if(typeof MapC !== "undefined" && MapC.map) MapC.map.invalidateSize(); }catch(e){}
      /* dobrou, abriu ou girou o celular: redesenha o que depende da largura (gráficos, semana) */
      if(mudou && Math.abs(innerWidth - larg) > 30){
        larg = innerWidth;
        try{ if(typeof window.renderAll === "function") window.renderAll(); }catch(e){}
        try{ if(CF.semana && CF.semana.ativo()) CF.semana.render(); }catch(e){}
      }
      try{ document.dispatchEvent(new CustomEvent("cf:tela", { detail: c })); }catch(e){}
    }, 220);
  }

  /* ---------- topo compacto: em tela estreita, botões menos usados vão para o menu "mais" ---------- */
  function menuTopo(){
    var acts = document.querySelector("#header .hdr-actions"); if(!acts || document.getElementById("hdrMais")) return;
    var b = document.createElement("button"); b.className = "hdr-btn hdr-mais"; b.id = "hdrMais"; b.type = "button"; b.setAttribute("aria-label", "Mais opções");
    b.innerHTML = "<svg class='i' viewBox='0 0 24 24'><circle cx='5' cy='12' r='2' fill='currentColor'/><circle cx='12' cy='12' r='2' fill='currentColor'/><circle cx='19' cy='12' r='2' fill='currentColor'/></svg>";
    acts.appendChild(b);
    b.addEventListener("click", function(e){ e.stopPropagation(); abrirMenu(b); });
  }
  function fecharMenu(){ var m = document.getElementById("hdrMenu"); if(m) m.parentNode.removeChild(m); }
  function abrirMenu(b){
    if(document.getElementById("hdrMenu")){ fecharMenu(); return; }
    var itens = [].slice.call(document.querySelectorAll("#header .hdr-actions > .hdr-btn")).filter(function(x){ return x !== b && getComputedStyle(x).display === "none"; });
    if(!itens.length) return;
    var m = document.createElement("div"); m.id = "hdrMenu"; m.className = "hdr-menu"; m.setAttribute("role", "menu");
    m.innerHTML = itens.map(function(x, i){ var sv = x.querySelector("svg"); return "<button role='menuitem' data-hm='" + i + "'>" + (sv ? sv.outerHTML : "") + "<span>" + esc(x.getAttribute("aria-label") || "") + "</span></button>"; }).join("");
    document.body.appendChild(m);
    var r = b.getBoundingClientRect(); m.style.top = Math.round(r.bottom + 6) + "px"; m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + "px";
    m.addEventListener("click", function(e){ var x = e.target.closest("[data-hm]"); if(x){ fecharMenu(); itens[+x.getAttribute("data-hm")].click(); } });
    setTimeout(function(){ document.addEventListener("click", function f(e){ if(m.contains(e.target)) return; document.removeEventListener("click", f, true); fecharMenu(); }, true); }, 0);
  }

  /* ---------- tamanho do texto (segue o Android) e zoom com os dedos nas telas de leitura ---------- */
  var META0 = null;
  var LEITURA = ["sheetAjuda", "sheetTermos", "sheetLegal", "sheetPeixe", "sheetIsca", "sheetCaicara"];
  function zoomLeitura(){
    var mt = document.querySelector("meta[name=viewport]"); if(!mt) return;
    if(META0 === null) META0 = mt.getAttribute("content");
    var aberta = LEITURA.some(function(id){ var s = document.getElementById(id); return s && s.classList.contains("show"); });
    var alvo = aberta ? "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=4, user-scalable=yes, viewport-fit=cover" : META0;
    if(mt.getAttribute("content") !== alvo) mt.setAttribute("content", alvo);
  }

  /* ---------- áreas protegidas (entalhe da câmera, barra de gestos) ---------- */
  function insets(){
    try{
      if(!APP || !APP.insets) return;
      var v = String(APP.insets() || "").split(",").map(Number); if(v.length !== 4 || v.some(isNaN)) return;
      var st = document.documentElement.style;
      st.setProperty("--sa-t", v[0] + "px"); st.setProperty("--sa-r", v[1] + "px"); st.setProperty("--sa-b", v[2] + "px"); st.setProperty("--sa-l", v[3] + "px");
    }catch(e){}
  }
  CF.insets = insets;

  /* ---------- mapa: menos marcadores com o mapa afastado ---------- */
  function mapaZoom(){
    var n = 0;
    (function t(){
      if(typeof MapC === "undefined" || !MapC.map){ if(++n < 80) setTimeout(t, 750); return; }
      var m = MapC.map, el = m.getContainer();
      var ap = function(){ var z = m.getZoom(); el.classList.toggle("zm-longe", z <= 10); el.classList.toggle("zm-muito", z <= 9); };
      m.on("zoomend", ap); ap();
    })();
  }

  /* ---------- rádio: encolhe enquanto rola a tela, para não cobrir o conteúdo ---------- */
  function radioRolagem(){
    var tm = null;
    document.addEventListener("scroll", function(e){
      var f = document.getElementById("cfRadioFab"); if(!f || !e.target || !e.target.classList || !e.target.classList.contains("screen")) return;
      f.classList.add("rd-rolando"); if(tm) clearTimeout(tm);
      tm = setTimeout(function(){ f.classList.remove("rd-rolando"); }, 1300);
    }, true);
  }

  function wire(){
    classeAtual = classes(); larg = innerWidth;
    window.addEventListener("resize", aoMudarTamanho);
    window.addEventListener("orientationchange", aoMudarTamanho);
    menuTopo();
    insets();
    var mt = document.querySelector("meta[name=viewport]");
    if(mt && mt.getAttribute("content").indexOf("viewport-fit") < 0) mt.setAttribute("content", mt.getAttribute("content") + ", viewport-fit=cover");
    if(window.MutationObserver){
      var mo = new MutationObserver(zoomLeitura);
      var tentativas = 0; (function tardias(){ LEITURA.forEach(function(id){ var s = document.getElementById(id); if(s && !s._cfZoom){ s._cfZoom = 1; mo.observe(s, { attributes: true, attributeFilter: ["class"] }); } }); if(++tentativas < 20) setTimeout(tardias, 3000); })();
    }
    mapaZoom();
    radioRolagem();
    document.documentElement.classList.toggle("cf-fraco", fraco);
  }
  return { wire: wire, fraco: function(){ return fraco; }, aparelho: function(){ return AP; }, classes: classes };
})();
CF.telas = Telas;
function wireTelas(){ try{ Telas.wire(); }catch(e){ console.log(e); } }
